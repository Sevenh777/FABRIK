import {createVillageRoads} from '../laboratorio-3d/village-roads-001.js?v=007';

// This runtime reads a geographic export, never the FABRIK industrial core.
export const AGRO_SAVE_KEY='fabrik.agro.lab.save.v1';
export function createAgroWorld(map,initialClock=0){
 if(map?.version!==1||map.width!==192||map.height!==192||map.regions.length!==9)throw Error('Mapa do Agro incompatível.');
 if(!Number.isSafeInteger(initialClock)||initialClock<0)throw Error('Relógio agrícola inválido.');
 const W=map.width,H=map.height,grid=Array(W*H).fill(null),land=Array(W*H).fill(null),water=new Uint8Array(W*H);
 const idx=(x,z)=>!Number.isInteger(x)||!Number.isInteger(z)||x<0||z<0||x>=W||z>=H?-1:x+z*W;
 const coords=i=>({x:i%W,z:Math.floor(i/W)});
 for(const [i,count,v] of map.water)water.fill(v,i,i+count);
 const deposits=map.deposits.map((d,id)=>{for(const i of d.cells)land[i]=id;return {...d,cells:d.cells.slice()};});
 const regions=map.regions.map(r=>({...r,owned:true}));
 const protectedCells=new Set();
 for(const q of map.protected)for(let z=Math.ceil(q.z-q.r);z<=Math.floor(q.z+q.r);z++)
  for(let x=Math.ceil(q.x-q.r);x<=Math.floor(q.x+q.r);x++)if(idx(x,z)>=0)protectedCells.add(idx(x,z));
 let clock=initialClock;
 const agroSolids=new Set();
 const world={W,H,grid,land,water,deposits,regions,regionSize:64,idx,coords,waterAt:i=>water[i]||0,unlocked:i=>i>=0&&i<W*H,
  regionAt:i=>i<0||i>=W*H?null:regions[Math.floor(i/W/64)*3+Math.floor(i%W/64)],
  protectedCells,agroSolids,agroBlockAt:i=>agroSolids.has(i),getClock:()=>clock,advance:()=>{clock++;}};
 // Keep the public road alignment but do not instantiate industrial companies,
 // their footprints, delivery docks, aprons or reservation masks in Agro.
 // The two sandbox test counters retain geographically stable road anchors.
 world.agroTradeSites=(map.roads?.sites??[]).filter(p=>p.id===2||p.id===3).map(({id,x,z})=>({id,x,z}));
 world.publicRoads=createVillageRoads(world,{...map.roads,sites:[]},map.protected);
 return world;
}
