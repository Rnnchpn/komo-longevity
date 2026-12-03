-- Behaviour tests for 20261203000000_chapon_ai_foundation.sql.
-- Run on a THROWAWAY database only (see scripts/test-db.sh). Every line of
-- output starting with PASS or FAIL is one check; the script fails on FAIL.
\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned

create schema chapon_test;
create function chapon_test.expect_fail(label text, stmt text, expected_state text) returns text
language plpgsql set search_path = '' as $$
begin
  begin
    execute stmt;
  exception when others then
    if sqlstate = expected_state then return 'PASS  ' || label || '  [' || sqlstate || '] ' || sqlerrm; end if;
    return 'FAIL  ' || label || '  wrong error [' || sqlstate || '] ' || sqlerrm;
  end;
  return 'FAIL  ' || label || '  statement succeeded';
end $$;
grant usage on schema chapon_test to service_role, anon, authenticated;
grant execute on all functions in schema chapon_test to service_role, anon, authenticated;

-- ------------------------------------------------------------ server (service_role)
set role service_role;

insert into chapon.missions (id, instruction, objective, status, priority, created_by, provider)
  values ('00000000-0000-0000-0000-000000000001', 'Prospect Monaco hotels', 'obj', 'in_progress', 'normal', 'founder', 'offline');
insert into chapon.tasks (id, mission_id, ref, position, title, owner, objective, priority, action_type, status, expected_deliverable)
  values ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', 'T1', 0, 't', 'cro', 'o', 'normal', 'external_communication', 'running', 'd');
