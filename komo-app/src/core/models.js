// Chargement paresseux des modèles de vision MediaPipe, exécutés sur l'appareil (aucune image n'est envoyée).
let fileset = null;
const cache = {};
const base = typeof location === 'undefined' ? './' : new URL(import.meta.env?.BASE_URL ?? './', location.href).href;

async function vision() {
  const mod = await import('@mediapipe/tasks-vision');
  if (!fileset) fileset = await mod.FilesetResolver.forVisionTasks(`${base}wasm`);
  return mod;
}

async function create(key, factory, delegates = ['GPU', 'CPU']) {
  if (cache[key]) return cache[key];
  cache[key] = (async () => {
    const mod = await vision();
    for (const delegate of delegates) {
      try { return await factory(mod, delegate); } catch (e) { if (delegate === 'CPU') throw e; }
    }
  })();
  try { return await cache[key]; } catch (e) { delete cache[key]; throw e; }
}

export const poseModel = () => create('pose', (m, delegate) => m.PoseLandmarker.createFromOptions(fileset, {
  baseOptions: { modelAssetPath: `${base}models/pose_landmarker_lite.task`, delegate },
  runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5
}));

export const faceModel = () => create('face', (m, delegate) => m.FaceLandmarker.createFromOptions(fileset, {
  baseOptions: { modelAssetPath: `${base}models/face_landmarker.task`, delegate },
  runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: false, outputFacialTransformationMatrixes: false
}));

/** cpu : force le processeur (certains GPU échouent à l'exécution, pas à la création). */
export const classifierModel = (cpu = false) => create(cpu ? 'classifier-cpu' : 'classifier', (m, delegate) => m.ImageClassifier.createFromOptions(fileset, {
  baseOptions: { modelAssetPath: `${base}models/efficientnet_lite0.tflite`, delegate },
  runningMode: 'IMAGE', maxResults: 5
}), cpu ? ['CPU'] : ['GPU', 'CPU']);

/** Horodatage strictement croissant exigé par MediaPipe en mode vidéo. */
let lastTs = 0;
export function videoTs() { const t = Math.max(performance.now(), lastTs + 1); lastTs = t; return t; }
