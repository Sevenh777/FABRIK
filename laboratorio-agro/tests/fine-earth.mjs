import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGranularEarth,SOIL_UNIT} from '../granular-earth-001.js';
import {FINE_RESOLUTION,FINE_PARCEL} from '../fine-earth-001.js';
import {refineEarthMesh} from '../fine-earth-mesh-001.js';
import {deformEarthMesh} from '../earthworks-001.js';
import {collectSoil,soilContacts} from '../soil-contact-001.js';
import {gradePass} from '../grader-001.js';
const W=64,H=64,world={W,H,idx:(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1,waterAt:()=>false};
const make=(raw=null,baseHeight=()=>0,blocked=()=>false,onChange=()=>{})=>createGranularEarth(world,raw,blocked,()=>true,{sandbox:true,editableBed:true,fineTerrain:true,baseHeight,onChange});
const sum=a=>a.reduce((n,[,v])=>n+v,0);
const balance=e=>{const s=e.snapshot();return sum(s.vertices)/4+sum(s.fineVertices)/FINE_PARCEL+s.held.length+(s.excavator?.length??0)+s.loose.length;};
function mesh(x,z,w=1,h=1,baseline=()=>0){
 const p=[],c=[],idx=[];
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  p.push(x+i-.5,baseline(x+i-.5,z+j-.5),z+j-.5);c.push(.4,.6,.2);
  if(i<w&&j<h){const a=j*(w+1)+i,b=a+w+1;idx.push(a,b,a+1,a+1,b,b+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
test('cortes em dois lados da mesma célula produzem perfis diferentes, 16 mini-quadrados, sem baixar a célula inteira',()=>{
 const a=make(),b=make();
 assert.equal(a.resolution,4);assert.equal(a.cut(10-.30,10,4,true),4);assert.equal(b.cut(10+.30,10,4,true),4);
 assert(a.height(9.7,10)<a.height(10.3,10)-.05);assert(b.height(10.3,10)<b.height(9.7,10)-.05);
 assert.equal(a.height(11.2,10),0);assert.equal(b.height(8.8,10),0);
 assert.equal(balance(a),0);assert.equal(balance(b),0);assert(a.hasGround(10,10));
 assert.equal(a.snapshot().vertices.length,0);assert(a.snapshot().fineVertices.length>4);
});
test('varredura da ferramenta usa mini-células e corta uma faixa, não um único centro',()=>{
 const start=[{x:10.10,y:0,z:10.08},{x:10.4,y:0,z:10.08}],end=start.map(p=>({...p,z:10.4}));
 const e=make();const c=soilContacts(e.height,start,end,{resolution:FINE_RESOLUTION});
 assert(c.length>=4);
 const q=collectSoil(e,start,end,{excavator:true,limit:8});assert(q.gained>0);
 assert(e.height(10.1,10.1)<0&&e.height(10.4,10.4)<0);
 assert.equal(e.height(8,8),0);assert.equal(balance(e),0);
});
test('preserva a altura exata das escavações antigas e acrescenta micro-relevo sem migração destrutiva',()=>{
 const old=createGranularEarth(world,null);old.cut(20,20,12,true);
 const raw=old.snapshot(),e=make(raw);
 for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)assert.equal(e.height(20+i/4,20+j/4),old.height(20+i/4,20+j/4));
 assert.equal(e.cut(20.25,20.25,5,true),5);assert.deepEqual(e.snapshot().vertices,raw.vertices);
 assert.equal(balance(e),0);const copy=make(JSON.parse(JSON.stringify(e.snapshot())));
 assert.deepEqual(copy.snapshot(),e.snapshot());assert.deepEqual(copy.dirty(),e.dirty());
});
test('aterro deposita a carga real nos subpixels de pouso, conserva todas as parcelas após salvar',()=>{
 const raw=make().snapshot(),e=make(raw);e.cut(17,17,30,true);
 const bucket=new T.Object3D();bucket.position.set(22.25,1.30,21.25);bucket.rotation.x=.85;
 for(let i=0;i<360;i++)e.tick(1/60,null,undefined,bucket);
 assert.equal(e.excavator.length,0);assert.equal(e.loose.length,0);
 assert.equal(balance(e),0);assert(e.snapshot().fineVertices.some(([,v])=>v>0));
 const saved=e.snapshot(),reopened=make(JSON.parse(JSON.stringify(saved)));
 assert.deepEqual(reopened.snapshot(),saved);
});
test('refino visual não muda superfície anterior e fronteiras de chunks se unem sem frestas após escavar',()=>{
 const base=(x,z)=>.03*x+.02*z, e=make(null,base);
 assert(e.cut(31.48,20.10,9,true)>0);
 const a=refineEarthMesh(mesh(0,0,32,32,base)),b=refineEarthMesh(mesh(32,0,32,32,base));
 const dirty=e.dirty();
 for(const g of [a,b])deformEarthMesh(g,dirty,e.height,g.attributes.color.array.slice());
 const n=32*4+1,ap=a.attributes.position,bp=b.attributes.position;
 assert.equal(ap.count,n*n);assert.equal(a.index.count,32*32*16*6);
 for(let j=0;j<n;j++){const i=j*n+n-1,k=j*n;assert.equal(ap.getX(i),bp.getX(k));assert.equal(ap.getZ(i),bp.getZ(k));assert.equal(ap.getY(i),bp.getY(k));assert(Math.abs(ap.getY(i)-e.height(ap.getX(i),ap.getZ(i)))<1e-5);}
 const ray=new T.Raycaster(new T.Vector3(31.49,10,20.125),new T.Vector3(0,-1,0)),obj=new T.Mesh(a,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const hit=ray.intersectObject(obj)[0];assert(hit&&Math.abs(hit.point.y-e.height(hit.point.x,hit.point.z))<1e-5);
 a.dispose();b.dispose();obj.material.dispose();
});
test('obstáculo adjacente continua sólido, e o material da motoniveladora é redistribuído sem sumir',()=>{
 const e=make(null,()=>0,(_i,x)=>x===14);
 assert.equal(e.cut(14,10,4,true),0);assert(e.cut(13.3,10,4,true)>0);assert.equal(e.height(14,10),0);assert.equal(balance(e),0);
 const f=make(null,(x,z)=>Math.abs(x-20)<.5&&Math.abs(z-21)<.5?.35:0);
 let moved=0;for(let i=0;i<8;i++)moved+=gradePass(f,{x:20,z:20+i*.1,yaw:0},1,null,{previous:{x:20,z:19.9+i*.1,yaw:0},budget:3});
 assert(moved>0);assert.equal(balance(f),0);assert(f.height(20,21)<.35);
});
test('colisor rígido Rapier segue os mesmos microvértices e as mesmas diagonais da malha visual',async()=>{
 const {default:R}=await import('@dimforge/rapier3d-compat');
 const {initRaptorRigid,createVehicleGround}=await import('../raptor-rigidbody-001.js');await initRaptorRigid();
 const e=make();e.cut(12.25,12.25,6,true);
 const physics=new R.World({x:0,y:-9.81,z:0}),land={terrainResolution:e.resolution,sample:(x,z)=>({height:e.height(x,z),blocked:false,depth:0})};
 try{
  const terrain=createVehicleGround(physics,land);terrain.stream(12.25,12.25,true);physics.step();
  for(const [x,z] of [[12.25,12.25],[12.38,12.32],[12,12],[11.9,12.2]]){
   const hit=physics.castRay(new R.Ray({x,y:5,z},{x:0,y:-1,z:0}),10,true);
   assert(hit&&Math.abs(5-hit.timeOfImpact-e.height(x,z))<1e-5);
  }
 }finally{physics.free();}
});

test('BAT continua escavando entre as esteiras sem travar por arredondamento da célula',async()=>{
 const {DIG,excavatorDig,driveArm,excavatorGroundStep}=await import('../excavator-001.js');
 const e=make(),pose={x:30,z:30,yaw:0,ground:0};
 let arm={...DIG};for(let n=0;n<100;n++){
  const next=driveArm(arm,1/60,{boom:-1}).arm;
  excavatorDig(e,pose,arm,next,{pressure:true,limit:2});
  arm=excavatorGroundStep(pose,arm,next,e.height);
 }
 // Previously frozen after 47 of 72 parcels, at boom -0.021875.
 assert.equal(e.excavator.length,72);assert(arm.boom>.05);
 assert.equal(balance(e),0);
});
test('solo fino continua escavável com 216 parcelas antigas e renderiza todas as cargas sem perder o save',async()=>{
 const {makeGranularView}=await import('../granular-visual-001.js');
 let e=make();
 for(let n=0;n<3;n++){
  assert.equal(e.cut(10+n*3,10,72,true),72);
  const raw=e.snapshot();e=make({...raw,excavator:[],loose:[...raw.loose,...raw.excavator.map(()=>[40,.03,40,0,0,0,1])]});
 }
 assert.equal(e.loose.length,216);assert.equal(e.cut(30,30,72,true),72);
 const reopened=make(JSON.parse(JSON.stringify(e.snapshot())));assert.equal(balance(reopened),0);assert.equal(reopened.excavator.length,72);
 const scene=new T.Scene(),view=makeGranularView(scene,216),bucket=new T.Object3D();
 view.update([],reopened.loose,null,reopened.excavator,bucket);
 const mesh=scene.getObjectByName('Terra granular');assert.equal(mesh.count,288);assert(mesh.instanceMatrix.count>=288);
 view.dispose();assert.equal(scene.children.length,0);
});
