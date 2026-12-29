-- KŌMØ, la console de Renan : une vue d'ensemble de PULSE et de KŌMØ ØNE. PAS ENCORE INSTALLÉE : à appliquer seulement avec son accord.
-- Ce fichier n'est pas dans `migrations/` pour ne jamais partir tout seul. Rejouable sans rien effacer.
--
-- Ce que la console lit : des nombres, des rendez-vous (initiales seulement) et les demandes du site (prénom, initiale).
-- Ce qu'elle ne rend jamais : un résultat, une réponse, un e-mail, un téléphone, un nom entier.
-- Qui la lit : les comptes inscrits dans private.console_access, et eux seuls. Être administrateur ne suffit pas.
-- Inscrire le compte, une fois, à la main :  insert into private.console_access (user_id) values ('…');

create table if not exists private.console_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
-- Les ventes sont saisies à la main : ni caisse, ni nom de client.
create table if not exists private.console_ventes (
  id bigint generated always as identity primary key,
  jour date not null check (jour between date '2026-01-01' and date '2100-01-01'),
  programme text not null check (programme in ('longevite', 'golf', 'combat', 'one', 'autre')),
  nombre smallint not null default 1 check (nombre between 1 and 200),
  montant_cents integer not null check (montant_cents between 0 and 100000000),
  created_at timestamptz not null default now()
);
create index if not exists console_ventes_jour_idx on private.console_ventes (jour desc);
create table if not exists private.console_reglages (
  seul boolean primary key default true check (seul),
  objectif_mois integer check (objectif_mois between 1 and 10000000)
);
alter table private.console_access enable row level security;
alter table private.console_ventes enable row level security;
alter table private.console_reglages enable row level security;
revoke all on private.console_access, private.console_ventes, private.console_reglages from public, anon, authenticated;

create or replace function private.console_ouverte() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null or not exists (select 1 from private.console_access a where a.user_id = (select auth.uid())) then
    raise exception 'console_refusee' using errcode = '42501';
  end if;
end $$;

-- Longévité, Golf, Combat : le même classement pour une demande, un bilan PULSE et une consultation ØNE.
create or replace function private.console_programme(t text) returns text
language sql immutable set search_path = '' as $$
  select case when t ~* 'golf' then 'golf' when t ~* 'comba|fight' then 'combat' when t ~* 'performance|^day$|^solo$' then 'autre' when t ~* '^pro$' then 'pro' else 'longevite' end
$$;

create or replace function public.console_vue() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  ici constant text := 'Europe/Paris';
  auj date := (now() at time zone ici)::date;
  semaine date := date_trunc('week', now() at time zone ici)::date;
  mois date := date_trunc('month', now() at time zone ici)::date;
