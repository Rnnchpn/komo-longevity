// KŌMØ Motion — protocole de consultation standardisé.
// SOURCE UNIQUE de vérité pour : la console opérateur, le serveur (motion-live-test),
// le rapport, le PDF, la trajectoire et le protocole écrit.
// Le serveur reçoit une copie générée : `node scripts/motion-protocol-sync.mjs`
// (le build échoue si la copie serveur diverge de ce fichier).
// Aucune interprétation diagnostique, aucun score composite, aucun « âge du mouvement ».
// v4.0.0 (10/12/2026) : consultation Longévité clé en main. Un parcours standard (bilan sanguin, constantes,
// composition corporelle, peau VISIA, posture et équilibre HumanTrak, préhension DynaMo, lever de chaise, marche)
// et une option sportive (DynaMo complet, plateformes de force, sauts). Les parcours « Complet » et « Longévité
// locomotrice » sont retirés : ils restent décrits ici pour relire les dossiers déjà réalisés.

export const PROTOCOL={
 id:'KOMO_MOTION',
 version:'4.0.0',
 code:'KOMO_MOTION_V4',
 mode:'TRACKS',
 label:'KŌMØ Longévité · consultation clé en main',
 effective_date:'2026-12-10',
 device_set:[
  {id:'bp_monitor',label:'Tensiomètre validé et oxymètre',count:1},
  {id:'body_scale',label:'Balance à impédance (composition corporelle)',count:1},
  {id:'visia',label:'Canfield VISIA (analyse de la peau)',count:1},
  {id:'humantrak',label:'VALD HumanTrak (caméra 3D)',count:1},
  {id:'dynamo_plus',label:'VALD DynaMo Plus · poignée de préhension',count:1},
  {id:'stopwatch',label:'Chronomètre PULSE',count:1},
  {id:'tape',label:'Toise, mètre ruban, chaise de 43 cm, couloir de 4 m',count:1},
  {id:'forcedecks_mini',label:'VALD ForceDecks Mini (option Performance)',count:2},
  {id:'box',label:'Box de 30 cm (option Performance)',count:1}
 ]
};
// Parcours (v4.0.0, 10/12/2026) : chaque étape déclare les parcours qui la contiennent ; tracks:[] = étape retirée,
// gardée pour relire les anciens dossiers. Les étapes hors du parcours choisi sont enregistrées « non réalisées ·
// hors du parcours choisi » dès la préparation (serveur). Un parcours retired:true n'est plus proposé ; il reste
// décrit pour afficher les dossiers déjà réalisés avec lui.
export const TRACKS={
 longevity:{id:'longevity',label:'Longévité',duration:'≈ 90 min',
  lead:'La consultation clé en main : bilan sanguin, constantes, composition corporelle, peau, posture, équilibre, force et marche.'},
 performance:{id:'performance',label:'Performance (ancien parcours)',duration:'≈ 60 min',retired:true,
  lead:'Option sportive sur plateformes de force, retirée le 11/12/2026 : la consultation se fait sans plateformes.'},
 complete:{id:'complete',label:'Complet (ancien parcours)',duration:'≈ 80 min',retired:true,
  lead:'Parcours du protocole 3.0, retiré le 10/12/2026.'},
 locomotor_longevity:{id:'locomotor_longevity',label:'Longévité locomotrice (ancien parcours)',duration:'≈ 75–90 min',retired:true,
  lead:'Parcours du protocole 3.0, retiré le 10/12/2026.'}
};
export const TRACK_IDS=Object.keys(TRACKS);
// Parcours proposés pour une nouvelle consultation.
export const ACTIVE_TRACK_IDS=TRACK_IDS.filter(id=>!TRACKS[id].retired);
export const DEFAULT_TRACK='longevity';
// Identifiant historique conservé dans les résultats et le PDF.
export const MOTION_PROTOCOL_VERSION=PROTOCOL.code;

export const SIDE_OPTIONS=[['left','Gauche'],['right','Droite'],['balanced','Équilibré']];
// Motif obligatoire d'un test non réalisé (audit §5.2 : distinguer les causes).
export const SKIP_REASONS=[
 ['safety','Sécurité · contre-indication'],
 ['pain','Douleur'],
 ['refusal','Refus du patient'],
 ['device_unavailable','Appareil indisponible'],
 ['technical_error','Erreur technique'],
 ['other','Autre motif'],
 ['not_in_track','Hors du parcours choisi']
];
export const POSTURE_OPTIONS=[
 ['neutral','Alignement apparent neutre'],
 ['apparent_offset','Décalage sagittal apparent'],
 ['not_interpretable','Image non interprétable']
];
const FOOTWEAR=[['barefoot','Pieds nus'],['socks','Chaussettes'],['shoes','Chaussures']];
const WALKING_AID=[['none','Aucune'],['cane','Canne'],['walker','Déambulateur'],['other','Autre']];
const PHOTO_STATUS=[['captured','Photo réalisée'],['not_captured','Non réalisée'],['not_interpretable','Non interprétable']];

// Stations de la consultation (v4.0.0, 10/12/2026), dans l'ordre : L biologie, V constantes et composition, S peau,
// H posture, équilibre et mobilité (HumanTrak), A force assise (DynaMo), B plateformes (option Performance), C lever de
// chaise et marche. Ancien commentaire v3.0.0 : A force assise (DynaMo), H mobilité (HumanTrak), B plateformes
// (ForceDecks), C marche et lever de chaise. Ordre : du moins fatigant au plus fatigant, le lever 30 s en dernier.
// camera : réservé à l'ancienne caméra iPhone (null partout depuis v2.4).
export const STATIONS={
 L:{label:'Biologie',camera:null,
  place:'Compte rendu du laboratoire (prise de sang à jeun, prescrite par le médecin partenaire avant la consultation). Saisir les valeurs disponibles ; les autres restent vides.'},
 V:{label:'Constantes et composition',camera:null,
  place:'Patient assis au calme 5 minutes avant la tension. Tensiomètre validé au bras, oxymètre au doigt. Balance à impédance pieds nus, toise et mètre ruban à portée.'},
 S:{label:'Peau · VISIA',camera:null,
  place:'Visage démaquillé et sec, cheveux attachés, avant tout effort. Cabine VISIA allumée, profil au code PULSE.'},
 H:{label:'Posture, équilibre et mobilité · HumanTrak',camera:null,
  place:'HumanTrak allumé, profil au code PULSE. Zone de capture dégagée d’environ 3 × 3 m, lumière sans contre-jour, tenue près du corps, pieds nus ou en chaussettes. Tabouret pour les rotations de hanche.'},
 A:{label:'Force · DynaMo assis',camera:null,
  place:'Patient assis au bord de la table d’examen, du début à la fin de la station : préhension, extension puis flexion de genou, abduction de hanche (et, en parcours complet, flexion de hanche et du coude). App DynaMo ouverte, profil au code PULSE.'},
 B:{label:'Plateformes · ForceDecks',camera:null,
  place:'Chaise contre le mur, plateformes juste devant, un appui (mur ou dossier) à portée de main. Pesée, taille, équilibre debout, Sit to Stand, appui sur un pied, puis sauts. Box de 30 cm pour le drop jump. App ForceDecks ouverte, profil au code PULSE.'},
 C:{label:'Lever de chaise et marche',camera:null,
  place:'Chaise de 43 cm sans accoudoirs, calée contre le mur, dans la zone HumanTrak, pour les levers de chaise (5 levers, puis 30 s en dernier). Couloir de 4 m balisé pour la marche chronométrée et le Timed Up and Go ; couloir parallèle à la caméra HumanTrak pour la marche 3D.'},
 P:{label:'Photographie posturale',camera:null,place:'Trois vues standardisées : antérieure, profil et postérieure. Appareil à hauteur du bassin, distance fixe, fond uni, corps entier visible.'}
};
export const CAMERA_USED=Object.values(STATIONS).some(s=>s.camera);
export const CAMERA_LABELS={profile:'iPhone de profil',front:'iPhone de face',three_quarter:'iPhone de trois-quarts'};
export const BLOCKS=Object.fromEntries(Object.entries(STATIONS).map(([k,v])=>[k,v.label]));

