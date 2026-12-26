import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture,harvestTankCapacity} from '../agriculture-001.js';
import {createTractorDrive} from '../tractor-drive-001.js';
import {CART_LIMIT,COMPACT_CUT,createCompactHaul,trailerAfterMove,trailerOccupies,trailerReceiveStatus,compactClear,findCompactStart,parkedTrailerBehind} from '../compact-tractor-001.js';
const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
function flat(){
 const W=64,H=64,idx=(x,z)=>x<0||z<0||x>=W||z>=H?-1:x+z*W;
 return {W,H,idx,grid:Array(W*H).fill(null),land:Array(W*H).fill(null),waterAt:()=>0,protectedCells:new Set(),
  publicRoads:{buildings:[],mask:[]},agroBlockAt:()=>false,unlocked:i=>i>=0,getClock:()=>180};
}
function farmWithTank(w,crop='wheat',tank=24){
 const f=createAgriculture(w),made=f.add({x:22,z:23,width:8,depth:8}).plot;assert(made);
 const saved=f.snapshot(),p=saved.plots[0];
 saved.plots=[{...p,crop,tank}];const actual=createAgriculture(w);actual.load(saved);return actual;
}
function setup(w=flat()){
 const rig=createCompactHaul(w,{version:1,pose:{x:20,z:25.81,yaw:0},trailer:{x:20,z:24,yaw:0},attached:true,cargo:0});
 return {rig,w};
}
const combine={x:22,z:24,yaw:0,speed:0};
test('trator inicial encontra espaço e a carretinha segue o engate nas curvas',()=>{
 const w=createAgroWorld(map),p=findCompactStart(w,map.starter,map.spawn);
 assert(p&&compactClear(w,p));
 const {rig}=setup(),d=createTractorDrive(rig.pose,rig.canDrive,{forward:3.13,wheelbase:.87,steeringLimit:.66,afterMove:rig.moved});
 for(let n=0;n<64;n++)d.update(.05,.66,n<30?.30:0);
 const q=rig.pose,t=rig.trailer;
 const hx=q.x-Math.sin(q.yaw)*.79,hz=q.z-Math.cos(q.yaw)*.79;
 assert(Math.abs(Math.hypot(hx-t.x,hz-t.z)-1.02)<1e-7);
 assert.notDeepEqual(d.pose,{x:20,z:25.81,yaw:0,steer:0,speed:0});
 assert(compactClear(w,p));
});
test('engate só é alterado parado e a carretinha estacionada não acompanha o trator',()=>{
 const {rig}=setup();
 assert(rig.hitch().ok&&!rig.attached);
 const old={...rig.trailer};
 rig.moved({x:20,z:28,yaw:0,speed:0});
 assert.deepEqual(rig.trailer,old);assert(!rig.hitch().ok);
 rig.moved({x:20,z:25.81,yaw:0,speed:1});
 assert(!rig.hitch().ok);
 rig.moved({x:20,z:25.81,yaw:0,speed:0});
 assert(rig.hitch().ok&&rig.attached);
 assert(trailerAfterMove({x:20,z:25.85,yaw:0},rig.trailer));
 assert.equal(trailerAfterMove({x:20,z:25.85,yaw:Math.PI},rig.trailer),null);
});
test('a carretinha só recebe grãos parada no lado do tubo e entrega na moenda sem duplicação',()=>{
 const {rig,w}=setup(),f=farmWithTank(w);
 assert.equal(harvestTankCapacity(f.get(1)),CART_LIMIT);
 assert(!rig.intake(f,1,{...combine,speed:1},0).ok);
 assert(!rig.intake(f,1,{...combine,x:18},0).ok);
 assert(!trailerReceiveStatus(f.get(1),combine,rig.trailer,0,1).ok);
 assert(rig.intake(f,1,combine,0).ok);assert.equal(f.get(1).tank,0);assert.equal(rig.cargo,24);
 assert(!rig.intake(f,1,combine,0).ok);assert(!rig.deposit(f,{x:29,z:26}).ok);
 const resumed=createCompactHaul(w,JSON.parse(JSON.stringify(rig.snapshot())));
 assert.equal(resumed.cargo,24);
 assert(resumed.deposit(f,{x:20,z:22}).ok);assert.equal(f.baggedCrops().wheat,24);assert.equal(resumed.cargo,0);
 assert(!resumed.deposit(f,{x:20,z:22}).ok);
});
test('milho e canola: um grão por vez, sem mistura, com o tipo preservado no save e na entrega',()=>{
 for(const [crop,other] of [['corn','wheat'],['canola','corn'],['wheat','canola']]){
  const {rig,w}=setup(),f=farmWithTank(w,crop,10),g=farmWithTank(w,other,9);
  assert(rig.intake(f,1,combine,0).ok);assert.equal(rig.crop,crop);assert.equal(rig.cargo,10);
  const refused=rig.intake(g,1,combine,0);assert(!refused.ok);assert.match(refused.reason,/Esvazie/);
  assert.equal(g.get(1).tank,9);assert.equal(rig.cargo,10);
  const again=createCompactHaul(w,JSON.parse(JSON.stringify(rig.snapshot())));assert.equal(again.crop,crop);
  assert(again.deposit(f,{x:20,z:22},4).ok);assert.equal(again.crop,crop);assert.equal(again.cargo,6);
  assert(again.deposit(f,{x:20,z:22}).ok);assert.deepEqual(f.baggedCrops(),{[crop]:10});
  assert(again.intake(g,1,combine,0).ok,'vazia, aceita outro grão');assert.equal(again.crop,other);
 }
});
test('save antigo sem o tipo abre como trigo e tipo inválido não quebra a carga',()=>{
 const w=flat(),base={version:1,pose:{x:20,z:25.81,yaw:0},trailer:{x:20,z:24,yaw:0},attached:true,cargo:7};
 for(const saved of [base,{...base,crop:'xyz'},{...base,crop:'constructor'}]){
  const rig=createCompactHaul(w,saved);assert.equal(rig.cargo,7);assert.equal(rig.crop,'wheat');assert(!('crop' in rig.snapshot()));
 }
});
test('o implemento estreito trabalha uma faixa e o arado normal não mudou',()=>{
 const w=flat(),f=createAgriculture(w),p=f.add({x:30,z:32,width:8,depth:8}).plot;
 const result=f.work(p.id,'plow',32,34+.82,0,1,COMPACT_CUT);
 assert.equal(result.changed,1);
 assert.equal(f.coverage(f.get(p.id)).tilled,1);
});

