// Analyse vidéo de la marche et de la posture dynamique (KŌMØ PULSE · 13/12/2026).
// Une seule caméra (iPad), de profil, à 3,2 m de la ligne de marche. Entrée : les points du corps (BlazePose,
// 33 points, coordonnées normalisées) détectés image par image sur l'iPad. Aucune image n'est utilisée ici :
// ce module est du calcul pur, testé en Node sur des marches simulées dont on connaît les vraies valeurs.
//
// Chaîne de calcul :
//  1. axe de marche (repères au sol, sinon trajectoire du bassin) et échelle en mètres (repères au sol, sinon taille) ;
//  2. découpage en passages (un aller ou un retour dans le champ), immobilité de profil pour la posture statique ;
//  3. correction des inversions gauche / droite du détecteur (continuité, Viterbi d'ordre 2) ;
//  4. côté proche de la caméra (profondeur, visibilité, taille apparente) puis côté anatomique (sens de marche) ;
//  5. coordonnées métriques corrigées de la perspective (côté proche à D − demi-largeur, côté éloigné à D + …),
//     rééchantillonnage à 60 Hz, filtre de Butterworth passe-bas 6 Hz sans déphasage ;
//  6. contacts du talon et décollements des orteils (Zeni et al., Gait Posture 2008) ;
//  7. paramètres spatio-temporels, cinématique sagittale du côté proche, posture dynamique, contrôles de qualité.
//
// Ce que la mesure est, et n'est pas : des paramètres spatio-temporels quantifiés et une cinématique sagittale
// 2D indicative. Pas de 3D, pas de forces, pas d'EMG : ce n'est pas une analyse quantifiée de laboratoire complète.
// Validation à faire contre une référence (chronomètre, HumanTrak, tapis instrumenté) : docs/marche-video/VALIDATION.md.

export const GAIT_VIDEO={
 version:'KOMO_GAIT_VIDEO_V1',
 distance_m:3.2,          // caméra → ligne de marche (milieu du corps)
 markers_m:3.0,           // écart par défaut entre les deux repères au sol
 fs:60,                   // fréquence de rééchantillonnage (Hz)
 cutoff_hz:6,             // filtre passe-bas (Winter)
 shoulder_ankle_ratio:0.779, // acromion → malléole / taille (Winter, Biomechanics and Motor Control of Human Movement)
 // Correction des instants de contact et de décollement (ms), à fixer par l'étude de validation. Sur marche simulée,
 // la méthode de Zeni place le contact ≈ 20 ms trop tôt et le décollement ≈ 16 ms trop tard (appui + 3 %).
 event_offsets_ms:{hs:0,to:0}
};

export const LM={nose:0,ear_l:7,ear_r:8,shoulder_l:11,shoulder_r:12,elbow_l:13,elbow_r:14,wrist_l:15,wrist_r:16,
 hip_l:23,hip_r:24,knee_l:25,knee_r:26,ankle_l:27,ankle_r:28,heel_l:29,heel_r:30,toe_l:31,toe_r:32};
