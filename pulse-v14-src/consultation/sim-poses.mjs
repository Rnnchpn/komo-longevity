// KŌMØ Pulse · consultation iPad — simulation 3D : gestes, zones anatomiques, appareils et données (03/12/2026).
// Module pur (aucune dépendance, testable sous Node) ; le rendu Three.js est dans sim3d.mjs.
// Repère : mètres, Y vers le haut, le patient regarde +Z, sa gauche est +X. Angles en degrés, anatomiques :
//  tr flexion du tronc (+ en avant) · tl inclinaison (+ vers la gauche) · hd tête
//  hfL/hfR flexion de hanche · haL/haR abduction debout · hyL/hyR abduction assise (horizontale) · hrL/hrR rotation
//  interne assis · kL/kR flexion du genou · adL/adR dorsiflexion (pieds libres) · sfL/sfR flexion d'épaule ·
//  saL/saR abduction d'épaule · srL/srR rotation interne d'épaule · eL/eR flexion du coude.
// Jambes debout : cible de cheville (fLx,fLy,fLz) résolue par cinématique inverse, pied posé = pied à plat.
// Aucune interprétation : la simulation illustre le geste et les zones sollicitées ; les chiffres affichés sont
// ceux que le praticien saisit (ou reçoit de VALD).

export const SIM_VERSION='3.1.0';
export const BODY={ankleH:0.08,shin:0.43,thigh:0.45,hipW:0.095,spine:0.10,chest:0.22,neck:0.24,head:0.11,shoulderY:0.17,shoulderX:0.19,
 upperArm:0.29,foreArm:0.26,hand:0.09,foot:0.25};
export const STAND_Y=0.958;
export const COLORS={left:'#2E9FC7',right:'#C38F3C',study:'#5EE6C8',track:'#7FF0DA',
 priority:'#DE6F78',consolidate:'#E1B45F',solid:'#8CC3A5',follow:'#9BB2C9'};

// ── Muscles et articulations (zones) ──
// bone : articulation porteuse (L/R ajouté) ; off : position locale (x en miroir pour le côté droit) ; scl : demi-axes.
export const MUSCLES={
 forearm:{bone:'elbow',off:[0,-0.10,0.012],scl:[0.037,0.095,0.035],label:'Fléchisseurs de l’avant-bras'},
 biceps:{bone:'shoulder',off:[0,-0.135,0.03],scl:[0.038,0.095,0.034],label:'Biceps'},
 delt:{bone:'shoulder',off:[0.012,-0.025,0],scl:[0.058,0.07,0.06],label:'Épaule · deltoïde'},
 quad:{bone:'hip',off:[0,-0.21,0.038],scl:[0.064,0.17,0.048],label:'Quadriceps'},
 ham:{bone:'hip',off:[0,-0.21,-0.038],scl:[0.058,0.16,0.044],label:'Ischio-jambiers'},
 glute:{bone:'pelvis',off:[0.085,-0.035,-0.085],scl:[0.083,0.088,0.058],label:'Grand fessier'},
 gmed:{bone:'pelvis',off:[0.145,0.05,-0.02],scl:[0.042,0.062,0.062],label:'Moyen fessier'},
 hipflex:{bone:'pelvis',off:[0.07,0.0,0.07],scl:[0.044,0.07,0.038],label:'Fléchisseurs de hanche'},
 rotators:{bone:'pelvis',off:[0.11,-0.04,-0.06],scl:[0.05,0.035,0.035],label:'Rotateurs de hanche'},
 calf:{bone:'knee',off:[0,-0.13,-0.034],scl:[0.05,0.11,0.044],label:'Mollet · triceps sural'},
 tib:{bone:'knee',off:[0.01,-0.2,0.032],scl:[0.028,0.12,0.024],label:'Jambier antérieur'},
 achilles:{bone:'knee',off:[0,-0.355,-0.036],scl:[0.019,0.06,0.019],label:'Tendon d’Achille'},
 core:{bone:'spine',off:[0,0.08,0.1],scl:[0.07,0.1,0.026],label:'Gainage abdominal',central:true},
 back:{bone:'chest',off:[0,0.06,-0.1],scl:[0.1,0.14,0.03],label:'Dos · haut du tronc',central:true}
};
export const JOINT_ZONES={ankle:'Cheville',knee:'Genou',hip:'Hanche',shoulder:'Épaule',trunk:'Tronc'};

// ── Préréglages ──
const arms={
 relaxed:{saL:8,saR:8,eL:12,eR:12},
 hips:{saL:42,saR:42,srL:90,srR:90,eL:100,eR:100},
 crossed:{sfL:22,sfR:22,saL:12,saR:12,srL:80,srR:80,eL:118,eR:118},
 forward:{sfL:86,sfR:86,saL:4,saR:4,eL:4,eR:4},
 overhead:{sfL:168,sfR:168,saL:10,saR:10,eL:2,eR:2},
 tableBack:{sfL:-28,sfR:-28,saL:12,saR:12,eL:6,eR:6},
 tableSide:{sfL:-6,sfR:-6,saL:26,saR:26,eL:8,eR:8}
};
const feet=(w=0.1,z=0,zR=z)=>({fLx:w,fLy:BODY.ankleH,fLz:z,fRx:-w,fRy:BODY.ankleH,fRz:zR});
const stand=(o={})=>({y:STAND_Y,...feet(),...arms.relaxed,...o});
const SEAT={seated:1,y:0.80,hfL:90,hfR:90,kL:90,kR:90,adL:-8,adR:-8};
const seat=(o={})=>({...SEAT,...o});
const STOOL={seated:1,y:0.64,hfL:90,hfR:90,kL:90,kR:90,adL:-5,adR:-5};

