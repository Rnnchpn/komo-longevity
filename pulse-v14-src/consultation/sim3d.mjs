// KŌMØ Pulse · consultation iPad — simulation 3D en direct (03/12/2026).
// Un seul contexte WebGL pour toute la page : la scène est déplacée d'un écran à l'autre (test → test : le corps
// passe d'un geste au suivant sans coupure ; synthèse : carte du corps en 3D). Three.js chargé à la demande depuis
// jsDelivr (même version que le reste du site) ; sans WebGL ou sans réseau, la page garde la silhouette 2D.
// Les valeurs affichées sont celles saisies par le praticien (ou reçues de VALD) : la simulation illustre, ne mesure pas.
import {ANIM3D,VIEWS,MUSCLES,BODY,COLORS,STAND_Y,poseAt,blend,legIK,activeSide,effort,cmjForce,djForce,stsForce,copPoint,dataView}
 from './sim-poses.mjs?v=20261203-consultation-3d';

const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
let T=null,loading=null;
export function loadThree(){
 if(T)return Promise.resolve(T);
 loading||=import(THREE_URL).then(m=>(T=m)).catch(e=>{loading=null;throw e;});
 return loading;
}
export function webglOK(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch{return false;}}
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const fr=(x,d=1)=>finite(x)?(Math.round(x*10**d)/10**d).toFixed(d).replace('.',','):'—';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const SIDES=[['L',1],['R',-1]];
const DEVICE_BADGE={
 HumanTrak:['HumanTrak','capture 3D sans marqueur'],DynaMo:['DynaMo','force isométrique'],ForceDecks:['ForceDecks','plateformes de force'],
 chrono:['Chronomètre','marche chronométrée'],map:['Carte du corps','symétries gauche-droite'],idle:['KŌMØ Motion','studio 3D']};

// ── Matériau « verre sombre » : éclairage doux, liseré, zone étudiée qui pulse, ligne de balayage HumanTrak ──
const VERT=`varying vec3 vN;varying vec3 vV;varying vec3 vW;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=-mv.xyz;vW=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*mv;}`;
const FRAG=`uniform vec3 uBase;uniform vec3 uRim;uniform vec3 uGlow;uniform float uActive;uniform float uPulse;uniform float uTime;uniform float uScan;uniform float uScanOn;uniform float uRimK;
varying vec3 vN;varying vec3 vV;varying vec3 vW;
void main(){vec3 n=normalize(vN);vec3 v=normalize(vV);float f=pow(1.0-max(dot(n,v),0.0),2.2);
float l=0.42+0.58*max(dot(n,normalize(vec3(0.35,0.85,0.55))),0.0);
vec3 col=uBase*l+uRim*f*uRimK;
float p=mix(1.0,0.62+0.38*sin(uTime*4.2),uPulse);
col=mix(col,uGlow*(0.55+0.75*f)+uGlow*0.25,clamp(uActive*p,0.0,1.0));
float s=smoothstep(0.03,0.0,abs(vW.y-uScan))*uScanOn;col+=vec3(0.36,0.92,0.80)*s*0.9;
gl_FragColor=vec4(col,1.0);
#include <colorspace_fragment>
}`;
const FLOOR_FRAG=`uniform vec3 uC;uniform float uTime;varying vec3 vW;
void main(){float r=length(vW.xz);float fade=smoothstep(3.2,0.4,r);
float ring=smoothstep(0.012,0.0,abs(fract(r*2.0)-0.5)-0.488);
vec2 g=abs(fract(vW.xz*4.0)-0.5);float grid=smoothstep(0.03,0.0,min(g.x,g.y)-0.47)*0.35;
float pulse=smoothstep(0.05,0.0,abs(r-mod(uTime*0.35,3.2)))*0.5;
float core=smoothstep(1.1,0.0,r)*0.18;
float a=(ring*0.55+grid+pulse+core)*fade;gl_FragColor=vec4(uC*a,a);
#include <colorspace_fragment>
}`;

export async function createSim(){
 if(!webglOK())throw Error('webgl_unavailable');
 await loadThree();
 return new Sim();
}