const LEG={l:[23,25,27,29,31],r:[24,26,28,30,32]};
const ARM={l:[11,13,15,7],r:[12,14,16,8]};
const USED=[0,7,8,11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
const PAIR=new Map([[7,8],[11,12],[13,14],[15,16],[23,24],[25,26],[27,28],[29,30],[31,32]]);
for(const [a,b] of [...PAIR])PAIR.set(b,a);
// Demi-écart latéral de chaque point par rapport au plan médian (m, adulte de 1,75 m) : sert à la perspective.
const LATERAL={7:.07,8:.07,11:.17,12:.17,13:.19,14:.19,15:.2,16:.2,23:.085,24:.085,25:.075,26:.075,27:.065,28:.065,29:.06,30:.06,31:.075,32:.075};

const deg=r=>r*180/Math.PI;
const fin=Number.isFinite;
const mean=a=>{let s=0,n=0;for(const v of a)if(fin(v)){s+=v;n++;}return n?s/n:NaN;};
const sd=a=>{const m=mean(a);let s=0,n=0;for(const v of a)if(fin(v)){s+=(v-m)**2;n++;}return n>1?Math.sqrt(s/(n-1)):NaN;};
const median=a=>{const b=a.filter(fin).sort((x,y)=>x-y);if(!b.length)return NaN;const m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2;};
const r1=x=>fin(x)?Math.round(x*10)/10:null;
const r2=x=>fin(x)?Math.round(x*100)/100:null;
const r3=x=>fin(x)?Math.round(x*1000)/1000:null;
const r4=x=>fin(x)?Math.round(x*10000)/10000:null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// ── Signal ──
// Butterworth passe-bas d'ordre 2, appliqué aller-retour (déphasage nul) ; fréquence corrigée pour le double passage.
export function butterLowpass(x,fs,fc){
 const n=x.length;if(n<4)return x.slice();
 const fcAdj=Math.min(fc/0.802,fs*0.45);
 const K=Math.tan(Math.PI*fcAdj/fs),norm=1/(1+Math.SQRT2*K+K*K);
 const b0=K*K*norm,b1=2*b0,b2=b0,a1=2*(K*K-1)*norm,a2=(1-Math.SQRT2*K+K*K)*norm;
 const pad=Math.min(n-1,Math.round(fs*0.5));
 const ext=new Array(n+2*pad);
 for(let i=0;i<pad;i++)ext[i]=2*x[0]-x[pad-i];
 for(let i=0;i<n;i++)ext[pad+i]=x[i];
 for(let i=0;i<pad;i++)ext[pad+n+i]=2*x[n-1]-x[n-2-i];
 const run=s=>{const y=new Array(s.length);let x1=s[0],x2=s[0],y1=s[0],y2=s[0];
  for(let i=0;i<s.length;i++){const v=b0*s[i]+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=s[i];y2=y1;y1=v;y[i]=v;}return y;};
 const f=run(ext).reverse(),g=run(f).reverse();
 return g.slice(pad,pad+n);
}
// Interpolation linéaire des valeurs manquantes (trous ≤ maxGap échantillons) ; les bords sont prolongés.
function fillGaps(a,maxGap){
 const out=a.slice(),n=a.length;let i=0,bad=0;
 while(i<n){
  if(fin(out[i])){i++;continue;}
  let j=i;while(j<n&&!fin(out[j]))j++;
  const len=j-i;
  if(len>maxGap){bad+=len;}
  if(i===0&&j<n)for(let k=0;k<j;k++)out[k]=out[j];
  else if(j===n&&i>0)for(let k=i;k<n;k++)out[k]=out[i-1];
  else if(i>0&&j<n)for(let k=i;k<j;k++)out[k]=out[i-1]+(out[j]-out[i-1])*(k-i+1)/(len+1);
  i=j;
 }
 return {values:out,bad};
}
function resample(t,v,grid){
 const out=new Array(grid.length);let k=0;
 for(let i=0;i<grid.length;i++){
  const g=grid[i];while(k<t.length-2&&t[k+1]<g)k++;
  const t0=t[k],t1=t[k+1],v0=v[k],v1=v[k+1];
  if(!fin(v0)||!fin(v1)||!(t1>t0)){out[i]=fin(v0)&&Math.abs(g-t0)<1e-9?v0:NaN;continue;}
  const u=(g-t0)/(t1-t0);out[i]=u<-1e-9||u>1+1e-9?NaN:v0+(v1-v0)*u;
 }
 return out;
}
// Extremums locaux : prominence minimale, écart minimal entre deux extremums, raffinement parabolique.
function peaks(y,fs,{minProm,minDist,sign=1}){
 const n=y.length,out=[];
 for(let i=2;i<n-2;i++){
  const v=sign*y[i];
  if(!(v>sign*y[i-1]&&v>=sign*y[i+1]))continue;
  // Descente d'au moins minProm de chaque côté avant un point plus haut ; un pic au bord n'est pas confirmé.
  const drop=step=>{let m=v;for(let j=i+step;j>=0&&j<n;j+=step){const w=sign*y[j];if(w>v)return v-m;m=Math.min(m,w);if(v-m>=minProm)return v-m;}return -1;};
  if(drop(-1)<minProm||drop(1)<minProm)continue;
  const a=sign*y[i-1],b=v,c=sign*y[i+1],den=a-2*b+c;
  const off=den<0?clamp(0.5*(a-c)/den,-0.5,0.5):0;
  out.push({i,t:(i+off)/fs,v:sign*(b-0.25*(a-c)*off)});
 }
 // Écart minimal : garder le plus marqué.
 out.sort((p,q)=>sign*(q.v-p.v));
 const kept=[];
 for(const p of out)if(kept.every(q=>Math.abs(q.t-p.t)>=minDist))kept.push(p);
 return kept.sort((p,q)=>p.t-q.t);
}

// ── Géométrie ──
function rotator(theta,cx,cy){const c=Math.cos(theta),s=Math.sin(theta);
 return (x,y)=>{const dx=x-cx,dy=y-cy;return [c*dx+s*dy,-s*dx+c*dy];};}
const angleBetween=(ax,ay,bx,by)=>deg(Math.atan2(ax*by-ay*bx,ax*bx+ay*by));

// Échelle (px/m à la distance D) et axe de marche.
function calibrationFrom(input,opts,frames){
 const W=input.width,H=input.height;
 const m=opts.markers;
 if(m&&m.a&&m.b&&fin(m.a.x)&&fin(m.b.x)){
  const ax=m.a.x*W,ay=m.a.y*H,bx=m.b.x*W,by=m.b.y*H;
  const px=Math.hypot(bx-ax,by-ay),meters=fin(m.meters)&&m.meters>0?m.meters:GAIT_VIDEO.markers_m;
  let theta=Math.atan2(by-ay,bx-ax);if(theta>Math.PI/2)theta-=Math.PI;if(theta<=-Math.PI/2)theta+=Math.PI;
  if(px>W*0.15)return {source:'markers',px_per_m:px/meters,theta,markers_px:px,meters};
 }
 // Axe : droite des moindres carrés (totale) de la trajectoire du bassin.
 const pts=frames.filter(f=>f.ok).map(f=>f.hip);
 let theta=0;
 if(pts.length>10){
  const mx=mean(pts.map(p=>p[0])),my=mean(pts.map(p=>p[1]));
  let sxx=0,syy=0,sxy=0;for(const [x,y] of pts){sxx+=(x-mx)**2;syy+=(y-my)**2;sxy+=(x-mx)*(y-my);}
  theta=0.5*Math.atan2(2*sxy,sxx-syy);
  if(Math.abs(theta)>0.35)theta=0; // trajectoire trop courte ou bruitée : on garde l'horizontale de l'image
 }
 const hcm=opts.height_cm;
 if(fin(hcm)&&hcm>=100&&hcm<=230){
  const L=bodyLengthPx(frames);
  if(fin(L))return {source:'height',px_per_m:L/(GAIT_VIDEO.shoulder_ankle_ratio*hcm/100),theta};
 }
 const hfov=fin(opts.hfov_deg)?opts.hfov_deg:64;
 return {source:'fov',px_per_m:W/(2*opts.distance_m*Math.tan(hfov*Math.PI/360)),theta,hfov_deg:hfov};
}
// Longueur épaule → hanche → genou → cheville (pixels), médiane, moyenne des deux côtés (perspective compensée).
function bodyLengthPx(frames){
 const L=[];
 for(const f of frames){
  if(!f.ok)continue;const p=f.p;
  const seg=(a,b)=>p[a]&&p[b]?Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]):NaN;
  const sm=mid(p[11],p[12]),hm=mid(p[23],p[24]);
  const trunk=sm&&hm?Math.hypot(sm[0]-hm[0],sm[1]-hm[1]):NaN;
  const thigh=(seg(23,25)+seg(24,26))/2,shank=(seg(25,27)+seg(26,28))/2;
  const v=trunk+thigh+shank;if(fin(v))L.push(v);
 }
 return L.length>=Math.min(10,frames.length)?median(L):NaN;
}
const mid=(a,b)=>a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:null;

// ── Préparation des images ──
function prepareFrames(input,opts){
 const W=input.width,H=input.height;
 const out=[];
 for(const fr of input.frames||[]){
  const t=Number(fr.t);const lm=fr.lm||fr.landmarks;
  const f={t,ok:false,p:null,v:null,z:null};
  if(fin(t)&&Array.isArray(lm)&&lm.length>=33){
   const p=new Array(33).fill(null),v=new Array(33).fill(0),z=new Array(33).fill(NaN);
   for(const i of USED){const q=lm[i];if(q&&fin(q.x)&&fin(q.y)){p[i]=[q.x*W,q.y*H];v[i]=fin(q.visibility)?q.visibility:1;z[i]=fin(q.z)?q.z:NaN;}}
   f.p=p;f.v=v;f.z=z;
   const legs=[...LEG.l,...LEG.r];
   const inside=legs.every(i=>p[i]&&lm[i].x>0.004&&lm[i].x<0.996&&lm[i].y>0&&lm[i].y<1.02);
   const vis=Math.max(mean(LEG.l.map(i=>v[i])),mean(LEG.r.map(i=>v[i])));
   f.hip=mid(p[23],p[24]);
   f.ok=inside&&!!f.hip&&vis>=0.45&&v[23]+v[24]>0.6;
   f.full=f.ok&&[0,7,8,11,12].some(i=>p[i]&&v[i]>0.4)&&p[11]&&p[12];
  }
  out.push(f);
 }
 out.sort((a,b)=>a.t-b.t);
 return out;
}

// ── Passages ──
function segment(frames,cal,rot){
 const s=cal.px_per_m;
 const ok=frames.filter(f=>f.ok&&fin(f.t));
 if(ok.length<10)return {passes:[],still:[]};
 const xs=ok.map(f=>rot(f.hip[0],f.hip[1])[0]/s),ts=ok.map(f=>f.t);
 // Vitesse du bassin : pente sur ±0,15 s.
 const vel=ok.map((_,i)=>{
  let j0=i,j1=i;while(j0>0&&ts[i]-ts[j0-1]<=0.15)j0--;while(j1<ok.length-1&&ts[j1+1]-ts[i]<=0.15)j1++;
  if(ts[j1]-ts[j0]<0.12)return NaN;
  const sub=[];for(let j=j0;j<=j1;j++)sub.push([ts[j],xs[j]]);
  const mt=mean(sub.map(q=>q[0])),mx=mean(sub.map(q=>q[1]));let num=0,den=0;
  for(const [t,x] of sub){num+=(t-mt)*(x-mx);den+=(t-mt)**2;}return den>0?num/den:NaN;
 });
 const passes=[],still=[];let cur=null,st=null;
 const close=()=>{if(cur){const d=cur.t1-cur.t0,travel=Math.abs(cur.x1-cur.x0);
   if(d>=1.0&&travel>=1.0)passes.push(cur);cur=null;}};
 const closeStill=()=>{if(st){if(st.t1-st.t0>=1.0)still.push(st);st=null;}};
 for(let i=0;i<ok.length;i++){
  const v=vel[i],t=ts[i],gap=i>0?t-ts[i-1]:0;
  if(gap>0.3){close();closeStill();}
  if(fin(v)&&Math.abs(v)>=0.2){
   const dir=Math.sign(v);
   if(cur&&cur.dir!==dir)close();
   if(!cur)cur={dir,t0:t,t1:t,x0:xs[i],x1:xs[i],frames:[]};
   cur.t1=t;cur.x1=xs[i];cur.frames.push(ok[i]);
  }else close();
  if(fin(v)&&Math.abs(v)<0.06&&ok[i].full){
   if(!st)st={t0:t,t1:t,frames:[]};st.t1=t;st.frames.push(ok[i]);
  }else closeStill();
 }
 close();closeStill();
 return {passes,still};
}