// Étapes v3.0.0 (02/12/2026), dans l'ordre de la consultation : DynaMo assis, HumanTrak, ForceDecks, marche et lever de chaise.
// Ancien commentaire v2.4 : (sans caméra) : regroupées par station, la force maximale assise d'abord
// (patient reposé), le statique avant l'effort, et le lever de chaise 30 s, le plus fatigant, en dernier.
// kind : fields (saisie d'appareil) · count (chrono + compteur « +1 » de l'opérateur). Anciens : two_step · balance · observation.
// fields[].decimals = précision acceptée par le serveur ; fields[].vald = libellé affiché par l'app VALD.
// choices = listes fermées ; vald (étape) = test à lancer et réglages dans l'app VALD.
const V3_STEPS=[
 // v3.0.0 (02/12/2026) : retour de la préhension avec la poignée DynaMo (protocole VALD « Hand Strength »).
 // Repères publiés : force basse EWGSOP2 (27 kg homme, 16 kg femme), centiles par âge (Dodds 2014).
 {id:'dynamo_grip',block:'A',tracks:['longevity','performance'],kind:'fields',title:'Préhension · DynaMo',short:'Préhension',anim:'grip',
  device:'DynaMo Plus · poignée de préhension',trials:'1 essai à 50 % + 3 maximaux par côté, en alternant',duration:0,dynamo:true,
  setup:'Assis au bord de la table, dos droit, pieds à plat au sol. Bras le long du corps, épaule relâchée, coude fléchi à 90°, avant-bras et poignet en position neutre (pouce vers le haut). DynaMo Plus équipé de la poignée de préhension dans la main testée ; ta main soutient l’appareil sans le serrer.',
  script:'« 3, 2, 1 — serrez, serrez, serrez… et relâchez. »',
  instruction:'Un essai à 50 % pour apprendre le geste, puis 3 essais maximaux de 3 à 5 s par côté en alternant droite et gauche, 30 s de repos. Le coude reste à 90° contre le corps et le poignet ne plie pas. Saisir le meilleur essai de chaque côté. Arrêt immédiat si douleur de la main ou du poignet.',
  vald:{app:'DynaMo',test:'Grip (préhension) · poignée',settings:'Assis, coude à 90° · 3 essais par côté',
   tip:'Si l’écran DynaMo affiche des kg, utilise la bascule N / kg : PULSE enregistre toujours en newtons.'},
  pair:['grip_left_n','grip_right_n'],
  fields:[
   {key:'grip_left_n',label:'Gauche · meilleur essai',unit:'N',min:0,max:1300,decimals:1,vald:'Max Force · gauche'},
   {key:'grip_right_n',label:'Droite · meilleur essai',unit:'N',min:0,max:1300,decimals:1,vald:'Max Force · droite'}
  ]},
 {id:'dynamo_knee_ext',block:'A',tracks:['performance'],kind:'fields',title:'Extension de genou · DynaMo',short:'Extension genou',anim:'knee_ext',
  device:'DynaMo Plus · pad',trials:'1 essai à 50 % + 3 maximaux par côté',duration:0,dynamo:true,
  setup:'Assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, bras croisés. Pad sur la face antérieure du tibia.',
  script:'« 3, 2, 1 — poussez, poussez, poussez… et relâchez. »',
  instruction:'Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Arrêt immédiat si douleur. Même distance pad–malléole à chaque séance.',
  vald:{app:'DynaMo',test:'Knee Extension (extension de genou)',settings:'Assis 90° · 3 essais par côté'},
  pair:['knee_ext_left_n','knee_ext_right_n'],
  fields:[
   {key:'knee_ext_left_n',label:'Gauche · meilleur essai',unit:'N',min:0,max:2500,decimals:1,vald:'Force max · gauche'},
   {key:'knee_ext_right_n',label:'Droite · meilleur essai',unit:'N',min:0,max:2500,decimals:1,vald:'Force max · droite'},
   {key:'knee_pad_distance_cm',label:'Distance pad – malléole',unit:'cm',min:0,max:60,decimals:1,optional:true}
  ]},
 // Flexion de genou assise (v2.4) : même position que l'extension, pad déplacé derrière la jambe.
 {id:'dynamo_knee_flex',block:'A',tracks:['performance'],kind:'fields',title:'Flexion de genou assise · DynaMo',short:'Flexion genou',anim:'knee_flex',
  device:'DynaMo Plus · pad',trials:'1 essai à 50 % + 3 maximaux par côté',duration:0,dynamo:true,
  setup:'Même position que l’extension : assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, mains à plat sur la table. Pad derrière la jambe, juste au-dessus du talon, à la même hauteur que pour l’extension ; le praticien tient le DynaMo et résiste vers l’avant.',
  script:'« 3, 2, 1 — ramenez le talon vers la table, tirez, tirez… et relâchez. »',
  instruction:'Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Le buste reste droit, les fesses posées ; arrêt immédiat en cas de crampe ou de douleur.',
  vald:{app:'DynaMo',test:'Knee Flexion (flexion de genou)',settings:'Assis 90° · 3 essais par côté'},
  pair:['knee_flex_left_n','knee_flex_right_n'],
  fields:[
   {key:'knee_flex_left_n',label:'Gauche · meilleur essai',unit:'N',min:0,max:2000,decimals:1,vald:'Force max · gauche'},
   {key:'knee_flex_right_n',label:'Droite · meilleur essai',unit:'N',min:0,max:2000,decimals:1,vald:'Force max · droite'}
  ]},
 // Abduction de hanche assise (v2.4) : même position que la flexion, pas de changement d'installation.
 // Méthode distincte de l'ancienne mesure allongée (avant v2.4) : valeurs non comparables entre elles.
 {id:'dynamo_hip_abd',block:'A',tracks:['performance'],kind:'fields',title:'Abduction de hanche assise · DynaMo',short:'Abduction',anim:'hip_abd',
  device:'DynaMo Plus · pad',trials:'1 essai à 50 % + 3 maximaux par côté',duration:0,dynamo:true,
  method:'HIP_ABD_SEATED_90',
  setup:'Assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, mains posées à plat sur la table sans tirer. Pad sur la face externe de la cuisse, juste au-dessus du genou, même point à chaque séance ; le praticien bloque le DynaMo vers l’intérieur.',
  script:'« 3, 2, 1 — écartez le genou vers l’extérieur, poussez, poussez… et relâchez. »',
  instruction:'Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Les deux fesses restent posées, le buste droit : refaire l’essai si le patient se penche sur le côté ; arrêt immédiat si douleur.',
  vald:{app:'DynaMo',test:'Hip Abduction (abduction de hanche)',settings:'Assis 90° · 3 essais par côté'},
  pair:['hip_abd_left_n','hip_abd_right_n'],
  fields:[
   {key:'hip_abd_left_n',label:'Gauche · meilleur essai',unit:'N',min:0,max:2000,decimals:1,vald:'Force max · gauche'},
   {key:'hip_abd_right_n',label:'Droite · meilleur essai',unit:'N',min:0,max:2000,decimals:1,vald:'Force max · droite'}
  ]},
 {id:'dynamo_hip_flex',block:'A',tracks:['performance'],kind:'fields',title:'Flexion de hanche · DynaMo',short:'Flexion hanche',anim:'hip_flex',
  device:'DynaMo Plus · pad',trials:'1 essai à 50 % + 3 maximaux par côté',duration:0,dynamo:true,
  setup:'Assis au bord de la table, hanches et genoux à 90°, pieds sans contact avec le sol, mains posées à plat sur la table sans tirer. Pad sur le dessus de la cuisse, juste au-dessus du genou, même point à chaque séance ; le praticien bloque le DynaMo vers le bas.',
  script:'« 3, 2, 1 — montez le genou vers le plafond, poussez, poussez… et relâchez. »',
  instruction:'Un essai à 50 % pour apprendre le geste, puis 3 essais de 3 à 5 s par côté, 30 s de repos. Saisir le meilleur. Le bassin reste posé : refaire l’essai si le patient se penche en arrière ; arrêt immédiat si douleur.',
  vald:{app:'DynaMo',test:'Hip Flexion (flexion de hanche)',settings:'Assis 90° · 3 essais par côté'},
  pair:['hip_flex_left_n','hip_flex_right_n'],
  fields:[
   {key:'hip_flex_left_n',label:'Gauche · meilleur essai',unit:'N',min:0,max:2000,decimals:1,vald:'Force max · gauche'},
   {key:'hip_flex_right_n',label:'Droite · meilleur essai',unit:'N',min:0,max:2000,decimals:1,vald:'Force max · droite'}
  ]},
 // v2.5.0 (24/11/2026) : la flexion du coude au DynaMo (palme + pad courbe, protocole VALD « 90° Elbow Flexion –
 // Wrist Supinated – Seated – Compression ») remplace la préhension, faute de poignée de préhension. Pas de repère
 // de longévité publié pour ce test : force et symétrie suivies d'une séance à l'autre. La préhension reste lue
 // dans les anciens bilans.
 {id:'dynamo_elbow_flex',block:'A',tracks:['performance'],kind:'fields',title:'Flexion du coude · DynaMo',short:'Flexion du coude',anim:'elbow',
  device:'DynaMo Plus · palme et pad courbe',trials:'1 essai à 50 % + 3 maximaux par côté',duration:0,dynamo:true,
  setup:'Toujours assis au bord de la table, bras le long du corps, coude à 90°, avant-bras en supination (paume vers le haut). DynaMo Plus vertical : pad courbe sur la face antérieure de l’avant-bras, juste au-dessus du poignet ; ta main sur la palme. Assis à côté du patient : une main appuie le DynaMo vers le bas, l’autre maintient le bras contre le corps.',
  script:'« 3, 2, 1 — poussez vers le haut contre le pad, poussez, poussez… et relâchez. »',
  instruction:'Un essai à 50 %, puis 3 essais maximaux de 3 à 5 s par côté en alternant, 30 s de repos. Tu résistes sans laisser l’avant-bras monter ; le coude reste à 90° contre le corps et l’épaule ne se soulève pas. Saisir le meilleur essai de chaque côté. Si le patient est plus fort que toi, cale ton coude contre ton corps. Arrêt immédiat si douleur.',
  vald:{app:'DynaMo',test:'Elbow Flexion (flexion du coude) · 90°, supination, assis, compression',settings:'Palme + pad courbe · 3 essais par côté'},
  pair:['elbow_flex_left_n','elbow_flex_right_n'],
  fields:[
   {key:'elbow_flex_left_n',label:'Gauche · meilleur essai',unit:'N',min:0,max:1500,decimals:1,vald:'Force max · gauche'},
   {key:'elbow_flex_right_n',label:'Droite · meilleur essai',unit:'N',min:0,max:1500,decimals:1,vald:'Force max · droite'}
  ]},
 // HumanTrak (v3.0.0, 02/12/2026) : caméra 3D sans marqueur VALD. Profil HumanTrak créé au code PULSE (comme dans
 // VALD Hub). PULSE recopie le pic affiché par HumanTrak (ou le reçoit par la synchronisation VALD) ; l'angle
 // HumanTrak peut différer de quelques degrés d'une mesure à l'inclinomètre : on suit surtout son évolution.
 {id:'ht_dorsiflexion',block:'H',tracks:['longevity','performance'],kind:'fields',title:'Dorsiflexion de cheville en charge · HumanTrak',short:'Dorsiflexion',anim:'lunge',
  device:'HumanTrak · caméra 3D',trials:'3 répétitions par jambe, la meilleure retenue',duration:0,humantrak:true,
  setup:'Face à la caméra, au centre du cercle de position, pieds à largeur de hanches, mains sur les hanches, pieds nus ou en chaussettes. Rester immobile pendant la calibration demandée à l’écran.',
  script:'« Avancez une jambe, pied bien à plat. Poussez doucement le genou vers l’avant, au-dessus des orteils, le plus loin possible sans décoller le talon. Tenez une seconde, puis revenez. »',
  instruction:'3 répétitions par jambe ; si le talon avant décolle, la répétition est refaite. HumanTrak détecte les répétitions et affiche le pic de chaque côté : recopier le meilleur. Moins de 35° ou plus de 5° d’écart entre les deux chevilles : à signaler.',
  vald:{app:'HumanTrak',test:'Weight Bearing Dorsiflexion',settings:'Face à la caméra · 3 répétitions par jambe'},
  pair:['ht_df_left_deg','ht_df_right_deg'],
  fields:[
   {key:'ht_df_left_deg',label:'Gauche · pic',unit:'°',min:0,max:75,decimals:1,vald:'Ankle Dorsiflexion · gauche (pic)'},
   {key:'ht_df_right_deg',label:'Droite · pic',unit:'°',min:0,max:75,decimals:1,vald:'Ankle Dorsiflexion · droite (pic)'}
  ]},
 {id:'ht_hip_rotation',block:'H',tracks:['performance'],kind:'fields',title:'Rotations de hanche assis · HumanTrak',short:'Rotations hanche',anim:'hip_rot',
  device:'HumanTrak · caméra 3D · tabouret',trials:'3 répétitions par mouvement et par côté',duration:0,humantrak:true,
  setup:'Assis sur un tabouret sans dossier, face à la caméra, hanches et genoux à 90°, cuisses parallèles, mains posées sur le tabouret. Le bassin reste à plat du début à la fin.',
  script:'« La cuisse ne bouge pas. Faites pivoter le pied vers l’extérieur, le plus loin possible, puis revenez. Maintenant vers l’intérieur. »',
  instruction:'Rotation interne d’abord (le pied part vers l’extérieur), puis rotation externe (le pied part vers l’intérieur), de chaque côté. Si le bassin bascule ou si la cuisse glisse, la répétition est refaite. Recopier le pic de chaque mouvement.',
  vald:{app:'HumanTrak',test:'Seated Hip Internal Rotation · Seated Hip External Rotation',settings:'Face à la caméra · 3 répétitions par côté'},
  pair:['ht_hip_ir_left_deg','ht_hip_ir_right_deg'],
  fields:[
   {key:'ht_hip_ir_left_deg',label:'Rotation interne · gauche',unit:'°',min:0,max:90,decimals:1,vald:'Hip Internal Rotation · gauche (pic)'},
   {key:'ht_hip_ir_right_deg',label:'Rotation interne · droite',unit:'°',min:0,max:90,decimals:1,vald:'Hip Internal Rotation · droite (pic)'},
   {key:'ht_hip_er_left_deg',label:'Rotation externe · gauche',unit:'°',min:0,max:90,decimals:1,vald:'Hip External Rotation · gauche (pic)'},
   {key:'ht_hip_er_right_deg',label:'Rotation externe · droite',unit:'°',min:0,max:90,decimals:1,vald:'Hip External Rotation · droite (pic)'}
  ]},
 {id:'ht_squat',block:'H',tracks:['longevity','performance'],kind:'fields',title:'Squat · HumanTrak',short:'Squat',anim:'squat',
  device:'HumanTrak · caméra 3D',trials:'5 répétitions',duration:0,humantrak:true,
  setup:'Face à la caméra, pieds à largeur d’épaules, pointes légèrement ouvertes, bras tendus devant soi. Une chaise derrière le patient pour la sécurité, sans s’y asseoir.',
  script:'« Descendez comme pour vous asseoir, aussi bas que vous le pouvez confortablement, talons au sol, puis remontez. Cinq fois, à votre rythme. »',
  instruction:'5 répétitions contrôlées. HumanTrak mesure la profondeur (flexion des genoux), l’inclinaison du tronc et le genou qui part vers l’intérieur. Recopier les pics affichés. Douleur ou perte d’équilibre : arrêt.',
  vald:{app:'HumanTrak',test:'Squat',settings:'Face à la caméra · 5 répétitions'},
  pair:['sq_knee_left_deg','sq_knee_right_deg'],
  fields:[
   {key:'sq_knee_left_deg',label:'Flexion du genou gauche · pic',unit:'°',min:0,max:170,decimals:1,vald:'Knee Flexion · gauche (pic)'},
   {key:'sq_knee_right_deg',label:'Flexion du genou droit · pic',unit:'°',min:0,max:170,decimals:1,vald:'Knee Flexion · droite (pic)'},
   {key:'sq_trunk_deg',label:'Inclinaison du tronc · pic',unit:'°',min:0,max:90,decimals:1,vald:'Trunk Flexion / Spine Tilt (pic)'},
   {key:'sq_valgus_left_deg',label:'Genou gauche vers l’intérieur · pic',unit:'°',min:-30,max:45,decimals:1,optional:true,vald:'Knee Valgus · gauche (pic)'},
   {key:'sq_valgus_right_deg',label:'Genou droit vers l’intérieur · pic',unit:'°',min:-30,max:45,decimals:1,optional:true,vald:'Knee Valgus · droite (pic)'}
  ]},
 {id:'ht_overhead_squat',block:'H',tracks:['performance'],kind:'fields',title:'Squat bras levés · HumanTrak',short:'Squat bras levés',anim:'ohs',
  device:'HumanTrak · caméra 3D · bâton léger',trials:'5 répétitions',duration:0,humantrak:true,
  setup:'Face à la caméra, pieds à largeur d’épaules, bras tendus au-dessus de la tête (bâton léger si besoin, prises larges).',
  script:'« Bras tendus au-dessus de la tête. Descendez le plus bas possible en gardant les bras alignés avec le corps, talons au sol, puis remontez. Cinq fois. »',
  instruction:'5 répétitions. Recopier la profondeur (flexion des genoux), l’inclinaison du tronc, le genou qui part vers l’intérieur et la flexion des épaules si elle est affichée. Les bras qui tombent vers l’avant et le tronc qui se penche signalent un manque de mobilité de cheville, de hanche ou de dos.',
  vald:{app:'HumanTrak',test:'Overhead Squat',settings:'Face à la caméra · 5 répétitions'},
  pair:['ohs_knee_left_deg','ohs_knee_right_deg'],
  fields:[
   {key:'ohs_knee_left_deg',label:'Flexion du genou gauche · pic',unit:'°',min:0,max:170,decimals:1,vald:'Knee Flexion · gauche (pic)'},
   {key:'ohs_knee_right_deg',label:'Flexion du genou droit · pic',unit:'°',min:0,max:170,decimals:1,vald:'Knee Flexion · droite (pic)'},
   {key:'ohs_trunk_deg',label:'Inclinaison du tronc · pic',unit:'°',min:0,max:90,decimals:1,vald:'Trunk Flexion / Spine Tilt (pic)'},
   {key:'ohs_valgus_left_deg',label:'Genou gauche vers l’intérieur · pic',unit:'°',min:-30,max:45,decimals:1,optional:true,vald:'Knee Valgus · gauche (pic)'},
   {key:'ohs_valgus_right_deg',label:'Genou droit vers l’intérieur · pic',unit:'°',min:-30,max:45,decimals:1,optional:true,vald:'Knee Valgus · droite (pic)'},
   {key:'ohs_shoulder_deg',label:'Flexion des épaules · pic',unit:'°',min:0,max:200,decimals:1,optional:true,vald:'Shoulder Flexion (pic)'}
  ]},
 {id:'ht_single_leg_squat',block:'H',tracks:['performance'],kind:'fields',title:'Squat sur une jambe · HumanTrak',short:'Squat 1 jambe',anim:'sl_squat',
  device:'HumanTrak · caméra 3D',trials:'3 répétitions par jambe',duration:0,humantrak:true,optionalTest:true,
  setup:'Face à la caméra, debout sur la jambe testée, mains sur les hanches ; l’autre jambe levée devant, hanche et genou fléchis à 45°. Appui à portée de main.',
  script:'« Sur une jambe, descendez lentement aussi bas que vous contrôlez, puis remontez. Trois fois, puis on change de jambe. »',
  instruction:'3 répétitions par jambe. Pied posé ou main lâchée : la répétition ne compte pas. Recopier la profondeur (flexion du genou), le genou qui part vers l’intérieur et la bascule du bassin, de chaque côté. Douleur de genou : test non réalisé, motif Douleur.',
  vald:{app:'HumanTrak',test:'Single Leg Squat',settings:'Face à la caméra · 3 répétitions par jambe'},
  pair:['slsq_knee_left_deg','slsq_knee_right_deg'],
  fields:[
   {key:'slsq_knee_left_deg',label:'Flexion du genou gauche · pic',unit:'°',min:0,max:150,decimals:1,vald:'Knee Flexion · gauche (pic)'},
   {key:'slsq_knee_right_deg',label:'Flexion du genou droit · pic',unit:'°',min:0,max:150,decimals:1,vald:'Knee Flexion · droite (pic)'},
   {key:'slsq_valgus_left_deg',label:'Genou gauche vers l’intérieur · pic',unit:'°',min:-30,max:45,decimals:1,vald:'Knee Deviation · gauche (pic)'},
   {key:'slsq_valgus_right_deg',label:'Genou droit vers l’intérieur · pic',unit:'°',min:-30,max:45,decimals:1,vald:'Knee Deviation · droite (pic)'},
   {key:'slsq_pelvis_left_deg',label:'Bascule du bassin, appui gauche · pic',unit:'°',min:-30,max:30,decimals:1,optional:true,vald:'Hip Balance · gauche (pic)'},
   {key:'slsq_pelvis_right_deg',label:'Bascule du bassin, appui droit · pic',unit:'°',min:-30,max:30,decimals:1,optional:true,vald:'Hip Balance · droite (pic)'}
  ]},
 {id:'anthropometry',block:'V',tracks:['longevity','performance'],kind:'fields',title:'Composition corporelle, taille et tour de taille',short:'Composition',anim:'weigh',
  device:'Balance à impédance · toise murale · mètre ruban',trials:'1 mesure',duration:0,method:'BODY_COMPOSITION_BIA_V1',
  setup:'Pieds nus et secs sur les électrodes de la balance, vessie vide, sans bijou ni objet métallique, sans sport ni repas copieux dans les 3 heures. Taille ensuite : talons, fesses et épaules contre le mur, regard horizontal. Tour de taille à mi-distance entre la dernière côte et le haut de la hanche, en fin d’expiration.',
  script:'« Montez pieds nus sur la balance, tenez les poignées si elle en a, et restez immobile. Puis dos au mur, je mesure votre taille, et enfin votre tour de taille. »',
  instruction:'Recopier la masse et la composition affichées par la balance (même appareil à chaque contrôle), puis la taille, le tour de taille, le chaussage et l’aide de marche. La taille sert aussi au calcul de la puissance des jambes. Patient porteur d’un pacemaker ou d’un défibrillateur implanté : pas d’impédance, masse et mesures seulement.',
  fields:[
   {key:'body_mass_kg',label:'Masse',unit:'kg',min:25,max:250,decimals:1},
   {key:'height_cm',label:'Taille',unit:'cm',min:100,max:230,decimals:1},
   {key:'waist_cm',label:'Tour de taille',unit:'cm',min:40,max:200,decimals:1,optional:true},
   {key:'body_fat_pct',label:'Masse grasse',unit:'%',min:2,max:75,decimals:1,optional:true},
   {key:'muscle_mass_kg',label:'Masse musculaire',unit:'kg',min:5,max:120,decimals:1,optional:true},
   {key:'visceral_fat',label:'Graisse viscérale · indice de la balance',unit:'',min:0,max:60,decimals:1,optional:true},
   {key:'body_water_pct',label:'Eau corporelle',unit:'%',min:20,max:80,decimals:1,optional:true}
  ],
  choices:[
   {key:'footwear',label:'Chaussage pendant le bilan',options:FOOTWEAR},
   {key:'walking_aid',label:'Aide de marche',options:WALKING_AID,default:'none'}
  ]},
 {id:'fd_quiet_stand',block:'B',tracks:[],kind:'fields',title:'Quiet Stand 30 s · ForceDecks',short:'Quiet Stand',anim:'stand',
  device:'2 ForceDecks Mini',trials:'1 essai de 30 s',duration:0,
  setup:'Le patient remonte sur les plateformes après la taille : un pied sur chaque, à largeur d’épaules, mains sur les hanches, buste droit, regard devant. La chaise est derrière lui.',
  script:'« Mains sur les hanches, regardez devant vous. Gardez les pieds fixes et restez aussi immobile que possible pendant 30 secondes. »',
  instruction:'Attendre que le patient soit immobile, puis lancer l’enregistrement (compte à rebours de 3 s) et attendre les 30 s sans lui parler. Ne jamais se tester soi-même en tenant l’iPad : le moindre geste fausse la mesure. Recopier les 3 oscillations (CoP Range ML et AP, Mean Velocity) et l’asymétrie de la carte Mean Force. Côté le plus chargé = Left ou Right, celui dont la force est la plus haute sur cette carte ; les « Right » des cartes CoP ne comptent pas. La vitesse du centre de pression est la valeur la plus reproductible : c’est elle qu’on suit.',
  vald:{app:'ForceDecks',test:'Balance › Quiet Stand',settings:'Exercise Length 30 s · aucune option cochée (yeux ouverts, sol stable)',
   tip:'L’écran affiche 5 cartes : Mean Force – Asymmetry, Area of CoP Ellipse, Mean Velocity, CoP Range ML et AP. L’aire de l’ellipse et les asymétries des cartes CoP ne se recopient pas. Ordre de grandeur debout immobile : 10 à 20 mm/s ; une valeur bien plus haute signale un mouvement pendant l’enregistrement.'},
  fields:[
   {key:'fd_qs_cop_ml_mm',label:'Oscillation latérale',unit:'mm',min:0,max:1000,decimals:1,vald:'CoP Range, Medial-Lateral – Bilateral'},
   {key:'fd_qs_cop_ap_mm',label:'Oscillation avant-arrière',unit:'mm',min:0,max:1000,decimals:1,vald:'CoP Range, Anterior-Posterior – Bilateral'},
   {key:'fd_qs_velocity_mms',label:'Vitesse moyenne du centre de pression',unit:'mm/s',min:0,max:1000,decimals:1,vald:'Mean Velocity'},
   {key:'fd_qs_asym_pct',label:'Asymétrie de charge',unit:'%',min:0,max:100,decimals:1,vald:'Mean Force – Asymmetry'}
  ],
  choices:[{key:'fd_qs_asym_side',label:'Côté le plus chargé (force la plus haute)',options:SIDE_OPTIONS}]},
 {id:'fd_quiet_stand_ec',block:'B',tracks:[],kind:'fields',title:'Quiet Stand yeux fermés · ForceDecks',short:'Yeux fermés',anim:'stand_ec',
  device:'2 ForceDecks Mini',trials:'1 essai de 30 s',duration:0,
  setup:'Même position que le Quiet Stand : un pied sur chaque plateforme, mains sur les hanches. Praticien tout près, mains prêtes, sans toucher.',
  script:'« Même position. Fermez les yeux et restez aussi immobile que possible pendant 30 secondes. Je suis juste à côté de vous. »',
  instruction:'Cocher « Eyes Closed » dans les réglages, lancer l’enregistrement une fois le patient immobile, puis recopier les 3 oscillations (CoP Range ML et AP, Mean Velocity). Si le patient ouvre les yeux, déplace un pied ou se rattrape : arrêter et marquer le test non réalisé, motif « Sécurité ». Comparé aux yeux ouverts, il montre à quel point l’équilibre dépend de la vue.',
  vald:{app:'ForceDecks',test:'Balance › Quiet Stand',settings:'Exercise Length 30 s · option Eyes Closed cochée'},
  fields:[
   {key:'fd_qsec_cop_ml_mm',label:'Oscillation latérale',unit:'mm',min:0,max:1000,decimals:1,vald:'CoP Range, Medial-Lateral – Bilateral'},
   {key:'fd_qsec_cop_ap_mm',label:'Oscillation avant-arrière',unit:'mm',min:0,max:1000,decimals:1,vald:'CoP Range, Anterior-Posterior – Bilateral'},
   {key:'fd_qsec_velocity_mms',label:'Vitesse moyenne du centre de pression',unit:'mm/s',min:0,max:1000,decimals:1,vald:'Mean Velocity'}
  ]},
 {id:'fd_sts',block:'B',tracks:[],kind:'fields',title:'Sit to Stand to Sit · ForceDecks',short:'STS plateformes',anim:'sts',
  device:'2 ForceDecks Mini · chaise',trials:'3 répétitions',duration:0,
  setup:'Après les tests debout, le patient descend des plateformes pour la mise à zéro. Chaise d’environ 43 cm, sans accoudoirs, contre le mur ; plateformes juste devant sans la toucher. Pesée debout sur les plateformes, puis assis, un pied sur chaque, bras croisés sur la poitrine.',
  script:'« Bras croisés. Restez immobile. Penchez-vous en avant, levez-vous, restez debout une seconde, rasseyez-vous, puis restez immobile. On le fait trois fois. »',
  instruction:'2 à 3 s immobile avant et entre chaque répétition, 1 s debout immobile. Après la 3e, arrêter l’enregistrement et recopier les 2 premières valeurs de l’écran (moyenne des répétitions si l’app l’affiche).',
  vald:{app:'ForceDecks',test:'Functional › Sit to Stand to Sit',settings:'Hauteur de chaise 0,43 m · 3 répétitions'},
  fields:[
   {key:'fd_sts_time_to_stand_s',label:'Temps pour se lever',unit:'s',min:0,max:20,decimals:2,vald:'Time to Stand'},
   {key:'fd_sts_asym_pct',label:'Asymétrie de force au lever',unit:'%',min:0,max:100,decimals:1,vald:'Mean Standing Force – Asymmetry'}
  ],
  choices:[{key:'fd_sts_asym_side',label:'Côté le plus chargé (force la plus haute)',options:SIDE_OPTIONS}]},
 {id:'unipodal_left',block:'H',tracks:['longevity'],kind:'fields',title:'Appui pied gauche · HumanTrak',short:'Appui G',anim:'sls_left',
  device:'HumanTrak · Single Leg Stand · chrono PULSE',trials:'1 à 2 essais, 30 s max, le meilleur retenu',duration:0,holdTimer:true,
  value_field:'sls_left_hold_s',method:'SLS_FORCEDECKS_EO_30S_BEST_OF_2',
  setup:'Debout dans le cercle HumanTrak, face à la caméra, mains sur les hanches, regard devant. Appui stable (mur ou dossier) à portée de main, praticien à côté.',
  script:'« Levez le pied droit sans toucher l’autre jambe et tenez le plus longtemps possible, jusqu’à 30 secondes. Je reste à côté de vous. »',
  instruction:'Lancer le test HumanTrak Single Leg Stand. Dans PULSE, « Départ » quand le pied se lève, « Pied posé » s’il touche le sol ou l’autre jambe, ou si une main se pose ; à 30 s le chrono s’arrête seul. Moins de 30 s : un 2e essai, PULSE garde le meilleur. Les oscillations ne sont saisies que si l’essai a été fait sur plateformes (anciens dossiers).',
  vald:{app:'HumanTrak',test:'Single Leg Stand',settings:'Jambe gauche · 30 s',
   tip:'La durée tenue fait foi ; HumanTrak et le chrono PULSE donnent la même mesure.'},
  fields:[
   {key:'sls_left_hold_s',label:'Durée tenue (meilleur essai)',unit:'s',min:0,max:30,decimals:1},
   {key:'sls_left_velocity_mms',label:'Vitesse moyenne du centre de pression · plateformes (anciens dossiers)',unit:'mm/s',min:0,max:1000,decimals:1,optional:true,vald:'Mean Velocity'},
   {key:'sls_left_cop_ml_mm',label:'Oscillation latérale · plateformes (anciens dossiers)',unit:'mm',min:0,max:1000,decimals:1,optional:true,vald:'CoP Range - Medial-Lateral'},
   {key:'sls_left_cop_ap_mm',label:'Oscillation avant-arrière · plateformes (anciens dossiers)',unit:'mm',min:0,max:1000,decimals:1,optional:true,vald:'CoP Range - Anterior-Posterior'}
  ]},
 {id:'unipodal_right',block:'H',tracks:['longevity'],kind:'fields',title:'Appui pied droit · HumanTrak',short:'Appui D',anim:'sls_right',
  device:'HumanTrak · Single Leg Stand · chrono PULSE',trials:'1 à 2 essais, 30 s max, le meilleur retenu',duration:0,holdTimer:true,
  value_field:'sls_right_hold_s',method:'SLS_FORCEDECKS_EO_30S_BEST_OF_2',
  setup:'Debout dans le cercle HumanTrak, face à la caméra, mains sur les hanches, regard devant. Appui stable (mur ou dossier) à portée de main, praticien à côté.',
  script:'« Levez le pied gauche sans toucher l’autre jambe et tenez le plus longtemps possible, jusqu’à 30 secondes. Je reste à côté de vous. »',
  instruction:'Lancer le test HumanTrak Single Leg Stand. Dans PULSE, « Départ » quand le pied se lève, « Pied posé » s’il touche le sol ou l’autre jambe, ou si une main se pose ; à 30 s le chrono s’arrête seul. Moins de 30 s : un 2e essai, PULSE garde le meilleur. Les oscillations ne sont saisies que si l’essai a été fait sur plateformes (anciens dossiers).',
  vald:{app:'HumanTrak',test:'Single Leg Stand',settings:'Jambe droit · 30 s',
   tip:'La durée tenue fait foi ; HumanTrak et le chrono PULSE donnent la même mesure.'},
  fields:[
   {key:'sls_right_hold_s',label:'Durée tenue (meilleur essai)',unit:'s',min:0,max:30,decimals:1},
   {key:'sls_right_velocity_mms',label:'Vitesse moyenne du centre de pression · plateformes (anciens dossiers)',unit:'mm/s',min:0,max:1000,decimals:1,optional:true,vald:'Mean Velocity'},
   {key:'sls_right_cop_ml_mm',label:'Oscillation latérale · plateformes (anciens dossiers)',unit:'mm',min:0,max:1000,decimals:1,optional:true,vald:'CoP Range - Medial-Lateral'},
   {key:'sls_right_cop_ap_mm',label:'Oscillation avant-arrière · plateformes (anciens dossiers)',unit:'mm',min:0,max:1000,decimals:1,optional:true,vald:'CoP Range - Anterior-Posterior'}
  ]},
 // Saut vertical (CMJ, v2.4) : puissance des jambes mesurée directement par les plateformes. Seulement si le
 // patient est à l'aise ; sinon « Test non réalisé », motif Sécurité. Test fiable et sûr chez l'adulte âgé autonome.
 {id:'fd_cmj',block:'B',tracks:['performance'],kind:'fields',title:'Saut vertical (CMJ) · ForceDecks',short:'Saut CMJ',anim:'cmj',
  device:'2 ForceDecks Mini',trials:'3 sauts, le meilleur retenu',duration:0,optionalTest:true,
  setup:'Seulement si le patient est à l’aise : aucune douleur de hanche, de genou ou de cheville, et appui sur un pied tenu au moins 10 s de chaque côté. Un pied sur chaque plateforme, mains sur les hanches, praticien à côté.',
  script:'« Mains sur les hanches. Pliez rapidement les genoux et sautez le plus haut possible, puis atterrissez sur les plateformes, genoux souples. »',
  instruction:'Mise à zéro sans personne, pesée, puis 3 sauts avec 30 s de repos ; les mains restent sur les hanches. Au moindre doute (douleur, appréhension, équilibre précaire) : « Test non réalisé », motif Sécurité. Recopier les valeurs du meilleur saut.',
  vald:{app:'ForceDecks',test:'Jump › Countermovement Jump (CMJ)',settings:'Mains sur les hanches · 3 répétitions',
   tip:'Si l’écran montre d’autres métriques, choisis la hauteur de saut (Imp-Mom) et la puissance maximale rapportée au poids.'},
  fields:[
   {key:'cmj_height_cm',label:'Hauteur de saut',unit:'cm',min:0,max:80,decimals:1,vald:'Jump Height (Imp-Mom)'},
   {key:'cmj_peak_power_wkg',label:'Puissance maximale rapportée au poids',unit:'W/kg',min:0,max:100,decimals:1,vald:'Peak Power / BM'},
   {key:'cmj_rsimod',label:'RSI modifié · hauteur / temps de contraction',unit:'m/s',min:0,max:3,decimals:2,optional:true,vald:'RSI-modified'},
   {key:'cmj_asym_pct',label:'Asymétrie gauche-droite',unit:'%',min:0,max:100,decimals:1,optional:true,vald:'Asymétrie de l’impulsion concentrique, si affichée'}
  ]},
 // Performance (v3.0.0) : saut sur une jambe et drop jump, seulement si le CMJ s'est fait sans douleur.
 {id:'fd_sl_jump',block:'B',tracks:['performance'],kind:'fields',title:'Saut sur une jambe · ForceDecks',short:'Saut 1 jambe',anim:'sl_jump',
  device:'1 ForceDecks Mini',trials:'3 sauts par jambe, le meilleur retenu',duration:0,optionalTest:true,
  setup:'Seulement si le CMJ s’est fait sans douleur. Debout sur une plateforme, sur la jambe testée, mains sur les hanches, l’autre genou fléchi, pied en l’air.',
  script:'« Sur une jambe, pliez rapidement et sautez le plus haut possible, puis atterrissez sur la même jambe et tenez. »',
  instruction:'Mise à zéro, pesée sur une jambe, puis 3 sauts par jambe en alternant, 30 s de repos. Mains sur les hanches et réception stable sur la même jambe : sinon le saut est refait. Recopier la hauteur du meilleur saut de chaque jambe.',
  vald:{app:'ForceDecks',test:'Jump › Single Leg Jump (SLJ)',settings:'Mains sur les hanches · 3 répétitions par jambe'},
  pair:['slj_left_cm','slj_right_cm'],
  fields:[
   {key:'slj_left_cm',label:'Gauche · hauteur du meilleur saut',unit:'cm',min:0,max:60,decimals:1,vald:'Jump Height (Imp-Mom) · gauche'},
   {key:'slj_right_cm',label:'Droite · hauteur du meilleur saut',unit:'cm',min:0,max:60,decimals:1,vald:'Jump Height (Imp-Mom) · droite'}
  ]},
 {id:'fd_drop_jump',block:'B',tracks:['performance'],kind:'fields',title:'Drop jump · ForceDecks',short:'Drop jump',anim:'drop_jump',
  device:'2 ForceDecks Mini · box de 30 cm',trials:'3 sauts, celui au meilleur RSI retenu',duration:0,optionalTest:true,
  setup:'Box stable de 30 cm (20 cm pour une première fois), posée juste derrière les plateformes. Debout sur la box, mains sur les hanches.',
  script:'« Laissez-vous tomber de la box, sans sauter vers le haut. Dès que vos pieds touchent, rebondissez le plus haut et le plus vite possible. Contact court, comme sur des braises. »',
  instruction:'3 sauts, 30 s de repos, mains sur les hanches. Le pied quitte la box sans impulsion ; réception sur les deux plateformes. Recopier les valeurs du saut au meilleur RSI et la hauteur de box, la même à chaque contrôle.',
  vald:{app:'ForceDecks',test:'Jump › Drop Jump (DJ)',settings:'Hauteur de box saisie · 3 répétitions'},
  fields:[
   {key:'dj_rsi',label:'RSI · hauteur / temps de contact',unit:'m/s',min:0,max:5,decimals:2,vald:'RSI (JH (Flight Time)/Contact Time)'},
   {key:'dj_height_cm',label:'Hauteur de saut',unit:'cm',min:0,max:80,decimals:1,vald:'Jump Height (Flight Time)'},
   {key:'dj_contact_ms',label:'Temps de contact',unit:'ms',min:80,max:1500,decimals:0,vald:'Contact Time'}
  ],
  choices:[{key:'dj_box',label:'Hauteur de la box',options:[['20','20 cm'],['30','30 cm'],['40','40 cm']]}]},
 {id:'gait_4m',block:'C',tracks:['longevity'],kind:'fields',title:'Marche 4 m · départ arrêté',short:'Marche 4 m',anim:'walk',
  device:'Chronomètre PULSE · couloir balisé',trials:'2 passages à allure habituelle (le plus rapide retenu), puis 1 passage rapide',duration:0,walkway:true,
  method:'GAIT_4M_STANDING_START_BEST_OF_2',
  setup:'Couloir droit et dégagé : ligne de départ à 0 m, ligne d’arrivée à 4 m, un repère 2 m plus loin (6 m) pour que le patient ne ralentisse pas avant l’arrivée. Chaussage et aide de marche identiques au début du bilan.',
  script:'« Pointes des pieds juste derrière la ligne. Au signal, marchez à votre allure habituelle, comme dans la rue, jusqu’au repère au bout. Prêt ? Partez. »',
  instruction:'Démarre le chrono au premier mouvement du pied, pas au signal. Arrête-le dès qu’un pied a entièrement franchi la ligne des 4 m. Tiens-toi derrière le patient, un peu sur le côté. Deux passages : PULSE retient le plus rapide.',
  chrono:['gait_4m_s_1','gait_4m_s_2','gait_4m_fast_s'],
  fields:[
   {key:'gait_4m_s_1',label:'Passage 1 · allure habituelle',unit:'s',min:1,max:30,decimals:2},
   {key:'gait_4m_s_2',label:'Passage 2 · allure habituelle',unit:'s',min:1,max:30,decimals:2},
   {key:'gait_4m_fast_s',label:'Passage rapide · « aussi vite que possible sans courir »',unit:'s',min:0.8,max:30,decimals:2,optional:true}
  ]},
 // Marche HumanTrak (v3.0.0) : HumanTrak n'a pas de test de marche natif. Test PERSONNALISÉ « KŌMØ · Marche de
 // profil », créé une fois dans HumanTrak (Test Library › Custom : de profil, deux images, mesures en degrés), mesuré
 // avec « Test Now, Measure Later ». Valeurs indicatives, comparables d'une séance à l'autre dans les mêmes
 // conditions ; ce n'est pas une analyse quantifiée de laboratoire.
 {id:'posture_photography',block:'P',tracks:[],kind:'fields',title:'Photographie posturale · 3 vues',short:'Photos posturales',anim:'stand',
  device:'Appareil photo iPad · capture locale',trials:'3 vues · antérieure, profil, postérieure',duration:0,fields:[],posturePhoto:true,
  setup:'Consentement photo vérifié dans la fiche de préparation. Patient debout naturellement, pieds nus si possible, pieds sur repères au sol, regard horizontal, bras relâchés. Appareil à hauteur du bassin, distance et cadrage identiques aux suivis. Fond uni, corps entier visible.',
  script:'« Tenez-vous debout naturellement, sans corriger volontairement votre posture. Nous allons prendre une vue de face, une de profil et une de dos. »',
  instruction:'Capturer les trois vues dans la séance PULSE. Les images restent uniquement dans la mémoire temporaire de cet iPad : elles ne sont ni téléversées ni conservées. Seuls le statut de chaque vue et la note descriptive de l’opérateur sont enregistrés. Décrire les observations sans inférer une mesure radiographique ni un diagnostic.',
  choices:[
   {key:'pp_front_status',label:'Vue antérieure',options:PHOTO_STATUS,default:'not_captured'},
   {key:'pp_profile_status',label:'Vue de profil',options:PHOTO_STATUS,default:'not_captured'},
   {key:'pp_posterior_status',label:'Vue postérieure',options:PHOTO_STATUS,default:'not_captured'}
  ]},
 {id:'ht_gait',block:'C',tracks:['longevity','performance'],kind:'fields',title:'Analyse de la marche · HumanTrak',short:'Marche 3D',anim:'walk3d',
  device:'HumanTrak · test personnalisé « KŌMØ · Marche de profil »',trials:'4 passages de profil (2 par côté)',duration:0,humantrak:true,method:'HT_CUSTOM_GAIT_SIDE_V1',
  setup:'Couloir de 4 à 5 m parallèle à la caméra, à environ 3 m d’elle, repères au sol à chaque bout. Mêmes chaussures que pour la marche chronométrée. Dans HumanTrak : test personnalisé « KŌMØ · Marche de profil ».',
  script:'« Marchez naturellement d’un repère à l’autre, comme dans la rue, sans regarder la caméra. On fait quatre passages. »',
  instruction:'4 passages enregistrés : 2 avec le côté gauche face à la caméra, 2 avec le côté droit. Avec « Test Now, Measure Later », mesurer sur les images clés : l’extension de hanche en fin d’appui (jambe arrière, juste avant que les orteils quittent le sol) et la flexion maximale du genou pendant l’oscillation. Saisir la moyenne des deux passages de chaque côté.',
  vald:{app:'HumanTrak',test:'Test personnalisé · KŌMØ · Marche de profil',settings:'De profil · 2 images · degrés',
   tip:'À créer une seule fois : Test Library › Create custom test. Mesure 1 « Extension de hanche fin d’appui » (Hip, degrés). Mesure 2 « Flexion du genou en oscillation » (Knee, degrés).'},
  pair:['htg_knee_left_deg','htg_knee_right_deg'],
  fields:[
   {key:'htg_hip_ext_left_deg',label:'Extension de hanche en fin d’appui · gauche',unit:'°',min:-30,max:45,decimals:1},
   {key:'htg_hip_ext_right_deg',label:'Extension de hanche en fin d’appui · droite',unit:'°',min:-30,max:45,decimals:1},
   {key:'htg_knee_left_deg',label:'Flexion du genou en oscillation · gauche',unit:'°',min:0,max:100,decimals:1},
   {key:'htg_knee_right_deg',label:'Flexion du genou en oscillation · droite',unit:'°',min:0,max:100,decimals:1}
  ],
  choices:[{key:'htg_pattern',label:'Observation globale',options:[['regular','Marche régulière et symétrique'],['asymmetric','Asymétrie visible'],['cautious','Marche prudente, pas courts'],['not_interpretable','Images non interprétables']]}]},
 {id:'sts',block:'C',tracks:['longevity'],kind:'count',title:'Lever de chaise 30 s',short:'Chaise 30 s',anim:'chair30',
  device:'HumanTrak · 30-second Sit to Stand · chaise de 43 cm',trials:'1 essai de 30 s',duration:30,unit:'repetitions',ui_unit:'répétitions',
  max:100,integer:true,tapCounter:true,
  setup:'Chaise d’environ 43 cm sans accoudoirs, calée contre un mur, dans la zone HumanTrak, de face. Assis au milieu de l’assise, pieds à plat, bras croisés sur la poitrine.',
  script:'« Levez-vous complètement et rasseyez-vous, le plus de fois possible en 30 secondes, bras croisés. Prêt ? Partez. »',
  instruction:'Avant le test, 1 à 2 levers d’essai pour montrer le geste (ils ne comptent pas). HumanTrak compte les levers complets et arrête le test seul à 30 s : recopier le nombre affiché. Sans HumanTrak : chrono PULSE et bouton « +1 lever » à chaque lever complet (debout, hanches et genoux tendus). Un lever commencé mais non fini à 30 s ne compte pas.',
  label:'Nombre de levers complets',
  vald:{app:'HumanTrak',test:'Sit to Stand – 30-second',settings:'Face à la caméra · arrêt automatique à 30 s'}}
];

