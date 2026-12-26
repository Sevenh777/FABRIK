import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxRoads} from '../sandbox-roads-001.js';
import {gradePass} from '../grader-001.js';
const world={W:192,H:192,idx:(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&x<192&&z>=0&&z<192?z*192+x:-1,coords:i=>({x:i%192,z:Math.floor(i/192)})};
test('a lâmina em movimento compacta uma faixa inclusive em terreno já plano; parada não altera',()=>{
 const road=createSandboxRoads(world),earth={height:()=>0,grade:()=>0},p={x:20,z:20,yaw:0};
 let blade;
 assert.equal(gradePass(earth,p,1,c=>blade=c),0);
 assert(blade.length>=3);
 assert.equal(road.work(blade,()=>true,0),0);
 for(let i=0;i<9;i++)road.work(blade,()=>true,.27);
 assert.equal(road.strength(20,21),1);
 assert(road.paint(19.5,20.5)>0);
 assert.equal(road.strength(30,30),0);
 assert.equal(road.dirtyRects().length,1);
 assert.equal(road.dirtyRects().length,0);
});
test('áreas protegidas não viram estrada; estrada é persistente e pode ser recuperada para lavoura',()=>{
 const road=createSandboxRoads(world);
 for(let i=0;i<4;i++)road.work([{x:30,z:30},{x:31,z:30},{x:31,z:31}],(x,z)=>x!==30,.27);
 assert.equal(road.strength(30,30),0);
 assert.equal(road.strength(31,30),.5);
 const restored=createSandboxRoads(world,road.snapshot());
 assert.deepEqual(restored.snapshot(),road.snapshot());
 restored.clearRect({x:31,z:30,width:1,depth:1});
 assert.equal(restored.strength(31,30),0);assert.equal(restored.strength(31,31),.5);
 assert(restored.dirtyRects().length>0);
});
