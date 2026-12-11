// KŌMØ Pulse · consultation iPad — silhouettes animées des tests (02/12/2026).
// Un squelette 2D (vue de profil ou de face) animé par images clés ; jambes au sol calculées par cinématique
// inverse (genou en avant), pour montrer au patient et au praticien le geste exact de chaque test.
// Canvas, aucune dépendance. prefers-reduced-motion : posture fixe au moment clé du geste.
const W=400,H=300,G=262;              // unités logiques, sol
const L={trunk:72,neck:10,head:13,ua:42,fa:38,th:60,sh:58,foot:20,heel:5,ankleH:6};
const rad=d=>d*Math.PI/180;
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

// ── Interpolation des images clés : chaque clé = [phase 0..1, {paramètres numériques ou booléens}] ──
function sample(keys,p){
 if(p<=keys[0][0])return {...keys[0][1]};
 for(let i=0;i<keys.length-1;i++){
  const [p0,a]=keys[i],[p1,b]=keys[i+1];
  if(p>=p0&&p<=p1){
   const t=ease((p-p0)/Math.max(1e-6,p1-p0)),o={};
   for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
    const x=a[k]??b[k],y=b[k]??a[k];
    o[k]=typeof x==='number'&&typeof y==='number'?lerp(x,y,t):(t<.5?x:y);
   }
   return o;
  }
 }
 return {...keys[keys.length-1][1]};
}
// Cinématique inverse à deux segments : hanche H, cheville A → genou (devant, en vue de profil).
function ik(H,A,l1=L.th,l2=L.sh,forward=1){
 const dx=A.x-H.x,dy=A.y-H.y,d=Math.min(Math.hypot(dx,dy),l1+l2-0.01);
 const a=Math.atan2(dy,dx),c=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
 const ang=a-forward*c;
 return {x:H.x+l1*Math.cos(ang),y:H.y+l1*Math.sin(ang)};
}
const pt=(o,len,deg)=>({x:o.x+len*Math.sin(rad(deg)),y:o.y+len*Math.cos(rad(deg))}); // 0° = vers le bas, + = vers l'avant

// ── Vue de profil ──
// q : px, py (bassin) · tr (tronc, ° vers l'avant) · hd (tête) · a1/e1 a2/e2 (bras proche/loin : angle depuis le bas,
// flexion du coude) · f1x f1y f2x f2y (chevilles, si pieds posés) ou t1 k1 t2 k2 (cuisse, genou en degrés) ·
// heel1/heel2 (talon levé, °) · eyes (0 fermé).
function sideSkeleton(q){
 const P={x:q.px,y:q.py};
 const N={x:P.x+L.trunk*Math.sin(rad(q.tr||0)),y:P.y-L.trunk*Math.cos(rad(q.tr||0))};
 const Hc={x:N.x+(L.neck+L.head)*Math.sin(rad((q.tr||0)+(q.hd||0))),y:N.y-(L.neck+L.head)*Math.cos(rad((q.tr||0)+(q.hd||0)))};
 const arm=(a,e)=>{const S={x:N.x,y:N.y+6};const E=pt(S,L.ua,a);const Wr=pt(E,L.fa,a+e);return [S,E,Wr]};
 const leg=(i)=>{
  if(q['f'+i+'x']!==undefined){
   const A={x:q['f'+i+'x'],y:q['f'+i+'y']??G-L.ankleH};
   const K=ik(P,A);return [P,K,A];
  }
  const K=pt(P,L.th,q['t'+i]||0),A=pt(K,L.sh,(q['t'+i]||0)-(q['k'+i]||0));return [P,K,A];
 };
 return {P,N,Hc,arm1:arm(q.a1??5,q.e1??10),arm2:arm(q.a2??-5,q.e2??10),leg1:leg(1),leg2:leg(2)};
}
// ── Vue de face (le patient regarde l'iPad : sa gauche est à droite de l'écran) ──
// q : px, py · lean (inclinaison latérale) · arms ('hips'|'down'|'side'|'up') · lL/lR : levée de jambe (0..1) ·
// kL/kR : flexion projetée (0..1) · vL/vR : genou vers l'intérieur (unités) · abL/abR : écart du genou (unités) ·
// seated · eyes.
function frontSkeleton(q){
 const P={x:q.px,y:q.py},lean=rad(q.lean||0);
 const N={x:P.x+L.trunk*Math.sin(lean),y:P.y-L.trunk*Math.cos(lean)};
 const Hc={x:N.x+(L.neck+L.head)*Math.sin(lean),y:N.y-(L.neck+L.head)*Math.cos(lean)};
 const hip=s=>({x:P.x+s*14*Math.cos(lean),y:P.y+s*14*Math.sin(lean)});
 const sh=s=>({x:N.x+s*22,y:N.y+8});
 const legs={},arms={};
 for(const [side,s] of [['R',-1],['L',1]]){ // R = jambe droite du patient, à gauche de l'écran
  const Hp=hip(s);
  if(q.seated){
   const K={x:Hp.x+s*(4+(q['ab'+side]||0)),y:Hp.y+12};
   const sw=rad(q['rot'+side]||0);
   const A={x:K.x+s*L.sh*Math.sin(sw),y:K.y+L.sh*Math.cos(sw)};
   legs[side]=[Hp,K,A];
  }else{
   const lift=q['l'+side]||0,bend=q['k'+side]||0;
   const footY=G-L.ankleH-lift*46;
   const len=(L.th+L.sh)*(1-0.32*bend)-lift*10;
   const ax=Hp.x+s*(q.stance??4);
   const ay=Math.min(footY,Hp.y+len);
   const A={x:ax,y:Math.max(Hp.y+20,ay)};
   const K={x:(Hp.x+A.x)/2-s*(q['v'+side]||0)+s*lift*3,y:(Hp.y+A.y)/2-lift*8};
   legs[side]=[Hp,K,A];
  }
  const S=sh(s),mode=q.arms||'down';
  let E,Wr;
  if(mode==='hips'){E={x:S.x+s*16,y:S.y+26};Wr={x:hip(s).x+s*4,y:P.y-6};}
  else if(mode==='up'){E={x:S.x+s*6,y:S.y-38};Wr={x:S.x+s*4,y:S.y-76};}
  else if(mode==='side'){E={x:S.x+s*36,y:S.y+18};Wr={x:S.x+s*66,y:S.y+30};}
  else {E={x:S.x+s*6,y:S.y+40};Wr={x:S.x+s*8,y:S.y+76};}
  arms[side]=[S,E,Wr];
 }
 return {P,N,Hc,legs,arms};
}

