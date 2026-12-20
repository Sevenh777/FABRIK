// Robótica já existe no plano das vilas. A estrada ancora a sede, não o contrato.
// Origem no centro da primeira fileira do lote. +Z aponta para fora da fachada.
export const VERTICE_ID=8;
export const VERTICE_NAME='VÉRTICE';
export const VERTICE_PRODUCTS=Object.freeze(['coil','motor','terminal','bearing','circuitBoard','droneMotor','controlModule']);
const lanes=[4,5,6];
const turns=[[1,0],[0,1],[-1,0],[0,-1]];
export function point({x,z,cos,sin},u,v){
 return {x:x+u*cos+v*sin,z:z-u*sin+v*cos};
}
export function local({x,z,cos,sin},X,Z){
 return {x:(X-x)*cos-(Z-z)*sin,z:(X-x)*sin+(Z-z)*cos};
}
export function verticePose({x,z,turn},idx){
 const [cos,sin]=turns[turn],pose={x,z,turn,cos,sin,yaw:turn*Math.PI/2};
 const ports=lanes.map((u,j)=>{
  const cell=point(pose,u,0),connect=point(pose,u,1);
  return {id:j+1,local:{x:u,z:0},cell,connect,index:idx(cell.x,cell.z),dir:(3-turn+4)%4,height:.26};
 });
 const lot=new Set();
 for(let u=-7;u<=7;u++)for(let v=-8;v<=0;v++){
  const p=point(pose,u,v);lot.add(idx(p.x,p.z));
 }
 return {...pose,lot,ports,inputs:new Map(ports.map(p=>[p.index,p])),door:point(pose,-3,-4)};
}

// Só procurar terreno na primeira instalação. Depois, uma esteira na frente
// ou um veículo estacionado no pátio não pode deslocar as entradas no load.
export function findVertice(world,plan,site,override){
 if(!site?.build)return null;
 const {idx,grid,land,waterAt,regions,fleet}=world,r=regions[VERTICE_ID];
 const {mask,buildings,protectedAreas}=plan;
 const safe=(x,z)=>{
  const i=idx(x,z);
  return x>=r.x&&x<r.x+64&&z>=r.z&&z<r.z+64&&!grid[i]&&land[i]==null&&!waterAt(i)&&!mask[i]&&!buildings[i];
 };
 const saved=override??site.vertice;
 if(saved){
  const {x,z,turn}=saved;
  if(!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(turn)||!turns[turn])throw Error('Posição inválida da VÉRTICE');
  const pose=verticePose(saved,idx);
  for(const {connect:{x,z}} of pose.ports){
   const i=idx(x,z);
   if(i<0||x<r.x||x>=r.x+64||z<r.z||z>=r.z+64||waterAt(i)||land[i]!=null)throw Error('Entrada inválida da VÉRTICE');
  }
  for(const i of pose.lot){
   const p=world.coords(i);
   if(i<0||!safe(p.x,p.z))throw Error('Área inválida da VÉRTICE');
  }
  return pose;
 }
 const available=new Uint8Array(world.W*world.H);
 for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++){
  if(safe(x,z)&&!protectedAreas.some(p=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r)&&
   !(fleet?.vehicles??[]).some(p=>Math.abs(x-p.x)<1.25&&Math.abs(z-p.z)<1.25))available[idx(x,z)]=1;
 }
 // Escolhe a frente livre mais próxima da via antiga, incluindo a fileira das conexões.
 let best=null,score=Infinity;
 for(let z=r.z;z<r.z+64;z++)for(let x=r.x;x<r.x+64;x++)for(const [turn,[cos,sin]] of turns.entries()){
  const d=(x+3*sin-site.x)**2+(z+3*cos-site.z)**2;
  if(d>=score)continue;
  let ok=true;
  for(let v=1;v>=-8&&ok;v--)for(let u=-7;u<=7;u++){
   if(!available[idx(x+u*cos+v*sin,z-u*sin+v*cos)]){ok=false;break;}
  }
  if(ok){best={x,z,turn};score=d;}
 }
 return best?verticePose(best,idx):null;
}

// Limites das massas principais em coordenadas locais, compartilhados com o modelo.
export const halls=[
 [-3.35,3.55,-8.25,-4.25,5.78],[-7.12,-3.35,-7.65,-4.25,3.72],
 [-1.48,3.55,-4.25,-2.45,2.30],[3.55,7.15,-7.65,-3.48,3.45],
 [3.55,7.15,-3.48,-1.03,2.07]
];
export const crates=[[-.98,-1.44],[2.54,-1.51],[3.18,-1.51],[-4.38,-.32],[-4.37,-.94]];
export const transformers=[-6.64,-5.62];
export const deck={left:-6.85,right:-1.66,back:-4.25,front:-3.25,y:1.87};
export const stair={x:-2.22,w:.90,front:-.25,back:deck.front};
export const floor=.055;
const solids=[...halls,
 [-6.85,-1.66,-4.25,-4.00],[-7.34,-7.12,-6.52,-5.24],[-1.48,3.55,-2.45,-2.13],
 [7.15,7.39,-6.95,-2.54],[-6.21,-4.59,-7.84,-7.65],[4.54,6.16,-7.84,-7.65],
  ...crates.map(([x,z])=>[x-.30,x+.30,z-.27,z+.27]),
 ...transformers.map(x=>[x-.43,x+.43,-1.48,-.48]),
 [-7.28,-7.23,-3.35,.18],[-7.28,-5.04,.13,.18],[-5.09,-5.04,-1.87,.18],
 [-6.76,-6.64,-3.44,-3.32],[-3.71,-3.59,-3.44,-3.32],
 [3.58,6.46,-1.03,-.38],...lanes.map(x=>[x-.37,x+.37,-.38,.5]),
 [-6.88,-6.82,-4.25,-3.22],[-6.85,-2.67,-3.28,-3.22],[-1.69,-1.63,-4.25,-3.22],
 ...[-1,1].map(s=>[stair.x+s*.45-.026,stair.x+s*.45+.026,stair.back,stair.front])
];
export function blocksVertice(pose,X,Z,r,vehicle=false){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>7.5+r||z>.5+r||z< -8.5-r)return false;
 if(vehicle&&x>stair.x-.45-r&&x<stair.x+.45+r&&z<stair.front+r&&z>stair.back-r)return true;
 return solids.some(([l,h,b,f])=>Math.max(0,l-x,x-h)**2+Math.max(0,b-z,z-f)**2<=r*r);
}
export function verticeFloor(pose,X,Z){
 const {x,z}=local(pose,X,Z);
 if(Math.abs(x)>7.5||z>.5||z< -8.5)return null;
 if(x>=deck.left&&x<=deck.right&&z>=deck.back&&z<=deck.front)return deck.y;
 if(Math.abs(x-stair.x)<=stair.w/2&&z>=stair.back&&z<=stair.front)
  return floor+(deck.y-floor)*(stair.front-z)/(stair.front-stair.back);
 return floor;
}
