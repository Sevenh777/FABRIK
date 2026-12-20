import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createAgroWorld} from '../agro-world.js';
import {createTractorDrive} from '../tractor-drive-001.js';
import {canHaulAt,createHaul} from '../truck-haul-001.js';
import {canTractorOccupy,canCombineCross,canPlaneCrossGround} from '../tractor-collision-001.js';
import {createCompactHaul,parkedTrailerBehind} from '../compact-tractor-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
test('caminhão atravessa o corredor visível junto à reserva do Éter com a carga intacta',()=>{
 const w=createAgroWorld(map),yaw=Math.PI,start={x:84,z:98,yaw},initial={version:1,pose:start,cargo:8,delivered:0};
 const h=createHaul(w,{mill:()=>null,shop:()=>null},initial);
 assert(w.protectedCells.has(w.idx(84,90)));
 assert(w.publicRoads.mask[w.idx(84,90)]);
 const d=createTractorDrive(h.pose,(x,z,a)=>canHaulAt(w,x,z,a),{forward:6.25,afterMove:h.updatePose});
 for(let j=0;j<110;j++)d.update(.05,1,0);
 assert(d.pose.z<83,JSON.stringify(d.pose));
 assert.equal(h.snapshot().cargo,8);
 assert(w.protectedCells.has(w.idx(84,90)),'reserva mantida para demarcação');
});
test('movimento ignora máscaras de construção, mas respeita água, limites e moenda',()=>{
 const w=createAgroWorld(map),i=w.idx(84,90);
 w.grid[i]={type:'part'};
 w.land[i]=0;
 w.publicRoads.buildings[i]=1;
 assert(w.protectedCells.has(i));
 const checks=[canHaulAt,canTractorOccupy,canCombineCross,canPlaneCrossGround];
 for(const check of checks)assert(check(w,84,90,0),check.name);
 w.agroSolids.add(i);
 for(const check of checks)assert(!check(w,84,90,0),check.name);
 w.agroSolids.delete(i);w.water[i]=1;w.publicRoads.mask[i]=0;
 for(const check of checks){assert(!check(w,84,90,0),check.name);assert(!check(w,-1,90,0),check.name);}
 w.publicRoads.mask[i]=1;
 for(const check of checks)assert(check(w,84,90,0),check.name);
 assert(!canCombineCross(w,84,90,0,(x,z)=>x===84&&z===90));
});
test('trator pequeno distingue engate dobrado e obstáculo real da antiga reserva',()=>{
 const w=createAgroWorld(map),pose={x:84,z:90,yaw:0};
 const rig=createCompactHaul(w,{version:1,pose,trailer:parkedTrailerBehind(pose),attached:true,cargo:7});
 assert.equal(rig.driveBlock(84,90,0),null);
 assert.equal(rig.driveBlock(84,90,Math.PI),'hitch');
 assert.equal(rig.driveBlock(84,-.1,0),'boundary');
 w.agroSolids.add(w.idx(84,90));assert.equal(rig.driveBlock(84,90,0),'solid');
 w.agroSolids.delete(w.idx(84,90));assert(rig.canDrive(84,90.1,0));
 assert(rig.attached);assert.equal(rig.cargo,7);
});