// Marche : cycle d'une jambe (phase 0..1) ; appui 0–0,6 puis oscillation, pic de flexion du genou ≈ 60° à 0,73.
const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
export function gaitLeg(ph){
 ph=((ph%1)+1)%1;
 if(ph<0.6){const t=ph/0.6;return {hf:lerp(24,-14,t),k:5+12*Math.sin(Math.PI*Math.min(1,t*1.6))*(t<.62?1:0),stance:true};}
 const t=(ph-0.6)/0.4;return {hf:lerp(-14,24,ease(t)),k:60*Math.sin(Math.PI*Math.min(1,t*1.15)),stance:false};
}

// ── Bibliothèque : une entrée par animation (même identifiant que les silhouettes 2D) ──
// view : preset caméra · props : décor · devices : appareils · zones : [muscle|joint, côté, côté actif seulement]
// sides : alternance gauche/droite par phase · hud : courbe affichée · track : articulations suivies (HumanTrak).
const both=(m,o={})=>({m,side:'both',...o});
const each=(m,o={})=>({m,side:'each',...o});
export const ANIM3D={
 grip:{dur:5200,view:'seatFront',props:['table'],devices:['grip'],sides:[['R',0,.5],['L',.5,1]],hud:'iso',
  zones:[each('forearm',{active:true})],
  keys:[[0,seat({...arms.relaxed,sfL:4,sfR:4,saL:5,saR:5,eL:90,eR:90,tr:2})],[.5,seat({...arms.relaxed,sfL:4,sfR:4,saL:5,saR:5,eL:90,eR:90,tr:1})],[1,seat({...arms.relaxed,sfL:4,sfR:4,saL:5,saR:5,eL:90,eR:90,tr:2})]]},
 knee_ext:{dur:5200,view:'seatSide',props:['table'],devices:['pad_shin_front'],sides:[['R',0,.5],['L',.5,1]],hud:'iso',
  zones:[each('quad',{active:true})],
  keys:[[0,seat({...arms.crossed})],[.18,seat({...arms.crossed,kR:84})],[.36,seat({...arms.crossed,kR:84})],[.5,seat({...arms.crossed})],[.68,seat({...arms.crossed,kL:84})],[.86,seat({...arms.crossed,kL:84})],[1,seat({...arms.crossed})]]},
 knee_flex:{dur:5200,view:'seatSide',props:['table'],devices:['pad_shin_back'],sides:[['R',0,.5],['L',.5,1]],hud:'iso',
  zones:[each('ham',{active:true})],
  keys:[[0,seat({...arms.tableBack,tr:-4})],[.18,seat({...arms.tableBack,tr:-4,kR:96})],[.36,seat({...arms.tableBack,tr:-4,kR:96})],[.5,seat({...arms.tableBack,tr:-4})],[.68,seat({...arms.tableBack,tr:-4,kL:96})],[.86,seat({...arms.tableBack,tr:-4,kL:96})],[1,seat({...arms.tableBack,tr:-4})]]},
 hip_abd:{dur:5200,view:'seatFront',props:['table'],devices:['pad_thigh_out'],sides:[['R',0,.5],['L',.5,1]],hud:'iso',
  zones:[each('gmed',{active:true}),each('glute',{active:true,soft:true})],
  keys:[[0,seat({...arms.tableSide})],[.18,seat({...arms.tableSide,hyR:7})],[.36,seat({...arms.tableSide,hyR:7})],[.5,seat({...arms.tableSide})],[.68,seat({...arms.tableSide,hyL:7})],[.86,seat({...arms.tableSide,hyL:7})],[1,seat({...arms.tableSide})]]},
 hip_flex:{dur:5200,view:'seatSide',props:['table'],devices:['pad_thigh_top'],sides:[['R',0,.5],['L',.5,1]],hud:'iso',
  zones:[each('hipflex',{active:true}),each('quad',{active:true,soft:true})],
  keys:[[0,seat({...arms.tableSide})],[.18,seat({...arms.tableSide,hfR:97})],[.36,seat({...arms.tableSide,hfR:97})],[.5,seat({...arms.tableSide})],[.68,seat({...arms.tableSide,hfL:97})],[.86,seat({...arms.tableSide,hfL:97})],[1,seat({...arms.tableSide})]]},
 elbow:{dur:5200,view:'seatFront',props:['table'],devices:['pad_forearm'],sides:[['R',0,.5],['L',.5,1]],hud:'iso',
  zones:[each('biceps',{active:true})],
  keys:[[0,seat({...arms.relaxed,eL:90,eR:90,sfL:2,sfR:2})],[.18,seat({...arms.relaxed,eL:90,eR:96,sfL:2,sfR:2})],[.36,seat({...arms.relaxed,eL:90,eR:96,sfL:2,sfR:2})],[.5,seat({...arms.relaxed,eL:90,eR:90,sfL:2,sfR:2})],
   [.68,seat({...arms.relaxed,eL:96,eR:90,sfL:2,sfR:2})],[.86,seat({...arms.relaxed,eL:96,eR:90,sfL:2,sfR:2})],[1,seat({...arms.relaxed,eL:90,eR:90,sfL:2,sfR:2})]]},
 weigh:{dur:4000,view:'front',props:['plates2','ruler'],devices:[],hud:null,zones:[],
  keys:[[0,stand({...feet(0.13)})],[.5,stand({...feet(0.13),tr:1})],[1,stand({...feet(0.13)})]]},
 stand:{dur:6000,view:'front',props:['plates2'],devices:[],hud:'cop',zones:[both('calf'),both('tib',{soft:true}),both('core',{soft:true})],
  keys:[[0,stand({...feet(0.13),...arms.hips,x:-0.008,tl:-0.8})],[.25,stand({...feet(0.13),...arms.hips,x:0.004,z:0.006,tl:0.4})],[.5,stand({...feet(0.13),...arms.hips,x:0.009,tl:0.9})],
   [.75,stand({...feet(0.13),...arms.hips,x:-0.002,z:-0.006,tl:-0.3})],[1,stand({...feet(0.13),...arms.hips,x:-0.008,tl:-0.8})]]},
 stand_ec:{dur:5200,view:'front',props:['plates2'],devices:[],hud:'cop',eyes:0,zones:[both('calf'),both('tib',{soft:true}),both('core',{soft:true})],
  keys:[[0,stand({...feet(0.13),...arms.hips,x:-0.018,tl:-1.8})],[.25,stand({...feet(0.13),...arms.hips,x:0.008,z:0.014,tl:0.9})],[.5,stand({...feet(0.13),...arms.hips,x:0.02,tl:2})],
   [.75,stand({...feet(0.13),...arms.hips,x:-0.004,z:-0.014,tl:-0.7})],[1,stand({...feet(0.13),...arms.hips,x:-0.018,tl:-1.8})]]},
 sts:{dur:5200,view:'side',props:['chair','plates2'],devices:[],hud:'sts',zones:[both('quad'),both('glute')],
  keys:[[0,{...feet(0.12),...arms.crossed,y:0.50,z:-0.40,tr:4}],[.14,{...feet(0.12),...arms.crossed,y:0.50,z:-0.40,tr:4}],[.3,{...feet(0.12),...arms.crossed,y:0.53,z:-0.30,tr:42}],
   [.48,{...feet(0.12),...arms.crossed,y:STAND_Y,z:0,tr:3}],[.62,{...feet(0.12),...arms.crossed,y:STAND_Y,z:0,tr:3}],[.8,{...feet(0.12),...arms.crossed,y:0.54,z:-0.3,tr:36}],[1,{...feet(0.12),...arms.crossed,y:0.50,z:-0.40,tr:4}]]},
 sls_left:{dur:6000,view:'front',props:['plate1L'],devices:[],hud:'cop',zones:[{m:'gmed',side:'L'},{m:'calf',side:'L'},{m:'tib',side:'L',soft:true}],
  keys:[[0,stand({...feet(0.11),...arms.hips})],[.15,stand({...feet(0.11),...arms.hips,x:0.07,tl:-2,fRy:0.30,fRz:-0.1,fRx:-0.07})],[.45,stand({...feet(0.11),...arms.hips,x:0.08,tl:-1,fRy:0.30,fRz:-0.1,fRx:-0.07})],
   [.7,stand({...feet(0.11),...arms.hips,x:0.065,tl:-3,fRy:0.30,fRz:-0.1,fRx:-0.07})],[.88,stand({...feet(0.11),...arms.hips,x:0.07,tl:-1.5,fRy:0.30,fRz:-0.1,fRx:-0.07})],[1,stand({...feet(0.11),...arms.hips})]]},
 sts30:null,
 cmj:{dur:3000,view:'side',props:['plates2'],devices:[],hud:'cmj',zones:[both('quad'),both('glute'),both('calf')],
  keys:[[0,stand({...feet(0.12),...arms.hips})],[.2,stand({...feet(0.12),...arms.hips})],[.38,stand({...feet(0.12),...arms.hips,y:0.70,z:-0.09,tr:32})],[.5,stand({...feet(0.12),...arms.hips,y:STAND_Y,tr:4})],
   [.53,stand({...feet(0.12),...arms.hips,tr:3,air:0.02,toes:24})],[.64,stand({...feet(0.12),...arms.hips,tr:2,air:1,toes:30})],[.75,stand({...feet(0.12),...arms.hips,tr:3,air:0.02,toes:10})],
   [.82,stand({...feet(0.12),...arms.hips,y:0.80,z:-0.05,tr:18})],[1,stand({...feet(0.12),...arms.hips})]]},
 sl_jump:{dur:3000,view:'side',props:['plate1L'],devices:[],hud:'cmj',zones:[{m:'quad',side:'L'},{m:'glute',side:'L'},{m:'calf',side:'L'}],
  keys:[[0,stand({...feet(0.1),...arms.hips,x:0.06,fRy:0.32,fRz:-0.14,fRx:-0.06})],[.2,stand({...feet(0.1),...arms.hips,x:0.06,fRy:0.32,fRz:-0.14,fRx:-0.06})],
   [.38,stand({...feet(0.1),...arms.hips,x:0.06,y:0.76,z:-0.07,tr:26,fRy:0.26,fRz:-0.2,fRx:-0.06})],[.5,stand({...feet(0.1),...arms.hips,x:0.06,tr:4,fRy:0.32,fRz:-0.14,fRx:-0.06})],
   [.53,stand({...feet(0.1),...arms.hips,x:0.06,tr:3,air:0.02,toes:24,fRy:0.34,fRz:-0.14,fRx:-0.06})],[.64,stand({...feet(0.1),...arms.hips,x:0.06,tr:2,air:1,toes:30,fRy:0.34,fRz:-0.14,fRx:-0.06})],
   [.75,stand({...feet(0.1),...arms.hips,x:0.06,tr:3,air:0.02,toes:10,fRy:0.34,fRz:-0.14,fRx:-0.06})],[.84,stand({...feet(0.1),...arms.hips,x:0.06,y:0.82,z:-0.05,tr:16,fRy:0.3,fRz:-0.16,fRx:-0.06})],
   [1,stand({...feet(0.1),...arms.hips,x:0.06,fRy:0.32,fRz:-0.14,fRx:-0.06})]]},
 drop_jump:{dur:3400,view:'side',props:['box','plates2'],devices:[],hud:'dj',zones:[both('calf'),both('achilles'),both('quad',{soft:true})],
  keys:[[0,stand({...feet(0.12,-0.62),...arms.hips,z:-0.62,y:STAND_Y+0.30,fLy:0.38,fRy:0.38})],[.16,stand({...feet(0.12,-0.62),...arms.hips,z:-0.62,y:STAND_Y+0.30,fLy:0.38,fRy:0.38})],
   [.24,stand({...feet(0.12,-0.62,-0.62),...arms.hips,z:-0.5,y:STAND_Y+0.30,fLy:0.40,fLz:-0.36,fRy:0.38,tr:4})],
   [.34,stand({...feet(0.12,-0.05),...arms.hips,z:-0.06,y:STAND_Y+0.10,fLy:0.18,fRy:0.18,toes:18,tr:4})],[.42,stand({...feet(0.12),...arms.hips,y:0.80,z:-0.05,tr:14})],
   [.5,stand({...feet(0.12),...arms.hips,tr:3})],[.53,stand({...feet(0.12),...arms.hips,tr:3,air:0.02,toes:24})],[.65,stand({...feet(0.12),...arms.hips,tr:2,air:1,toes:30})],
   [.77,stand({...feet(0.12),...arms.hips,tr:3,air:0.02,toes:10})],[.85,stand({...feet(0.12),...arms.hips,y:0.80,z:-0.05,tr:16})],[1,stand({...feet(0.12),...arms.hips})]]},
 lunge:{dur:6400,view:'sideFront',props:['humantrak'],devices:[],hud:'angle',track:['ankle','knee'],sides:[['L',0,.5],['R',.5,1]],zones:[each('calf',{active:true}),each('tib',{active:true,soft:true})],
  keys:[[0,stand({...arms.hips,...feet(0.1,0.22,-0.36),y:0.90,z:-0.07})],[.12,stand({...arms.hips,...feet(0.1,0.22,-0.36),y:0.90,z:-0.07})],[.3,stand({...arms.hips,...feet(0.1,0.22,-0.36),y:0.84,z:0.07,tr:4})],
   [.38,stand({...arms.hips,...feet(0.1,0.22,-0.36),y:0.84,z:0.07,tr:4})],[.5,stand({...arms.hips,...feet(0.1,0.22,-0.36),y:0.90,z:-0.07})],
   [.5001,stand({...arms.hips,...feet(0.1,-0.36,0.22),y:0.90,z:-0.07})],[.62,stand({...arms.hips,...feet(0.1,-0.36,0.22),y:0.90,z:-0.07})],[.8,stand({...arms.hips,...feet(0.1,-0.36,0.22),y:0.84,z:0.07,tr:4})],
   [.88,stand({...arms.hips,...feet(0.1,-0.36,0.22),y:0.84,z:0.07,tr:4})],[1,stand({...arms.hips,...feet(0.1,-0.36,0.22),y:0.90,z:-0.07})]]},
 hip_rot:{dur:7000,view:'front',props:['stool','humantrak'],devices:[],hud:'angle',track:['hip','knee'],sides:[['L',0,.5],['R',.5,1]],zones:[each('rotators',{active:true}),each('glute',{active:true,soft:true})],
  keys:[[0,{...STOOL,...arms.tableSide}],[.12,{...STOOL,...arms.tableSide,hrL:34}],[.22,{...STOOL,...arms.tableSide}],[.34,{...STOOL,...arms.tableSide,hrL:-30}],[.46,{...STOOL,...arms.tableSide}],
   [.5,{...STOOL,...arms.tableSide}],[.62,{...STOOL,...arms.tableSide,hrR:34}],[.72,{...STOOL,...arms.tableSide}],[.84,{...STOOL,...arms.tableSide,hrR:-30}],[.96,{...STOOL,...arms.tableSide}],[1,{...STOOL,...arms.tableSide}]]},
 squat:{dur:3600,view:'sideFront',props:['humantrak'],devices:[],hud:'angle',track:['knee','hip','ankle','trunk'],zones:[both('quad'),both('glute'),both('core',{soft:true})],
  keys:[[0,stand({...arms.forward,...feet(0.15)})],[.15,stand({...arms.forward,...feet(0.15)})],[.5,stand({...arms.forward,...feet(0.15),y:0.60,z:-0.16,tr:36})],[.62,stand({...arms.forward,...feet(0.15),y:0.60,z:-0.16,tr:36})],[1,stand({...arms.forward,...feet(0.15)})]]},
 ohs:{dur:3600,view:'sideFront',props:['humantrak'],devices:[],hud:'angle',track:['knee','hip','shoulder','trunk'],zones:[both('delt'),both('back',{soft:true}),both('glute'),both('calf',{soft:true})],
  keys:[[0,stand({...arms.overhead,...feet(0.15)})],[.15,stand({...arms.overhead,...feet(0.15)})],[.5,stand({...arms.overhead,...feet(0.15),y:0.64,z:-0.13,tr:26,sfL:150,sfR:150})],[.62,stand({...arms.overhead,...feet(0.15),y:0.64,z:-0.13,tr:26,sfL:150,sfR:150})],[1,stand({...arms.overhead,...feet(0.15)})]]},
 sl_squat:{dur:7000,view:'front',props:['humantrak'],devices:[],hud:'angle',track:['knee','hip'],sides:[['L',0,.5],['R',.5,1]],zones:[each('gmed',{active:true}),each('quad',{active:true})],
  keys:[[0,stand({...arms.hips,...feet(0.1),x:0.05,fRy:0.30,fRz:0.22,fRx:-0.08})],[.12,stand({...arms.hips,...feet(0.1),x:0.06,fRy:0.30,fRz:0.22,fRx:-0.08})],[.3,stand({...arms.hips,...feet(0.1),x:0.06,y:0.76,z:-0.07,tr:16,tl:-2,fRy:0.22,fRz:0.3,fRx:-0.06,vL:5})],
   [.38,stand({...arms.hips,...feet(0.1),x:0.06,y:0.76,z:-0.07,tr:16,tl:-2,fRy:0.22,fRz:0.3,fRx:-0.06,vL:5})],[.5,stand({...arms.hips,...feet(0.1),x:0.05,fRy:0.30,fRz:0.22,fRx:-0.08})],
   [.5001,stand({...arms.hips,...feet(0.1),x:-0.05,fLy:0.30,fLz:0.22,fLx:0.08})],[.62,stand({...arms.hips,...feet(0.1),x:-0.06,fLy:0.30,fLz:0.22,fLx:0.08})],[.8,stand({...arms.hips,...feet(0.1),x:-0.06,y:0.76,z:-0.07,tr:16,tl:2,fLy:0.22,fLz:0.3,fLx:0.06,vR:5})],
   [.88,stand({...arms.hips,...feet(0.1),x:-0.06,y:0.76,z:-0.07,tr:16,tl:2,fLy:0.22,fLz:0.3,fLx:0.06,vR:5})],[1,stand({...arms.hips,...feet(0.1),x:-0.05,fLy:0.30,fLz:0.22,fLx:0.08})]]},
 walk:{dur:1150,view:'walk',props:['walkway'],devices:[],hud:'gait',walk:true,zones:[both('hipflex',{soft:true}),both('quad',{soft:true}),both('calf',{soft:true})]},
 walk3d:{dur:1150,view:'walk',props:['walkway','humantrakSide'],devices:[],hud:'angle',walk:true,track:['knee','hip','ankle'],zones:[both('hipflex',{soft:true}),both('ham',{soft:true}),both('calf',{soft:true})]},
 chair30:{dur:2300,view:'sideFront',props:['chair','humantrak'],devices:[],hud:'count',track:['knee','hip'],zones:[both('quad'),both('glute')],
  keys:[[0,{...feet(0.12),...arms.crossed,y:0.50,z:-0.40,tr:4}],[.2,{...feet(0.12),...arms.crossed,y:0.53,z:-0.30,tr:40}],[.45,{...feet(0.12),...arms.crossed,y:STAND_Y,z:0,tr:3}],
   [.7,{...feet(0.12),...arms.crossed,y:0.54,z:-0.3,tr:34}],[1,{...feet(0.12),...arms.crossed,y:0.50,z:-0.40,tr:4}]]},
 idle:{dur:6000,view:'hero',props:[],devices:[],hud:null,zones:[],
  keys:[[0,stand({saL:10,saR:10,eL:14,eR:14})],[.5,stand({saL:11,saR:11,eL:16,eR:16,tr:0.6})],[1,stand({saL:10,saR:10,eL:14,eR:14})]]},
 map:{dur:7000,view:'map',props:[],devices:[],hud:null,zones:[],
  keys:[[0,stand({saL:16,saR:16,eL:10,eR:10,...feet(0.12)})],[.5,stand({saL:17,saR:17,eL:12,eR:12,...feet(0.12)})],[1,stand({saL:16,saR:16,eL:10,eR:10,...feet(0.12)})]]}
};
delete ANIM3D.sts30;
// Appui pied droit : miroir de l'appui gauche.
const mirror=q=>{const o={};for(const [k,v] of Object.entries(q)){
 if(/^f[LR][xyz]$/.test(k)){const side=k[1]==='L'?'R':'L',ax=k[2];o['f'+side+ax]=ax==='x'?-v:v;continue;}
 if(/[LR]$/.test(k)&&k.length>1&&!/^f/.test(k)){o[k.slice(0,-1)+(k.endsWith('L')?'R':'L')]=v;continue;}
 o[k]=(k==='x'||k==='tl')?-v:v;}return o;};