// ── Inversions gauche / droite ──
// États par image : 0 = étiquettes du détecteur, 1 = étiquettes inversées. Viterbi d'ordre 2 (vitesse constante),
// pénalité à chaque changement d'état. Unité de coût : 5 % de la longueur de jambe (≈ 4 cm), erreur plafonnée à 3 unités.
function unswap(frames,chainL,chainR,joints,unit,penalty=3){
 const n=frames.length;if(n<3)return {state:new Array(n).fill(0),changes:0};
 const pos=(k,s,side)=>{const ch=(side===0)===(s===0)?chainL:chainR;return joints.map(j=>frames[k].p[ch[j]]);};
 const cost=(k,a,b,c)=>{
  const dt1=frames[k].t-frames[k-1].t,dt0=frames[k-1].t-frames[k-2].t,ratio=dt0>0?dt1/dt0:1;
  let e=0;
  for(const side of [0,1]){
   const p2=pos(k-2,a,side),p1=pos(k-1,b,side),p0=pos(k,c,side);
   for(let j=0;j<joints.length;j++){
    if(!p2[j]||!p1[j]||!p0[j])continue;
    const px=p1[j][0]+(p1[j][0]-p2[j][0])*ratio,py=p1[j][1]+(p1[j][1]-p2[j][1])*ratio;
    const d=((p0[j][0]-px)**2+(p0[j][1]-py)**2)/(unit*unit);
    e+=Math.min(d,9);
   }
  }
  return e;
 };
 // États couples (s[k-1], s[k]) : 4 états.
 // (s0,s1) ∈ {00,01,10,11} ; on part des étiquettes du détecteur.
 const INF=1e18;let D=[0,penalty,INF,INF];
 const back=[];
 for(let k=2;k<n;k++){
  const ND=[INF,INF,INF,INF],B=[0,0,0,0];
  for(let ab=0;ab<4;ab++){if(D[ab]>=INF)continue;const a=ab>>1,b=ab&1;
   for(const c of [0,1]){const bc=(b<<1)|c;const v=D[ab]+cost(k,a,b,c)+(c!==b?penalty:0);
    if(v<ND[bc]){ND[bc]=v;B[bc]=ab;}}}
  back.push(B);D=ND;
 }
 let best=0;for(let i=1;i<4;i++)if(D[i]<D[best])best=i;
 const state=new Array(n);state[n-1]=best&1;state[n-2]=best>>1;let cur=best;
 for(let k=n-1;k>=2;k--){const prev=back[k-2][cur];state[k-2]=prev>>1;cur=prev;}
 let changes=0;for(let k=1;k<n;k++)if(state[k]!==state[k-1])changes++;
 return {state,changes};
}

