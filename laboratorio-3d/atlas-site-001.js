// A sede 0 conserva o acesso viário. A pose define a fileira frontal, com +Z para fora.
import {local,point} from './vertice-site-001.js?v=001';
export const ATLAS_ID=0,ATLAS_NAME='RECONSTRUTORA ATLAS';
export const ATLAS_PRODUCTS=Object.freeze(['brick','quicklime','bolt','steelsheet','steelpipe','beam','structure','nut','washer','pallet','industrialcrate']);
export const floor=.055,halfWidth=6,depth=10,office=-4,gate=-1;
const lanes=[1,3,5],turns=[[1,0],[0,1],[-1,0],[0,-1]];
export function atlasPose({x,z,turn},idx){
 if(![x,z,turn].every(Number.isInteger)||!turns[turn])throw Error('Pose inválida da Atlas');
 const [cos,sin]=turns[turn],pose={x,z,turn,cos,sin,yaw:turn*Math.PI/2};
 const ports=lanes.map((u,i)=>{
  const cell=point(pose,u,0);
  return {id:i+1,local:{x:u,z:0},cell,connect:point(pose,u,1),index:idx(cell.x,cell.z),dir:3-turn,height:.26};
 });
 const lot=new Set();
 for(let v=1-depth;v<=0;v++)for(let u=-halfWidth;u<=halfWidth;u++){
  const p=point(pose,u,v);lot.add(idx(p.x,p.z));
 }
 return {...pose,lot,ports,inputs:new Map(ports.map(p=>[p.index,p])),door:point(pose,office,0),access:point(pose,gate,0)};
}

export function findAtlas(world,plan,site,override){
 if(!site?.build)return null;
 const {idx,regions,waterAt,land,grid,fleet}=world,r=regions[ATLAS_ID];
 const {mask,protectedAreas,buildings}=plan;
 const inside=(x,z)=>x>=r.x&&x<r.x+64&&z>=r.z&&z<r.z+64;
 const dry=i=>!waterAt(i)&&land[i]==null&&!buildings[i];
 // Após a implantação, construções, esteiras e veículos junto à fachada são válidos.
 if(site.atlas&&!override){
  const p=atlasPose(site.atlas,idx);
  if(p.lot.size!==(halfWidth*2+1)*depth)throw Error('Lote incompleto da Atlas');
  for(const i of p.lot){
   const q=world.coords(i);
   if(!inside(q.x,q.z)||!dry(i)||grid[i]||mask[i])throw Error('Lote inválido da Atlas');
  }
  if(p.ports.some(({connect:q})=>!inside(q.x,q.z)||!dry(idx(q.x,q.z))))throw Error('Baia inválida da Atlas');
  return p;
 }
 const free=new Uint8Array(grid.length);
 for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
  const i=idx(x,z);
  if(!grid[i]&&dry(i)&&!protectedAreas.some(a=>Math.abs(x-a.x)<=a.r&&Math.abs(z-a.z)<=a.r)
   &&!fleet?.vehicles?.some(a=>Math.abs(x-a.x)<1.25&&Math.abs(z-a.z)<1.25))free[i]=1;
 }
 function fits({x,z,cos,sin}){
  for(let v=1;v>-depth;v--)for(let u=-halfWidth;u<=halfWidth;u++){
   const i=idx(x+u*cos+v*sin,z-u*sin+v*cos);
   if(!free[i]||mask[i])return false;
  }
  return lanes.every(u=>free[idx(x+u*cos+2*sin,z-u*sin+2*cos)]);
 }
 if(override){
  const p=atlasPose(override,idx);
  if(!fits(p))throw Error('Realocação inválida da Atlas');
  return p;
 }
 // Priorizar o portão junto à estrada e a orientação antiga (fachada para norte).
 let best=null,score=Infinity;
 for(const turn of [2,0,1,3]){
  const [cos,sin]=turns[turn];
  for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
   const d=(x+gate*cos+3*sin-site.x)**2+(z-gate*sin+3*cos-site.z)**2+(turn===2?0:4);
   if(d<score&&fits({x,z,cos,sin})){score=d;best={x,z,turn};}
  }
 }
 return best&&atlasPose(best,idx);
}

// Mesmas plantas para malhas e obstáculos. O vão do pórtico permanece livre.
export const buildings=[
 [-6.22,-1.78,-1.88,-.58], [0,6,-1.55,-.69],
 [-6.24,-3.38,-9.25,-6.12], [-3.38,2.38,-9.25,-6.12], [2.38,4.68,-9.25,-6.12]
];
export const legs=[-2.48,2.24],silos=[-8.6,-7.24];
export const cargo=[[-4.21,-2.9,2.22,.83],[-1.14,-3.09,1.54,.74],[.82,-3.09,1.52,.74]];
export const tarp=[-5.38,-4.42,1.68,1.52],desk=[-5.48,-5.83,1.24,.56],mixer=[5.46,-5.7,1.34,1.32];
export const bridge=[3.89,-3.72,1.35,3.48];
const solids=[...buildings,
 ...lanes.map(x=>[x-.46,x+.46,-.69,.5]),
 ...lanes.flatMap(x=>[-1,1].map(s=>[x+s*.738-.072,x+s*.738+.072,-.69,-.337])),
 ...[.08,2,4,5.92].map(x=>[x-.085,x+.085,-.69,-.32]),
 ...legs.map(x=>[x-.21,x+.21,-5.66,-3.63]),
 ...[...cargo,tarp,desk,mixer,bridge].map(([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]),
 [-4.65,-3.6,-6.12,-5.98],[-3.22,-2.65,-6.12,-5.53]];
export function blocksAtlas(pose,X,Z,r){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>halfWidth+.5+r||z>.5+r||z<.5-depth-r)return false;
 return solids.some(([l,h,b,f])=>Math.max(0,l-x,x-h)**2+Math.max(0,b-z,z-f)**2<=r*r)
  ||silos.some(v=>(x-5.51)**2+(z-v)**2<=(.63+r)**2);
}
export function atlasFloor(pose,X,Z){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>halfWidth+.5||z>.5||z<.5-depth)return null;
 // Transição suave nos degraus de acesso.
 return floor+(Math.abs(x-office)<.86&&z>=-.58?Math.max(0,Math.min(.12,(-z-.04)*.25)):0);
}
