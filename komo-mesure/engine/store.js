// Historique local. Les données restent sur l'appareil (localStorage) : aucun envoi serveur.
// Chaque enregistrement distingue données brutes, résultat calculé, conditions et version du protocole.

export const STORE_KEY = 'komo.mesure.v1';
export const CONSENT_VERSION = '1.0.0';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

export function createStore(storage = globalThis.localStorage ?? memoryStorage()) {
  const empty = () => ({ schema: 1, consent: null, records: [] });

  function read() {
    try {
      const parsed = JSON.parse(storage.getItem(STORE_KEY) || 'null');
      if (parsed && parsed.schema === 1 && Array.isArray(parsed.records)) return parsed;
    } catch { /* données illisibles : on repart de zéro sans écraser avant écriture */ }
    return empty();
  }

  function write(state) {
    storage.setItem(STORE_KEY, JSON.stringify(state));
  }

  return {
    consent() { return read().consent; },
    hasConsent() {
      const c = read().consent;
      return Boolean(c && c.version === CONSENT_VERSION);
    },
    giveConsent(now = new Date()) {
      const state = read();
      state.consent = { version: CONSENT_VERSION, at: now.toISOString() };
      write(state);
    },
    add(record) {
      if (!record || !record.moduleId || !record.protocolVersion) throw new Error('Enregistrement incomplet');
      const state = read();
      const saved = { id: record.id || `${record.moduleId}-${Date.now()}`, ...record };
      state.records.push(saved);
      write(state);
      return saved;
    },
    all() { return read().records.slice(); },
    forModule(moduleId) {
      return read().records.filter((r) => r.moduleId === moduleId).sort((a, b) => a.at.localeCompare(b.at));
    },
    remove(id) {
      const state = read();
      state.records = state.records.filter((r) => r.id !== id);
      write(state);
    },
    exportJSON() { return JSON.stringify(read(), null, 2); },
    clear() { storage.removeItem(STORE_KEY); },
  };
}

// Deux mesures ne se comparent que si le protocole (version majeure), la méthode et la classe d'appareil sont les mêmes.
export function comparable(a, b) {
  if (!a || !b || a.moduleId !== b.moduleId) return false;
  const major = (v) => String(v).split('.')[0];
  return major(a.protocolVersion) === major(b.protocolVersion)
    && (a.method || '') === (b.method || '')
    && (a.device?.kind || '') === (b.device?.kind || '');
}

// Mesure précédente valide et comparable à `current`.
export function previousComparable(records, current) {
  const candidates = records
    .filter((r) => r.id !== current.id && r.quality?.valid && r.at < current.at && comparable(r, current))
    .sort((a, b) => b.at.localeCompare(a.at));
  return candidates[0] || null;
}
