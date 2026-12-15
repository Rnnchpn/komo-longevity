// Statistiques d'usage anonymes de KŌMØ Mesure, pour la supervision dans KŌMØ Command.
// Ce qui part : quel test est ouvert, commencé, terminé (retenu ou non) ou interrompu, sur quel type d'appareil.
// Ce qui ne part jamais : un résultat, une valeur, une photo, un signal de capteur, l'e-mail ou l'identifiant du compte.
// Cadre suivi : mesure d'audience exemptée de consentement selon la CNIL (statistiques anonymes pour KŌMØ seul,
// aucun croisement avec le compte, identifiant de l'appareil renouvelé au bout de 13 mois sans prolongation),
// avec en plus une information claire et un refus possible à tout moment.

import { AUTH } from './account.js';

export const USAGE = {
  table: 'komo_product_analytics',
  surface: 'mesure',
  host: 'pulse.komolongevity.com',
  installKey: 'komo.mesure.install',
  queueKey: 'komo.mesure.usage-queue',
  offKey: 'komo.mesure.usage-off',
  lifetimeDays: 395,
  maxQueue: 100,
};

export const USAGE_EVENTS = ['mesure_opened', 'test_viewed', 'test_started', 'test_completed', 'test_aborted', 'account_signed_in', 'account_signed_up'];

// Seules ces clés peuvent figurer dans les métadonnées : aucune ne peut porter un résultat.
const ALLOWED_META = new Set(['module', 'protocol', 'method', 'device', 'valid', 'kind', 'standalone', 'signed_in']);

export function cleanMeta(meta = {}) {
  const out = {};
  for (const [k, v] of Object.entries(meta)) {
    if (!ALLOWED_META.has(k)) continue;
    if (typeof v === 'boolean' || (typeof v === 'string' && v.length <= 64)) out[k] = v;
  }
  return out;
}

const uuid = () => globalThis.crypto?.randomUUID?.()
  || 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });

export function createUsage({
  storage = globalThis.localStorage,
  fetchImpl = globalThis.fetch?.bind(globalThis),
  now = () => Date.now(),
  enabled = () => globalThis.location?.hostname === USAGE.host,
  allowed = () => true,
  config = AUTH,
} = {}) {
  const read = (k, fallback) => {
    try { return JSON.parse(storage.getItem(k) || 'null') ?? fallback; } catch { return fallback; }
  };
  const write = (k, v) => { try { storage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein : on n'insiste pas */ } };

  // Identifiant aléatoire de l'installation, sans lien avec le compte, renouvelé après 13 mois (jamais prolongé).
  function installId() {
    const cur = read(USAGE.installKey, null);
    if (cur?.id && now() - Date.parse(cur.createdAt) < USAGE.lifetimeDays * 864e5) return cur.id;
    const fresh = { id: uuid(), createdAt: new Date(now()).toISOString() };
    write(USAGE.installKey, fresh);
    return fresh.id;
  }

  const isOff = () => storage.getItem(USAGE.offKey) === '1';
  let flushing = null;
  let timer = null;

  async function flush({ keepalive = false } = {}) {
    if (flushing) return flushing;
    const queue = read(USAGE.queueKey, []);
    if (!queue.length || !fetchImpl) return 0;
    const batch = queue.slice(0, 50);
    flushing = (async () => {
      try {
        const res = await fetchImpl(`${config.url}/rest/v1/${USAGE.table}`, {
          method: 'POST',
          keepalive,
          headers: { apikey: config.key, Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify(batch),
        });
        // Envoyé, ou refusé pour de bon (4xx hors 429) : on retire le lot pour ne pas boucler.
        if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) {
          write(USAGE.queueKey, read(USAGE.queueKey, []).slice(batch.length));
          return res.ok ? batch.length : 0;
        }
      } catch { /* hors ligne : on réessaiera */ }
      return 0;
    })();
    try { return await flushing; } finally { flushing = null; }
  }

  return {
    active() { return Boolean(enabled() && allowed() && !isOff()); },
    optedOut: isOff,
    setOptOut(off) {
      if (off) { storage.setItem(USAGE.offKey, '1'); storage.removeItem(USAGE.queueKey); } else storage.removeItem(USAGE.offKey);
    },
    track(event, { module = null, ...meta } = {}) {
      if (!USAGE_EVENTS.includes(event) || !this.active()) return false;
      const row = {
        anonymous_id: installId(),
        event_name: event,
        surface: USAGE.surface,
        entity_type: module ? 'test' : null,
        entity_id: module,
        metadata: cleanMeta({ module, ...meta }),
      };
      write(USAGE.queueKey, [...read(USAGE.queueKey, []), row].slice(-USAGE.maxQueue));
      clearTimeout(timer);
      timer = setTimeout(() => { flush(); }, 1500);
      timer?.unref?.();
      return true;
    },
    flush,
    pending: () => read(USAGE.queueKey, []).length,
  };
}
