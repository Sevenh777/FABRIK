// This service stores only cooperative rooms. It has no access to solo saves.
import {createAgriculture} from '../agriculture-001.js';
const DAY=86400000,CLOCK_MS=400,RECENT_MS=6000;
const codePattern=/^[0-9a-f]{32}$/;
const initialWorld=(config,tick)=>{
 const {width:W,height:H}=config,blank=[];
 return {W,H,idx:(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1,unlocked:i=>i>=0,
  grid:blank,land:blank,waterAt:()=>0,getClock:()=>tick};
};
function farmAt(config,tick,snapshot){
 const farm=createAgriculture(initialWorld(config,tick));
 if(snapshot)farm.load(snapshot);
 else if(!farm.add(config.starter).ok)throw Error('Invalid cooperative field');
 return farm;
}
export const roomClock=(created,now)=>Math.max(0,Math.floor((now-created)/CLOCK_MS));
export function coopAction(config,room,clock,pose,x,z){
 if(!Number.isInteger(x)||!Number.isInteger(z)||Math.hypot(x-pose.x,z-pose.z)>1.35)return {error:'Aproxime-se do quadrado que quer trabalhar.'};
 const farm=farmAt(config,clock,JSON.parse(room.farm));
 const plot=farm.at(x,z);
 if(!plot)return {error:'Use a ferramenta dentro do campo.'};
 const tool=plot.cover.includes('0')&&plot.plantedAt===null?'plow':plot.plantedAt===null?'seed':farm.stage(plot)==='ripe'?'harvest':null;
 if(!tool)return {error:'O trigo está crescendo. Espere amadurecer.'};
 const result=farm.work(plot.id,tool,x,z,0,1,{hand:true});
 if(!result.ok||!result.changed)return {error:result.reason??'Esse quadrado já está pronto.'};
 return {farm:farm.snapshot(),note:{plow:'Quadrado arado.',seed:'Trigo semeado.',harvest:'+1 trigo no estoque da dupla.'}[tool]};
}
function packPose(data,config){
 if(!data||![data.x,data.z,data.yaw].every(Number.isFinite)||
  data.x<0||data.x>=config.width||data.z<0||data.z>=config.height)return null;
 return {x:data.x,z:data.z,yaw:Math.atan2(Math.sin(data.yaw),Math.cos(data.yaw))};
}
const json=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
async function limitedJson(request){
 if(Number(request.headers.get('content-length'))>1024||!request.body)throw Error('Invalid request');
 const reader=request.body.getReader(),decoder=new TextDecoder();let bytes=0,raw='';
 while(true){
  const {done,value}=await reader.read();if(done)break;
  bytes+=value.byteLength;if(bytes>1024){await reader.cancel();throw Error('Invalid request');}
  raw+=decoder.decode(value,{stream:true});
 }
 return JSON.parse(raw+decoder.decode());
}
export function createCoopApi(config,{now=Date.now}={}){
 return async function api(request,env){
  if(request.method!=='POST')return json({error:'Método indisponível.'},405);
  const url=new URL(request.url),origin=request.headers.get('origin');
  if(origin&&origin!==url.origin)return json({error:'Origem não autorizada.'},403);
  const identity=request.headers.get('oai-authenticated-user-id');
  if(!identity)return json({error:'Entre com a conta que tem acesso ao laboratório.'},401);
  if(!env.DB)return json({error:'O servidor cooperativo ainda está indisponível.'},503);
  let data;
  try{data=await limitedJson(request);}catch{return json({error:'Pedido inválido.'},400);}
  const op=url.pathname.slice('/coop-api/'.length),t=now(),db=env.DB;
  const sql=(s,...args)=>db.prepare(s).bind(...args);
  if(op==='create'){
   await db.batch([sql('DELETE FROM agro_coop_players WHERE room IN (SELECT code FROM agro_coop_rooms WHERE expires <= ?)',t),
    sql('DELETE FROM agro_coop_rooms WHERE expires <= ?',t)]);
   const code=crypto.randomUUID().replaceAll('-','');
   const farm=JSON.stringify(farmAt(config,0).snapshot());
   await db.batch([
    sql('INSERT INTO agro_coop_rooms(code, owner, created, expires, farm) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM agro_coop_rooms WHERE owner=? AND expires>?) < 4',code,identity,t,t+DAY,farm,identity,t),
    sql('INSERT INTO agro_coop_players(room, identity, slot) SELECT code,?,1 FROM agro_coop_rooms WHERE code=? AND owner=?',identity,code,identity)
   ]);
   const r=await sql('SELECT code FROM agro_coop_rooms WHERE code=? AND owner=?',code,identity).first();
   return r?json({code}):json({error:'Você já tem quatro salas abertas. Reuse um dos links.'},429);
  }
  if(!['join','sync','work'].includes(op)||!codePattern.test(data?.code??''))return json({error:'Convite inválido.'},400);
  const {code}=data;
  let room=await sql('SELECT * FROM agro_coop_rooms WHERE code=? AND expires>?',code,t).first();
  if(!room)return json({error:'Sala não encontrada ou expirada.'},404);
  if(op==='join'){
   await sql('INSERT OR IGNORE INTO agro_coop_players(room,identity,slot) SELECT code,?,2 FROM agro_coop_rooms WHERE code=? AND expires>? AND owner<>?',identity,code,t,identity).run();
  }
  const member=await sql('SELECT slot,seen FROM agro_coop_players WHERE room=? AND identity=?',code,identity).first();
  if(!member)return json({error:op==='join'?'A sala já tem uma dupla.':'Entre na sala pelo convite.'},op==='join'?409:403);
  const pose=packPose(data.pose,config);
  if(pose)await sql('UPDATE agro_coop_players SET pose=?,seen=? WHERE room=? AND identity=? AND seen<=?',JSON.stringify(pose),t,code,identity,t).run();
  const clock=roomClock(room.created,t);
  let note='';
  if(op==='work'){
   if(!pose)return json({error:'Posição inválida.'},400);
   // Recompute from the latest revision if the two players work at the same time.
   let done=false;
   for(let i=0;i<4;i++){
    const changed=coopAction(config,room,clock,pose,data.x,data.z);
    if(!changed.farm){note=changed.error;done=true;break;}
    const write=await sql('UPDATE agro_coop_rooms SET revision=revision+1, farm=? WHERE code=? AND revision=?',
     JSON.stringify(changed.farm),code,room.revision).run();
    if(write.meta.changes===1){room={...room,farm:JSON.stringify(changed.farm),revision:room.revision+1};note=changed.note;done=true;break;}
    room=await sql('SELECT * FROM agro_coop_rooms WHERE code=? AND expires>?',code,t).first();
    if(!room)return json({error:'Sala encerrada.'},404);
   }
   if(!done)note='O outro jogador está trabalhando. Tente de novo.';
  }
  const peer=await sql('SELECT slot,pose FROM agro_coop_players WHERE room=? AND slot<>? AND seen>? AND pose IS NOT NULL',code,member.slot,t-RECENT_MS).first();
  return json({slot:member.slot,revision:room.revision,clock,farm:JSON.parse(room.farm),peer:peer?JSON.parse(peer.pose):null,note});
 };
}
