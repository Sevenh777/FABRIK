import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {soilContacts,collectSoil} from '../soil-contact-001.js';
import {createGranularEarth} from '../granular-earth-001.js';
import {DIG,excavatorDig,excavatorEdge,excavatorContactGap,excavatorGroundStep,excavatorArmContact} from '../excavator-001.js';
import {createAgroTractor} from '../tractor-model-001.js';
import {gradePass} from '../grader-001.js';
const W=32,H=32,world={W,H,idx:(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1,waterAt:()=>false};
const earth=(baseHeight=()=>0,blocked=()=>false)=>createGranularEarth(world,null,blocked,()=>false,{sandbox:true,baseHeight});
const balance=e=>e.snapshot().vertices.reduce((n,p)=>n+p[1],0)/4+e.excavator.length+e.held.length+e.loose.length;
test('corte contínuo em pelo menos seis inclinações úteis, sem travar em solo penetrado',()=>{
 const p={x:16,z:16,yaw:0,ground:0};
 for(const tilt of [-.60,-.25,0,.25,.45,.70]){
  const arm={...DIG,tilt},e=earth(()=>.28);
  assert(!excavatorArmContact(arm));
  const r=excavatorDig(e,p,arm,arm,{pressure:true,limit:12});
  assert(r.gained>0,'inclinação '+tilt+' · '+JSON.stringify(r));
  assert.equal(balance(e),0);
 }
 const e=earth(()=>.7),arm={...DIG,boom:-.15};
 assert(excavatorContactGap(excavatorEdge(p,arm),e.height)<-.38);
 assert(excavatorDig(e,p,arm,arm,{pressure:true,limit:8}).gained>0);
 assert.equal(balance(e),0);
});
test('contato parcial não congela o braço; não atravessa o solo nem a própria geometria',()=>{
 const p={x:16,z:16,yaw:0,ground:0},a={...DIG,boom:-.5},b={...DIG,boom:-.25};
 const q=excavatorGroundStep(p,a,b,()=>0);
 assert(q.boom>a.boom&&q.boom<b.boom);
 assert(excavatorContactGap(excavatorEdge(p,q),()=>0)>=-.231);
 assert(!excavatorArmContact(q));
 assert.deepEqual(excavatorGroundStep(p,q,a,()=>0),a,'concha livre para sair');
});
test('varredura atravessa a fronteira sem perder contato e redistribui só células tocadas',()=>{
 const a=[{x:10.12,y:.015,z:12}],b=[{x:11.83,y:.015,z:12}];
 const e=earth();
 const c=soilContacts(e.height,a,b);
 assert.deepEqual(c.map(p=>p.cx).sort((x,y)=>x-y),[10,11,12]);
 assert(collectSoil(e,a,b,{limit:12,excavator:true}).gained>0);
 for(let x=10;x<=12;x++)assert(e.height(x,12)<0);
 assert.equal(e.height(14,12),0);assert.equal(balance(e),0);
});
test('parado acima da terra não retira material; a borda imóvel para quando perde contato',()=>{
 const e=earth(),a=[{x:10,y:.02,z:10}],b=[{x:10,y:1,z:10}];
 assert.equal(collectSoil(e,b,b,{excavator:true}).gained,0);
 for(let i=0;i<20;i++)collectSoil(e,a,a,{limit:4,excavator:true});
 assert(e.excavator.length>0&&e.excavator.length<72);
 assert.equal(collectSoil(e,a,a,{excavator:true}).gained,0);assert.equal(balance(e),0);
 const blocked=earth(()=>0,()=>true);assert.equal(collectSoil(blocked,a,a,{excavator:true}).gained,0);
});
test('pá real recolhe pelo canto mesmo com centro alto, conserva volume e respeita engate',()=>{
 const scene=new T.Scene(),m=createAgroTractor(scene);
 m.setLoader(true,{x:0,z:0,yaw:0});m.configureLoader({arm:.18,tilt:.08});
 for(let i=0;i<20;i++)m.render({x:16,z:15,yaw:0,roll:.21,dt:.05});
 const edge=m.bucketEdge(Array.from({length:10},()=>new T.Vector3())),low=edge.reduce((a,b)=>a.y<b.y?a:b);
 const x=Math.round(low.x),z=Math.round(low.z),e=earth((a,b)=>Math.round(a)===x&&Math.round(b)===z?low.y:low.y-1);
 const before=e.snapshot();assert.equal(collectSoil(e,edge,edge,{limit:6}).gained,0);assert.deepEqual(e.snapshot(),before);
 const stand={x:16,z:15,yaw:0};e.setStand(stand);assert(e.hitch(stand).ok);
 assert(collectSoil(e,edge,edge,{limit:6}).gained>0);assert.equal(balance(e),0);
 assert(e.height(x,z)<low.y);
 m.dispose();
});
test('lâmina reta solta excedente à frente mesmo sem depressão e conserva volume em percurso',()=>{
 const b=earth((x,z)=>Math.abs(x-14)<.7&&Math.abs(z-10.6)<.7?.37:0);
 const initial=b.height(14,11);
 let moved=0;for(let n=0;n<5;n++)moved+=gradePass(b,{x:14,z:10+n*.1,yaw:0},1,null,{previous:{x:14,z:9.9+n*.1,yaw:0},budget:3});
 assert(moved>0);assert(b.height(14,11)<initial);assert.equal(balance(b),0);
});
