// KŌMØ Skin Intelligence · iPad consultation prototype v0.1
// Local-only image workflow. No patient image is uploaded or persisted.
// Face geometry: MediaPipe Face Landmarker. Skin descriptors: transparent classical CV proxies.
// These descriptors are exploratory, not calibrated clinical measurements or diagnostic scores.

const states = new Map();
let landmarkerPromise = null;

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));

function stateFor(sessionId) {
  if (!states.has(sessionId)) states.set(sessionId, {
    photos: {}, consentAt: null, metrics: null, summary: ''
  });
  return states.get(sessionId);
}

function revokePhoto(photo) {
  if (photo?.url) URL.revokeObjectURL(photo.url);
}

function clearState(state) {
  Object.values(state.photos || {}).forEach(revokePhoto);
  state.photos = {};
  state.metrics = null;
  state.summary = '';
  state.consentAt = null;
}

function clearSkinIntelligence(sessionId) {
  if (sessionId && states.has(sessionId)) {
    clearState(states.get(sessionId));
    states.delete(sessionId);
    return;
  }
  for (const state of states.values()) clearState(state);
  states.clear();
}

window.addEventListener('pagehide', () => clearSkinIntelligence());

function decodeImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Impossible de lire cette image.'));
    image.src = url;
  });
}

function scaledCanvas(image, maxWidth = 900) {
  const scale = Math.min(1, maxWidth / image.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, ctx, width: canvas.width, height: canvas.height };
}

function qualityMetrics(image) {
  const item = scaledCanvas(image, 480);
  const data = item.ctx.getImageData(0, 0, item.width, item.height).data;
  const w = item.width, h = item.height;
  const gray = new Float32Array(w * h);
  let brightness = 0, red = 0, green = 0, blue = 0, clipped = 0, count = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      gray[y * w + x] = l;
      if (y % 2 === 0 && x % 2 === 0) {
        brightness += l; red += r; green += g; blue += b;
        if (l < 12 || l > 245) clipped++;
        count++;
      }
    }
  }

  let lapSum = 0, lapSquare = 0, lapCount = 0;
  for (let y = 2; y < h - 2; y += 2) {
    for (let x = 2; x < w - 2; x += 2) {
      const p = y * w + x;
      const center = gray[p];
      const lap = gray[p - w] + gray[p + w] + gray[p - 1] + gray[p + 1] - 4 * center;
      lapSum += lap; lapSquare += lap * lap; lapCount++;
    }
  }
  const lapMean = lapCount ? lapSum / lapCount : 0;
  const sharpness = lapCount ? Math.max(0, lapSquare / lapCount - lapMean * lapMean) : 0;
  const mean = count ? brightness / count : 0;
  const clipping = count ? clipped / count : 1;
  const rMean = count ? red / count : 0;
  const gMean = count ? green / count : 0;
  const bMean = count ? blue / count : 0;

  const issues = [];
  if (mean < 65) issues.push('image sombre');
  if (mean > 205) issues.push('image surexposée');
  if (clipping > 0.08) issues.push('zones écrêtées');
  if (sharpness < 16) issues.push('netteté insuffisante');
  if (Math.abs(rMean - gMean) > 24 || Math.abs(bMean - gMean) > 24) issues.push('dominante colorée possible');

  return {
    width: image.naturalWidth,
    height: image.naturalHeight,
    brightness: Math.round(mean),
    sharpness: Math.round(sharpness * 10) / 10,
    clippingPct: Math.round(clipping * 1000) / 10,
    colorCast: Math.round((rMean - bMean) * 10) / 10,
    acceptable: issues.length === 0,
    issues
  };
}

