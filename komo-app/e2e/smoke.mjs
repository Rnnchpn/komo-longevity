// Test de fumée : sert le build (dist/), le parcourt dans Chromium au format téléphone et lance quelques tests de bout en bout.
// Usage : npm run build && npm run e2e   (SHOTS=dossier pour enregistrer des captures)
// Playwright n'est pas une dépendance du projet : on utilise celui installé sur la machine.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { TESTS, DOMAINS } from '../src/core/catalog.js';
import { registerAll } from '../src/tests/index.js';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright introuvable : installez-le (npm i -g playwright) pour lancer ce test.'); process.exit(2); }

registerAll();
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4317, BASE = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const server = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', d => { if (String(d).includes(String(PORT))) resolve(); });
  server.on('exit', c => reject(new Error(`vite preview s'est arrêté (${c})`)));
  setTimeout(() => reject(new Error('vite preview ne répond pas')), 15000);
});

const failures = [];
const check = (ok, what) => { console.log(`${ok ? '✓' : '✗'} ${what}`); if (!ok) failures.push(what); };

const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'fr-FR', permissions: ['camera', 'microphone'] });
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
const shot = async name => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true }); };
const go = async hash => { await page.goto(BASE + hash); await page.waitForSelector('#app h1'); };
const h1 = () => page.locator('#app h1').first().innerText();
const button = name => page.getByRole('button', { name, exact: true });
// Clic tolérant pour le parcours : l'écran peut changer entre la lecture et le clic.
const tap = async loc => { await loc.click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(250); };

try {
  // 1. Premier lancement : consentement obligatoire
  await page.goto(BASE);
  await page.waitForURL(/#\/welcome$/);
  await shot('01-bienvenue');
  await button('Commencer').click();
  check(/nécessaire/.test(await page.locator('.err').innerText()), 'le consentement santé est exigé');
  await page.locator('label.toggle input').first().check();
  await page.locator('input[type=number]').fill('1980');
  await button('Femme').click();
  await button('Commencer').click();
  await page.waitForURL(u => u.hash === '#/' || u.hash === '');
  check((await h1()).includes('Le voir avant de le sentir'), 'accueil affiché après consentement');
  await shot('02-accueil');

  // 2. Chaque domaine et chaque test s'affichent
  for (const d of DOMAINS) {
    await go(`#/domain/${d.id}`);
    check((await page.locator('#app .tile').count()) > 0 && (await h1()) === d.name, `domaine ${d.n} ${d.short}`);
  }
  let pagesOk = 0;
  for (const t of TESTS.values()) {
    await go(`#/test/${t.id}`);
    if ((await h1()) === t.title && (await page.locator('details.fiche').count()) === 1) pagesOk++;
    else failures.push(`page du test ${t.id}`);
  }
  check(pagesOk === TESTS.size, `${pagesOk}/${TESTS.size} pages de test avec leur fiche`);
  await go('#/test/m.sts5');
  await shot('03-test-sts5');

  // 3. Questionnaire de bout en bout (WHO-5)
  await go('#/test/w.who5');
  await button('Répondre').click();
  for (let i = 0; i < 5; i++) { await page.locator('.runner .choice').first().click(); }
  await page.waitForURL(/#\/result\//);
  const who5 = await page.locator('.metric.primary .value').innerText();
  check(/^\d+/.test(who5), `WHO-5 enregistré (${who5.replace(/\s+/g, ' ')})`);
  await shot('04-resultat-who5');

  // 4. Saisie de mesure (taille et poids → IMC)
  await go('#/test/me.anthro');
  await button('Saisir').click();
  await page.fill('#f-height', '175');
  await page.fill('#f-weight', '70');
  await button('Enregistrer').click();
  await page.waitForURL(/#\/result\//);
  check((await page.locator('.metric.primary .value').innerText()).startsWith('22,9'), 'IMC 22,9 calculé');

  // 5. Temps de réaction simple : on touche la zone dès qu'elle s'allume
  await go('#/test/co.srt');
  await button('Commencer').click();
  await button('Je suis prêt').click();
  const t0 = Date.now();
  while (!/#\/result\//.test(page.url()) && Date.now() - t0 < 150000) {
    const lit = page.locator('.rtpad.lit');
    // Un humain met 200 à 300 ms : on attend 250 ms (une réponse < 100 ms est comptée comme anticipation).
    if (await lit.count()) { await page.waitForTimeout(250); await lit.dispatchEvent('pointerdown').catch(() => {}); await page.waitForTimeout(150); } else await page.waitForTimeout(40);
  }
  check(/#\/result\//.test(page.url()), 'temps de réaction simple mené à son terme');
  if (/#\/result\//.test(page.url())) { check(/\d/.test(await page.locator('.metric.primary .value').innerText()), 'temps de réaction affiché'); await shot('05-resultat-reaction'); }

  // 6. Quick Check : sans capteur de mouvement (ordinateur), les tests concernés proposent « Passer »
  await go('#/plan/quick');
  await shot('06-quick-check');
  await button('Commencer le parcours').click();
  for (let step = 0; step < 25 && !/#\/session\//.test(page.url()); step++) {
    await page.waitForSelector('.runner .run, .runner button', { timeout: 15000 }).catch(() => {});
    if (await button('Passer ce test').count()) { await tap(button('Passer ce test')); continue; }
    if (await button('Je suis prêt').count()) { await tap(button('Je suis prêt')); continue; }
    const title = await page.locator('.runner h2').first().innerText().catch(() => '');
    if (/chaise|humeur/i.test(title) && await button('Commencer').count()) { await tap(button('Commencer')); continue; }
    if (await page.locator('.runner .vas').count()) { await tap(button('Suivant')); continue; }
    if (await button('Passer').count()) { await tap(button('Passer')); continue; }
    await page.waitForTimeout(800);
  }
  await page.waitForURL(/#\/session\//, { timeout: 30000 });
  check((await h1()).includes('terminé'), 'fin de parcours et récapitulatif');
  await shot('07-seance');

  // 7. Suivre, réglages, état des mesures, rapport
  for (const [hash, title] of [['#/track', 'Suivre'], ['#/plans', 'Évaluer'], ['#/settings', 'Réglages'], ['#/status', 'État des mesures'], ['#/report', 'KŌMØ — rapport de mesures']]) {
    await go(hash);
    check((await h1()) === title, `page ${hash}`);
    await shot(`08-${hash.slice(2)}`);
  }
  check((await page.locator('#app section').count()) >= 2, 'le rapport liste les domaines mesurés');
} catch (e) {
  failures.push(`exception : ${e.message}`); console.log(`✗ exception : ${e.message.split('\n').slice(0, 12).join(' / ')} @ ${(e.stack.match(/smoke.mjs:\d+/) ?? [''])[0]}`);
  await shot('erreur').catch(() => {});
} finally {
  const real = errors.filter(e => !/favicon/.test(e));
  check(real.length === 0, `aucune erreur JavaScript${real.length ? ` :\n  ${real.slice(0, 10).join('\n  ')}` : ''}`);
  await browser.close();
  server.kill();
}

console.log(failures.length ? `\n${failures.length} échec(s)` : '\nTout est passé.');
process.exit(failures.length ? 1 : 0);
