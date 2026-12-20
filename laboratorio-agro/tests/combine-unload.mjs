import assert from 'node:assert/strict';
import test from 'node:test';
import {chooseFarmDock,atFarmDock} from '../agriculture-drive-001.js';
import {createCombineDrive} from '../combine-drive-001.js';
import {distanceFromGrate,unloadAvailability,withinUnloadReach} from '../combine-unload-001.js';
import {createAgriculture} from '../agriculture-001.js';

const basic={id:1,x:100,z:100,width:8,depth:8,area:64,tank:12,stock:0};
test('reproduz o botão bloqueado com a plataforma na grade e o corpo do lado do campo',()=>{
 const dock=chooseFarmDock(basic,()=>true);
 const onShoulder={x:107,z:106.5,speed:0};
 assert(!atFarmDock(dock,onShoulder.x,onShoulder.z));
 assert(withinUnloadReach(dock,onShoulder.x,onShoulder.z));
 assert(unloadAvailability(basic,onShoulder,dock).ok);
 // The same spot with the body paused on the plot works even if a wide
 // machine cannot fit all the way onto the 2×2 grate.
 const restricted=(x,z)=>x<107.2;
 const d=createCombineDrive({...onShoulder,yaw:Math.PI*.5},restricted,()=>({}),dock);
 assert(d.docked);
 for(let i=0;i<30;i++)d.update(.04,1,0);
 assert(d.x<107.2);assert(unloadAvailability(basic,d,dock).ok);
 assert.equal(unloadAvailability(basic,{x:104,z:106.5},dock).reason,'far');
});
test('cada bloqueio tem um estado específico e o canto de fallback também aceita aproximação',()=>{
 const dock=chooseFarmDock(basic,()=>false);
 const p={x:106.2,z:107,speed:0};
 assert(!dock.external);
 assert.equal(distanceFromGrate(dock,dock.centerX,dock.centerZ),0);
 assert(unloadAvailability(basic,p,dock).ok);
 assert.equal(unloadAvailability({...basic,stock:128},p,dock).reason,'full');
 assert.equal(unloadAvailability({...basic,tank:0},p,dock).reason,'empty');
 assert.equal(unloadAvailability(basic,{...p,speed:-.5},dock).reason,'moving');
 assert.equal(unloadAvailability(basic,p,dock,.3).reason,'busy');
});
test('descarga parcial mantém grão excedente no tanque sem duplicação e o save conserva ambas as quantidades',()=>{
 const n=192,clock=170,w={W:n,H:n,idx:(x,z)=>x+n*z,grid:Array(n*n).fill(null),land:Array(n*n).fill(null),waterAt:()=>0,unlocked:()=>true,getClock:()=>clock};
 const p={...basic,axis:'z',state:'prepared',tank:12,stock:124,plantedAt:0,cover:'2'.repeat(64)};
 const a=createAgriculture(w);
 a.load({version:4,nextId:2,bagged:0,plots:[p]});
 assert.equal(a.unload(1).quantity,4);
 let current=a.get(1);assert.equal(current.tank,8);assert.equal(current.stock,128);
 assert(!a.unload(1).ok);assert.equal(a.get(1).stock+a.get(1).tank,p.stock+p.tank);
 const b=createAgriculture(w);b.load(JSON.parse(JSON.stringify(a.snapshot())));
 assert.equal(b.get(1).tank,8);assert.equal(b.get(1).stock,128);
});
