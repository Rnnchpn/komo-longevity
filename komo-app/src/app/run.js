// Exécution d'un test : écran plein, contexte (voix, consentement, calibrage, historique), enregistrement du résultat.
import { h, mount } from '../ui/dom.js';
import { uid } from '../core/store.js';
import { deviceInfo, requestMotion, keepAwake } from '../core/sensors.js';
import * as voice from '../core/voice.js';
import { domainById } from '../core/catalog.js';
import { state, addResult, resultsOf, lastOf, refreshCalibration } from './state.js';
import { metricValue, flagText } from '../ui/format.js';
import * as motion from '../runners/motion.js';
import * as ppg from '../runners/ppg.js';
import * as pose from '../runners/pose.js';
import * as face from '../runners/face.js';
import * as mic from '../runners/mic.js';
import * as questionnaire from '../runners/questionnaire.js';
import * as entry from '../runners/entry.js';

class MeasureError extends Error {}

const RUNNERS = { motion: motion.run, ppg: ppg.run, pose: pose.run, face: face.run, mic: mic.run, questionnaire: questionnaire.run, entry: entry.run };

/** À appeler dans le gestionnaire du clic « Commencer » : iOS exige un geste pour le capteur de mouvement et le son. */
export function unlockForTests(defs) {
  voice.unlockAudio();
  if (defs.some(d => d.needs?.includes('motion') || d.type === 'motion' || d.pose?.vertical)) requestMotion();
}

function overlay(title) {
  const stage = h('div.stage');
  // ov.ac est remplacé entre deux tests d'un parcours : le bouton lit toujours le contrôleur courant.
  const ov = { stage, ac: new AbortController() };
  ov.el = h('div.runner', h('div.stop', h('span.title', title), h('button', { type: 'button', onclick: () => ov.ac.abort() }, 'Arrêter')), stage);
  ov.close = () => { ov.el.remove(); document.body.classList.remove('running'); };
  document.body.append(ov.el);
  document.body.classList.add('running');
  return ov;
}

/** Vérifie les prérequis ; renvoie un message bloquant ou null. */
export function blocker(def) {
  if (def.needs?.includes('calibration') && !state.calibration) return 'calibration';
  if (def.requires && !lastOf(def.requires)) return 'requires';
  if (['motion', 'ppg', 'pose', 'face', 'mic'].includes(def.type) || def.needs?.some(n => ['camera', 'mic', 'speech'].includes(n))) {
    if (!window.isSecureContext) return 'https';
  }
  return null;
}

/**
 * Lance un test et enregistre le résultat. Renvoie { result } ou { aborted: true } ou { error }.
 * opts : { sessionId, planId, overlay } (un overlay existant permet d'enchaîner les tests d'un parcours).
 */
export async function runTest(def, opts = {}) {
  const ov = opts.overlay ?? overlay(domainById(def.domain)?.short ?? '');
  const startedAt = new Date().toISOString();
  voice.setVoice(state.settings.voice !== false);
  if (def.needs?.includes('calibration')) await refreshCalibration();
  const history = resultsOf(def.id);
  const ctx = {
    el: ov.stage, signal: ov.ac.signal, voice, consent: state.consent ?? {}, profile: state.profile, calibration: state.calibration,
    history, lastOf, settings: state.settings
  };
  ctx.prefill = def.prefill?.(ctx) ?? null;
  try {
    const fn = def.type === 'custom' ? def.run : RUNNERS[def.type];
    if (!fn) throw new Error(`Exécuteur inconnu : ${def.type}`);
    const out = await fn(def, ctx);
    // Aucune valeur exploitable : on n'enregistre rien plutôt qu'un résultat vide (le test peut être refait).
    if (!['questionnaire', 'entry'].includes(def.type) && def.metrics.every(m => metricValue(m, out.values) === null)) {
      const why = (out.flags ?? []).map(flagText).join(' ');
      throw new MeasureError(`Aucune mesure exploitable${why ? ` : ${why}` : '.'} Rien n’a été enregistré.`);
    }
    const result = {
      id: uid(), testId: def.id, domain: def.domain, sessionId: opts.sessionId ?? null, planId: opts.planId ?? null,
      startedAt, endedAt: new Date().toISOString(), protocolVersion: def.protocolVersion, algo: def.algo ?? null, level: def.level, kind: def.kind,
      values: out.values ?? {}, answers: out.answers ?? null, conditions: out.conditions ?? {}, flags: out.flags ?? [], quality: out.quality ?? null,
      raw: out.raw ?? null, media: out.media ?? [], device: deviceInfo()
    };
    if (def.id === 'v.calib') await refreshCalibration();
    await addResult(result);
    return { result };
  } catch (e) {
    if (e?.name === 'AbortError' || ov.ac.signal.aborted) return { aborted: true };
    if (!(e instanceof MeasureError)) console.warn(e);
    return { error: e?.message || String(e) };
  } finally {
    await keepAwake(false);
    speechSynthesis?.cancel?.();
    if (!opts.overlay) ov.close();
  }
}

export { overlay };

/** Écran d'erreur dans un overlay : renvoie 'retry' | 'skip' | 'quit'. onRetry est appelé dans le geste (autorisations iOS). */
export function errorScreen(ov, message, { canSkip = false, onRetry } = {}) {
  if (ov.ac.signal.aborted) ov.ac = new AbortController();
  return new Promise(resolve => {
    ov.ac.signal.addEventListener('abort', () => resolve('quit'), { once: true });
    mount(ov.stage, h('div.run',
      h('h2', 'Le test n’a pas pu aller au bout'),
      h('p.notice.warn', message),
      h('p.hint', permissionHelp(message)),
      h('div.actions',
        h('button.btn.primary', { type: 'button', onclick: () => { onRetry?.(); resolve('retry'); } }, 'Réessayer'),
        canSkip ? h('button.btn.ghost', { type: 'button', onclick: () => resolve('skip') }, 'Passer ce test') : null,
        h('button.btn.ghost', { type: 'button', onclick: () => resolve('quit') }, canSkip ? 'Arrêter le parcours' : 'Retour'))
    ));
  });
}

function permissionHelp(msg) {
  if (/NotAllowed|Permission|refus/i.test(msg)) return 'Autorisation refusée. Sur iPhone et iPad : Réglages › Safari › Caméra, Micro, Mouvement et orientation : choisissez « Autoriser » ou « Demander », puis rechargez la page.';
  if (/NotFound|Requested device/i.test(msg)) return 'Capteur introuvable sur cet appareil.';
  return 'Vérifiez les autorisations et les consignes, puis réessayez.';
}
