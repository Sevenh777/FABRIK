import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAgroCombine} from '../combine-model-001.js';
import {createCombineDrive} from '../combine-drive-001.js';
import {createAgriculture,harvestTankCapacity} from '../agriculture-001.js';
import {chooseFarmDock} from '../agriculture-drive-001.js';

function field(){
 const n=40,grid=Array(n*n).fill(null),land=grid.slice(),clock=150;
 const w={W:n,H:n,idx:(x,z)=>x+z*n,grid,land,unlocked:()=>true,waterAt:()=>0,getClock:()=>clock};
 const a=createAgriculture(w);
 a.load({version:4,nextId:2,bagged:0,plots:[{id:1,x:10,z:10,width:8,depth:8,area:64,state:'prepared',axis:'z',stock:0,tank:0,cover:'2'.repeat(64),plantedAt:0}]});
 return a;
}
test('plataforma corta apenas na passada à frente, coleta uma vez e preserva o restante com o tanque cheio',()=>{
 const a=field(),p=a.get(1),dock=chooseFarmDock(p,r=>a.check(r).ok);
 const work=(...args)=>a.work(1,'harvest',...args);
 const drive=createCombineDrive({x:10.55,z:8.35,yaw:0},()=>true,work,dock);
 const push=(d,gas,time)=>{for(let i=0;i<time;i++)d.update(.04,gas,0);};
 push(drive,1,12);assert.equal(a.get(1).tank,0);
 push(drive,0,18);drive.toggle();push(drive,-1,35);assert.equal(a.get(1).tank,0);
 push(drive,1,105);assert(a.get(1).tank>=12);assert(a.get(1).tank<=24);
 const cap=harvestTankCapacity(p);
 const second=createCombineDrive({x:13.53,z:8.31,yaw:0},()=>true,work,dock);second.toggle();push(second,1,110);
 assert.equal(a.get(1).tank,cap);assert.equal(a.coverage(a.get(1)).seeded,64-cap);
 assert.equal(a.get(1).stock,0);
 const saved=JSON.stringify(a.snapshot());push(second,1,60);assert.equal(JSON.stringify(a.snapshot()),saved);
 assert.equal(a.unload(1).quantity,cap);assert.equal(a.get(1).stock,cap);
});
test('direção, colisão e presença na grade não confundem giro com deslocamento',()=>{
 const d=createCombineDrive({x:8,z:8,yaw:0},(x,z)=>x<13&&z<13,()=>({changed:0}),{centerX:8,centerZ:8,width:2,depth:2,external:true});
 assert(d.docked);for(let i=0;i<30;i++)d.update(.04,0,1);
 assert.equal(d.x,8);assert.equal(d.z,8);assert(d.steer>.5);
 for(let i=0;i<160;i++)d.update(.04,1,0);assert(!d.docked);assert(d.z<13);
});
test('modelo: rodas giram, só traseiras esterçam, molinete e descarga animam; custo de malha limitado',()=>{
 const scene=new T.Scene(),v=createAgroCombine(scene,{centerX:1,centerZ:2,width:2,depth:2});
 const nodes=name=>{const a=[];v.root.traverse(o=>{if(o.name===name)a.push(o)});return a;};
 v.render({x:1,z:2,steer:.45,travel:.29,down:true,working:true,dt:.1,load:.6,unloading:true});
 assert.equal(nodes('combine_wheel_roll').length,4);
 assert(nodes('combine_wheel_roll').every(o=>o.rotation.x>0));
 assert(nodes('combine_rear_steering').every(o=>o.rotation.y<0));
 assert(nodes('combine_front_axle').every(o=>o.rotation.y===0));
 const r=nodes('combine_reel')[0];assert(r.rotation.x>0);
 const at=r.rotation.x;v.render({x:1,z:2,working:false,dt:.1});assert.equal(r.rotation.x,at);
 assert(v.eye(new T.Vector3()).y>1.8);assert(v.stats.batches<=16);assert(v.stats.triangles<8000);console.log('Colheitadeira + grade:',v.stats);
 v.dispose();assert.equal(scene.children.length,0);
});
