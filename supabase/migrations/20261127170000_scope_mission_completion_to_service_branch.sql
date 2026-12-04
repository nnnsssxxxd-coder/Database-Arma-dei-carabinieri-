-- A mission completion is a per-Corps achievement. A user who is
-- authorized in more than one institution must be able to complete the
-- same mission identifier independently in each branch.
begin;

alter table public.game_mission_completions
  drop constraint if exists game_mission_completions_user_id_mission_id_key;

alter table public.game_mission_completions
  add constraint game_mission_completions_user_branch_mission_key
  unique (user_id, service_branch, mission_id);

comment on constraint game_mission_completions_user_branch_mission_key
  on public.game_mission_completions is
  'Prevents duplicate completion within one user and service branch while preserving independent progress across institutions.';

commit;
