-- Fail closed when one service branch reuses the same active prompt across departments.
-- The check is branch-scoped: identical text in another institution does not affect this one.
begin;

create or replace function public.department_bank_has_cross_department_duplicates(p_service_branch text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select
    p_service_branch is null
    or p_service_branch not in ('carabinieri','finanza','polizia','esercito','marina','aeronautica')
    or exists (
      select 1
      from public.department_questions q
      where q.service_branch = p_service_branch
        and q.active = true
      group by lower(regexp_replace(btrim(q.prompt), '[[:space:]]+', ' ', 'g'))
      having count(distinct q.department_id) > 1
    );
$function$;

revoke all on function public.department_bank_has_cross_department_duplicates(text)
  from public, anon, authenticated;
grant execute on function public.department_bank_has_cross_department_duplicates(text)
  to service_role;

comment on function public.department_bank_has_cross_department_duplicates(text) is
  'Returns true when active department quiz prompts are reused across distinct departments within the same service branch.';

create or replace function public.vehicle_bank_has_cross_vehicle_duplicates(p_service_branch text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select
    p_service_branch is null
    or p_service_branch not in ('carabinieri','finanza','polizia','esercito','marina','aeronautica')
    or exists (
      select 1
      from public.vehicle_brevetto_question_bank q
      join public.vehicle_brevetto_catalog c
        on c.id = q.vehicle_id
       and c.active = true
      where c.service_branch = p_service_branch
        and q.active = true
      group by lower(regexp_replace(btrim(q.prompt), '[[:space:]]+', ' ', 'g'))
      having count(distinct q.vehicle_id) > 1
    );
$function$;

revoke all on function public.vehicle_bank_has_cross_vehicle_duplicates(text)
  from public, anon, authenticated;
grant execute on function public.vehicle_bank_has_cross_vehicle_duplicates(text)
  to service_role;

comment on function public.vehicle_bank_has_cross_vehicle_duplicates(text) is
  'Returns true when active vehicle quiz prompts are reused across distinct vehicles within the same service branch.';

commit;