// ── Étapes ajoutées en v4.0.0 (10/12/2026) ──
const NEW_V4_STEPS=[
 // Biologie : bilan sanguin à jeun prescrit avant la consultation ; on recopie le compte rendu du laboratoire.
 // Toutes les valeurs sont facultatives : le laboratoire ne rend pas toujours toutes les analyses.
 {id:'blood_panel',block:'L',tracks:['longevity'],kind:'fields',title:'Bilan sanguin · compte rendu du laboratoire',short:'Bilan sanguin',anim:'stand',
  device:'Compte rendu du laboratoire',trials:'1 prélèvement à jeun, 7 à 10 jours avant',duration:0,method:'BLOOD_PANEL_LAB_V1',
  setup:'Ouvrir le compte rendu du laboratoire. Vérifier l’identité, la date du prélèvement et que le patient était à jeun.',
  script:'« Je reprends avec vous les résultats de votre prise de sang. »',
  instruction:'Recopier les valeurs dans les unités indiquées (convertir si le laboratoire utilise d’autres unités). Laisser vide une analyse non faite. Une valeur très anormale se discute avec le médecin partenaire avant la fin de la consultation.',
  fields:[
   {key:'bio_apob_gl',label:'Apolipoprotéine B',unit:'g/L',min:0.1,max:4,decimals:2,optional:true},
   {key:'bio_ldl_gl',label:'LDL-cholestérol',unit:'g/L',min:0.1,max:6,decimals:2,optional:true},
   {key:'bio_hdl_gl',label:'HDL-cholestérol',unit:'g/L',min:0.1,max:3,decimals:2,optional:true},
   {key:'bio_tg_gl',label:'Triglycérides',unit:'g/L',min:0.1,max:20,decimals:2,optional:true},
   {key:'bio_lpa_nmol',label:'Lipoprotéine (a)',unit:'nmol/L',min:0,max:1000,decimals:0,optional:true},
   {key:'bio_glucose_gl',label:'Glycémie à jeun',unit:'g/L',min:0.3,max:6,decimals:2,optional:true},
   {key:'bio_hba1c_pct',label:'Hémoglobine glyquée (HbA1c)',unit:'%',min:3,max:18,decimals:1,optional:true},
   {key:'bio_insulin_uiml',label:'Insuline à jeun',unit:'µUI/mL',min:0,max:300,decimals:1,optional:true},
   {key:'bio_crp_mgl',label:'CRP ultrasensible',unit:'mg/L',min:0,max:300,decimals:2,optional:true},
   {key:'bio_ferritin_ugl',label:'Ferritine',unit:'µg/L',min:0,max:5000,decimals:0,optional:true},
   {key:'bio_vitd_ngml',label:'Vitamine D (25-OH)',unit:'ng/mL',min:0,max:200,decimals:1,optional:true},
   {key:'bio_b12_pgml',label:'Vitamine B12',unit:'pg/mL',min:0,max:3000,decimals:0,optional:true},
   {key:'bio_homocysteine_umol',label:'Homocystéine',unit:'µmol/L',min:0,max:200,decimals:1,optional:true},
   {key:'bio_tsh_mui',label:'TSH',unit:'mUI/L',min:0,max:100,decimals:2,optional:true},
   {key:'bio_creatinine_mgl',label:'Créatinine',unit:'mg/L',min:1,max:150,decimals:1,optional:true},
   {key:'bio_egfr',label:'Débit de filtration glomérulaire (DFG)',unit:'mL/min/1,73 m²',min:5,max:200,decimals:0,optional:true},
   {key:'bio_alt_ui',label:'ALAT (transaminases)',unit:'UI/L',min:0,max:2000,decimals:0,optional:true},
   {key:'bio_ggt_ui',label:'Gamma-GT',unit:'UI/L',min:0,max:3000,decimals:0,optional:true},
   {key:'bio_uric_mgl',label:'Acide urique',unit:'mg/L',min:5,max:200,decimals:1,optional:true},
   {key:'bio_hb_gdl',label:'Hémoglobine',unit:'g/dL',min:4,max:25,decimals:1,optional:true}
  ]},
 // Constantes : tension (moyenne de 2 mesures, ESH 2023), fréquence cardiaque, saturation, VFC facultative.
 {id:'vitals',block:'V',tracks:['longevity'],kind:'fields',title:'Tension et fréquence cardiaque au repos',short:'Constantes',anim:'stand',
  device:'Tensiomètre validé · oxymètre',trials:'2 mesures à 1 minute d’intervalle, moyenne saisie',duration:0,method:'VITALS_SEATED_AVG2_V1',
  setup:'Assis, dos appuyé, jambes non croisées, pieds à plat, bras posé à hauteur du cœur, après 5 minutes de repos sans parler. Brassard adapté au tour de bras, sur peau nue.',
  script:'« Restez assis tranquillement, sans parler. Je prends votre tension deux fois. »',
  instruction:'Après 5 minutes assis au calme : dos appuyé, jambes décroisées, brassard adapté au tour de bras, bras soutenu à hauteur du cœur, sans parler. Deux mesures à 1 minute d’intervalle au même bras ; saisir la moyenne. 180/110 mmHg ou plus, ou douleur thoracique : pas de test d’effort, avis du médecin partenaire le jour même. Saturation à l’oxymètre, doigt au repos. La variabilité cardiaque (RMSSD) se saisit seulement si une ceinture ou une app validée l’a mesurée au repos.',
  fields:[
   {key:'bp_sys_mmhg',label:'Tension systolique (moyenne)',unit:'mmHg',min:60,max:260,decimals:0},
   {key:'bp_dia_mmhg',label:'Tension diastolique (moyenne)',unit:'mmHg',min:30,max:160,decimals:0},
   {key:'hr_rest_bpm',label:'Fréquence cardiaque au repos',unit:'bpm',min:25,max:200,decimals:0},
   {key:'spo2_pct',label:'Saturation en oxygène',unit:'%',min:70,max:100,decimals:0,optional:true},
   {key:'hrv_rmssd_ms',label:'Variabilité cardiaque (RMSSD)',unit:'ms',min:1,max:300,decimals:0,optional:true}
  ]},
 // Peau : VISIA (Canfield). Scores en centiles (0–99) par rapport aux personnes de même âge et même type de peau :
 // plus le centile est haut, meilleur est le résultat. L'âge de peau (TruSkin Age) dépend de la licence VISIA.
 {id:'visia_skin',block:'S',tracks:['longevity'],kind:'fields',title:'Analyse de la peau · VISIA',short:'Peau VISIA',anim:'stand',
  device:'Canfield VISIA · 3 vues du visage',trials:'1 capture (face, profil gauche, profil droit)',duration:0,method:'VISIA_PERCENTILES_V1',
  setup:'Visage démaquillé et sec, cheveux attachés, sans lunettes, avant tout effort (la transpiration fausse la capture). Menton et front contre les appuis de la cabine, yeux fermés.',
  script:'« Fermez les yeux et ne bougez plus ; il y aura quelques flashs. »',
  instruction:'Visage démaquillé et sec, cheveux attachés, sans lunettes ; même pièce et même éclairage à chaque contrôle. Capturer les trois vues dans VISIA sous le code PULSE, lancer l’analyse puis recopier les centiles de la vue de face (0 à 99, plus haut = mieux pour l’âge). Les photos restent dans VISIA, sous le code ; PULSE n’enregistre que les scores.',
  fields:[
   {key:'visia_spots_pct',label:'Taches',unit:'centile',min:0,max:99,decimals:0},
   {key:'visia_wrinkles_pct',label:'Rides',unit:'centile',min:0,max:99,decimals:0},
   {key:'visia_texture_pct',label:'Texture',unit:'centile',min:0,max:99,decimals:0},
   {key:'visia_pores_pct',label:'Pores',unit:'centile',min:0,max:99,decimals:0},
   {key:'visia_red_pct',label:'Zones rouges',unit:'centile',min:0,max:99,decimals:0},
   {key:'visia_uv_pct',label:'Taches UV',unit:'centile',min:0,max:99,decimals:0,optional:true},
   {key:'visia_brown_pct',label:'Taches brunes',unit:'centile',min:0,max:99,decimals:0,optional:true},
   {key:'visia_porphyrins_pct',label:'Porphyrines',unit:'centile',min:0,max:99,decimals:0,optional:true},
   {key:'visia_skin_age',label:'Âge de peau (TruSkin Age)',unit:'ans',min:10,max:110,decimals:0,optional:true}
  ]},
 // Posture debout HumanTrak (Standing Posture) : inclinaisons dans le plan frontal, suivi personnel, aucun diagnostic.
 {id:'ht_posture',block:'H',tracks:['longevity'],kind:'fields',title:'Posture debout · HumanTrak',short:'Posture',anim:'stand',
  device:'HumanTrak · caméra 3D',trials:'1 capture de 5 s',duration:0,humantrak:true,method:'HT_STANDING_POSTURE_V1',
  setup:'Pieds nus, tenue près du corps, debout dans le cercle face à la caméra, pieds à largeur de hanches, bras relâchés, regard droit devant.',
  script:'« Tenez-vous debout naturellement, sans vous redresser, et ne bougez plus quelques secondes. »',
  instruction:'Lancer Standing Posture dans HumanTrak et recopier les inclinaisons (en degrés, signe tel qu’affiché). Ce sont des angles de surface, pas une mesure radiographique.',
  vald:{app:'HumanTrak',test:'Standing Posture',settings:'Face à la caméra · 5 s'},
  fields:[
   {key:'htp_shoulder_tilt_deg',label:'Inclinaison des épaules',unit:'°',min:-30,max:30,decimals:1,vald:'Shoulder Tilt'},
   {key:'htp_pelvis_tilt_deg',label:'Inclinaison du bassin',unit:'°',min:-30,max:30,decimals:1,vald:'Pelvic Tilt'},
   {key:'htp_trunk_lean_deg',label:'Inclinaison latérale du tronc',unit:'°',min:-30,max:30,decimals:1,optional:true,vald:'Trunk Lateral Lean'}
  ],
  choices:[{key:'htp_observation',label:'Observation',options:POSTURE_OPTIONS}]},
 // Équilibre pieds alignés (SPPB) : semi-tandem puis tandem, 10 s chacun.
 {id:'ht_tandem',block:'H',tracks:['longevity'],kind:'fields',title:'Équilibre pieds alignés · HumanTrak',short:'Tandem',anim:'stand_ec',
  device:'HumanTrak · Semi Tandem Stand et Tandem Stand',trials:'1 essai de 10 s par position',duration:0,humantrak:true,method:'SPPB_TANDEM_10S_V1',
  setup:'Debout dans le cercle HumanTrak, bras libres, appui à portée de main, praticien à côté. Semi-tandem : talon d’un pied contre le côté du gros orteil de l’autre. Tandem : talon contre la pointe de l’autre pied.',
  script:'« Placez vos pieds comme je vous montre et tenez sans bouger les pieds, dix secondes. »',
  instruction:'Semi-tandem d’abord ; tandem seulement si le semi-tandem est tenu 10 s. Arrêt quand un pied bouge ou que le patient se rattrape. Saisir la durée tenue (10 s au maximum).',
  vald:{app:'HumanTrak',test:'Semi Tandem Stand · Tandem Stand',settings:'10 s par position'},
  fields:[
   {key:'semi_tandem_s',label:'Semi-tandem · durée tenue',unit:'s',min:0,max:10,decimals:1},
   {key:'tandem_s',label:'Tandem · durée tenue',unit:'s',min:0,max:10,decimals:1,optional:true}
  ]},
 // 5 levers de chaise chronométrés (EWGSOP2 : force basse au-delà de 15 s).
 {id:'sts_5x',block:'C',tracks:['longevity'],kind:'fields',title:'5 levers de chaise chronométrés',short:'5 levers',anim:'sts',
  device:'HumanTrak · 5 Repetition Sit to Stand · chaise de 43 cm',trials:'1 essai',duration:0,humantrak:true,method:'STS_5X_43CM_V1',
  chrono:['sts5_time_s'],
  setup:'Chaise d’environ 43 cm sans accoudoirs, calée contre un mur, dans la zone HumanTrak, de face. Assis au milieu de l’assise, pieds à plat, bras croisés sur la poitrine.',
  script:'« Levez-vous complètement et rasseyez-vous cinq fois, le plus vite possible, bras croisés. Prêt ? Partez. »',
  instruction:'Chaise de 43 cm calée contre un mur, bras croisés sur la poitrine. Chrono au « Partez », arrêt quand le patient est debout la 5e fois (hanches et genoux tendus). HumanTrak donne le temps : le recopier. Arrêt si le patient utilise les bras.',
  vald:{app:'HumanTrak',test:'Sit to Stand – 5 repetition',settings:'Face à la caméra'},
  fields:[{key:'sts5_time_s',label:'Temps pour 5 levers',unit:'s',min:2,max:60,decimals:2}]},
 // Timed Up and Go (CDC STEADI : 12 s ou plus = risque de chute à explorer).
 {id:'tug',block:'C',tracks:['longevity'],kind:'fields',title:'Timed Up and Go',short:'TUG',anim:'walk',
  device:'Chrono PULSE · chaise · repère à 3 m',trials:'1 essai d’entraînement lent, puis 1 essai chronométré',duration:0,method:'TUG_3M_USUAL_PACE_V1',
  chrono:['tug_s'],
  setup:'Chaise à accoudoirs ou chaise de 43 cm contre le mur, repère au sol à 3 m. Mêmes chaussures et même aide de marche que pour la marche 4 m.',
  script:'« Au signal, levez-vous, marchez à votre allure habituelle jusqu’au repère, faites demi-tour, revenez et rasseyez-vous. Partez. »',
  instruction:'Chaise à accoudoirs (assise d’environ 46 cm) et repère au sol à 3 m. Consigne : « levez-vous, marchez à votre allure habituelle jusqu’au repère, faites demi-tour et revenez vous asseoir ». Chaussures habituelles, aide de marche autorisée (la noter). Chrono au « Partez », arrêt quand le dos touche le dossier. Noter dans la note du test toute instabilité observée.',
  fields:[{key:'tug_s',label:'Durée',unit:'s',min:3,max:120,decimals:2}]}
];
// Ordre de la consultation v4.0.0 : biologie, constantes et composition, peau (avant tout effort), posture et
// équilibre, mobilité, force, lever de chaise et marche, le lever de chaise 30 s en dernier. Puis l'option
// Performance (DynaMo complet, plateformes). Les étapes retirées (tracks:[]) restent en fin de liste.
const V4_ORDER=['blood_panel','vitals','anthropometry','visia_skin','ht_posture','unipodal_left','unipodal_right','ht_tandem',
 'ht_dorsiflexion','ht_squat','ht_hip_rotation','ht_overhead_squat','ht_single_leg_squat',
 'dynamo_grip','dynamo_knee_ext','dynamo_knee_flex','dynamo_hip_abd','dynamo_hip_flex','dynamo_elbow_flex',
 'fd_cmj','fd_sl_jump','fd_drop_jump','sts_5x','gait_4m','tug','ht_gait','sts'];
