-- CHAPON AI — foundation schema (Central Brain persistence).
--
-- STATUS: PROPOSED. Not applied anywhere.
--
-- Target: a NEW, dedicated Supabase project for CHAPON AI.
-- Do NOT apply this to the KOMO Pulse project (uqlolefsiktbznnymriy): that
-- database holds personal health data, and CHAPON AI's operational data must
-- stay separate from it (master prompt §9, docs/ARCHITECTURE.md).
--
-- Access model:
--   * Only the server (Vercel functions, service_role key kept in Vercel env
--     vars) reads and writes. Nothing here is reachable with the anon or
--     authenticated keys: privileges are revoked and RLS is enabled with no
--     policy, so access is denied twice.
--   * Institutional rules are enforced again in the database, so a bug in the
--     application cannot turn an agent output into a verified fact, rewrite
--     the audit log, or mix health-restricted knowledge into ordinary tables.
--   * Every function pins search_path to '' (fixes the class of warning the
--     KOMO Pulse audit found on private.touch_booking_updated_at).

begin;

create schema if not exists chapon;
create schema if not exists chapon_restricted;

revoke all on schema chapon, chapon_restricted from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on schema chapon, chapon_restricted from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on schema chapon, chapon_restricted from authenticated';
  end if;
end $$;

-- ---------------------------------------------------------------- helpers

create or replace function chapon.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function chapon.forbid_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'chapon: % on %.% is not allowed (append-only)', tg_op, tg_table_schema, tg_table_name
    using errcode = 'insufficient_privilege';
end;
$$;

-- ---------------------------------------------------------------- missions

