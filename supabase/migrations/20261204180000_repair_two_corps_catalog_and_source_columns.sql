-- Recovery migration for the two supported website environments only.
-- Additive and idempotent: no question, account, membership, password or progress rows
-- are changed. Do not apply until production migration history has been reconciled.
begin;

alter table public.quiz_questions
  add column if not exists source_url text,
  add column if not exists source_note text;

alter table public.department_questions
  add column if not exists source_url text,
  add column if not exists source_note text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname='quiz_questions_source_pair_check'
      and conrelid='public.quiz_questions'::regclass
  ) then
    alter table public.quiz_questions
      add constraint quiz_questions_source_pair_check
      check (
        (source_url is null and source_note is null)
        or (
          source_url is not null and source_note is not null
          and source_url ~ '^https://[^[:space:]]+$'
          and length(btrim(source_note)) >= 40
        )
      );
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname='department_questions_source_pair_check'
      and conrelid='public.department_questions'::regclass
  ) then
    alter table public.department_questions
      add constraint department_questions_source_pair_check
      check (
        (source_url is null and source_note is null)
        or (
          source_url is not null and source_note is not null
          and source_url ~ '^https://[^[:space:]]+$'
          and length(btrim(source_note)) >= 40
        )
      );
  end if;
end
$$;

comment on column public.quiz_questions.source_url is
  'HTTPS institutional or normative source supporting this exact question.';
comment on column public.quiz_questions.source_note is
  'Specific citation note explaining which part of the source supports this question.';
comment on column public.department_questions.source_url is
  'HTTPS institutional or normative source supporting this exact department question.';
comment on column public.department_questions.source_note is
  'Specific citation note explaining which part of the source supports this department question.';

-- The four pre-existing Carabinieri entries are preserved. These seven entries
-- complete the requested 11-item didactic catalogue without seeding fake quizzes.
insert into public.department_catalog
  (id,name,description,source_url,active,service_branch)
values
  (
    'cc_scuole',
    'Comando delle Scuole dell’Arma',
    'Vertice dell’organizzazione addestrativa: dirige, coordina e controlla gli istituti di istruzione e gli assetti formativi dell’Arma.',
    'https://www.carabinieri.it/in-vostro-aiuto/amm-trasp/amm-trasp-cc/organizzazione/articolazione-degli-uffici/organigramma/comando-delle-scuole',
    true,'carabinieri'
  ),
  (
    'cc_mobile',
    'Comando Unità Mobili e Specializzate',
    'Comando di vertice dell’organizzazione mobile e speciale, con funzioni di direzione, coordinamento e controllo delle componenti dipendenti.',
    'https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale',
    true,'carabinieri'
  ),
  (
    'cc_cufaa',
    'Comando Unità Forestali, Ambientali e Agroalimentari',
    'Comando specializzato nelle materie forestali, ambientali, territoriali, della biodiversità e della sicurezza agroalimentare.',
    'https://www.carabinieri.it/chi-siamo/oggi/organizzazione/tutela-forestale-ambientale-e-agroalimentare',
    true,'carabinieri'
  ),
  (
    'cc_nas',
    'Comando Carabinieri per la Tutela della Salute (NAS)',
    'Comando specializzato nella prevenzione e nel contrasto degli illeciti che incidono sulla salute pubblica.',
    'https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale/comando-carabinieri-per-la-tutela-della-salute',
    true,'carabinieri'
  ),
  (
    'cc_nil',
    'Comando Carabinieri per la Tutela del Lavoro',
    'Comando specializzato nella vigilanza e tutela della normativa in materia di lavoro, previdenza e assistenza sociale.',
    'https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale/comando-per-la-tutela-del-lavoro',
    true,'carabinieri'
  ),
  (
    'cc_tpc',
    'Comando Carabinieri per la Tutela del Patrimonio Culturale',
    'Comando specializzato nella prevenzione e nel contrasto dei reati contro il patrimonio culturale.',
    'https://www.carabinieri.it/chi-siamo/oggi/organizzazione/mobile-e-speciale/comando-carabinieri-per-la-tutela-del-patrimonio-culturale',
    true,'carabinieri'
  ),
  (
    'cc_agroalimentare',
    'Comando Carabinieri per la Tutela Agroalimentare',
    'Reparto dipendente dal CUFAA, dedicato alla tutela della filiera agroalimentare e ai controlli nei settori di competenza.',
    'https://www.carabinieri.it/chi-siamo/oggi/organizzazione/tutela-forestale-ambientale-e-agroalimentare',
    true,'carabinieri'
  )
on conflict (id) do nothing;

do $$
declare
  v_count integer;
begin
  select count(*) into v_count
  from public.department_catalog
  where service_branch='carabinieri' and active=true;

  if v_count <> 11 then
    raise exception 'Catalogo Carabinieri non riconciliato: attesi 11 reparti attivi, trovati %', v_count;
  end if;

  if exists (
    select 1 from public.department_catalog
    where id in ('cc_scuole','cc_mobile','cc_cufaa','cc_nas','cc_nil','cc_tpc','cc_agroalimentare')
      and service_branch <> 'carabinieri'
  ) then
    raise exception 'Conflitto identificativi nel catalogo Carabinieri: verifica manuale richiesta';
  end if;
end
$$;

commit;
