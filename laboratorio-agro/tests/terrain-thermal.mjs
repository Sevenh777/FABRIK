import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGranularEarth} from '../granular-earth-001.js';
import {createMachineGround} from '../sandbox-machine-ground-001.js';
import {backhoeTerrainPassable,backhoeGround,backhoeFits} from '../backhoe-001.js';
import {refineEarthMesh,adaptiveEarthMesh} from '../fine-earth-mesh-001.js';
import {createFrameGate,performanceMode,AGRO_PERFORMANCE} from '../agro-performance-001.js';
const W=64,H=64,w={W,H,idx:(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1,waterAt:()=>false};
const make=raw=>createGranularEarth(w,raw,()=>false,()=>true,{sandbox:true,fineTerrain:true});
function makeMesh(x,z){const n=32,pos=[],col=[],idx=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){pos.push(x+i-.5,0,z+j-.5);col.push(.4,.6,.2);if(i<n&&j<n){const a=j*(n+1)+i,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return refineEarthMesh(g);}
const sum=a=>a.reduce((n,[,v])=>n+v,0);
test('one passage is shallow, repeated heavy traffic stays limited, and soil volume is conserved',()=>{
 const e=make(),g=createMachineGround(w,ev=>e.pressure(ev.fineSource,ev.fineDestination,ev.units));
 function peak(){let h=0;for(let z=15;z<38;z+=.25)for(let x=24;x<36;x+=.25)h=Math.max(h,Math.abs(e.height(x,z)));return h;}
 for(let pass=1;pass<=8;pass++){for(let z=18;z<34;z+=.1)g.sweep('excavator',{x:30,z,yaw:0},{x:30,z:z+.1,yaw:0});if(pass===1)assert(peak()<.022&&peak()>.004);assert.equal(sum(e.snapshot().fineVertices),0);}
 assert(peak()<.06);assert.deepEqual(make(e.snapshot()).snapshot(),e.snapshot());
 // Actual excavation remains unlimited and materially larger than tire ruts.
 assert.equal(e.cut(15,15,20,true),20);assert(e.height(15,15)<-.25);
});
test('actual wheel supports permit the old blocked 1.25-cell excavation with walkable slopes; steep banks remain physical',()=>{
 const h=(x,z)=>Math.max(-1.25,Math.min(0,-1.25+(Math.abs(z-30)-.5)*.8));
 let old=0;for(let z=24;z<=36;z+=.025){const p={x:30,z,yaw:0};if([-2.65,-1.72,-.9,0,.9,1.7,2.25,2.75].some(d=>Math.abs(h(p.x,p.z+d)-h(p.x,p.z))>=.93))old++;
  assert(backhoeTerrainPassable(p,h),String(z));const g=backhoeGround(p,h);assert(g.wheelLift.every(a=>Number.isFinite(a)&&Math.abs(a)<=.3));}
 assert(old>50);assert(backhoeFits({x:30,z:30,yaw:0},(x,z,part)=>part==='raised'||Math.abs(z-30)<1.7));const wall=(x,z)=>z>=30?2:0;assert(!backhoeTerrainPassable({x:30,z:30,yaw:0},wall));
});
test('adaptive terrain has exact fine collision surface, seamless shared borders, and far fewer submitted triangles',()=>{
 const e=make();e.cut(31.48,20.1,9,true);const rect=e.dirty();
 const a=makeMesh(0,0),b=makeMesh(32,0),aa=adaptiveEarthMesh(a),bb=adaptiveEarthMesh(b);
 for(const [g,m] of [[a,aa],[b,bb]])m.update(rect,e.height,g.attributes.color.array.slice(),()=>.5,()=>{});
 assert(aa.triangles<5000&&bb.triangles<5000,'previously 32768 triangles per touched sector');
 const n=129,ap=a.attributes.position,bp=b.attributes.position;for(let j=0;j<n;j++)assert.equal(ap.getY(j*n+n-1),bp.getY(j*n));
 const ma=new T.Mesh(a,new T.MeshBasicMaterial({side:T.DoubleSide})),mb=new T.Mesh(b,new T.MeshBasicMaterial({side:T.DoubleSide}));const ray=new T.Raycaster();
 for(let z=18;z<23;z+=.17)for(let x=30;x<33;x+=.17){ray.set(new T.Vector3(x,5,z),new T.Vector3(0,-1,0));const result=ray.intersectObjects([ma,mb])[0];assert(result&&Math.abs(result.point.y-e.height(x,z))<2e-5,String([x,z,result?.point.y,e.height(x,z)]));}
});
test('independent edits at opposite ends never dirty the entire intervening map',()=>{
 const e=make();e.cut(6,6,3,true);e.cut(57,57,3,true);const regs=e.dirtyRegions();assert(regs.length>=2);assert(regs.every(r=>r.width<9&&r.depth<9));assert.equal(e.dirtyRegions().length,0);
});
test('mobile economy defaults to 30 FPS, cadence caps 60/90/120 Hz without slowing elapsed simulation',()=>{
 assert.equal(performanceMode(null,true),'economy');assert.equal(performanceMode(null,false),'quality');assert.equal(performanceMode('balanced',true),'balanced');
 for(const source of [60,90,120])for(const target of [30,45,60]){const gate=createFrameGate();let n=0,first=null,last=0;for(let i=0;i<source*10;i++){const now=1000+i*1000/source;if(gate.accept(now,target)){n++;first??=now;last=now;}}
 assert(Math.abs(n-target*10)<=2,[source,target,n]);assert(last-first>9900);}
 assert(AGRO_PERFORMANCE.economy.ratio<AGRO_PERFORMANCE.quality.ratio);
});
