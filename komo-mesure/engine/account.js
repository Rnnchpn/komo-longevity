// Compte KŌMØ : le même compte que PULSE (Supabase Auth, serveurs à Paris).
// KŌMØ Mesure est servie sur le même domaine que PULSE (pulse.komolongevity.com/mesure/) : la session est partagée.
// Elle est lue et écrite sous la même clé et dans le même format que la bibliothèque Supabase de PULSE ;
// le renouvellement se fait sous le même verrou de navigateur, pour ne jamais renouveler deux fois le même jeton.
// Aucun résultat de santé n'est envoyé ici : seul le compte (e-mail, identifiant) est concerné.

export const AUTH = {
  url: 'https://uqlolefsiktbznnymriy.supabase.co',
  // Clé publique (publishable), déjà présente dans PULSE : elle n'ouvre aucun droit sans session ni règle d'accès.
  key: 'sb_publishable_3sUsinfJ_nMFI44OXozkKQ_jmGG8w7n',
  storageKey: 'sb-uqlolefsiktbznnymriy-auth-token',
  // Adresse autorisée par la configuration Supabase Auth pour les liens envoyés par e-mail.
  redirect: 'https://pulse.komolongevity.com/',
};

const MESSAGES = {
  invalid_credentials: 'E-mail ou mot de passe incorrect.',
  email_not_confirmed: 'Confirmez d’abord votre adresse : ouvrez le lien reçu par e-mail.',
  user_already_exists: 'Un compte existe déjà avec cet e-mail. Connectez-vous.',
  weak_password: 'Mot de passe trop faible : au moins 8 caractères, avec lettres et chiffres.',
  over_email_send_rate_limit: 'Trop d’e-mails envoyés. Réessayez dans quelques minutes.',
  over_request_rate_limit: 'Trop de tentatives. Réessayez dans quelques minutes.',
  signup_disabled: 'La création de compte n’est pas ouverte pour le moment.',
};

export function errorMessage(body, status) {
  const code = body?.error_code || body?.code || body?.error;
  if (code && MESSAGES[code]) return MESSAGES[code];
  if (status === 400 && /invalid/i.test(body?.error_description || body?.msg || '')) return MESSAGES.invalid_credentials;
  if (status === 429) return MESSAGES.over_request_rate_limit;
  if (!status) return 'Pas de connexion internet. Réessayez.';
  return 'Le service de connexion ne répond pas. Réessayez dans un instant.';
}

export function createAccount({
  storage = globalThis.localStorage,
  fetchImpl = (...a) => globalThis.fetch(...a),
  locks = globalThis.navigator?.locks,
  now = () => Date.now(),
  config = AUTH,
} = {}) {
  const headers = (token = null) => ({
    apikey: config.key,
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  function session() {
    try {
      const s = JSON.parse(storage.getItem(config.storageKey) || 'null');
      return s && s.access_token && s.refresh_token && s.user?.id ? s : null;
    } catch {
      return null;
    }
  }

  function save(s) {
    const expiresAt = s.expires_at || Math.round(now() / 1000) + (s.expires_in || 3600);
    const stored = { ...s, expires_at: expiresAt };
    storage.setItem(config.storageKey, JSON.stringify(stored));
    return stored;
  }

  async function call(path, { method = 'POST', body, token } = {}) {
    let res;
    try {
      res = await fetchImpl(`${config.url}/auth/v1/${path}`, { method, headers: headers(token), body: body ? JSON.stringify(body) : undefined });
    } catch {
      return { ok: false, status: 0, body: null };
    }
    let json = null;
    try { json = await res.json(); } catch { /* corps vide */ }
    return { ok: res.ok, status: res.status, body: json };
  }

  const withLock = (fn) => (locks?.request ? locks.request(`lock:${config.storageKey}`, fn) : fn());

  return {
    user() {
      const s = session();
      return s ? { id: s.user.id, email: s.user.email || '' } : null;
    },

    async signIn(email, password) {
      const r = await call('token?grant_type=password', { body: { email, password } });
      if (!r.ok || !r.body?.access_token) return { ok: false, error: errorMessage(r.body, r.status) };
      const s = save(r.body);
      return { ok: true, user: { id: s.user.id, email: s.user.email || '' } };
    },

    async signUp(email, password, { firstName = '' } = {}) {
      const r = await call(`signup?redirect_to=${encodeURIComponent(config.redirect)}`, {
        body: { email, password, data: { first_name: firstName, locale: 'fr', source: 'komo-mesure' } },
      });
      if (!r.ok) return { ok: false, error: errorMessage(r.body, r.status) };
      if (r.body?.access_token) {
        const s = save(r.body);
        return { ok: true, confirm: false, user: { id: s.user.id, email: s.user.email || '' } };
      }
      return { ok: true, confirm: true };
    },

    async resetPassword(email) {
      const r = await call(`recover?redirect_to=${encodeURIComponent(config.redirect)}`, { body: { email } });
      return r.ok ? { ok: true } : { ok: false, error: errorMessage(r.body, r.status) };
    },

    // Jeton valide pour un appel serveur, renouvelé si besoin sous le verrou partagé avec PULSE.
    async accessToken() {
      const fresh = (s) => s && s.expires_at * 1000 - now() > 60_000;
      const s0 = session();
      if (!s0) return null;
      if (fresh(s0)) return s0.access_token;
      return withLock(async () => {
        const s = session();
        if (!s) return null;
        if (fresh(s)) return s.access_token; // PULSE l'a renouvelé entre-temps
        const r = await call('token?grant_type=refresh_token', { body: { refresh_token: s.refresh_token } });
        if (!r.ok || !r.body?.access_token) {
          if (r.status >= 400 && r.status < 500) storage.removeItem(config.storageKey);
          return null;
        }
        return save(r.body).access_token;
      });
    },

    // Déconnexion de cet appareil seulement.
    async signOut() {
      const s = session();
      if (s) await call('logout?scope=local', { token: s.access_token });
      storage.removeItem(config.storageKey);
    },
  };
}