create table chapon.missions (
  id            uuid primary key,
  instruction   text not null check (length(instruction) between 1 and 8000),
  objective     text not null,
  status        text not null check (status in ('planning', 'in_progress', 'awaiting_approval', 'completed', 'failed', 'cancelled')),
  priority      text not null check (priority in ('low', 'normal', 'high', 'critical')),
  created_by    text not null,
  plan_summary  text,
  report        text,
  task_ids      uuid[] not null default '{}',
  provider      text not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index missions_created_at_idx on chapon.missions (created_at desc);
create index missions_status_idx on chapon.missions (status);

-- ---------------------------------------------------------------- tasks

create table chapon.tasks (
  id                    uuid primary key,
  mission_id            uuid not null references chapon.missions (id) on delete restrict,
  ref                   text not null,
  position              integer not null check (position >= 0),
  title                 text not null,
  owner                 text not null check (owner in ('ceo', 'cmo', 'cso', 'cro', 'cpo', 'coo', 'challenger')),
  objective             text not null,
  priority              text not null check (priority in ('low', 'normal', 'high', 'critical')),
  action_type           text not null check (action_type in (
                          'research', 'analysis', 'document', 'internal_task', 'proposal', 'draft_communication',
                          'update_internal_record', 'run_workflow', 'monitor', 'report', 'delegate',
                          'payment', 'financial_commitment', 'contract', 'pricing_change', 'legal_commitment',
                          'external_communication', 'scientific_claim', 'health_data_operation', 'production_change',
                          'irreversible_action')),
  status                text not null check (status in (
                          'pending', 'ready', 'running', 'awaiting_approval', 'completed', 'rejected', 'failed',
                          'blocked', 'cancelled')),
  deadline              timestamptz,
  dependencies          uuid[] not null default '{}',
  expected_deliverable  text not null,
  deliverable           text,
  summary               text,
  attempts              integer not null default 0 check (attempts >= 0),
  approval_id           uuid,
  proposed_knowledge    jsonb not null default '[]' check (jsonb_typeof(proposed_knowledge) = 'array'),
  follow_ups            jsonb not null default '[]' check (jsonb_typeof(follow_ups) = 'array'),
  confidence            text check (confidence in ('low', 'medium', 'high')),
  blocked_reason        text,
  log                   jsonb not null default '[]' check (jsonb_typeof(log) = 'array'),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (mission_id, ref),
  unique (mission_id, position)
);
create index tasks_mission_idx on chapon.tasks (mission_id, position);
create index tasks_status_idx on chapon.tasks (status);

-- A task in a dead end (completed, rejected, failed, blocked, cancelled) never
-- moves again; the orchestrator enforces the same rule in code.
create or replace function chapon.guard_task_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status in ('completed', 'rejected', 'failed', 'blocked', 'cancelled') and new.status <> old.status then
    raise exception 'chapon: task % cannot leave status %', old.id, old.status using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------- approvals

create table chapon.approvals (
  id             uuid primary key,
  kind           text not null check (kind = 'task_release'),
  mission_id     uuid not null references chapon.missions (id) on delete restrict,
  task_id        uuid not null references chapon.tasks (id) on delete restrict,
  requested_by   text not null check (requested_by in ('ceo', 'cmo', 'cso', 'cro', 'cpo', 'coo', 'challenger')),
  action_type    text not null,
  title          text not null,
  reason         text not null,
  payload        text not null,
  status         text not null check (status in ('pending', 'approved', 'rejected')),
  created_at     timestamptz not null default now(),
  decided_at     timestamptz,
  decided_by     text,
  decision_note  text,
  check ((status = 'pending') = (decided_at is null)),
  check ((status = 'pending') = (decided_by is null))
);
create index approvals_status_idx on chapon.approvals (status, created_at desc);
alter table chapon.tasks
  add constraint tasks_approval_fk foreign key (approval_id) references chapon.approvals (id) on delete restrict;

-- A decision is final.
create or replace function chapon.guard_approval_decision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status <> 'pending' then
    raise exception 'chapon: approval % was already decided (%)', old.id, old.status using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------- knowledge core

-- Ordinary knowledge: internal and confidential only.
create table chapon.knowledge_items (
  id              uuid primary key,
  domain          text not null check (domain in ('institution', 'komo', 'science', 'commercial', 'marketing', 'technology', 'operations')),
  status          text not null check (status in ('hypothesis', 'recommendation', 'verified_fact', 'validated_decision', 'completed_action', 'obsolete')),
  sensitivity     text not null check (sensitivity in ('internal', 'confidential')),
  statement       text not null check (length(statement) between 1 and 8000),
  source_kind     text not null check (source_kind in ('agent', 'founder', 'system')),
  source_agent    text check (source_agent in ('ceo', 'cmo', 'cso', 'cro', 'cpo', 'coo', 'challenger')),
  source_task_id  uuid references chapon.tasks (id) on delete restrict,
  superseded_by   uuid references chapon.knowledge_items (id) on delete restrict,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check ((source_kind = 'agent') = (source_agent is not null)),
  check (source_kind = 'agent' or source_task_id is null)
);
create index knowledge_domain_idx on chapon.knowledge_items (domain, status);

-- Health-restricted knowledge lives in its own schema: never exposed through
-- the Data API, never joined into agent context (visibleKnowledgeFor() filters
-- it out in code too). Personal health records do not belong in CHAPON AI at
-- all; they stay in the clinical system.
create table chapon_restricted.knowledge_items (
  id              uuid primary key,
  domain          text not null check (domain in ('institution', 'komo', 'science', 'commercial', 'marketing', 'technology', 'operations')),
  status          text not null check (status in ('hypothesis', 'recommendation', 'verified_fact', 'validated_decision', 'completed_action', 'obsolete')),
  sensitivity     text not null default 'health_restricted' check (sensitivity = 'health_restricted'),
  statement       text not null check (length(statement) between 1 and 8000),
  source_kind     text not null check (source_kind in ('agent', 'founder', 'system')),
  source_agent    text check (source_agent in ('ceo', 'cmo', 'cso', 'cro', 'cpo', 'coo', 'challenger')),
  source_task_id  uuid,
  superseded_by   uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check ((source_kind = 'agent') = (source_agent is not null))
);

-- Master prompt §9: agent output never becomes a fact by itself.
--   agents  insert hypothesis | recommendation only
--   system  inserts completed_action only
--   founder inserts anything except completed_action
--   promotion to verified_fact | validated_decision only from hypothesis | recommendation
--   obsolete is always allowed and is final
create or replace function chapon.guard_knowledge()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.source_kind = 'agent' and new.status not in ('hypothesis', 'recommendation') then
      raise exception 'chapon: an agent cannot record % knowledge', new.status using errcode = 'check_violation';
    elsif new.source_kind = 'system' and new.status <> 'completed_action' then
      raise exception 'chapon: the system only records completed actions' using errcode = 'check_violation';
    elsif new.source_kind = 'founder' and new.status = 'completed_action' then
      raise exception 'chapon: completed actions are recorded by the system' using errcode = 'check_violation';
    end if;
    return new;
  end if;

  if new.statement <> old.statement or new.domain <> old.domain or new.source_kind <> old.source_kind
     or new.source_agent is distinct from old.source_agent or new.created_at <> old.created_at then
    raise exception 'chapon: knowledge content is immutable; record a new item instead' using errcode = 'check_violation';
  end if;
  if new.status <> old.status then
    if old.status = 'obsolete' then
      raise exception 'chapon: obsolete knowledge cannot be revived' using errcode = 'check_violation';
    elsif new.status in ('verified_fact', 'validated_decision') and old.status not in ('hypothesis', 'recommendation') then
      raise exception 'chapon: cannot change % to %', old.status, new.status using errcode = 'check_violation';
    elsif new.status not in ('verified_fact', 'validated_decision', 'obsolete') then
      raise exception 'chapon: cannot change % to %', old.status, new.status using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------- audit log (append-only)

create table chapon.audit_events (
  id      uuid primary key,
  at      timestamptz not null default now(),
  actor   text not null,
  action  text not null,
  target  text not null,
  detail  text not null default ''
);
create index audit_events_at_idx on chapon.audit_events (at desc);

-- ---------------------------------------------------------------- notifications (Slack outbox)

create table chapon.notifications (
  id        uuid primary key,
  at        timestamptz not null default now(),
  channel   text not null check (channel in (
              '#executive-briefing', '#agent-activity', '#approvals', '#commercial', '#marketing', '#science',
              '#product-tech', '#critical-alerts')),
  text      text not null,
  delivery  text not null default 'outbox' check (delivery in ('outbox', 'delivered', 'failed'))
);
create index notifications_outbox_idx on chapon.notifications (delivery, at) where delivery = 'outbox';

-- ---------------------------------------------------------------- triggers

create trigger missions_touch before update on chapon.missions
  for each row execute function chapon.touch_updated_at();
create trigger tasks_touch before update on chapon.tasks
  for each row execute function chapon.touch_updated_at();
create trigger tasks_transition before update of status on chapon.tasks
  for each row execute function chapon.guard_task_transition();
create trigger approvals_decision before update on chapon.approvals
  for each row execute function chapon.guard_approval_decision();
create trigger knowledge_guard before insert or update on chapon.knowledge_items
  for each row execute function chapon.guard_knowledge();
create trigger knowledge_touch before update on chapon.knowledge_items
  for each row execute function chapon.touch_updated_at();
create trigger restricted_knowledge_guard before insert or update on chapon_restricted.knowledge_items
  for each row execute function chapon.guard_knowledge();
create trigger restricted_knowledge_touch before update on chapon_restricted.knowledge_items
  for each row execute function chapon.touch_updated_at();
create trigger audit_events_append_only before update or delete on chapon.audit_events
  for each row execute function chapon.forbid_mutation();
create trigger audit_events_no_truncate before truncate on chapon.audit_events
  for each statement execute function chapon.forbid_mutation();
-- Missions, tasks, approvals and knowledge are history too: nothing is deleted.
create trigger missions_no_delete before delete on chapon.missions
  for each row execute function chapon.forbid_mutation();
create trigger tasks_no_delete before delete on chapon.tasks
  for each row execute function chapon.forbid_mutation();
create trigger approvals_no_delete before delete on chapon.approvals
  for each row execute function chapon.forbid_mutation();
create trigger knowledge_no_delete before delete on chapon.knowledge_items
  for each row execute function chapon.forbid_mutation();
create trigger restricted_knowledge_no_delete before delete on chapon_restricted.knowledge_items
  for each row execute function chapon.forbid_mutation();

-- ---------------------------------------------------------------- access

alter table chapon.missions enable row level security;
alter table chapon.tasks enable row level security;
alter table chapon.approvals enable row level security;
alter table chapon.knowledge_items enable row level security;
alter table chapon.audit_events enable row level security;
alter table chapon.notifications enable row level security;
alter table chapon_restricted.knowledge_items enable row level security;
-- No policy is created on purpose: anon and authenticated are denied.

revoke all on all tables in schema chapon, chapon_restricted from public;
revoke all on all functions in schema chapon from public;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on all tables in schema chapon, chapon_restricted from anon';
    execute 'revoke all on all functions in schema chapon from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on all tables in schema chapon, chapon_restricted from authenticated';
    execute 'revoke all on all functions in schema chapon from authenticated';
  end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant usage on schema chapon, chapon_restricted to service_role';
    execute 'grant select, insert, update on all tables in schema chapon, chapon_restricted to service_role';
    -- The audit log is append-only even for the server.
    execute 'revoke update, delete, truncate on chapon.audit_events from service_role';
  end if;
end $$;

commit;
