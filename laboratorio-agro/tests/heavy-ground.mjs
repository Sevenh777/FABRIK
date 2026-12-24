import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {HEAVY_GROUND,makeHeavyGround,logTop,rubbleTop} from '../heavy-ground-001.js';
import {createSandboxTrees} from '../sandbox-trees-001.js';
import {createSandboxDemolition} from '../sandbox-demolition-001.js';
const world={W:64,H:64,idx:(x,z)=>x>=0&&z>=0&&x<64&&z<64?z*64+x:-1};
const flat=()=>0,base={ground:0,pitch:0,roll:0},p={x:30,z:30,yaw:0};
test('all six heavy machines climb real settled cylindrical trunks; wheels and tracks rise before descending',()=>{
 const trees=createSandboxTrees(world,[],flat);
 const tree={id:world.idx(28,30),x:28,z:30,r:.15,sx:1,sy:3,sz:1};
 trees.register(tree);assert(trees.hit(27,30,28,30,{force:9}).felled.length===1);
 assert(trees.fallingBlocks(28,30));trees.tick(2);assert(!trees.fallingBlocks(28,30));
 const ground=makeHeavyGround(flat,trees.wheelObstacles,()=>[]);
 for(const kind of Object.keys(HEAVY_GROUND)){
  let peak=0,tilt=0,previous=0;
  for(let z=26;z<=34;z+=.035){
   const q=ground.support(kind,{...p,z},base);
   assert(!ground.blocked(kind,p.x,z,.14));
   assert(q.ground>=0&&q.ground<.8&&Math.abs(q.ground-previous)<.26,kind+' abrupt support '+q.ground);
   peak=Math.max(peak,q.ground);tilt=Math.max(tilt,Math.abs(q.pitch)+Math.abs(q.roll));previous=q.ground;
  }
  assert(peak>.15&&tilt>.02&&previous<.001,kind+' must climb and return to the ground');
 }
 assert(trees.blocks(30,30,.18),'light vehicle still detects trunk as obstacle');
 assert.equal(trees.snapshot().length,1);
});
test('tall trunks, active debris and standing objects are not traversable medium obstacles',()=>{
 const low={a:{x:28,y:.15,z:30},b:{x:33,y:.15,z:30},radius:.15};
 const high={...low,a:{...low.a,y:.55},b:{...low.b,y:.55},radius:.30};
 let logs=[low];const g=makeHeavyGround(flat,()=>logs,()=>[]);
 assert(!g.blocked('excavator',30,30));assert(!g.blocked('tractor',30,30));
 logs=[high];assert(g.blocked('excavator',30,30));assert(g.blocked('tracked',30,30));
});
test('oriented rubble surface agrees with Three.js ray intersection and provides support only after resting',()=>{
 const q={x:30,z:30,y:.25,w:.9,h:.32,d:.8,rx:.18,ry:.55,rz:.12,rest:true};
 const mesh=new T.Mesh(new T.BoxGeometry(q.w,q.h,q.d),new T.MeshBasicMaterial());mesh.position.set(q.x,q.y,q.z);mesh.rotation.set(q.rx,q.ry,q.rz);mesh.updateMatrixWorld();
 for(const x of [29.8,30,30.2])for(const z of [29.9,30,30.1]){
  const hit=new T.Raycaster(new T.Vector3(x,3,z),new T.Vector3(0,-1,0)).intersectObject(mesh)[0];
  assert(hit&&Math.abs(hit.point.y-rubbleTop(q,x,z))<1e-6);
 }
 const g=makeHeavyGround(flat,()=>[],()=>[q]);
 assert(!g.blocked('excavator',30,30));
 let peak=0;for(let z=27;z<=33;z+=.05)peak=Math.max(peak,g.support('excavator',{...p,z},base).ground);
 assert(peak>.12,'medium fragment must support the undercarriage');
 q.rest=false;assert(g.blocked('excavator',30,30));assert.deepEqual(g.support('excavator',p,base),base);
});