insert into chapon.approvals (id, kind, mission_id, task_id, requested_by, action_type, title, reason, payload, status)
  values ('00000000-0000-0000-0000-0000000000b1', 'task_release', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', 'cro', 'external_communication', 't', 'r', 'p', 'pending');
update chapon.tasks set status = 'awaiting_approval', approval_id = '00000000-0000-0000-0000-0000000000b1' where ref = 'T1';
update chapon.approvals set status = 'approved', decided_at = now(), decided_by = 'founder' where id = '00000000-0000-0000-0000-0000000000b1';
update chapon.tasks set status = 'completed' where ref = 'T1';
insert into chapon.knowledge_items (id, domain, status, sensitivity, statement, source_kind, source_agent, source_task_id)
  values ('00000000-0000-0000-0000-0000000000c1', 'commercial', 'hypothesis', 'internal', 'Hotels prefer bundles', 'agent', 'cro', '00000000-0000-0000-0000-0000000000a1');
insert into chapon.knowledge_items (id, domain, status, sensitivity, statement, source_kind)
  values ('00000000-0000-0000-0000-0000000000c2', 'operations', 'completed_action', 'internal', 'Released T1', 'system');
update chapon.knowledge_items set status = 'verified_fact' where id = '00000000-0000-0000-0000-0000000000c1';
insert into chapon_restricted.knowledge_items (id, domain, status, statement, source_kind)
  values ('00000000-0000-0000-0000-0000000000d1', 'science', 'verified_fact', 'aggregate finding', 'founder');
insert into chapon.audit_events (id, actor, action, target) values ('00000000-0000-0000-0000-0000000000e1', 'founder', 'approval.approved', 'b1');
insert into chapon.notifications (id, channel, text) values ('00000000-0000-0000-0000-0000000000f1', '#approvals', 'x');
select 'PASS  server happy path: mission -> gated task -> approval -> release -> knowledge -> audit -> outbox';

select chapon_test.expect_fail('agent cannot insert a verified fact',
  $q$insert into chapon.knowledge_items (id, domain, status, sensitivity, statement, source_kind, source_agent) values (gen_random_uuid(), 'science', 'verified_fact', 'internal', 'x', 'agent', 'cso')$q$, '23514');
select chapon_test.expect_fail('agent cannot insert a validated decision',
  $q$insert into chapon.knowledge_items (id, domain, status, sensitivity, statement, source_kind, source_agent) values (gen_random_uuid(), 'science', 'validated_decision', 'internal', 'x', 'agent', 'ceo')$q$, '23514');
select chapon_test.expect_fail('founder cannot fake a completed action',
  $q$insert into chapon.knowledge_items (id, domain, status, sensitivity, statement, source_kind) values (gen_random_uuid(), 'komo', 'completed_action', 'internal', 'x', 'founder')$q$, '23514');
select chapon_test.expect_fail('completed action cannot be promoted',
  $q$update chapon.knowledge_items set status = 'verified_fact' where id = '00000000-0000-0000-0000-0000000000c2'$q$, '23514');
select chapon_test.expect_fail('verified fact cannot go back to hypothesis',
  $q$update chapon.knowledge_items set status = 'hypothesis' where id = '00000000-0000-0000-0000-0000000000c1'$q$, '23514');
select chapon_test.expect_fail('knowledge statement is immutable',
  $q$update chapon.knowledge_items set statement = 'rewritten' where id = '00000000-0000-0000-0000-0000000000c1'$q$, '23514');
select chapon_test.expect_fail('health_restricted refused in the ordinary knowledge table',
  $q$insert into chapon.knowledge_items (id, domain, status, sensitivity, statement, source_kind) values (gen_random_uuid(), 'science', 'hypothesis', 'health_restricted', 'x', 'founder')$q$, '23514');
select chapon_test.expect_fail('restricted table only accepts health_restricted',
  $q$insert into chapon_restricted.knowledge_items (id, domain, status, sensitivity, statement, source_kind) values (gen_random_uuid(), 'science', 'hypothesis', 'internal', 'x', 'founder')$q$, '23514');
select chapon_test.expect_fail('approval decision is final',
  $q$update chapon.approvals set status = 'rejected' where id = '00000000-0000-0000-0000-0000000000b1'$q$, '23514');
select chapon_test.expect_fail('pending approval cannot carry a decision',
  $q$insert into chapon.approvals (id, kind, mission_id, task_id, requested_by, action_type, title, reason, payload, status, decided_at) values (gen_random_uuid(), 'task_release', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1', 'cro', 'contract', 't', 'r', 'p', 'pending', now())$q$, '23514');
select chapon_test.expect_fail('completed task cannot be reopened',
  $q$update chapon.tasks set status = 'ready' where ref = 'T1'$q$, '23514');
select chapon_test.expect_fail('unknown agent refused',
  $q$insert into chapon.tasks (id, mission_id, ref, position, title, owner, objective, priority, action_type, status, expected_deliverable) values (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'T9', 9, 't', 'cfo', 'o', 'normal', 'analysis', 'ready', 'd')$q$, '23514');
select chapon_test.expect_fail('unknown action type refused',
  $q$insert into chapon.tasks (id, mission_id, ref, position, title, owner, objective, priority, action_type, status, expected_deliverable) values (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'T9', 9, 't', 'cro', 'o', 'normal', 'wire_transfer', 'ready', 'd')$q$, '23514');
select chapon_test.expect_fail('server cannot update the audit log', $q$update chapon.audit_events set detail = 'x'$q$, '42501');
select chapon_test.expect_fail('server cannot delete the audit log', $q$delete from chapon.audit_events$q$, '42501');
select chapon_test.expect_fail('server cannot truncate the audit log', $q$truncate chapon.audit_events$q$, '42501');
select chapon_test.expect_fail('missions are never deleted', $q$delete from chapon.missions$q$, '42501');
select chapon_test.expect_fail('knowledge is never deleted (mark it obsolete)', $q$delete from chapon.knowledge_items$q$, '42501');

update chapon.knowledge_items set status = 'obsolete' where id = '00000000-0000-0000-0000-0000000000c1';
select chapon_test.expect_fail('obsolete is final',
  $q$update chapon.knowledge_items set status = 'verified_fact' where id = '00000000-0000-0000-0000-0000000000c1'$q$, '23514');
reset role;

-- ------------------------------------------------------------ public API keys
set role anon;
select chapon_test.expect_fail('anon cannot read missions', $q$select * from chapon.missions$q$, '42501');
select chapon_test.expect_fail('anon cannot read restricted knowledge', $q$select * from chapon_restricted.knowledge_items$q$, '42501');
select chapon_test.expect_fail('anon cannot write knowledge',
  $q$insert into chapon.knowledge_items (id, domain, status, sensitivity, statement, source_kind) values (gen_random_uuid(), 'komo', 'verified_fact', 'internal', 'x', 'founder')$q$, '42501');
reset role;
set role authenticated;
select chapon_test.expect_fail('authenticated cannot read approvals', $q$select * from chapon.approvals$q$, '42501');
select chapon_test.expect_fail('authenticated cannot read the audit log', $q$select * from chapon.audit_events$q$, '42501');
reset role;

-- ------------------------------------------------------------ static checks
select case when count(*) filter (where c.relrowsecurity) = count(*) and count(*) = 7
            then 'PASS  RLS enabled on all 7 tables' else 'FAIL  RLS missing on some table' end
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname in ('chapon', 'chapon_restricted') and c.relkind = 'r';
select case when count(*) = 0 then 'PASS  every chapon function pins search_path'
            else 'FAIL  ' || count(*) || ' chapon function(s) with a mutable search_path' end
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'chapon'
   and (p.proconfig is null or not exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%'));
