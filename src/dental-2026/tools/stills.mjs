// KŌMØ Dental — images fixes tirées de la vraie scène 3D (affiche du gros plan, image de partage).
// Usage (poste de développement, Playwright + Chromium installés) :
//   node src/dental-2026/tools/stills.mjs            → src/dental-2026/img/hero-macro.jpg, hero-macro-p.jpg, og-komo-dental.png
//   node src/dental-2026/tools/stills.mjs --serve    → sert un site local de test et affiche son adresse
// Le site de test reprend la copie faite au build (scripts/komo-dental-20261208.mjs), sans le reste du site.
import { mkdir, writeFile, copyFile, readFile, rm } from 'node:fs/promises';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import http from 'node:http';
import { execFileSync } from 'node:child_process';

const src = dirname(dirname(fileURLToPath(import.meta.url)));
const root = dirname(dirname(src));
const { allDentalPages, VENDOR, JS_DIR } = await import(pathToFileURL(join(src, 'page.mjs')).href);

export async function buildTemp(out) {
  await rm(out, { recursive: true, force: true });
  for (const [rel, html] of Object.entries(allDentalPages())) { const f = join(out, rel); await mkdir(dirname(f), { recursive: true }); await writeFile(f, html); }
  const a = join(out, 'assets/dental');
  await mkdir(join(a, 'fonts'), { recursive: true }); await mkdir(join(a, 'img'), { recursive: true });
  await copyFile(join(src, 'dental.js'), join(a, 'dental.js'));
  for (const f of ['manrope-latin-wght-normal.woff2', 'manrope-latin-ext-wght-normal.woff2', 'ibm-plex-mono-latin-400-normal.woff2', 'ibm-plex-mono-latin-500-normal.woff2', 'ibm-plex-mono-latin-ext-400-normal.woff2', 'cormorant-garamond-latin-500-normal.woff2', 'cormorant-garamond-latin-ext-500-normal.woff2'])
    await copyFile(join(root, 'src/refonte-2026/fonts', f), join(a, 'fonts', f));
  for (const f of ['hero-macro.jpg', 'hero-macro-p.jpg']) await copyFile(join(src, 'img', f), join(a, 'img', f)).catch(() => {});
  const js = join(out, JS_DIR.slice(1)); await mkdir(js, { recursive: true });
  for (const f of ['dental-scene.js', 'teeth3d.js']) await copyFile(join(src, f), join(js, f));
  const v = join(out, VENDOR.slice(1)), t = join(root, 'node_modules/three');
  await mkdir(join(v, 'addons/postprocessing'), { recursive: true }); await mkdir(join(v, 'addons/shaders'), { recursive: true });
  for (const f of ['three.module.min.js', 'three.core.min.js']) await copyFile(join(t, 'build', f), join(v, f));
  for (const f of ['postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/BokehPass.js', 'postprocessing/OutputPass.js', 'postprocessing/ShaderPass.js', 'postprocessing/MaskPass.js', 'postprocessing/Pass.js', 'shaders/BokehShader.js', 'shaders/OutputShader.js', 'shaders/CopyShader.js'])
    await copyFile(join(t, 'examples/jsm', f), join(v, 'addons', f));
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
export function serve(dir, port = 0) {
  const srv = http.createServer(async (req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    if (req.method === 'POST' && p === '/api/dental-waitlist') { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{"ok":true}'); return; }
    try { const b = await readFile(join(dir, p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(b); }
    catch { res.writeHead(404); res.end('not found'); }
  }).listen(port);
  return new Promise((ok) => srv.on('listening', () => ok(srv)));
}

// Va à une position du défilement de l'ouverture et attend un rendu 3D stable.
export async function seek(page, p) {
  await page.evaluate((p) => { const s = document.querySelector('[data-seq]'); const top = s.getBoundingClientRect().top + scrollY; scrollTo(0, top + (s.offsetHeight - innerHeight) * p); }, p);
  await page.waitForFunction(() => document.querySelector('[data-seq]').classList.contains('is-3d'), null, { timeout: 60000 });
  await page.evaluate(() => window.__komoDental && window.__komoDental.frame());
  await page.waitForTimeout(1200);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tmp = join(root, 'node_modules/.cache/komo-dental-stills');
  await buildTemp(tmp);
  const srv = await serve(tmp, process.argv.includes('--serve') ? 4173 : 0);
  const base = `http://localhost:${srv.address().port}`;
  if (process.argv.includes('--serve')) { console.log(`${base}/dental/  ·  ${base}/fr/dental/  ·  ${base}/es/dental/`); }
  else {
    const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const hideUi = '.dx-header,.dx-seq__ui,.dx-vignette{display:none!important}.dx-poster{display:none!important}';
    const shot = async (vp, p, file, css = hideUi) => {
      const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1 });
      page.on('pageerror', (e) => console.error('pageerror', e.message));
      await page.goto(`${base}/dental/`, { waitUntil: 'load' });
      await page.addStyleTag({ content: css });
      await seek(page, p);
      await page.screenshot({ path: file, type: file.endsWith('.jpg') ? 'jpeg' : 'png', ...(file.endsWith('.jpg') ? { quality: 84 } : {}) });
      await page.close();
      console.log('écrit', file.replace(root + '/', ''));
    };
    await mkdir(join(src, 'img'), { recursive: true });
    await shot({ width: 2400, height: 1350 }, 0, join(src, 'img/hero-macro.jpg'));
    await shot({ width: 1080, height: 1920 }, 0, join(src, 'img/hero-macro-p.jpg'));
    // Image de partage : la signature sur l'ECG, en-tête masqué.
    await shot({ width: 1200, height: 630 }, 0.97, join(src, 'og-komo-dental.png'), '.dx-header,.dx-seq__hint,.dx-seq__bar,.dx-seq__tag .dx-btn{display:none!important}.dx-poster{display:none!important}');
    await browser.close();
    try { execFileSync('python3', ['-c', `from PIL import Image\nfor f in ['hero-macro.jpg','hero-macro-p.jpg']:\n  p='${join(src, 'img')}/'+f; im=Image.open(p); im.save(p, quality=82, optimize=True, progressive=True)`]); } catch { /* optimisation facultative */ }
  }
  if (!process.argv.includes('--serve')) srv.close();
}
