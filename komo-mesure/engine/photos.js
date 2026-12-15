// Photos de suivi (vignettes JPEG) stockées dans IndexedDB, sur l'appareil uniquement.

const DB = 'komo-mesure';
const STORE = 'photos';

function open() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) { reject(new Error('IndexedDB indisponible')); return; }
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = () => reject(t.error);
  });
}

export const savePhoto = (id, dataUrl) => tx('readwrite', (s) => s.put(dataUrl, id)).catch(() => null);
export const loadPhoto = (id) => tx('readonly', (s) => s.get(id)).catch(() => null);
export const clearPhotos = () => tx('readwrite', (s) => s.clear()).catch(() => null);
export const deletePhoto = (id) => tx('readwrite', (s) => s.delete(id)).catch(() => null);
