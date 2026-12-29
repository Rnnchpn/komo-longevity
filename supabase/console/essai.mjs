// Essai de la console sur une base jetable, montée puis effacée ici. Personnes inventées. `node supabase/console/essai.mjs`
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, chownSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir, userInfo } from 'node:os';
import { join } from 'node:path';

const outils = '/usr/lib/postgresql/16/bin', racine = userInfo().uid === 0, dossier = mkdtempSync(join(tmpdir(), 'console-essai-'));
if (racine) { const id = Number(execFileSync('id', ['-u', 'postgres'])); chownSync(dossier, id, id); } chmodSync(dossier, 0o755);
const lancer = (c, a) => (racine ? execFileSync('runuser', ['-u', 'postgres', '--', join(outils, c), ...a], { cwd: dossier, stdio: 'pipe' }) : execFileSync(join(outils, c), a, { cwd: dossier, stdio: 'pipe' }));
const base = join(dossier, 'base'); lancer('initdb', ['-D', base, '-U', 'essai', '-A', 'trust', '--no-sync', '-E', 'UTF8']);
lancer('pg_ctl', ['-D', base, '-w', '-l', join(dossier, 'journal'), '-o', `-c listen_addresses='' -c unix_socket_directories='${dossier}' -c fsync=off`, 'start']);
const brut = (sql) => { const r = spawnSync(join(outils, 'psql'), ['-h', dossier, '-U', 'essai', '-d', 'postgres', '-qAt', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', '-f', '-'], { input: sql, encoding: 'utf8' }); return { data: r.stdout.trim(), error: r.status ? r.stderr : '' }; };
const maitre = (sql) => { const r = brut(sql); if (r.error) throw new Error(r.error); return r.data; };
const comme = (qui, sql) => brut(`begin; set local role ${qui ? 'authenticated' : 'anon'}; select set_config('request.jwt.claim.sub', '${qui ?? ''}', true) \\gset _\n${sql}; commit;`);
let bons = 0, rates = 0; const ok = (v, quoi, detail = '') => { if (v) bons++; else rates++; console.log(`${v ? '  ok  ' : ' RATÉ '} ${quoi}${v ? '' : `  → ${detail}`}`); };
const [moi, admin, membre] = [1, 2, 3].map(() => crypto.randomUUID()), [cannes, hiro] = [1, 2].map(() => crypto.randomUUID());

try {
  // Les colonnes lues par la console, avec les types de la base en service.
  maitre(`create role anon; create role authenticated; create role service_role; create schema auth; create schema private; grant usage on schema auth, private, public to anon, authenticated;
    create table auth.users (id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create table public.profiles (id uuid primary key, first_name text); create table public.account_roles (user_id uuid primary key, role text, approved_at timestamptz);
    create table public.organizations (id uuid primary key, name text, city text, status text, clinical_data_status text);
    create table public.patients (id uuid primary key default gen_random_uuid(), first_name text, last_name text, data_classification text);
    create table public.pulse_motion_live_sessions (id uuid primary key default gen_random_uuid(), organization_id uuid, patient_id uuid, status text, progress jsonb, updated_at timestamptz default now(), completed_at timestamptz);
    create table public.organization_appointments (id uuid primary key default gen_random_uuid(), organization_id uuid, patient_id uuid, status text, location_mode text, scheduled_start timestamptz);
    create table public.one_clients (id uuid primary key default gen_random_uuid(), organization_id uuid, first_name text, last_name text, email text, is_test boolean default false);
    create table public.one_consultations (id uuid primary key default gen_random_uuid(), organization_id uuid, client_id uuid, type text, status text, signed_at timestamptz, presented_at timestamptz, scheduled_at timestamptz);
    create table public.one_leads (id uuid primary key default gen_random_uuid(), kind text, first_name text, last_name text, email text, phone text, company text, message text, details jsonb default '{}', status text default 'nouvelle', received_at timestamptz default now());
    create table private.one_profiles (user_id uuid primary key, created_at timestamptz default now()); create table private.one_activity (id uuid primary key default gen_random_uuid(), user_id uuid, done_at timestamptz);
    create table private.one_club (user_id uuid primary key); create table private.one_teams (id uuid primary key default gen_random_uuid()); create table private.one_reports (id bigint generated always as identity, closed_at timestamptz);`);
  const sql = readFileSync(new URL('20261229_console.sql', import.meta.url), 'utf8'); maitre(sql); maitre(sql); ok(true, 'le fichier s’applique deux fois sans erreur');
  maitre(`insert into auth.users values ('${moi}'), ('${admin}'), ('${membre}'); insert into public.profiles values ('${moi}', 'Renan'); insert into public.account_roles values ('${moi}', 'admin', now()), ('${admin}', 'admin', now()), ('${membre}', 'member', null);
    insert into public.organizations values ('${hiro}', 'Centre réel', 'Beausoleil', 'active', 'production_enabled'), ('${cannes}', 'Centre d’essai', 'Cannes', 'active', 'test_only'), (gen_random_uuid(), 'Ancien', 'Nice', 'archived', 'test_only');`);

  const vide = () => comme(moi, 'select public.console_vue()');
  ok(/42501/.test(comme(null, 'select public.console_vue()').error), 'sans compte : refusé');
  ok(/42501.*console_refusee/s.test(comme(membre, 'select public.console_vue()').error), 'un client connecté : refusé');
  ok(/42501.*console_refusee/s.test(comme(admin, 'select public.console_vue()').error), 'un autre administrateur : refusé');
  ok(/42501/.test(vide().error), 'mon compte, avant inscription : refusé');
  maitre(`insert into private.console_access (user_id) values ('${moi}')`);
  if (vide().error) console.log(vide().error.slice(0, 500));
  let v = JSON.parse(vide().data || '{}');
  ok(v.prenom === 'Renan' && v.demandes.nouvelles === 0 && v.rendez_vous.length === 0 && v.pulse.semaines.length === 12 && v.one.semaines.length === 12 && v.programmes.length === 3, 'base vide : une vue vide, sans erreur', JSON.stringify(v).slice(0, 300));

  const sensible = ['Zorglub', 'claire@exemple.fr', '0600000000', 'douleur au genou', 'SECRET-RESULTAT'];
  maitre(`insert into public.patients (id, first_name, last_name, data_classification) values ('${admin}', 'Claire', 'Zorglub', 'health_data'), ('${membre}', 'Test', 'Zorglub', 'synthetic');
    insert into public.pulse_motion_live_sessions (organization_id, patient_id, status, progress, completed_at) values
      ('${hiro}', '${admin}', 'completed', '{"protocol":{"track":"longevity"},"results":{"x":"SECRET-RESULTAT"}}', now()),
      ('${hiro}', '${admin}', 'completed', '{"protocol":{"track":"golf"},"patient_release":{"released_at":"2026-12-01"}}', now()),
      ('${hiro}', '${admin}', 'active', '{}', null), ('${hiro}', '${membre}', 'completed', '{}', now()), ('${hiro}', null, 'completed', '{}', now()), ('${cannes}', '${admin}', 'completed', '{}', now());
    insert into public.organization_appointments (organization_id, patient_id, status, location_mode, scheduled_start) values ('${hiro}', '${admin}', 'confirmed', 'in_person', now() + interval '2 days'), ('${hiro}', '${admin}', 'cancelled', 'in_person', now() + interval '2 days'), ('${cannes}', '${admin}', 'scheduled', 'in_person', now() + interval '1 day'), ('${hiro}', '${admin}', 'confirmed', 'in_person', now() - interval '9 days');
    insert into public.one_clients (id, organization_id, first_name, last_name, is_test) values ('${admin}', '${hiro}', 'Rayan', 'Zorglub', false), ('${membre}', '${hiro}', 'Essai', 'Zorglub', true);
    insert into public.one_consultations (organization_id, client_id, type, status, signed_at, scheduled_at) values ('${hiro}', '${admin}', 'combat', 'completed', null, now()), ('${hiro}', '${admin}', 'combat', 'completed', now(), now()), ('${hiro}', '${admin}', 'golf', 'planned', null, now() + interval '3 days'), ('${hiro}', '${membre}', 'golf', 'completed', null, now());
    insert into public.one_leads (kind, first_name, last_name, email, phone, company, message, details, status) values
      ('rdv', 'Claire', 'Zorglub', 'claire@exemple.fr', '0600000000', null, 'douleur au genou', '{"lieu":"Cannes","prestation":"Bilan longévité","date1":"5 janvier"}', 'nouvelle'),
      ('fight', 'Rayan', 'Zorglub', 'claire@exemple.fr', null, null, null, '{"prestation":"Combat"}', 'gagnee'), ('day', 'Paul', 'Zorglub', 'claire@exemple.fr', null, 'Golf Club', null, '{"prestation":"Golf"}', 'nouvelle'), ('solo', 'Léa', 'Zorglub', 'claire@exemple.fr', null, null, null, '{"prestation":"Performance"}', 'repondue');
    insert into private.one_profiles values ('${moi}', now()), ('${membre}', now() - interval '40 days'); insert into private.one_activity (user_id, done_at) values ('${moi}', now()), ('${moi}', now()), ('${membre}', now() - interval '20 days');
    insert into private.one_club values ('${moi}'); insert into private.one_reports (closed_at) values (null), (now());`);
  const r = vide(); v = JSON.parse(r.data || '{}'); const P = Object.fromEntries((v.programmes || []).map((x) => [x.id, x]));
  ok(sensible.every((x) => !r.data.includes(x)), 'aucun nom entier, e-mail, téléphone, message ni résultat dans la réponse', sensible.filter((x) => r.data.includes(x)).join());
  ok(v.demandes.nouvelles === 2 && v.demandes.liste.length === 2 && v.demandes.liste.some((x) => x.qui === 'Claire Z.' && x.programme === 'longevite'), 'demandes sans réponse', JSON.stringify(v.demandes));
  ok(v.pulse.a_remettre === 1 && v.pulse.remis_30j === 1 && v.pulse.en_cours === 1 && v.pulse.essais === 3, 'PULSE : essais mis à part', JSON.stringify(v.pulse).slice(0, 160));
  ok(v.one.a_signer === 1 && v.one.essais === 1 && v.one.comptes === 2 && v.one.comptes_7j === 1 && v.one.actifs_7j === 1 && v.one.signalements === 1 && v.one.club === 1, 'KŌMØ ØNE : comptes et bilans', JSON.stringify(v.one).slice(0, 200));
  ok(P.golf.demandes === 1 && P.golf.bilans === 1 && P.combat.demandes === 1 && P.combat.gagnees === 1 && P.combat.bilans === 1 && P.longevite.demandes === 1 && P.longevite.bilans === 1, 'les trois programmes', JSON.stringify(P));
  ok(v.rendez_vous.length === 3 && v.rendez_vous[0].essai === true && v.rendez_vous[1].initiales === 'CZ' && v.rendez_vous[2].ou === 'one', 'prochains rendez-vous, dans l’ordre, annulés et passés exclus', JSON.stringify(v.rendez_vous));
  ok(v.pulse.semaines.at(-1).n === 2 && v.one.semaines.at(-1).n === 1 && v.one.semaines.reduce((s, x) => s + x.n, 0) === 2, 'douze semaines', JSON.stringify([v.pulse.semaines.at(-1), v.one.semaines]));
  ok(v.centres.length === 2 && v.centres[0].reel === true && v.centres[1].reel === false, 'centres actifs, le réel d’abord');

  ok(!comme(moi, `select public.console_vente_ajouter(current_date, 'golf', 2, 59000); select public.console_objectif(10000)`).error, 'ajouter une vente, fixer un objectif');
  v = JSON.parse(vide().data); ok(v.ventes.mois_cents === 59000 && v.ventes.mois_nombre === 2 && v.ventes.objectif === 10000 && v.ventes.liste.length === 1, 'la vente et l’objectif se relisent', JSON.stringify(v.ventes));
  ok(!!comme(moi, `select public.console_vente_ajouter(current_date, 'autre chose', 1, 100)`).error && !!comme(moi, `select public.console_vente_ajouter(current_date, 'golf', 1, -5)`).error, 'une saisie impossible est refusée');
  ok(/42501/.test(comme(admin, `select public.console_vente_ajouter(current_date, 'golf', 1, 100)`).error) && /42501/.test(comme(admin, 'select public.console_objectif(1)').error) && /42501/.test(comme(admin, 'select public.console_vente_retirer(1)').error), 'personne d’autre n’écrit');
  ok(comme(moi, `select public.console_vente_retirer(${v.ventes.liste[0].id})`).data === 't' && JSON.parse(vide().data).ventes.mois_cents === 0, 'retirer une vente');
  ok(['console_access', 'console_ventes', 'console_reglages'].every((t) => /42501/.test(comme(moi, `select * from private.${t}`).error)), 'les tables ne se lisent jamais en direct');
  maitre(readFileSync(new URL('retirer.sql', import.meta.url), 'utf8')); ok(maitre(`select count(*) from pg_proc where proname like 'console%'`) === '0', 'retirer.sql défait tout');
} finally { try { lancer('pg_ctl', ['-D', base, '-m', 'immediate', 'stop']); } catch { /* déjà arrêtée */ } rmSync(dossier, { recursive: true, force: true }); }
console.log(`\n${bons} bons, ${rates} ratés`); process.exit(rates ? 1 : 0);
