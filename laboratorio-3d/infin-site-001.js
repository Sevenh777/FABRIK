// A sede 5 continua ancorada à estrada. +Z local é o lado das esteiras.
import {point,local} from './vertice-site-001.js?v=001';
export const INFIN_ID=5,INFIN_NAME='INFIN ENERGY';
export const INFIN_PRODUCTS=Object.freeze(['wire','terminal','coil','compactBattery','wiringKit','circuitBoard','controlModule']);
const turns=[[1,0],[0,1],[-1,0],[0,-1]],lanes=[4,5,6];
export function infinPose({x,z,turn},idx){
 const [cos,sin]=turns[turn],pose={x,z,turn,cos,sin,yaw:turn*Math.PI/2};
 const ports=lanes.map((u,j)=>{
  const cell=point(pose,u,0);
  return {id:j+1,local:{x:u,z:0},cell,connect:point(pose,u,1),index:idx(cell.x,cell.z),dir:3-turn,height:.26};
 });
 const lot=new Set();
 for(let v=-12;v<=0;v++)for(let u=-7;u<=7;u++)lot.add(idx(x+u*cos+v*sin,z-u*sin+v*cos));
 return {...pose,lot,ports,inputs:new Map(ports.map(p=>[p.index,p])),door:point(pose,-2,-1)};
}
export function findInfin(world,plan,site,override){
 if(!site?.build)return null;
 const {idx,land,grid,waterAt,fleet,regions}=world,r=regions[INFIN_ID];
 const {mask,buildings,protectedAreas}=plan;
 function dry(x,z){
  const i=idx(x,z);
  return x>=r.x&&z>=r.z&&x<r.x+64&&z<r.z+64&&!waterAt(i)&&land[i]==null&&!buildings[i];
 }
 // Não repetir a busca no reload. Máquinas e veículos podem ocupar a aproximação.
 const saved=override??site.infin;
 if(saved){
  const {x,z,turn}=saved;
  if(![x,z,turn].every(Number.isInteger)||!turns[turn])throw Error('Posição inválida da INFIN ENERGY');
  const pose=infinPose(saved,idx);
  for(let v=-12;v<=0;v++)for(let u=-7;u<=7;u++){
   const p=point(pose,u,v),i=idx(p.x,p.z);
   if(!dry(p.x,p.z)||mask[i]||grid[i]||(override&&protectedAreas.some(a=>Math.abs(p.x-a.x)<=a.r&&Math.abs(p.z-a.z)<=a.r)))throw Error('Área inválida da INFIN ENERGY');
  }
  if(pose.ports.some(({connect:p})=>!dry(p.x,p.z)))throw Error('Entrada inválida da INFIN ENERGY');
  return pose;
 }
 const free=new Uint8Array(grid.length);
 for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
  const i=idx(x,z);
  if(dry(x,z)&&!grid[i]&&!protectedAreas.some(p=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r)&&
    !fleet?.vehicles?.some(p=>Math.abs(x-p.x)<1.25&&Math.abs(z-p.z)<1.25))free[i]=1;
 }
 let best=null,score=Infinity;
 // Prefere a fachada antiga (-Z), com uma célula livre para conexão.
 for(const turn of [2,0,1,3]){
  const [cos,sin]=turns[turn];
  for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
   const d=(x+3*sin-site.x)**2+(z+3*cos-site.z)**2+(turn===2?0:4);
   if(d>=score)continue;
   let ok=true;
   for(let v=1;v>=-12&&ok;v--)for(let u=-7;u<=7;u++){
    const i=idx(x+u*cos+v*sin,z-u*sin+v*cos);
    if(!free[i]||mask[i]){ok=false;break;}
   }
   if(ok&&lanes.every(u=>free[idx(x+u*cos+2*sin,z-u*sin+2*cos)])){best={x,z,turn};score=d;}
  }
 }
 return best?infinPose(best,idx):null;
}

export const floor=.055,stair={x:-2,w:1.6,back:-.6,front:.24,y:.295};
export const halls=[
 [-6.5,2.65,-3.3,-1.16,2.06],[3.38,6.62,-3.3,-.43,1.68],
 [-7.12,.6,-12.1,-8.72,5.35],[1.05,7.1,-12.1,-8.95,2.62]
];
export const banks=[-3.68,.06,3.8],frames=[-7.62,-4.4],legs=[-5.25,-1.82,1.94,5.37];
export const fences=[[-5.65,-3.92,7,-3.92],[7,-3.92,7,-8.55],[-5.65,-8.55,-5.65,-5.02]];
export const cabinets=[-2.13,1.65,5.23];
const solids=[...halls,
 [-6.53,-2.41,-8.72,-8.35],[-6.43,2.18,-1.16,-1.04],
 [1.08,7.02,-8.95,-8.77],[6.62,6.7,-2.55,-1.15],
 ...banks.map(x=>[x-1.04,x+1.04,-6.81,-5.21]),
 ...cabinets.map(x=>[x-.31,x+.31,-6.49,-5.53]),
 ...frames.flatMap(z=>legs.map(x=>[x-.18,x+.18,z-.18,z+.18])),
 ...fences.map(([x,z,u,v])=>[Math.min(x,u)-.024,Math.max(x,u)+.024,Math.min(z,v)-.024,Math.max(z,v)+.024]),
 [5.73,6.85,-6.6,-5.42],[-6.9,-5.98,-8.72,-7.87],
 ...lanes.map(x=>[x-.39,x+.39,-.43,.5]),
 ...[-1,1].map(s=>[stair.x+s*.8-.03,stair.x+s*.8+.03,-1.16,.24])
];
export function blocksInfin(pose,X,Z,r,vehicle=false){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>7.5+r||z>.5+r||z< -12.5-r)return false;
 if(vehicle&&Math.abs(x-stair.x)<.8+r&&z<.24+r&&z> -1.16-r)return true;
 return solids.some(([l,h,b,f])=>Math.max(0,l-x,x-h)**2+Math.max(0,b-z,z-f)**2<=r*r);
}
export function infinFloor(pose,X,Z){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>7.5||z>.5||z< -12.5)return null;
 if(Math.abs(x-stair.x)<=.8&&z>=-1.16&&z<=stair.front)
  return floor+(stair.y-floor)*Math.min(1,(stair.front-z)/(stair.front-stair.back));
 return floor;
}
