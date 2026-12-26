import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {ARRIVAL_SECONDS,ARRIVAL_STOP,ARRIVAL_EXIT,ARRIVAL_BUMPER,ARRIVAL_HOOD,ARRIVAL_CAP,arrivalCamera,arrivalFrame,freshArrival,localPoint,worldPoint,houseBlocks,houseFloor,insideHouse,doorstep,CABIN} from '../campaign-arrival-001.js';

test('arrival has a driving shot, spaced breakdown and two seconds to see the wreck',()=>{
 assert.equal(arrivalFrame(0).z,6);
 assert(arrivalFrame(0).x<arrivalFrame(ARRIVAL_STOP).x);
 assert.equal(arrivalFrame(ARRIVAL_STOP).x,arrivalFrame(ARRIVAL_SECONDS).x);
 assert.equal(arrivalFrame(ARRIVAL_STOP).z,arrivalFrame(ARRIVAL_SECONDS).z);
 assert(arrivalFrame(ARRIVAL_EXIT+.55).door>.8);assert(arrivalFrame(2).motor>0);
 assert.equal(arrivalFrame(ARRIVAL_BUMPER-.10).step,1);assert.equal(arrivalFrame(ARRIVAL_BUMPER-.10).bumper,0);
 assert(arrivalFrame(ARRIVAL_BUMPER+.3).bumper>0);assert.equal(arrivalFrame(ARRIVAL_BUMPER+.3).hood,0);
 assert(arrivalFrame(ARRIVAL_HOOD+.25).hood>0);assert.equal(arrivalFrame(ARRIVAL_HOOD+.25).cap,0);
 assert(arrivalFrame(ARRIVAL_CAP+.5).cap>0);
 assert(ARRIVAL_SECONDS-ARRIVAL_CAP-2.58>2);
 const end=arrivalFrame(ARRIVAL_SECONDS);
 assert.deepEqual([end.bumper,end.cap,end.person,end.motor,end.done],[1,1,false,0,true]);
});
test('tracking camera starts overhead, moves continuously and fits the breakdown in portrait and landscape',()=>{
 for(const aspect of [320/720,390/700,16/9]){
  const lens=new T.PerspectiveCamera(47,aspect,.05,650),v=new T.Vector3();
  let previous=null;
  for(let t=0;t<=ARRIVAL_SECONDS;t+=1/30){
   const f=arrivalFrame(t),c=arrivalCamera(f,aspect);
   lens.position.set(c.x,c.y,c.z);lens.lookAt(c.lookX,c.lookY,c.lookZ);lens.updateMatrixWorld();
   if(t===0)assert(c.y>7&&c.y/Math.hypot(c.x-c.lookX,c.z-c.lookZ)>1.7);
   if(previous)assert(lens.position.distanceTo(previous)<.20,JSON.stringify({aspect,t,delta:lens.position.distanceTo(previous)}));
   previous=lens.position.clone();
   const targets=[[f.x-1.39,.8,f.z],[f.x+(t>=ARRIVAL_BUMPER?1.82:1.39),.35,f.z]];
   if(f.person)targets.push([-2.17+1.65*f.step,1.35,3.07+.63*f.step]);
   if(t>=ARRIVAL_CAP)targets.push([-.18,.17,3.46]);
   for(const xyz of targets){
    v.set(...xyz).project(lens);
    assert(Math.abs(v.x)<.95&&Math.abs(v.y)<.93,JSON.stringify({aspect,t,xyz,x:v.x,y:v.y}));
   }
  }
 }
});
test('door remains walkable and walls and wreck rotate their collision along with the model',()=>{
 for(const [c,s] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const site={x:20,z:29,c,s},blocked=(x,z,v=false)=>{const q=localPoint(site,x,z);return houseBlocks(site,q.x,q.z,v);};
  assert(!blocked(doorstep.x,doorstep.z));assert(!blocked(.05,1.7));assert(blocked(.05,1.7,true));assert(blocked(1,1.7));assert(blocked(-2.7,2.65));
  const center=localPoint(site,.2,0);assert(insideHouse(site,center.x,center.z));assert(Math.abs(worldPoint(site,center.x,center.z).x-.2)<1e-9);
 }
});
test('only new games start the cutscene and existing arrival stages resume independently',()=>{
 assert.equal(freshArrival(null),'cinematic');
 assert.equal(freshArrival(null,true),null);
 assert.equal(freshArrival({campaign:{cash:100}}),null);
 for(const stage of ['cinematic','house','farm'])assert.equal(freshArrival({arrival:stage}),stage);
});
test('cabin guides tools and seed chest from four orientations, with clear approach and solid furnishings',async()=>{
 const {introKit,introTarget}=await import('../campaign-arrival-001.js');
 for(const [c,s] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const h={x:20,z:29,c,s},at=(x,z)=>localPoint(h,x,z),kit=introKit(null,'house');
  assert.equal(introTarget(h,at(0,2.2),kit).id,'door');
  assert(!introTarget(h,at(0,2.2),kit).ready);
  assert.equal(introTarget(h,at(.10,-.68),kit).id,'tools');
  assert(introTarget(h,at(.10,-.68),kit).ready);
  assert(!houseBlocks(h,...Object.values(at(.10,-.68))));
  kit.tools=true;
  assert.equal(introTarget(h,at(.1,-.68),kit).id,'seeds');
  assert(!introTarget(h,at(.1,-.68),kit).ready);
  assert(introTarget(h,at(.54,.78),kit).ready);
  assert(!houseBlocks(h,...Object.values(at(.54,.78))));
  assert(houseBlocks(h,...Object.values(at(1.30,.88))));
  assert(houseBlocks(h,...Object.values(at(1.33,-.60))));
  // Todo ponto pisável entre as paredes conta como dentro da cabana.
  for(let z=-1.9;z<1.48;z+=.02)for(let x=-1.72;x<=1.72;x+=.04)if(!houseBlocks(h,...Object.values(at(x,z))))assert(insideHouse(h,...Object.values(at(x,z))),'dentro em '+x.toFixed(2)+','+z.toFixed(2));
  for(let z=-1.3;z<=2;z+=.1)assert(!houseBlocks(h,...Object.values(at(0,z))));
 }
 assert.deepEqual(introKit({tools:true},'house'),{tools:true,seeds:false});
 assert.deepEqual(introKit(null,'farm'),{tools:true,seeds:true});
 assert.deepEqual(introKit({seeds:true},'house'),{tools:false,seeds:false});
});