ANIM3D.sls_right={...ANIM3D.sls_left,props:['plate1R'],zones:[{m:'gmed',side:'R'},{m:'calf',side:'R'},{m:'tib',side:'R',soft:true}],keys:ANIM3D.sls_left.keys.map(([p,q])=>[p,mirror(q)])};
export {mirror};

// ── Caméras : position et cible (m) ──
export const VIEWS={
 front:{pos:[0.85,1.25,3.2],target:[0,0.92,0]},
 side:{pos:[3.0,1.3,1.4],target:[0,0.96,-0.12]},
 sideFront:{pos:[2.3,1.3,2.35],target:[0,0.9,0]},
 seatFront:{pos:[1.2,1.15,2.6],target:[0,0.76,0.1]},
 seatSide:{pos:[2.7,1.15,1.5],target:[0,0.76,0.1]},
 walk:{pos:[0.8,1.2,3.2],target:[0,0.9,0]},
 hero:{pos:[1.1,1.2,3.0],target:[0,0.9,0]},
 map:{pos:[0,1.05,3.2],target:[0,0.9,0]}
};

// ── Côté actif selon la phase ──
export function activeSide(anim,p){
 const A=typeof anim==='string'?ANIM3D[anim]:anim;if(!A?.sides)return null;
 for(const [s,a,b] of A.sides)if(p>=a&&p<b)return s;return A.sides[A.sides.length-1][0];
}
// Intensité de l'effort isométrique sur la demi-phase active (montée, plateau, relâchement).
export function effort(anim,p){
 const A=typeof anim==='string'?ANIM3D[anim]:anim;if(!A?.sides)return 1;
 const s=A.sides.find(([,a,b])=>p>=a&&p<b)||A.sides[0];const t=(p-s[1])/(s[2]-s[1]);
 if(t<0.08)return 0;if(t<0.3)return ease((t-0.08)/0.22);if(t<0.72)return 1;if(t<0.86)return 1-ease((t-0.72)/0.14);return 0;
}