const ALL_STEPS=[...V3_STEPS,...NEW_V4_STEPS];
export const STEPS=[...V4_ORDER.map(id=>ALL_STEPS.find(s=>s.id===id)),...ALL_STEPS.filter(s=>!V4_ORDER.includes(s.id))];
if(STEPS.some(s=>!s)||new Set(STEPS.map(s=>s.id)).size!==ALL_STEPS.length)throw new Error('motion-protocol: ordre v4 incomplet');
// Compléments (23/11/2026) : mesures hors des 14 étapes ; elles ne comptent pas dans « tests réalisés » et ne
// bloquent ni la fin de la consultation ni l'envoi au patient.
// posture_photo : photo de profil prise par le praticien, mesurée par Claude (points du corps détectés sur la photo),
// relue par le praticien. La photo n'est conservée nulle part : seules les mesures et l'observation sont enregistrées.
// Angles en degrés par rapport à la verticale ; positif = vers l'avant.
export const COMPLEMENTS=[
 {id:'posture_photo',block:'P',kind:'fields',title:'Posture de profil · photo',short:'Posture (photo)',
  device:'Photo de profil · points du corps',trials:'1 photo',duration:0,
  setup:'Pieds nus, short ou vêtements près du corps, cheveux dégagés de l’oreille. Debout de profil, côté droit vers l’appareil, poids sur les deux pieds, bras relâchés le long du corps, regard droit devant. Mur uni derrière, sol dégagé.',
  script:'« Tenez-vous debout naturellement, comme d’habitude, sans vous redresser. Regardez droit devant vous. Ne bougez plus. »',
  instruction:'iPhone en vertical, tenu droit (pas penché), à hauteur de hanche, à 3 m du patient ; tout le corps dans l’image, de la tête aux pieds, sans zoom. Une seule photo, envoyée à Claude, qui la mesure puis l’efface. Même cadrage au contrôle de 6 semaines.',
  fields:[
   {key:'pp_head_forward_deg',label:'Avancée de la tête (oreille / épaule)',unit:'°',min:-45,max:80,decimals:1},
   {key:'pp_trunk_lean_deg',label:'Inclinaison du tronc (épaule / hanche)',unit:'°',min:-45,max:45,decimals:1},
   {key:'pp_hip_shift_deg',label:'Position du bassin (hanche / cheville)',unit:'°',min:-45,max:45,decimals:1},
   {key:'pp_knee_flex_deg',label:'Flexion du genou (négatif : genou en arrière)',unit:'°',min:-30,max:60,decimals:1},
   {key:'pp_global_lean_deg',label:'Inclinaison globale (oreille / cheville)',unit:'°',min:-30,max:30,decimals:1}
  ],
  choices:[{key:'pp_observation',label:'Observation',options:POSTURE_OPTIONS},
   {key:'pp_side',label:'Côté photographié',options:[['right','Droit'],['left','Gauche']]}]}
];
export const COMPLEMENT_IDS=COMPLEMENTS.map(s=>s.id);
export const complementById=id=>COMPLEMENTS.find(s=>s.id===id)||null;
// Consentement électronique (23/11/2026) : donné par le patient sur son téléphone (page « Mon bilan », après le QR),
// ou sur l'iPhone du praticien s'il n'a pas de smartphone. Horodaté dans la consultation. Même texte que la fiche papier.
export const CONSENT={
 version:'KOMO_CONSENT_V3',
 info:[
  'La consultation KŌMØ Longévité réunit vos résultats de prise de sang, votre tension, votre composition corporelle (balance à impédance), une analyse de la peau du visage (VISIA), votre posture, votre équilibre, votre force et votre marche (caméra 3D HumanTrak, dynamomètre, chronomètre ; plateformes de force dans l’option sportive). La caméra HumanTrak mesure les angles de vos articulations et la cabine VISIA photographie votre visage : ces images restent dans les logiciels VALD et Canfield, sous votre code ; PULSE n’enregistre que les mesures. Si vous l’acceptez, une photo de profil, non conservée, sert aussi à mesurer votre posture. Les résultats sont situés par rapport à des repères publiés : ce n’est pas un diagnostic. Vous pouvez interrompre un test à tout moment.',
  'Vos résultats sont conservés dans votre dossier KŌMØ PULSE ; dans les applications VALD (VALD Hub, HumanTrak), seulement sous un code. Les mesures et la photo sont analysées sous ce code avec un outil d’intelligence artificielle (Claude, Anthropic). Votre bilan vous est envoyé par e-mail : un lien personnel, sans résultat dans le message. Responsable du traitement : Dr Renan Chapon (KŌMØ). Accès, rectification, effacement, opposition : contact@komolongevity.com ; vous pouvez aussi saisir la CNIL.'
 ],
 items:[
  {key:'assessment',required:true,label:'J’ai lu ces informations, j’ai pu poser mes questions et j’accepte de réaliser le bilan.'},
  {key:'retention',label:'J’accepte la conservation de mes résultats pour les comparer à mes bilans de contrôle.'},
  {key:'photo',label:'J’accepte la photo de profil pour mesurer ma posture (photo non conservée).'},
  {key:'skin',label:'J’accepte les photos de mon visage par la cabine VISIA, conservées sous mon code pour comparer l’évolution de ma peau.'},
  {key:'email',label:'J’accepte de recevoir le lien vers mon bilan par e-mail.'}
 ]
};
// Questions de sécurité posées par le praticien avant le premier test (console).
export const SAFETY_QUESTIONS=[
 'Douleur thoracique, palpitations ou essoufflement inhabituel ces dernières semaines',
 'Malaise, perte de connaissance ou chute dans les 3 derniers mois',
 'Intervention chirurgicale, fracture ou prothèse récente (moins de 3 mois)',
 'Insuffisance cardiaque ou respiratoire mal équilibrée',
 'Tension artérielle non contrôlée',
 'Douleur aiguë actuelle : dos, hanche, genou, épaule ou main',
 'Ostéoporose sévère connue',
 'Vertiges ou trouble de l’équilibre connu'
];
export const consentSummary=c=>!c?'':[c.choices?.photo?'photo ✓':'photo ✗',...(c.version==='KOMO_CONSENT_V3'?[c.choices?.skin?'VISIA ✓':'VISIA ✗']:[]),c.choices?.email?'e-mail ✓':'e-mail ✗',c.choices?.retention?'conservation ✓':'conservation ✗'].join(' · ');
export const STEP_IDS=STEPS.map(s=>s.id);
// Parcours : étapes d'un parcours, dans l'ordre de la consultation. Ancien dossier sans parcours = complet.
export const stepTracks=s=>Array.isArray(s?.tracks)?s.tracks:TRACK_IDS;
export const stepsForTrack=track=>STEPS.filter(s=>stepTracks(s).includes(TRACKS[track]?track:'complete'));
// Étapes d'un dossier : celles que le serveur a figées à la préparation (protocol.test_order), dans l'ordre courant ;
// sinon celles du parcours. Un dossier du protocole 3.0 garde ainsi exactement ses tests.
export function stepsForDossier(protocol){
 const order=Array.isArray(protocol?.test_order)&&protocol?.track?protocol.test_order:null;
 return order?STEPS.filter(s=>order.includes(s.id)):stepsForTrack(protocol?.track);
}
export const trackOfDossier=protocol=>TRACKS[protocol?.track]?protocol.track:'complete';
export const inTrack=(stepId,track)=>stepTracks(stepById(stepId)).includes(TRACKS[track]?track:'complete');
// Un test « hors du parcours choisi » n'est ni affiché ni compté : il n'a pas été proposé.
export const outOfTrack=r=>r?.status==='skipped'&&r?.reason==='not_in_track';
export const V2_ORDER=STEP_IDS;
export const stepById=id=>STEPS.find(s=>s.id===id)||null;
// Étapes à saisie d'appareil (VALD, mètre, chrono) : forme historique INSTRUMENTED_STEPS.
export const INSTRUMENTED_STEPS=Object.fromEntries(STEPS.filter(s=>s.kind==='fields').map(s=>[s.id,s]));

