-- Read-only release gate for the two supported service environments.
-- Run with a role that can SELECT the public tables. This script never changes data.
-- A passing structural result is necessary but does not replace editorial source verification.

with expected_branches(service_branch) as (
  values ('carabinieri'::text), ('finanza'::text)
),
catalogs as (
  select e.service_branch,
    (select count(*) from public.department_catalog d where d.service_branch=e.service_branch and d.active) as active_departments,
    (select count(*) from public.vehicle_brevetto_catalog v where v.service_branch=e.service_branch and v.active) as active_vehicles
  from expected_branches e
),
banks as (
  select 'general'::text as kind, q.service_branch, q.service_branch::text as bank_id,
         q.prompt, q.options, q.correct_index, q.explanation, to_jsonb(q) as row_json, null::text as category
  from public.quiz_questions q where q.active
  union all
  select 'department', q.service_branch, q.department_id::text, q.prompt, q.options, q.correct_index, q.explanation, to_jsonb(q), null::text
  from public.department_questions q
  join public.department_catalog d on d.id=q.department_id and d.service_branch=q.service_branch and d.active
  where q.active
  union all
  select 'vehicle', c.service_branch, q.vehicle_id::text, q.prompt, q.options, q.correct_index, q.explanation, to_jsonb(q), q.category
  from public.vehicle_brevetto_question_bank q
  join public.vehicle_brevetto_catalog c on c.id=q.vehicle_id and c.active
  where q.active
),
normalized as (
  select *,
    lower(regexp_replace(btrim(prompt), '[[:space:]]+', ' ', 'g')) as prompt_key,
    case when jsonb_typeof(options)='array' and jsonb_array_length(options)=4 then
      (select count(distinct lower(btrim(x)))=4 from jsonb_array_elements_text(options) as o(x))
    else false end as options_ok
  from banks
),
bank_summary as (
  select kind, service_branch, bank_id, count(*) as rows_count,
    count(distinct prompt_key) as unique_prompts,
    count(*) filter (where options_ok and correct_index between 0 and 3) as valid_choices,
    count(*) filter (where length(btrim(coalesce(explanation,'')))>=20) as explained,
    count(*) filter (where coalesce(row_json->>'source_url','') ~ '^https://[^[:space:]]+$'
      and length(btrim(coalesce(row_json->>'source_note','')))>=40) as sourced,
    count(*) filter (where category='physics') as physics,
    count(*) filter (where category='technical') as technical,
    count(*) filter (where category='regulations') as regulations
  from normalized group by kind, service_branch, bank_id
),
expected_banks as (
  select 'general'::text as kind, b.service_branch, b.service_branch::text as bank_id from expected_branches b
  union all
  select 'department', d.service_branch, d.id::text from public.department_catalog d
    where d.active and d.service_branch in ('carabinieri','finanza')
  union all
  select 'vehicle', v.service_branch, v.id::text from public.vehicle_brevetto_catalog v
    where v.active and v.service_branch in ('carabinieri','finanza')
),
global_unique as (select count(distinct prompt_key) as unique_active_prompts from normalized)
select 'catalogue' as check_group, c.service_branch as scope,
  'active_departments='||c.active_departments||'; active_vehicles='||c.active_vehicles as observed,
  (c.active_departments=11 and c.active_vehicles=4) as passed
from catalogs c
union all
select 'bank', e.kind||':'||e.service_branch||':'||e.bank_id,
  'rows='||coalesce(s.rows_count,0)||'; unique='||coalesce(s.unique_prompts,0)||
  '; valid_options='||coalesce(s.valid_choices,0)||'; explained='||coalesce(s.explained,0)||
  '; sourced='||coalesce(s.sourced,0)||'; physics='||coalesce(s.physics,0)||
  '; technical='||coalesce(s.technical,0)||'; regulations='||coalesce(s.regulations,0),
  coalesce(s.rows_count,0)=100 and coalesce(s.unique_prompts,0)=100 and
  coalesce(s.valid_choices,0)=100 and coalesce(s.explained,0)=100 and coalesce(s.sourced,0)=100 and
  (e.kind<>'vehicle' or (coalesce(s.physics,0)=30 and coalesce(s.technical,0)=40 and coalesce(s.regulations,0)=30))
from expected_banks e
left join bank_summary s on s.kind=e.kind and s.service_branch=e.service_branch and s.bank_id=e.bank_id
union all
select 'global','both-corps','unique_active_prompts='||unique_active_prompts, unique_active_prompts>=7000
from global_unique
order by 1,2;

-- Explicit duplicate report; PostgreSQL CTEs are scoped to one statement.
with bank_prompts as (
  select 'department'::text as kind, q.service_branch, q.department_id::text as bank_id,
    lower(regexp_replace(btrim(q.prompt),'[[:space:]]+',' ','g')) as prompt_key
  from public.department_questions q
  join public.department_catalog d on d.id=q.department_id and d.service_branch=q.service_branch and d.active
  where q.active
  union all
  select 'vehicle', c.service_branch, q.vehicle_id::text,
    lower(regexp_replace(btrim(q.prompt),'[[:space:]]+',' ','g'))
  from public.vehicle_brevetto_question_bank q
  join public.vehicle_brevetto_catalog c on c.id=q.vehicle_id and c.active
  where q.active
)
select kind, service_branch, prompt_key, count(distinct bank_id) as banks_reusing_prompt
from bank_prompts group by kind, service_branch, prompt_key
having count(distinct bank_id)>1
order by kind, service_branch, banks_reusing_prompt desc, prompt_key;

-- Report source metadata support, including missing columns.
with expected_tables(table_name) as (
  values ('quiz_questions'),('department_questions'),('vehicle_brevetto_question_bank')
)
select e.table_name,
  coalesce(bool_or(c.column_name='source_url'),false) as has_source_url,
  coalesce(bool_or(c.column_name='source_note'),false) as has_source_note
from expected_tables e
left join information_schema.columns c on c.table_schema='public' and c.table_name=e.table_name
group by e.table_name order by e.table_name;
