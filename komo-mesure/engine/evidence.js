// Niveaux de preuve KŌMØ (master prompt, section 5). Affichés sur chaque résultat.

export const EVIDENCE = {
  A: { label: 'A', title: 'Mesure validée', text: 'Mesure suffisamment validée pour l’usage envisagé.' },
  B: { label: 'B', title: 'Mesure prometteuse', text: 'Le test est reconnu, mais sa réalisation au téléphone par KŌMØ n’a pas encore été validée contre une méthode de référence.' },
  C: { label: 'C', title: 'Mesure indirecte ou déclarative', text: 'Réponse à un questionnaire ou estimation indirecte, pas une mesure instrumentale.' },
  D: { label: 'D', title: 'Non retenue', text: 'Mesure insuffisamment fiable : KŌMØ ne l’intègre pas.' },
  E: { label: 'E', title: 'Équipement requis', text: 'Impossible sans équipement externe.' },
};

export function evidenceOf(grade) {
  const e = EVIDENCE[grade];
  if (!e) throw new Error(`Niveau de preuve inconnu : ${grade}`);
  return e;
}
