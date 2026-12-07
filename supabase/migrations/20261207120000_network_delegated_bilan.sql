-- KŌMØ Réseau — bilan délégué et revue à distance (07/12/2026).
--
-- STATUT : PROPOSÉ. Non appliqué. À appliquer sur KOMO Pulse après revue, idéalement sur une branche Supabase.
--
-- Un réseau (par exemple un réseau de centres partenaires) regroupe des centres existants (organizations).
-- Dans chaque centre, un opérateur certifié réalise le bilan standard du réseau avec la valise ; le référent
-- KŌMØ revoit chaque bilan transmis, échange avec le patient en visioconférence et décide :
-- validé, reprise demandée ou orientation vers un médecin. Le propriétaire du réseau voit des indicateurs
-- agrégés par centre, jamais un dossier patient.
--
-- Principes :
--   * Aucune table existante n'est modifiée. Nouvelles tables seulement, RLS activée sans politique :
--     tout passe par les fonctions ci-dessous, qui vérifient l'appelant (auth.uid()) à chaque appel.
--   * Le référent ne voit que les bilans qu'un centre lui a transmis, et chaque ouverture de dossier est
--     tracée (network_review_events, en ajout seul).
--   * Une décision « validé » ou « orienté » est définitive ; une reprise peut être retransmise.
--   * La visio est pair à pair (WebRTC) : seuls les messages de connexion transitent ici, et ils sont
--     effacés à la fin de l'appel. Aucune image ni aucun son n'est enregistré.
--   * Fonctions SECURITY DEFINER avec search_path vide, exécutables par « authenticated » seulement.

begin;

-- ---------------------------------------------------------------- tables

create table public.care_networks (
  id                         uuid primary key default gen_random_uuid(),
  slug                       text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name                       text not null check (char_length(name) between 2 and 120),
  standard_track             text not null default 'locomotor_longevity',
  protocol_code              text not null default 'KOMO_MOTION_V3',
  protocol_version           text not null default '3.0.0',
  supervised_bilans_required integer not null default 5 check (supervised_bilans_required between 1 and 50),
  certification_months       integer not null default 12 check (certification_months between 1 and 36),
  kit_check_required         boolean not null default true,
  status                     text not null default 'active' check (status in ('active', 'suspended')),
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);

-- Un centre appartient à un seul réseau.
create table public.care_network_centers (
  network_id       uuid not null references public.care_networks (id) on delete restrict,
  organization_id  uuid not null unique references public.organizations (id) on delete restrict,
  status           text not null default 'active' check (status in ('active', 'suspended')),
  joined_at        timestamptz not null default now(),
  primary key (network_id, organization_id)
);

-- owner : propriétaire du réseau (indicateurs agrégés) · referent : référent KŌMØ (revue, visio, certification).
create table public.care_network_members (
  network_id  uuid not null references public.care_networks (id) on delete restrict,
  user_id     uuid not null references auth.users (id) on delete restrict,
  role        text not null check (role in ('owner', 'referent')),
  status      text not null default 'active' check (status in ('active', 'revoked')),
  created_at  timestamptz not null default now(),
  primary key (network_id, user_id, role)
);

create table public.network_operator_certifications (
  id                    uuid primary key default gen_random_uuid(),
  network_id            uuid not null references public.care_networks (id) on delete restrict,
  user_id               uuid not null references auth.users (id) on delete restrict,
  status                text not null check (status in ('training', 'certified', 'suspended')),
  track                 text not null,
  protocol_version      text not null,
  supervised_validated  integer not null default 0 check (supervised_validated >= 0),
  enrolled_by           uuid references auth.users (id),
  certified_by          uuid references auth.users (id),
  certified_at          timestamptz,
  expires_at            timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (network_id, user_id),
  check (status <> 'certified' or (certified_at is not null and expires_at is not null and certified_by is not null))
);

create table public.network_kit_checks (
  id                 uuid primary key default gen_random_uuid(),
  organization_id    uuid not null references public.organizations (id) on delete restrict,
  kit_id             uuid not null references public.device_kits (id) on delete restrict,
  checked_by         uuid not null references auth.users (id) on delete restrict,
  check_date         date not null default (now() at time zone 'Europe/Paris')::date,
  checklist_version  text not null,
  items              jsonb not null check (jsonb_typeof(items) = 'object'),
  passed             boolean not null,
  notes              text not null default '' check (char_length(notes) <= 500),
  created_at         timestamptz not null default now()
);
create index network_kit_checks_kit_idx on public.network_kit_checks (organization_id, check_date desc);

