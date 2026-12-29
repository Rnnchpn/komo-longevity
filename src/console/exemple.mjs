// Exemple de console, chiffres et personnes inventés. Tout se recale sur la date du jour, pour que l'écran ait toujours l'air vrai.
import { cle } from './vue.mjs';
const JOUR = 864e5;
export function exemple(le = new Date()) {
  const a = (j, h = 10, m = 0) => { const d = new Date(+le + j * JOUR); d.setUTCHours(h - 1, m, 0, 0); return d.toISOString(); };
  const midi = Date.parse(`${cle(le)}T12:00:00Z`), jour = (j) => cle(midi + j * JOUR); // midi : le changement d'heure ne décale jamais le jour
  const lundi = ((new Date(cle(le)).getUTCDay() + 6) % 7);
  const semaines = (l) => l.map((n, i) => ({ debut: jour(-lundi - 7 * (11 - i)), n }));
  // Les ventes d'exemple restent dans le mois en cours, même le premier du mois.
  const dansLeMois = (j) => { const q = Number(cle(le).slice(8)); return jour(-Math.min(j, q - 1)); };
  const liste = [
    { id: 6, jour: dansLeMois(1), programme: 'longevite', nombre: 1, montant_cents: 39000 },
    { id: 5, jour: dansLeMois(3), programme: 'golf', nombre: 1, montant_cents: 180000 },
    { id: 4, jour: dansLeMois(5), programme: 'longevite', nombre: 2, montant_cents: 78000 },
    { id: 3, jour: dansLeMois(8), programme: 'combat', nombre: 1, montant_cents: 39000 },
  ];
  return {
    le: le.toISOString(), prenom: 'Renan',
    demandes: { nouvelles: 2, liste: [
      { qui: 'Camille R.', sorte: 'rdv', programme: 'longevite', societe: false, lieu: 'Cannes', date: jour(9), le: a(-2, 18, 20) },
      { qui: 'Alex B.', sorte: 'day', programme: 'golf', societe: true, lieu: 'Mougins', date: jour(24), le: new Date(+le - 2 * 36e5).toISOString() },
    ] },
    rendez_vous: [
      { ou: 'pulse', quand: a(1, 9, 30), centre: 'KŌMØ Cannes', initiales: 'CR', statut: 'confirmed', mode: 'in_person', essai: false },
      { ou: 'pulse', quand: a(1, 11, 30), centre: 'KŌMØ Cannes', initiales: 'JM', statut: 'scheduled', mode: 'in_person', essai: false },
      { ou: 'pulse', quand: a(4, 14, 0), centre: 'KŌMØ Cannes', initiales: 'SL', statut: 'confirmed', mode: 'in_person', essai: false },
    ],
    pulse: { en_cours: 1, a_remettre: 1, remis_30j: 7, essais: 3, semaines: semaines([0, 0, 1, 0, 1, 2, 1, 2, 2, 3, 2, 2]) },
    one: { a_signer: 0, essais: 1, comptes: 41, comptes_7j: 5, actifs_7j: 18, club: 9, equipes: 2, signalements: 0, semaines: semaines([2, 3, 5, 4, 7, 9, 8, 11, 12, 15, 16, 18]) },
    programmes: [
      { id: 'longevite', demandes: 9, gagnees: 5, bilans: 8, ventes_cents: 312000 },
      { id: 'golf', demandes: 4, gagnees: 2, bilans: 5, ventes_cents: 360000 },
      { id: 'combat', demandes: 3, gagnees: 1, bilans: 3, ventes_cents: 117000 },
    ],
    ventes: { objectif: 6200, mois_cents: liste.reduce((s, x) => s + x.montant_cents, 0), mois_nombre: liste.reduce((s, x) => s + x.nombre, 0), liste },
    centres: [{ nom: 'KŌMØ Cannes', ville: 'Cannes', reel: true }],
  };
}