// ── Images clés ──
export function sample(keys,p){
 if(p<=keys[0][0])return {...keys[0][1]};
 for(let i=0;i<keys.length-1;i++){
  const [p0,a]=keys[i],[p1,b]=keys[i+1];
  if(p>=p0&&p<=p1){
   const t=ease((p-p0)/Math.max(1e-6,p1-p0)),o={};
   for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
    const x=a[k]??b[k]??0,y=b[k]??a[k]??0;
    o[k]=typeof x==='number'&&typeof y==='number'?lerp(x,y,t):(t<.5?x:y);
   }
   return o;
  }
 }
 return {...keys[keys.length-1][1]};
}
export function blend(a,b,t){
 const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]??0,y=b[k]??0;o[k]=typeof x==='number'&&typeof y==='number'?lerp(x,y,t):(t<.5?a[k]:b[k]);}return o;
}
// Pose de marche (phase 0..1) : jambes en cinématique directe, bassin calé sur le pied d'appui.
export function walkPose(p){
 const a=gaitLeg(p),b=gaitLeg(p+0.5);const rad=d=>d*Math.PI/180;
 const h=l=>BODY.thigh*Math.cos(rad(l.hf))+BODY.shin*Math.cos(rad(l.hf-l.k));
 const sw=16*Math.cos(p*Math.PI*2);
 return {walk:1,y:BODY.ankleH+Math.max(h(a),h(b)),tr:4,hfL:a.hf,kL:a.k,hfR:b.hf,kR:b.k,stL:a.stance?1:0,stR:b.stance?1:0,
  sfL:-sw,sfR:sw,saL:7,saR:7,eL:18,eR:18};
}
// Pose d'une animation à la phase p (0..1). air (0..1) est mis à l'échelle de la hauteur de saut saisie (m).
export function poseAt(id,p,{jumpM=0.3}={}){
 const A=ANIM3D[id]||ANIM3D.idle;
 if(A.walk)return walkPose(p);
 const q=sample(A.keys,p);
 if(q.air)q.air*=jumpM;
 if(A.eyes===0)q.eyes=0;
 return q;
}