// ── Un passage : coordonnées métriques, filtrage ──
function buildPass(pass,cal,rot,opts){
 const s=cal.px_per_m,D=opts.distance_m,fs=GAIT_VIDEO.fs;
 const fr=pass.frames;
 // Unité : longueur de jambe en pixels (hanche → cheville), pour le coût des inversions.
 const legPx=median(fr.flatMap(f=>[[23,27],[24,28]].map(([a,b])=>f.p[a]&&f.p[b]?Math.hypot(f.p[a][0]-f.p[b][0],f.p[a][1]-f.p[b][1]):NaN)));
 const unit=fin(legPx)&&legPx>0?0.05*legPx:20;
 const legs=unswap(fr,LEG.l,LEG.r,[1,2,3,4],unit);   // genou, cheville, talon, orteils
 const arms=unswap(fr,ARM.l,ARM.r,[1,2],unit);       // coude, poignet
 // Pistes A (= gauche du détecteur quand état 0) et B.
 const pick=(f,chainA,chainB,st)=>st===0?[chainA,chainB]:[chainB,chainA];
 const statsFor=(state,chainL,chainR,idx)=>{const out={A:{z:[],v:[],len:[]},B:{z:[],v:[],len:[]}};
  fr.forEach((f,k)=>{const [ca,cb]=pick(f,chainL,chainR,state[k]);
   for(const [key,ch] of [['A',ca],['B',cb]]){
    for(const j of idx){out[key].v.push(f.v[ch[j]]);out[key].z.push(f.z[ch[j]]);}
    if(ch.length===5&&f.p[ch[1]]&&f.p[ch[2]])out[key].len.push(Math.hypot(f.p[ch[1]][0]-f.p[ch[2]][0],f.p[ch[1]][1]-f.p[ch[2]][1]));
   }});return out;};
 // Piste proche : profondeur plus faible (z du détecteur), meilleure visibilité, segment plus long.
 const nearOf=st=>{let vote=0;
  const zA=mean(st.A.z),zB=mean(st.B.z);if(fin(zA)&&fin(zB)&&Math.abs(zA-zB)>0.01)vote+=zA<zB?1.5:-1.5;
  const vA=mean(st.A.v),vB=mean(st.B.v);if(Math.abs(vA-vB)>0.02)vote+=vA>vB?1:-1;
  const lA=median(st.A.len),lB=median(st.B.len);if(fin(lA)&&fin(lB)&&Math.abs(lA-lB)/Math.max(lA,lB)>0.01)vote+=lA>lB?1:-1;
  return {near:vote>=0?'A':'B',confidence:Math.abs(vote)};};
 const legStats=statsFor(legs.state,LEG.l,LEG.r,[1,2,3,4]),legNear=nearOf(legStats);
 const armStats=statsFor(arms.state,ARM.l,ARM.r,[0,1,2]),armNear=nearOf(armStats);
 // Côté anatomique proche : vers la droite de l'image, c'est le côté droit du patient qui fait face à la caméra.
 const nearSide=(pass.dir>0)!==!!opts.mirrored?'right':'left';
 const farSide=nearSide==='right'?'left':'right';
 // Grille temporelle uniforme.
 const t0=fr[0].t,t1=fr[fr.length-1].t,N=Math.floor((t1-t0)*fs)+1;
 const grid=Array.from({length:N},(_,i)=>t0+i/fs);
 const ts=fr.map(f=>f.t);
 const series={};let gapSamples=0;
 const scaleK=fin(opts.height_cm)?clamp(opts.height_cm/175,0.8,1.2):1;
 const add=(name,getter,lateral)=>{
  const X=[],Y=[];
  fr.forEach((f,k)=>{const q=getter(f,k);
   if(!q){X.push(NaN);Y.push(NaN);return;}
   const [xr,yr]=rot(q[0],q[1]);const Z=D+lateral*scaleK;
   X.push(pass.dir*xr/s*Z/D);Y.push(-yr/s*Z/D);});
  const xs=fillGaps(resample(ts,X,grid),Math.round(0.25*fs)),ys=fillGaps(resample(ts,Y,grid),Math.round(0.25*fs));
  gapSamples=Math.max(gapSamples,xs.bad,ys.bad);
  series[name]={x:butterLowpass(xs.values,fs,GAIT_VIDEO.cutoff_hz),y:butterLowpass(ys.values,fs,GAIT_VIDEO.cutoff_hz)};
 };
 const sideChain=(state,chainL,chainR,near,which)=>(f,k)=>{const [ca,cb]=pick(f,chainL,chainR,state[k]);
  const nearCh=near==='A'?ca:cb,farCh=near==='A'?cb:ca;return which==='near'?nearCh:farCh;};
 const legChain={near:sideChain(legs.state,LEG.l,LEG.r,legNear.near,'near'),far:sideChain(legs.state,LEG.l,LEG.r,legNear.near,'far')};
 const armChain={near:sideChain(arms.state,ARM.l,ARM.r,armNear.near,'near'),far:sideChain(arms.state,ARM.l,ARM.r,armNear.near,'far')};
 const names=['hip','knee','ankle','heel','toe'];
 for(const [which,sign] of [['near',-1],['far',1]]){
  const side=which==='near'?nearSide:farSide;
  names.forEach((nm,j)=>add(side+'_'+nm,(f,k)=>f.p[legChain[which](f,k)[j]],sign*LATERAL[LEG.l[j]]));
  ['shoulder','elbow','wrist','ear'].forEach((nm,j)=>add(side+'_'+nm,(f,k)=>f.p[armChain[which](f,k)[j]],sign*LATERAL[ARM.l[j]]));
 }
 add('nose',f=>f.p[0],0);
 // Milieux (plan médian) à partir des points corrigés.
 const midS=(a,b)=>({x:series[a].x.map((v,i)=>(v+series[b].x[i])/2),y:series[a].y.map((v,i)=>(v+series[b].y[i])/2)});
 series.pelvis=midS('left_hip','right_hip');
 series.thorax=midS('left_shoulder','right_shoulder');
 // Visibilité moyenne par côté (proche / éloigné).
 const visOf=(state,near,chainL,chainR,idx)=>{const v={near:[],far:[]};
  fr.forEach((f,k)=>{const [ca,cb]=pick(f,chainL,chainR,state[k]);const n=near==='A'?ca:cb,fa=near==='A'?cb:ca;
   for(const j of idx){v.near.push(f.v[n[j]]);v.far.push(f.v[fa[j]]);}});return {near:mean(v.near),far:mean(v.far)};};
 const vis=visOf(legs.state,legNear.near,LEG.l,LEG.r,[1,2,3,4]);
 // Dérive de profondeur : la taille apparente du corps (tronc + cuisses + jambes) change-t-elle le long du passage ?
 const sizes=[],xsPos=[];
 for(const f of fr){const L=bodyLengthPx([f]);if(fin(L)){sizes.push(Math.log(L));xsPos.push(rot(f.hip[0],f.hip[1])[0]/s);}}
 let drift=NaN;
 if(sizes.length>20){const mx=mean(xsPos),my=mean(sizes);let num=0,den=0;
  for(let i=0;i<sizes.length;i++){num+=(xsPos[i]-mx)*(sizes[i]-my);den+=(xsPos[i]-mx)**2;}
  const slope=den>0?num/den:0,travel=Math.max(...xsPos)-Math.min(...xsPos);drift=Math.abs(slope*travel)*100;}
 return {dir:pass.dir,near:nearSide,far:farSide,t0,t1,fs,n:N,series,
  swaps:{legs:legs.changes,arms:arms.changes},near_confidence:legNear.confidence,visibility:vis,gap_samples:gapSamples,
  source_fps:fr.length>1?(fr.length-1)/(t1-t0):NaN,depth_drift_pct:drift};
}

// ── Événements (Zeni 2008) ──
function events(P,off={hs:0,to:0}){
 const fs=P.fs,out={left:{hs:[],to:[]},right:{hs:[],to:[]}};
 const px=P.series.pelvis.x;
 for(const side of ['left','right']){
  const heel=P.series[side+'_heel'].x.map((v,i)=>v-px[i]);
  const toe=P.series[side+'_toe'].x.map((v,i)=>v-px[i]);
  out[side].hs=peaks(heel,fs,{minProm:0.08,minDist:0.55,sign:1}).map(p=>p.t+(off.hs||0)/1000);
  out[side].to=peaks(toe,fs,{minProm:0.08,minDist:0.55,sign:-1}).map(p=>p.t+(off.to||0)/1000);
 }
 return out;
}
const at=(arr,fs,t)=>{const x=t*fs,i=Math.floor(x),u=x-i;if(i<0||i>=arr.length-1)return arr[clamp(Math.round(x),0,arr.length-1)];return arr[i]+(arr[i+1]-arr[i])*u;};
function windowMedian(arr,fs,ta,tb){const a=Math.max(0,Math.ceil(ta*fs)),b=Math.min(arr.length-1,Math.floor(tb*fs));
 const v=[];for(let i=a;i<=b;i++)v.push(arr[i]);return median(v);}

// ── Angles (repère : x vers l'avant, y vers le haut) ──
function anglesAt(P,side,i){
 const S=P.series,g=k=>[S[side+'_'+k].x[i],S[side+'_'+k].y[i]];
 const hip=g('hip'),knee=g('knee'),ankle=g('ankle'),heel=g('heel'),toe=g('toe'),sh=g('shoulder'),el=g('elbow'),ear=g('ear');
 const pel=[S.pelvis.x[i],S.pelvis.y[i]],tho=[S.thorax.x[i],S.thorax.y[i]];
 const thigh=[knee[0]-hip[0],knee[1]-hip[1]],shank=[ankle[0]-knee[0],ankle[1]-knee[1]];
 const trunkDown=[pel[0]-tho[0],pel[1]-tho[1]];
 const kneeFlex=-angleBetween(thigh[0],thigh[1],shank[0],shank[1]);
 const hipFlex=angleBetween(trunkDown[0],trunkDown[1],thigh[0],thigh[1]);
 const thighIncl=deg(Math.atan2(thigh[0],-thigh[1]));            // + : cuisse en avant de la verticale
 const shankUp=[knee[0]-ankle[0],knee[1]-ankle[1]];
 const shankIncl=deg(Math.atan2(shankUp[0],shankUp[1]));         // + : genou en avant de la cheville
 const footPitch=deg(Math.atan2(toe[1]-heel[1],toe[0]-heel[0])); // + : pointe relevée
 const trunk=deg(Math.atan2(tho[0]-pel[0],tho[1]-pel[1]));        // + : tronc penché en avant
 const head=deg(Math.atan2(ear[0]-sh[0],ear[1]-sh[1]));           // + : tête en avant de l'épaule
 const arm=[el[0]-sh[0],el[1]-sh[1]];
 const shoulder=angleBetween(trunkDown[0],trunkDown[1],arm[0],arm[1]); // + : bras en avant
 return {knee:kneeFlex,hip:hipFlex,thigh:thighIncl,shank:shankIncl,foot:footPitch,trunk,head,shoulder};
}