class Sim{
 constructor(){
  const THREE=T;
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r=this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));r.outputColorSpace=THREE.SRGBColorSpace;r.setClearColor(0x000000,0);
  this.canvas=r.domElement;this.canvas.className='sim-canvas';
  this.scene=new THREE.Scene();this.scene.fog=new THREE.Fog(0x0b1411,6,12);
  this.camera=new THREE.PerspectiveCamera(34,1,0.05,40);
  this.mats=[];this.time=0;this.anim='idle';this.stepId=null;this.vals={};this.data={};this.mapZones=null;
  this.cam={theta:0,phi:1.2,radius:3.4,target:new THREE.Vector3(0,0.9,0)};this.camGoal=null;this.user={dTheta:0,dPhi:0,zoom:1,at:0};
  this.v3=new THREE.Vector3();this.v3b=new THREE.Vector3();this.v3c=new THREE.Vector3();
  this.trace=[];this.labels=[];
  this.buildFloor();this.buildRig();this.buildMuscles();this.buildProps();this.buildDevices();this.buildTracking();this.buildData();this.buildParticles();
  this.buildHud();
  this.start=performance.now();this.last=this.start;this.running=false;this.paused=false;
  this.frame=this.frame.bind(this);
  this.setAnim('idle',{instant:true});
 }
 // ── Matériaux ──
 glass({base='#1A1B1F',rim='#E9DCC0',glow=COLORS.study,rimK=0.95}={}){
  const THREE=T;
  const m=new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,uniforms:{uBase:{value:new THREE.Color(base)},uRim:{value:new THREE.Color(rim)},
   uGlow:{value:new THREE.Color(glow)},uActive:{value:0},uPulse:{value:1},uTime:{value:0},uScan:{value:-5},uScanOn:{value:0},uRimK:{value:rimK}}});
  this.mats.push(m);return m;
 }
 basic(color,o={}){return new T.MeshBasicMaterial({color,transparent:o.opacity!==undefined,opacity:o.opacity??1,depthWrite:o.depthWrite??(o.opacity===undefined),blending:o.add?T.AdditiveBlending:T.NormalBlending,side:o.side??T.FrontSide});}
 // ── Sol, particules ──
 buildFloor(){
  const THREE=T;
  const m=new THREE.ShaderMaterial({vertexShader:`varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
   fragmentShader:FLOOR_FRAG,uniforms:{uC:{value:new THREE.Color('#6FE0CF')},uTime:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  this.floorMat=m;
  const f=new THREE.Mesh(new THREE.CircleGeometry(3.4,96),m);f.rotation.x=-Math.PI/2;f.position.y=-0.001;this.scene.add(f);
  // ombre de contact
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const rg=g.createRadialGradient(64,64,0,64,64,64);
  rg.addColorStop(0,'rgba(0,0,0,.55)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,128,128);
  this.shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  this.shadow.rotation.x=-Math.PI/2;this.shadow.position.y=0.002;this.shadow.scale.set(0.9,0.7,1);this.scene.add(this.shadow);
 }
 buildParticles(){
  const THREE=T;const n=140,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=0.6+Math.random()*2.4;pos[i*3]=Math.cos(a)*r;pos[i*3+1]=Math.random()*2.6;pos[i*3+2]=Math.sin(a)*r;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  this.dust=new THREE.Points(g,new THREE.PointsMaterial({color:0x8fe8d6,size:0.012,transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending}));
  this.scene.add(this.dust);
 }
 // ── Squelette ──
 buildRig(){
  const THREE=T,B=BODY;const J=this.J={};const body=this.bodyMat=this.glass();
  const grp=(name,parent,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);J[name]=g;return g;};
  const cap=(parent,r,len,y,sx=1,sz=1,mat=body)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,6,14),mat);m.position.y=y;m.scale.set(sx,1,sz);parent.add(m);return m;};
  const sph=(parent,r,pos,scl,mat=body)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),mat);m.position.set(...pos);m.scale.set(...scl);parent.add(m);return m;};
  this.root=grp('root',this.scene);
  const pel=grp('pelvis',this.root,0,STAND_Y,0);
  sph(pel,1,[0,-0.01,0],[0.165,0.105,0.118]);
  const sp=grp('spine',pel,0,B.spine,0);cap(sp,0.1,0.08,0.06,1.28,0.84);
  const ch=grp('chest',sp,0,0.12,0);cap(ch,0.125,0.13,0.14,1.34,0.8);
  const nk=grp('neck',ch,0,0.29,0);cap(nk,0.045,0.05,0.03);
  const hd=grp('head',nk,0,0.115,0);sph(hd,0.1,[0,0,0.004],[0.9,1.12,1]);
  this.visor=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.016,0.02),this.basic('#7FF0DA',{opacity:0.9,add:true}));this.visor.position.set(0,0.012,0.088);hd.add(this.visor);
  for(const [S,s] of SIDES){
   const sh=grp('shoulder'+S,ch,s*B.shoulderX,0.26,0);sh.rotation.order='ZXY';
   sph(sh,0.05,[s*0.01,-0.01,0],[1,1,1]);cap(sh,0.042,0.22,-0.145);
   const el=grp('elbow'+S,sh,0,-B.upperArm,0);cap(el,0.036,0.19,-0.125);
   const wr=grp('wrist'+S,el,0,-B.foreArm,0);cap(wr,0.03,0.05,-0.05,1,0.72);
   const hy=grp('hipYaw'+S,pel,s*B.hipW,0,0);
   const hp=grp('hip'+S,hy,0,0,0);hp.rotation.order='ZXY';cap(hp,0.068,0.33,-0.225);
   const kn=grp('knee'+S,hp,0,-B.thigh,0);cap(kn,0.05,0.33,-0.21);
   const an=grp('ankle'+S,kn,0,-B.shin,0);
   const ft=new THREE.Mesh(new THREE.CapsuleGeometry(0.036,0.17,6,12),body);ft.rotation.x=Math.PI/2;ft.position.set(0,-0.046,0.07);ft.scale.set(1.22,1,1);an.add(ft);
   grp('toe'+S,an,0,-0.07,0.2);
  }
 }
 buildMuscles(){
  const THREE=T;this.muscles={};this.joints={};
  const geo=new THREE.SphereGeometry(1,22,14);
  for(const [id,M] of Object.entries(MUSCLES)){
   const sides=M.central?[['C',1]]:SIDES;
   for(const [S,s] of sides){
    const bone=M.central?this.J[M.bone]:(this.J[M.bone+(M.bone==='pelvis'?'':S)]);
    const mat=this.glass({base:'#202227',rim:'#F0E4C8',rimK:0.8});
    const m=new THREE.Mesh(geo,mat);m.position.set(M.central?M.off[0]:s*M.off[0],M.off[1],M.off[2]);m.scale.set(...M.scl);bone.add(m);
    const halo=new THREE.Mesh(geo,this.basic(COLORS.study,{opacity:0,add:true,side:THREE.BackSide}));halo.scale.setScalar(1.45);m.add(halo);
    this.muscles[id+S]={id,S,mesh:m,mat,halo,label:M.label,level:0,target:0,color:COLORS.study};
   }
  }
  for(const j of ['ankle','knee','hip','shoulder'])for(const [S] of SIDES){
   const ring=new THREE.Mesh(new THREE.TorusGeometry(j==='hip'?0.1:0.075,0.007,8,48),this.basic(COLORS.study,{opacity:0,add:true}));
   ring.rotation.x=Math.PI/2;(j==='hip'?this.J['hipYaw'+S]:this.J[j+S]).add(ring);this.joints[j+S]={ring,level:0,target:0};
  }
 }
 // ── Décor : table, tabouret, chaise, box, plateformes, couloir, HumanTrak, toise ──
 buildProps(){
  const THREE=T;const P=this.props={};const mat=this.glass({base:'#15161A',rim:'#A3A7AD',rimK:0.55});
  const box=(g,w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);return m;};
  const edge=(m,color,op=0.55)=>{const l=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color,transparent:true,opacity:op}));m.add(l);return l;};
  const mk=name=>{const g=new THREE.Group();g.visible=false;this.scene.add(g);P[name]=g;return g;};
  // table d'examen : plateau à 0,72 m
  let g=mk('table');box(g,0.8,0.05,0.8,0,0.705,-0.12);for(const [x,z] of [[0.36,0.24],[-0.36,0.24],[0.36,-0.48],[-0.36,-0.48]])box(g,0.04,0.68,0.04,x,0.34,z);
  g=mk('stool');{const top=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.19,0.05,32),mat);top.position.y=0.545;g.add(top);
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3,l=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,0.56,8),mat);l.position.set(Math.cos(a)*0.13,0.27,Math.sin(a)*0.13-0.02);g.add(l);}}
  g=mk('chair');box(g,0.46,0.04,0.42,0,0.41,-0.42);box(g,0.46,0.46,0.03,0,0.66,-0.64);for(const [x,z] of [[0.2,-0.24],[-0.2,-0.24],[0.2,-0.6],[-0.2,-0.6]])box(g,0.03,0.4,0.03,x,0.2,z);
  g=mk('box');edge(box(g,0.46,0.3,0.42,0,0.15,-0.62),'#C9A96E',0.5);
  // plateformes ForceDecks Mini : 2 (bipodal) ou 1 sous le pied d'appui
  const plate=(g,x)=>{const m=box(g,0.27,0.026,0.36,x,0.0,0.03);m.material=this.glass({base:'#17181C',rim:'#C9A96E',rimK:0.6});edge(m,'#E2C995',0.85);
   const glow=new THREE.Mesh(new THREE.PlaneGeometry(0.25,0.34),this.basic('#E2C995',{opacity:0.10,add:true}));glow.rotation.x=-Math.PI/2;glow.position.set(x,0.0135,0.03);g.add(glow);return m;};
  g=mk('plates2');plate(g,0.13);plate(g,-0.13);
  g=mk('plate1L');plate(g,0.1);g=mk('plate1R');plate(g,-0.1);
  // couloir de marche : bandes qui défilent
  g=mk('walkway');this.stripes=[];for(let i=0;i<14;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.035),this.basic('#A3A7AD',{opacity:0.35}));s.rotation.x=-Math.PI/2;s.position.set(-2.1+i*0.32,0.002,0.36);g.add(s);this.stripes.push(s);}
  for(const x of [-1.8,1.8]){const c=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.16,16),this.glass({base:'#2A2016',rim:'#E2C995'}));c.position.set(x,0.08,0.36);g.add(c);}
  // HumanTrak : capteur sur trépied, champ de vision, plan de balayage
  const ht=(name,pos,yaw)=>{const g=mk(name);const s=new THREE.Group();s.position.set(...pos);s.rotation.y=yaw;g.add(s);
   const head=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.07,0.06),this.glass({base:'#0E0F11',rim:'#7FF0DA'}));head.position.y=1.0;s.add(head);
   const lens=new THREE.Mesh(new THREE.CircleGeometry(0.018,20),this.basic('#7FF0DA',{opacity:0.95,add:true}));lens.position.set(0.08,1.0,-0.031);lens.rotation.y=Math.PI;s.add(lens);this.htLens=lens;
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3+Math.PI/2,l=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,1.04,6),mat);l.position.set(Math.cos(a)*0.12,0.48,Math.sin(a)*0.12);l.rotation.z=Math.cos(a)*0.22;l.rotation.x=-Math.sin(a)*0.22;s.add(l);}
   const v=[],o=[0,1.0,-0.03],d=Math.hypot(pos[0],pos[2]);
   for(const [x,y] of [[-0.95,0.02],[0.95,0.02],[0.95,2.0],[-0.95,2.0]])v.push(...o,x,y,-d);
   const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
   s.add(new THREE.LineSegments(fg,new THREE.LineBasicMaterial({color:'#7FF0DA',transparent:true,opacity:0.12})));
   return g;};
  ht('humantrak',[0,0,2.35],0);ht('humantrakSide',[-1.3,0,2.3],Math.atan2(-1.3,2.3));
  this.scan=new THREE.Mesh(new THREE.RingGeometry(0.02,0.62,48),this.basic('#5EE6C8',{opacity:0.10,add:true,side:THREE.DoubleSide}));this.scan.rotation.x=-Math.PI/2;this.scan.visible=false;this.scene.add(this.scan);
  // toise
  g=mk('ruler');this.ruler=g;const rl=new THREE.Mesh(new THREE.BoxGeometry(0.012,1,0.012),this.basic('#E2C995',{opacity:0.85}));rl.position.set(-0.52,0.5,0);g.add(rl);this.rulerBar=rl;
  const ticks=[];for(let i=1;i<=20;i++)ticks.push(-0.52,i*0.1,0,-0.52+(i%5?0.03:0.06),i*0.1,0);
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(ticks,3));g.add(new THREE.LineSegments(tg,new THREE.LineBasicMaterial({color:'#E2C995',transparent:true,opacity:0.5})));
  this.rulerCap=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.008,0.05),this.basic('#E2C995',{opacity:0.9}));this.rulerCap.position.set(-0.44,1,0);g.add(this.rulerCap);
 }
 // ── DynaMo : poignée de préhension, pads, flèche de force ──
 buildDevices(){
  const THREE=T;const D=this.dev={};
  const gold=this.glass({base:'#3A2E1A',rim:'#F1D9A6',glow:'#E2C995'});
  D.grip=new THREE.Group();const h=new THREE.Mesh(new THREE.CapsuleGeometry(0.024,0.09,6,12),gold);h.rotation.x=Math.PI/2;D.grip.add(h);
  D.gripRings=[0,1,2].map(i=>{const r=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.004,8,40),this.basic('#E2C995',{opacity:0,add:true}));D.grip.add(r);return r;});
  D.pad=new THREE.Group();const pd=new THREE.Mesh(new THREE.BoxGeometry(0.075,0.1,0.03),gold);D.pad.add(pd);D.padMesh=pd;
  D.arrow=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.009,0.009,1,10),this.basic('#E2C995',{opacity:0.95}));shaft.position.y=0.5;
  const tip=new THREE.Mesh(new THREE.ConeGeometry(0.026,0.06,16),this.basic('#E2C995',{opacity:0.95}));tip.position.y=1.0;D.arrow.add(shaft,tip);D.arrowShaft=shaft;D.arrowTip=tip;
  D.pad.add(D.arrow);
  D.grip.visible=D.pad.visible=false;this.scene.add(D.grip,D.pad);
 }
 // ── HumanTrak : marqueurs articulaires et segments suivis ──
 buildTracking(){
  const THREE=T;this.trackPts=['head','neck','shoulderL','shoulderR','elbowL','elbowR','wristL','wristR','pelvis','hipL','hipR','kneeL','kneeR','ankleL','ankleR','toeL','toeR'];
  this.trackLinks=[['head','neck'],['neck','shoulderL'],['neck','shoulderR'],['shoulderL','elbowL'],['elbowL','wristL'],['shoulderR','elbowR'],['elbowR','wristR'],['neck','pelvis'],
   ['pelvis','hipL'],['pelvis','hipR'],['hipL','kneeL'],['kneeL','ankleL'],['ankleL','toeL'],['hipR','kneeR'],['kneeR','ankleR'],['ankleR','toeR']];
  this.tracker=new THREE.Group();this.tracker.visible=false;this.scene.add(this.tracker);
  const geo=new THREE.SphereGeometry(1,12,8);this.trackDots={};
  for(const n of this.trackPts){const m=new THREE.Mesh(geo,this.basic('#7FF0DA',{opacity:0.95,add:true,depthWrite:false}));m.scale.setScalar(0.016);m.renderOrder=5;
   m.material.depthTest=false;this.tracker.add(m);this.trackDots[n]=m;}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.trackLinks.length*6),3));
  this.trackLines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#7FF0DA',transparent:true,opacity:0.75,depthTest:false}));this.trackLines.renderOrder=5;this.tracker.add(this.trackLines);
 }
 // ── Données : colonnes gauche/droite, arcs d'angle, apogée du saut, forces, centre de pression, chrono d'appui ──
 buildData(){
  const THREE=T;const D=this.dd={};
  D.cols={};for(const [S] of SIDES){const c=COLORS[S==='L'?'left':'right'];const g=new THREE.Group();
   const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,1,32,1,true),this.basic(c,{opacity:0.55,add:true,side:THREE.DoubleSide}));bar.position.y=0.5;
   const core=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1,24),this.basic(c,{opacity:0.85}));core.position.y=0.5;
   const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.012,32),this.basic('#F4EEDF',{opacity:0.95}));
   const base=new THREE.Mesh(new THREE.RingGeometry(0.09,0.12,40),this.basic(c,{opacity:0.6,add:true,side:THREE.DoubleSide}));base.rotation.x=-Math.PI/2;base.position.y=0.003;
   const stack=new THREE.Group();stack.add(bar,core);g.add(stack,cap,base);g.visible=false;this.scene.add(g);D.cols[S]={g,stack,cap,h:0.02,goal:0.02};}
  D.arcs=[0,1,2].map(()=>{const n=40;const line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3)),new THREE.LineBasicMaterial({color:'#fff',transparent:true,opacity:0.95,depthTest:false}));
   const fan=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*3),3)),this.basic('#fff',{opacity:0.16,add:true,side:THREE.DoubleSide}));
   const idx=[];for(let i=1;i<n;i++)idx.push(0,i,i+1);fan.geometry.setIndex(idx);fan.material.depthTest=false;line.renderOrder=fan.renderOrder=6;
   line.visible=fan.visible=false;this.scene.add(line,fan);return {line,fan,n};});
  D.apex=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(0.22,0.006,8,64),this.basic('#E2C995',{opacity:0.9,add:true}));ring.rotation.x=Math.PI/2;D.apex.add(ring);
  const dl=[];for(let i=0;i<20;i++)dl.push(0,-i*0.05,0,0,-i*0.05-0.025,0);const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dl,3));
  D.apexLine=new THREE.LineSegments(dg,new THREE.LineBasicMaterial({color:'#E2C995',transparent:true,opacity:0.5}));D.apex.add(D.apexLine);D.apex.visible=false;this.scene.add(D.apex);
  D.grf={};for(const [S] of SIDES){const c=COLORS[S==='L'?'left':'right'];const g=new THREE.Group();
   const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,1,10),this.basic(c,{opacity:0.9,add:true}));shaft.position.y=0.5;
   const tip=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.08,16),this.basic(c,{opacity:0.95,add:true}));g.add(shaft,tip);g.visible=false;this.scene.add(g);D.grf[S]={g,shaft,tip};}
  const cn=180;D.cop=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(cn*3),3)),new THREE.LineBasicMaterial({color:'#7FF0DA',transparent:true,opacity:0.9}));
  D.cop.visible=false;D.copN=cn;this.scene.add(D.cop);
  D.copBox=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1,1)),new THREE.LineBasicMaterial({color:'#7FF0DA',transparent:true,opacity:0.35}));D.copBox.rotation.x=-Math.PI/2;D.copBox.visible=false;this.scene.add(D.copBox);
  D.hold=new THREE.Mesh(new THREE.RingGeometry(0.2,0.235,64,1,0,Math.PI*2),this.basic('#5EE6C8',{opacity:0.85,add:true,side:THREE.DoubleSide}));D.hold.rotation.x=-Math.PI/2;D.hold.position.y=0.02;D.hold.visible=false;this.scene.add(D.hold);
  D.holdBg=new THREE.Mesh(new THREE.RingGeometry(0.2,0.235,64),this.basic('#5EE6C8',{opacity:0.12,add:true,side:THREE.DoubleSide}));D.holdBg.rotation.x=-Math.PI/2;D.holdBg.position.y=0.019;D.holdBg.visible=false;this.scene.add(D.holdBg);
 }
 // ── HUD (HTML par-dessus la scène) ──
 buildHud(){
  const h=this.hud=document.createElement('div');h.className='sim-hud';
  h.innerHTML=`<div class="sim-badge"><i></i><b></b><em></em></div>
   <div class="sim-ctl"><button type="button" data-sim="view" aria-label="Recentrer la vue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button>
   <button type="button" data-sim="pause" aria-label="Pause de l'animation"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg></button></div>
   <div class="sim-tags"></div><div class="sim-extra"></div>
   <div class="sim-card" hidden><div class="t"></div><canvas></canvas><div class="r"></div></div>
   <div class="sim-hint">Glisser pour tourner · pincer pour zoomer</div>`;
  this.hudTags=h.querySelector('.sim-tags');this.hudCard=h.querySelector('.sim-card');this.hudCanvas=h.querySelector('.sim-card canvas');this.hudExtra=h.querySelector('.sim-extra');
  h.querySelector('[data-sim="view"]').onclick=()=>{this.user={dTheta:0,dPhi:0,zoom:1,at:0};};
  h.querySelector('[data-sim="pause"]').onclick=e=>{this.paused=!this.paused;e.currentTarget.classList.toggle('on',this.paused);
   e.currentTarget.innerHTML=this.paused?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l12 7-12 7z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>';
   if(!this.paused){this.start=performance.now()-this.pausedAt;}else this.pausedAt=performance.now()-this.start;};
  // orbite au doigt, pincement
  const pts=new Map();let d0=0,z0=1;
  this.canvas.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);this.canvas.setPointerCapture?.(e.pointerId);if(pts.size===2){const [a,b]=[...pts.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);z0=this.user.zoom;}});
  this.canvas.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);
   if(pts.size===1){this.user.dTheta-=(e.clientX-p[0])*0.008;this.user.dPhi=clamp(this.user.dPhi-(e.clientY-p[1])*0.005,-0.5,0.45);}
   pts.set(e.pointerId,[e.clientX,e.clientY]);
   if(pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0)this.user.zoom=clamp(z0*d0/d,0.55,1.6);}
   this.user.at=performance.now();h.classList.add('touched');});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)d0=0;};['pointerup','pointercancel','pointerleave'].forEach(t=>this.canvas.addEventListener(t,up));
  this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.user.zoom=clamp(this.user.zoom*(1+e.deltaY*0.001),0.55,1.6);this.user.at=performance.now();},{passive:false});
  this.canvas.addEventListener('dblclick',()=>{this.user={dTheta:0,dPhi:0,zoom:1,at:0};});
 }
 // ── Cycle de vie ──
 attach(container){
  if(this.container===container)return;
  this.container=container;container.append(this.canvas,this.hud);
  this.ro?.disconnect();this.ro=new ResizeObserver(()=>this.resize());this.ro.observe(container);this.resize();
  this.io?.disconnect();this.io=new IntersectionObserver(([e])=>{this.visible=e.isIntersecting;});this.io.observe(container);this.visible=true;
  if(!this.running){this.running=true;this.last=performance.now();requestAnimationFrame(this.frame);}
 }
 detach(){this.running=false;this.ro?.disconnect();this.io?.disconnect();this.canvas.remove();this.hud.remove();this.container=null;}
 resize(){if(!this.container)return;const r=this.container.getBoundingClientRect();const w=Math.max(10,r.width),h=Math.max(10,r.height);
  this.renderer.setSize(w,h,false);this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';this.camera.aspect=w/h;
  // cadrage : on recule la caméra quand la scène est étroite (portrait)
  this.fit=w/h<1.05?1.22:w/h<1.35?1.06:1;this.w=w;this.h=h;this.applyOffset();}
 applyOffset(){if(!this.w)return;const shift=this.offsetOn&&this.w<760?-0.1*this.w:0;
  if(shift)this.camera.setViewOffset(this.w,this.h,shift,0,this.w,this.h);else this.camera.clearViewOffset();this.camera.updateProjectionMatrix();}
 // ── Changer de geste : fondu de pose, caméra, décor, zones, appareils ──
 setAnim(id,{stepId=null,device=null,instant=false,values}={}){
  const A=ANIM3D[id]||ANIM3D.idle;
  if(this.pose&&!instant){this.fromPose={...this.pose};this.blendT0=performance.now();}else this.fromPose=null;
  this.anim=ANIM3D[id]?id:'idle';this.A=A;this.stepId=stepId;this.device=device||(id==='map'?'map':id==='idle'?'idle':null);
  this.start=performance.now();this.trace=[];this.mapZones=id==='map'?this.mapZones:null;
  for(const [k,g] of Object.entries(this.props))g.visible=(A.props||[]).includes(k);
  this.scan.visible=(A.props||[]).some(p=>p.startsWith('humantrak'));
  this.tracker.visible=!!A.track;
  const V=VIEWS[A.view]||VIEWS.hero;const dx=V.pos[0]-V.target[0],dy=V.pos[1]-V.target[1],dz=V.pos[2]-V.target[2];const rr=Math.hypot(dx,dy,dz);
  this.camGoal={theta:Math.atan2(dx,dz),phi:Math.acos(dy/rr),radius:rr,target:V.target};
  if(instant||!this.camSet){this.cam.theta=this.camGoal.theta;this.cam.phi=this.camGoal.phi;this.cam.radius=rr;this.cam.target.set(...V.target);this.camSet=true;}
  this.user={dTheta:0,dPhi:0,zoom:1,at:0};
  const [b,em]=DEVICE_BADGE[this.device]||['KŌMØ Motion','simulation'];
  this.hud.querySelector('.sim-badge b').textContent=b;this.hud.querySelector('.sim-badge em').textContent=em;
  this.hud.dataset.device=this.device||'';
  this.update(values||{});
 }
 update(vals={}){this.vals=vals;this.data=this.stepId?dataView(this.stepId,vals):{};this.renderExtra();}
 // Carte du corps : zones colorées selon la symétrie (côté faible), étiquettes des priorités.
 setMap(sym=[]){
  const REG={hand:['forearm'],arm:['biceps'],thigh_front:['quad'],thigh_back:['ham'],hip:['gmed','rotators'],leg:['calf'],ankle:['tib','j:ankle'],knee:['j:knee']};
  const rank={priority:3,consolidate:2,solid:1};const z={};
  for(const s of sym){if(s.weaker==='balanced')continue;const S=s.weaker==='left'?'L':'R';for(const m of REG[s.region]||[]){const k=m+S;if(!z[k]||rank[s.zone]>rank[z[k].zone])z[k]={zone:s.zone,label:s.label,text:s.text,order:Object.keys(z).length};}}
  this.mapZones=z;this.mapT0=performance.now();
 }
 // ── Boucle ──
 frame(now){
  if(!this.running)return;
  requestAnimationFrame(this.frame);
  if(document.hidden||this.visible===false)return;
  const dt=Math.min(0.05,(now-this.last)/1000);this.last=now;this.time+=dt;
  if(this.reduced&&this.drawnOnce&&now-(this.lastDraw||0)<250)return;this.lastDraw=now;this.drawnOnce=true;
  const A=this.A;const D=this.data||{};
  let dur=A.dur;
  if(A.walk&&finite(D.speed))dur=clamp(1150*1.25/D.speed,700,2200);
  if(this.anim==='sts'&&finite(D.sts))dur=clamp(D.sts*2600,3000,9000);
  const t=this.paused?this.pausedAt:(now-this.start);
  const p=this.reduced?(A.still??0.5):((t%dur)/dur);this.phase=p;
  const jumpM=finite(D.apex)?clamp(D.apex/100,0.04,0.75):this.anim==='sl_jump'?0.16:0.3;
  let q=poseAt(this.anim,p,{jumpM});
  if(this.fromPose){const k=clamp((now-this.blendT0)/750,0,1);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;q=blend(this.fromPose,q,e);if(k>=1)this.fromPose=null;}
  this.pose=q;this.applyPose(q);
  for(const m of this.mats){m.uniforms.uTime.value=this.time;}
  this.floorMat.uniforms.uTime.value=this.time;
  this.updateScan();this.updateZones(p);this.updateDevices(p);this.updateTracking();this.updateData(p,dur);this.updateProps(dt,dur);this.updateCamera(dt,now);
  this.dust.rotation.y+=dt*0.02;
  this.renderer.render(this.scene,this.camera);
  this.updateLabels(p);this.drawCard(p);
 }
 applyPose(q){
  const J=this.J;
  J.root.rotation.y=rad(q.yaw||0)+(q.walk?Math.PI/2:0);
  J.root.position.set(0,0,0);
  const air=q.air||0;
  J.pelvis.position.set(q.x||0,(q.y??STAND_Y)+air,q.z||0);
  J.spine.rotation.set(rad((q.tr||0)*0.45),rad((q.tw||0)*0.5),rad(-(q.tl||0)*0.5));
  J.chest.rotation.set(rad((q.tr||0)*0.55),rad((q.tw||0)*0.5),rad(-(q.tl||0)*0.5));
  J.neck.rotation.set(rad(-(q.tr||0)*0.55+(q.hd||0)),0,rad((q.tl||0)*0.6));
  for(const [S,s] of SIDES){
   const sh=J['shoulder'+S];sh.rotation.set(rad(-(q['sf'+S]||0)),rad(-s*(q['sr'+S]||0)),rad(s*(q['sa'+S]||0)));
   J['elbow'+S].rotation.set(rad(-(q['e'+S]||0)),0,0);
   const hip=J['hip'+S],knee=J['knee'+S],ank=J['ankle'+S];
   J['hipYaw'+S].rotation.set(0,rad(s*(q['hy'+S]||0)),0);
   if(q.seated||q.walk){
    hip.rotation.set(rad(-(q['hf'+S]||0)),0,rad(s*((q['ha'+S]||0)+(q['hr'+S]||0))));knee.rotation.set(rad(q['k'+S]||0),0,0);
    if(q.walk){const hf=q['hf'+S],k=q['k'+S];ank.rotation.set(q['st'+S]>0.5?rad(hf-k):rad((hf-k)*0.4+8),0,0);}
    else ank.rotation.set(rad(-(q['ad'+S]||0)),0,0);
   }else{
    const H=[(q.x||0)+s*BODY.hipW,(q.y??STAND_Y)+air,q.z||0];
    const fy=(q['f'+S+'y']??BODY.ankleH)+air;const F=[q['f'+S+'x']??s*0.1,fy,q['f'+S+'z']??0];
    const ik=legIK(H,F);
    hip.rotation.set(rad(-ik.hf),rad(-s*3*(q['v'+S]||0)),rad(ik.ab));knee.rotation.set(rad(ik.k),0,0);
    const onGround=fy<BODY.ankleH+0.06&&!air;const toes=q.toes||0;
    ank.rotation.set(onGround?rad(ik.hf-ik.k):rad((ik.hf-ik.k)*0.5)+rad(10+toes),0,0);
   }
  }
  this.visor.material.opacity=q.eyes===0?0.12:0.9;
  this.root.updateMatrixWorld(true);
  const P=this.wp('pelvis');this.shadow.position.set(P.x,0.002,P.z);const sc=1-clamp(air*1.4,0,0.5);this.shadow.scale.set(0.9*sc,0.7*sc,1);this.shadow.material.opacity=sc;
 }
 wp(name,out=this.v3){return this.J[name].getWorldPosition(out);}
 updateScan(){
  const on=this.scan.visible;const y=on?0.95+0.9*Math.sin(this.time*1.6):-5;
  for(const m of this.mats){m.uniforms.uScan.value=y;m.uniforms.uScanOn.value=on?1:0;}
  if(on){const P=this.wp('pelvis');this.scan.position.set(P.x,y,P.z);}
  if(this.htLens)this.htLens.material.opacity=0.5+0.5*Math.abs(Math.sin(this.time*3));
 }
 // Zones étudiées : glow menthe qui pulse ; côté actif seulement si le test alterne ; carte : couleurs de zone.
 updateZones(p){
  const A=this.A,act=activeSide(A,p);const map=this.mapZones;
  for(const mu of Object.values(this.muscles))mu.target=0;
  for(const j of Object.values(this.joints))j.target=0;
  this.activeLabels=[];
  if(map){
   const el=(performance.now()-(this.mapT0||0))/1000;
   for(const [k,z] of Object.entries(map)){const on=el>0.4+z.order*0.22?1:0;const col=COLORS[z.zone]||COLORS.follow;
    if(k.startsWith('j:')){const j=this.joints[k.slice(2)];if(j){j.target=on;j.ring.material.color.set(col);}}
    else{const mu=this.muscles[k];if(mu){mu.target=on*(z.zone==='solid'?0.55:0.95);mu.color=col;mu.pulse=z.zone==='priority'?1:0;}}
    if(on&&z.zone!=='solid')this.activeLabels.push({key:k,text:z.label+' · '+z.text.split(' · ')[0],side:k.slice(-1),zone:z.zone,rank:z.zone==='priority'?0:1,map:true});}
   this.activeLabels=this.activeLabels.filter((l,i,a)=>a.findIndex(x=>x.text===l.text)===i).sort((a,b)=>a.rank-b.rank).slice(0,4);
  }else for(const z of A.zones||[]){
   const sides=z.side==='both'?['L','R']:z.side==='each'?['L','R']:[z.side];
   for(const S of sides){const mu=this.muscles[z.m+S]||this.muscles[z.m+'C'];if(!mu)continue;
    let lv=z.soft?0.38:1;if(z.active&&act)lv*=S===act?(0.45+0.55*effort(A,p)):0.12;
    mu.target=Math.max(mu.target,lv);mu.color=COLORS.study;mu.pulse=1;}
   if(!z.soft){const S=z.side==='each'?(act||'L'):z.side==='both'?'L':z.side;const key=z.m+(MUSCLES[z.m]?.central?'C':S);
    if(this.muscles[key])this.activeLabels.push({key,text:MUSCLES[z.m].label+(z.side==='each'||['L','R'].includes(z.side)?(S==='L'?' · gauche':' · droite'):''),side:S,zone:'study'});}
  }
  for(const mu of Object.values(this.muscles)){mu.level+=(mu.target-mu.level)*0.12;if(mu.S==='C')mu.mesh.visible=mu.level>0.03;mu.mat.uniforms.uActive.value=mu.level;mu.mat.uniforms.uGlow.value.set(mu.color);
   mu.mat.uniforms.uPulse.value=mu.pulse??1;mu.halo.material.opacity=mu.level*0.32*(0.7+0.3*Math.sin(this.time*4.2));mu.halo.material.color.set(mu.color);}
  for(const j of Object.values(this.joints)){j.level+=(j.target-j.level)*0.12;j.ring.material.opacity=j.level*0.9;}
 }
 updateDevices(p){
  const A=this.A,D=this.dev,THREE=T;const act=activeSide(A,p)||'R';const e=effort(A,p);const devs=A.devices||[];
  D.grip.visible=devs.includes('grip');D.pad.visible=devs.some(d=>d.startsWith('pad'));
  if(D.grip.visible){const w=this.J['wrist'+act];w.getWorldPosition(this.v3);const q=w.getWorldQuaternion(new THREE.Quaternion());
   D.grip.position.copy(this.v3).add(new THREE.Vector3(0,-0.06,0.0).applyQuaternion(q));D.grip.quaternion.copy(q);
   D.gripRings.forEach((r,i)=>{const k=((this.time*1.4+i/3)%1);r.scale.setScalar(0.6+k*1.6*e);r.material.opacity=e*(1-k)*0.7;});}
  if(D.pad.visible){
   const dv=devs.find(d=>d.startsWith('pad'));const s=act==='L'?1:-1;
   const spec={pad_shin_front:['knee',[0,-0.36,0.058],[0,0,1]],pad_shin_back:['knee',[0,-0.36,-0.058],[0,0,-1]],pad_thigh_out:['hip',[s*0.075,-0.4,0],[s,0,0]],
    pad_thigh_top:['hip',[0,-0.4,0.075],[0,0,1]],pad_forearm:['elbow',[0,-0.21,0.045],[0,0,1]]}[dv];
   const bone=this.J[spec[0]+act];const q=bone.getWorldQuaternion(new THREE.Quaternion());
   D.pad.position.copy(bone.localToWorld(this.v3.set(...spec[1])));D.pad.quaternion.copy(q);
   // flèche : direction de l'effort du patient, longueur selon l'effort
   const dir=new THREE.Vector3(...spec[2]);D.padMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);D.arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);D.arrow.position.copy(dir.clone().multiplyScalar(0.03));
   const L=0.05+0.22*e;D.arrowShaft.scale.y=L;D.arrowShaft.position.y=L/2;D.arrowTip.position.y=L+0.03;D.arrow.visible=e>0.02;
  }
 }
 updateTracking(){
  if(!this.tracker.visible)return;
  const pos=this.trackLines.geometry.attributes.position;const W={};
  for(const n of this.trackPts){const v=this.J[n].getWorldPosition(new T.Vector3());if(n==='head')v.y+=0.01;W[n]=v;this.trackDots[n].position.copy(v);
   const key=n.replace(/[LR]$/,'');const tracked=(this.A.track||[]).includes(key)||(key==='pelvis'&&(this.A.track||[]).includes('trunk'));
   this.trackDots[n].scale.setScalar(tracked?0.026+0.006*Math.sin(this.time*5):0.014);}
  this.trackLinks.forEach(([a,b],i)=>{pos.setXYZ(i*2,W[a].x,W[a].y,W[a].z);pos.setXYZ(i*2+1,W[b].x,W[b].y,W[b].z);});pos.needsUpdate=true;
 }
 // ── Données saisies → objets 3D ──
 updateData(p,dur){
  const D=this.data||{},dd=this.dd,THREE=T,A=this.A;const act=activeSide(A,p);
  // colonnes gauche / droite (force DynaMo, saut sur une jambe)
  const cols=D.columns;const mx=cols?Math.max(cols.L||0,cols.R||0):0;
  for(const [S,s] of SIDES){const c=dd.cols[S];const v=cols?.[S];const show=!!cols&&finite(v)&&v>0;
   c.g.visible=!!cols;c.goal=show?0.12+0.78*v/mx:0.02;c.h+=(c.goal-c.h)*0.12;c.stack.scale.y=c.h;c.cap.position.y=c.h;
   const P=this.cam.target;const sg=this.camRight?(Math.sign(this.camRight.x)||1):1;const off=this.camRight?this.camRight.clone().multiplyScalar(s*sg*0.62):new THREE.Vector3(s*0.62,0,0);
   c.g.position.set(P.x+off.x+(this.camFwd?.x||0)*0.2,0,P.z+off.z+(this.camFwd?.z||0)*0.2);
   c.stack.children[0].material.opacity=(act&&act!==S?0.25:0.55);}
  // arcs d'angle : géométrie vivante, valeur saisie en étiquette
  this.arcInfo=[];
  dd.arcs.forEach(a=>{a.line.visible=a.fan.visible=false;});
  (D.arcs||[]).slice(0,3).forEach((spec,i)=>{
   const side=spec.j.endsWith('L')?'L':spec.j.endsWith('R')?'R':null;
   if(A.sides&&side&&act&&side!==act)return;
   const g=this.arcGeom(spec);if(!g)return;const a=dd.arcs[i];
   const col=side==='L'?COLORS.left:side==='R'?COLORS.right:COLORS.study;
   const n=a.n,lp=a.line.geometry.attributes.position,fp=a.fan.geometry.attributes.position;fp.setXYZ(0,g.o.x,g.o.y,g.o.z);
   for(let k=0;k<n;k++){const t=k/(n-1);const v=g.u.clone().multiplyScalar(Math.cos(g.ang*t)).add(g.w.clone().multiplyScalar(Math.sin(g.ang*t))).multiplyScalar(g.r).add(g.o);
    lp.setXYZ(k,v.x,v.y,v.z);fp.setXYZ(k+1,v.x,v.y,v.z);}
   lp.needsUpdate=fp.needsUpdate=true;a.line.material.color.set(col);a.fan.material.color.set(col);a.line.visible=a.fan.visible=true;
   const mid=g.u.clone().multiplyScalar(Math.cos(g.ang/2)).add(g.w.clone().multiplyScalar(Math.sin(g.ang/2))).multiplyScalar(g.r*1.9).add(g.o);
   this.arcInfo.push({pos:mid,label:spec.label,value:spec.value,live:deg(g.ang),side});
  });
  // apogée du saut
  const apex=finite(D.apex)&&D.apex>0;dd.apex.visible=apex;
  if(apex){const P=this.J.pelvis.position;const top=STAND_Y+D.apex/100;dd.apex.position.set(P.x,top,P.z);dd.apexLine.scale.y=(D.apex/100)/1.0;dd.apex.rotation.y=this.time*0.6;}
  // forces de réaction au sol (plateformes)
  const plates=A.props?.some(x=>x.startsWith('plate'));const fv=this.forceNow(p);
  for(const [S] of SIDES){const g=dd.grf[S];const one=A.props?.includes('plate1L')?'L':A.props?.includes('plate1R')?'R':null;
   const show=plates&&(!one||one===S)&&fv!==null&&this.anim!=='weigh';g.g.visible=!!show&&fv>0.02;if(!g.g.visible)continue;
   let share=one?1:0.5;const L=D.load;if(L&&finite(L.pct)&&L.side&&L.side!=='balanced'){const hi=0.5+L.pct/200;share=(L.side==='left')===(S==='L')?hi:1-hi;}
   const len=clamp(0.42*fv*share*(one?1:2)/1,0.02,1.25);const ank=this.wp('ankle'+S,this.v3b);
   g.g.position.set(ank.x,0.015,ank.z+0.04);g.shaft.scale.y=len;g.shaft.position.y=len/2;g.tip.position.y=len+0.04;}
  // centre de pression : trace au sol entre les pieds (×6), cadre = étendues saisies
  const cop=D.cop&&(finite(D.cop.ml)||finite(D.cop.ap))?D.cop:(A.hud==='cop'?{ml:null,ap:null}:null);dd.cop.visible=dd.copBox.visible=!!cop;
  if(cop){const ml=cop.ml??12,ap=cop.ap??18,K=0.006;const one=A.props?.includes('plate1L')?0.1:A.props?.includes('plate1R')?-0.1:0;
   const pa=dd.cop.geometry.attributes.position;for(let i=0;i<dd.copN;i++){const tt=this.time*1.2-i*0.02;const [x,y]=copPoint(tt,ml,ap);pa.setXYZ(i,one+x*K,0.02,0.03-y*K);}
   pa.needsUpdate=true;dd.cop.material.opacity=0.9;dd.copBox.position.set(one,0.02,0.03);dd.copBox.scale.set(Math.max(0.01,ml*K),Math.max(0.01,ap*K),1);this.copNow=copPoint(this.time*1.2,ml,ap);}
  // appui sur un pied : anneau de durée tenue
  const hold=D.hold;dd.hold.visible=dd.holdBg.visible=!!hold;
  if(hold){const s=hold.side==='L'?1:-1;const k=finite(hold.s)?clamp(hold.s/30,0.001,1):(p%1);
   if(Math.abs(k-(this.holdK??-1))>0.004){this.holdK=k;dd.hold.geometry.dispose();dd.hold.geometry=new THREE.RingGeometry(0.2,0.235,64,1,Math.PI/2,Math.PI*2*k);}dd.hold.position.set(s*0.1,0.02,0.03);dd.holdBg.position.set(s*0.1,0.019,0.03);}
 }
 forceNow(p){const a=this.anim,D=this.data||{};
  if(a==='cmj'||a==='sl_jump'){const pk=finite(D.power)?clamp(1.6+D.power/45,1.8,3.4):2.3;return cmjForce(p,pk);}
  if(a==='drop_jump')return djForce(p);if(a==='sts')return stsForce(p);
  if(['stand','stand_ec','sls_left','sls_right','weigh'].includes(a))return 1;return null;}
 arcGeom(spec){
  const THREE=T;const j=spec.j,S=j.slice(-1);const o=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3();
  let u,v,r=0.13;
  if(spec.kind==='knee'){this.J['knee'+S].getWorldPosition(o);this.J['hip'+S].getWorldPosition(a);this.J['ankle'+S].getWorldPosition(b);u=o.clone().sub(a).normalize();v=b.clone().sub(o).normalize();}
  else if(spec.kind==='shin'){this.J['ankle'+S].getWorldPosition(o);this.J['knee'+S].getWorldPosition(b);u=new THREE.Vector3(0,1,0);v=b.clone().sub(o).normalize();r=0.16;}
  else if(spec.kind==='trunk'){this.J.pelvis.getWorldPosition(o);this.J.neck.getWorldPosition(b);u=new THREE.Vector3(0,1,0);v=b.clone().sub(o).normalize();r=0.2;}
  else if(spec.kind==='rot'){this.J['knee'+S].getWorldPosition(o);this.J['ankle'+S].getWorldPosition(b);u=new THREE.Vector3(0,-1,0);v=b.clone().sub(o).normalize();r=0.2;}
  else return null;
  const ang=Math.acos(clamp(u.dot(v),-1,1));if(ang<0.02){return {o,u,w:new THREE.Vector3(1,0,0),ang:0.001,r};}
  const w=v.clone().sub(u.clone().multiplyScalar(u.dot(v))).normalize();return {o,u,w,ang,r};
 }
 updateProps(dt,dur){
  if(this.props.walkway.visible){const sp=finite(this.data?.speed)?this.data.speed:1.25;
   for(const s of this.stripes){s.position.x-=dt*sp*0.9;if(s.position.x<-2.2)s.position.x+=14*0.32;}}
  if(this.props.ruler.visible){const h=finite(this.data?.height)?this.data.height/100:1.75;this.rulerBar.scale.y=h;this.rulerBar.position.y=h/2;this.rulerCap.position.y=h;}
 }
 updateCamera(dt,now){
  const g=this.camGoal,c=this.cam;if(!g)return;const k=1-Math.pow(0.04,dt);
  let dth=g.theta-c.theta;dth=Math.atan2(Math.sin(dth),Math.cos(dth));c.theta+=dth*k;c.phi+=(g.phi-c.phi)*k;c.radius+=(g.radius-c.radius)*k;
  c.target.x+=(g.target[0]-c.target.x)*k;c.target.y+=(g.target[1]-c.target.y)*k;c.target.z+=(g.target[2]-c.target.z)*k;
  const idle=now-this.user.at>5000;if(idle){this.user.dTheta*=0.985;this.user.dPhi*=0.985;this.user.zoom+=(1-this.user.zoom)*0.01;this.hud.classList.remove('touched');}
  const sway=this.reduced?0:this.anim==='map'?this.time*0.22:0.16*Math.sin(this.time*0.23);
  const th=c.theta+this.user.dTheta+(idle?sway:0)*(this.anim==='map'?1:1),ph=clamp(c.phi+this.user.dPhi,0.55,1.62),R=c.radius*this.user.zoom*(this.fit||1);
  this.camera.position.set(c.target.x+R*Math.sin(ph)*Math.sin(th),c.target.y+R*Math.cos(ph),c.target.z+R*Math.sin(ph)*Math.cos(th));
  this.camera.lookAt(c.target);
  this.camRight=(this.camRight||new T.Vector3()).setFromMatrixColumn(this.camera.matrixWorld,0).setY(0).normalize();
  this.camFwd=(this.camFwd||new T.Vector3()).set(c.target.x-this.camera.position.x,0,c.target.z-this.camera.position.z).normalize();
 }
 // ── Étiquettes projetées (zones, valeurs) ──
 project(v){const p=v.clone().project(this.camera);return {x:(p.x+1)/2*this.w,y:(1-p.y)/2*this.h,front:p.z<1};}
 updateLabels(){
  const tags=[];const D=this.data||{};
  for(const l of this.activeLabels||[]){const mu=this.muscles[l.key];let pos;
   if(mu)pos=mu.mesh.getWorldPosition(new T.Vector3());else if(l.key.startsWith('j:')){const j=this.joints[l.key.slice(2)];if(!j)continue;pos=j.ring.getWorldPosition(new T.Vector3());}else continue;
   tags.push({...this.project(pos),html:`<i class="z-${l.zone}"></i>${esc(l.text)}`,cls:l.map?'mz':'zone'});}
  for(const a of this.arcInfo||[]){const val=finite(a.value)?fr(a.value,0)+'°':fr(a.live,0)+'°';
   tags.push({...this.project(a.pos),html:`<i class="s-${a.side||'C'}"></i>${esc(a.label)} <b>${val}</b>${finite(a.value)?'':'<small>direct</small>'}`,cls:'tv'});}
  const cols=D.columns;if(cols)for(const [S] of SIDES){const c=this.dd.cols[S];if(!c.g.visible)continue;const v=c.g.position.clone();v.y=c.h+0.07;
   tags.push({...this.project(v),html:`<i class="s-${S}"></i>${S==='L'?'G':'D'} <b>${finite(cols[S])?fr(cols[S],cols.unit==='N'?0:1)+' '+esc(cols.unit):'—'}</b>`,cls:'tv col'});}
  if(cols&&finite(cols.L)&&finite(cols.R)&&cols.L>0&&cols.R>0){const lsi=100*Math.min(cols.L,cols.R)/Math.max(cols.L,cols.R);const v=new T.Vector3(0,Math.max(this.dd.cols.L.h,this.dd.cols.R.h)+0.2,this.dd.cols.L.g.position.z);
   tags.push({...this.project(v),html:`Symétrie <b>${fr(lsi,0)} %</b>`,cls:'tv sym'});}
  if(this.dd.apex.visible){tags.push({...this.project(this.dd.apex.position.clone().add(new T.Vector3(0.24,0,0))),html:`Hauteur <b>${fr(D.apex,1)} cm</b>`,cls:'tv'});}
  if(this.dd.hold.visible&&D.hold){const s=D.hold.side==='L'?1:-1;tags.push({...this.project(new T.Vector3(s*0.1+s*0.26,0.04,0.03)),html:`Tenue <b>${finite(D.hold.s)?fr(D.hold.s,1)+' s':'—'}</b> / 30 s`,cls:'tv'});}
  if(this.props.ruler.visible){tags.push({...this.project(new T.Vector3(-0.4,this.rulerCap.position.y+0.04,0)),html:`Taille <b>${finite(D.height)?fr(D.height,1)+' cm':'—'}</b>`,cls:'tv'});
   tags.push({...this.project(new T.Vector3(0,0.03,0.3)),html:`Masse <b>${finite(D.mass)?fr(D.mass,1)+' kg':'—'}</b>`,cls:'tv'});}
  if(this.props.walkway.visible&&this.anim==='walk'){tags.push({...this.project(new T.Vector3(0,0.02,0.5)),html:`Vitesse <b>${finite(D.speed)?fr(D.speed,2)+' m/s':'—'}</b>`,cls:'tv'});}
  if(this.anim==='chair30'&&finite(D.reps)){tags.push({...this.project(new T.Vector3(0.45,1.5,-0.3)),html:`<b class="big">${D.reps}</b> levers`,cls:'tv'});}
  // anti-chevauchement simple, de haut en bas
  tags.sort((a,b)=>a.y-b.y);for(let i=1;i<tags.length;i++)for(let j=0;j<i;j++){if(Math.abs(tags[i].x-tags[j].x)<150&&tags[i].y-tags[j].y<28)tags[i].y=tags[j].y+28;}
  // à droite de la scène, l'étiquette s'aligne sur son bord droit pour rester visible
  const html=tags.filter(t=>t.front).map(t=>{const x=Math.round(clamp(t.x,8,this.w-8)),y=Math.round(clamp(t.y-12,6,this.h-30));
   return `<span class="tag ${t.cls}" style="transform:translate(${x>this.w-(t.cls==='zone'||t.cls==='mz'?230:130)?`calc(${x}px - 100%)`:x+'px'},${y}px)">${t.html}</span>`;}).join('');
  if(html!==this.lastTags){this.hudTags.innerHTML=html;this.lastTags=html;}
 }
 renderExtra(){
  const ex=(this.data?.extra||[]).filter(([,v])=>finite(v));
  this.hudExtra.innerHTML=ex.map(([l,v,u])=>`<span><em>${esc(l)}</em><b>${fr(v,u==='m/s'?2:u==='ms'||u==='cm'?0:1)}</b><small>${esc(u)}</small></span>`).join('');
 }
 // ── Panneau de données (courbe synchronisée) ──
 drawCard(p){
  const kind=this.A.hud;const card=this.hudCard;
  const show=!!kind&&this.anim!=='map'&&this.anim!=='idle'&&!this.container?.classList.contains('hero-sim');
  if(show!==this.offsetOn){this.offsetOn=show;this.applyOffset();}
  if(!show){card.hidden=true;return;}card.hidden=false;
  const cv=this.hudCanvas;const W=cv.clientWidth||220,H=cv.clientHeight||92;const dpr=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  const D=this.data||{};const tEl=card.querySelector('.t'),rEl=card.querySelector('.r');
  const grid=(lines)=>{g.strokeStyle='rgba(236,226,204,.10)';g.lineWidth=1;for(const y of lines){g.beginPath();g.moveTo(0,y+.5);g.lineTo(W,y+.5);g.stroke();}};
  const curve=(fn,col,prog,ymax)=>{g.lineWidth=2;g.lineJoin='round';
   g.strokeStyle='rgba(236,226,204,.22)';g.beginPath();for(let i=0;i<=120;i++){const x=i/120*W,y=H-6-(H-14)*fn(i/120)/ymax;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();
   g.strokeStyle=col;g.beginPath();const n=Math.floor(120*prog);for(let i=0;i<=n;i++){const x=i/120*W,y=H-6-(H-14)*fn(i/120)/ymax;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();
   const cx=prog*W,cy=H-6-(H-14)*fn(prog)/ymax;g.fillStyle=col;g.beginPath();g.arc(cx,cy,4,0,7);g.fill();g.strokeStyle='rgba(236,226,204,.25)';g.beginPath();g.moveTo(cx+.5,0);g.lineTo(cx+.5,H);g.stroke();return fn(prog);};
  const dash=(y,col,label)=>{g.save();g.setLineDash([4,4]);g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();g.restore();
   if(label){g.fillStyle='rgba(238,230,212,.85)';g.font='600 11px Manrope,system-ui,sans-serif';g.fillText(label,W-g.measureText(label).width-4,y-4);}};
  if(kind==='iso'){
   const act=activeSide(this.A,p)||'R';const S=this.A.sides.find(s=>s[0]===act);const t=(p-S[1])/(S[2]-S[1]);const col=COLORS[act==='L'?'left':'right'];
   const cols=D.columns||{};const peak=cols[act];
   grid([H*0.25,H*0.5,H*0.75]);curve(x=>{const pp=S[1]+x*(S[2]-S[1]);return effort(this.A,pp)*(1+0.02*Math.sin(x*60));},col,t,1.15);
   dash(H-6-(H-14)/1.15,'rgba(238,230,212,.45)',finite(peak)?fr(peak,0)+' '+(cols.unit||'N'):'pic à saisir');
   tEl.innerHTML=`Force isométrique · <span class="s-${act}">${act==='L'?'gauche':'droite'}</span>`;
   rEl.textContent=finite(peak)?'Meilleur essai saisi : '+fr(peak,0)+' '+(cols.unit||'N'):'Courbe illustrative : la valeur vient de DynaMo';
  }else if(kind==='cmj'||kind==='dj'||kind==='sts'){
   const fn=kind==='cmj'?(x=>cmjForce(x,finite(D.power)?clamp(1.6+D.power/45,1.8,3.4):2.3)):kind==='dj'?(x=>djForce(x)):(x=>stsForce(x));
   grid([H-6-(H-14)/4,H-6-(H-14)*2/4,H-6-(H-14)*3/4]);dash(H-6-(H-14)/4,'rgba(238,230,212,.35)','1 × poids');
   const v=curve(fn,'#E2C995',p,4);
   tEl.textContent='Force verticale · plateformes';
   rEl.textContent=kind==='cmj'?(finite(D.apex)?'Hauteur '+fr(D.apex,1)+' cm'+(finite(D.power)?' · '+fr(D.power,1)+' W/kg':''):'Courbe illustrative · ×'+fr(v,1)+' poids'):
    kind==='dj'?(D.extra?.find(e=>e[0]==='RSI'&&finite(e[1]))?'RSI '+fr(D.extra.find(e=>e[0]==='RSI')[1],2)+' m/s':'Contact court, rebond'):(finite(D.sts)?'Temps pour se lever '+fr(D.sts,2)+' s':'Lever · debout · assis');
  }else if(kind==='cop'){
   const cop=D.cop||{};const ml=cop.ml??12,ap=cop.ap??18;const sc=Math.min((W-20)/Math.max(ml*1.25,30),(H-16)/Math.max(ap*1.25,30));const cx=W/2,cy=H/2;
   g.strokeStyle='rgba(236,226,204,.12)';g.beginPath();g.moveTo(cx+.5,4);g.lineTo(cx+.5,H-4);g.moveTo(8,cy+.5);g.lineTo(W-8,cy+.5);g.stroke();
   g.setLineDash([3,4]);g.strokeStyle='rgba(127,240,218,.45)';g.strokeRect(cx-ml*sc/2,cy-ap*sc/2,ml*sc,ap*sc);g.setLineDash([]);
   g.strokeStyle='#7FF0DA';g.lineWidth=1.6;g.beginPath();for(let i=0;i<150;i++){const [x,y]=copPoint(this.time*1.2-i*0.02,ml,ap);const X=cx+x*sc,Y=cy-y*sc;i?g.lineTo(X,Y):g.moveTo(X,Y);}g.stroke();
   const [x0,y0]=copPoint(this.time*1.2,ml,ap);g.fillStyle='#7FF0DA';g.beginPath();g.arc(cx+x0*sc,cy-y0*sc,3.5,0,7);g.fill();
   g.fillStyle='rgba(238,230,212,.6)';g.font='500 10px Manrope,system-ui,sans-serif';g.fillText('ML',W-22,cy-4);g.fillText('AP',cx+4,12);
   tEl.textContent='Centre de pression · stabilogramme';
   rEl.textContent=finite(cop.ml)||finite(cop.ap)?'Étendues '+fr(cop.ml,1)+' × '+fr(cop.ap,1)+' mm'+(finite(cop.vel)?' · '+fr(cop.vel,1)+' mm/s':''):'Tracé illustratif : les étendues viennent de ForceDecks';
  }else if(kind==='angle'){
   const tr=D.trace;const live=this.liveAngle(tr?.j);if(finite(live)){this.trace.push(live);if(this.trace.length>160)this.trace.shift();}
   const refs=(tr?.ref||[]).filter(finite);const ymax=Math.max(60,...this.trace,...refs)*1.12;
   grid([H*0.33,H*0.66]);
   (tr?.ref||[]).forEach((v,i)=>{if(finite(v))dash(H-6-(H-14)*v/ymax,i?COLORS.right:COLORS.left,(i?'D ':'G ')+fr(v,0)+'°');});
   g.strokeStyle='#7FF0DA';g.lineWidth=2;g.beginPath();this.trace.forEach((v,i)=>{const x=W-(this.trace.length-1-i)*(W/159),y=H-6-(H-14)*v/ymax;i?g.lineTo(x,y):g.moveTo(x,y);});g.stroke();
   if(this.trace.length){const v=this.trace[this.trace.length-1];g.fillStyle='#7FF0DA';g.beginPath();g.arc(W-2,H-6-(H-14)*v/ymax,3.5,0,7);g.fill();}
   tEl.textContent=(tr?.label||'Angle articulaire')+' · suivi HumanTrak';
   rEl.textContent=finite(live)?'Simulation '+fr(live,0)+'°'+(refs.length?' · pics saisis en pointillés':''):'';
  }else if(kind==='gait'){
   grid([H*0.5]);const sp=D.speed;const k=finite(sp)?clamp(sp/2,0,1):0;g.fillStyle='rgba(236,226,204,.10)';g.fillRect(0,H/2-6,W,12);
   g.fillStyle='#E2C995';g.fillRect(0,H/2-6,W*k,12);g.fillStyle='rgba(238,230,212,.6)';g.font='500 10px Manrope,system-ui,sans-serif';g.fillText('0',0,H/2+22);g.fillText('2 m/s',W-30,H/2+22);
   tEl.textContent='Vitesse de marche';rEl.textContent=finite(sp)?fr(sp,2)+' m/s · meilleur passage '+fr(D.best,2)+' s':'Lance le chrono : la vitesse s’affiche ici';
  }else if(kind==='count'){
   const n=finite(D.reps)?D.reps:0;g.fillStyle='#E2C995';g.font='600 50px Manrope,system-ui,sans-serif';g.fillText(String(n),8,H-20);
   g.fillStyle='rgba(238,230,212,.6)';g.font='500 12px Manrope,system-ui,sans-serif';g.fillText(n>1?'levers complets':'lever complet',10+g.measureText(String(n)).width*4.4,H-28);
   tEl.textContent='Lever de chaise · 30 s';rEl.textContent='HumanTrak compte les levers ; sinon « +1 lever ».';
  }
 }
 liveAngle(j){
  const THREE=T;if(!j)return null;const v=(n)=>this.J[n].getWorldPosition(new THREE.Vector3());
  const side=activeSide(this.A,this.phase)||'L';
  if(j==='knee'){const h=v('hip'+side),k=v('knee'+side),a=v('ankle'+side);return deg(Math.acos(clamp(k.clone().sub(h).normalize().dot(a.clone().sub(k).normalize()),-1,1)));}
  if(j==='shin'){const a=v('ankle'+side),k=v('knee'+side);return deg(Math.acos(clamp(k.sub(a).normalize().y,-1,1)));}
  if(j==='hiprot'){const k=v('knee'+side),a=v('ankle'+side);return deg(Math.acos(clamp(-a.sub(k).normalize().y,-1,1)));}
  return null;
 }
 dispose(){this.detach();this.renderer.dispose();}
}
