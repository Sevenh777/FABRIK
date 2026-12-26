import test from 'node:test';
import assert from 'node:assert/strict';
import {vehicleAxes,driverRightAngle,driverLookShift} from '../vehicle-controls-001.js';
import {createTractorDrive,angleDelta} from '../tractor-drive-001.js';
import {createCombineDrive,createFieldTractorDrive} from '../combine-drive-001.js';
import {createAgriculture} from '../agriculture-001.js';
const input=(...dirs)=>vehicleAxes(new Set(dirs));

test('direita/esquerda são do motorista mesmo com rumos diferentes',()=>{
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,.73]){
  for(const [dir,sign] of [['right',1],['left',-1]]){
   const axes=input('up',dir);
   const movedRight=p=>-Math.cos(yaw)*p.x+Math.sin(yaw)*p.z;
   const headingRight=p=>driverRightAngle(yaw,p.yaw);
   const pose={x:0,z:0,yaw},t=createTractorDrive(pose,()=>true),c=createCombineDrive(pose,()=>true,()=>({}),null),f=createFieldTractorDrive(pose,()=>true,()=>({}));
   for(let i=0;i<30;i++)for(const d of [t,c,f])d.update(.04,axes.throttle,axes.turn);
   for(const d of [t.pose,c,f]){assert(headingRight(d)*sign>0);assert(movedRight(d)*sign>0);}
  }
 }
 assert.deepEqual(input('up','down','right','left'),{throttle:0,turn:0});
 assert.equal(input('down','right').throttle,-1);assert.equal(driverLookShift(.2),-.2);
 assert(Math.abs(angleDelta(0,-.2)+.2)<1e-10);
});
test('trator com a nova direção ainda ara e semeia pelas faixas cobertas',()=>{
 const n=24,a=createAgriculture({W:n,H:n,idx:(x,z)=>x+z*n,grid:Array(n*n).fill(null),land:Array(n*n).fill(null),waterAt:()=>0,unlocked:()=>true});
 const p=a.add({x:6,z:6,width:8,depth:8}).plot;
 function sweep(tool){
  for(let x=p.x;x<p.x+p.width;x+=2){
   const d=createFieldTractorDrive({x:x+.5,z:p.z-.6,yaw:0},()=>true,(...args)=>a.work(p.id,tool,...args));
   for(let i=0;i<8;i++)d.update(.04,1,0);
   if(tool==='plow')assert(a.coverage(a.get(p.id)).tilled<=((x-p.x)/2)*16);
   d.toggle();for(let i=0;i<130;i++)d.update(.04,1,0);
  }
 }
 sweep('plow');assert.equal(a.coverage(a.get(p.id)).tilled,64);
 sweep('seed');assert.equal(a.coverage(a.get(p.id)).seeded,64);
});
