// 14/12/2026 : KŌMØ Mesure, application autonome d'auto-mesure (15 domaines, modules un par un).
// Copiée dans site/pulse-v14/mesure/ pour être servie sur pulse.komolongevity.com/mesure/.
// Le code de PULSE n'est pas modifié par cette passe ; seul un lien y renvoie.
import { rm, mkdir, cp, readFile, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root = process.cwd();
const src = join(root, 'komo-mesure');
const out = join(root, 'site', 'pulse-v14', 'mesure');

const tests = spawnSync(process.execPath, ['--test', join(src, 'tests', 'engine.test.mjs')], { cwd: root, stdio: 'inherit' });
if (tests.status !== 0) throw new Error('[komo-mesure] tests unitaires en échec');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const entry of ['index.html', 'app.js', 'styles.css', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'engine', 'modules']) {
  await cp(join(src, entry), join(out, entry), { recursive: true });
}
// Langues (15/12/2026) : seuls les catalogues servis partent en ligne, pas les outils d'extraction.
const LANG_FILES = ['en.txt', 'es.txt', 'it.txt', 'de.txt', 'templates.txt'];
await mkdir(join(out, 'i18n'), { recursive: true });
for (const f of LANG_FILES) await cp(join(src, 'i18n', f), join(out, 'i18n', f));

const html = await readFile(join(out, 'index.html'), 'utf8');
for (const required of ['./app.js', './styles.css', './manifest.webmanifest', 'noindex']) {
  if (!html.includes(required)) throw new Error(`[komo-mesure] ${required} manquant dans index.html`);
}
const modules = await readdir(join(out, 'modules'));
const engine = await readdir(join(out, 'engine'));
for (const e of ['contract.js', 'ui.js', 'audio.js', 'account.js', 'usage.js', 'scenes.js', 'motion.js', 'ppg.js', 'image.js', 'optotype.js', 'i18n.js', 'dom.js', 'signature.js']) {
  if (!engine.includes(e)) throw new Error(`[komo-mesure] moteur manquant : ${e}`);
}
for (const m of [
  'index.js', 'skin.js', 'vision-acuity.js', 'vision-contrast.js', 'vision-ui.js', 'heart-rate.js',
  'sit-to-stand.js', 'gait-speed.js', 'balance.js', 'tapping.js', 'tremor.js',
  'reaction.js', 'choice-reaction.js', 'spatial-span.js', 'voice-mpt.js', 'waist-height.js',
]) {
  if (!modules.includes(m)) throw new Error(`[komo-mesure] module manquant : ${m}`);
}
const langs = await readdir(join(out, 'i18n'));
for (const f of LANG_FILES) {
  if (!langs.includes(f)) throw new Error(`[komo-mesure] langue manquante : ${f}`);
}
const pulseApp = await readFile(join(root, 'site', 'pulse-v14', 'app.js'), 'utf8');
if (!pulseApp.includes('./mesure/')) throw new Error('[komo-mesure] lien PULSE → ./mesure/ absent');
console.log('[komo-mesure] PASS · servi sous pulse.komolongevity.com/mesure/');