// ── Analyse complète ──
export function analyzeGait(input,options={}){
 const opts={distance_m:GAIT_VIDEO.distance_m,mirrored:false,...options};
 const W=input?.width,H=input?.height;
 if(!(W>0&&H>0))return failure('dimensions_video');
 const frames=prepareFrames(input,opts);
 if(frames.filter(f=>f.ok).length<30)return failure('corps_non_detecte',{frames:frames.length});
 const cal=calibrationFrom(input,opts,frames);
 const rot=rotator(cal.theta,W/2,H/2);
 const {passes,still}=segment(frames,cal,rot);
 const dts=[];for(let i=1;i<frames.length;i++){const d=frames[i].t-frames[i-1].t;if(d>0&&d<0.5)dts.push(d);}
 const fps=dts.length?1/median(dts):NaN;
 const built=passes.map(p=>buildPass(p,cal,rot,opts));
 const fs=GAIT_VIDEO.fs;
 const steps=[],strides=[],cycles={left:[],right:[]},pelvisSpeeds=[],steadiness=[];
 const allHS=[];
 built.forEach((P,pi)=>{
  const ev=events(P,opts.event_offsets_ms||GAIT_VIDEO.event_offsets_ms);P.events=ev;
  const heelX=side=>P.series[side+'_heel'].x;
  // Durée de cycle provisoire pour la fenêtre « pied à plat ».
  const tmpT=median(['left','right'].flatMap(s=>ev[s].hs.slice(1).map((t,i)=>t-ev[s].hs[i])).filter(d=>d>0.6&&d<2.5));
  const T=fin(tmpT)?tmpT:1.1;
  const contacts=[];
  for(const side of ['left','right'])for(const t of ev[side].hs){
   const pos=windowMedian(heelX(side),fs,t+0.08*T,t+0.3*T);
   if(t+0.3*T<=P.t1-P.t0+1e-9&&fin(pos))contacts.push({side,t,pos});
  }
  contacts.sort((a,b)=>a.t-b.t);
  contacts.forEach(c=>allHS.push({...c,pass:pi,abs:P.t0+c.t}));
  // Pas : deux contacts successifs de côtés opposés.
  for(let i=1;i<contacts.length;i++){
   const a=contacts[i-1],b=contacts[i];
   if(a.side===b.side)continue;
   const dt=b.t-a.t,len=b.pos-a.pos;
   if(dt>0.25&&dt<1.5&&len>0.05&&len<1.6)steps.push({side:b.side,time:dt,length:len,pass:pi,near:b.side===P.near});
  }
  // Foulées complètes : HS(i) → TO(o) → HS(o) → TO(i) → HS(i+1).
  for(const side of ['left','right']){
   const o=side==='left'?'right':'left',hs=ev[side].hs;
   for(let k=0;k+1<hs.length;k++){
    const a=hs[k],b=hs[k+1],T1=b-a;if(!(T1>0.6&&T1<2.5))continue;
    const inside=(arr)=>arr.filter(t=>t>a&&t<b);
    const toI=inside(ev[side].to),toO=inside(ev[o].to),hsO=inside(ev[o].hs);
    if(toI.length!==1||toO.length!==1||hsO.length!==1)continue;
    if(!(toO[0]<hsO[0]&&hsO[0]<toI[0]))continue;
    const ca=contacts.find(c=>c.side===side&&Math.abs(c.t-a)<1e-6),cb=contacts.find(c=>c.side===side&&Math.abs(c.t-b)<1e-6);
    const stance=toI[0]-a,swing=b-toI[0],ids=toO[0]-a,tds=toI[0]-hsO[0];
    strides.push({side,pass:pi,near:side===P.near,time:T1,length:ca&&cb?cb.pos-ca.pos:NaN,
     stance_pct:100*stance/T1,swing_pct:100*swing/T1,double_support_pct:100*(ids+tds)/T1,
     single_support_pct:100*(hsO[0]-toO[0])/T1,t0:a,t1:b,to:toI[0]});
    if(side===P.near)cycles[side].push(cycleOf(P,side,a,b,toI[0]));
   }
  }
  // Vitesse du bassin entre le premier et le dernier contact, et régularité dans le passage.
  if(contacts.length>=2){
   const ta=contacts[0].t,tb=contacts[contacts.length-1].t;
   const xa=at(P.series.pelvis.x,fs,ta),xb=at(P.series.pelvis.x,fs,tb);
   if(tb-ta>0.5){pelvisSpeeds.push({v:(xb-xa)/(tb-ta),w:tb-ta});
    // Vitesse moyenne par pas (fenêtres d'un demi-cycle) : coefficient de variation.
    const v=[];for(let t=ta;t+T/2<=tb+1e-9;t+=T/2)v.push((at(P.series.pelvis.x,fs,t+T/2)-at(P.series.pelvis.x,fs,t))/(T/2));
    if(v.length>=2)steadiness.push(100*sd(v)/mean(v));}
  }
 });
 // ── Spatio-temporel ──
 const bySide=(arr,side,key)=>arr.filter(x=>x.side===side).map(x=>x[key]);
 const stat=a=>({mean:mean(a),sd:sd(a),n:a.filter(fin).length});
 const sides=['left','right'];
 const st={};
 for(const key of ['length','time'])st['step_'+key]=Object.fromEntries(sides.map(s=>[s,stat(bySide(steps,s,key))]));
 const sameSide=[];// temps de foulée : contacts successifs du même côté (dans un même passage)
 for(const side of sides){const c=allHS.filter(h=>h.side===side);
  for(let i=1;i<c.length;i++){
   const a=c[i-1],b=c[i];if(a.pass!==b.pass)continue;
   const between=allHS.filter(h=>h.pass===a.pass&&h.side!==side&&h.t>a.t&&h.t<b.t).length;
   const d=b.t-a.t;if(between===1&&d>0.6&&d<2.5)sameSide.push({side,time:d,length:b.pos-a.pos});}}
 st.stride_time=Object.fromEntries(sides.map(s=>[s,stat(bySide(sameSide,s,'time'))]));
 st.stride_length=Object.fromEntries(sides.map(s=>[s,stat(bySide(sameSide,s,'length'))]));
 for(const key of ['stance_pct','swing_pct','double_support_pct','single_support_pct'])st[key]=Object.fromEntries(sides.map(s=>[s,stat(bySide(strides,s,key))]));
 const stepLen=mean(steps.map(x=>x.length)),stepTime=mean(steps.map(x=>x.time));
 const cadence=fin(stepTime)?60/stepTime:NaN;
 const speed=fin(stepLen)&&fin(cadence)?stepLen*cadence/60:NaN;
 const wsum=pelvisSpeeds.reduce((a,p)=>a+p.w,0);
 const pelvisSpeed=wsum?pelvisSpeeds.reduce((a,p)=>a+p.v*p.w,0)/wsum:NaN;
 const strideTimes=sameSide.map(x=>x.time);
 const cv=strideTimes.length>=4?100*sd(strideTimes)/mean(strideTimes):NaN;
 const ratio=(a,b)=>fin(a)&&fin(b)&&a>0&&b>0?Math.max(a,b)/Math.min(a,b):NaN;
 const si=(a,b)=>fin(a)&&fin(b)&&a+b>0?100*Math.abs(a-b)/(0.5*(a+b)):NaN;
 const L=k=>st[k].left.mean,R=k=>st[k].right.mean;
 const symmetry={
  step_length_ratio:ratio(L('step_length'),R('step_length')),step_length_si_pct:si(L('step_length'),R('step_length')),
  step_time_ratio:ratio(L('step_time'),R('step_time')),stance_ratio:ratio(L('stance_pct'),R('stance_pct')),
  swing_ratio:ratio(L('swing_pct'),R('swing_pct'))
 };
 const dsAll=mean(strides.map(x=>x.double_support_pct));
 // ── Cinématique ──
 const kin={};
 for(const side of sides)kin[side]=summarizeCycles(cycles[side]);
 // ── Posture dynamique (tous les passages, foulées complètes) ──
 const trunk=[],head=[],bob=[],armRom={left:[],right:[]};
 built.forEach(P=>{
  const covered=strides.filter(x=>built[x.pass]===P);
  for(const s0 of covered){
   const a=Math.round(s0.t0*fs),b=Math.round(s0.t1*fs);
   const tr=[],hd=[],py=[];
   for(let i=a;i<=b&&i<P.n;i++){const A=anglesAt(P,P.near,i);tr.push(A.trunk);hd.push(A.head);py.push(P.series.pelvis.y[i]);}
   trunk.push(mean(tr));head.push(mean(hd));
   if(s0.near){bob.push(Math.max(...py)-Math.min(...py));}
  }
 });
 for(const side of sides)for(const c of cycles[side])armRom[side].push(c.arm_rom);
 const armL=mean(armRom.left),armR=mean(armRom.right);
 const dynamic={
  trunk_lean_deg:mean(trunk),head_forward_deg:mean(head),
  pelvis_vertical_cm:fin(mean(bob))?100*mean(bob):NaN,
  arm_swing_deg:{left:armL,right:armR},arm_swing_si_pct:si(armL,armR),
  knee_hyperextension:Object.fromEntries(sides.map(s=>[s,fin(kin[s].peaks.knee_stance_min)?kin[s].peaks.knee_stance_min<-5:null]))
 };
 // ── Posture statique (immobile, de profil) ──
 const statics=still.map(seg=>staticPosture(seg,rot)).filter(Boolean);
 const staticP=statics.length?statics.sort((a,b)=>b.duration_s-a.duration_s)[0]:null;
 // ── Contrôles ──
 const scaleCheck=cal.source==='markers'&&fin(opts.height_cm)?(()=>{const Lb=bodyLengthPx(frames);
  return fin(Lb)?100*(Lb/(cal.px_per_m*GAIT_VIDEO.shoulder_ankle_ratio*opts.height_cm/100)-1):NaN;})():NaN;
 const nStr={left:strides.filter(x=>x.side==='left').length,right:strides.filter(x=>x.side==='right').length};
 const nSteps={left:steps.filter(x=>x.side==='left').length,right:steps.filter(x=>x.side==='right').length};
 const nearVis=mean(built.map(P=>P.visibility.near));
 const dur=built.reduce((a,P)=>a+(P.t1-P.t0),0);
 const swapsPerS=dur>0?built.reduce((a,P)=>a+P.swaps.legs,0)/dur:NaN;
 const steady=steadiness.length?median(steadiness):NaN;
 const agree=fin(speed)&&fin(pelvisSpeed)&&pelvisSpeed>0?100*Math.abs(speed-pelvisSpeed)/pelvisSpeed:NaN;
 const drift=built.length?Math.max(...built.map(P=>fin(P.depth_drift_pct)?P.depth_drift_pct:0)):NaN;
 const dirs={right:built.filter(P=>P.dir>0).length,left:built.filter(P=>P.dir<0).length};
 const checks=[];
 const chk=(id,label,status,value,advice)=>checks.push({id,label,status,value,advice:status==='ok'?'':advice});
 chk('fps','Cadence vidéo',!fin(fps)?'fail':fps>=50?'ok':fps>=25?'warn':'fail',r1(fps),
  'Filmer à 60 images par seconde : en dessous de 50, les temps de pas sont moins précis ; sous 25, ils ne sont pas fiables.');
 chk('calibration','Étalonnage métrique',cal.source==='markers'?'ok':'warn',cal.source,
  cal.source==='height'?'Échelle estimée à partir de la taille (± 5 %) : poser deux repères au sol et les pointer sur l’image.':
  'Échelle approximative (angle de champ supposé) : poser deux repères au sol à 3 m l’un de l’autre.');
 const minStr=Math.min(nStr.left,nStr.right);
 chk('strides','Cycles complets par côté',minStr>=6?'ok':minStr>=2?'warn':'fail',nStr,
  'Faire au moins 6 passages (3 aller, 3 retour) en marche lancée pour obtenir 6 cycles par côté.');
 chk('passes','Passages dans chaque sens',dirs.right>=2&&dirs.left>=2?'ok':dirs.right>=1&&dirs.left>=1?'warn':'fail',dirs,
  'Les deux côtés du corps ne sont vus de près que si le patient marche dans les deux sens.');
 chk('visibility','Visibilité de la jambe proche',!fin(nearVis)?'fail':nearVis>=0.8?'ok':nearVis>=0.6?'warn':'fail',r2(nearVis),
  'Lumière, fond uni, vêtements près du corps, jambes visibles jusqu’aux chevilles.');
 chk('swaps','Inversions gauche / droite corrigées',!fin(swapsPerS)?'warn':swapsPerS<3?'ok':'warn',r2(swapsPerS),
  'Le détecteur confond souvent les jambes : vérifier le cadrage (profil strict) et la lumière.');
 chk('steady','Allure régulière dans le champ',!fin(steady)?'warn':steady<8?'ok':steady<15?'warn':'fail',r1(steady),
  'Le patient accélère ou ralentit dans le champ : prévoir 2 m d’élan avant et après la zone filmée.');
 chk('agreement','Vitesse pas × cadence = vitesse du bassin',!fin(agree)?'warn':agree<5?'ok':agree<12?'warn':'fail',r1(agree),
  'Écart entre deux calculs de la vitesse : vérifier les repères et que le patient marche sur la ligne.');
 chk('plane','Trajectoire parallèle à l’iPad',!fin(drift)?'warn':drift<8?'ok':drift<20?'warn':'fail',r1(drift),
  'Le patient s’éloigne ou se rapproche de la caméra : marcher sur la ligne de scotch, iPad bien parallèle.');
 if(fin(scaleCheck))chk('scale','Patient sur la ligne des repères',Math.abs(scaleCheck)<5?'ok':Math.abs(scaleCheck)<10?'warn':'fail',r1(scaleCheck),
  'La taille apparente du patient ne correspond pas à la distance des repères : il marche hors de la ligne, ou la taille saisie est fausse.');
 const grade=checks.some(c=>c.status==='fail')?'insufficient':checks.some(c=>c.status==='warn')?'acceptable':'good';
 const ok=steps.length>=4&&fin(speed);
 const result={
  version:GAIT_VIDEO.version,ok,grade,
  setup:{distance_m:opts.distance_m,calibration:{source:cal.source,px_per_m:r2(cal.px_per_m),axis_deg:r1(deg(cal.theta)),
    ...(cal.meters?{markers_m:cal.meters}:{}),...(fin(scaleCheck)?{scale_check_pct:r1(scaleCheck),walk_line_m_est:r2(opts.distance_m/(1+scaleCheck/100))}:{})},
   fps:r1(fps),frames:frames.length,frames_used:frames.filter(f=>f.ok).length,duration_s:r2(frames.length?frames[frames.length-1].t-frames[0].t:0),
   passes:built.map(P=>({dir:P.dir>0?'right':'left',near:P.near,t0:r2(P.t0),t1:r2(P.t1),swaps:P.swaps.legs,
    visibility_near:r2(P.visibility.near),visibility_far:r2(P.visibility.far),depth_drift_pct:r1(P.depth_drift_pct),
    hs:{left:P.events.left.hs.map(t=>r3(P.t0+t)),right:P.events.right.hs.map(t=>r3(P.t0+t))},
    to:{left:P.events.left.to.map(t=>r3(P.t0+t)),right:P.events.right.to.map(t=>r3(P.t0+t))}}))},
  spatiotemporal:{
   speed_ms:r2(speed),pelvis_speed_ms:r2(pelvisSpeed),cadence_spm:r1(cadence),
   step_length_m:{left:r3(L('step_length')),right:r3(R('step_length')),mean:r3(stepLen)},
   step_time_s:{left:r3(L('step_time')),right:r3(R('step_time')),mean:r3(stepTime)},
   stride_length_m:{left:r3(L('stride_length')),right:r3(R('stride_length')),mean:r3(mean(sameSide.map(x=>x.length)))},
   stride_time_s:{left:r3(L('stride_time')),right:r3(R('stride_time')),mean:r3(mean(strideTimes))},
   stance_pct:{left:r1(L('stance_pct')),right:r1(R('stance_pct'))},
   swing_pct:{left:r1(L('swing_pct')),right:r1(R('swing_pct'))},
   single_support_pct:{left:r1(L('single_support_pct')),right:r1(R('single_support_pct'))},
   double_support_pct:r1(dsAll),
   stride_time_cv_pct:r1(cv),
   walk_ratio:fin(stepLen)&&fin(cadence)?r4(stepLen/cadence):null,
   step_length_height:fin(stepLen)&&fin(opts.height_cm)?r2(stepLen/(opts.height_cm/100)):null,
   symmetry:Object.fromEntries(Object.entries(symmetry).map(([k,v])=>[k,k.endsWith('pct')?r1(v):r3(v)])),
   counts:{steps:nSteps,strides:nStr,stride_times:strideTimes.length}
  },
  kinematics:Object.fromEntries(sides.map(s=>[s,{n:kin[s].n,peaks:Object.fromEntries(Object.entries(kin[s].peaks).map(([k,v])=>[k,r1(v)])),
   curves:kin[s].curves}])),
  posture:{dynamic:{trunk_lean_deg:r1(dynamic.trunk_lean_deg),head_forward_deg:r1(dynamic.head_forward_deg),
   pelvis_vertical_cm:r1(dynamic.pelvis_vertical_cm),arm_swing_deg:{left:r1(armL),right:r1(armR)},
   arm_swing_si_pct:r1(dynamic.arm_swing_si_pct),knee_hyperextension:dynamic.knee_hyperextension},
   static:staticP},
  quality:{grade,checks,swaps_per_s:r2(swapsPerS),speed_cv_pct:r1(steady),speed_agreement_pct:r1(agree),depth_drift_pct:r1(drift)},
  references:references({speed,cadence,cv,symmetry,age:opts.age,sex:opts.sex,fps})
 };
 result.fields=protocolFields(result);
 return result;
}
function failure(reason,extra={}){
 return {version:GAIT_VIDEO.version,ok:false,grade:'insufficient',error:reason,...extra,
  quality:{grade:'insufficient',checks:[{id:'detection',label:'Détection du corps',status:'fail',value:0,
   advice:'Le corps entier doit être visible de profil, des oreilles aux pieds, pendant la marche.'}]}};
}