begin
  perform private.console_ouverte();
  return (
    with seances as (
      select s.status, s.updated_at, s.completed_at, (s.progress #>> '{patient_release,released_at}') is not null as remis,
        private.console_programme(coalesce(s.progress #>> '{protocol,track}', 'longevity')) as programme,
        (o.clinical_data_status <> 'production_enabled' or p.id is null or p.data_classification = 'synthetic') as essai
      from public.pulse_motion_live_sessions s
      join public.organizations o on o.id = s.organization_id
      left join public.patients p on p.id = s.patient_id
    ), bilans_one as (
      select c.status, c.signed_at, c.presented_at, c.scheduled_at, c.organization_id, private.console_programme(c.type) as programme, k.is_test as essai,
        upper(left(k.first_name, 1) || left(k.last_name, 1)) as initiales
      from public.one_consultations c join public.one_clients k on k.id = c.client_id and k.organization_id = c.organization_id
    ), demandes as (
      select l.first_name, l.last_name, l.kind, l.status, l.received_at, l.details, l.company,
        private.console_programme(coalesce(nullif(l.details ->> 'prestation', ''), l.kind)) as programme
      from public.one_leads l
    ), rdv as (
      select 'pulse' as ou, a.scheduled_start as quand, o.name as centre, upper(left(p.first_name, 1) || left(p.last_name, 1)) as initiales, a.status as statut, a.location_mode as mode,
        (o.clinical_data_status <> 'production_enabled' or p.data_classification = 'synthetic') as essai
      from public.organization_appointments a join public.organizations o on o.id = a.organization_id join public.patients p on p.id = a.patient_id
      where a.status in ('scheduled', 'confirmed') and a.scheduled_start > now() - interval '1 hour'
      union all
      select 'one', b.scheduled_at, o.name, b.initiales, b.status, 'in_person', b.essai
      from bilans_one b join public.organizations o on o.id = b.organization_id
      where b.status = 'planned' and b.scheduled_at > now() - interval '1 hour'
    ), semaines as (
      select g::date as debut from generate_series(semaine - 77, semaine, interval '7 days') g
    )
    select jsonb_build_object(
      'le', now(),
      'prenom', (select nullif(btrim(p.first_name), '') from public.profiles p where p.id = (select auth.uid())),
      'demandes', jsonb_build_object(
        'nouvelles', (select count(*) from demandes where status = 'nouvelle'),
        'liste', (select coalesce(jsonb_agg(x order by x ->> 'le'), '[]'::jsonb) from (
          select jsonb_build_object('qui', first_name || ' ' || left(last_name, 1) || '.', 'sorte', kind, 'programme', programme, 'societe', company is not null and kind in ('day', 'pro'),
            'lieu', details ->> 'lieu', 'date', details ->> 'date1', 'le', received_at) as x
          from demandes where status = 'nouvelle' order by received_at limit 8) z)),
      'rendez_vous', (select coalesce(jsonb_agg(x order by x ->> 'quand'), '[]'::jsonb) from (
          select jsonb_build_object('ou', ou, 'quand', quand, 'centre', centre, 'initiales', initiales, 'statut', statut, 'mode', mode, 'essai', essai) as x
          from rdv order by quand limit 8) z),
      'pulse', (select jsonb_build_object(
          'en_cours', count(*) filter (where status in ('waiting', 'ready', 'active') and updated_at > now() - interval '1 day' and not essai),
          'a_remettre', count(*) filter (where status = 'completed' and not remis and not essai),
          'remis_30j', count(*) filter (where remis and completed_at > now() - interval '30 days' and not essai),
          'essais', count(*) filter (where essai),
          'semaines', (select jsonb_agg(jsonb_build_object('debut', w.debut, 'n', (select count(*) from seances s where s.status = 'completed' and not s.essai
              and date_trunc('week', s.completed_at at time zone ici)::date = w.debut)) order by w.debut) from semaines w)) from seances),
      'one', jsonb_build_object(
          'a_signer', (select count(*) from bilans_one where status = 'completed' and signed_at is null and not essai),
          'essais', (select count(*) from bilans_one where essai),
          'comptes', (select count(*) from private.one_profiles),
          'comptes_7j', (select count(*) from private.one_profiles where created_at > now() - interval '7 days'),
          'actifs_7j', (select count(distinct user_id) from private.one_activity where done_at > now() - interval '7 days'),
          'club', (select count(*) from private.one_club), 'equipes', (select count(*) from private.one_teams),
          'signalements', (select count(*) from private.one_reports where closed_at is null),
          'semaines', (select jsonb_agg(jsonb_build_object('debut', w.debut, 'n', (select count(distinct a.user_id) from private.one_activity a
              where date_trunc('week', a.done_at at time zone ici)::date = w.debut)) order by w.debut) from semaines w)),
      'programmes', (select jsonb_agg(jsonb_build_object('id', g.id,
          'demandes', (select count(*) from demandes d where d.programme = g.id and d.received_at > now() - interval '90 days'),
          'gagnees', (select count(*) from demandes d where d.programme = g.id and d.status = 'gagnee' and d.received_at > now() - interval '90 days'),
          'bilans', (select count(*) from seances s where s.programme = g.id and s.status = 'completed' and not s.essai and s.completed_at > now() - interval '90 days')
                  + (select count(*) from bilans_one b where b.programme = g.id and b.signed_at > now() - interval '90 days' and not b.essai),
          'ventes_cents', (select coalesce(sum(v.montant_cents), 0) from private.console_ventes v where v.programme = g.id and v.jour > auj - 90)) order by g.n)
        from (values (1, 'longevite'), (2, 'golf'), (3, 'combat')) g(n, id)),
      'ventes', jsonb_build_object(
          'objectif', (select r.objectif_mois from private.console_reglages r where r.seul),
          'mois_cents', (select coalesce(sum(v.montant_cents), 0) from private.console_ventes v where v.jour >= mois and v.jour < mois + interval '1 month'),
          'mois_nombre', (select coalesce(sum(v.nombre), 0) from private.console_ventes v where v.jour >= mois and v.jour < mois + interval '1 month'),
          'liste', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (select jsonb_build_object('id', v.id, 'jour', v.jour, 'programme', v.programme, 'nombre', v.nombre, 'montant_cents', v.montant_cents) as x
              from private.console_ventes v order by v.jour desc, v.id desc limit 6) z)),
      'centres', (select coalesce(jsonb_agg(jsonb_build_object('nom', o.name, 'ville', o.city, 'reel', o.clinical_data_status = 'production_enabled') order by o.clinical_data_status <> 'production_enabled', o.name), '[]'::jsonb)
          from public.organizations o where o.status = 'active')
    ));
end $$;

create or replace function public.console_vente_ajouter(p_jour date, p_programme text, p_nombre integer, p_montant_cents integer) returns bigint
language plpgsql security definer set search_path = '' as $$
declare n bigint;
begin
  perform private.console_ouverte();
  insert into private.console_ventes (jour, programme, nombre, montant_cents) values (p_jour, p_programme, p_nombre, p_montant_cents) returning id into n;
  return n;
end $$;
create or replace function public.console_vente_retirer(p_id bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform private.console_ouverte();
  delete from private.console_ventes where id = p_id;
  return found;
end $$;
create or replace function public.console_objectif(p_euros integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.console_ouverte();
  insert into private.console_reglages (seul, objectif_mois) values (true, p_euros) on conflict (seul) do update set objectif_mois = excluded.objectif_mois;
end $$;

revoke all on function private.console_ouverte(), private.console_programme(text) from public, anon, authenticated;
revoke all on function public.console_vue(), public.console_vente_ajouter(date, text, integer, integer), public.console_vente_retirer(bigint), public.console_objectif(integer) from public, anon;
grant execute on function public.console_vue(), public.console_vente_ajouter(date, text, integer, integer), public.console_vente_retirer(bigint), public.console_objectif(integer) to authenticated;
