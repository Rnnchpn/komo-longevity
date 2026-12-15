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
  // Lien de confirmation de l'adresse : retour dans Mesure, connecté. Si cette adresse n'est pas dans la liste
  // autorisée de Supabase Auth, Supabase renvoie vers l'adresse du site (PULSE), qui connecte aussi la personne.
  redirect: 'https://pulse.komolongevity.com/mesure/',
  // Mot de passe oublié : l'écran de nouveau mot de passe est dans PULSE.
  recoverRedirect: 'https://pulse.komolongevity.com/',
  minPassword: 8,
};

// Locale du profil au format de PULSE (profiles.locale).
const PROFILE_LOCALE = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', it: 'it-IT', de: 'de-DE' };

// Données du compte, alignées sur l'inscription patient de PULSE (même déclencheur handle_new_komo_user,
// même profil, même rôle). « source » permet à KŌMØ Command de compter les comptes créés depuis Mesure.
export function signupData({ firstName = '', lastName = '', lang = 'fr' } = {}) {
  const first = String(firstName).trim();
  const last = String(lastName).trim();
  return {
    first_name: first,
    last_name: last,
    full_name: `${first} ${last}`.trim(),
    locale: PROFILE_LOCALE[lang] || 'fr-FR',
    komo_account_type: 'patient',
    komo_onboarding_target: 'home',
    source: 'komo-mesure',
  };
}

// Jetons renvoyés dans l'adresse par le lien de confirmation (#access_token=…) ou une erreur (#error=…).
export function parseAuthRedirect(hash = '') {
  const raw = String(hash).replace(/^#/, '');
  if (!/(^|&)(access_token|error|error_code)=/.test(raw)) return null;
  const p = new URLSearchParams(raw);
  if (p.get('error') || p.get('error_code')) return { error: p.get('error_code') || p.get('error'), description: p.get('error_description') || '' };
  const accessToken = p.get('access_token');
  const refreshToken = p.get('refresh_token');
  if (!accessToken || !refreshToken) return null;
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    token_type: p.get('token_type') || 'bearer',
    expires_in: Number(p.get('expires_in')) || 3600,
    expires_at: Number(p.get('expires_at')) || undefined,
    type: p.get('type') || '',
  };
}

const MESSAGES = {
  invalid_credentials: 'E-mail ou mot de passe incorrect.',
  email_not_confirmed: 'Confirmez d’abord votre adresse : ouvrez le lien reçu par e-mail.',
  user_already_exists: 'Un compte existe déjà avec cet e-mail. Connectez-vous.',
  email_exists: 'Un compte existe déjà avec cet e-mail. Connectez-vous.',
  email_address_invalid: 'Cette adresse e-mail n’est pas acceptée. Vérifiez-la.',
  email_address_not_authorized: 'Impossible d’envoyer un e-mail à cette adresse pour le moment.',
  validation_failed: 'Vérifiez votre e-mail et votre mot de passe.',
  otp_expired: 'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.',
  access_denied: 'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.',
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
      if (!r.ok || !r.body?.access_token) return { ok: false, error: errorMessage(r.body, r.status), code: r.body?.error_code || r.body?.code || null };
      const s = save(r.body);
      return { ok: true, user: { id: s.user.id, email: s.user.email || '' } };
    },

    async signUp(email, password, profile = {}) {
      const r = await call(`signup?redirect_to=${encodeURIComponent(config.redirect)}`, {
        body: { email, password, data: signupData(profile) },
      });
      if (!r.ok) return { ok: false, error: errorMessage(r.body, r.status), exists: ['user_already_exists', 'email_exists'].includes(r.body?.error_code || r.body?.code) };
      if (r.body?.access_token) {
        const s = save(r.body);
        return { ok: true, confirm: false, user: { id: s.user.id, email: s.user.email || '' } };
      }
      // Avec la confirmation par e-mail, Supabase répond sans erreur pour une adresse déjà inscrite
      // (pour ne pas révéler qui a un compte) : l'utilisateur renvoyé n'a alors aucune identité.
      const u = r.body?.user || r.body;
      if (Array.isArray(u?.identities) && u.identities.length === 0) return { ok: false, exists: true, error: MESSAGES.user_already_exists };
      return { ok: true, confirm: true };
    },

    // Renvoie l'e-mail de confirmation d'inscription.
    async resendConfirmation(email) {
      const r = await call(`resend?redirect_to=${encodeURIComponent(config.redirect)}`, { body: { type: 'signup', email } });
      return r.ok ? { ok: true } : { ok: false, error: errorMessage(r.body, r.status) };
    },

    async resetPassword(email) {
      const r = await call(`recover?redirect_to=${encodeURIComponent(config.recoverRedirect || config.redirect)}`, { body: { email } });
      return r.ok ? { ok: true } : { ok: false, error: errorMessage(r.body, r.status) };
    },

    // Retour du lien de confirmation dans Mesure : enregistre la session, au même format que PULSE.
    async completeRedirect(tokens) {
      if (!tokens?.access_token) return { ok: false, error: errorMessage(null, 0) };
      const r = await call('user', { method: 'GET', token: tokens.access_token });
      if (!r.ok || !r.body?.id) return { ok: false, error: errorMessage(r.body, r.status) };
      const { type, ...session } = tokens;
      const s = save({ ...session, user: r.body });
      return { ok: true, type, user: { id: s.user.id, email: s.user.email || '' } };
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
