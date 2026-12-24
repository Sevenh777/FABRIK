import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFineEarth,FINE_PARCEL,SOIL_REPOSE_SLOPE} from '../fine-earth-001.js';
import {createGranularEarth,SOIL_UNIT,CAPACITY,MAX_GRAINS} from '../granular-earth-001.js';
const W=64,H=64,world={W,H,idx:(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1,waterAt:()=>false};
const make=(raw=null,blocked=()=>false,baseHeight=()=>0)=>createGranularEarth(world,raw,blocked,()=>true,{sandbox:true,editableBed:true,fineTerrain:true,baseHeight});
const balance=e=>{const s=e.snapshot();return s.vertices.reduce((n,[,v])=>n+v,0)/4+s.fineVertices.reduce((n,[,v])=>n+v,0)/FINE_PARCEL+s.held.length+(s.excavator?.length??0)+s.loose.length;};
const peak=(e,x=20.25,z=20.25,r=3)=>{
 let m=0;
 for(let a=x-r;a<=x+r;a+=.25)for(let b=z-r;b<=z+r;b+=.25)m=Math.max(m,e.height(a,b));
 return m;
};
function oldSpike(x=20.25,z=20.25,count=CAPACITY){
 const f=createFineEarth(world,null);
 for(let i=0;i<count;i++){f.change(10,10,-1,()=>true);f.change(x,z,1,()=>true);}
 const {fineVertices,fineResolution}=f.snapshot();
 // Exactly the 0.1.83 format, before the slope solver existed.
 return {version:2,vertices:[],fineVertices,fineResolution,mounted:false,held:[],loose:[]};
}
function dropBatch(e,x=20.25,z=20.25){
 const count=e.excavator.length;assert(count<=CAPACITY);
 const s=e.snapshot();return {...s,excavator:[],loose:[...s.loose,...s.excavator.map(()=>[x,.025,z,0,-.2,0,0])]};
}
test('reproduz espigão de 6,4 células do LAB anterior e corrige no próprio save sem perder volume',()=>{
 const raw=oldSpike(),peakBefore=raw.fineVertices.reduce((m,[,n])=>Math.max(m,n*SOIL_UNIT),0);
 assert(peakBefore>6);
 const e=make(raw);assert(e.height(20.25,20.25)>6);
 e.settleTerrain(24000);
 assert(peak(e)<1.25);assert(peak(e)>.5);assert.equal(balance(e),0);
 assert(e.height(21.25,20.25)>0,'terra se espalha lateralmente');
 const saved=e.snapshot();assert.equal(saved.fineSlopeVersion,1);
 assert.deepEqual(make(JSON.parse(JSON.stringify(saved))).snapshot(),saved);
});
test('carga inteira caindo de uma vez não cria espigão nem por um quadro',()=>{
 let e=make();assert.equal(e.cut(10,10,CAPACITY,true),CAPACITY);e=make(dropBatch(e));
 let high=0;for(let i=0;i<240;i++){e.tick(1/60,null);high=Math.max(high,peak(e));assert.equal(balance(e),0);}
 assert(high<1.25);assert.equal(e.loose.length,0);
 for(let x=17.25;x<=23.25;x+=.25)for(let z=17.25;z<=23.25;z+=.25){
  const h=e.height(x,z);
  for(const [u,v] of [[.25,0],[0,.25],[.25,.25]])assert(Math.abs(h-e.height(x+u,z+v))<=SOIL_REPOSE_SLOPE*Math.hypot(u,v)+2*SOIL_UNIT+.002,'inclinação excessiva');
 }
});
test('espaço estreito: excedente cai como terra solta recuperável, não vira outra torre',()=>{
 const old=oldSpike(),blocked=(_i,x,z)=>x!==20||z!==20;
 const e=make(old,blocked);e.settleTerrain(24000);
 for(let i=0;i<300;i++)e.tick(1/60,null);
 assert(peak(e)<1.2);assert(e.loose.length>0);assert(e.loose.length<=MAX_GRAINS);
 assert.equal(balance(e),0);const grains=e.loose.length;
 const g=e.loose.find(p=>p.rest);assert(g);
 assert(e.cut(g.x,g.z,1,true)>0);assert(e.loose.length<grains);assert.equal(balance(e),0);
});
test('várias cargas continuam criando um monte maior e mais largo, sem teto de altura fixo',()=>{
 let e=make();let first=0;
 for(let i=0;i<4;i++){
  assert.equal(e.cut(10,10,CAPACITY,true),CAPACITY);
  const raw=e.snapshot();e=make({...raw,excavator:[],loose:[...raw.loose,...raw.excavator.map(()=>[20.25,6,20.25,0,-1,0,0])]});
  for(let n=0;n<400;n++)e.tick(1/60,null);
  assert.equal(balance(e),0);if(i===0)first=peak(e);
 }
 assert(peak(e)>first+.3&&peak(e)<3);
 assert(e.height(22.0,20.25)>.05);
 assert(e.height(10,10)<-1.2,'a escavação se aprofunda ao alargar as paredes');
});
test('não relaxa barrancos naturais nem altera a camada grossa legada, e corta uma vala diagonal',()=>{
 const base=(x,z)=>x<8?2-x*.54:0,raw={version:2,vertices:[[20*(W+1)+20,13]],held:[],loose:[]};
 const e=make(raw,()=>false,base);
 const before=e.height(4,4);e.settleTerrain();assert.equal(e.height(4,4),before);
 for(let n=0;n<12;n++)e.cut(30+n*.16,30+n*.16,3,true);
 assert.equal(e.snapshot().vertices[0][1],13);
 for(let n=1;n<10;n++)assert(e.height(30+n*.16,30+n*.16)<-.02);
 assert.equal(e.height(26,26),0);assert.equal(balance(e),13/4);
});
