import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {holidayLayout,holidayDirection,createHoliday} from '../natal-001.js';
import {createHolidayVisual,addHolidayMecaDecoration} from '../natal-model-001.js';
test('descoberta sazonal: posições determinísticas livres, próximas e persistentes',()=>{
 const free=p=>p.x<178&&p.z>8&&!(Math.abs(p.x-104)<2&&Math.abs(p.z-101)<2);
 const p=holidayLayout(192,192,{x:99,z:106},free);
 assert(p?.length===4);assert(p.every(free));
 assert(Math.hypot(p[0].x-99,p[0].z-106)<12);
 assert.deepEqual(holidayLayout(192,192,{x:99,z:106},free),p);
 assert.deepEqual(holidayLayout(192,192,{x:99,z:106},()=>false,p),p);
 assert.equal(holidayDirection({x:0,z:0},{x:0,z:-20}).direction,'norte');
 assert.equal(holidayDirection({x:0,z:0},{x:20,z:0}).direction,'leste');
 assert.equal(holidayLayout(192,192,{x:99,z:106},()=>false),null);
});
test('três recados podem ser lidos em qualquer ordem, sem revelar antes da hora',()=>{
 const p=holidayLayout(192,192,{x:99,z:106},()=>true);let q=createHoliday(p);
 assert(!q.reveal());assert(!q.toggleBadge());assert(!q.inspect(3).ready);assert.equal(q.near(p[0].x,p[0].z),0);
 for(const i of [2,0,2,1])q.inspect(i);
 assert.equal(q.count,3);assert(q.inspect(3).ready);assert(q.reveal());assert(!q.reveal());assert(q.toggleBadge());
 q=createHoliday(p,JSON.parse(JSON.stringify(q.snapshot())));assert(q.opened);assert(q.badge);assert.equal(q.count,3);
 assert(!createHoliday(p,{mask:1,opened:true}).opened);
});
test('visual da descoberta permanece fechado antes da interação e funciona sem efeitos de jogo',()=>{
 const p=holidayLayout(192,192,{x:99,z:106},()=>true),q=createHoliday(p),scene=new T.Scene(),v=createHolidayVisual(scene,q,()=>.25);
 assert(v.closed.visible&&!v.celebration.visible);assert.equal(v.root.position.y,.25);
 for(const i of [0,1,2])q.inspect(i);v.update(.016,null);assert(!v.celebration.visible);
 q.reveal();v.update(.016,null);assert(v.celebration.visible&&!v.closed.visible);
 v.update(.055,{x:p[3].x,z:p[3].z});let calls=0;v.root.traverse(o=>{if(o.isMesh)calls++;});assert(calls<55);const badge=addHolidayMecaDecoration(scene);assert(!badge.visible);assert.equal(badge.children.length,3);
});
