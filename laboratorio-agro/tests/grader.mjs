import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGranularEarth,SOIL_UNIT} from '../granular-earth-001.js';
import {gradePass,graderGround,graderFits} from '../grader-001.js';
import {createMotorGrader} from '../grader-model-001.js';
import {findVehicleExit,vehicleCovers} from '../vehicle-exit-001.js';
const W=32,H=32,idx=(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1;
const w={W,H,idx,waterAt:i=>i===idx(4,4)};
const key=(x,z)=>z*(W+1)+x;
const make=(vertices,blocked)=>createGranularEarth(w,{version:2,vertices},blocked);
const total=s=>s.snapshot().vertices.reduce((a,p)=>a+p[1],0);
function bump(x,z,fill){
 return [[key(x,z),fill],[key(x+1,z),fill],[key(x,z+1),fill],[key(x+1,z+1),fill]];
}
test('lâmina reta corta lombada, aterra depressão e não altera o volume',()=>{
 const s=make([...bump(10,12,45),...bump(13,12,-24)]);
 const a=s.height(10,12),b=s.height(13,12),before=total(s);
 let moved=0;
 for(let i=0;i<12;i++)moved+=gradePass(s,{x:11.55,z:11.35,yaw:0},1);
 assert(moved>0);assert(s.height(10,12)<a);assert(s.height(13,12)>b);
 assert.equal(total(s),before);
 assert.deepEqual(createGranularEarth(w,JSON.parse(JSON.stringify(s.snapshot()))).snapshot(),s.snapshot());
});
test('lâmina inclinada empurra excedente pro lado, mas não corta solo protegido ou desperdiça terra',()=>{
 for(const side of [-1,1]){
  const pose={x:14,z:10,yaw:0},a=side<0?0:2,src=bump(14,11,36);
  const s=make(src);
  assert(gradePass(s,pose,a)>0);
  const displaced=Math.max(...[9,10,11].map(z=>s.height(14+2*side,z)));
  assert(displaced>0);assert.equal(total(s),144);
  const protectedSoil=make(src,()=>true);assert.equal(gradePass(protectedSoil,pose,a),0);
  assert.deepEqual(protectedSoil.snapshot().vertices,src);
 }
});
test('medidas da máquina impedem bater com a frente longa e deixam uma saída lateral livre',()=>{
 const p={x:10,z:10,yaw:0};
 assert.equal(graderFits(p,(x,z)=>z<12.7),false);
 const exit=findVehicleExit('grader',p,()=>true);
 assert(exit&&!vehicleCovers('grader',p,exit.x,exit.z));
 assert(Math.abs(graderGround(p,(x,z)=>z*.07).pitch)>.05);
});
test('o modelo possui seis rodas, gira as dianteiras, acompanha a altura e abaixa a lâmina',()=>{
 const model=createMotorGrader(new T.Scene());
 const p={x:3,z:4,yaw:0,ground:2,steer:.36};
 const pivots=model.root.children.filter(o=>o.position.y===.48);
 assert.equal(pivots.length,6);
 const slide=model.root.children.find(o=>o.position.z===.64);
 model.render(p);
 assert.equal(pivots.filter(o=>Math.abs(o.rotation.y-.36)<.001).length,2);
 assert.equal(model.root.position.y,2);
 const raised=slide.position.y;
 model.render({...p,down:true,angle:2},.8,.6);
 assert(slide.position.y<raised);
 assert(slide.children[0].rotation.y>.4);
 assert(pivots.every(o=>o.children[0].rotation.x>1));
 let calls=0,triangles=0;
 model.root.traverse(o=>{if(o.isMesh){calls++;triangles+=(o.count??1)*(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert(calls<64&&triangles<12000,{calls,triangles});
});