create table public.network_reviews (
  id                uuid primary key default gen_random_uuid(),
  network_id        uuid not null references public.care_networks (id) on delete restrict,
  organization_id   uuid not null references public.organizations (id) on delete restrict,
  session_id        uuid not null unique references public.pulse_motion_live_sessions (id) on delete restrict,
  operator_user_id  uuid not null references auth.users (id) on delete restrict,
  mode              text not null check (mode in ('certified', 'supervised')),
  status            text not null default 'submitted'
                    check (status in ('submitted', 'in_review', 'validated', 'retest_requested', 'referred')),
  cycle             integer not null default 1 check (cycle between 1 and 10),
  summary           jsonb not null default '{}' check (jsonb_typeof(summary) = 'object'),
  consent_attested  boolean not null check (consent_attested),
  kit_check_id      uuid references public.network_kit_checks (id) on delete restrict,
  submitted_at      timestamptz not null default now(),
  opened_at         timestamptz,
  decided_at        timestamptz,
  decided_by        uuid references auth.users (id),
  decision_note     text not null default '' check (char_length(decision_note) <= 2000),
  retest_steps      text[] not null default '{}',
  visio_status      text not null default 'none' check (visio_status in ('none', 'live', 'ended')),
  visio_started_at  timestamptz,
  visio_ended_at    timestamptz,
  check ((status in ('validated', 'retest_requested', 'referred')) = (decided_at is not null)),
  check (status <> 'retest_requested' or cardinality(retest_steps) > 0)
);
create index network_reviews_queue_idx on public.network_reviews (network_id, status, submitted_at);

-- Traçabilité, en ajout seul : transmission, ouverture du dossier, décisions, visio, certification.
create table public.network_review_events (
  id          bigserial primary key,
  network_id  uuid not null references public.care_networks (id) on delete restrict,
  review_id   uuid references public.network_reviews (id) on delete restrict,
  actor       uuid not null,
  action      text not null,
  detail      jsonb not null default '{}',
  at          timestamptz not null default now()
);
create index network_review_events_review_idx on public.network_review_events (review_id, at);

create table public.network_visio_signals (
  id             bigserial primary key,
  review_id      uuid not null references public.network_reviews (id) on delete cascade,
  sender         text not null check (sender in ('center', 'referent')),
  connection_id  uuid not null,
  kind           text not null check (kind in ('hello', 'offer', 'answer', 'ice', 'bye')),
  payload        jsonb not null default '{}' check (octet_length(payload::text) <= 40000),
  created_at     timestamptz not null default now()
);
create index network_visio_signals_idx on public.network_visio_signals (review_id, id);

create or replace function public.network_forbid_mutation()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'network: % on % is not allowed (append-only)', tg_op, tg_table_name using errcode = 'insufficient_privilege';
end $$;
create trigger network_review_events_append_only before update or delete on public.network_review_events
  for each row execute function public.network_forbid_mutation();
create trigger network_review_events_no_truncate before truncate on public.network_review_events
  for each statement execute function public.network_forbid_mutation();

alter table public.care_networks enable row level security;
alter table public.care_network_centers enable row level security;
alter table public.care_network_members enable row level security;
alter table public.network_operator_certifications enable row level security;
alter table public.network_kit_checks enable row level security;
alter table public.network_reviews enable row level security;
alter table public.network_review_events enable row level security;
alter table public.network_visio_signals enable row level security;

-- ---------------------------------------------------------------- helpers (internal)

-- Rôles de centre autorisés à réaliser ou transmettre un bilan (mêmes rôles que motion-live-test, sans « viewer »).
create or replace function public.network_center_role(p_center uuid)
returns text language sql stable security definer set search_path = '' as $$
  select m.role from public.organization_members m
  join public.organizations o on o.id = m.organization_id
  where m.organization_id = p_center and m.user_id = auth.uid() and m.status = 'active'
    and m.role in ('owner', 'clinical_admin', 'physician', 'operator', 'coordinator')
    and o.status = 'active'
$$;