function srgbLinear(v) {
  v /= 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function labPivot(v) {
  return v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
}
function rgbToLab(r, g, b) {
  const R = srgbLinear(r), G = srgbLinear(g), B = srgbLinear(b);
  const x = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047;
  const y = 0.2126729 * R + 0.7151522 * G + 0.0721750 * B;
  const z = (0.0193339 * R + 0.1191920 * G + 0.9503041 * B) / 1.08883;
  const fx = labPivot(x), fy = labPivot(y), fz = labPivot(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

async function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const mp = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
      const fileset = await mp.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      return mp.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'CPU'
        },
        runningMode: 'IMAGE',
        numFaces: 1
      });
    })();
  }
  return landmarkerPromise;
}

function faceBounds(landmarks) {
  const xs = landmarks.map(p => p.x), ys = landmarks.map(p => p.y);
  return {
    x: Math.max(0, Math.min(...xs)),
    y: Math.max(0, Math.min(...ys)),
    w: Math.min(1, Math.max(...xs)) - Math.max(0, Math.min(...xs)),
    h: Math.min(1, Math.max(...ys)) - Math.max(0, Math.min(...ys))
  };
}

function roiPixels(ctx, width, height, box) {
  const x = Math.max(0, Math.floor(box.x * width));
  const y = Math.max(0, Math.floor(box.y * height));
  const w = Math.max(1, Math.min(width - x, Math.floor(box.w * width)));
  const h = Math.max(1, Math.min(height - y, Math.floor(box.h * height)));
  const pixels = ctx.getImageData(x, y, w, h).data;
  let n = 0, sumA = 0, sumB = 0, sumA2 = 0, sumB2 = 0, sumL = 0;
  const gray = new Float32Array(w * h);
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) {
      const i = (yy * w + xx) * 4;
      const luma = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2];
      gray[yy * w + xx] = luma;
      if (yy % 3 === 0 && xx % 3 === 0) {
        const lab = rgbToLab(pixels[i], pixels[i + 1], pixels[i + 2]);
        sumL += lab[0]; sumA += lab[1]; sumB += lab[2];
        sumA2 += lab[1] * lab[1]; sumB2 += lab[2] * lab[2]; n++;
      }
    }
  }
  let lap = 0, lapN = 0;
  for (let yy = 3; yy < h - 3; yy += 3) {
    for (let xx = 3; xx < w - 3; xx += 3) {
      const p = yy * w + xx;
      lap += Math.abs(gray[p - w] + gray[p + w] + gray[p - 1] + gray[p + 1] - 4 * gray[p]);
      lapN++;
    }
  }
  if (!n) return null;
  const a = sumA / n, b = sumB / n;
  const sdA = Math.sqrt(Math.max(0, sumA2 / n - a * a));
  const sdB = Math.sqrt(Math.max(0, sumB2 / n - b * b));
  return {
    L: Math.round(sumL / n * 10) / 10,
    a: Math.round(a * 10) / 10,
    b: Math.round(b * 10) / 10,
    chromaSpread: Math.round(Math.sqrt(sdA * sdA + sdB * sdB) * 10) / 10,
    textureEnergy: Math.round((lapN ? lap / lapN : 0) * 10) / 10
  };
}

function regionBoxes(face) {
  const x = face.x, y = face.y, w = face.w, h = face.h;
  return [
    { id: 'forehead', label: 'Front', x: x + w * .28, y: y + h * .12, w: w * .44, h: h * .20 },
    { id: 'cheek-left', label: 'Joue gauche', x: x + w * .08, y: y + h * .40, w: w * .34, h: h * .22 },
    { id: 'cheek-right', label: 'Joue droite', x: x + w * .58, y: y + h * .40, w: w * .34, h: h * .22 },
    { id: 'nose', label: 'Nez', x: x + w * .40, y: y + h * .36, w: w * .20, h: h * .30 },
    { id: 'chin', label: 'Menton', x: x + w * .32, y: y + h * .73, w: w * .36, h: h * .15 }
  ];
}

