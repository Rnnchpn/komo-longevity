// Imprime le tableau « état des mesures » (Markdown) à partir du catalogue : node scripts/status-table.mjs
import { DOMAINS, LEVELS, KINDS, testsForDomain } from '../src/core/catalog.js';
import { registerAll } from '../src/tests/index.js';

registerAll();
const order = l => 'ABCDE'.indexOf(l);
for (const d of DOMAINS) {
  console.log(`\n### ${String(d.n).padStart(2, '0')} · ${d.name}\n`);
  console.log('| Test | Niveau | Nature | Capteur |');
  console.log('|---|---|---|---|');
  for (const t of testsForDomain(d.id).sort((a, b) => order(a.level) - order(b.level))) {
    const sensor = { motion: 'mouvement', ppg: 'caméra + flash', pose: 'caméra (pose)', face: 'caméra (visage)', mic: 'micro', questionnaire: '—', entry: 'saisie', custom: t.needs?.includes('headphones') ? 'casque' : t.needs?.includes('camera') ? 'caméra' : 'écran tactile' }[t.type];
    console.log(`| ${t.title} (\`${t.id}\`) | ${t.level} — ${LEVELS[t.level].name} | ${KINDS[t.kind]} | ${sensor} |`);
  }
}