// ── Décors ──
function props(ctx,c,list,q,phase){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const p of list){
  if(p==='ground'){ctx.strokeStyle=c.line;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(30,G);ctx.lineTo(370,G);ctx.stroke();}
  if(p==='plates'||p==='plate1'){
   const glow=0.45+0.35*Math.sin(phase*Math.PI*2);
   ctx.fillStyle=c.plate;ctx.strokeStyle=c.accent;ctx.globalAlpha=glow;ctx.lineWidth=1.2;
   const xs=p==='plates'?(q.plateX??[150,200]):[q.plateX?.[0]??175];
   for(const x of xs){ctx.beginPath();ctx.roundRect(x-22,G-5,44,6,2);ctx.fill();ctx.stroke();}
   ctx.globalAlpha=1;
  }
  if(p==='table'||p==='chair'||p==='stool'){
   const sx=q.seatX??170,sy=q.seatY??G-L.sh-L.ankleH+2;
   ctx.strokeStyle=c.line;ctx.lineWidth=3;ctx.beginPath();
   const w=p==='table'?120:p==='stool'?44:56;
   ctx.moveTo(sx-w*0.62,sy);ctx.lineTo(sx+w*0.38,sy);
   if(p==='table'){ctx.moveTo(sx-w*0.55,sy);ctx.lineTo(sx-w*0.55,G);ctx.moveTo(sx+w*0.3,sy);ctx.lineTo(sx+w*0.3,G);}
   else{ctx.moveTo(sx-w*0.52,sy);ctx.lineTo(sx-w*0.52,G);ctx.moveTo(sx+w*0.3,sy);ctx.lineTo(sx+w*0.3,G);}
   if(p==='chair'){ctx.moveTo(sx-w*0.62,sy);ctx.lineTo(sx-w*0.66,sy-58);}
   ctx.stroke();
  }
  if(p==='box'){ctx.strokeStyle=c.line;ctx.lineWidth=2.5;ctx.beginPath();ctx.rect(q.boxX??88,G-34,58,34);ctx.stroke();}
  if(p==='wall'){ctx.strokeStyle=c.line;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q.wallX??330,G);ctx.lineTo(q.wallX??330,60);ctx.stroke();}
  if(p==='camera'){
   const x=q.camX??352,y=150;ctx.strokeStyle=c.line;ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(x,y+10);ctx.lineTo(x-10,G);ctx.moveTo(x,y+10);ctx.lineTo(x+10,G);ctx.moveTo(x,y+10);ctx.lineTo(x,G);ctx.stroke();
   ctx.fillStyle=c.line;ctx.beginPath();ctx.roundRect(x-16,y-6,32,14,3);ctx.fill();
   ctx.fillStyle=c.accent;ctx.globalAlpha=0.5+0.5*Math.abs(Math.sin(phase*Math.PI*4));ctx.beginPath();ctx.arc(x-9,y+1,2.6,0,7);ctx.fill();ctx.globalAlpha=1;
   ctx.strokeStyle=c.accent;ctx.globalAlpha=.18;ctx.lineWidth=1;ctx.setLineDash([3,5]);
   ctx.beginPath();ctx.moveTo(x-16,y);ctx.lineTo(60,80);ctx.moveTo(x-16,y+6);ctx.lineTo(60,G);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
  }
  if(p==='track'){
   ctx.strokeStyle=c.line;ctx.lineWidth=2;const off=(phase*80)%40;
   for(let x=40-off;x<370;x+=40){ctx.beginPath();ctx.moveTo(x,G+7);ctx.lineTo(x+16,G+7);ctx.stroke();}
  }
  if(p==='cones'){ctx.fillStyle=c.line;for(const x of [70,330]){ctx.beginPath();ctx.moveTo(x-7,G);ctx.lineTo(x,G-16);ctx.lineTo(x+7,G);ctx.fill();}}
 }
 ctx.restore();
}
function arrow(ctx,c,x,y,dx,dy,phase){
 const k=0.55+0.45*Math.sin(phase*Math.PI*2*2);
 ctx.save();ctx.strokeStyle=c.accent;ctx.fillStyle=c.accent;ctx.globalAlpha=k;ctx.lineWidth=3;ctx.lineCap='round';
 const ex=x+dx*(0.75+0.25*k),ey=y+dy*(0.75+0.25*k);
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
 const a=Math.atan2(dy,dx);ctx.beginPath();ctx.moveTo(ex+Math.cos(a)*7,ey+Math.sin(a)*7);
 ctx.lineTo(ex+Math.cos(a+2.4)*7,ey+Math.sin(a+2.4)*7);ctx.lineTo(ex+Math.cos(a-2.4)*7,ey+Math.sin(a-2.4)*7);ctx.fill();ctx.restore();
}
function pad(ctx,c,x,y,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=c.device;ctx.strokeStyle=c.accent;ctx.lineWidth=1.4;
 ctx.beginPath();ctx.roundRect(-5,-11,10,22,4);ctx.fill();ctx.stroke();ctx.restore();}
