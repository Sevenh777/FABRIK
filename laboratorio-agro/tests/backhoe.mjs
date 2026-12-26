import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createBackhoe} from '../backhoe-model-001.js';
import {BACKHOE,BACKHOE_PARK,BACKHOE_LINK,backhoeCurl,backhoeBucketLinkage,backhoeState,backhoeCommand,backhoeGround,rearTransport,protectBackhoe} from '../backhoe-001.js';
import {createGranularEarth,BACKHOE_CAPACITY} from '../granular-earth-001.js';
import {FINE_PARCEL} from '../fine-earth-001.js';
const W=64,H=64,w={W,H,idx:(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1,waterAt:()=>false};
const ground=()=>0;
const make=raw=>createGranularEarth(w,raw,()=>false,()=>true,{sandbox:true,editableBed:true,fineTerrain:true});
const mass=e=>{const s=e.snapshot();return s.vertices.reduce((n,[,v])=>n+v,0)/4+s.fineVertices.reduce((n,[,v])=>n+v,0)/FINE_PARCEL+s.held.length+e.excavator.length+e.backhoeFront.length+e.backhoeRear.length+s.loose.length;};
test('retro: separate capacities, conservation, no cross-fill or loss on reopen',()=>{
 let e=make();assert.equal(e.cut(20,20,200,'backhoeFront'),BACKHOE_CAPACITY.backhoeFront);assert.equal(e.cut(23,20,200,'backhoeRear'),BACKHOE_CAPACITY.backhoeRear);
 assert.equal(e.cut(22,22,5,'backhoeFront'),0);assert.equal(e.held.length+e.excavator.length,0);assert.equal(mass(e),0);
 const s=e.snapshot();e=make(JSON.parse(JSON.stringify(s)));assert.equal(e.backhoeFront.length,96);assert.equal(e.backhoeRear.length,48);assert.equal(mass(e),0);
 const m=createBackhoe(new T.Scene());m.render({x:20,z:31,yaw:0,ground:2},{...BACKHOE_PARK,lift:-.5,frontTilt:1.03,tilt:1.02},0,ground);
 for(let k=0;k<380;k++)e.tick(1/60,null,undefined,null,undefined,[[m.frontFrame,e.backhoeFront],[m.rearFrame,e.backhoeRear]]);
 assert.equal(e.backhoeFront.length+e.backhoeRear.length,0);assert.equal(mass(e),0);
});
test('retro: wheels steer and roll with direction; front and rear geometry articulate independently',()=>{
 const m=createBackhoe(new T.Scene()),p={x:25,z:30,yaw:.7,ground:0,steer:.55},a={...BACKHOE_PARK};
 m.render(p,a);const f=m.edge('front'),r=m.edge('rear'),y=m.tires[0].rolling.rotation.x;
 const raised=backhoeCommand(a,.25,{lift:1,tip:0},'front');m.render(p,raised,.7);
 assert(m.edge('front')[0].y>f[0].y+.1);assert(m.edge('rear')[0].distanceTo(r[0])<1e-6);assert(m.tires[0].rolling.rotation.x>y);assert.equal(m.tires[0].steering.rotation.y,.55);assert.equal(m.tires[1].steering.rotation.y,0);
 const b=backhoeCommand(raised,.25,{boom:-1,stick:0,bucket:0,swing:0},'rear');m.render(p,b);
 assert(m.edge('rear')[0].y<r[0].y-.1);assert(m.safeRear());assert(rearTransport(a));assert(!rearTransport(b));
});
test('retro: stabilizers clear rear tires and bear on real sloped ground during working position',()=>{
 const m=createBackhoe(new T.Scene()),p={x:25,z:30,yaw:.45},h=(x,z)=>(x-25)*.045+(z-30)*.03;
 const c=backhoeGround(p,h),a={...BACKHOE_PARK,legs:1};m.render({...p,...c,ground:c.ground+.085,pitch:c.pitch+.09},a,0,h);
 for(const s of m.supports){assert(s.anchor.position.z< -1.46);const foot=s.foot.getWorldPosition(new T.Vector3());assert(Math.abs(foot.y-h(foot.x,foot.z))<.012);assert(protectBackhoe(p,foot.x,foot.z,1));assert(s.leg.scale.y>.4);}
 m.render({...p,...c},BACKHOE_PARK,0,h);for(const s of m.supports){const foot=s.foot.getWorldPosition(new T.Vector3());assert(foot.y-h(foot.x,foot.z)>.75);}
});
test('retro: joints sanitize old saves; invalid extreme pose is detected before arm clips',()=>{
 const m=createBackhoe(new T.Scene());const a=backhoeState({lift:50,swing:50,stick:50,boom:50,tilt:50});
 assert.equal(a.lift,.76);assert.equal(a.swing,.88);m.render({x:20,z:20,yaw:0},a);assert(!m.safeRear());
 m.render({x:20,z:20,yaw:0},BACKHOE_PARK);assert(m.safeRear());
});

test('retro: identidade SET7 sem substituir o ID de veículo',()=>{const m=createBackhoe(new T.Scene());assert.equal(BACKHOE.brand,'SET7');assert.equal(m.root.name,'Retroescavadeira SET7');assert.equal(m.root.userData.brand,'SET7');});

test('SET7: vão livre aumentado conserva contato físico dos pneus e os quatro apoios são independentes',()=>{
 const m=createBackhoe(new T.Scene()),p={x:25,z:30,yaw:0},h=(x,z)=>x>25&&z>30?.10:0;
 const g=backhoeGround(p,h);m.render({...p,...g},BACKHOE_PARK,0,h);
 assert(g.wheelLift.some(q=>q>0)&&g.wheelLift.some(q=>q<0));
 assert(m.tires[0].r>.385&&m.tires[1].r>.585);
 for(const t of m.tires){const wheel=t.steering.getWorldPosition(new T.Vector3());assert(Math.abs(wheel.y-t.r-h(wheel.x,wheel.z))<.12);}
});

test('retro SET7 mantém o engate e as bielas traseiras conectados sem alterar controles validados',()=>{
 const m=createBackhoe(new T.Scene()),p={x:21,z:25,yaw:.41,pitch:.03,roll:.04};
 for(let i=0;i<70;i++){
  const a={...BACKHOE_PARK,boom:-.8+Math.sin(i*.05)*.3,stick:1.4+Math.cos(i*.071)*.3,tilt:Math.sin(i*.11)*.7};
  m.render(p,a);
  const q=backhoeBucketLinkage(backhoeCurl(a));
  assert(Math.abs(Math.hypot(q.b.y-q.a.y,q.b.z-q.a.z)-BACKHOE_LINK.rocker)<1e-8);
  assert(Math.abs(Math.hypot(q.c.y-q.b.y,q.c.z-q.b.z)-BACKHOE_LINK.link)<1e-8);
  const pin=m.rearFrame.localToWorld(new T.Vector3(0,.4,0));assert(pin.distanceTo(m.hinge.getWorldPosition(new T.Vector3()))<1e-8);
  const actual=m.stick.worldToLocal(m.rearFrame.localToWorld(new T.Vector3(0,.35,-.12)));
  assert(actual.distanceTo(new T.Vector3(0,q.c.y,q.c.z))<1e-8);
 }
});

test('SET7 ambas conchas: curso útil, batentes e pinos no mesmo eixo',()=>{
 const m=createBackhoe(new T.Scene()),p={x:0,z:0,yaw:0,ground:0};
 let a=backhoeState({...BACKHOE_PARK,lift:-.6,boom:-.7,stick:1.50});
 for(let i=0;i<200;i++)a=backhoeCommand(a,1/60,{boom:0,stick:0,bucket:-1,swing:0},'rear');
 const from=backhoeCurl(a);
 for(let i=0;i<230;i++){
  a=backhoeCommand(a,1/60,{boom:0,stick:0,bucket:1,swing:0},'rear');m.render(p,a);
  assert(m.safeRear());const q=backhoeBucketLinkage(backhoeCurl(a));
  assert(Math.abs(Math.hypot(q.b.y-q.c.y,q.b.z-q.c.z)-BACKHOE_LINK.link)<1e-8);
 }
 assert((backhoeCurl(a)-from)*180/Math.PI>177);
 for(let i=0;i<200;i++)a=backhoeCommand(a,1/60,{lift:0,tip:-1},'front');
 const rollback=a.frontTilt;
 for(let i=0;i<200;i++){a=backhoeCommand(a,1/60,{lift:0,tip:1},'front');m.render(p,a);
  const pin=m.frontFrame.localToWorld(new T.Vector3(0,.28/1.03,-.19/1.03));
  assert(pin.distanceTo(m.frontPivot.getWorldPosition(new T.Vector3()))<1e-8);
 }
 assert(rollback<-.87&&a.frontTilt>1.11);assert.deepEqual(backhoeState(JSON.parse(JSON.stringify(a))),a);
});
