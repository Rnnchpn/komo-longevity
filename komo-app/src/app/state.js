// État de l'application : profil, consentements, réglages, résultats en mémoire.
import { getKV, setKV, all, put, del, get } from '../core/store.js';

export const CONSENT_VERSION = '1.0';

export const state = {
  profile: {},           // { birthYear, sex: 'F'|'M'|'X', hand: 'R'|'L' }
  consent: null,         // { version, at, health: true, photos: bool }
  settings: { voice: true },
  calibration: null,
  results: [],           // tous les résultats, triés par date
  ready: false
};

export async function loadState() {
  const [profile, consent, settings, calibration, results] = await Promise.all([
    getKV('profile', {}), getKV('consent', null), getKV('settings', { voice: true }), getKV('calibration', null), all('results')
  ]);
  Object.assign(state, { profile, consent, settings, calibration, results: sortByDate(results), ready: true });
  return state;
}

const sortByDate = list => list.sort((a, b) => (a.startedAt ?? '').localeCompare(b.startedAt ?? ''));

export async function saveProfile(p) { state.profile = { ...state.profile, ...p }; await setKV('profile', state.profile); }
export async function saveSettings(s) { state.settings = { ...state.settings, ...s }; await setKV('settings', state.settings); }
export async function saveConsent(c) { state.consent = c; await setKV('consent', c); }
export async function refreshCalibration() { state.calibration = await getKV('calibration', null); return state.calibration; }

export async function addResult(r) {
  await put('results', r);
  state.results = sortByDate([...state.results.filter(x => x.id !== r.id), r]);
}
export async function removeResult(id) {
  const r = state.results.find(x => x.id === id);
  for (const m of r?.media ?? []) await del('media', m);
  await del('results', id);
  state.results = state.results.filter(x => x.id !== id);
}
export const resultById = id => state.results.find(r => r.id === id);
export const resultsOf = testId => state.results.filter(r => r.testId === testId);
export const lastOf = testId => { const l = resultsOf(testId); return l[l.length - 1] ?? null; };

/** Résultat précédent comparable : même test, même version de protocole, antérieur à r. */
export function previousComparable(r) {
  const l = resultsOf(r.testId).filter(x => x.protocolVersion === r.protocolVersion && x.startedAt < r.startedAt);
  return l[l.length - 1] ?? null;
}

export async function mediaBlob(id) { const m = await get('media', id); return m?.blob ?? null; }
