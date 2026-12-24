import test from 'node:test';
import assert from 'node:assert/strict';
import {createGranularEarth} from '../granular-earth-001.js';
const W=64,H=64,w={W,H,idx:(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1,waterAt:()=>false};
const make=(raw,onCoverClear=()=>{})=>createGranularEarth(w,raw,()=>false,()=>true,{sandbox:true,editableBed:true,fineTerrain:true,onCoverClear});
test('only a successful dig removes cover permanently, including after fill or reload',()=>{
 const changes=[],e=make(null,(x,z)=>changes.push([x,z]));
 assert(!e.vegetationCleared(20,20));assert(e.pressure({x:20,z:20},{x:21,z:20},8));assert(!e.vegetationCleared(20,20));
 assert.equal(e.cut(20,20,3,true),3);assert(e.vegetationCleared(20,20));assert(changes.some(([x,z])=>x===20&&z===20));
 const raw=e.snapshot();raw.fineVertices=[];raw.finePending=[];const r=make(raw);
 assert.equal(r.height(20,20),0);assert(r.vegetationCleared(20,20));assert(!r.vegetationCleared(30,30));
 assert.deepEqual(r.snapshot().excavatedCells,raw.excavatedCells);
});
test('legacy deep cuts hide floating cover; pressure ruts are not deliberate clearing',()=>{
 const e=make();e.cut(30,30,30,true);const old=e.snapshot();delete old.excavatedCells;
 assert(make(old).vegetationCleared(30,30));assert(!make(old).vegetationCleared(10,10));
});
