// A sede conserva o ponto da estrada. +Z local aponta para fora do pátio.
import {point,local} from './vertice-site-001.js?v=001';
export const AURORA_ID=6,AURORA_NAME='POSTO AURORA',floor=.014;
export const pumps=[
 {x:-2.77,z:-2.35,fuel:'gasoline',lane:-1.76},
 {x:.27,z:-2.35,fuel:'gasoline',lane:1.28},
 {x:3.95,z:-4.46,fuel:'diesel',lane:2.88}
];
export const shop=[-1.04,-5.54,4.35,1.74],tank=[-3.85,-5.52,1.11,1.83],sign=[-4,-.05,.76,.43];
const solids=[shop,tank,sign,[.66,-4.46,.58,.43],[-2.64,-4.48,.86,.38],
 ...pumps.map(p=>[p.x,p.z,.57,1.63])];
const turns=[[1,0],[0,1],[-1,0],[0,-1]];
export function auroraPose({x,z,turn,gate=0,gap=0},idx){
 if(![x,z,turn,gate,gap].every(Number.isInteger)||!turns[turn]||Math.abs(gate)>3||gap<0||gap>12)
  throw Error('Posição inválida do Posto Aurora');
 const [cos,sin]=turns[turn],pose={x,z,turn,cos,sin,yaw:turn*Math.PI/2,gate,gap};
 const lot=new Set();
 for(let v=-6;v<=gap;v++)for(let u=v>0?gate-1:-4;u<=(v>0?gate+1:4);u++)
  lot.add(idx(x+u*cos+v*sin,z-u*sin+v*cos));
 return {...pose,lot,door:point(pose,-1,-4),inlet:point(pose,-5,-5),
  stops:pumps.map(p=>({...point(pose,p.lane,p.z),fuel:p.fuel}))};
}
export function blocksAurora(pose,X,Z,r){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>4.5+r||z>.5+r||z< -6.5-r)return false;
 return solids.some(([u,v,w,h])=>Math.max(0,Math.abs(x-u)-w/2)**2+Math.max(0,Math.abs(z-v)-h/2)**2<=r*r);
}
export function auroraFloor(pose,X,Z){
 const {x,z}=local(pose,X,Z);
 return Math.abs(x)<=4.5&&z>=-6.5&&z<=.5||Math.abs(x-pose.gate)<=1.5&&z>.5&&z<=pose.gap+.5?floor:null;
}
export function findAurora(world,plan,site,override){
 if(!site?.build)return null;
 const {idx,grid,land,waterAt,regions,fleet}=world,{mask,protectedAreas}=plan,r=regions[AURORA_ID];
 const dry=(x,z,i)=>x>=r.x&&x<r.x+64&&z>=r.z&&z<r.z+64&&!waterAt(i)&&land[i]==null;
 const fuel=site.auroraFuel??={gasoline:0,diesel:0};
 for(const k of ['gasoline','diesel'])if(!Number.isInteger(fuel[k])||fuel[k]<0||fuel[k]>100)
  throw Error('Estoque inválido do Posto Aurora');
 if(site.aurora&&!override){
  const p=auroraPose(site.aurora,idx);
  for(const i of p.lot){
   const {x,z}=world.coords(i);
   if(i<0||!dry(x,z,i)||grid[i])throw Error('Lote inválido do Posto Aurora');
  }
  const q=p.inlet;
  if(!dry(q.x,q.z,idx(q.x,q.z)))throw Error('Descarga inválida do Posto Aurora');
  return p;
 }
 const free=new Uint8Array(grid.length);
 for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
  const i=idx(x,z);
  if(dry(x,z,i)&&!grid[i]&&!protectedAreas.some(a=>Math.abs(x-a.x)<=a.r&&Math.abs(z-a.z)<=a.r)
    &&!fleet?.vehicles?.some(a=>Math.abs(x-a.x)<1.3&&Math.abs(z-a.z)<1.3))free[i]=1;
 }
 let best=null,score=Infinity;
 function consider(x,z,turn){
  const [c,s]=turns[turn],at=(u,v)=>idx(x+u*c+v*s,z-u*s+v*c);
  const cost=(x+2*s-site.x)**2+(z+2*c-site.z)**2+(turn===2?0:3);
  if(cost>=score||!free[at(-5,-5)]||mask[at(-5,-5)])return;
  for(let u=-4;u<=4;u++)for(let v=0;v>=-6;v--){
   const i=at(u,v);if(!free[i]||mask[i])return;
  }
  // Procurar uma entrada aberta sem redesenhar a estrada do jogador.
  for(const gate of [0,-2,2,-3,3,-1,1]){
   for(let gap=0;gap<=12;gap++){
    const i=at(gate,gap+1);
    if(mask[i]&&!grid[i]){
     const value=cost+gap*gap*5+gate*gate;
     if(value<score){best={x,z,turn,gate,gap};score=value;}
     break;
    }
    if(!free[i]||!free[at(gate-1,gap+1)]||!free[at(gate+1,gap+1)])break;
   }
  }
  // Em mapas antigos sem via próxima, conservar o posto dentro da região.
  if(cost+10000<score){best={x,z,turn,gate:0,gap:0};score=cost+10000;}
 }
 if(override){
  const p=auroraPose(override,idx);consider(p.x,p.z,p.turn);
  if(!best)throw Error('Realocação inválida do Posto Aurora');
 }else for(const turn of [2,0,1,3])for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++)consider(x,z,turn);
 return best&&auroraPose(best,idx);
}
