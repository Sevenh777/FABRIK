import * as T from 'three';

const ROOM=/^[0-9a-f]{32}$/;
export async function coopRequest(op,payload={}){
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),6000);
 try{
  const r=await fetch('../coop-api/'+op,{method:'POST',headers:{'content-type':'application/json'},
   credentials:'same-origin',cache:'no-store',body:JSON.stringify(payload),signal:abort.signal});
  const type=r.headers.get('content-type')??'';
  if(!type.includes('json'))throw Error(r.status===401||r.status===403?'Entre com a conta autorizada no laboratório.':'Servidor cooperativo indisponível.');
  const body=await r.json();
  if(!r.ok){const e=Error(body.error??'Não foi possível conectar.');e.status=r.status;throw e;}
  return body;
 }finally{clearTimeout(timeout);}
}
export function openCoopLobby({joined}){
 const dlg=document.getElementById('coopLobby'),code=document.getElementById('coopCode'),
  status=document.getElementById('coopLobbyStatus'),create=document.getElementById('coopCreate'),enter=document.getElementById('coopJoin');
 code.value=location.hash.slice(1).toLowerCase();
 let pending=false;
 const say=s=>status.textContent=s;
 async function go(newRoom){
  if(pending)return;
  const candidate=code.value.trim().toLowerCase();
  if(!newRoom&&!ROOM.test(candidate)){say('Cole o código de 32 caracteres da sala.');return;}
  pending=true;create.disabled=enter.disabled=true;say('Conectando…');
  try{
   const room=newRoom?(await coopRequest('create')).code:candidate;
   code.value=room;
   const state=await coopRequest('join',{code:room});
   history.replaceState(null,'','#'+room);dlg.close();joined(room,state);
  }catch(e){say(e.message==='Failed to fetch'||e.name==='AbortError'?'Sem conexão com o servidor. Tente de novo.':e.message);}
  finally{pending=false;create.disabled=enter.disabled=false;}
 }
 create.onclick=()=>go(true);enter.onclick=()=>go(false);
 code.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go(false);}};
 dlg.addEventListener('cancel',e=>e.preventDefault());
 dlg.showModal();
 if(ROOM.test(code.value))go(false);
}
export function createCoopPeer(scene){
 const body=new T.Group(),goal=new T.Vector3();scene.add(body);body.visible=false;
 const parts=[
  [new T.CapsuleGeometry(.15,.36,4,8),0x245b7d,.60],
  [new T.SphereGeometry(.12,9,6),0xcfa58a,.98],
  [new T.CylinderGeometry(.129,.138,.067,9),0xffcf65,1.07],
  [new T.BoxGeometry(.20,.23,.11),0x61412d,.63,-.146],
 ];
 for(const [g,color,y,z=0] of parts){
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.87}));
  mesh.position.set(0,y,z);body.add(mesh);
 }
 for(const side of [-1,1]){
  const leg=new T.Mesh(new T.BoxGeometry(.110,.335,.122),new T.MeshStandardMaterial({color:0x293a45,roughness:.87}));
  leg.position.set(side*.073,.173,0);body.add(leg);
 }
 let targetYaw=0;
 return {set(p){
  if(!p){body.visible=false;return;}
  goal.set(p.x,.025,p.z);targetYaw=Math.PI-p.yaw;
  if(!body.visible){body.position.copy(goal);body.rotation.y=targetYaw;body.visible=true;}
 },step(dt){
  if(!body.visible)return;
  body.position.lerp(goal,1-Math.exp(-dt*14));
  const delta=targetYaw-body.rotation.y;
  body.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*14));
 }};
}