// Un cycle du côté proche : courbes normalisées (51 points, 0 à 100 %), pics.
function cycleOf(P,side,a,b,to){
 const fs=P.fs,N=51,raw=[];
 const ia=Math.max(0,Math.floor(a*fs)),ib=Math.min(P.n-1,Math.ceil(b*fs));
 for(let i=ia;i<=ib;i++)raw.push({t:i/fs,...anglesAt(P,side,i)});
 const interp=(key,t)=>{const x=t*fs-ia,i=Math.floor(x),u=x-i;const p=raw[clamp(i,0,raw.length-1)],q=raw[clamp(i+1,0,raw.length-1)];return p[key]+(q[key]-p[key])*u;};
 const curves={};
 for(const key of ['knee','hip','thigh','shank','foot','trunk','shoulder']){curves[key]=Array.from({length:N},(_,k)=>interp(key,a+(b-a)*k/(N-1)));}
 // Cheville : inclinaison de jambe + inclinaison du pied, corrigée de l'angle du pied posé à plat (15 à 35 % du cycle).
 const foot0=median(curves.foot.slice(Math.round(0.15*(N-1)),Math.round(0.35*(N-1))+1));
 curves.ankle=curves.shank.map((v,k)=>v+curves.foot[k]-foot0);
 const toPct=100*(to-a)/(b-a);
 const rng=(arr,p0,p1)=>arr.slice(Math.round(p0/100*(N-1)),Math.round(p1/100*(N-1))+1);
 const arm_rom=Math.max(...curves.shoulder)-Math.min(...curves.shoulder);
 return {curves,to_pct:toPct,arm_rom,
  peaks:{
   knee_ic:curves.knee[0],knee_lr_max:Math.max(...rng(curves.knee,0,25)),knee_stance_min:Math.min(...rng(curves.knee,20,55)),
   knee_swing_max:Math.max(...rng(curves.knee,55,100)),knee_rom:Math.max(...curves.knee)-Math.min(...curves.knee),
   hip_max_flex:Math.max(...curves.hip),hip_max_ext:-Math.min(...rng(curves.hip,30,75)),hip_rom:Math.max(...curves.hip)-Math.min(...curves.hip),
   thigh_max_flex:Math.max(...curves.thigh),thigh_max_ext:-Math.min(...rng(curves.thigh,30,75)),
   ankle_df_max:Math.max(...rng(curves.ankle,10,55)),ankle_pf_max:-Math.min(...rng(curves.ankle,50,80)),
   ankle_rom:Math.max(...curves.ankle)-Math.min(...curves.ankle),
   arm_rom
  }};
}
function summarizeCycles(list){
 const N=51,keys=['knee','hip','thigh','ankle','trunk','shoulder'];
 if(!list.length)return {n:0,peaks:{},curves:null};
 const curves={};
 for(const k of keys){const m=[],s=[];
  for(let i=0;i<N;i++){const v=list.map(c=>c.curves[k][i]);m.push(r1(mean(v)));s.push(r1(list.length>1?sd(v):0));}
  curves[k]={mean:m,sd:s};}
 curves.to_pct=r1(mean(list.map(c=>c.to_pct)));
 const peaks={};for(const k of Object.keys(list[0].peaks))peaks[k]=mean(list.map(c=>c.peaks[k]));
 return {n:list.length,peaks,curves};
}

