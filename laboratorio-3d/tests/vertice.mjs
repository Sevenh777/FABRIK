import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {forestSite} from '../forest-relic-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {chooseEterLabSite} from '../eter-lab-site-001.js';
import {eterSignSite} from '../eter-sign-001.js';
import {createEnvironment,environmentMath} from '../environment-037.js';
import {VERTICE_ID,VERTICE_SOLIDS,verticePose,verticePorts,verticeWorld,fitVertice} from '../vertice-site-001.js';
import {STATIONS,VERTICE_CYCLE,armFrame,chassisAt,BELT_X,SHOULDER,ROBOT_X,ARM_A,ARM_B,forkLane,forkFrame} from '../vertice-motion-001.js';
import {createVertice} from '../vertice-001.js';
function make(seed,state){
 const rnd=Math.random;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 try{return createFabrik3DCore({size:192,empty:true,state,roadPlanner:(w,s)=>createVillageRoads(w,s,
 [[forestSite(w),10],[chooseEtherOfficeSite(w,environmentMath),12],[chooseEterLabSite(w,environmentMath),11],[eterSignSite(w),5]]
  .filter(([q])=>q).map(([p,r])=>({...p,r})))});}
 finally{Math.random=rnd;}
}
test('24 mundos: substituição única, 144 células, acesso ligado e implantação sem apagar nada',()=>{
 let fits=0;
 for(let i=0;i<24;i++){
  const c=make(i),r=c.publicRoads,site=r.sites.find(s=>s.id===VERTICE_ID),v=r.vertice,s=c.exportState();
  assert.equal(r.sites.filter(s=>s.id===VERTICE_ID).length,1);
  assert.deepEqual(make(i+60,s).exportState(),s);
  if(!v)continue;
  fits++;
  assert.equal(v.lot.size,144);
  assert.equal(v.ports.length,3);
  assert(r.mask[v.connector.at(-1)]);
  for(const k of v.lot)assert(!c.grid[k]&&c.land[k]===null&&!c.waterAt(k)&&!r.mask[k]&&!r.buildings[k]);
  for(const d of v.ports){
   assert(!d.enabled&&d.height===.26);
   assert(v.lot.has(c.idx(d.cell.x,d.cell.z)));
   assert(v.approach.has(c.idx(d.connect.x,d.connect.z)));
   assert(!v.lot.has(c.idx(d.connect.x,d.connect.z)));
  }
  const grid=c.grid.slice(),blocked=[...v.lot][32];grid[blocked]={type:'belt',dir:0,item:'gear'};
  const alternate=fitVertice({...c,grid},r,site);
  assert(!alternate||!alternate.lot.has(blocked));
 }
 console.log('VÉRTICE: '+fits+'/24 encaixes de 12 × 12 no mundo com proteção narrativa.');
 assert(fits>=20);
});
test('3 bocas conectáveis e inativas: peças não somem, não vendem e seguem no save',()=>{
 const s=make(0).exportState();s.regions=s.regions.map(()=>true);s.kit.belt=8;s.cash=31000;
 const c=make(0,s),v=c.publicRoads.vertice;assert(v);
 let index=[];
 for(const [i,q] of v.ports.entries()){
  const k=c.idx(q.connect.x,q.connect.z);assert(c.build('belt',q.connect.x,q.connect.z,q.dir).ok);index.push(k);
  c.grid[k].item=['gear','bearing','motor'][i];
  assert(!c.canConnectInput(c.idx(q.cell.x,q.cell.z),q.dir));
 }
 const before=c.getCash(),lots=c.lumberOrder().serial;
 for(let i=0;i<35;i++)c.tick();
 assert.deepEqual(index.map(i=>c.grid[i].item),['gear','bearing','motor']);
 assert.equal(c.getCash(),before);assert.equal(c.lumberOrder().serial,lots);
 const raw=c.exportState(),r=make(90,raw);
 assert.deepEqual(r.exportState(),raw);
 assert.deepEqual(r.publicRoads.vertice.ports,v.ports);
 const inside=r.coords(v.ports[0]&&r.idx(v.ports[0].cell.x,v.ports[0].cell.z));
 assert.match(r.plan('belt',inside.x,inside.z).reason,/VÉRTICE/);
});
test('cinemática em 4.400 quadros: punhos presos, mesma carga e posição de encaixe na carcaça',()=>{
 const counts=[0,0,0];
 for(let i=0;i<4400;i++){
  const time=i*VERTICE_CYCLE/4400;
  for(let k=0;k<3;k++){
   const a=armFrame(k,time),r=ARM_A*Math.cos(a.a)+ARM_B*Math.cos(a.a+a.e),
    y=SHOULDER+ARM_A*Math.sin(a.a)+ARM_B*Math.sin(a.a+a.e);
   assert(Math.abs(a.x-ROBOT_X-r*Math.sin(a.yaw))<1e-7);
   assert(Math.abs(a.z-STATIONS[k]-r*Math.cos(a.yaw))<1e-7);
   assert(Math.abs(a.y+.14-y)<1e-7);
   if(a.part===1){counts[k]++;assert.equal(chassisAt(time),STATIONS[k]);}
  }
 }
 assert(counts.every(x=>x>100));
});
test('empilhadeira, garfos e caixa têm corredor individual livre em um ciclo inteiro',()=>{
 const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],s=forkLane;
 for(let i=0;i<3000;i++){
  const t=forkFrame(i*.01);
  assert(!VERTICE_SOLIDS.some(q=>hit([s.x-s.halfWidth,t.z-s.back,s.x+s.halfWidth,Math.max(t.z+s.front,t.c+.23)],q)));
  if(t.h>0)assert.equal(t.c,t.z+s.reach);
 }
});
test('cena real: única sede, rua acessível, rotação coerente, vãos físicos livres, culling e descarte',()=>{
 const c=make(0),v=c.publicRoads.vertice;assert(v);
 const world=new T.Scene(),environment=createEnvironment(world,new T.Mesh(),new T.GridHelper());
 environment.sync(c);
 assert.equal(world.children.filter(x=>x.name==='vertice').length,1);
 assert(!c.fleet.collision.blocked(v.gate.x,v.gate.z,.2));
 const scene=new T.Scene(),a=createVertice(scene,c,v);
 a.setPose(verticePose(80.5,100.5,1));
 scene.updateMatrixWorld(true);
 assert.equal(a.arms[0].elbow.parent,a.arms[0].upper);assert.equal(a.arms[0].wrist.parent,a.arms[0].elbow);
 for(let t=0;t<VERTICE_CYCLE;t+=.22){
  a.once(t);scene.updateMatrixWorld(true);
  for(let j=0;j<3;j++){
   const q=armFrame(j,t),ref=verticeWorld(verticePose(80.5,100.5,1),q.x,q.z);
   const p=a.arms[j].wrist.getWorldPosition(new T.Vector3());
   assert(p.distanceTo(new T.Vector3(ref.x,q.y+.14,ref.z))<1e-7);
  }
 }
 const rr=verticePorts(verticePose(80.5,100.5,1));
 assert.deepEqual(rr[1].cell,{x:88,z:89});assert.deepEqual(rr[1].connect,{x:88,z:88});assert.equal(rr[1].dir,1);
 const p=verticeWorld(verticePose(80.5,100.5,1),.14,5.2),gap=verticeWorld(verticePose(80.5,100.5,1),7.52,12);
 assert(a.blocks(p.x,p.z,.15));assert(!a.blocks(gap.x,gap.z,.20));
 a.setPose(verticePose(10.5,20.5,0));scene.updateMatrixWorld(true);
 for(const q of verticePorts(verticePose(10.5,20.5,0)))for(const h of [.38,.52,.70]){
  const ray=new T.Raycaster(new T.Vector3(q.connect.x,h,q.connect.z),new T.Vector3(-1,0,0),0,2.3);
  assert(!ray.intersectObject(a.statics,true).length,'vão físico bloqueado: '+q.id);
 }
 const camera=new T.PerspectiveCamera();camera.position.set(22,4,32);a.update(camera,null,{dt:.05,night:.85,settings:{lights:true,shadows:1}});
 assert(a.root.visible&&a.running());camera.position.set(170,40,170);a.update(camera,null,{dt:.05});
 assert(!a.root.visible&&!a.running());
 a.dispose();assert.equal(scene.children.length,0);
});
