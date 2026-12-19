import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {legacyEterSignSite,roadsideEterSignSite,eterSignSite,createEterSign} from '../eter-sign-001.js';
import {forestSite} from '../forest-relic-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {chooseEterLabSite} from '../eter-lab-site-001.js';
import {environmentMath} from '../environment-037.js';
const roadPlanner=(w,s)=>createVillageRoads(w,s,[[forestSite(w),10],[chooseEtherOfficeSite(w,environmentMath),12],
 [legacyEterSignSite(w),5,'legacy-eter-sign'],[chooseEterLabSite(w,environmentMath),11]].filter(([p])=>p).map(([p,r,kind])=>({...p,r,kind})));
function world(n,state){
 const rand=Math.random;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32);
 try{return createFabrik3DCore({empty:true,size:192,roadPlanner,state});}finally{Math.random=rand;}
}
test('painel perto do início, fora da pista e voltado ao caminho em mapas novos e reabertos',()=>{
 for(let seed=1;seed<=32;seed++){
  const c=world(seed),snap=c.exportState(),p=roadsideEterSignSite(c);
  assert(p,'mapa '+seed+' sem local à beira da estrada');
  assert(Math.hypot(p.x-95.5,p.z-95.5)<=22);
  const dx=Math.round(Math.sin(p.yaw)),dz=Math.round(Math.cos(p.yaw));
  const road=c.idx(p.x+3*dx,p.z+3*dz);
  assert(c.publicRoads.spine.includes(road));
  const panel=createEterSign(null);panel.sync(c);assert(panel.blocks(p.x,p.z));
  for(let t=-3;t<=3;t++)for(let n=-1;n<=1;n++){
   const i=c.idx(p.x+t*dz+n*dx,p.z-t*dx+n*dz);
   assert(!c.publicRoads.mask[i]&&!c.grid[i]&&c.land[i]==null&&!c.waterAt(i));
  }
  for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){
   const i=c.idx(p.x+x,p.z+z);
   if(c.publicRoads.mask[i])assert(!panel.blocks(p.x+x,p.z+z));
  }
  assert.deepEqual(c.exportState(),snap);
  const reopened=world(seed+999,snap);
  assert.deepEqual(reopened.publicRoads.snapshot(),c.publicRoads.snapshot());
  assert.deepEqual(eterSignSite(reopened),p);
 }
});
test('construção do jogador sempre vence e a posição alternativa não mexe no save',()=>{
 const fixture=world(7).exportState();fixture.kit.belt=1;
 const c=world(7,fixture),p=roadsideEterSignSite(c),sign=createEterSign(null);
 sign.sync(c);assert(sign.blocks(p.x,p.z));
 assert(c.build('belt',p.x,p.z,0).ok);
 sign.sync(c);assert(!sign.blocks(p.x,p.z));
 const snap=c.exportState(),next=world(100,snap),q=eterSignSite(next);
 assert(q&&(q.x!==p.x||q.z!==p.z));
 assert.equal(next.grid[next.idx(p.x,p.z)].type,'belt');
 assert.deepEqual(next.exportState(),snap);
});
