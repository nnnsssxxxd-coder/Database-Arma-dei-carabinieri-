-- Keeps the production mission completion RPC aligned with the two-Corps
-- mission bank shipped in the game-engine Edge Function.
-- New sourced scenarios use a fixed 25 EXP reward, matching the existing
-- 3-question scenario reward scale. Existing legacy rewards remain unchanged.
CREATE OR REPLACE FUNCTION public.complete_game_mission(
  p_user_id uuid,
  p_mission_id text,
  p_service_branch text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_reward integer;
  v_rank integer;
  v_payload jsonb;
  v_inserted uuid;
  v_initial integer;
BEGIN
  IF p_service_branch NOT IN ('carabinieri', 'finanza') THEN
    RAISE EXCEPTION 'Corpo non valido';
  END IF;

  v_reward := CASE p_mission_id
    WHEN 'academy_orientation' THEN 15
    WHEN 'community_assistance' THEN 25
    WHEN 'missing_person' THEN 35
    WHEN 'safe_patrol' THEN 20
    WHEN 'admin_procedure_deadline' THEN 25
    WHEN 'personal_data_minimization' THEN 25
    WHEN 'invoice_formal_checks' THEN 25
    WHEN 'invoice_issuance_integrity' THEN 25
    ELSE NULL
  END;

  IF v_reward IS NULL THEN
    RAISE EXCEPTION 'Missione non valida';
  END IF;

  SELECT m.initial_rank
    INTO v_initial
  FROM public.profile_memberships AS m
  JOIN public.profiles AS p ON p.id = m.user_id
  WHERE m.user_id = p_user_id
    AND m.service_branch = p_service_branch
    AND m.active = true
    AND p.active = true
    AND p.deleted = false
  FOR UPDATE OF p;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profilo non abilitato per il Corpo';
  END IF;

  INSERT INTO public.game_mission_completions (
    user_id, service_branch, mission_id, exp_awarded
  )
  VALUES (p_user_id, p_service_branch, p_mission_id, v_reward)
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_inserted;

  IF v_inserted IS NULL THEN
    RETURN jsonb_build_object(
      'completed', false,
      'duplicate', true,
      'exp_awarded', 0
    );
  END IF;

  SELECT payload
    INTO v_payload
  FROM public.progress
  WHERE user_id = p_user_id
    AND service_branch = p_service_branch
  FOR UPDATE;

  v_payload := COALESCE(
    v_payload,
    jsonb_build_object('rank', v_initial, 'exp', 0, 'totalExp', 0)
  );

  v_rank := GREATEST(
    COALESCE((v_payload->>'rank')::integer, 0),
    v_initial
  );

  v_payload := jsonb_set(
    jsonb_set(
      jsonb_set(
        v_payload,
        '{rank}',
        to_jsonb(v_rank),
        true
      ),
      '{exp}',
      to_jsonb(GREATEST(0, COALESCE((v_payload->>'exp')::integer, 0)) + v_reward),
      true
    ),
    '{totalExp}',
    to_jsonb(GREATEST(0, COALESCE((v_payload->>'totalExp')::integer, 0)) + v_reward),
    true
  );

  INSERT INTO public.progress (user_id, service_branch, payload, updated_at)
  VALUES (p_user_id, p_service_branch, v_payload, now())
  ON CONFLICT (user_id, service_branch)
  DO UPDATE SET payload = EXCLUDED.payload, updated_at = now();

  RETURN jsonb_build_object(
    'completed', true,
    'duplicate', false,
    'exp_awarded', v_reward,
    'progress', v_payload,
    'service_branch', p_service_branch
  );
END;
$function$;
