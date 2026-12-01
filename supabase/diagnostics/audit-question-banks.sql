-- Read-only audit for quiz-bank readiness. Safe on the current two-Corps production schema
-- and on the six-Corps schema after the source-metadata migration is applied.
-- This report checks structure and traceability fields; it does NOT replace editorial
-- verification that each cited source actually supports its specific question.

with question_rows as (
  select
    'general'::text as kind,
    q.service_branch as branch,
    q.service_branch as bank_id,
    q.service_branch as bank_label,
    q.prompt,
    q.options,
    q.correct_index,
    q.explanation,
    null::text as category,
    to_jsonb(q) as row_json
  from public.quiz_questions q
  where q.active = true

  union all

  select
    'department',
    q.service_branch,
    q.department_id,
    c.name,
    q.prompt,
    q.options,
    q.correct_index,
    q.explanation,
    null::text,
    to_jsonb(q)
  from public.department_questions q
  join public.department_catalog c
    on c.id = q.department_id
   and c.service_branch = q.service_branch
  where q.active = true and c.active = true

  union all

  select
    'vehicle',
    c.service_branch,
    q.vehicle_id,
    c.display_name,
    q.prompt,
    q.options,
    q.correct_index,
    q.explanation,
    q.category,
    to_jsonb(q)
  from public.vehicle_brevetto_question_bank q
  join public.vehicle_brevetto_catalog c on c.id = q.vehicle_id
  where q.active = true and c.active = true
),
validated as (
  select *,
    lower(regexp_replace(btrim(prompt), '[[:space:]]+', ' ', 'g')) as normalized_prompt,
    case
      when jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4 then
        (select count(distinct lower(btrim(option_value))) = 4
         from jsonb_array_elements_text(options) as option_rows(option_value))
      else false
    end as four_distinct_options,
    correct_index between 0 and 3 as valid_answer_index,
    length(btrim(coalesce(explanation, ''))) >= 20 as explanation_length_ok,
    coalesce(row_json ->> 'source_url', '') ~ '^https://[^[:space:]]+$'
      and length(btrim(coalesce(row_json ->> 'source_note', ''))) >= 40 as source_fields_present
  from question_rows
)
select
  kind,
  branch,
  bank_id,
  bank_label,
  count(*)::integer as active_questions,
  count(distinct normalized_prompt)::integer as distinct_prompts,
  count(*) filter (where four_distinct_options and valid_answer_index)::integer as valid_four_choice_rows,
  count(*) filter (where explanation_length_ok)::integer as explanations_at_least_20_chars,
  count(*) filter (where source_fields_present)::integer as rows_with_source_fields,
  count(*) filter (where category = 'physics')::integer as physics,
  count(*) filter (where category = 'technical')::integer as technical,
  count(*) filter (where category = 'regulations')::integer as regulations,
  case
    when kind in ('general', 'department') then
      count(*) = 100
      and count(distinct normalized_prompt) = 100
      and count(*) filter (where four_distinct_options and valid_answer_index) = 100
      and count(*) filter (where explanation_length_ok) = 100
      and count(*) filter (where source_fields_present) = 100
    when kind = 'vehicle' then
      count(*) = 100
      and count(distinct normalized_prompt) = 100
      and count(*) filter (where four_distinct_options and valid_answer_index) = 100
      and count(*) filter (where explanation_length_ok) = 100
      and count(*) filter (where source_fields_present) = 100
      and count(*) filter (where category = 'physics') = 30
      and count(*) filter (where category = 'technical') = 40
      and count(*) filter (where category = 'regulations') = 30
    else false
  end as structurally_ready
from validated
group by kind, branch, bank_id, bank_label
order by kind, branch, bank_label;

with duplicate_prompts as (
  select
    'department'::text as kind,
    q.service_branch as branch,
    lower(regexp_replace(btrim(q.prompt), '[[:space:]]+', ' ', 'g')) as normalized_prompt,
    count(distinct q.department_id)::integer as banks_sharing_prompt
  from public.department_questions q
  join public.department_catalog c
    on c.id = q.department_id
   and c.service_branch = q.service_branch
  where q.active = true and c.active = true
  group by q.service_branch, lower(regexp_replace(btrim(q.prompt), '[[:space:]]+', ' ', 'g'))
  having count(distinct q.department_id) > 1

  union all

  select
    'vehicle',
    c.service_branch,
    lower(regexp_replace(btrim(q.prompt), '[[:space:]]+', ' ', 'g')),
    count(distinct q.vehicle_id)::integer
  from public.vehicle_brevetto_question_bank q
  join public.vehicle_brevetto_catalog c on c.id = q.vehicle_id
  where q.active = true and c.active = true
  group by c.service_branch, lower(regexp_replace(btrim(q.prompt), '[[:space:]]+', ' ', 'g'))
  having count(distinct q.vehicle_id) > 1
)
select
  kind,
  branch,
  count(*)::integer as duplicated_prompt_groups,
  sum(banks_sharing_prompt - 1)::integer as repeated_bank_occurrences,
  max(banks_sharing_prompt)::integer as max_banks_sharing_one_prompt
from duplicate_prompts
group by kind, branch
order by kind, branch;

select
  table_name,
  bool_or(column_name = 'source_url') as has_source_url,
  bool_or(column_name = 'source_note') as has_source_note
from information_schema.columns
where table_schema = 'public'
  and table_name in ('quiz_questions', 'department_questions', 'vehicle_brevetto_question_bank')
group by table_name
order by table_name;
