import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGranularEarth,CAPACITY} from '../granular-earth-001.js';
import {DIG,excavatorTip,moveArm,excavatorFits,createExcavatorDrive} from '../excavator-001.js';
import {createBatExcavator} from '../excavator-model-001.js';
import {findVehicleExit} from '../vehicle-exit-001.js';
const W=36,H=36,idx=(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1;
const world={W,H,idx,waterAt:i=>i===idx(22,22)};
const total=s=>s.snapshot().vertices.reduce((v,p)=>v+p[1],0)/4+s.held.length+s.excavator.length+s.loose.length;
test('dois circuitos de solo: concha BAT escava, preserva a carga no save e despeja por gravidade sem mexer na pá do trator',()=>{
 const e=createGranularEarth(world,null,(i)=>i===idx(23,23));
 assert.equal(e.cut(4,4,5),0);
 e.setStand({x:8,z:8,yaw:0});assert(e.hitch({x:8,z:8,yaw:0}).ok);
 assert.equal(e.cut(4,4,16),16);
 assert.equal(e.cut(22,22,10,true),0);
 assert.equal(e.cut(23,24,10,true),0);
 assert.equal(e.cut(16,17,90,true),CAPACITY);
 assert.equal(e.cut(16,16,1,true),0);
 const snap=JSON.parse(JSON.stringify(e.snapshot()));
 assert.deepEqual(createGranularEarth(world,snap).snapshot(),snap);
 const model=createBatExcavator(new T.Scene());
 const pose={x:17,z:7,yaw:0};
 model.render(pose,{...DIG,boom:-1.02,stick:1.73,tilt:-.56});
 for(let i=0;i<65;i++)e.tick(1/60,null,undefined,model.bucketFrame);
 assert.equal(e.excavator.length,CAPACITY);
 model.render(pose,{...DIG,swing:1.5,boom:-1.02,stick:1.7,tilt:.85});
 for(let i=0;i<240;i++)e.tick(1/60,null,undefined,model.bucketFrame);
 assert.equal(e.excavator.length,0);assert.equal(e.held.length,16);
 assert(e.snapshot().vertices.some(([,h])=>h>0));assert.equal(total(e),0);
});
test('dentes renderizados e ponto de corte coincidem em qualquer orientação testada inclusive em declive',()=>{
 const m=createBatExcavator(new T.Scene());
 for(let i=0;i<40;i++){
  const p={x:4,z:6,yaw:i*.19,ground:.6,pitch:.13*Math.sin(i),roll:.14*Math.cos(i)};
  const a={...DIG,swing:i*.071,boom:-.31-i*.009,stick:1.38+Math.sin(i)*.61,tilt:.61*Math.cos(i)};
  m.render(p,a,{left:i*.4,right:i*.3});
  const end=excavatorTip(p,a,p.ground);
  assert(m.bucketLip(new T.Vector3()).distanceTo(new T.Vector3(end.x,end.y,end.z))<1e-8);
 }
 let calls=0,triangles=0;m.root.traverse(o=>{if(o.isMesh){calls++;triangles+=(o.count??1)*(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert(calls<=42&&triangles<=9500);
});
test('comandos simultâneos e giro diferencial no lugar, respeitando obstáculos e saída lateral',()=>{
 const a=moveArm(DIG,.5,{swing:1,stick:1,boom:1,bucket:-1});
 assert(a.swing<0&&a.stick<DIG.stick&&a.boom<DIG.boom&&a.tilt<DIG.tilt);
 const p={x:10,z:10,yaw:0};
 const d=createExcavatorDrive(p,q=>excavatorFits(q,(_x,z)=>z<12.1));
 for(let i=0;i<40;i++)d.update(.02,0,1);
 assert.equal(d.pose.x,10);assert.equal(d.pose.z,10);assert(d.pose.yaw>.5);
 assert(d.travel.left>0&&d.travel.right<0);
 assert(findVehicleExit('excavator',d.pose,()=>true));
});
test('a boca e os dentes da concha da BAT apontam para a máquina, fecham puxando para dentro e despejam pelo lado certo',()=>{
 const m=createBatExcavator(new T.Scene()),p={x:10,z:10,yaw:.38};
 const arm={...DIG,swing:-1.1},frame=new T.Vector3(),lip=new T.Vector3(),axis=new T.Vector3();
 const heading=p.yaw+arm.swing;
 m.render(p,arm);m.bucketFrame.localToWorld(frame.set(0,0,0));m.bucketLip(lip);
 const bearing=new T.Vector3(Math.sin(heading),0,Math.cos(heading));
 assert(lip.clone().sub(frame).dot(bearing)<-.42,'dentes devem encarar a escavadeira');
 const before=lip.clone();
 m.render(p,{...arm,tilt:-.58});m.bucketLip(lip);
 assert(lip.clone().sub(before).dot(bearing)<-.1,'ao fechar, puxa os dentes para dentro');
 assert(lip.y>before.y,'ao fechar, a concha guarda a carga');
 m.render(p,{...arm,tilt:.8});
 m.bucketFrame.getWorldDirection(axis);
 assert(axis.dot(bearing)<-.62&&axis.y<-.69,'abrir inclina a boca para despejar por gravidade');
});