// Posture debout de profil : mêmes définitions que l'outil photo (scripts/posture/pulse-posture.mjs),
// dans le repère redressé (axe de marche horizontal). Points médians sur la période immobile.
function staticPosture(seg,rot){
 const fr=seg.frames;if(fr.length<10)return null;
 const medPt=i=>{const xs=[],ys=[],vs=[];for(const f of fr){if(f.p[i]){const [x,y]=rot(f.p[i][0],f.p[i][1]);xs.push(x);ys.push(y);vs.push(f.v[i]);}}
  return xs.length?[median(xs),median(ys),median(vs)]:null;};
 const P={};for(const i of USED)P[i]=medPt(i);
 // Côté vu : celui dont la jambe est la plus visible ; regard : nez devant l'oreille.
 const visL=mean(LEG.l.map(i=>P[i]?.[2])),visR=mean(LEG.r.map(i=>P[i]?.[2]));
 const zSide=visR>=visL?'r':'l';
 const ear=P[zSide==='r'?8:7],sh=P[zSide==='r'?12:11],hip=P[zSide==='r'?24:23],knee=P[zSide==='r'?26:25],ankle=P[zSide==='r'?28:27];
 const heel=P[zSide==='r'?30:29],toe=P[zSide==='r'?32:31],nose=P[0];
 if(![ear,sh,hip,knee,ankle,nose].every(Boolean))return null;
 const facing=Math.sign((nose[0]-ear[0])+(toe&&heel?toe[0]-heel[0]:0))||1;
 const lean=(a,b)=>deg(Math.atan2((b[0]-a[0])*facing,a[1]-b[1]));
 const angleAt=(a,b,c)=>{const v1=[a[0]-b[0],a[1]-b[1]],v2=[c[0]-b[0],c[1]-b[1]];
  return deg(Math.acos(clamp((v1[0]*v2[0]+v1[1]*v2[1])/(Math.hypot(...v1)*Math.hypot(...v2)),-1,1)));};
 const tK=(knee[1]-hip[1])/((ankle[1]-hip[1])||1),xLine=hip[0]+(ankle[0]-hip[0])*tK;
 const kneeSide=Math.sign((knee[0]-xLine)*facing)||1;
 // Côté anatomique vu : regard vers la droite de l'image → côté droit vers la caméra.
 const side=facing>0?'right':'left';
 return {duration_s:r1(seg.t1-seg.t0),side,
  pp_head_forward_deg:r1(lean(sh,ear)),pp_trunk_lean_deg:r1(lean(hip,sh)),pp_hip_shift_deg:r1(lean(ankle,hip)),
  pp_knee_flex_deg:r1((180-angleAt(hip,knee,ankle))*kneeSide),pp_global_lean_deg:r1(lean(ankle,ear)),
  detector_side:zSide==='r'?'right':'left'};
}