// ── Cinématique inverse d'une jambe (repère du bassin) ──
// H : hanche (x,y,z), A : cheville visée. Rend abduction (rz), flexion de hanche et du genou (degrés).
export function legIK(H,A,th=BODY.thigh,sh=BODY.shin){
 const vx=A[0]-H[0],vy=A[1]-H[1],vz=A[2]-H[2];
 const ab=Math.atan2(vx,-vy);const r=Math.hypot(vx,vy);
 let d=Math.hypot(r,vz);d=Math.min(d,th+sh-1e-4);d=Math.max(d,Math.abs(th-sh)+1e-3);
 const phi=Math.atan2(vz,r);
 const beta=Math.acos(Math.max(-1,Math.min(1,(th*th+d*d-sh*sh)/(2*th*d))));
 const gamma=Math.acos(Math.max(-1,Math.min(1,(th*th+sh*sh-d*d)/(2*th*sh))));
 const deg=x=>x*180/Math.PI;
 return {ab:deg(ab),hf:deg(phi+beta),k:deg(Math.PI-gamma)};
}

// ── Courbes du panneau de données (synchronisées avec l'animation) ──
const bump=(t,c,w)=>Math.exp(-((t-c)*(t-c))/(2*w*w));
// Force verticale / poids du corps au cours d'un CMJ (phase de l'animation cmj). peak : pic de propulsion (× poids).
export function cmjForce(p,peak=2.3){
 if(p<0.2)return 1;
 if(p<0.53){const unweight=-0.55*bump(p,0.27,0.035),brake=(peak-1)*bump(p,0.43,0.045)+0.4*bump(p,0.37,0.03);return Math.max(0,1+unweight+brake);}
 if(p<0.75)return 0;
 if(p<0.95)return 1+2.6*bump(p,0.785,0.02)+0.5*bump(p,0.83,0.03)-0.15*bump(p,0.9,0.03);
 return 1;
}
// Drop jump : réception (contact) puis rebond. contact : temps de contact (s) relatif à la phase de l'animation.
export function djForce(p,peak=3.4){
 if(p<0.34)return 0;
 if(p<0.53)return Math.max(0,peak*Math.sin(Math.PI*(p-0.34)/0.19)*(0.85+0.15*Math.sin(Math.PI*(p-0.34)/0.095)));
 if(p<0.77)return 0;
 if(p<0.95)return 1+2.8*bump(p,0.8,0.02)+0.5*bump(p,0.85,0.03);
 return 1;
}
// Lever de chaise sur plateformes : force / poids.
export function stsForce(p){
 if(p<0.14||p>0.92)return 0.25;
 if(p<0.48)return 0.25+0.95*ease((p-0.14)/0.34)+0.35*bump(p,0.36,0.05);
 if(p<0.62)return 1;
 return 1-0.75*ease((p-0.62)/0.3)+0.18*bump(p,0.78,0.05);
}
// Trajectoire du centre de pression (mm), amplitudes ML et AP saisies (pleine étendue).
export function copPoint(t,ml=12,ap=18){
 const x=0.5*ml*(0.62*Math.sin(t*1.7)+0.28*Math.sin(t*4.3+1.1)+0.1*Math.sin(t*9.1+0.4));
 const y=0.5*ap*(0.6*Math.sin(t*1.3+0.7)+0.3*Math.sin(t*3.7+2.1)+0.1*Math.sin(t*8.3+1.7));
 return [x,y];
}