create or replace function public.network_of_center(p_center uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select c.network_id from public.care_network_centers c
  join public.care_networks n on n.id = c.network_id
  where c.organization_id = p_center and c.status = 'active' and n.status = 'active'
$$;

create or replace function public.network_has_role(p_network uuid, p_role text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.care_network_members
                 where network_id = p_network and user_id = auth.uid() and role = p_role and status = 'active')
$$;

create or replace function public.network_log(p_network uuid, p_review uuid, p_action text, p_detail jsonb default '{}')
returns void language sql security definer set search_path = '' as $$
  insert into public.network_review_events (network_id, review_id, actor, action, detail)
  values (p_network, p_review, auth.uid(), p_action, coalesce(p_detail, '{}'))
$$;

create or replace function public.network_fail(p_code text)
returns void language plpgsql set search_path = '' as $$
begin
  raise exception '%', p_code using errcode = 'P0001';
end $$;

-- ---------------------------------------------------------------- context

-- Ce que l'utilisateur connecté peut faire dans les réseaux : référent, propriétaire, membre de centre.
create or replace function public.network_my_context()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  today date := (now() at time zone 'Europe/Paris')::date;
begin
  if uid is null then perform public.network_fail('not_authenticated'); end if;
  return jsonb_build_object(
    'user_id', uid,
    'networks', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', n.id, 'slug', n.slug, 'name', n.name, 'roles', r.roles,
        'standard_track', n.standard_track, 'protocol_version', n.protocol_version,
        'supervised_bilans_required', n.supervised_bilans_required, 'certification_months', n.certification_months)
        order by n.name)
      from public.care_networks n
      join (select network_id, jsonb_agg(role order by role) as roles from public.care_network_members
            where user_id = uid and status = 'active' group by network_id) r on r.network_id = n.id
      where n.status = 'active'), '[]'::jsonb),
    'centers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'name', o.name, 'city', o.city, 'clinical_data_status', o.clinical_data_status,
        'member_role', m.role, 'network_id', n.id, 'network_name', n.name,
        'standard_track', n.standard_track, 'protocol_version', n.protocol_version,
        'supervised_bilans_required', n.supervised_bilans_required, 'kit_check_required', n.kit_check_required,
        'certification_months', n.certification_months,
        'kits', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', k.id, 'kit_code', k.kit_code, 'display_name', k.display_name, 'status', k.status,
            'today', (select jsonb_build_object('passed', kc.passed, 'at', kc.created_at)
                      from public.network_kit_checks kc
                      where kc.kit_id = k.id and kc.check_date = today
                      order by kc.created_at desc limit 1))
            order by k.kit_code)
          from public.device_kits k where k.organization_id = o.id and k.status = 'active'), '[]'::jsonb))
        order by o.name)
      from public.organization_members m
      join public.organizations o on o.id = m.organization_id and o.status = 'active'
      join public.care_network_centers c on c.organization_id = o.id and c.status = 'active'
      join public.care_networks n on n.id = c.network_id and n.status = 'active'
      where m.user_id = uid and m.status = 'active'
        and m.role in ('owner', 'clinical_admin', 'physician', 'operator', 'coordinator')), '[]'::jsonb),
    'certifications', coalesce((
      select jsonb_agg(jsonb_build_object(
        'network_id', c.network_id, 'status', c.status, 'track', c.track, 'protocol_version', c.protocol_version,
        'supervised_validated', c.supervised_validated, 'certified_at', c.certified_at, 'expires_at', c.expires_at))
      from public.network_operator_certifications c where c.user_id = uid), '[]'::jsonb)
  );
end $$;

-- ---------------------------------------------------------------- centre

create or replace function public.network_kit_check_save(p_kit uuid, p_items jsonb, p_notes text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  kit record;
  required text[] := array['forcedecks_zero', 'forcedecks_mass_check', 'dynamo_ready', 'vald_apps', 'walkway_4m',
                           'chair_table', 'photo_setup', 'ipad_visio', 'safety_zone'];
  k text;
  ok boolean := true;
  saved uuid;
begin
  select id, organization_id, status into kit from public.device_kits where id = p_kit;
  if kit.id is null or kit.status <> 'active' then perform public.network_fail('kit_not_found'); end if;
  if public.network_center_role(kit.organization_id) is null then perform public.network_fail('not_center_member'); end if;
  if public.network_of_center(kit.organization_id) is null then perform public.network_fail('center_not_in_network'); end if;
  if p_items is null or jsonb_typeof(p_items) <> 'object' then perform public.network_fail('invalid_items'); end if;
  for k in select jsonb_object_keys(p_items) loop
    if not k = any (required) then perform public.network_fail('unknown_item'); end if;
    if jsonb_typeof(p_items -> k) <> 'boolean' then perform public.network_fail('invalid_items'); end if;
  end loop;
  foreach k in array required loop
    ok := ok and coalesce((p_items ->> k)::boolean, false);
  end loop;
  insert into public.network_kit_checks (organization_id, kit_id, checked_by, checklist_version, items, passed, notes)
  values (kit.organization_id, kit.id, auth.uid(), 'VALISE_V1', p_items, ok, left(coalesce(p_notes, ''), 500))
  returning id into saved;
  return jsonb_build_object('id', saved, 'passed', ok);
end $$;

-- Bilans terminés du centre (30 derniers jours, et tous ceux déjà transmis), avec l'état de leur revue.
create or replace function public.network_center_sessions(p_center uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if public.network_center_role(p_center) is null then perform public.network_fail('not_center_member'); end if;
  if public.network_of_center(p_center) is null then perform public.network_fail('center_not_in_network'); end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'session_id', s.id, 'display_code', s.display_code, 'completed_at', s.completed_at,
      'track', s.progress -> 'protocol' ->> 'track', 'protocol_version', s.progress -> 'protocol' ->> 'version',
      'operator_user_id', s.operator_user_id, 'mine', s.operator_user_id = auth.uid(),
      'patient_label', p.first_name || ' ' || left(p.last_name, 1) || '.',
      'data_classification', p.data_classification,
      'progress', case when s.operator_user_id = auth.uid() then
                    jsonb_build_object('protocol', s.progress -> 'protocol', 'results', s.progress -> 'results',
                                       'safety_confirmed', s.progress -> 'safety_confirmed')
                  else null end,
      'review', (select jsonb_build_object('id', r.id, 'status', r.status, 'mode', r.mode, 'cycle', r.cycle,
                         'retest_steps', to_jsonb(r.retest_steps), 'decision_note', r.decision_note,
                         'visio_status', r.visio_status, 'submitted_at', r.submitted_at, 'decided_at', r.decided_at)
                 from public.network_reviews r where r.session_id = s.id))
      order by s.completed_at desc)
    from public.pulse_motion_live_sessions s
    join public.patients p on p.id = s.patient_id
    where s.organization_id = p_center and s.status = 'completed'
      and s.progress ->> 'kind' = 'physical_consultation'
      and (s.completed_at >= now() - interval '30 days'
           or exists (select 1 from public.network_reviews r where r.session_id = s.id))), '[]'::jsonb);
