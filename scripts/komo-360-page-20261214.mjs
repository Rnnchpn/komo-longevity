// 14/12/2026 : page KŌMØ 360 (bilan longévité, 8 domaines) servie sur /360/.
// Copiée telle quelle depuis src/komo-360, avant le contrôle final du site public.
import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const source = join(root, 'src', 'komo-360');
const target = join(root, 'site', '360');

await rm(target, { recursive: true, force: true });
await mkdir(dirname(target), { recursive: true });
await cp(source, target, { recursive: true });

console.log('[komo-360] page /360/ copiée');