function arcAt(ctx,c,o,from,to,r=22,label=''){
 ctx.save();ctx.strokeStyle=c.accent;ctx.globalAlpha=.85;ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(o.x,o.y,r,from,to,to<from);ctx.stroke();
 if(label){ctx.globalAlpha=1;ctx.fillStyle=c.accent;ctx.font='600 13px Manrope, system-ui, sans-serif';const m=(from+to)/2;ctx.fillText(label,o.x+Math.cos(m)*(r+10)-6,o.y+Math.sin(m)*(r+10)+4);}
 ctx.restore();
}

// ── Dessin du corps ──
function limb(ctx,pts,w){ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(const p of pts.slice(1))ctx.lineTo(p.x,p.y);ctx.stroke();}
function foot(ctx,A,dir,heel=0,w=5){
 const h=rad(heel);
 const toe={x:A.x+dir*L.foot*Math.cos(h),y:A.y+L.ankleH-L.foot*Math.sin(h)*0.6};
 const back={x:A.x-dir*L.heel,y:A.y+L.ankleH-(heel?2:0)};
 ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(back.x,back.y);ctx.lineTo(toe.x,toe.y);ctx.stroke();
 ctx.lineWidth=w*0.8;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(A.x,A.y+L.ankleH-1);ctx.stroke();
}
function head(ctx,c,Hc,eyes,dirX){
 ctx.lineWidth=3.2;ctx.beginPath();ctx.arc(Hc.x,Hc.y,L.head,0,7);ctx.stroke();
 if(dirX!==null){ // profil : un œil
  ctx.save();ctx.fillStyle=c.figure;if(eyes===0){ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(Hc.x+dirX*4,Hc.y-1);ctx.lineTo(Hc.x+dirX*9,Hc.y-1);ctx.stroke();}
  else{ctx.beginPath();ctx.arc(Hc.x+dirX*6.5,Hc.y-2,1.8,0,7);ctx.fill();}ctx.restore();
 }else{
  ctx.save();ctx.fillStyle=c.figure;
  for(const s of [-1,1]){if(eyes===0){ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(Hc.x+s*3,Hc.y-1);ctx.lineTo(Hc.x+s*8,Hc.y-1);ctx.stroke();}
   else{ctx.beginPath();ctx.arc(Hc.x+s*5,Hc.y-2,1.8,0,7);ctx.fill();}}
  ctx.restore();
 }
}
function drawSide(ctx,c,q){
 const s=sideSkeleton(q);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 // membres éloignés, atténués
 ctx.strokeStyle=c.figureFar;
 limb(ctx,s.leg2,7);foot(ctx,s.leg2[2],1,q.heel2||0,5);limb(ctx,s.arm2,5.5);
 ctx.strokeStyle=c.figure;
 limb(ctx,[s.P,s.N],9);
 limb(ctx,s.leg1,8);foot(ctx,s.leg1[2],1,q.heel1||0,5.5);
 limb(ctx,s.arm1,6);
 head(ctx,c,s.Hc,q.eyes,1);
 ctx.fillStyle=c.joint;for(const p of [s.P,s.leg1[1],s.leg1[2],s.arm1[1]]){ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,7);ctx.fill();}
 ctx.restore();return s;
}
function drawFront(ctx,c,q){
 const s=frontSkeleton(q);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=c.figure;
 for(const side of ['R','L']){limb(ctx,s.legs[side],8);const A=s.legs[side][2];
  ctx.lineWidth=5.5;ctx.beginPath();ctx.moveTo(A.x-(side==='R'?10:-10)*0.2,A.y+L.ankleH);ctx.lineTo(A.x+(side==='R'?-9:9),A.y+L.ankleH);ctx.stroke();}
 ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(s.legs.R[0].x,s.legs.R[0].y);ctx.lineTo(s.legs.L[0].x,s.legs.L[0].y);ctx.stroke();
 limb(ctx,[s.P,s.N],9);
 ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(s.arms.R[0].x,s.arms.R[0].y);ctx.lineTo(s.arms.L[0].x,s.arms.L[0].y);ctx.stroke();
 for(const side of ['R','L'])limb(ctx,s.arms[side],6);
 head(ctx,c,s.Hc,q.eyes,null);
 ctx.fillStyle=c.joint;for(const side of ['R','L'])for(const p of [s.legs[side][1]]){ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,7);ctx.fill();}
 ctx.restore();return s;
}