end $$;

-- Transmission d'un bilan au référent, par l'opérateur qui l'a réalisé.
create or replace function public.network_review_submit(p_session uuid, p_summary jsonb, p_consent_attested boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s record; n record; cert record; existing record; kit_check uuid;
  v_mode text; review uuid;
begin
  select id, organization_id, operator_user_id, status, progress, completed_at into s
  from public.pulse_motion_live_sessions where id = p_session;
  if s.id is null then perform public.network_fail('session_not_found'); end if;
  if public.network_center_role(s.organization_id) is null then perform public.network_fail('not_center_member'); end if;
  if s.operator_user_id is distinct from auth.uid() then perform public.network_fail('operator_owner_required'); end if;
  if s.status <> 'completed' or s.progress ->> 'kind' is distinct from 'physical_consultation' then
    perform public.network_fail('session_not_completed'); end if;
  select * into n from public.care_networks where id = public.network_of_center(s.organization_id);
  if n.id is null then perform public.network_fail('center_not_in_network'); end if;
  if s.progress -> 'protocol' ->> 'track' is distinct from n.standard_track then perform public.network_fail('track_not_network_standard'); end if;
  if s.progress -> 'protocol' ->> 'version' is distinct from n.protocol_version then perform public.network_fail('protocol_version_mismatch'); end if;
  if s.progress -> 'safety_confirmed' is distinct from 'true'::jsonb then perform public.network_fail('safety_not_confirmed'); end if;
  if p_consent_attested is not true then perform public.network_fail('consent_attestation_required'); end if;
  if p_summary is null or jsonb_typeof(p_summary) <> 'object' or octet_length(p_summary::text) > 20000 then
    perform public.network_fail('invalid_summary'); end if;

  select * into cert from public.network_operator_certifications where network_id = n.id and user_id = auth.uid();
  if cert.id is null then perform public.network_fail('operator_not_enrolled'); end if;
  if cert.status = 'suspended' then perform public.network_fail('operator_suspended'); end if;
  if cert.status = 'certified' then
    if cert.protocol_version <> n.protocol_version then perform public.network_fail('certification_outdated'); end if;
    if cert.expires_at <= now() then perform public.network_fail('certification_expired'); end if;
    v_mode := 'certified';
  else
    v_mode := 'supervised';
  end if;

  -- Retransmission : seulement après une demande de reprise, et chaque étape demandée refaite après la décision.
  select * into existing from public.network_reviews where session_id = s.id;
  if existing.id is not null then
    if existing.status <> 'retest_requested' then perform public.network_fail('already_submitted'); end if;
    if exists (select 1 from unnest(existing.retest_steps) st
               where coalesce(case when s.progress -> 'results' -> st ->> 'recorded_at' ~ '^\d{4}-\d{2}-\d{2}T'
                                   then (s.progress -> 'results' -> st ->> 'recorded_at')::timestamptz end,
                              '-infinity'::timestamptz) <= existing.decided_at) then
      perform public.network_fail('retest_not_done');
    end if;
  end if;

  if n.kit_check_required then
    select kc.id into kit_check from public.network_kit_checks kc
    where kc.organization_id = s.organization_id and kc.passed
      and kc.check_date = (s.completed_at at time zone 'Europe/Paris')::date
      and kc.created_at <= s.completed_at
    order by kc.created_at desc limit 1;
    if kit_check is null then perform public.network_fail('kit_check_missing'); end if;
  end if;

  if existing.id is not null then
    update public.network_reviews set status = 'submitted', cycle = cycle + 1, summary = p_summary, mode = v_mode,
      kit_check_id = coalesce(kit_check, kit_check_id), submitted_at = now(), opened_at = null, decided_at = null,
      decided_by = null, decision_note = '', retest_steps = '{}', consent_attested = true
    where id = existing.id returning id into review;
    perform public.network_log(n.id, review, 'resubmitted', jsonb_build_object('cycle', existing.cycle + 1));
  else
    insert into public.network_reviews (network_id, organization_id, session_id, operator_user_id, mode, summary,
                                        consent_attested, kit_check_id)
    values (n.id, s.organization_id, s.id, auth.uid(), v_mode, p_summary, true, kit_check)
    returning id into review;
    perform public.network_log(n.id, review, 'submitted', jsonb_build_object('mode', v_mode));
  end if;
  return jsonb_build_object('review_id', review, 'mode', v_mode, 'status', 'submitted');
end $$;

-- ---------------------------------------------------------------- référent

create or replace function public.network_review_queue()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then perform public.network_fail('not_authenticated'); end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', r.id, 'network_id', r.network_id, 'center', o.name, 'city', o.city,
      'operator', u.email, 'mode', r.mode, 'status', r.status, 'cycle', r.cycle,
      'display_code', s.display_code, 'completed_at', s.completed_at, 'submitted_at', r.submitted_at,
      'decided_at', r.decided_at, 'visio_status', r.visio_status,
      'counts', r.summary -> 'counts',
      'warnings', (select count(*) from jsonb_array_elements(coalesce(r.summary -> 'flags', '[]'::jsonb)) f
                   where f ->> 'level' in ('warn', 'block')))
      order by (r.status in ('submitted', 'in_review')) desc, r.submitted_at)
    from public.network_reviews r
    join public.organizations o on o.id = r.organization_id
    join public.pulse_motion_live_sessions s on s.id = r.session_id
    left join auth.users u on u.id = r.operator_user_id
    where public.network_has_role(r.network_id, 'referent')
      and (r.status in ('submitted', 'in_review') or r.decided_at >= now() - interval '7 days')), '[]'::jsonb);