test('steps are the only way onto the raised porch and the floor height never jumps along it',()=>{
 for(const [c,s] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const h={x:20,z:29,c,s},at=(x,z)=>Object.values(localPoint(h,x,z)),{porch,steps,floor,barrel,stump,hearth}=CABIN;
  let last=houseFloor(h,...at(.1,3.4));assert.equal(last,0);
  for(let z=3.4;z>=0;z-=.05){
   const y=houseFloor(h,...at(.1,z));assert(!houseBlocks(h,...at(.1,z)),'caminho livre em z='+z);
   assert(y>=last-1e-9&&y-last<.05);last=y;
  }
  assert.equal(last,floor);
  for(let z=1.95;z<porch.z1;z+=.05)for(const x of [porch.x0,porch.x1])assert(houseBlocks(h,...at(x,z)));
  for(const x of [steps.x0-.1,steps.x1+.2])assert(houseBlocks(h,...at(x,porch.z1)));
  for(const o of [barrel,stump,hearth])assert(houseBlocks(h,...at(o.x,o.z)));
  // A área fechada a veículos e construções não cresceu: saves antigos continuam válidos.
  assert(!houseBlocks(h,...at(0,2.66),true));assert(!houseBlocks(h,...at(2.15,0),true));
 }
});
test('the cabin is one light model: shell, furniture and hinged door in few meshes',async()=>{
 const {makeCampaignHome}=await import('../campaign-home-model-001.js');
 const scene=new T.Scene(),home=makeCampaignHome(scene,{x:0,z:0,yaw:0,c:1,s:0});
 assert.equal(scene.children.filter(o=>o.name==='Casa da primeira safra').length,1);
 let meshes=0,triangles=0;const box=new T.Box3(),v=new T.Vector3();home.updateMatrixWorld(true);
 home.traverse(o=>{if(!o.isMesh)return;meshes++;const p=o.geometry.attributes.position;triangles+=(o.geometry.index?.count??p.count)/3;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);assert(Number.isFinite(v.x+v.y+v.z));box.expandByPoint(v.applyMatrix4(o.matrixWorld));}});
 assert(meshes<=24,'malhas: '+meshes);assert(triangles<11000,'triângulos: '+triangles);
 assert(box.min.y<0&&box.min.y>-.2&&box.max.y>3.5&&box.max.y<4.4);
 for(const name of ['Porta da cabana','Ferramentas no suporte','Baú de sementes','Tampa articulada','Sementes de trigo'])assert(home.getObjectByName(name),name);
 const {moveDoor,doorOpen,setKit}=home.userData;assert.equal(doorOpen(),0);assert(!moveDoor(false,.1));
 for(let i=0;i<20;i++)moveDoor(true,.05);assert.equal(doorOpen(),1);
 // Aberta, a folha encosta na parede e deixa o vão livre.
 home.updateMatrixWorld(true);const leaf=new T.Box3().setFromObject(home.getObjectByName('Porta da cabana'));assert(leaf.min.x>.36&&leaf.min.z>1.30);
 for(let i=0;i<20;i++)moveDoor(false,.05);assert.equal(doorOpen(),0);
 setKit({tools:true,seeds:true});assert(!home.getObjectByName('Ferramentas no suporte').visible);assert(!home.getObjectByName('Sementes de trigo').visible);
});
