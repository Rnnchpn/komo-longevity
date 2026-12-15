// Copie le moteur WebAssembly de MediaPipe et télécharge les modèles (non versionnés dans Git).
import { mkdir, copyFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const wasmSrc = join(root, 'node_modules/@mediapipe/tasks-vision/wasm');

const MODELS = {
  'pose_landmarker_lite.task': 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
  'face_landmarker.task': 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task',
  'efficientnet_lite0.tflite': 'https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/int8/latest/efficientnet_lite0.tflite'
};

const exists = async p => { try { return (await stat(p)).size > 0; } catch { return false; } };

await mkdir(join(pub, 'wasm'), { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
  await copyFile(join(wasmSrc, f), join(pub, 'wasm', f));
}
await mkdir(join(pub, 'models'), { recursive: true });
for (const [name, url] of Object.entries(MODELS)) {
  const out = join(pub, 'models', name);
  if (await exists(out)) continue;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Téléchargement impossible : ${url} (${res.status})`);
  await writeFile(out, Buffer.from(await res.arrayBuffer()));
  console.log('modèle', name);
}
console.log('assets prêts');