function drawMap(canvas, image, regions, face) {
  const max = 900, scale = Math.min(1, max / image.naturalWidth);
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (!face) return;
  const colors = ['#D9B47A','#91B9A5','#91B9A5','#91B9A5','#91B9A5'];
  regions.forEach((r, i) => {
    const x = r.x * canvas.width, y = r.y * canvas.height;
    const w = r.w * canvas.width, h = r.h * canvas.height;
    ctx.fillStyle = colors[i] + '22';
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = Math.max(2, canvas.width / 450);
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
  });
  const bx = face.x * canvas.width, by = face.y * canvas.height;
  ctx.strokeStyle = '#FFFFFFAA'; ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, face.w * canvas.width, face.h * canvas.height);
}

function analyseRegions(image, regions) {
  const item = scaledCanvas(image, 900);
  return regions.map(region => ({
    ...region,
    values: roiPixels(item.ctx, item.width, item.height, region)
  }));
}

async function analyseState(state) {
  const front = state.photos.front;
  if (!front?.image) throw new Error('Ajoute d’abord une photographie de face.');
  const frontQuality = qualityMetrics(front.image);
  const sideQuality = ['left', 'right'].map(key => ({
    key, label: key === 'left' ? 'Profil gauche' : 'Profil droit',
    quality: state.photos[key]?.image ? qualityMetrics(state.photos[key].image) : null
  }));
  let face = null, regions = [], modelStatus = 'indisponible', modelError = '';

  try {
    const model = await getLandmarker();
    const result = model.detect(front.image);
    if (result.faceLandmarks?.length) {
      face = faceBounds(result.faceLandmarks[0]);
      regions = analyseRegions(front.image, regionBoxes(face));
      modelStatus = 'visage détecté';
    } else {
      modelStatus = 'aucun visage détecté';
    }
  } catch (error) {
    modelStatus = 'modèle non chargé';
    modelError = String(error?.message || error).slice(0, 120);
  }

  state.metrics = { frontQuality, sideQuality, face, regions, modelStatus, modelError };
  return state.metrics;
}

function qualityLabel(q) {
  if (!q) return 'Non capturé';
  return q.acceptable ? 'Qualité technique satisfaisante' : 'À reprendre : ' + q.issues.join(', ');
}

function compactSummary(metrics, consentAt) {
  const q = metrics.frontQuality;
  const face = metrics.face ? 'visage détecté' : metrics.modelStatus;
  const region = metrics.regions.find(x => x.id === 'cheek-left')?.values;
  const date = new Date(consentAt || Date.now()).toLocaleDateString('fr-FR');
  const descriptors = region
    ? 'joueG a* ' + region.a + ', dispersion ' + region.chromaSpread + ', HF ' + region.textureEnergy
    : 'descripteurs régionaux indisponibles';
  return ('KŌMØ Skin v0.1 · consentement ' + date + ' · face ' + face +
    ' · netteté ' + q.sharpness + ' · lumière ' + q.brightness +
    ' · ' + descriptors + ' · indices exploratoires non calibrés').slice(0, 205);
}

function metricsMarkup(metrics) {
  if (!metrics) return '<p class="skin-muted">L’analyse n’a pas encore été lancée.</p>';
  const q = metrics.frontQuality;
  const quality = '<div class="skin-quality-row"><span>Face · ' + q.width + ' × ' + q.height +
    '</span><b>' + esc(qualityLabel(q)) + '</b></div>';
  const rows = metrics.regions.map(r => {
    const v = r.values;
    if (!v) return '';
    return '<div class="skin-region-row"><strong>' + esc(r.label) + '</strong><span>L* ' +
      v.L + ' · a* ' + v.a + ' · dispersion ' + v.chromaSpread + ' · HF ' + v.textureEnergy + '</span></div>';
  }).join('');
  return quality + metrics.sideQuality.map(s =>
    '<div class="skin-quality-row"><span>' + esc(s.label) + '</span><b>' +
    esc(qualityLabel(s.quality)) + '</b></div>'
  ).join('') + '<div class="skin-model-state">Repérage facial : ' + esc(metrics.modelStatus) +
    (metrics.modelError ? ' · ' + esc(metrics.modelError) : '') + '</div>' +
    '<div class="skin-region-list">' + (rows || '<p class="skin-muted">Pas de cartographie régionale disponible.</p>') + '</div>';
}