// ── Repères publiés (non diagnostiques) ──
// Vitesse de marche confortable par décennie et par sexe : Bohannon & Williams Andrews, Physiotherapy 2011 (méta-analyse).
const SPEED_NORMS={male:[[20,1.36],[30,1.43],[40,1.43],[50,1.43],[60,1.34],[70,1.26],[80,0.97]],
 female:[[20,1.34],[30,1.34],[40,1.39],[50,1.31],[60,1.24],[70,1.13],[80,0.94]]};
export function speedNorm(age,sex){
 const t=SPEED_NORMS[sex];if(!t||!fin(age)||age<20)return null;
 let v=t[0][1];for(const [a,s] of t)if(age>=a)v=s;return v;
}
function references({speed,cadence,cv,symmetry,age,sex,fps}){
 const out={};
 if(fin(speed)){
  const norm=speedNorm(age,sex);
  out.speed={value:r2(speed),norm:norm,pct_of_norm:norm?Math.round(100*speed/norm):null,
   band:speed<0.8?'slow':speed<1.0?'watch':'normal',
   text:speed<0.8?'Sous 0,8 m/s : marche lente.':speed<1.0?'Entre 0,8 et 1,0 m/s : à surveiller.':'1,0 m/s ou plus.',
   source:'Bohannon et Williams Andrews 2011 ; Studenski et al., JAMA 2011'};
 }
 if(symmetry){
  // Bornes de symétrie chez le sujet sain : Patterson et al., Gait Posture 2010.
  const lim={step_length_ratio:1.08,stance_ratio:1.05,swing_ratio:1.06};
  out.symmetry=Object.fromEntries(Object.entries(lim).map(([k,l])=>[k,{value:r3(symmetry[k]),limit:l,
   asymmetric:fin(symmetry[k])?symmetry[k]>l:null}]));
  out.symmetry.source='Patterson et al., Gait Posture 2010';
 }
 if(fin(cv))out.variability={value:r1(cv),interpretable:fin(fps)&&fps>=50,
  text:fin(fps)&&fps>=50?'Variabilité du temps de foulée : à suivre d’une séance à l’autre.':'Variabilité non interprétable sous 50 images par seconde (résolution temporelle).'};
 if(fin(cadence))out.cadence={value:r1(cadence)};
 return out;
}
// Profil sagittal typique de la marche (Perry et Burnfield, Gait Analysis, 2e éd., 2010) : ordres de grandeur.
export const TYPICAL={
 knee_ic:[0,10],knee_lr_max:[10,25],knee_stance_min:[-2,10],knee_swing_max:[55,70],
 thigh_max_flex:[25,35],thigh_max_ext:[5,20],ankle_df_max:[5,15],ankle_pf_max:[10,25]
};

// Valeurs du complément « video_gait » du protocole (motion-protocol.mjs), arrondies aux décimales attendues.
export function protocolFields(res){
 if(!res||!res.ok)return null;
 const S=res.spatiotemporal,K=res.kinematics,D=res.posture.dynamic;
 const put=(o,k,v,min,max,dec)=>{if(fin(v)&&v>=min&&v<=max)o[k]=Math.round(v*10**dec)/10**dec;};
 const f={};
 put(f,'vg_speed_ms',S.speed_ms,0.1,3,2);
 put(f,'vg_cadence_spm',S.cadence_spm,30,200,1);
 put(f,'vg_step_left_cm',S.step_length_m.left*100,10,150,1);
 put(f,'vg_step_right_cm',S.step_length_m.right*100,10,150,1);
 put(f,'vg_stride_time_s',S.stride_time_s.mean,0.5,3,2);
 put(f,'vg_stance_left_pct',S.stance_pct.left,40,90,1);
 put(f,'vg_stance_right_pct',S.stance_pct.right,40,90,1);
 put(f,'vg_double_support_pct',S.double_support_pct,0,70,1);
 put(f,'vg_stride_cv_pct',S.stride_time_cv_pct,0,40,1);
 put(f,'vg_knee_swing_left_deg',K.left.peaks.knee_swing_max,0,100,1);
 put(f,'vg_knee_swing_right_deg',K.right.peaks.knee_swing_max,0,100,1);
 put(f,'vg_hip_ext_left_deg',K.left.peaks.hip_max_ext,-30,45,1);
 put(f,'vg_hip_ext_right_deg',K.right.peaks.hip_max_ext,-30,45,1);
 put(f,'vg_trunk_lean_deg',D.trunk_lean_deg,-30,45,1);
 put(f,'vg_arm_swing_left_deg',D.arm_swing_deg.left,0,120,1);
 put(f,'vg_arm_swing_right_deg',D.arm_swing_deg.right,0,120,1);
 put(f,'vg_cycles',Math.min(res.spatiotemporal.counts.strides.left,res.spatiotemporal.counts.strides.right),0,200,0);
 f.vg_quality=res.grade;
 f.vg_calibration=res.setup.calibration.source;
 return f;
}
// Fonctions internes exposées pour les tests (scripts/gait-video-qa.mjs).
export const _internals={prepareFrames,calibrationFrom,rotator,segment,unswap,buildPass,events,peaks,fillGaps,resample};
