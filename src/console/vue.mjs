// La console de Renan : ce qu'elle dit, à partir de ce que la base rend. Aucun accès réseau ici, tout est testé.
export const PULSE = 'https://pulse.komolongevity.com/', ONE = 'https://one.komolongevity.com/';
export const NOMS = { longevite: 'Longévité', golf: 'Golf', combat: 'Combat', one: 'KŌMØ ØNE', autre: 'Autre' };
const ICI = 'Europe/Paris', JOUR = 864e5;

const dizaine = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
export const enLettres = (n) => dizaine[n] ?? String(n);
export const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const euros = (cents) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
export const accord = (n, un, plusieurs = `${un}s`) => `${n} ${n > 1 ? plusieurs : un}`;

const dire = (d, o) => new Intl.DateTimeFormat('fr-FR', { timeZone: ICI, ...o }).format(d);
const premier = (t) => t.replace(/(^|\s)1 (?=\p{L})/u, '$11er ');
export const jourEcrit = (d) => premier(dire(new Date(d), { day: 'numeric', month: 'long' }));
export const jourCourt = (d) => premier(dire(new Date(d), { day: 'numeric', month: 'short' }));
export const heure = (d) => dire(new Date(d), { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ').replace(/^0/, '').replace(/ 00$/, '');
export const cle = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: ICI }).format(new Date(d));
/** Nombre de jours de calendrier à Paris entre deux instants : hier vaut 1, même à une heure d'écart. */
export const ecart = (avant, apres) => Math.round((Date.parse(cle(apres)) - Date.parse(cle(avant))) / JOUR);
export const ilYA = (d, le) => { const n = ecart(d, le); return n <= 0 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`; };
export const quand = (d, le) => { const n = ecart(le, d); return n <= 0 ? 'Aujourd’hui' : n === 1 ? 'Demain' : majuscule(premier(dire(new Date(d), { weekday: 'long', day: 'numeric', month: 'long' }))); };

const VEUT = { rdv: 'souhaite un rendez-vous', day: 'souhaite une journée en club', solo: 'souhaite un bilan performance', fight: 'prépare un combat', pro: 'écrit pour sa structure' };

/** Ce qui attend, le plus ancien d'abord. Une demande sans réponse passe devant tout. */
export function aFaire(v) {
  const l = [], d = v.demandes, montrees = d.liste.slice(0, 3), reste = d.nouvelles - montrees.length;
  for (const x of montrees) {
    const lieu = [x.lieu, x.date ? `pour le ${jourEcrit(x.date)}` : ''].filter(Boolean).join(', ');
    const age = ecart(x.le, v.le);
    l.push({ sorte: 'demande', titre: `${x.qui} ${VEUT[x.sorte] ?? 'a écrit'}`, detail: [lieu, `reçu ${ilYA(x.le, v.le)}`].filter(Boolean).join(' · '), tard: age > 1, action: 'Répondre', lien: `${ONE}#demandes` });
  }
  if (reste > 0) l.push({ sorte: 'demande', titre: `${majuscule(enLettres(reste))} autre${reste > 1 ? 's' : ''} demande${reste > 1 ? 's' : ''} sans réponse`, detail: 'Dans KŌMØ ØNE', tard: false, action: 'Voir', lien: `${ONE}#demandes`, n: reste });
  if (v.pulse.a_remettre) l.push({ sorte: 'pulse', titre: `${accord(v.pulse.a_remettre, 'bilan')} à relire et à remettre`, detail: 'Dans PULSE. Le client ne voit rien avant', tard: false, action: 'Ouvrir PULSE', lien: PULSE, n: v.pulse.a_remettre });
  if (v.one.a_signer) l.push({ sorte: 'one', titre: `${accord(v.one.a_signer, 'consultation')} à signer`, detail: 'Dans KŌMØ ØNE. Le client ne voit rien avant', tard: false, action: 'Signer', lien: `${ONE}#consultations`, n: v.one.a_signer });
  if (v.one.signalements) l.push({ sorte: 'one', titre: `${accord(v.one.signalements, 'message signalé', 'messages signalés')} dans le Club`, detail: 'Dans KŌMØ ØNE', tard: false, action: 'Regarder', lien: `${ONE}#reglages`, n: v.one.signalements });
  return l;
}
export const combien = (l) => l.reduce((n, x) => n + (x.n ?? 1), 0);
export function phrase(l) {
  const n = combien(l); if (!n) return 'Rien ne vous attend.';
  return `${majuscule(enLettres(n))} chose${n > 1 ? 's' : ''} vous attend${n > 1 ? 'ent' : ''}.`;
}
/** Le soleil se pose sur la valeur : 0 au bord gauche, 1 à l'objectif. Au-delà, il reste à l'objectif. */
export const place = (cents, objectif) => (objectif > 0 ? Math.min(1, Math.max(0, cents / 100 / objectif)) : null);

/** Une vente saisie à la main : on refuse avant d'envoyer, avec une phrase utile. */
export function lireVente({ jour, programme, nombre, montant }, le = new Date()) {
  const n = Number(String(nombre).trim()), m = Number(String(montant).replace(/[\s€]/g, '').replace(',', '.'));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour ?? '')) return { erreur: 'Choisissez une date.' };
  if (jour < '2026-01-01' || ecart(jour, le) < 0) return { erreur: 'La date doit être passée ou aujourd’hui.' };
  if (!(programme in NOMS)) return { erreur: 'Choisissez un programme.' };
  if (!Number.isInteger(n) || n < 1 || n > 200) return { erreur: 'Le nombre va de 1 à 200.' };
  if (String(montant).trim() === '' || !Number.isFinite(m) || m < 0 || m > 1e6) return { erreur: 'Écrivez le montant total en euros, par exemple 390.' };
  return { p_jour: jour, p_programme: programme, p_nombre: n, p_montant_cents: Math.round(m * 100) };
}
