// Marche simulée, vue par un iPad posé à 3,2 m (KŌMØ PULSE · 13/12/2026).
// Sert à deux choses : vérifier le moteur d'analyse (scripts/gait-video-qa.mjs) sur des marches dont on connaît
// les vraies valeurs, et faire une démonstration sur la page « Marche » sans patient ni caméra.
// Le corps est construit en 3D (pieds posés au sol, jambes par cinématique inverse, tronc, tête, bras), puis
// projeté comme le fait une caméra (perspective, hauteur de l'objectif), avec du bruit de détection, une moins
// bonne visibilité du côté éloigné et des inversions gauche / droite comme celles du détecteur.

const DEG=Math.PI/180;
function rng(seed){let a=seed>>>0||1;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function gauss(r){let u=0,v=0;while(u===0)u=r();while(v===0)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const minJerk=s=>s<=0?0:s>=1?1:s*s*s*(10-15*s+6*s*s);
// Profil de vitesse du pied en oscillation : départ et arrivée francs (vitesse ∝ √sin), comme la marche réelle.
const SWING=(()=>{const n=2000,c=new Float64Array(n+1);let acc=0;for(let i=1;i<=n;i++){acc+=Math.sqrt(Math.sin(Math.PI*(i-0.5)/n));c[i]=acc;}for(let i=0;i<=n;i++)c[i]/=acc;return c;})();
const swingX=s=>{if(s<=0)return 0;if(s>=1)return 1;const x=s*2000,i=Math.floor(x),u=x-i;return SWING[i]+(SWING[Math.min(2000,i+1)]-SWING[i])*u;};

export const SYNTH_DEFAULTS={
 width:1920,height:1080,fps:60,distance_m:3.2,cam_height_m:0.95,hfov_deg:64,
 height_cm:175,speed_ms:1.30,cadence_spm:110,step_ratio_lr:1.0,stance_pct:61,
 passes:6,stand_s:3,turn_s:1.5,noise_near_px:2,noise_far_px:4,
 swap_rate_hz:0.6,swap_max_frames:4,flip_pass_labels:false,
 path_offset_m:0,diagonal_m:0,mirrored:false,markers_m:3.0,
 trunk_lean_deg:3,head_forward_deg:14,arm_swing_deg:{left:32,right:32},seed:7
};

// Squelette d'un instant, repère local : u vers l'avant, y vers le haut, l vers la droite du patient.
function body(o,dims){
 const {thigh,shank}=dims;
 const ik=(hip,ankle)=>{const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
  if(d>=thigh+shank-1e-9)return [hip[0]+ux*thigh,hip[1]+uy*thigh];
  const a=Math.acos((thigh*thigh+d*d-shank*shank)/(2*thigh*d));
  return [hip[0]+thigh*(ux*Math.cos(a)-uy*Math.sin(a)),hip[1]+thigh*(ux*Math.sin(a)+uy*Math.cos(a))];};
 const out={};
 for(const side of ['left','right']){
  const f=o.feet[side];
  const heel=f.heel,th=f.pitch;
  const toe=[heel[0]+dims.foot*Math.cos(th),heel[1]+dims.foot*Math.sin(th)];
  const ankle=[heel[0]+dims.ax*Math.cos(th)-dims.ay*Math.sin(th),heel[1]+dims.ax*Math.sin(th)+dims.ay*Math.cos(th)];
  const hip=o.pelvis,knee=ik(hip,ankle);
  const psi=o.arm[side];
  const sh=[o.thorax[0],o.thorax[1]];
  const elbow=[sh[0]+dims.upper*Math.sin(psi),sh[1]-dims.upper*Math.cos(psi)];
  const wrist=[elbow[0]+dims.fore*Math.sin(psi+20*DEG),elbow[1]-dims.fore*Math.cos(psi+20*DEG)];
  out[side]={hip,knee,ankle,heel,toe,shoulder:sh,elbow,wrist,ear:o.ear};
 }
 out.nose=[o.ear[0]+0.09,o.ear[1]-0.01];
 return out;
}

// Pied pendant un cycle : contact du talon (pointe relevée), pied à plat, décollement du talon (pivot sur
// l'avant du pied), décollement des orteils, oscillation jusqu'au contact suivant.
function footAt(t,contacts,T,stance,dims){
 let k=-1;for(let i=0;i<contacts.length;i++)if(contacts[i].t<=t)k=i;
 const thIC=18*DEG,thTO=-50*DEG,ff=0.08*T,ho=0.36*T;
 const stanceAt=(c,tt)=>{const d=tt-c.t;
  if(d<ff){const s=minJerk(d/ff);return {heel:[c.x,0],pitch:thIC*(1-s)};}
  if(d<ho)return {heel:[c.x,0],pitch:0};
  const s=minJerk((d-ho)/(stance-ho)),p=thTO*s,toeX=c.x+dims.foot;
  return {heel:[toeX-dims.foot*Math.cos(p),-dims.foot*Math.sin(p)],pitch:p};};
 if(k<0){const c=contacts[0];return stanceAt(c,c.t);}
 const c=contacts[k];
 if(t-c.t<stance)return stanceAt(c,t);
 const n=contacts[k+1];
 if(!n)return stanceAt(c,c.t+stance-1e-9);
 const a=stanceAt(c,c.t+stance-1e-9),s=(t-c.t-stance)/(n.t-c.t-stance);
 const x=a.heel[0]+(n.x-a.heel[0])*swingX(s);
 const y=a.heel[1]*(1-minJerk(s))+dims.clear*Math.pow(Math.sin(Math.PI*Math.min(1,s*1.15)),1.4);
 const pitch=a.pitch+(thIC-a.pitch)*minJerk(s);
 return {heel:[x,y],pitch};
}

export function synthWalk(options={}){
 const o={...SYNTH_DEFAULTS,...options,arm_swing_deg:{...SYNTH_DEFAULTS.arm_swing_deg,...(options.arm_swing_deg||{})}};
 const R=rng(o.seed);
 const Hm=o.height_cm/100,k=Hm/1.75;
 const dims={thigh:0.245*Hm,shank:0.246*Hm,foot:0.19*k,ax:0.055*k,ay:0.075*k,upper:0.30*k,fore:0.26*k,
  trunk:0.30*Hm,neck:0.22*k,clear:0.07*k};
 const lateral={hip:.085,knee:.075,ankle:.065,heel:.06,toe:.075,shoulder:.17,elbow:.19,wrist:.2,ear:.07};
 const T=120/o.cadence_spm,stride=o.speed_ms*T,stance=o.stance_pct/100*T;
 const stepL=stride*o.step_ratio_lr/(1+o.step_ratio_lr),stepR=stride-stepL; // pas gauche = talon D → talon G
 const f=(o.width/2)/Math.tan(o.hfov_deg*DEG/2);
 const frames=[],truth={events:[],passes:[],static:null};
 const dt=1/o.fps;let t=0;
 const project=(X,Y,Z)=>{let x=o.width/2+f*X/Z;if(o.mirrored)x=o.width-x;return [x,o.height/2-f*(Y-o.cam_height_m)/Z];};
 const emit=(pose,dir,depth0,labelFlip,visFar,swap)=>{
  // pose : squelette local ; dir : +1 vers la droite de l'image ; depth0 : profondeur du plan médian.
  const lm=new Array(33).fill(null).map(()=>({x:0,y:0,z:0,visibility:0}));
  const put=(idx,pt,lat,isNear,u0)=>{
   const X=dir*(pt[0]+u0),Z=depth0-dir*lat;
   const [px,py]=project(X,pt[1],Z);
   const sig=isNear?o.noise_near_px:o.noise_far_px;
   lm[idx]={x:(px+sig*gauss(R))/o.width,y:(py+sig*gauss(R))/o.height,z:(Z-depth0)*f/(o.distance_m*o.width),
    visibility:isNear?0.93+0.06*R():visFar+0.15*(R()-0.5)};
  };
  const near=dir>0?'right':'left';
  const map={left:{hip:23,knee:25,ankle:27,heel:29,toe:31,shoulder:11,elbow:13,wrist:15,ear:7},
   right:{hip:24,knee:26,ankle:28,heel:30,toe:32,shoulder:12,elbow:14,wrist:16,ear:8}};
  for(const side of ['left','right']){
   const sgn=side==='right'?1:-1,isNear=side===near;
   for(const [name,idx] of Object.entries(map[side])){
    const legPart=['hip','knee','ankle','heel','toe'].includes(name);
    const lab=legPart&&(swap!==labelFlip)?map[side==='left'?'right':'left'][name]:idx;
    put(lab,pose.body[side][name],sgn*lateral[name]*k,isNear,pose.u0);
   }
  }
  put(0,pose.body.nose,0,true,pose.u0);
  return lm;
 };
 const inView=(u,dir,depth0)=>{const X=dir*u,[px]=project(X,0.9,depth0);return px>-0.02*o.width&&px<1.02*o.width;};
 // ── Debout, immobile, de profil (regard vers la droite de l'image) ──
 const standDepth=o.distance_m+o.path_offset_m;
 const standPose=()=>{
  const sway=0.004*gauss(R);
  const ankleX=0,hipX=ankleX+(dims.thigh+dims.shank)*Math.sin(2*DEG)+sway;
  const heelX=ankleX-dims.ax;
  const pelvis=[hipX,dims.thigh+dims.shank+dims.ay-0.0015];
  const thorax=[pelvis[0]+dims.trunk*Math.sin(o.trunk_lean_deg*DEG),pelvis[1]+dims.trunk*Math.cos(o.trunk_lean_deg*DEG)];
  const ear=[thorax[0]+dims.neck*Math.sin(o.head_forward_deg*DEG),thorax[1]+dims.neck*Math.cos(o.head_forward_deg*DEG)];
  const feet={left:{heel:[heelX,0],pitch:0},right:{heel:[heelX,0],pitch:0}};
  return {u0:0,body:body({pelvis,thorax,ear,feet,arm:{left:0,right:0}},dims)};
 };
 if(o.stand_s>0){
  for(;t<o.stand_s;t+=dt)frames.push({t:+t.toFixed(5),lm:emit(standPose(),1,standDepth,false,0.7,false)});
  // Vérité : mêmes définitions que l'outil photo, côté proche (droit), sans bruit.
  const p=standPose().body.right,facing=1;
  const lean=(a,b)=>Math.atan2((b[0]-a[0])*facing,b[1]-a[1])/DEG;
  const ang=(a,b,c)=>{const v1=[a[0]-b[0],a[1]-b[1]],v2=[c[0]-b[0],c[1]-b[1]];return Math.acos((v1[0]*v2[0]+v1[1]*v2[1])/(Math.hypot(...v1)*Math.hypot(...v2)))/DEG;};
  truth.static={pp_head_forward_deg:lean(p.shoulder,p.ear),pp_trunk_lean_deg:lean(p.hip,p.shoulder),pp_hip_shift_deg:lean(p.ankle,p.hip),
   pp_knee_flex_deg:180-ang(p.hip,p.knee,p.ankle),pp_global_lean_deg:lean(p.ankle,p.ear),side:'right'};
  for(const e of Array.from({length:Math.round(o.turn_s*o.fps)}))frames.push({t:+(t+=dt).toFixed(5),lm:null});
 }
 // ── Passages ──
 const half=o.distance_m*Math.tan(o.hfov_deg*DEG/2)+1.2;
 for(let p=0;p<o.passes;p++){
  const dir=p%2===0?1:-1;
  const firstSide=R()<0.5?'right':'left';
  const depthAt=u=>o.distance_m+o.path_offset_m+o.diagonal_m*u/4;
  // Contacts : le premier pied pose le talon en u0 ; temps du cycle local.
  const startU=-half-2*stride;
  const contacts={left:[],right:[]};
  let x=startU,tt=0,side=firstSide;
  while(x<half+2*stride){contacts[side].push({t:tt,x});const step=side==='right'?stepL:stepR;
   side=side==='right'?'left':'right';x+=step;tt+=T/2;}
  const delta=0.45*stride/2;
  const pelvisX=tl=>startU-delta+o.speed_ms*tl+0.01*Math.sin(4*Math.PI*tl/T);
  // Hauteur du bassin : jambe d'appui principale (dernier contact), flexion de genou d'appui imposée.
  const lastContact=tl=>{let best=null;for(const s of ['left','right'])for(const c of contacts[s])if(c.t<=tl&&(!best||c.t>best.c.t))best={s,c};return best;};
  const stanceKnee=ph=>ph<0.3?5+13*Math.sin(Math.PI*ph/0.3)**2:5;
  const pelvisY=tl=>{const lc=lastContact(tl);if(!lc)return dims.thigh+dims.shank;
   const ft=footAt(tl,contacts[lc.s],T,stance,dims);
   const ank=[ft.heel[0]+dims.ax*Math.cos(ft.pitch)-dims.ay*Math.sin(ft.pitch),ft.heel[1]+dims.ax*Math.sin(ft.pitch)+dims.ay*Math.cos(ft.pitch)];
   const ph=(tl-lc.c.t)/T,phi=stanceKnee(ph)*DEG;
   const d=Math.sqrt(dims.thigh**2+dims.shank**2+2*dims.thigh*dims.shank*Math.cos(phi));
   const dx=pelvisX(tl)-ank[0];return ank[1]+Math.sqrt(Math.max(0.01,d*d-dx*dx));};
  // Lissage de la hauteur du bassin (passage d'une jambe d'appui à l'autre).
  const pyS=tl=>(pelvisY(tl-0.03)+pelvisY(tl)+pelvisY(tl+0.03))/3;
  const tEnd=(2*half+4*stride)/o.speed_ms;
  const flip=!!o.flip_pass_labels&&p%2===1;
  let swapLeft=0;const passFrames=[];
  for(let tl=0;tl<tEnd;tl+=dt){
   const px=pelvisX(tl),u=px;
   const depth=depthAt(u);
   if(!inView(u,dir,depth)){continue;}
   const lean=o.trunk_lean_deg+1*Math.sin(4*Math.PI*tl/T);
   const pelvis=[px,pyS(tl)];
   const thorax=[pelvis[0]+dims.trunk*Math.sin(lean*DEG),pelvis[1]+dims.trunk*Math.cos(lean*DEG)];
   const ear=[thorax[0]+dims.neck*Math.sin(o.head_forward_deg*DEG),thorax[1]+dims.neck*Math.cos(o.head_forward_deg*DEG)];
   const feet={left:footAt(tl,contacts.left,T,stance,dims),right:footAt(tl,contacts.right,T,stance,dims)};
   // Bras : chaque bras avance avec la jambe opposée.
   const tR=contacts.right[0].t,ph=2*Math.PI*(tl-tR)/T;
   const arm={right:-o.arm_swing_deg.right/2*DEG*Math.cos(ph),left:o.arm_swing_deg.left/2*DEG*Math.cos(ph)};
   const b=body({pelvis,thorax,ear,feet,arm},dims);
   // Recentrage : la scène place le patient sur l'axe de la caméra (u = 0 au milieu du champ).
   if(swapLeft<=0&&R()<o.swap_rate_hz/o.fps)swapLeft=1+Math.floor(R()*o.swap_max_frames);
   const swapped=swapLeft>0;if(swapLeft>0)swapLeft--;
   passFrames.push({tl,lm:emit({u0:0,body:b},dir,depth,flip,0.7,swapped),truthBody:b});
  }
  if(!passFrames.length)continue;
  const t0=t+dt-passFrames[0].tl;
  for(const fr of passFrames)frames.push({t:+(t0+fr.tl).toFixed(5),lm:fr.lm});
  // Événements vrais visibles (temps absolus).
  const tFirst=t0+passFrames[0].tl,tLast=t0+passFrames[passFrames.length-1].tl;
  for(const s of ['left','right'])for(const c of contacts[s]){
   const hs=t0+c.t,to=t0+c.t+stance;
   if(hs>=tFirst&&hs<=tLast)truth.events.push({side:s,type:'hs',t:hs,pass:p});
   if(to>=tFirst&&to<=tLast)truth.events.push({side:s,type:'to',t:to,pass:p});
  }
  truth.passes.push({dir:dir>0?'right':'left',near:dir>0?'right':'left',t0:tFirst,t1:tLast,
   cycles:trueCycles(passFrames,contacts,dir>0?'right':'left',T,stance,t0,dims)});
  t=tLast;
  for(let i=0;i<Math.round(o.turn_s*o.fps);i++)frames.push({t:+(t+=dt).toFixed(5),lm:null});
 }
 // Repères au sol : sur la ligne de marche (plan médian), à ± markers_m / 2 de l'axe de la caméra.
 const mk=u=>{const [x,y]=project(u,0,o.distance_m);return {x:x/o.width,y:y/o.height};};
 const markers={a:mk(-o.markers_m/2),b:mk(o.markers_m/2),meters:o.markers_m};
 truth.spatiotemporal={speed_ms:o.speed_ms,cadence_spm:o.cadence_spm,stride_time_s:T,stride_length_m:stride,
  step_length_m:{left:stepL,right:stepR},stance_pct:o.stance_pct,double_support_pct:2*(o.stance_pct-50),swing_pct:100-o.stance_pct};
 truth.kinematics=summarizeTruth(truth.passes);
 return {input:{width:o.width,height:o.height,frames},markers,truth,options:o};
}

// Angles vrais (sans bruit, plan sagittal) avec les définitions du moteur, cycle par cycle du côté proche.
function trueCycles(passFrames,contacts,near,T,stance,t0,dims){
 const out=[];
 const hs=contacts[near].map(c=>c.t);
 const ang=(a,b)=>Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])/DEG;
 for(let i=0;i+1<hs.length;i++){
  const a=hs[i],b=hs[i+1];
  const fr=passFrames.filter(f=>f.tl>=a&&f.tl<=b);
  if(fr.length<0.95*(b-a)*60||fr[0].tl-a>0.03||b-fr[fr.length-1].tl>0.03)continue;
  const knee=[],hip=[],thigh=[],ankle=[],shoulder=[];
  for(const f of fr){const B=f.truthBody,s=B[near];
   const th=[s.knee[0]-s.hip[0],s.knee[1]-s.hip[1]],sk=[s.ankle[0]-s.knee[0],s.ankle[1]-s.knee[1]];
   const pel=s.hip,tho=s.shoulder,down=[pel[0]-tho[0],pel[1]-tho[1]];
   knee.push(-ang(th,sk));hip.push(ang(down,th));thigh.push(Math.atan2(th[0],-th[1])/DEG);
   const shUp=[s.knee[0]-s.ankle[0],s.knee[1]-s.ankle[1]];
   ankle.push(Math.atan2(shUp[0],shUp[1])/DEG+Math.atan2(s.toe[1]-s.heel[1],s.toe[0]-s.heel[0])/DEG);
   shoulder.push(ang(down,[s.elbow[0]-s.shoulder[0],s.elbow[1]-s.shoulder[1]]));
  }
  const pick=(arr,p0,p1)=>arr.filter((_,j)=>{const p=100*(fr[j].tl-a)/(b-a);return p>=p0&&p<=p1;});
  out.push({t0:t0+a,t1:t0+b,peaks:{knee_ic:knee[0],knee_swing_max:Math.max(...pick(knee,55,100)),knee_stance_min:Math.min(...pick(knee,20,55)),
   knee_lr_max:Math.max(...pick(knee,0,25)),hip_max_ext:-Math.min(...pick(hip,30,75)),hip_max_flex:Math.max(...hip),
   thigh_max_flex:Math.max(...thigh),thigh_max_ext:-Math.min(...pick(thigh,30,75)),
   ankle_df_max:Math.max(...pick(ankle,10,55)),ankle_pf_max:-Math.min(...pick(ankle,50,80)),
   arm_rom:Math.max(...shoulder)-Math.min(...shoulder)}});
 }
 return out;
}
function summarizeTruth(passes){
 const out={left:{},right:{}};
 for(const side of ['left','right']){
  const cyc=passes.filter(p=>p.near===side).flatMap(p=>p.cycles);
  if(!cyc.length)continue;
  for(const k of Object.keys(cyc[0].peaks))out[side][k]=cyc.reduce((a,c)=>a+c.peaks[k],0)/cyc.length;
  out[side].n=cyc.length;
 }
 return out;
}
