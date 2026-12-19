import assert from 'node:assert/strict';
import test from 'node:test';
import {buildRoadSurface,roadGrain} from '../road-surface-001.js';
const size=192;
const idx=(x,z)=>x>=0&&z>=0&&x<size&&z<size?z*size+x:-1;
const coords=i=>({x:i%size,z:Math.floor(i/size)});
const spine=[],mask=new Uint8Array(size*size);
for(let x=21;x<=102;x++)spine.push(idx(x,51));
for(let z=52;z<=79;z++)spine.push(idx(102,z));
for(let z=52;z<=70;z++)spine.push(idx(54,z));
for(const i of spine){const {x,z}=coords(i);for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)mask[idx(x+k,z+j)]=1;}
const world={idx,coords,waterAt:i=>+([66,67,68].includes(coords(i).x)),publicRoads:{spine,mask}};
test('superfície determinística, orgânica, com buracos rasos sem alterar a via lógica',()=>{
 const old=[...mask],original=spine.slice();
 const out=buildRoadSurface(world),repeat=buildRoadSurface(world);
 assert.deepEqual(out,repeat);
 assert.deepEqual(spine,original);assert.deepEqual([...mask],old);
 let min=Infinity,max=-Infinity,grass=0,edges=0,triangles=0;
 const counts=new Set();
 for(const {points,tri,colors,uv} of out){
  assert(points.every(Number.isFinite));assert(colors.every(c=>c>=0&&c<=1));
  const n=points.length/3;
  assert.equal(colors.length,points.length);assert.equal(uv.length,n*2);
  assert(tri.every(x=>Number.isInteger(x)&&x>=0&&x<n));assert.equal(tri.length%3,0);
  triangles+=tri.length/3;
  for(let j=0;j<n;j++){
   const [x,y,z]=points.slice(j*3,j*3+3);
   if(y>.05){grass++;continue;}
   min=Math.min(min,y);max=Math.max(max,y);
   if(z<51&&x>24&&x<49&&z%0.25!==0)edges++;
   if(x>24&&x<49&&z<51.8)counts.add(y);
   assert(y>0&&y<.05);
  }
 }
 assert(min<=.011&&max>=.028&&counts.size>50&&grass>0&&edges>20);
 assert(triangles<mask.reduce((s,a)=>s+a,0)*26,JSON.stringify({triangles,cells:mask.reduce((s,a)=>s+a,0)}));
});
test('grão de chão pequeno, reproduzível e sem textura externa',()=>{
 const t=roadGrain();assert.equal(t.length,64*64*4);assert.deepEqual(t,roadGrain());
 assert(t.every((v,i)=>i%4!==3||v===255));
 assert.equal(buildRoadSurface({...world,publicRoads:null}).length,0);
});
