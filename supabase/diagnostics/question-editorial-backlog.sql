-- Read-only editorial backlog for source verification and question repair.
-- Compatible with the live schema before source_url/source_note are added to
-- general and department banks: to_jsonb(row) safely returns NULL for absent keys.
with all_questions as (
  select q.id::text question_id, 'general'::text bank_type,
         q.service_branch, q.service_branch bank_id, q.prompt, q.options,
         q.correct_index, q.explanation, q.category, to_jsonb(q) row_json
  from public.quiz_questions q where q.active
  union all
  select q.id::text, 'department', q.service_branch, q.department_id,
         q.prompt, q.options, q.correct_index, q.explanation, null::text, to_jsonb(q)
  from public.department_questions q
  join public.department_catalog c
    on c.id=q.department_id and c.service_branch=q.service_branch
  where q.active and c.active
  union all
  select q.id::text, 'vehicle', c.service_branch, q.vehicle_id,
         q.prompt, q.options, q.correct_index, q.explanation, q.category, to_jsonb(q)
  from public.vehicle_brevetto_question_bank q
  join public.vehicle_brevetto_catalog c on c.id=q.vehicle_id
  where q.active and c.active
),
normalized as (
  select *,
    row_json->>'source_url' source_url,
    row_json->>'source_note' source_note,
    lower(regexp_replace(btrim(prompt),'[[:space:]]+',' ','g')) prompt_key
  from all_questions
),
duplicate_keys as (
  select bank_type,service_branch,bank_id,prompt_key
  from normalized
  group by bank_type,service_branch,bank_id,prompt_key
  having count(*)>1
),
classified as (
  select n.*,
    array_remove(array[
      case when coalesce(n.source_url,'')='' then 'missing_source_url' end,
      case when coalesce(n.source_note,'')='' or length(btrim(n.source_note))<40 then 'missing_or_short_source_note' end,
      case when coalesce(n.source_url,'')<>'' and n.source_url !~ '^https://[^[:space:]]+$' then 'invalid_source_url_format' end,
      case when lower(coalesce(n.explanation,'')) like '%risposta corretta secondo le informazioni istituzionali%' then 'generic_explanation' end,
      case when lower(n.prompt) like '%individua l''affermazione corretta%'
             or lower(n.prompt) like '%nel quadro delle competenze%'
             or lower(n.prompt) like '%seleziona l''alternativa corretta%' then 'template_prompt' end,
      case when length(btrim(coalesce(n.explanation,'')))<20 then 'short_explanation' end,
      case when jsonb_typeof(n.options)<>'array' or jsonb_array_length(n.options)<>4 then 'invalid_option_count' end,
      case when jsonb_typeof(n.options)='array' and
        (select count(distinct lower(btrim(o))) from jsonb_array_elements_text(n.options) o)<>4
        then 'duplicate_or_empty_options' end,
      case when n.correct_index not between 0 and 3 then 'invalid_correct_index' end,
      case when d.prompt_key is not null then 'duplicate_prompt_inside_bank' end
    ]::text[],null) editorial_issues
  from normalized n
  left join duplicate_keys d
    on d.bank_type=n.bank_type
   and d.service_branch=n.service_branch
   and d.bank_id=n.bank_id
   and d.prompt_key=n.prompt_key
)
select bank_type,service_branch,bank_id,question_id,prompt,category,
       explanation,source_url,source_note,editorial_issues
from classified
where cardinality(editorial_issues)>0
order by bank_type,service_branch,bank_id,question_id;