// ── Bibliothèque des gestes ──
const SEAT={px:160,py:G-L.sh-L.ankleH-4};
const seatedLegs=(dx=0,dk=0)=>({f1x:SEAT.px+L.th+dx,f1y:G-L.ankleH+dk,f2x:SEAT.px+L.th-4+dx,f2y:G-L.ankleH+dk});
const stand=(x=190,dip=0,back=0,tr=0,air=0,fx1=x+3,fx2=x-1)=>({px:x-back,py:G-L.ankleH-(L.th+L.sh-0.8)+dip-air,tr,f1x:fx1,f1y:G-L.ankleH-air,f2x:fx2,f2y:G-L.ankleH-air});
const handsHips={a1:-30,e1:85,a2:-34,e2:85},crossed={a1:12,e1:150,a2:8,e2:150};
const tableLeg=(t,k)=>({t1:t,k1:k,t2:t-2,k2:k});
export const ANIMS={
 grip:{view:'side',dur:2600,props:['ground','table'],prop:{seatX:SEAT.px+20,seatY:SEAT.py+6},
  keys:[[0,{...SEAT,tr:2,a1:4,e1:86,a2:2,e2:80,...tableLeg(88,88),hd:0}],[1,{...SEAT,tr:2,a1:4,e1:86,a2:2,e2:80,...tableLeg(88,88)}]],
  fx:(ctx,c,s,p)=>{const h=s.arm1[2],k=0.5+0.5*Math.sin(p*Math.PI*2*2);ctx.save();ctx.fillStyle=c.device;ctx.strokeStyle=c.accent;ctx.lineWidth=1.6;
   ctx.beginPath();ctx.roundRect(h.x-5,h.y-14,14,26,5);ctx.fill();ctx.stroke();
   for(let i=1;i<=3;i++){ctx.globalAlpha=k*(1-i/4);ctx.beginPath();ctx.arc(h.x+2,h.y,8+i*7*k,-.9,.9);ctx.stroke();}ctx.restore();}},
 knee_ext:{view:'side',dur:2400,props:['ground','table'],prop:{seatX:SEAT.px+20,seatY:SEAT.py+6},
  keys:[[0,{...SEAT,...crossed,...tableLeg(88,90)}],[.5,{...SEAT,...crossed,...tableLeg(88,84)}],[1,{...SEAT,...crossed,...tableLeg(88,90)}]],
  fx:(ctx,c,s,p)=>{const A=s.leg1[2],K=s.leg1[1];const x=lerp(K.x,A.x,.82)+7,y=lerp(K.y,A.y,.82);pad(ctx,c,x,y);arrow(ctx,c,x+8,y,26,0,p);}},
 knee_flex:{view:'side',dur:2400,props:['ground','table'],prop:{seatX:SEAT.px+20,seatY:SEAT.py+6},
  keys:[[0,{...SEAT,a1:20,e1:60,a2:18,e2:60,...tableLeg(88,90)}],[.5,{...SEAT,a1:20,e1:60,a2:18,e2:60,...tableLeg(88,96)}],[1,{...SEAT,a1:20,e1:60,a2:18,e2:60,...tableLeg(88,90)}]],
  fx:(ctx,c,s,p)=>{const A=s.leg1[2],K=s.leg1[1];const x=lerp(K.x,A.x,.85)-7,y=lerp(K.y,A.y,.85);pad(ctx,c,x,y);arrow(ctx,c,x-8,y,-26,0,p);}},
 hip_flex:{view:'side',dur:2400,props:['ground','table'],prop:{seatX:SEAT.px+20,seatY:SEAT.py+6},
  keys:[[0,{...SEAT,a1:20,e1:60,a2:18,e2:60,...tableLeg(88,88)}],[.5,{...SEAT,a1:20,e1:60,a2:18,e2:60,...tableLeg(96,96)}],[1,{...SEAT,a1:20,e1:60,a2:18,e2:60,...tableLeg(88,88)}]],
  fx:(ctx,c,s,p)=>{const K=s.leg1[1],P=s.P;const x=lerp(P.x,K.x,.82),y=lerp(P.y,K.y,.82)-9;pad(ctx,c,x,y,Math.PI/2);arrow(ctx,c,x,y-8,0,-26,p);}},
 elbow:{view:'side',dur:2400,props:['ground','table'],prop:{seatX:SEAT.px+20,seatY:SEAT.py+6},
  keys:[[0,{...SEAT,a1:0,e1:90,a2:0,e2:20,...tableLeg(88,88)}],[.5,{...SEAT,a1:0,e1:96,a2:0,e2:20,...tableLeg(88,88)}],[1,{...SEAT,a1:0,e1:90,a2:0,e2:20,...tableLeg(88,88)}]],
  fx:(ctx,c,s,p)=>{const Wr=s.arm1[2],E=s.arm1[1];const x=lerp(E.x,Wr.x,.8),y=lerp(E.y,Wr.y,.8)-8;pad(ctx,c,x,y,Math.PI/2);arrow(ctx,c,x,y-8,0,-24,p);}},
 hip_abd:{view:'front',dur:2400,props:['ground','stool'],prop:{seatX:212,seatY:G-L.sh-14},
  keys:[[0,{px:200,py:G-L.sh-24,seated:1,arms:'down',abL:0,abR:0}],[.5,{px:200,py:G-L.sh-24,seated:1,arms:'down',abL:7,abR:0}],[1,{px:200,py:G-L.sh-24,seated:1,arms:'down',abL:0,abR:0}]],
  fx:(ctx,c,s,p)=>{const K=s.legs.L[1];pad(ctx,c,K.x+9,K.y);arrow(ctx,c,K.x+16,K.y,26,0,p);}},
 weigh:{view:'side',dur:3000,props:['ground','plates'],prop:{plateX:[180,180]},
  keys:[[0,{...stand(190),a1:4,e1:8,a2:-4,e2:8}],[1,{...stand(190),a1:4,e1:8,a2:-4,e2:8}]],
  fx:(ctx,c,s,p)=>{ctx.save();ctx.fillStyle=c.accent;ctx.font='600 15px Manrope, system-ui, sans-serif';ctx.globalAlpha=.9;ctx.fillText('kg',232,G-14);ctx.restore();}},
 stand:{view:'front',dur:4200,props:['ground','plates'],prop:{plateX:[186,214]},
  keys:[[0,{px:200,py:G-L.ankleH-112,arms:'hips',lean:-1,stance:12}],[.5,{px:200,py:G-L.ankleH-112,arms:'hips',lean:1,stance:12}],[1,{px:200,py:G-L.ankleH-112,arms:'hips',lean:-1,stance:12}]],
  fx:(ctx,c,s,p)=>cop(ctx,c,p,5)},
 stand_ec:{view:'front',dur:4200,props:['ground','plates'],prop:{plateX:[186,214]},
  keys:[[0,{px:200,py:G-L.ankleH-112,arms:'hips',lean:-2,stance:12,eyes:0}],[.5,{px:200,py:G-L.ankleH-112,arms:'hips',lean:2,stance:12,eyes:0}],[1,{px:200,py:G-L.ankleH-112,arms:'hips',lean:-2,stance:12,eyes:0}]],
  fx:(ctx,c,s,p)=>cop(ctx,c,p,10)},
 sls_left:{view:'front',dur:4200,props:['ground','plate1'],prop:{plateX:[214]},
  keys:[[0,{px:206,py:G-L.ankleH-112,arms:'hips',lean:-1.5,stance:8,lR:0}],[.18,{px:210,py:G-L.ankleH-112,arms:'hips',lean:-2,stance:8,lR:1,kR:.5}],[.6,{px:210,py:G-L.ankleH-112,arms:'hips',lean:-0.5,stance:8,lR:1,kR:.5}],[.85,{px:210,py:G-L.ankleH-112,arms:'hips',lean:-2.5,stance:8,lR:1,kR:.5}],[1,{px:206,py:G-L.ankleH-112,arms:'hips',lean:-1.5,stance:8,lR:0}]]},
 sls_right:{view:'front',dur:4200,props:['ground','plate1'],prop:{plateX:[186]},
  keys:[[0,{px:194,py:G-L.ankleH-112,arms:'hips',lean:1.5,stance:8,lL:0}],[.18,{px:190,py:G-L.ankleH-112,arms:'hips',lean:2,stance:8,lL:1,kL:.5}],[.6,{px:190,py:G-L.ankleH-112,arms:'hips',lean:.5,stance:8,lL:1,kL:.5}],[.85,{px:190,py:G-L.ankleH-112,arms:'hips',lean:2.5,stance:8,lL:1,kL:.5}],[1,{px:194,py:G-L.ankleH-112,arms:'hips',lean:1.5,stance:8,lL:0}]]},
 sts:{view:'side',dur:4200,props:['ground','chair','plates'],prop:{seatX:SEAT.px+14,seatY:SEAT.py+6,plateX:[SEAT.px+L.th,SEAT.px+L.th]},
  keys:[[0,{...SEAT,tr:2,...crossed,...seatedLegs()}],[.15,{...SEAT,tr:2,...crossed,...seatedLegs()}],[.3,{...SEAT,px:SEAT.px+8,tr:38,...crossed,...seatedLegs()}],
   [.48,{...stand(SEAT.px+L.th-6,0,0,2,0,SEAT.px+L.th,SEAT.px+L.th-4),...crossed}],[.62,{...stand(SEAT.px+L.th-6,0,0,2,0,SEAT.px+L.th,SEAT.px+L.th-4),...crossed}],
   [.8,{...SEAT,px:SEAT.px+8,tr:34,...crossed,...seatedLegs()}],[1,{...SEAT,tr:2,...crossed,...seatedLegs()}]]},
 chair30:{view:'side',dur:2600,props:['ground','chair','camera'],prop:{seatX:SEAT.px+14,seatY:SEAT.py+6},
  keys:[[0,{...SEAT,tr:4,...crossed,...seatedLegs()}],[.22,{...SEAT,px:SEAT.px+8,tr:36,...crossed,...seatedLegs()}],
   [.45,{...stand(SEAT.px+L.th-6,0,0,2,0,SEAT.px+L.th,SEAT.px+L.th-4),...crossed}],[.7,{...SEAT,px:SEAT.px+8,tr:32,...crossed,...seatedLegs()}],[1,{...SEAT,tr:4,...crossed,...seatedLegs()}]],
  fx:(ctx,c,s,p,n)=>{ctx.save();ctx.fillStyle=c.accent;ctx.font='650 28px Manrope, system-ui, sans-serif';const n1=n%30+1;ctx.fillText(String(n1),300,110);ctx.font='500 12px Manrope, system-ui, sans-serif';ctx.globalAlpha=.7;ctx.fillText(n1>1?'levers':'lever',300,126);ctx.restore();}},
 cmj:{view:'side',dur:2400,props:['ground','plates'],prop:{plateX:[195,195]},
  keys:[[0,{...stand(192),...handsHips}],[.22,{...stand(192),...handsHips}],[.42,{...stand(192,34,10,32),...handsHips}],[.55,{...stand(192,-4,0,4),...handsHips}],
   [.68,{...stand(192,-4,0,2,42),...handsHips}],[.8,{...stand(192,-4,0,4),...handsHips}],[.88,{...stand(192,16,5,16),...handsHips}],[1,{...stand(192),...handsHips}]]},
 sl_jump:{view:'side',dur:2400,props:['ground','plate1'],prop:{plateX:[198]},
  keys:[[0,{...stand(194),...handsHips,f2x:undefined,t2:-12,k2:70}],[.22,{...stand(194),...handsHips,t2:-12,k2:70}],[.42,{...stand(194,28,8,30),...handsHips,t2:-6,k2:80}],
   [.56,{...stand(194,-4,0,4),...handsHips,t2:-14,k2:70}],[.68,{...stand(194,-4,0,2,30),...handsHips,t2:-14,k2:70}],[.82,{...stand(194,12,4,14),...handsHips,t2:-12,k2:70}],[1,{...stand(194),...handsHips,t2:-12,k2:70}]].map(([p,q])=>[p,(({f2x,f2y,...r})=>r)(q)])},
 drop_jump:{view:'side',dur:3000,props:['ground','box','plates'],prop:{boxX:92,plateX:[205,205]},
  keys:[[0,{...stand(118,0,0,2,34,124,118),...handsHips}],[.18,{...stand(118,0,0,2,34,124,118),...handsHips}],[.3,{...stand(160,-2,0,4,30,168,160),...handsHips}],
   [.42,{...stand(200,14,4,14,0,206,200),...handsHips}],[.5,{...stand(200,-4,0,4,0,206,200),...handsHips}],[.64,{...stand(200,-4,0,2,40,206,200),...handsHips}],[.78,{...stand(200,10,3,10,0,206,200),...handsHips}],[1,{...stand(200,0,0,2,0,206,200),...handsHips}]]},
 lunge:{view:'side',dur:3200,props:['ground','camera'],prop:{camX:356},
  keys:[[0,{px:182,py:G-L.ankleH-110,tr:2,...handsHips,f1x:222,f2x:146,heel2:30}],[.25,{px:182,py:G-L.ankleH-110,tr:2,...handsHips,f1x:222,f2x:146,heel2:30}],
   [.55,{px:198,py:G-L.ankleH-92,tr:4,...handsHips,f1x:222,f2x:146,heel2:38}],[.75,{px:198,py:G-L.ankleH-92,tr:4,...handsHips,f1x:222,f2x:146,heel2:38}],[1,{px:182,py:G-L.ankleH-110,tr:2,...handsHips,f1x:222,f2x:146,heel2:30}]],
  fx:(ctx,c,s,p)=>{const A=s.leg1[2],K=s.leg1[1];const a=Math.atan2(K.y-A.y,K.x-A.x);arcAt(ctx,c,A,-Math.PI/2,a,26);}},
 hip_rot:{view:'front',dur:3600,props:['ground','stool','camera'],prop:{seatX:212,seatY:G-L.sh-14,camX:356},
  keys:[[0,{px:200,py:G-L.sh-24,seated:1,arms:'down',rotL:0}],[.3,{px:200,py:G-L.sh-24,seated:1,arms:'down',rotL:34}],[.5,{px:200,py:G-L.sh-24,seated:1,arms:'down',rotL:0}],[.8,{px:200,py:G-L.sh-24,seated:1,arms:'down',rotL:-30}],[1,{px:200,py:G-L.sh-24,seated:1,arms:'down',rotL:0}]],
  fx:(ctx,c,s,p)=>{const K=s.legs.L[1];arcAt(ctx,c,K,Math.PI/2-0.6,Math.PI/2+0.6,L.sh*0.9);}},
 squat:{view:'side',dur:3000,props:['ground','camera'],
  keys:[[0,{...stand(190),a1:80,e1:0,a2:78,e2:0}],[.15,{...stand(190),a1:80,e1:0,a2:78,e2:0}],[.5,{...stand(190,62,26,34),a1:86,e1:0,a2:84,e2:0}],[.65,{...stand(190,62,26,34),a1:86,e1:0,a2:84,e2:0}],[1,{...stand(190),a1:80,e1:0,a2:78,e2:0}]]},
 ohs:{view:'side',dur:3000,props:['ground','camera'],
  keys:[[0,{...stand(190),a1:150,e1:0,a2:148,e2:0}],[.15,{...stand(190),a1:150,e1:0,a2:148,e2:0}],[.5,{...stand(190,60,24,26),a1:134,e1:0,a2:132,e2:0}],[.65,{...stand(190,60,24,26),a1:134,e1:0,a2:132,e2:0}],[1,{...stand(190),a1:150,e1:0,a2:148,e2:0}]]},
 sl_squat:{view:'front',dur:3200,props:['ground','camera'],prop:{camX:356},
  keys:[[0,{px:206,py:G-L.ankleH-112,arms:'hips',stance:8,lR:.7,kR:.4}],[.2,{px:206,py:G-L.ankleH-112,arms:'hips',stance:8,lR:.7,kR:.4}],[.55,{px:206,py:G-L.ankleH-86,arms:'hips',stance:8,lR:.7,kR:.4,kL:.8,vL:7,lean:-2}],[.7,{px:206,py:G-L.ankleH-86,arms:'hips',stance:8,lR:.7,kR:.4,kL:.8,vL:7,lean:-2}],[1,{px:206,py:G-L.ankleH-112,arms:'hips',stance:8,lR:.7,kR:.4}]],
  fx:(ctx,c,s,p)=>{const H=s.legs.L[0],A=s.legs.L[2];ctx.save();ctx.strokeStyle=c.accent;ctx.globalAlpha=.4;ctx.setLineDash([4,5]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(H.x,H.y);ctx.lineTo(A.x,A.y);ctx.stroke();ctx.restore();}},
 walk:{view:'side',dur:1300,props:['ground','track','cones'],walk:true},
 walk3d:{view:'side',dur:1300,props:['ground','track','camera'],walk:true,arcs:true}
};
function cop(ctx,c,p,amp){
 ctx.save();ctx.strokeStyle=c.accent;ctx.globalAlpha=.75;ctx.lineWidth=1.4;ctx.beginPath();
 for(let i=0;i<=60;i++){const t=p-i/240;const x=200+amp*Math.sin(t*Math.PI*2*1.7)+amp*.4*Math.sin(t*Math.PI*2*4.3),y=G+16+amp*.5*Math.sin(t*Math.PI*2*2.3);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
 ctx.stroke();ctx.restore();
}
// Marche : cycle d'une jambe (phase 0..1), appui 0–0,6 puis oscillation (pic de flexion du genou ≈ 60° à 0,73).
function gaitLeg(ph){
 ph=((ph%1)+1)%1;
 if(ph<0.6){const t=ph/0.6;return {t:lerp(24,-16,t),k:5+10*Math.sin(Math.PI*Math.min(1,t*1.6))*(t<.62?1:0)};}
 const t=(ph-0.6)/0.4;return {t:lerp(-16,24,ease(t)),k:60*Math.sin(Math.PI*Math.min(1,t*1.15))};
}
function walkPose(p){
 const a=gaitLeg(p),b=gaitLeg(p+0.5);
 const px=190;
 const legY=l=>L.th*Math.cos(rad(l.t))+L.sh*Math.cos(rad(l.t-l.k));
 const support=Math.max(legY(a),legY(b));
 return {px,py:G-L.ankleH-support,tr:4,t1:a.t,k1:a.k,t2:b.t,k2:b.k,a1:-18*Math.sin(p*Math.PI*2),e1:18,a2:18*Math.sin(p*Math.PI*2),e2:18};
}

// ── Montage ──
export function mountFigure(canvas,animId){
 const ctx=canvas.getContext('2d');
 const css=getComputedStyle(canvas);
 const v=(n,d)=>css.getPropertyValue(n).trim()||d;
 const c={figure:v('--fig','#E9DFC9'),figureFar:v('--fig-far','rgba(233,223,201,.38)'),joint:v('--fig-joint','#C9A96E'),
  accent:v('--accent','#C9A96E'),line:v('--fig-line','rgba(160,180,170,.45)'),plate:v('--fig-plate','rgba(201,169,110,.18)'),device:v('--fig-device','#222428')};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let id=animId,raf=0,start=performance.now(),alive=true;
 function size(){
  const r=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.max(10,Math.round(r.width*dpr));canvas.height=Math.max(10,Math.round(r.height*dpr));
 }
 function frame(now){
  if(!alive)return;
  const A=ANIMS[id]||ANIMS.stand;
  const elapsed=now-start,cycle=Math.floor(elapsed/A.dur);
  const p=reduced?(A.walk?0.7:0.5):(elapsed%A.dur)/A.dur;
  const sw=canvas.width,sh=canvas.height,k=Math.min(sw/W,sh/H);
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,sw,sh);
  ctx.setTransform(k,0,0,k,(sw-W*k)/2,(sh-H*k)/2);
  const q=A.walk?walkPose(p):sample(A.keys,p);
  props(ctx,c,A.props||[],{...(A.prop||{}),...q},p);
  const s=A.view==='front'?drawFront(ctx,c,q):drawSide(ctx,c,q);
  if(A.arcs&&s.leg1){const K=s.leg1[1],P=s.P;const kneeA=Math.atan2(s.leg1[2].y-K.y,s.leg1[2].x-K.x),thighA=Math.atan2(K.y-P.y,K.x-P.x);arcAt(ctx,c,K,thighA,kneeA,16);}
  A.fx?.(ctx,c,s,p,cycle);
  if(!reduced)raf=requestAnimationFrame(frame);
 }
 const ro=new ResizeObserver(()=>{size();if(reduced)frame(performance.now())});ro.observe(canvas);
 size();raf=requestAnimationFrame(frame);
 return {set(next){id=next;start=performance.now();if(reduced)frame(performance.now())},
  stop(){alive=false;cancelAnimationFrame(raf);ro.disconnect()}};
}
