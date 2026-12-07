-- Throwaway PostgreSQL only: the minimum of Supabase (auth.users, auth.uid(), API roles) and of the existing
-- KOMO Pulse tables that the network migration references. Columns and status constraints mirror production
-- (read from information_schema on 07/12/2026); unrelated columns are omitted.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end $$;

create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid
$$;
grant usage on schema auth to anon, authenticated, service_role;

create table public.organizations (
  id uuid primary key, name text not null, slug text not null unique, country_code text not null default 'FR',
  timezone text not null default 'Europe/Paris',
  status text not null check (status in ('active', 'suspended', 'archived')),
  clinical_data_status text not null check (clinical_data_status in ('test_only', 'audit_pending', 'production_enabled', 'suspended')),
  city text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  user_id uuid not null references auth.users (id),
  role text not null check (role in ('owner', 'clinical_admin', 'physician', 'operator', 'coordinator', 'viewer')),
  status text not null check (status in ('invited', 'active', 'suspended', 'revoked')),
  access_scope text not null default 'motion' check (access_scope in ('motion', 'clinical')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);
create table public.device_kits (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations (id),
  kit_code text not null, display_name text not null, serial_number text,
  status text not null check (status in ('active', 'maintenance', 'retired')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (organization_id, kit_code)
);
create table public.patients (
  id uuid primary key, organization_id uuid not null references public.organizations (id),
  first_name text not null, last_name text not null, birth_date date not null, sex_at_birth text not null,
  status text not null default 'active', data_classification text not null
);
create table public.pulse_motion_live_sessions (
  id uuid primary key, organization_id uuid not null references public.organizations (id),
  patient_id uuid references public.patients (id), operator_user_id uuid references auth.users (id),
  display_code text not null check (display_code ~ '^[0-9]{6}$'),
  status text not null check (status in ('waiting', 'ready', 'active', 'completed', 'closed')),
  progress jsonb not null default '{}', created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), completed_at timestamptz
);
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.device_kits enable row level security;
alter table public.patients enable row level security;
alter table public.pulse_motion_live_sessions enable row level security;
revoke all on public.organizations, public.organization_members, public.device_kits, public.patients,
  public.pulse_motion_live_sessions from public, anon, authenticated;