function photoCard(state, key, label, description) {
  const photo = state.photos[key];
  const preview = photo?.url
    ? '<img src="' + esc(photo.url) + '" alt="Aperçu ' + esc(label) + '">'
    : '<div class="skin-empty-photo"><span>＋</span><small>Ajouter une photo</small></div>';
  const q = photo?.image ? qualityMetrics(photo.image) : null;
  return '<article class="skin-photo-card"><div class="skin-photo-top"><div><strong>' +
    esc(label) + '</strong><small>' + esc(description) + '</small></div><span class="skin-photo-status">' +
    (photo ? 'Capturée' : 'En attente') + '</span></div><label class="skin-photo-input">' +
    '<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" data-skin-file="' + key + '">' +
    preview + '</label>' + (q ? '<p class="skin-photo-quality">' + esc(qualityLabel(q)) + '</p>' : '') + '</article>';
}

function modalMarkup(state, sessionId) {
  if (!state.consentAt) {
    return '<section class="skin-consent-screen"><span class="skin-kicker">KŌMØ SKIN INTELLIGENCE</span>' +
      '<h2>Une analyse photographique, directement sur cet iPad.</h2>' +
      '<p>Les images restent dans la mémoire de cette page. Elles ne sont ni téléversées ni conservées dans Pulse. Seule la synthèse que vous validez sera ajoutée au compte rendu.</p>' +
      '<label class="skin-consent-check"><input id="skinLocalConsent" type="checkbox"><span>J’autorise la capture et l’analyse locale de ces photographies pour cette consultation. Je comprends que les images seront effacées à la fermeture ou à la validation du module.</span></label>' +
      '<div class="skin-consent-actions"><button class="skin-secondary" id="skinConsentCancel">Annuler</button><button class="skin-action" id="skinConsentStart" disabled>Autoriser et commencer</button></div></section>';
  }
  return '<section class="skin-modal-head"><div><span class="skin-kicker">KŌMØ SKIN INTELLIGENCE · PROTOTYPE V0.1</span>' +
    '<h2>Capture cutanée</h2><p>Trois vues standardisées · traitement local · aucune image transmise.</p></div>' +
    '<button class="skin-close" id="skinClose" aria-label="Fermer">×</button></section>' +
    '<div class="skin-photo-grid">' +
    photoCard(state, 'front', 'Face', 'Regard horizontal · expression neutre') +
    photoCard(state, 'left', 'Profil gauche', 'Tête en position neutre') +
    photoCard(state, 'right', 'Profil droit', 'Tête en position neutre') +
    '</div><div class="skin-actions"><button class="skin-action" id="skinAnalyse" ' +
    (state.photos.front && state.photos.left && state.photos.right ? '' : 'disabled') +
    '>Analyser les images</button><button class="skin-secondary" id="skinClear">Effacer les photos</button></div>' +
    '<div class="skin-results"><div class="skin-results-head"><strong>Résultats de l’analyse exploratoire</strong>' +
    '<span>Non calibré · non diagnostique</span></div>' +
    '<canvas id="skinMap" class="skin-map" aria-label="Cartographie faciale exploratoire"></canvas>' +
    '<div id="skinMetrics">' + metricsMarkup(state.metrics) + '</div></div>' +
    '<div class="skin-method-note"><strong>Limites méthodologiques</strong><p>Les valeurs L*, a*, dispersion chromatique et énergie haute fréquence sont des descripteurs d’image dépendants de l’éclairage, de la distance, de l’exposition et du traitement de l’appareil. Elles ne constituent ni un score dermatologique, ni une mesure d’hydratation, ni une quantification validée des rides ou des pores. La photographie RGB ne remplace pas l’imagerie VISIA.</p></div>' +
    '<div class="skin-modal-footer"><button class="skin-secondary" id="skinCloseBottom">Fermer sans ajouter</button>' +
    '<button class="skin-action" id="skinAttach" ' + (state.metrics ? '' : 'disabled') +
    '>Ajouter la synthèse au bilan Pulse</button></div>';
}

