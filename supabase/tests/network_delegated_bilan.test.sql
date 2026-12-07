-- Behaviour tests for 20261207120000_network_delegated_bilan.sql, on a THROWAWAY database
-- (scripts/network-db-test.sh). Each PASS/FAIL line is one check.
\set ON_ERROR_STOP 1
\pset tuples_only on
\pset format unaligned

create schema nt;
create function nt.as_user(u uuid) returns void language sql as $$
  select set_config('request.jwt.claims', case when u is null then '' else json_build_object('sub', u)::text end, false)
$$;
create function nt.expect_fail(label text, stmt text, expected text) returns text language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    if sqlerrm = expected or sqlstate = expected then return 'PASS  ' || label || '  [' || sqlerrm || ']'; end if;
    return 'FAIL  ' || label || '  wrong error [' || sqlstate || '] ' || sqlerrm;
  end;
  return 'FAIL  ' || label || '  statement succeeded';
end $$;
create function nt.check(label text, ok boolean) returns text language sql as $$
  select case when ok then 'PASS  ' else 'FAIL  ' end || label
$$;
grant usage on schema nt to anon, authenticated;
grant execute on all functions in schema nt to anon, authenticated;

-- ------------------------------------------------------------ fixtures (as the database owner)
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000aa01', 'referent@example.test'),
  ('00000000-0000-0000-0000-00000000aa02', 'owner@example.test'),
  ('00000000-0000-0000-0000-00000000aa03', 'operator1@example.test'),
  ('00000000-0000-0000-0000-00000000aa04', 'colleague@example.test'),
  ('00000000-0000-0000-0000-00000000aa05', 'outsider@example.test'),
  ('00000000-0000-0000-0000-00000000aa06', 'operator2@example.test');
insert into public.organizations (id, name, slug, status, clinical_data_status, city) values
  ('00000000-0000-0000-0000-0000000000b1', 'Centre Alpha', 'centre-alpha', 'active', 'production_enabled', 'Paris'),
  ('00000000-0000-0000-0000-0000000000b2', 'Centre Beta', 'centre-beta', 'active', 'test_only', 'Paris'),
  ('00000000-0000-0000-0000-0000000000b3', 'Centre Hors Réseau', 'centre-hors', 'active', 'production_enabled', 'Lyon');
insert into public.organization_members (organization_id, user_id, role, status) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000aa03', 'operator', 'active'),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000aa04', 'operator', 'active'),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-00000000aa06', 'operator', 'active'),
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-00000000aa05', 'operator', 'active');
insert into public.device_kits (id, organization_id, kit_code, display_name, status) values
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000b1', 'VALISE-01', 'Valise Alpha', 'active');
insert into public.patients (id, organization_id, first_name, last_name, birth_date, sex_at_birth, data_classification) values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000b1', 'Camille', 'Testpatient', '1961-04-12', 'female', 'health_data');

create function nt.progress(track text, version text, safety boolean) returns jsonb language sql as $$
  select jsonb_build_object('kind', 'physical_consultation', 'safety_confirmed', safety,
    'protocol', jsonb_build_object('code', 'KOMO_MOTION_V3', 'version', version, 'track', track),
    'results', jsonb_build_object('gait_4m', jsonb_build_object('status', 'done', 'fields', jsonb_build_object('gait_4m_s_1', 3.4, 'gait_4m_s_2', 3.5))),
    'questionnaire', jsonb_build_object('answers', jsonb_build_object('goal', 'walk')))
