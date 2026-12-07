// KŌMØ Réseau — visioconférence référent ↔ centre (07/12/2026).
// WebRTC pair à pair, chiffré (DTLS-SRTP) : l'image et le son ne passent par aucun serveur KŌMØ et ne sont jamais
// enregistrés. Seuls les messages de connexion (SDP, candidats ICE) transitent par la base, via les fonctions
// network_visio_* ; ils sont effacés à la fin de l'appel.
// Poignée de main : chaque côté annonce sa connexion (« hello ») ; à chaque « hello » du centre, le référent répond
// par une offre neuve adressée à cette connexion (identifiant de négociation « nid ») ; le centre répond. Si le
// référent relance l'appel, son nouveau « hello » fait renvoyer le sien au centre. Réponses et candidats ICE d'une
// négociation périmée sont ignorés. Les candidats locaux attendent l'envoi de l'offre (ou de la réponse).
// Sans serveur TURN, la connexion directe peut échouer derrière certains pare-feu d'entreprise (décision à prendre).
const ICE_SERVERS=[{urls:'stun:stun.cloudflare.com:3478'}];
const VIDEO={width:{ideal:1280},height:{ideal:720}};

export function createVisio({sb,reviewId,side,localVideo,remoteVideo,onState=()=>{},iceServers=ICE_SERVERS,pollMs=800}){
 const me=crypto.randomUUID();
 let pc=null,peer=null,stream=null,cursor=0,timer=null,closed=false,state='idle',facing='user';
 let inbox=[],outbox=[],sdpSent=false,nid=null,myHello=0;
 const set=(next,detail='')=>{state=next;try{onState(next,detail)}catch(e){console.warn('[visio]',e)}};
 const push=async(kind,payload={})=>{
  const {data,error}=await sb.rpc('network_visio_push',{p_review:reviewId,p_connection:me,p_kind:kind,p_payload:payload});
  if(error)throw Object.assign(new Error(error.message),{code:(error.message||'').trim()});
  return data;
 };

 function newPeer(remoteId,id){
  if(pc){pc.onicecandidate=pc.ontrack=pc.onconnectionstatechange=null;pc.close();}
  peer=remoteId;nid=id;inbox=[];outbox=[];sdpSent=false;
  pc=new RTCPeerConnection({iceServers});
  for(const t of stream.getTracks())pc.addTrack(t,stream);
  pc.onicecandidate=e=>{
   if(!e.candidate)return;
   const candidate=e.candidate.toJSON();
   if(sdpSent)push('ice',{for:remoteId,nid:id,candidate}).catch(()=>{});else outbox.push(candidate);
  };
  pc.ontrack=e=>{
   if(!remoteVideo||remoteVideo.srcObject===e.streams[0])return;
   remoteVideo.srcObject=e.streams[0];remoteVideo.play?.().catch(()=>{});
  };
  pc.onconnectionstatechange=()=>{
   const s=pc?.connectionState;
   if(s==='connected')set('connected');
   else if(s==='failed')set('failed','La connexion directe n’a pas pu s’établir (réseau du centre ou pare-feu).');
   else if(s==='disconnected')set('reconnecting');
  };
 }
 async function sendSdp(kind){
  await push(kind,{for:peer,nid,sdp:pc.localDescription.sdp});
  sdpSent=true;
  const list=outbox;outbox=[];
  for(const candidate of list)push('ice',{for:peer,nid,candidate}).catch(()=>{});
 }
 async function addIce(candidate){
  if(!pc?.remoteDescription){inbox.push(candidate);return;}
  try{await pc.addIceCandidate(candidate)}catch(e){console.warn('[visio] ice',e)}
 }
 async function flushInbox(){const list=inbox;inbox=[];for(const c of list)await addIce(c);}

 async function handle(sig){
  const p=sig.payload||{};
  if(sig.kind==='bye'){
   if(sig.connection_id===peer){
    if(pc){pc.close();pc=null;}peer=null;nid=null;
    if(remoteVideo)remoteVideo.srcObject=null;
    set('waiting',side==='referent'?'Le centre a quitté la visio ; il peut la rejoindre à nouveau.':'Le référent a quitté la visio.');
   }
   return;
  }
  // Le référent relance l'appel après l'arrivée du centre : le centre se réannonce.
  if(side==='center'&&sig.kind==='hello'){if(sig.id>myHello)myHello=(await push('hello',{}))?.id||myHello;return;}
  if(side==='referent'&&sig.kind==='hello'){
   set('calling');
   newPeer(sig.connection_id,crypto.randomUUID());
   await pc.setLocalDescription(await pc.createOffer());
   await sendSdp('offer');
   return;
  }
  if(p.for!==me)return;
  if(side==='center'&&sig.kind==='offer'){
   if(!p.nid)return;
   newPeer(sig.connection_id,p.nid);
   await pc.setRemoteDescription({type:'offer',sdp:p.sdp});
   await flushInbox();
   await pc.setLocalDescription(await pc.createAnswer());
   await sendSdp('answer');
   set('calling');
   return;
  }
  if(side==='referent'&&sig.kind==='answer'&&sig.connection_id===peer&&p.nid===nid&&pc?.signalingState==='have-local-offer'){
   await pc.setRemoteDescription({type:'answer',sdp:p.sdp});
   await flushInbox();
   return;
  }
  if(sig.kind==='ice'&&sig.connection_id===peer&&p.nid===nid)await addIce(p.candidate);
 }

 async function poll(){
  if(closed)return;
  try{
   const {data,error}=await sb.rpc('network_visio_pull',{p_review:reviewId,p_after:cursor});
   if(error)throw new Error(error.message);
   if(data.visio_status!=='live'){await stop(false);set('ended','La visio est terminée.');return;}
   for(const sig of data.signals||[]){cursor=Math.max(cursor,sig.id);await handle(sig);}
  }catch(e){console.warn('[visio] poll',e);}
  if(!closed)timer=setTimeout(poll,state==='connected'?2000:pollMs);
 }

 async function start(){
  set('starting');
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true,video:{facingMode:facing,...VIDEO}});
  }catch(e){
   closed=true;
   set('failed','Caméra ou micro refusés : autorisez-les dans les réglages du navigateur, puis réessayez.');
   throw e;
  }
  if(localVideo){localVideo.srcObject=stream;localVideo.muted=true;localVideo.play?.().catch(()=>{});}
  try{myHello=(await push('hello',{}))?.id||0;}
  catch(e){
   await stop(false);
   set('ended',e.code==='visio_not_live'?(side==='center'?'Le référent n’a pas encore ouvert la visio.':'La visio n’est pas ouverte.'):'Visio indisponible.');
   throw e;
  }
  set('waiting');
  poll();
 }

 async function stop(notify=true){
  if(closed)return;
  closed=true;clearTimeout(timer);
  if(notify){try{await push('bye',{})}catch{}}
  if(pc){pc.close();pc=null;}
  for(const t of stream?.getTracks()||[])t.stop();
  if(localVideo)localVideo.srcObject=null;
  if(remoteVideo)remoteVideo.srcObject=null;
 }

 // Micro ou caméra coupés sans quitter l'appel.
 function toggle(kind){
  const tracks=kind==='audio'?stream?.getAudioTracks():stream?.getVideoTracks();
  if(!tracks?.length)return null;
  const on=!tracks[0].enabled;
  for(const t of tracks)t.enabled=on;
  return on;
 }
 // Caméra avant ↔ arrière (iPad du centre) : le référent voit le patient faire un mouvement.
 async function flip(){
  if(!stream)return facing;
  const next=facing==='user'?'environment':'user';
  const fresh=await navigator.mediaDevices.getUserMedia({video:{facingMode:next,...VIDEO}});
  const track=fresh.getVideoTracks()[0],old=stream.getVideoTracks()[0];
  if(old){track.enabled=old.enabled;stream.removeTrack(old);old.stop();}
  stream.addTrack(track);
  const sender=pc?.getSenders().find(x=>x.track?.kind==='video'||x.track===old);
  if(sender)await sender.replaceTrack(track);
  if(localVideo)localVideo.srcObject=stream;
  facing=next;
  return facing;
 }

 return {start,stop,toggle,flip,
  get state(){return state},get connectionState(){return pc?.connectionState||'new'},get facing(){return facing}};
}