test('estrada real cruza a antiga reserva do Éter sem parar trator ou carretinha',()=>{
 const w=createAgroWorld(map),pose={x:84,z:98,yaw:Math.PI};
 for(let z=84;z<=94;z++){
  const i=w.idx(84,z);
  assert(w.protectedCells.has(i)&&w.publicRoads.mask[i]&&!w.waterAt(i));
 }
 const rig=createCompactHaul(w,{version:1,pose,trailer:parkedTrailerBehind(pose),attached:true,cargo:7});
 const d=createTractorDrive(rig.pose,rig.canDrive,{forward:3.13,afterMove:rig.moved});
 for(let i=0;i<120;i++)d.update(.05,1,0);
 assert(d.pose.z<83,JSON.stringify(d.pose));
 assert(rig.trailer.z<84&&rig.attached);
 assert.equal(rig.cargo,7);
 assert.equal(w.protectedCells.has(w.idx(84,90)),true,'demarcação continua protegida');
});

test('trator pequeno e carretinha respeitam só terrenos não transitáveis e sólidos do Agro',()=>{
 const w=flat(),i=w.idx(20,24),p={x:20,z:24,yaw:0};
 w.protectedCells.add(i);
 w.grid[i]={type:'legacy'};
 w.publicRoads.buildings[i]=1;
 for(const cart of [false,true])assert(compactClear(w,p,cart));
 w.agroBlockAt=j=>j===i;
 for(const cart of [false,true])assert(!compactClear(w,p,cart));
 w.agroBlockAt=()=>false;w.waterAt=j=>+(j===i);
 for(const cart of [false,true])assert(!compactClear(w,p,cart));
 w.publicRoads.mask[i]=1;
 for(const cart of [false,true]){
  assert(compactClear(w,p,cart));
  assert(!compactClear(w,{x:0,z:0,yaw:0},cart));
 }
});

