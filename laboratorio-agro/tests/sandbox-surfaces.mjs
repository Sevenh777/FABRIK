import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxSurfaces} from '../sandbox-surfaces-001.js';
import {createCourseGround,savedCourse} from '../sandbox-course-001.js';
import {createGranularEarth} from '../granular-earth-001.js';
import {createAgriculture} from '../agriculture-001.js';
const W=64,H=64,N=W*H;
const idx=(x,z)=>x<0||z<0||x>=W||z>=H?-1:z*W+x;
const make=()=>({W,H,idx,coords:i=>({x:i%W,z:Math.floor(i/W)}),waterAt:()=>0,unlocked:()=>true,grid:Array(N).fill(null),land:Array(N).fill(null),publicRoads:{mask:new Uint8Array(N),buildings:new Uint8Array(N),clear:new Uint8Array(N)},protectedCells:new Set()});
test('Sandbox cut edits original roads and deposits while legacy modes protect them',()=>{
 const w=make(),i=idx(10,10);w.publicRoads.mask[i]=1;w.land[i]=0;w.protectedCells.add(i);
 const road=createSandboxSurfaces(w);
 const old=createGranularEarth(w,null);
 assert.equal(old.cut(10,10,12,true),0);
 const e=createGranularEarth(w,null,()=>false,()=>true,{sandbox:true,editableBed:true,onChange:(x,z)=>road.erase(idx(x,z))});
 assert.equal(e.cut(10,10,12,true),12);
 assert(e.height(10,10)<-.08);assert.equal(w.publicRoads.mask[i],0);
 const w2=make();w2.publicRoads.mask[i]=1;const next=createSandboxSurfaces(w2,road.snapshot());next.restore();
 assert.equal(w2.publicRoads.mask[i],0);assert.deepEqual(road.snapshot(),next.snapshot());
});
test('Sandbox physical obstruction still blocks earthwork; a cultivated cell can lose its crop',()=>{
 const w=make(),f=createAgriculture(w,{freeform:true});const p=f.add({x:15,z:15,width:2,depth:2}).plot;
 for(let z=15;z<17;z++)for(let x=15;x<17;x++)f.work(p.id,'plow',x,z,0,1,{hand:true});
 for(let z=15;z<17;z++)for(let x=15;x<17;x++)f.work(p.id,'seed',x,z,0,1,{hand:true});
 const e=createGranularEarth(w,null,(i)=>i===idx(17,17),()=>true,{sandbox:true,editableBed:true,onChange:(x,z)=>f.disturb(x,z)});
 assert.equal(e.cut(17,17,2,true),0);assert.equal(e.cut(15,15,2,true),2);
 assert.equal(f.get(p.id).cover,'0222');assert.equal(f.get(p.id).area,4);
 const f2=createAgriculture(w,{freeform:true});f2.load(f.snapshot());assert.equal(f2.get(p.id).cover,'0222');
});
test('dirt ramps and suspension rocks use shared editable terrain vertices and a stable course',()=>{
 const w=make(),course=savedCourse(w,{x:10,z:10,dx:0,dz:1,scale:1,mirror:1,path:[]});
 assert(course);const base=createCourseGround(w,course,[{x:8,z:8,r:1.5,h:.3}]);
 let peak={x:0,z:0,h:0};for(let z=10;z<55;z++)for(let x=5;x<44;x++)if(base(x,z)>peak.h)peak={x,z,h:base(x,z)};
 assert(peak.h>.4);
 const e=createGranularEarth(w,null,()=>false,()=>true,{baseHeight:base,sandbox:true,editableBed:true});
 assert.equal(e.cut(peak.x,peak.z,36,true),36);assert(e.height(peak.x,peak.z)<peak.h-.20);
 const reopened=createGranularEarth(w,e.snapshot(),()=>false,()=>true,{baseHeight:createCourseGround(w,course,[{x:8,z:8,r:1.5,h:.3}]),sandbox:true,editableBed:true});
 assert.equal(reopened.height(peak.x,peak.z),e.height(peak.x,peak.z));
});
