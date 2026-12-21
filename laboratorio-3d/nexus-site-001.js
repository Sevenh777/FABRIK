// A sede da estrada continua sendo o registro comercial. Só a implantação gira.
import {STATION_RESERVE} from './launch-station-layout-001.js?v=002';
import {point,local} from './vertice-site-001.js?v=001';
export const NEXUS_ID=7,NEXUS_NAME='PETROQUÍMICA NEXUS';
export const NEXUS_PRODUCTS=Object.freeze(['plastic','rubber']);
const rotations=[[1,0],[0,1],[-1,0],[0,-1]],lanes=[-5,-3,-1];
export const floor=.055,doorX=3;
export function nexusPose({x,z,turn},idx){
 if(![x,z,turn].every(Number.isInteger)||!rotations[turn])throw Error('Posição inválida da NEXUS');
 const [cos,sin]=rotations[turn],pose={x,z,turn,cos,sin,yaw:turn*Math.PI/2};
 const ports=lanes.map((u,j)=>{
  const cell=point(pose,u,0);
  return {id:j+1,local:{x:u,z:0},cell,connect:point(pose,u,1),index:idx(cell.x,cell.z),dir:3-turn,height:.26};
 });
 const lot=new Set();
 for(let v=-8;v<=0;v++)for(let u=-6;u<=6;u++)lot.add(idx(x+u*cos+v*sin,z-u*sin+v*cos));
 return {...pose,lot,ports,inputs:new Map(ports.map(p=>[p.index,p])),door:point(pose,doorX,0)};
}

export function findNexus(world,plan,site,override){
 if(!site?.build)return null;
 const {idx,land,grid,waterAt,regions,fleet}=world,r=regions[NEXUS_ID];
 const {mask,buildings,protectedAreas}=plan;
 const inside=(x,z)=>x>=r.x&&z>=r.z&&x<r.x+64&&z<r.z+64;
 const dry=i=>!waterAt(i)&&land[i]==null&&!buildings[i];
 // Não reprocurar terreno ao carregar uma partida com docas já conectadas.
 if(site.nexus&&!override){
  const pose=nexusPose(site.nexus,idx);
  for(const i of pose.lot){
   if(!inside(i%world.W,Math.floor(i/world.W))||!dry(i)||grid[i]||mask[i])throw Error('Lote inválido da NEXUS');
  }
  for(const {connect:p} of pose.ports)if(!inside(p.x,p.z)||!dry(idx(p.x,p.z)))throw Error('Doca inválida da NEXUS');
  return pose;
 }
 // A margem viária da estação (26) é maior que sua reserva de construção.
 // Deixar uma célula adicional junto à laje, inclusive na frente das esteiras.
 const exclusions=protectedAreas.map(a=>a.kind==='launch-station'?{...a,r:STATION_RESERVE+1}:a);
 const free=new Uint8Array(grid.length);
 for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
  const i=idx(x,z);
  if(dry(i)&&!grid[i]&&!exclusions.some(a=>Math.abs(x-a.x)<=a.r&&Math.abs(z-a.z)<=a.r)
   &&!fleet?.vehicles?.some(a=>Math.abs(x-a.x)<1.25&&Math.abs(z-a.z)<1.25))free[i]=1;
 }
 function fits({x,z,cos,sin}){
  for(let v=1;v>=-8;v--)for(let u=-6;u<=6;u++){
   const i=idx(x+u*cos+v*sin,z-u*sin+v*cos);
   if(!free[i]||mask[i])return false;
  }
  return lanes.every(u=>free[idx(x+u*cos+2*sin,z-u*sin+2*cos)]);
 }
 if(override){
  const pose=nexusPose(override,idx);
  if(!fits(pose))throw Error('Realocação inválida da NEXUS');
  return pose;
 }
 let best=null,score=Infinity;
 for(const turn of [2,0,1,3]){
  const [cos,sin]=rotations[turn];
  for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
   const d=(x+3*sin-site.x)**2+(z+3*cos-site.z)**2+(turn===2?0:4);
   if(d<score&&fits({x,z,cos,sin})){score=d;best={x,z,turn};}
  }
 }
 return best?nexusPose(best,idx):null;
}

// Os corredores lateral e traseiro ficam dentro do terreno reservado.
export const halls=[[-5.94,-.06,-3.14,-.65],[.08,5.72,-3.9,-1.06],
 [4.76,5.84,-1.06,-.56],[2.28,3.88,-7.38,-4.65],[4.48,5.6,-7.2,-6.08]];
export const vessels=[[-4.55,-5.31,1.32,3.73],[-1.92,-5.07,1.12,3.28],
 [.15,-5.39,.79,6.18],[1.58,-5.45,.56,5.36],[.1,-7.02,.45,4.6]];
const solids=[...halls,...lanes.map(x=>[x-.43,x+.43,-.65,.5]),
 ...lanes.flatMap(x=>[-1,1].map(s=>[x+s*.73-.14,x+s*.73+.14,-.65,-.42])),
 [2.38,3.74,-7.58,-7.38],[.75,1.45,-1.06,-.85],[2.18,3.82,-1.06,-.865],
 ...[-1,1].map(s=>[doorX+s*.97-.06,doorX+s*.97+.06,-.66,-.54]),
 [4.36,4.59,-6.12,-5.34],...vessels.map(([x,z,r])=>[x-.17,x+.17,z+r-.04,z+r+.11])];
export function blocksNexus(pose,X,Z,r){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>6.5+r||z>.5+r||z< -8.5-r)return false;
 return solids.some(([l,h,b,f])=>Math.max(0,l-x,x-h)**2+Math.max(0,b-z,z-f)**2<=r*r)
  ||vessels.some(([u,v,a])=>(x-u)**2+(z-v)**2<=(a+r)**2);
}
export function nexusFloor(pose,X,Z){
 const {x,z}=local(pose,X,Z);
 return Math.abs(x)<=6.5&&z<=.5&&z>=-8.5?floor:null;
}