// Trator encostado de frente numa parede, com a carretinha já dobrada no engate.
function jammed(angle,wallZ=30.75){
 const w=flat();w.agroBlockAt=(i,x,z)=>z>wallZ;
 const yaw=-angle,pose={x:30,z:30,yaw:0};
 return createCompactHaul(w,{version:1,pose,trailer:{x:30-Math.sin(yaw)*1.02,z:29.21-Math.cos(yaw)*1.02,yaw},attached:true,cargo:5});
}
function drive(rig,gas,wheel,frames=150,check=()=>{}){
 const d=createTractorDrive(rig.pose,rig.canDrive,{forward:3.13,reverse:1.52,wheelbase:.87,steeringLimit:.66,neutralBrake:15,afterMove:rig.moved});
 for(let i=0;i<frames;i++){d.update(1/60,gas,wheel);check(d.pose);}
 return Math.hypot(d.pose.x-30,d.pose.z-30);
}
const bend=(p,t)=>Math.abs(Math.atan2(Math.sin(p.yaw-t.yaw),Math.cos(p.yaw-t.yaw)));
test('carretinha dobrada no limite não prende o trator: a ré sai com qualquer volante',()=>{
 for(const angle of [.6,.9,1.05])for(const wheel of [-1,0,1]){
  const rig=jammed(angle);assert(rig.attached);let last={...rig.trailer};
  const out=drive(rig,-1,wheel,150,p=>{
   const t=rig.trailer,hx=p.x-Math.sin(p.yaw)*.79,hz=p.z-Math.cos(p.yaw)*.79;
   assert(Math.abs(Math.hypot(hx-t.x,hz-t.z)-1.02)<1e-6,'carretinha presa ao pino');
   assert(bend(p,t)<=1.06+1e-6,'não dobra além do limite');
   assert(Math.hypot(t.x-last.x,t.z-last.z)<.12,'sem salto');last={...t};
  });
  assert(out>.7,'preso com '+angle+'/'+wheel+': '+out);assert.equal(rig.cargo,5);
 }
 assert(drive(jammed(1),1,0)<.1,'a parede continua sólida');
});
test('carretinha empurrada continua respeitando obstáculos',()=>{
 const w=flat();w.agroBlockAt=(i,x,z)=>z<27.6;
 const yaw=-1.05,rig=createCompactHaul(w,{version:1,pose:{x:30,z:30,yaw:0},trailer:{x:30-Math.sin(yaw)*1.02,z:29.21-Math.cos(yaw)*1.02,yaw},attached:true,cargo:0});
 assert(rig.attached&&compactClear(w,rig.trailer,true));
 const out=drive(rig,-1,0,150,()=>assert(compactClear(w,rig.trailer,true)));
 assert(out>.05&&out<.6,'recua até a carretinha encostar: '+out);
});
test('carretinha solta em curva deixa o trator sair, bloqueia avanço sobre ela e aceita reengate',()=>{
 for(const angle of [.6,.9,1.05]){
  const again=jammed(angle);assert(again.hitch().ok);assert(again.hitch().ok&&again.attached,'reengata em '+angle);
  const w=flat(),yaw=-angle,rig=createCompactHaul(w,{version:1,pose:{x:30,z:30,yaw:0},trailer:{x:30-Math.sin(yaw)*1.02,z:29.21-Math.cos(yaw)*1.02,yaw},attached:true,cargo:5});
  assert(rig.hitch().ok);const parked={...rig.trailer};
  assert(drive(rig,1,0)>2,'sai para a frente');assert.deepEqual(rig.trailer,parked);assert.equal(rig.cargo,5);
  const back=Math.hypot(rig.pose.x-30,rig.pose.z-30);
  drive(rig,-1,0,900);
  assert(!trailerOccupies(rig.trailer,rig.pose.x,rig.pose.z)&&back-Math.hypot(rig.pose.x-30,rig.pose.z-30)>0);
 }
});
const OPTS={forward:3.13,reverse:1.52,wheelbase:.87,steeringLimit:.66,neutralBrake:15,deflect:.55};
test('dirigindo junto a uma construção e a um tronco, o conjunto nunca fica preso nem atravessa',()=>{
 const w=flat(),wall=(x,z)=>x>26&&x<30.4&&z>28&&z<32,trunk=(x,z)=>Math.hypot(x-33.5,z-30)<.3;
 w.agroBlockAt=(i,x,z)=>wall(x,z)||trunk(x,z)||Math.max(Math.abs(x-31),Math.abs(z-30))>9;
 let traps=0,longest=0;
 for(const seed0 of [3,8,21,34,55,89]){
  let seed=seed0;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)rnd();
  const pose={x:32,z:27,yaw:0},rig=createCompactHaul(w,{version:1,pose,trailer:parkedTrailerBehind(pose),attached:true,cargo:3});
  const d=createTractorDrive(rig.pose,rig.canDrive,{...OPTS,afterMove:rig.moved});
  const go=(gas,wheel,n)=>{
   const a={...d.pose};
   for(let i=0;i<n;i++){
    const p={...d.pose},t={...rig.trailer};d.update(1/60,gas,wheel);
    longest=Math.max(longest,Math.hypot(d.pose.x-p.x,d.pose.z-p.z),Math.hypot(rig.trailer.x-t.x,rig.trailer.z-t.z));
    assert(compactClear(w,d.pose)&&compactClear(w,rig.trailer,true),'nada atravessa');
    assert(bend(d.pose,rig.trailer)<=1.06+1e-6);
   }
   return Math.hypot(d.pose.x-a.x,d.pose.z-a.z);
  };
  for(let k=0;k<160;k++){
   const gas=rnd()<.7?1:-1,wheel=Math.floor(rnd()*3)-1;
   if(go(gas,wheel,25+Math.floor(rnd()*60))>.05)continue;
   const from={...d.pose};let out=0;
   for(const g of [-1,1])for(const t of [0,1,-1]){if(out<.15){go(g,t,70);out=Math.max(out,Math.hypot(d.pose.x-from.x,d.pose.z-from.z));}}
   if(out<.15){traps++;break;}
  }
 }
 assert.equal(traps,0,'conjunto preso');assert(longest<.14,'sem salto: '+longest);
});
test('de frente para a parede o trator para; as rodas só cedem ao raspar numa quina',()=>{
 const run=(limit,yaw,frames,opts=OPTS)=>{const d=createTractorDrive({x:0,z:0,yaw},(x,z,y)=>[-.4,.4].every(u=>!limit(x+u*Math.cos(y)+.7*Math.sin(y),z-u*Math.sin(y)+.7*Math.cos(y))),opts);
  for(let i=0;i<frames;i++)d.update(1/60,1,0);return d.pose;};
 const p=run((x,z)=>z>2,0,300);assert(Math.abs(p.x)<.02&&Math.abs(p.yaw)<.02&&p.z<1.31);
 const corner=(x,z)=>z>2&&x>.3;const q=run(corner,0,300);assert(q.z>1.6&&q.x>.05,'contorna a quina');
 assert(run(corner,0,300,{...OPTS,deflect:0}).z<1.31,'outros veículos mantêm o comportamento');
});
test('carretinha solta rente à parede volta a engatar com o trator quase alinhado',()=>{
 for(const yaw of [-.09,0,.09])for(const dx of [-.07,0,.07]){
  const w=flat();w.agroBlockAt=(i,x)=>x>30.515;
  const nose=31.02,p={x:30+dx+Math.sin(yaw)*.79,z:nose+Math.cos(yaw)*.79,yaw,speed:0};
  const rig=createCompactHaul(w,{version:1,pose:p,trailer:{x:30,z:30,yaw:0},attached:false,cargo:4});
  assert(rig.hitch().ok,yaw+' '+dx);assert(compactClear(w,rig.trailer,true));assert.equal(rig.cargo,4);
 }
});