// ── Données de chaque test → éléments de la simulation ──
// columns : force gauche/droite en colonnes 3D · arcs : angles saisis aux articulations · apex : hauteur de saut ·
// cop : stabilogramme · load : répartition gauche/droite · hold : chrono d'appui · speed : vitesse de marche.
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
export function dataView(stepId,v={}){
 const n=k=>num(v[k]);
 const pair=(l,r,unit,label)=>({L:n(l),R:n(r),unit,label});
 switch(stepId){
  case 'dynamo_grip':return {columns:pair('grip_left_n','grip_right_n','N','Préhension')};
  case 'dynamo_knee_ext':return {columns:pair('knee_ext_left_n','knee_ext_right_n','N','Extension de genou')};
  case 'dynamo_knee_flex':return {columns:pair('knee_flex_left_n','knee_flex_right_n','N','Flexion de genou')};
  case 'dynamo_hip_abd':return {columns:pair('hip_abd_left_n','hip_abd_right_n','N','Abduction de hanche')};
  case 'dynamo_hip_flex':return {columns:pair('hip_flex_left_n','hip_flex_right_n','N','Flexion de hanche')};
  case 'dynamo_elbow_flex':return {columns:pair('elbow_flex_left_n','elbow_flex_right_n','N','Flexion du coude')};
  case 'ht_dorsiflexion':return {arcs:[{j:'ankleL',kind:'shin',value:n('ht_df_left_deg'),label:'Dorsiflexion G'},{j:'ankleR',kind:'shin',value:n('ht_df_right_deg'),label:'Dorsiflexion D'}],trace:{j:'shin',unit:'°',ref:[n('ht_df_left_deg'),n('ht_df_right_deg')],label:'Dorsiflexion (angle du tibia)'}};
  case 'ht_hip_rotation':return {arcs:[{j:'kneeL',kind:'rot',value:n('ht_hip_ir_left_deg'),label:'RI G'},{j:'kneeR',kind:'rot',value:n('ht_hip_ir_right_deg'),label:'RI D'}],
   extra:[['RE G',n('ht_hip_er_left_deg'),'°'],['RE D',n('ht_hip_er_right_deg'),'°']],trace:{j:'hiprot',unit:'°',ref:[n('ht_hip_ir_left_deg'),n('ht_hip_ir_right_deg')],label:'Rotation de hanche'}};
  case 'ht_squat':return {arcs:[{j:'kneeL',kind:'knee',value:n('sq_knee_left_deg'),label:'Genou G'},{j:'kneeR',kind:'knee',value:n('sq_knee_right_deg'),label:'Genou D'},{j:'trunk',kind:'trunk',value:n('sq_trunk_deg'),label:'Tronc'}],
   extra:[['Valgus G',n('sq_valgus_left_deg'),'°'],['Valgus D',n('sq_valgus_right_deg'),'°']],trace:{j:'knee',unit:'°',ref:[n('sq_knee_left_deg'),n('sq_knee_right_deg')],label:'Flexion du genou'}};
  case 'ht_overhead_squat':return {arcs:[{j:'kneeL',kind:'knee',value:n('ohs_knee_left_deg'),label:'Genou G'},{j:'kneeR',kind:'knee',value:n('ohs_knee_right_deg'),label:'Genou D'},{j:'trunk',kind:'trunk',value:n('ohs_trunk_deg'),label:'Tronc'}],
   extra:[['Épaules',n('ohs_shoulder_deg'),'°'],['Valgus G',n('ohs_valgus_left_deg'),'°'],['Valgus D',n('ohs_valgus_right_deg'),'°']],trace:{j:'knee',unit:'°',ref:[n('ohs_knee_left_deg'),n('ohs_knee_right_deg')],label:'Flexion du genou'}};
  case 'ht_single_leg_squat':return {arcs:[{j:'kneeL',kind:'knee',value:n('slsq_knee_left_deg'),label:'Genou G'},{j:'kneeR',kind:'knee',value:n('slsq_knee_right_deg'),label:'Genou D'}],
   extra:[['Valgus G',n('slsq_valgus_left_deg'),'°'],['Valgus D',n('slsq_valgus_right_deg'),'°'],['Bassin G',n('slsq_pelvis_left_deg'),'°'],['Bassin D',n('slsq_pelvis_right_deg'),'°']],trace:{j:'knee',unit:'°',ref:[n('slsq_knee_left_deg'),n('slsq_knee_right_deg')],label:'Flexion du genou'}};
  case 'ht_gait':return {arcs:[{j:'kneeL',kind:'knee',value:n('htg_knee_left_deg'),label:'Genou G'},{j:'kneeR',kind:'knee',value:n('htg_knee_right_deg'),label:'Genou D'}],
   extra:[['Ext. hanche G',n('htg_hip_ext_left_deg'),'°'],['Ext. hanche D',n('htg_hip_ext_right_deg'),'°']],trace:{j:'knee',unit:'°',ref:[n('htg_knee_left_deg'),n('htg_knee_right_deg')],label:'Flexion du genou en marche'}};
  case 'anthropometry':return {mass:n('body_mass_kg'),height:n('height_cm'),extra:[['Tour de taille',n('waist_cm'),'cm'],['Masse grasse',n('body_fat_pct'),'%'],['Muscle',n('muscle_mass_kg'),'kg']]};
  // v4.0.0 : nouvelles mesures, affichées en valeurs à côté de la silhouette.
  case 'blood_panel':return {extra:[['ApoB',n('bio_apob_gl'),'g/L'],['HbA1c',n('bio_hba1c_pct'),'%'],['CRP us',n('bio_crp_mgl'),'mg/L'],['Vit. D',n('bio_vitd_ngml'),'ng/mL']]};
  case 'vitals':return {extra:[['Systolique',n('bp_sys_mmhg'),'mmHg'],['Diastolique',n('bp_dia_mmhg'),'mmHg'],['FC repos',n('hr_rest_bpm'),'bpm'],['SpO₂',n('spo2_pct'),'%']]};
  case 'visia_skin':return {extra:[['Taches',n('visia_spots_pct'),'c.'],['Rides',n('visia_wrinkles_pct'),'c.'],['Texture',n('visia_texture_pct'),'c.'],['Âge de peau',n('visia_skin_age'),'ans']]};
  case 'ht_posture':return {extra:[['Épaules',n('htp_shoulder_tilt_deg'),'°'],['Bassin',n('htp_pelvis_tilt_deg'),'°'],['Tronc',n('htp_trunk_lean_deg'),'°']]};
  case 'ht_tandem':return {extra:[['Semi-tandem',n('semi_tandem_s'),'s'],['Tandem',n('tandem_s'),'s']]};
  case 'sts_5x':return {extra:[['5 levers',n('sts5_time_s'),'s']]};
  case 'tug':return {extra:[['Timed Up and Go',n('tug_s'),'s']]};
  case 'fd_quiet_stand':return {cop:{ml:n('fd_qs_cop_ml_mm'),ap:n('fd_qs_cop_ap_mm'),vel:n('fd_qs_velocity_mms')},load:{pct:n('fd_qs_asym_pct'),side:v.fd_qs_asym_side||null}};
  case 'fd_quiet_stand_ec':return {cop:{ml:n('fd_qsec_cop_ml_mm'),ap:n('fd_qsec_cop_ap_mm'),vel:n('fd_qsec_velocity_mms')}};
  case 'fd_sts':return {load:{pct:n('fd_sts_asym_pct'),side:v.fd_sts_asym_side||null},sts:n('fd_sts_time_to_stand_s')};
  case 'unipodal_left':return {hold:{side:'L',s:n('sls_left_hold_s')},cop:{ml:n('sls_left_cop_ml_mm'),ap:n('sls_left_cop_ap_mm'),vel:n('sls_left_velocity_mms')}};
  case 'unipodal_right':return {hold:{side:'R',s:n('sls_right_hold_s')},cop:{ml:n('sls_right_cop_ml_mm'),ap:n('sls_right_cop_ap_mm'),vel:n('sls_right_velocity_mms')}};
  case 'fd_cmj':return {apex:n('cmj_height_cm'),power:n('cmj_peak_power_wkg'),load:{pct:n('cmj_asym_pct'),side:null},extra:[['Puissance',n('cmj_peak_power_wkg'),'W/kg'],['RSI mod.',n('cmj_rsimod'),'m/s']]};
  case 'fd_sl_jump':return {columns:pair('slj_left_cm','slj_right_cm','cm','Saut sur une jambe'),apex:Math.max(n('slj_left_cm')||0,n('slj_right_cm')||0)||null};
  case 'fd_drop_jump':return {apex:n('dj_height_cm'),extra:[['RSI',n('dj_rsi'),'m/s'],['Contact',n('dj_contact_ms'),'ms'],['Box',num(Number(v.dj_box))||null,'cm']]};
  case 'gait_4m':{const t=[n('gait_4m_s_1'),n('gait_4m_s_2')].filter(x=>x&&x>0);const best=t.length?Math.min(...t):null;const fast=n('gait_4m_fast_s');
   return {speed:best?4/best:null,best,...(fast&&fast>0?{extra:[['Allure rapide',Math.round(400/fast)/100,'m/s']]}:{})};}
  case 'sts':return {reps:n('__count')};
  default:return {};
 }
}