const finite=x=>typeof x==='number'&&Number.isFinite(x);
const round=(x,d=1)=>Math.round(x*10**d)/10**d;
const stepOf=decimals=>decimals>0?'0.'+'0'.repeat(decimals-1)+'1':'1';
export const fieldStep=f=>stepOf(f.decimals);
export const optionLabel=(options,key)=>(options||[]).find(([k])=>k===key)?.[1]||'';
export const skipReasonLabel=key=>optionLabel(SKIP_REASONS,key)||'Motif non précisé';
// Libellé d'un test non réalisé : motif affiché s'il existe (les anciens dossiers n'en ont pas).
export const skippedText=reason=>'Non réalisé'+(reason?' · '+skipReasonLabel(reason):'');

// Symétrie = côté faible / côté fort ; le côté faible est nommé, jamais un pourcentage seul.
export function symmetry(left,right){
 if(!finite(left)||!finite(right)||left<=0||right<=0)return null;
 const weaker=left<right?'left':right<left?'right':'balanced';
 return {lsi_pct:round(100*Math.min(left,right)/Math.max(left,right)),weaker_side:weaker};
}
export function deriveInstrumented(stepId,fields={}){
 const d={};
 if(stepId==='gait_4m'&&finite(fields.gait_4m_s_1)&&finite(fields.gait_4m_s_2)){
  // Standard SPPB : le passage le plus rapide fait foi ; la moyenne reste affichée pour information.
  const best=Math.min(fields.gait_4m_s_1,fields.gait_4m_s_2),mean=(fields.gait_4m_s_1+fields.gait_4m_s_2)/2;
  d.gait_best_s=round(best,2);d.gait_mean_s=round(mean,2);d.gait_speed_ms=round(4/best,2);
 }
 if(stepId==='gait_4m'&&finite(fields.gait_4m_fast_s)&&fields.gait_4m_fast_s>0)d.gait_fast_speed_ms=round(4/fields.gait_4m_fast_s,2);
 const pair=INSTRUMENTED_STEPS[stepId]?.pair;
 if(pair){const sym=symmetry(fields[pair[0]],fields[pair[1]]);if(sym)Object.assign(d,sym);}
 return d;
}
// Même règle que le serveur : valeurs absentes = absentes (jamais 0), précision et bornes strictes.
export function validateInstrumented(stepId,raw={}){
 const spec=INSTRUMENTED_STEPS[stepId];if(!spec)return {ok:false,error:'unknown_step'};
 const fields={};
 for(const f of spec.fields){
  const v=raw[f.key];
  if(v===undefined||v===null||v===''){if(f.optional)continue;return {ok:false,error:'missing_'+f.key};}
  if(typeof v!=='number'||!finite(v)||v<f.min||v>f.max)return {ok:false,error:'invalid_'+f.key};
  if(Math.abs(round(v,f.decimals)-v)>1e-9)return {ok:false,error:'precision_'+f.key};
  fields[f.key]=v;
 }
 for(const c of spec.choices||[]){
  const v=raw[c.key];
  if(!c.options.some(([k])=>k===v))return {ok:false,error:'missing_'+c.key};
  fields[c.key]=v;
 }
 return {ok:true,fields};
}
// Puissance relative des jambes au lever de chaise 30 s (22/11/2026) — équation d'Alcazar (Sci Rep 2020),
// validée contre la presse de jambes : 0,9 × g × (0,5 × taille − hauteur de chaise) × levers / 15, en W/kg.
// C'est une ESTIMATION calculée (aucun test en plus), pas une mesure directe. La masse s'annule en relatif.
// Seuils de puissance basse 2,6 W/kg (homme) et 2,1 W/kg (femme), associés aux limitations de mobilité,
// et changement cliniquement important 0,42 / 0,33 W/kg (Alcazar, J Cachexia Sarcopenia Muscle 2021).
export const STS_CHAIR_HEIGHT_M=0.43;
export const STS_POWER_LOW={male:2.6,female:2.1};
export const STS_POWER_MCID={male:0.42,female:0.33};
export function stsRelativePower(heightCm,reps,chairM=STS_CHAIR_HEIGHT_M){
 if(!finite(heightCm)||!finite(reps)||reps<=0||heightCm<100||heightCm>230)return null;
 const lever=0.5*heightCm/100-chairM;
 if(lever<=0)return null;
 return round(0.9*9.81*lever*reps/15,2);
}
// Nombre de levers en 30 s qui correspond à une puissance donnée (pour formuler un objectif en levers).
export function stsRepsForPower(heightCm,power,chairM=STS_CHAIR_HEIGHT_M){
 if(!finite(heightCm)||!finite(power))return null;
 const lever=0.5*heightCm/100-chairM;
 return lever>0?Math.ceil(power*15/(0.9*9.81*lever)-1e-9):null;
}
// Puissance d'une consultation : taille de la même séance, levers du lever de chaise 30 s.
export function stsPowerOf(results={}){
 const a=results.anthropometry?.status==='done'?results.anthropometry.fields||{}:null;
 const c=results.sts?.status==='done'?results.sts.value:null;
 return a&&finite(a.height_cm)&&finite(c)?stsRelativePower(a.height_cm,c):null;
}
// DynaMo : l'écran peut afficher N, kg ou lb ; PULSE enregistre toujours en newtons.
export const KGF_TO_N=9.80665;
export const toNewton=(value,unit)=>unit==='kg'?round(value*KGF_TO_N,1):value;
export const fromNewton=(value,unit)=>unit==='kg'?round(value/KGF_TO_N,2):value;
// Contrôles de vraisemblance NON bloquants : faute de frappe, mauvaise unité, essai non représentatif.
// Ce ne sont pas des normes cliniques ; aucun message n'interprète le résultat du patient.
const DYNAMO_LOW_N={dynamo_grip:50,dynamo_elbow_flex:30,dynamo_knee_ext:40,dynamo_knee_flex:30,dynamo_hip_flex:30,dynamo_hip_abd:30};
export function plausibilityWarnings(stepId,f={}){
 const w=[];
 if(stepId==='anthropometry'&&finite(f.height_cm)&&finite(f.body_mass_kg)){
  const ratio=f.body_mass_kg/((f.height_cm/100)**2);
  if(ratio<14||ratio>55)w.push('Taille et masse à vérifier : le rapport entre les deux est inhabituel.');
 }
 if(stepId==='gait_4m'&&finite(f.gait_4m_s_1)&&finite(f.gait_4m_s_2)&&f.gait_4m_s_1>0&&f.gait_4m_s_2>0){
  const a=f.gait_4m_s_1,b=f.gait_4m_s_2,gap=Math.abs(a-b)/Math.min(a,b);
  if(gap>0.15)w.push('Écart de '+Math.round(gap*100)+' % entre les deux passages. PULSE retient le plus rapide : s’il te paraît trop rapide (chrono lancé en retard, patient qui accélère), refais-le.');
  const speed=4/Math.min(a,b);
  if(speed<0.2||speed>2.5)w.push('Vitesse inhabituelle : vérifie les deux temps.');
 }
 if(stepId==='vitals'&&finite(f.bp_sys_mmhg)&&finite(f.bp_dia_mmhg)&&f.bp_dia_mmhg>=f.bp_sys_mmhg)
  w.push('La diastolique est égale ou supérieure à la systolique : les deux valeurs sont sans doute inversées.');
 if(stepId==='vitals'&&finite(f.bp_sys_mmhg)&&(f.bp_sys_mmhg>=180||(finite(f.bp_dia_mmhg)&&f.bp_dia_mmhg>=110)))
  w.push('Tension très élevée : refaire la mesure après 5 minutes de repos et prévenir le médecin avant les tests d’effort.');
 if(stepId==='anthropometry'&&finite(f.muscle_mass_kg)&&finite(f.body_mass_kg)&&f.muscle_mass_kg>=f.body_mass_kg)
  w.push('Masse musculaire supérieure ou égale à la masse totale : vérifie la valeur recopiée.');
 if(stepId==='ht_tandem'&&finite(f.semi_tandem_s)&&f.semi_tandem_s<10&&finite(f.tandem_s))
  w.push('Le tandem ne se fait que si le semi-tandem est tenu 10 s : laisse-le vide.');
 if(stepId==='gait_4m'&&finite(f.gait_4m_fast_s)&&finite(f.gait_4m_s_1)&&finite(f.gait_4m_s_2)&&f.gait_4m_fast_s>Math.min(f.gait_4m_s_1,f.gait_4m_s_2))
  w.push('Le passage rapide est plus lent que l’allure habituelle : vérifie l’ordre des passages.');
 const spec=INSTRUMENTED_STEPS[stepId];
 if(spec?.value_field&&finite(f[spec.value_field])&&f[spec.value_field]<29.95&&
  spec.fields.some(x=>x.optional&&finite(f[x.key])))
  w.push('Essai tenu moins de 30 s : les oscillations de la plateforme ne sont pas comparables, laisse-les vides.');
 // Debout immobile, la vitesse du centre de pression est de l'ordre de 10 à 20 mm/s et les oscillations de quelques
 // centimètres : bien au-delà, l'enregistrement contient un mouvement (montée sur les plateformes, parole, bras).
 const QS=stepId==='fd_quiet_stand'?{v:'fd_qs_velocity_mms',ml:'fd_qs_cop_ml_mm',ap:'fd_qs_cop_ap_mm',vmax:40}:
  stepId==='fd_quiet_stand_ec'?{v:'fd_qsec_velocity_mms',ml:'fd_qsec_cop_ml_mm',ap:'fd_qsec_cop_ap_mm',vmax:60}:null;
 if(QS&&((finite(f[QS.v])&&f[QS.v]>QS.vmax)||(finite(f[QS.ap])&&f[QS.ap]>100)||(finite(f[QS.ml])&&f[QS.ml]>60)))
  w.push('Oscillations bien plus grandes qu’un appui immobile (en général 10 à 20 mm/s et quelques centimètres) : l’enregistrement contient sans doute un mouvement (montée sur les plateformes, parole, bras, regard vers l’écran). Refais l’essai, patient immobile avant de lancer.');
 if(stepId==='fd_cmj'&&((finite(f.cmj_height_cm)&&f.cmj_height_cm>60)||(finite(f.cmj_peak_power_wkg)&&f.cmj_peak_power_wkg>75)))
  w.push('Valeur de saut inhabituelle : vérifie la métrique recopiée (hauteur en cm, puissance en W/kg).');
 // HumanTrak et performance (v3.0.0) : contrôles de saisie, jamais des normes.
 if(stepId==='ht_dorsiflexion'&&['ht_df_left_deg','ht_df_right_deg'].some(k=>finite(f[k])&&f[k]>60))
  w.push('Dorsiflexion au-delà de 60° : le talon est-il resté au sol ? Vérifie aussi que tu as recopié l’angle de la cheville.');
 if(stepId==='ht_gait'&&['htg_knee_left_deg','htg_knee_right_deg'].some(k=>finite(f[k])&&f[k]<30))
  w.push('Flexion du genou en oscillation sous 30° : vérifie l’image mesurée (pic de l’oscillation, pas le contact du talon).');
 if(stepId==='ht_gait'&&['htg_hip_ext_left_deg','htg_hip_ext_right_deg'].some(k=>finite(f[k])&&f[k]<-15))
  w.push('Extension de hanche très négative : vérifie le signe (extension = jambe en arrière du tronc, valeur positive).');
 if(['ht_squat','ht_overhead_squat'].includes(stepId)){
  const pre=stepId==='ht_squat'?'sq':'ohs';
  if([pre+'_knee_left_deg',pre+'_knee_right_deg'].some(k=>finite(f[k])&&f[k]<40))
   w.push('Flexion des genoux sous 40° : squat très peu profond ou valeur de départ recopiée ; vérifie le pic.');
 }
 if(stepId==='fd_drop_jump'&&((finite(f.dj_contact_ms)&&f.dj_contact_ms<120)||(finite(f.dj_rsi)&&f.dj_rsi>3.5)))
  w.push('Drop jump inhabituel : vérifie le temps de contact (en millisecondes) et le RSI.');
 if(stepId==='fd_drop_jump'&&finite(f.dj_rsi)&&finite(f.dj_height_cm)&&finite(f.dj_contact_ms)&&f.dj_contact_ms>0){
  const calc=(f.dj_height_cm/100)/(f.dj_contact_ms/1000);
  if(Math.abs(calc-f.dj_rsi)>0.25)w.push('Le RSI ne correspond pas à hauteur ÷ temps de contact ('+String(Math.round(calc*100)/100).replace('.',',')+') : vérifie les trois valeurs.');
 }
 if(spec?.dynamo&&spec.pair){
  const low=DYNAMO_LOW_N[stepId]||0;
  if(spec.pair.some(k=>finite(f[k])&&f[k]>0&&f[k]<low))
   w.push('Valeur très basse pour des newtons : l’écran DynaMo est-il réglé en kg ? Utilise la bascule N / kg.');
  const sym=symmetry(f[spec.pair[0]],f[spec.pair[1]]);
  if(sym&&sym.lsi_pct<60)w.push('Plus de 40 % d’écart entre gauche et droite : vérifie la saisie (côtés, unité).');
 }
 return w;
}
// Prochain test à faire : le premier sans résultat après le test courant, puis depuis le début.
export function nextPendingStep(results={},fromId){
 const from=STEP_IDS.indexOf(fromId);
 const order=[...STEP_IDS.slice(from+1),...STEP_IDS.slice(0,Math.max(0,from))];
 return order.find(id=>!results[id])||null;
}
// Lignes descriptives pour le rapport et le PDF : valeur, unité, conditions ; aucune norme inventée.
export function instrumentedRows(results={}){
 const rows=[];
 for(const spec of [...STEPS,...COMPLEMENTS]){
  if(spec.kind!=='fields')continue;
  const id=spec.id,r=results[id];
  // Complément absent (ex. pas de photo de profil) : rien à afficher.
  if(!r&&COMPLEMENT_IDS.includes(id))continue;
  if(outOfTrack(r))continue;
  if(!r){rows.push({id,name:spec.title,device:spec.device,status:'missing',lines:[]});continue;}
  if(r.status==='skipped'){rows.push({id,name:spec.title,device:spec.device,status:'skipped',
   reason:r.reason||'',note:r.note||'',lines:[skippedText(r.reason)]});continue;}
  const f=r.fields||{},d=r.derived||{};const lines=[];
  for(const field of spec.fields)if(finite(f[field.key]))lines.push(field.label+' : '+String(f[field.key]).replace('.',',').replace('-','−')+(field.unit==='°'?'°':' '+field.unit));
  for(const c of spec.choices||[])if(f[c.key])lines.push(c.label+' : '+(optionLabel(c.options,f[c.key])||'—'));
  if(finite(d.gait_speed_ms))lines.push('Vitesse de marche : '+String(d.gait_speed_ms).replace('.',',')+' m/s'+
   (r.method==='GAIT_4M_STANDING_START_BEST_OF_2'?' (départ arrêté, meilleur passage)':' (ancien protocole, départ lancé)'));
  if(finite(d.gait_fast_speed_ms))lines.push('Vitesse de marche rapide : '+String(d.gait_fast_speed_ms).replace('.',',')+' m/s');
  if(finite(d.lsi_pct))lines.push('Symétrie : '+String(d.lsi_pct).replace('.',',')+' %'+
   (d.weaker_side==='balanced'?' (équilibrée)':' (côté plus faible : '+(d.weaker_side==='left'?'gauche':'droit')+')'));
  // Données pour les barres du passeport : gauche / droite (DynaMo) et durée sur un pied (sur 30 s).
  const pair=spec.pair&&finite(f[spec.pair[0]])&&finite(f[spec.pair[1]])?{left:f[spec.pair[0]],right:f[spec.pair[1]],unit:'N'}:null;
  const hold=spec.value_field&&finite(f[spec.value_field])?{value:f[spec.value_field],max:30,cut:10,unit:'s'}:null;
  // Photo de profil : angles pour la silhouette du passeport (degrés, positif = vers l'avant).
  const profile=id==='posture_photo'&&finite(f.pp_head_forward_deg)&&finite(f.pp_trunk_lean_deg)&&finite(f.pp_hip_shift_deg)?
   {head:f.pp_head_forward_deg,trunk:f.pp_trunk_lean_deg,hip:f.pp_hip_shift_deg,knee:finite(f.pp_knee_flex_deg)?f.pp_knee_flex_deg:0,
    global:finite(f.pp_global_lean_deg)?f.pp_global_lean_deg:null,observation:f.pp_observation||null}:null;
  rows.push({id,name:spec.title,device:spec.device,status:'done',note:r.note||'',lines,...(pair?{pair}:{}),...(hold?{hold}:{}),...(profile?{profile}:{})});
 }
 return rows;
}
// Conditions d'acquisition d'une consultation (comparabilité J0 → S6 → S12).
export function acquisitionConditions(results={}){
 const a=results.anthropometry?.status==='done'?results.anthropometry.fields||{}:{};
 const k=results.dynamo_knee_ext?.status==='done'?results.dynamo_knee_ext.fields||{}:{};
 return {
  footwear:a.footwear||null,
  walking_aid:a.walking_aid||null,
  knee_pad_distance_cm:finite(k.knee_pad_distance_cm)?k.knee_pad_distance_cm:null
 };
}
export const CONDITION_LABELS={
 footwear:['Chaussage',FOOTWEAR],
 walking_aid:['Aide de marche',WALKING_AID]
};

