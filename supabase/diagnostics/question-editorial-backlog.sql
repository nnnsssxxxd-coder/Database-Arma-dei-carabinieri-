-- Read-only editorial backlog for source verification and question repair.
-- Works before or after source_url/source_note columns are added to general/dept banks:
-- to_jsonb(row) safely returns NULL for columns that do not yet exist.
with all_questions as (
  select
    q.id::text as question_id,
    'general'::text as bank_type,
    q.service_branch as service_branch,
    q.service_branch as bank_id,
    q.prompt,
    q.options,
    q.correct_index,
    q.explanation,
    q.category,
    to_jsonb(q) as row_json
  from public.quiz_questions q
  where q.active = true

  union all

  select
    q.id::text,
    'department',
    q.service_branch,
    q.department_id,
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
    q.id::text,
    'vehicle',
    c.service_branch,
    q.vehicle_id,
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
normalized as (
  select *,
    row_json ->> 'source_url' as source_url,
    row_json ->> 'source_note' as source_note,
    lower(regexp_replace(btrim(prompt), '[[:space:]]+', ' ', 'g')) as prompt_key
  from all_questions
),
duplicate_keys as (
  select bank_type,service_branch,bank_id,prompt_key
  from normalized
  group by bank_type,service_branch,bank_id,prompt_key
  having count(*) > 1
)
select
  n.bank_type,
  n.service_branch,
  n.bank_id,
  n.question_id,
  n.prompt,
  n.category,
  n.explanation,
  n.source_url,
  n.source_note,
  case
    when n.source_url is null or n.source_url = '' then 'missing_source_url'
    when n.source_note is null or length(btrim(n.source_note)) < 40 then 'missing_or_short_source_note'
    when n.source_url !~ '^https://[^[:space:]]+
    else 'review'
  end as editorial_issue
from normalized n
left join duplicate_keys d
  on d.bank_type=n.bank_type
 and d.service_branch=n.service_branch
 and d.bank_id=n.bank_id
 and d.prompt_key=n.prompt_key
where
  n.source_url is null
  or n.source_note is null
  or length(btrim(coalesce(n.source_note,''))) < 40
  or n.source_url !~ '^https://[^[:space:]]+$'
  or lower(coalesce(n.explanation,'')) like '%risposta corretta secondo le informazioni istituzionali%'
  or lower(n.prompt) like '%individua l''affermazione corretta%'
  or lower(n.prompt) like '%nel quadro delle competenze%'
  or lower(n.prompt) like '%seleziona l''alternativa corretta%'
  or length(btrim(coalesce(n.explanation,''))) < 20
  or jsonb_typeof(n.options) <> 'array'
  or jsonb_array_length(n.options) <> 4
  or (select count(distinct lower(btrim(o))) from jsonb_array_elements_text(n.options) o) <> 4
  or n.correct_index not between 0 and 3
  or d.prompt_key is not null
order by n.bank_type,n.service_branch,n.bank_id,n.question_id;
 then 'invalid_source_url_format'
    when lower(coalesce(n.explanation,'')) like '%risposta corretta secondo le informazioni istituzionali%' then 'generic_explanation'
    when lower(n.prompt) like '%individua l''affermazione corretta%' or lower(n.prompt) like '%nel quadro delle competenze%' or lower(n.prompt) like '%seleziona l''alternativa corretta%' then 'template_prompt'
    when length(btrim(coalesce(n.explanation,''))) < 20 then 'short_explanation'
    when jsonb_typeof(n.options) <> 'array' or jsonb_array_length(n.options) <> 4 then 'invalid_option_count'
    when (select count(distinct lower(btrim(o))) from jsonb_array_elements_text(n.options) o) <> 4 then 'duplicate_or_empty_options'
    when n.correct_index not between 0 and 3 then 'invalid_correct_index'
    when d.prompt_key is not null then 'duplicate_prompt_inside_bank'
    else 'review'
  end as editorial_issue
from normalized n
left join duplicate_keys d
  on d.bank_type=n.bank_type
 and d.service_branch=n.service_branch
 and d.bank_id=n.bank_id
 and d.prompt_key=n.prompt_key
where
  n.source_url is null
  or n.source_note is null
  or length(btrim(coalesce(n.source_note,''))) < 40
  or n.source_url !~ '^https://[^[:space:]]+$'
  or length(btrim(coalesce(n.explanation,''))) < 20
  or jsonb_typeof(n.options) <> 'array'
  or jsonb_array_length(n.options) <> 4
  or n.correct_index not between 0 and 3
  or d.prompt_key is not null
order by n.bank_type,n.service_branch,n.bank_id,n.question_id;
