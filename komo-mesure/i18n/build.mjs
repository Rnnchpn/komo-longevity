// Outil des langues : régénère i18n/templates.txt depuis le code et affiche la couverture de chaque langue.
//   node komo-mesure/i18n/build.mjs            → templates.txt + couverture
//   node komo-mesure/i18n/build.mjs --list app.js  → textes français (clé texte) d'un fichier, pour traduire
//   node komo-mesure/i18n/build.mjs --missing en   → textes français encore sans traduction anglaise
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { APP_DIR, extractAll } from './extract.mjs';
import { LANGS, parseCatalog } from '../engine/i18n.js';

const all = await extractAll();
const arg = process.argv[2];

if (arg === '--list') {
  const file = process.argv[3];
  for (const s of all.filter((x) => !file || x.file === file)) console.log(`${s.id} ${s.text.replace(/\n/g, '\\n')}`);
  process.exit(0);
}

const templates = all.filter((s) => s.template);
await writeFile(join(APP_DIR, 'i18n', 'templates.txt'),
  `# Gabarits français (généré par i18n/build.mjs, ne pas modifier à la main) : clé gabarit\n${templates.map((s) => `${s.id} ${s.text}`).join('\n')}\n`);

for (const { code } of LANGS.filter((l) => l.code !== 'fr')) {
  let cat = new Map();
  try { cat = parseCatalog(await readFile(join(APP_DIR, 'i18n', `${code}.txt`), 'utf8')); } catch { /* pas encore de fichier */ }
  const missing = all.filter((s) => !cat.has(s.id));
  const unused = [...cat.keys()].filter((id) => !all.some((s) => s.id === id));
  if (arg === '--missing' && process.argv[3] === code) {
    for (const s of missing) console.log(`${s.id} ${s.text}`);
    process.exit(0);
  }
  console.log(`${code}: ${all.length - missing.length}/${all.length} traduits · ${unused.length} clés inutilisées`);
}
console.log(`templates.txt : ${templates.length} gabarits`);