$$;
insert into public.pulse_motion_live_sessions (id, organization_id, patient_id, operator_user_id, display_code, status, progress) values
  ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000aa03', '100001', 'active', nt.progress('locomotor_longevity', '3.0.0', true)),
  ('00000000-0000-0000-0000-0000000000f2', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000aa03', '100002', 'active', nt.progress('longevity', '3.0.0', true)),
  ('00000000-0000-0000-0000-0000000000f3', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000aa03', '100003', 'active', nt.progress('locomotor_longevity', '3.0.0', true)),
  ('00000000-0000-0000-0000-0000000000f5', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000aa03', '100005', 'active', nt.progress('locomotor_longevity', '3.0.0', false));

insert into public.care_networks (id, slug, name) values ('00000000-0000-0000-0000-0000000000c1', 'reseau-test', 'Réseau Test');
insert into public.care_network_centers (network_id, organization_id) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1'),
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b2');
insert into public.care_network_members (network_id, user_id, role) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa01', 'referent'),
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa02', 'owner');

-- ------------------------------------------------------------ as authenticated users
set role authenticated;

select nt.as_user(null);
select nt.expect_fail('no session: context refused', $q$select public.network_my_context()$q$, 'not_authenticated');

select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('operator context: centre Alpha in the network, its valise, no certification yet',
  (select (c -> 'centers' -> 0 ->> 'name') = 'Centre Alpha' and jsonb_array_length(c -> 'centers' -> 0 -> 'kits') = 1
          and jsonb_array_length(c -> 'certifications') = 0 and jsonb_array_length(c -> 'networks') = 0
   from (select public.network_my_context() c) x));

-- bilan finished (after the valise check comes later in the day)
reset role;
update public.pulse_motion_live_sessions set status = 'completed', completed_at = now() where id = '00000000-0000-0000-0000-0000000000f2';
update public.pulse_motion_live_sessions set status = 'completed', completed_at = now() where id = '00000000-0000-0000-0000-0000000000f5';
set role authenticated;

select nt.expect_fail('a bilan on another track than the network standard is refused',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f2', '{}', true)$q$, 'track_not_network_standard');

select nt.as_user('00000000-0000-0000-0000-00000000aa02');
select nt.expect_fail('network owner cannot enrol operators (referent only)',
  $q$select public.network_certify_operator('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa03', 'training')$q$, 'network_not_found');
select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.expect_fail('referent cannot enrol someone outside the network centres',
  $q$select public.network_certify_operator('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa05', 'training')$q$, 'not_a_network_center_member');
select nt.expect_fail('cannot certify without validated supervised bilans',
  $q$select public.network_certify_operator('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa03', 'certified')$q$, 'supervised_bilans_missing');

select nt.as_user('00000000-0000-0000-0000-00000000aa03');
reset role;
update public.pulse_motion_live_sessions set status = 'completed', completed_at = now() where id = '00000000-0000-0000-0000-0000000000f1';
set role authenticated;
select nt.expect_fail('operator not enrolled in the network cannot transmit',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{}', true)$q$, 'operator_not_enrolled');

select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent enrols operator 1 in training',
  (select public.network_certify_operator('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa03', 'training') ->> 'status') = 'training');

select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.expect_fail('no valise check today: transmission refused',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{}', true)$q$, 'kit_check_missing');
select nt.expect_fail('valise check with an unknown item refused',
  $q$select public.network_kit_check_save('00000000-0000-0000-0000-0000000000d1', '{"forcedecks_zero": true, "coffee": true}')$q$, 'unknown_item');
select nt.expect_fail('valise check with a non-boolean answer refused',
  $q$select public.network_kit_check_save('00000000-0000-0000-0000-0000000000d1', '{"forcedecks_zero": "yes"}')$q$, 'invalid_items');
select nt.check('incomplete valise check is recorded as failed',
  (select public.network_kit_check_save('00000000-0000-0000-0000-0000000000d1',
     '{"forcedecks_zero": true, "forcedecks_mass_check": true, "dynamo_ready": true, "vald_apps": true, "walkway_4m": false,
       "chair_table": true, "photo_setup": true, "ipad_visio": true, "safety_zone": true}') ->> 'passed') = 'false');

select nt.as_user('00000000-0000-0000-0000-00000000aa05');
select nt.expect_fail('member of a centre outside the network cannot check this valise',
  $q$select public.network_kit_check_save('00000000-0000-0000-0000-0000000000d1', '{}')$q$, 'not_center_member');

select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('complete valise check passes',
  (select public.network_kit_check_save('00000000-0000-0000-0000-0000000000d1',
     '{"forcedecks_zero": true, "forcedecks_mass_check": true, "dynamo_ready": true, "vald_apps": true, "walkway_4m": true,
       "chair_table": true, "photo_setup": true, "ipad_visio": true, "safety_zone": true}') ->> 'passed') = 'true');
select nt.expect_fail('a valise check made after the bilan does not cover it',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{}', true)$q$, 'kit_check_missing');

-- the bilans below finish after the valise check
reset role;
update public.pulse_motion_live_sessions set completed_at = now() where id in ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000f5');
set role authenticated;

select nt.expect_fail('bilan not finished cannot be transmitted',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f3', '{}', true)$q$, 'session_not_completed');
select nt.expect_fail('bilan without the safety questions cannot be transmitted',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f5', '{}', true)$q$, 'safety_not_confirmed');
select nt.expect_fail('transmission requires the remote-review attestation',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{}', false)$q$, 'consent_attestation_required');

select nt.as_user('00000000-0000-0000-0000-00000000aa04');
select nt.expect_fail('a colleague cannot transmit someone else''s bilan',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{}', true)$q$, 'operator_owner_required');
select nt.as_user('00000000-0000-0000-0000-00000000aa05');
select nt.expect_fail('outsider cannot transmit',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{}', true)$q$, 'not_center_member');
select nt.expect_fail('outsider cannot list the centre bilans',
  $q$select public.network_center_sessions('00000000-0000-0000-0000-0000000000b1')$q$, 'not_center_member');

select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('trainee transmits: review created in supervised mode',
  (select public.network_review_submit('00000000-0000-0000-0000-0000000000f1',
     '{"counts": {"expected": 13, "done": 12, "skipped": 1, "missing": 0}, "flags": [{"level": "warn", "code": "plausibility", "step": "gait_4m"}]}', true) ->> 'mode') = 'supervised');
select nt.expect_fail('same bilan cannot be transmitted twice',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{}', true)$q$, 'already_submitted');
reset role;
create temporary table review_ref as select id from public.network_reviews;
grant select on review_ref to authenticated;
set role authenticated;
select nt.check('operator does not see the referent queue', (select jsonb_array_length(public.network_review_queue())) = 0);
select nt.expect_fail('operator cannot open the review dossier',
  $q$select public.network_review_dossier((select id from review_ref))$q$, 'review_not_found');

select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent queue: one bilan, with counts and no patient name',
  (select jsonb_array_length(q) = 1 and (q -> 0 -> 'counts' ->> 'done') = '12' and (q -> 0 ->> 'warnings') = '1'
          and q::text not like '%Testpatient%' and q::text not like '%Camille%'
   from (select public.network_review_queue() q) x));
select nt.check('queue item is the transmitted bilan', (select (public.network_review_queue() -> 0 ->> 'id')::uuid = (select id from review_ref)));
select nt.check('referent dossier: patient identity, results and questionnaire; status becomes in_review',
  (select (d -> 'patient' ->> 'last_name') = 'Testpatient' and (d -> 'session' -> 'results' -> 'gait_4m' ->> 'status') = 'done'
          and (d -> 'session' -> 'questionnaire' ->> 'goal') = 'walk' and (d -> 'review' ->> 'status') = 'in_review'
   from (select public.network_review_dossier((select id from review_ref)) d) x));

select nt.as_user('00000000-0000-0000-0000-00000000aa02');
select nt.expect_fail('network owner cannot open a patient dossier',
  $q$select public.network_review_dossier((select id from review_ref))$q$, 'review_not_found');

-- visio
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.expect_fail('centre cannot signal before the referent starts the visio',
  $q$select public.network_visio_push((select id from review_ref), gen_random_uuid(), 'hello', '{}')$q$, 'visio_not_live');
select nt.expect_fail('only the referent starts the visio',
  $q$select public.network_visio_start((select id from review_ref))$q$, 'review_not_found');
select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent starts the visio', (select public.network_visio_start((select id from review_ref)) ->> 'visio_status') = 'live');
select nt.check('referent sends an offer, recorded as referent',
  (select public.network_visio_push((select id from review_ref), '00000000-0000-0000-0000-000000000c0a', 'offer', '{"sdp": "v=0"}') ->> 'sender') = 'referent');
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('centre receives the offer and the live state',
  (select (p ->> 'visio_status') = 'live' and (p -> 'signals' -> 0 ->> 'kind') = 'offer' and (p ->> 'side') = 'center'
   from (select public.network_visio_pull((select id from review_ref), 0) p) x));
select nt.check('centre answers', (select public.network_visio_push((select id from review_ref), '00000000-0000-0000-0000-000000000c0b', 'answer', '{"sdp": "v=0"}') ->> 'sender') = 'center');
select nt.check('centre does not receive its own messages',
  (select jsonb_array_length(public.network_visio_pull((select id from review_ref), 0) -> 'signals')) = 1);
select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent receives the answer only',
  (select jsonb_array_length(p -> 'signals') = 1 and (p -> 'signals' -> 0 ->> 'kind') = 'answer'
   from (select public.network_visio_pull((select id from review_ref), 0) p) x));
select nt.as_user('00000000-0000-0000-0000-00000000aa05');
select nt.expect_fail('outsider cannot read visio signals',
  $q$select public.network_visio_pull((select id from review_ref), 0)$q$, 'review_not_found');
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('centre hangs up: visio ended', (select public.network_visio_end((select id from review_ref)) ->> 'visio_status') = 'ended');
reset role;
select nt.check('visio messages erased when the call ends',
  (select count(*) from public.network_visio_signals where review_id = (select id from review_ref)) = 0);
set role authenticated;

-- decision
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.expect_fail('operator cannot decide',
  $q$select public.network_review_decide((select id from review_ref), 'validated')$q$, 'review_not_found');
select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.expect_fail('retest without steps refused',
  $q$select public.network_review_decide((select id from review_ref), 'retest_requested', 'redo')$q$, 'retest_steps_required');
select nt.expect_fail('referral without a reason refused',
  $q$select public.network_review_decide((select id from review_ref), 'referred', '')$q$, 'referral_reason_required');
select nt.expect_fail('unknown decision refused',
  $q$select public.network_review_decide((select id from review_ref), 'approved')$q$, 'invalid_decision');
select nt.check('referent asks for a retest of the 4 m walk',
  (select public.network_review_decide((select id from review_ref), 'retest_requested', 'Chrono lancé en retard ?', array['gait_4m']) ->> 'status') = 'retest_requested');

select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('centre sees the retest request and the step to redo',
  (select (s -> 'review' ->> 'status') = 'retest_requested' and (s -> 'review' -> 'retest_steps' ->> 0) = 'gait_4m'
   from (select jsonb_array_elements(public.network_center_sessions('00000000-0000-0000-0000-0000000000b1')) s) x
   where s ->> 'session_id' = '00000000-0000-0000-0000-0000000000f1'));
select nt.expect_fail('no retransmission before the requested step is redone',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{"counts": {}}', true)$q$, 'retest_not_done');
-- The operator redoes the 4 m walk in the consultation (stand-in for the edge function write).
reset role;
update public.pulse_motion_live_sessions
  set progress = jsonb_set(progress, '{results,gait_4m}', jsonb_build_object('status', 'done',
        'fields', jsonb_build_object('gait_4m_s_1', 3.6, 'gait_4m_s_2', 3.5), 'recorded_at', to_jsonb(clock_timestamp()))),
      completed_at = clock_timestamp()
  where id = '00000000-0000-0000-0000-0000000000f1';
set role authenticated;
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('operator retransmits after the retest',
  (select public.network_review_submit('00000000-0000-0000-0000-0000000000f1', '{"counts": {"expected": 13, "done": 13}}', true) ->> 'status') = 'submitted');
select nt.check('retransmission opens cycle 2, back in the referent queue',
  (select (s -> 'review' ->> 'cycle') = '2' and (s -> 'review' ->> 'status') = 'submitted'
       from (select jsonb_array_elements(public.network_center_sessions('00000000-0000-0000-0000-0000000000b1')) s) x
       where s ->> 'session_id' = '00000000-0000-0000-0000-0000000000f1'));

select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent validates the supervised bilan',
  (select public.network_review_decide((select id from review_ref), 'validated', 'RAS') ->> 'status') = 'validated');
select nt.expect_fail('a validated bilan cannot be decided again',
  $q$select public.network_review_decide((select id from review_ref), 'referred', 'changed my mind about it')$q$, 'review_already_decided');
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('the validated supervised bilan counts for the operator certification',
  (select (public.network_my_context() -> 'certifications' -> 0 ->> 'supervised_validated') = '1'));
reset role;
select nt.check('supervised_validated = 1 after validation',
  (select supervised_validated from public.network_operator_certifications where user_id = '00000000-0000-0000-0000-00000000aa03') = 1);
update public.care_networks set supervised_bilans_required = 1 where id = '00000000-0000-0000-0000-0000000000c1';
set role authenticated;

select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent certifies operator 1 (12 months)',
  (select public.network_certify_operator('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa03', 'certified') ->> 'status') = 'certified');
reset role;
select nt.check('certification expires in about 12 months',
  (select expires_at between now() + interval '11 months' and now() + interval '13 months'
   from public.network_operator_certifications where user_id = '00000000-0000-0000-0000-00000000aa03'));
insert into public.pulse_motion_live_sessions (id, organization_id, patient_id, operator_user_id, display_code, status, progress, completed_at) values
  ('00000000-0000-0000-0000-0000000000f6', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000aa03', '100006', 'completed', nt.progress('locomotor_longevity', '3.0.0', true), now()),
  ('00000000-0000-0000-0000-0000000000f7', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-00000000aa03', '100007', 'completed', nt.progress('locomotor_longevity', '3.0.0', true), now());
set role authenticated;
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.check('certified operator transmits in certified mode',
  (select public.network_review_submit('00000000-0000-0000-0000-0000000000f6', '{}', true) ->> 'mode') = 'certified');

reset role;
update public.network_operator_certifications set expires_at = now() - interval '1 day' where user_id = '00000000-0000-0000-0000-00000000aa03';
set role authenticated;
select nt.expect_fail('expired certification blocks transmission',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f7', '{}', true)$q$, 'certification_expired');
reset role;
update public.network_operator_certifications set expires_at = now() + interval '1 year', protocol_version = '2.4.0' where user_id = '00000000-0000-0000-0000-00000000aa03';
set role authenticated;
select nt.expect_fail('certification on an older protocol version blocks transmission',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f7', '{}', true)$q$, 'certification_outdated');
select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent suspends the operator',
  (select public.network_certify_operator('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-00000000aa03', 'suspended') ->> 'status') = 'suspended');
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.expect_fail('suspended operator cannot transmit',
  $q$select public.network_review_submit('00000000-0000-0000-0000-0000000000f7', '{}', true)$q$, 'operator_suspended');

-- dashboards
select nt.as_user('00000000-0000-0000-0000-00000000aa02');
select nt.check('owner dashboard: per-centre aggregates, no patient data',
  (select (a ->> 'bilans_30d') = '2' and (a ->> 'validated_30d') = '1' and (a ->> 'retest_30d') = '1'
          and (a ->> 'pending') = '1' and (a ->> 'kit_check_days_7d') = '1' and (a ->> 'kits_active') = '1'
          and d::text not like '%Testpatient%' and d::text not like '%Camille%' and d::text not like '%gait%'
   from (select public.network_dashboard('00000000-0000-0000-0000-0000000000c1') d) x,
        lateral (select c from jsonb_array_elements(d -> 'centers') c where c ->> 'name' = 'Centre Alpha') y(a)));
select nt.as_user('00000000-0000-0000-0000-00000000aa03');
select nt.expect_fail('operator cannot read the network dashboard',
  $q$select public.network_dashboard('00000000-0000-0000-0000-0000000000c1')$q$, 'network_not_found');
select nt.as_user('00000000-0000-0000-0000-00000000aa01');
select nt.check('referent lists the network operators and their status',
  (select count(*) = 2 and bool_or(o ->> 'status' = 'suspended')
   from jsonb_array_elements(public.network_operators('00000000-0000-0000-0000-0000000000c1')) o
   where o ->> 'center' = 'Centre Alpha'));

-- privileges
select nt.expect_fail('clients cannot read network tables directly', $q$select * from public.network_reviews$q$, '42501');
select nt.expect_fail('clients cannot call internal helpers', $q$select public.network_log(null, null, 'x', '{}')$q$, '42501');
select nt.expect_fail('clients cannot read visio signals directly', $q$select * from public.network_visio_signals$q$, '42501');
reset role;
set role anon;
select nt.expect_fail('anonymous key cannot call network functions', $q$select public.network_my_context()$q$, '42501');
reset role;

select nt.expect_fail('audit trail is append-only, even for the owner',
  $q$update public.network_review_events set action = 'x'$q$, '42501');
select nt.expect_fail('audit trail cannot be deleted', $q$delete from public.network_review_events$q$, '42501');
select nt.check('dossier openings are traced',
  (select count(*) from public.network_review_events where action = 'dossier_opened') = 1);
select nt.check('RLS enabled on the 8 network tables',
  (select count(*) filter (where relrowsecurity) = 8 and count(*) = 8 from pg_class
   where relnamespace = 'public'::regnamespace and relkind = 'r'
     and relname in ('care_networks', 'care_network_centers', 'care_network_members', 'network_operator_certifications',
                     'network_kit_checks', 'network_reviews', 'network_review_events', 'network_visio_signals')));
select nt.check('every network function pins search_path',
  (select count(*) = 0 from pg_proc where pronamespace = 'public'::regnamespace and proname like 'network\_%'
     and (proconfig is null or not exists (select 1 from unnest(proconfig) c where c like 'search_path=%'))));
select nt.check('only authenticated can execute the 14 public network functions',
  (select count(*) = 14 from pg_proc p where pronamespace = 'public'::regnamespace and proname like 'network\_%'
     and has_function_privilege('authenticated', p.oid, 'execute') and not has_function_privilege('anon', p.oid, 'execute')));