end $$;

-- Dossier complet pour la revue. Chaque ouverture est tracée.
create or replace function public.network_review_dossier(p_review uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r record; s record; p record; o record; op text;
begin
  select * into r from public.network_reviews where id = p_review;
  if r.id is null or not public.network_has_role(r.network_id, 'referent') then perform public.network_fail('review_not_found'); end if;
  select id, display_code, completed_at, progress, patient_id into s from public.pulse_motion_live_sessions where id = r.session_id;
  select first_name, last_name, birth_date, sex_at_birth, data_classification into p from public.patients where id = s.patient_id;
  select name, city, clinical_data_status into o from public.organizations where id = r.organization_id;
  select email into op from auth.users where id = r.operator_user_id;
  if r.status = 'submitted' then
    update public.network_reviews set status = 'in_review', opened_at = now() where id = r.id;
    r.status := 'in_review';
  end if;
  perform public.network_log(r.network_id, r.id, 'dossier_opened', '{}');
  return jsonb_build_object(
    'review', jsonb_build_object('id', r.id, 'network_id', r.network_id, 'status', r.status, 'mode', r.mode,
                                 'cycle', r.cycle, 'summary', r.summary, 'decided_at', r.decided_at,
                                 'submitted_at', r.submitted_at, 'visio_status', r.visio_status,
                                 'decision_note', r.decision_note, 'retest_steps', to_jsonb(r.retest_steps)),
    'center', jsonb_build_object('id', r.organization_id, 'name', o.name, 'city', o.city,
                                 'clinical_data_status', o.clinical_data_status),
    'operator', op,
    'patient', jsonb_build_object('first_name', p.first_name, 'last_name', p.last_name, 'birth_date', p.birth_date,
                                  'sex_at_birth', p.sex_at_birth, 'data_classification', p.data_classification),
    'session', jsonb_build_object('id', s.id, 'display_code', s.display_code, 'completed_at', s.completed_at,
                                  'protocol', s.progress -> 'protocol', 'results', s.progress -> 'results',
                                  'safety_confirmed', s.progress -> 'safety_confirmed',
                                  'questionnaire', s.progress -> 'questionnaire' -> 'answers'));
end $$;

create or replace function public.network_review_decide(p_review uuid, p_decision text, p_note text default '',
                                                         p_retest_steps text[] default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r record; step text;
begin
  select * into r from public.network_reviews where id = p_review for update;
  if r.id is null or not public.network_has_role(r.network_id, 'referent') then perform public.network_fail('review_not_found'); end if;
  if r.status not in ('submitted', 'in_review') then perform public.network_fail('review_already_decided'); end if;
  if p_decision not in ('validated', 'retest_requested', 'referred') then perform public.network_fail('invalid_decision'); end if;
  if char_length(coalesce(p_note, '')) > 2000 then perform public.network_fail('note_too_long'); end if;
  if p_decision = 'referred' and char_length(trim(coalesce(p_note, ''))) < 10 then perform public.network_fail('referral_reason_required'); end if;
  if p_decision = 'retest_requested' then
    if cardinality(coalesce(p_retest_steps, '{}')) = 0 or cardinality(p_retest_steps) > 30 then perform public.network_fail('retest_steps_required'); end if;
    foreach step in array p_retest_steps loop
      if step !~ '^[a-z0-9_]{2,40}$' then perform public.network_fail('invalid_retest_step'); end if;
    end loop;
  end if;
  update public.network_reviews set status = p_decision, decided_at = now(), decided_by = auth.uid(),
    decision_note = trim(coalesce(p_note, '')),
    retest_steps = case when p_decision = 'retest_requested' then p_retest_steps else '{}' end
  where id = r.id;
  -- Un bilan supervisé validé compte pour la certification de l'opérateur.
  if p_decision = 'validated' and r.mode = 'supervised' then
    update public.network_operator_certifications set supervised_validated = supervised_validated + 1, updated_at = now()
    where network_id = r.network_id and user_id = r.operator_user_id;
  end if;
  perform public.network_log(r.network_id, r.id, 'decided', jsonb_build_object('decision', p_decision, 'cycle', r.cycle));
  return jsonb_build_object('id', r.id, 'status', p_decision);
end $$;

-- Inscription (training), certification ou suspension d'un opérateur, par le référent.
create or replace function public.network_certify_operator(p_network uuid, p_user uuid, p_status text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n record; c record;
begin
  select * into n from public.care_networks where id = p_network and status = 'active';
  if n.id is null or not public.network_has_role(p_network, 'referent') then perform public.network_fail('network_not_found'); end if;
  if p_status not in ('training', 'certified', 'suspended') then perform public.network_fail('invalid_status'); end if;
  if not exists (select 1 from public.organization_members m
                 join public.care_network_centers cc on cc.organization_id = m.organization_id and cc.network_id = p_network
                 where m.user_id = p_user and m.status = 'active'
                   and m.role in ('owner', 'clinical_admin', 'physician', 'operator', 'coordinator')) then
    perform public.network_fail('not_a_network_center_member');
  end if;
  select * into c from public.network_operator_certifications where network_id = p_network and user_id = p_user for update;
  if p_status = 'certified' and coalesce(c.supervised_validated, 0) < n.supervised_bilans_required then
    perform public.network_fail('supervised_bilans_missing');
  end if;
  if c.id is null then
    insert into public.network_operator_certifications (network_id, user_id, status, track, protocol_version, enrolled_by)
    values (p_network, p_user, p_status, n.standard_track, n.protocol_version, auth.uid());
  else
    update public.network_operator_certifications set
      status = p_status, updated_at = now(),
      track = case when p_status = 'certified' then n.standard_track else track end,
      protocol_version = case when p_status = 'certified' then n.protocol_version else protocol_version end,
      certified_by = case when p_status = 'certified' then auth.uid() else certified_by end,
      certified_at = case when p_status = 'certified' then now() else certified_at end,
      expires_at = case when p_status = 'certified' then now() + make_interval(months => n.certification_months) else expires_at end
    where id = c.id;
  end if;
  perform public.network_log(p_network, null, 'certification', jsonb_build_object('user_id', p_user, 'status', p_status));
  return jsonb_build_object('user_id', p_user, 'status', p_status);
end $$;

-- Opérateurs des centres du réseau et leur certification (pour le référent).
create or replace function public.network_operators(p_network uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.network_has_role(p_network, 'referent') then perform public.network_fail('network_not_found'); end if;
  return coalesce((
    select jsonb_agg(x order by x ->> 'center', x ->> 'email') from (
      select distinct on (m.user_id) jsonb_build_object(
        'user_id', m.user_id, 'email', u.email, 'center', o.name, 'role', m.role,
        'status', coalesce(c.status, 'none'), 'supervised_validated', coalesce(c.supervised_validated, 0),
        'expires_at', c.expires_at, 'protocol_version', c.protocol_version) as x
      from public.organization_members m
      join public.care_network_centers cc on cc.organization_id = m.organization_id and cc.network_id = p_network
      join public.organizations o on o.id = m.organization_id
      left join auth.users u on u.id = m.user_id
      left join public.network_operator_certifications c on c.network_id = p_network and c.user_id = m.user_id
      where m.status = 'active' and m.role in ('operator', 'physician', 'clinical_admin', 'coordinator')
      order by m.user_id, o.name) t), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------- visio (signalisation WebRTC)

create or replace function public.network_visio_side(p_review uuid)
returns text language plpgsql stable security definer set search_path = '' as $$
declare r record;
begin
  select network_id, organization_id into r from public.network_reviews where id = p_review;
  if r.network_id is null then return null; end if;
  if public.network_has_role(r.network_id, 'referent') then return 'referent'; end if;
  if public.network_center_role(r.organization_id) is not null then return 'center'; end if;
  return null;
end $$;

create or replace function public.network_visio_start(p_review uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  select * into r from public.network_reviews where id = p_review for update;
  if r.id is null or public.network_visio_side(p_review) is distinct from 'referent' then perform public.network_fail('review_not_found'); end if;
  if r.status = 'referred' then perform public.network_fail('review_closed'); end if;
  delete from public.network_visio_signals where review_id = r.id;
  update public.network_reviews set visio_status = 'live', visio_started_at = now(), visio_ended_at = null where id = r.id;
  perform public.network_log(r.network_id, r.id, 'visio_started', '{}');
  return jsonb_build_object('id', r.id, 'visio_status', 'live');
end $$;

create or replace function public.network_visio_end(p_review uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  select * into r from public.network_reviews where id = p_review for update;
  if r.id is null or public.network_visio_side(p_review) is null then perform public.network_fail('review_not_found'); end if;
  delete from public.network_visio_signals where review_id = r.id;
  if r.visio_status = 'live' then
    update public.network_reviews set visio_status = 'ended', visio_ended_at = now() where id = r.id;
    perform public.network_log(r.network_id, r.id, 'visio_ended', '{}');
  end if;
  return jsonb_build_object('id', r.id, 'visio_status', case when r.visio_status = 'live' then 'ended' else r.visio_status end);
end $$;

create or replace function public.network_visio_push(p_review uuid, p_connection uuid, p_kind text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare side text; live text; saved bigint;
begin
  side := public.network_visio_side(p_review);
  if side is null then perform public.network_fail('review_not_found'); end if;
  select visio_status into live from public.network_reviews where id = p_review;
  if live <> 'live' then perform public.network_fail('visio_not_live'); end if;
  if (select count(*) from public.network_visio_signals where review_id = p_review) >= 600 then
    perform public.network_fail('visio_signal_limit'); end if;
  insert into public.network_visio_signals (review_id, sender, connection_id, kind, payload)
  values (p_review, side, p_connection, p_kind, coalesce(p_payload, '{}'))
  returning id into saved;
  return jsonb_build_object('id', saved, 'sender', side);
end $$;

create or replace function public.network_visio_pull(p_review uuid, p_after bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare side text;
begin
  side := public.network_visio_side(p_review);
  if side is null then perform public.network_fail('review_not_found'); end if;
  return jsonb_build_object(
    'side', side,
    'visio_status', (select visio_status from public.network_reviews where id = p_review),
    'signals', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'connection_id', connection_id, 'kind', kind,
                                                             'payload', payload) order by id)
                         from public.network_visio_signals
                         where review_id = p_review and id > coalesce(p_after, 0) and sender <> side), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------------- propriétaire du réseau

-- Indicateurs agrégés par centre. Aucune donnée patient, aucune valeur de mesure.
create or replace function public.network_dashboard(p_network uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare n record;
begin
  select * into n from public.care_networks where id = p_network;
  if n.id is null or not (public.network_has_role(p_network, 'owner') or public.network_has_role(p_network, 'referent')) then
    perform public.network_fail('network_not_found'); end if;
  return jsonb_build_object(
    'network', jsonb_build_object('id', n.id, 'name', n.name, 'standard_track', n.standard_track,
                                  'protocol_version', n.protocol_version, 'supervised_bilans_required', n.supervised_bilans_required),
    'centers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'name', o.name, 'city', o.city, 'clinical_data_status', o.clinical_data_status,
        'kits_active', (select count(*) from public.device_kits k where k.organization_id = o.id and k.status = 'active'),
        'kit_check_days_7d', (select count(distinct kc.check_date) from public.network_kit_checks kc
                              where kc.organization_id = o.id and kc.passed and kc.check_date > (now() at time zone 'Europe/Paris')::date - 7),
        'operators_certified', (select count(distinct c.user_id) from public.network_operator_certifications c
                                join public.organization_members m on m.user_id = c.user_id and m.organization_id = o.id and m.status = 'active'
                                where c.network_id = n.id and c.status = 'certified' and c.expires_at > now()),
        'operators_training', (select count(distinct c.user_id) from public.network_operator_certifications c
                               join public.organization_members m on m.user_id = c.user_id and m.organization_id = o.id and m.status = 'active'
                               where c.network_id = n.id and c.status = 'training'),
        'bilans_30d', (select count(*) from public.network_reviews r where r.organization_id = o.id and r.submitted_at >= now() - interval '30 days'),
        'pending', (select count(*) from public.network_reviews r where r.organization_id = o.id and r.status in ('submitted', 'in_review')),
        'validated_30d', (select count(*) from public.network_reviews r where r.organization_id = o.id and r.status = 'validated' and r.decided_at >= now() - interval '30 days'),
        'retest_30d', (select count(*) from public.network_review_events e join public.network_reviews r on r.id = e.review_id
                       where r.organization_id = o.id and e.action = 'decided' and e.detail ->> 'decision' = 'retest_requested'
                         and e.at >= now() - interval '30 days'),
        'referred_30d', (select count(*) from public.network_reviews r where r.organization_id = o.id and r.status = 'referred' and r.decided_at >= now() - interval '30 days'),
        'median_turnaround_h', (select round((percentile_cont(0.5) within group (order by extract(epoch from (r.decided_at - r.submitted_at)) / 3600))::numeric, 1)
                                from public.network_reviews r where r.organization_id = o.id and r.decided_at >= now() - interval '30 days'))
        order by o.name)
      from public.care_network_centers c join public.organizations o on o.id = c.organization_id
      where c.network_id = n.id and c.status = 'active'), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------------- privileges

revoke all on public.care_networks, public.care_network_centers, public.care_network_members,
  public.network_operator_certifications, public.network_kit_checks, public.network_reviews,
  public.network_review_events, public.network_visio_signals from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on public.care_networks, public.care_network_centers, public.care_network_members,
      public.network_operator_certifications, public.network_kit_checks, public.network_reviews,
      public.network_review_events, public.network_visio_signals from anon, authenticated';
  end if;
end $$;

revoke all on function public.network_center_role(uuid), public.network_of_center(uuid), public.network_has_role(uuid, text),
  public.network_log(uuid, uuid, text, jsonb), public.network_fail(text), public.network_visio_side(uuid),
  public.network_forbid_mutation(),
  public.network_my_context(), public.network_kit_check_save(uuid, jsonb, text), public.network_center_sessions(uuid),
  public.network_review_submit(uuid, jsonb, boolean), public.network_review_queue(), public.network_review_dossier(uuid),
  public.network_review_decide(uuid, text, text, text[]), public.network_certify_operator(uuid, uuid, text),
  public.network_operators(uuid), public.network_visio_start(uuid), public.network_visio_end(uuid),
  public.network_visio_push(uuid, uuid, text, jsonb), public.network_visio_pull(uuid, bigint), public.network_dashboard(uuid)
  from public;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.network_center_role(uuid), public.network_of_center(uuid),
      public.network_has_role(uuid, text), public.network_log(uuid, uuid, text, jsonb), public.network_fail(text),
      public.network_visio_side(uuid), public.network_forbid_mutation(),
      public.network_my_context(), public.network_kit_check_save(uuid, jsonb, text), public.network_center_sessions(uuid),
      public.network_review_submit(uuid, jsonb, boolean), public.network_review_queue(), public.network_review_dossier(uuid),
      public.network_review_decide(uuid, text, text, text[]), public.network_certify_operator(uuid, uuid, text),
      public.network_operators(uuid), public.network_visio_start(uuid), public.network_visio_end(uuid),
      public.network_visio_push(uuid, uuid, text, jsonb), public.network_visio_pull(uuid, bigint),
      public.network_dashboard(uuid) from anon, authenticated';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant execute on function public.network_my_context(), public.network_kit_check_save(uuid, jsonb, text),
      public.network_center_sessions(uuid), public.network_review_submit(uuid, jsonb, boolean),
      public.network_review_queue(), public.network_review_dossier(uuid),
      public.network_review_decide(uuid, text, text, text[]), public.network_certify_operator(uuid, uuid, text),
      public.network_operators(uuid), public.network_visio_start(uuid), public.network_visio_end(uuid),
      public.network_visio_push(uuid, uuid, text, jsonb), public.network_visio_pull(uuid, bigint),
      public.network_dashboard(uuid) to authenticated';
  end if;
end $$;

commit;