// Spécification transmise au serveur (générée, jamais éditée à la main côté serveur).
function serverStep(s){
 const out={id:s.id,kind:s.kind,duration:s.duration||0,...(s.tracks?{tracks:s.tracks}:{})};
 if(s.kind==='fields'){
  out.fields=s.fields.map(f=>({key:f.key,min:f.min,max:f.max,decimals:f.decimals,...(f.optional?{optional:true}:{})}));
  out.choices=(s.choices||[]).map(c=>({key:c.key,options:c.options.map(([k])=>k)}));
  if(s.pair)out.pair=s.pair;
 }
 if(['count','balance','two_step'].includes(s.kind)){out.unit=s.unit;out.max=s.max;out.integer=!!s.integer;}
 if(s.kind==='observation')out.options=s.options.map(([k])=>k);
 if(s.method)out.method=s.method;
 if(s.value_field)out.value_field=s.value_field;
 return out;
}
export function serverSpec(){
 return {
  protocol:{id:PROTOCOL.id,version:PROTOCOL.version,code:PROTOCOL.code,mode:PROTOCOL.mode,
   device_set:PROTOCOL.device_set.map(d=>d.id)},
  steps:STEPS.map(serverStep),
  complements:COMPLEMENTS.map(serverStep),
  skip_reasons:SKIP_REASONS.map(([k])=>k),
  tracks:ACTIVE_TRACK_IDS,
  default_track:DEFAULT_TRACK
 };
}