function renderModal(state, sessionId, callbacks) {
  const old = document.getElementById('komoSkinModal');
  if (old) old.remove();
  const modal = document.createElement('div');
  modal.id = 'komoSkinModal';
  modal.className = 'skin-modal';
  modal.innerHTML = '<div class="skin-modal-inner">' + modalMarkup(state, sessionId) + '</div>';
  document.body.append(modal);

  const close = () => modal.remove();
  modal.querySelector('#skinClose')?.addEventListener('click', close);
  modal.querySelector('#skinCloseBottom')?.addEventListener('click', close);
  modal.querySelector('#skinLocalConsent')?.addEventListener('change', event => {
    const button = modal.querySelector('#skinConsentStart');
    if (button) button.disabled = !event.target.checked;
  });
  modal.querySelector('#skinConsentCancel')?.addEventListener('click', close);
  modal.querySelector('#skinConsentStart')?.addEventListener('click', () => {
    state.consentAt = new Date().toISOString();
    callbacks.onConsent?.(state.consentAt);
    renderModal(state, sessionId, callbacks);
  });
  modal.querySelectorAll('[data-skin-file]').forEach(input => {
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024) {
        window.alert('Format accepté : JPEG, PNG ou WebP · 12 Mo maximum.');
        return;
      }
      const key = input.dataset.skinFile;
      revokePhoto(state.photos[key]);
      const url = URL.createObjectURL(file);
      try {
        const image = await decodeImage(url);
        state.photos[key] = { file, url, image };
        state.metrics = null;
        renderModal(state, sessionId, callbacks);
      } catch (error) {
        URL.revokeObjectURL(url);
        window.alert(error.message);
      }
    });
  });
  modal.querySelector('#skinAnalyse')?.addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    button.textContent = 'Analyse en cours…';
    try {
      await analyseState(state);
      renderModal(state, sessionId, callbacks);
      const image = state.photos.front.image;
      const map = modal.querySelector('#skinMap');
      if (map) drawMap(map, image, state.metrics.regions, state.metrics.face);
    } catch (error) {
      window.alert(error.message);
      button.disabled = false;
      button.textContent = 'Analyser les images';
    }
  });
  modal.querySelector('#skinClear')?.addEventListener('click', () => {
    Object.values(state.photos).forEach(revokePhoto);
    state.photos = {};
    state.metrics = null;
    renderModal(state, sessionId, callbacks);
  });
  modal.querySelector('#skinAttach')?.addEventListener('click', () => {
    if (!state.metrics) return;
    state.summary = compactSummary(state.metrics, state.consentAt);
    callbacks.onSummary?.(state.summary);
    close();
  });

  if (state.metrics && state.photos.front?.image) {
    const map = modal.querySelector('#skinMap');
    if (map) drawMap(map, state.photos.front.image, state.metrics.regions, state.metrics.face);
  }
}

function mountSkinIntelligence(container, options = {}) {
  if (!container) return;
  const sessionId = options.sessionId || 'unbound';
  const state = stateFor(sessionId);
  if (options.consentAt && !state.consentAt) state.consentAt = options.consentAt;
  const callbacks = {
    onConsent: options.onConsent,
    onSummary: options.onSummary
  };
  container.innerHTML = '<section class="skin-entry-card"><div><span class="skin-kicker">MODULE COMPLÉMENTAIRE</span>' +
    '<strong>KŌMØ Skin Intelligence</strong><p>Capture iPad · cartographie faciale · descripteurs d’image exploratoires.</p>' +
    (options.existingSummary ? '<small class="skin-saved">Synthèse déjà ajoutée au bilan</small>' : '') +
    '</div><button type="button" class="skin-open" id="skinOpen">Ouvrir l’analyse</button></section>';
  container.querySelector('#skinOpen')?.addEventListener('click', () => renderModal(state, sessionId, callbacks));
}

export { mountSkinIntelligence, clearSkinIntelligence };
