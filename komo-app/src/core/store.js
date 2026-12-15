// Stockage local (IndexedDB) : rien ne quitte l'appareil. Repli en mémoire si IndexedDB est indisponible.
const DB = 'komo', VERSION = 1;
const STORES = { results: 'id', sessions: 'id', media: 'id', kv: 'key' };

let dbp = null;
const memory = Object.fromEntries(Object.keys(STORES).map(k => [k, new Map()]));

function open() {
  if (dbp) return dbp;
  dbp = new Promise(resolve => {
    if (!('indexedDB' in globalThis)) return resolve(null);
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const [name, key] of Object.entries(STORES)) {
        if (db.objectStoreNames.contains(name)) continue;
        const s = db.createObjectStore(name, { keyPath: key });
        if (name === 'results') { s.createIndex('testId', 'testId'); s.createIndex('sessionId', 'sessionId'); }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });
  return dbp;
}

async function tx(store, mode, fn) {
  const db = await open();
  if (!db) return fn(null, memory[store]);
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode), s = t.objectStore(store);
    let out;
    Promise.resolve(fn(s)).then(v => { out = v; });
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
  });
}

const req2p = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

export const put = (store, value) => tx(store, 'readwrite', (s, m) => (s ? req2p(s.put(value)) : m.set(value[STORES[store]], value)));
export const get = (store, key) => tx(store, 'readonly', (s, m) => (s ? req2p(s.get(key)) : m.get(key)));
export const del = (store, key) => tx(store, 'readwrite', (s, m) => (s ? req2p(s.delete(key)) : m.delete(key)));
export const all = store => tx(store, 'readonly', (s, m) => (s ? req2p(s.getAll()) : [...m.values()]));
export const clear = store => tx(store, 'readwrite', (s, m) => (s ? req2p(s.clear()) : m.clear()));

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);

/* Réglages et profil (clé/valeur). */
export async function getKV(key, fallback = null) { const r = await get('kv', key); return r ? r.value : fallback; }
export const setKV = (key, value) => put('kv', { key, value });

/* Résultats. */
export async function resultsFor(testId) {
  const list = await all('results');
  return list.filter(r => r.testId === testId).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}

export async function saveMedia(blob, meta = {}) {
  const id = uid();
  await put('media', { id, blob, type: blob.type, createdAt: new Date().toISOString(), ...meta });
  return id;
}

/** Export complet (JSON) : résultats, sessions, profil, consentements. Les photos sont exportées à part. */
export async function exportAll() {
  const [results, sessions, kv] = await Promise.all([all('results'), all('sessions'), all('kv')]);
  return {
    format: 'komo-export', formatVersion: 1, exportedAt: new Date().toISOString(),
    profile: Object.fromEntries(kv.map(k => [k.key, k.value])), sessions, results
  };
}

export async function wipe() {
  await Promise.all(Object.keys(STORES).map(clear));
}

/** Demande au navigateur de ne pas effacer les données (Safari peut purger le stockage d'un site peu visité). */
export async function persist() {
  try { return navigator.storage?.persist ? await navigator.storage.persist() : false; } catch { return false; }
}
