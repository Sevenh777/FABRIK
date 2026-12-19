// The foundry keeps the old region identifier and road node. Layout is derived,
// not serialized, and a crowded save can keep just its roadside identification.
export const FERRUM_ID=2;
export const FERRUM_NAME='FERRUM.INC';
export const FERRUM_MOTTO='METAL • ENGENHARIA • PROGRESSO';
export const LOT={left:-6.5,right:6.5,front:0,back:10.65};
export const FERRUM_SOLIDS=[
 [-5.45,-.1,5.55,9.7], [.85,3.3,7.55,10.05], [3.4,5.85,7.65,10],
 [3.55,6.25,3.15,6.55], [-5.95,-4.65,2.4,4.75], [-4.6,-3.2,1.1,2.45],
 [-1.98,-.83,.16,1.35], [-6.4,-6.14,.08,10.57], [6.14,6.4,.08,10.57],
 [-6.4,6.4,10.37,10.62], [-6.4,-2,.05,.28], [1.4,6.4,.05,.28],
 [-.43,.39,1.66,2.13], [2.78,3.62,6.70,7.18], [2.95,6.0,.85,1.37]
];
// The pavement occupies exactly 96 whole cells at any allowed orientation.
export const FERRUM_SIZE={width:12,depth:8,heightScale:1.5};
const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
const offsets=[.5,-.5,1.5,-1.5,2.5,-2.5,3.5,-3.5,4.5,-4.5,5.5,-5.5,6.5,-6.5];
const fitting=[];
for(let gap=0;gap<=7;gap++)for(let rot=0;rot<dirs.length;rot++)for(const side of offsets)
 fitting.push({gap,rot,side,score:gap*1.45+Math.abs(side)*.8+(rot?1.1:0)});
fitting.sort((a,b)=>a.score-b.score);
export function selectFerrumFit(core,site,road){
 const region=site&&core.regions?.[site.id];
 if(!site?.build||!region)return null;
 const parked=core.fleet?.vehicles||[],protectedAreas=road.protectedAreas||[],ok=(x,z,i)=>i>=0&&
  x>=region.x&&x<region.x+64&&z>=region.z&&z<region.z+64&&!core.grid[i]&&!core.agricultureReserved?.(i)&&core.land[i]==null&&
  !core.waterAt(i)&&!road.buildings[i]&&!protectedAreas.some(p=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r);
 // Memoize obstacle checks across the overlapping candidate rectangles.
 const memo=new Map(), safe=(x,z,i)=>{
  if(!memo.has(i))memo.set(i,ok(x,z,i));return memo.get(i);
 };
 for(const {gap,rot,side} of fitting){
  const [fx,fz]=dirs[rot],sx=fz,sz=-fx,x=site.x+fx*(1.5+gap)+sx*side,z=site.z+fz*(1.5+gap)+sz*side;
  const lot=new Set();
  for(let j=0;j<FERRUM_SIZE.depth;j++){
   for(let k=0;k<FERRUM_SIZE.width;k++){
    const u=k+.5-FERRUM_SIZE.width/2,v=j+.5,X=x+sx*u+fx*v,Z=z+sz*u+fz*v,i=core.idx(X,Z);
    if(!safe(X,Z,i)||road.mask[i])break;
    lot.add(i);
   }
   if(lot.size!==(j+1)*FERRUM_SIZE.width)break;
  }
  if(lot.size!==FERRUM_SIZE.width*FERRUM_SIZE.depth)continue;
  const scaleX=FERRUM_SIZE.width/(LOT.right-LOT.left),scaleZ=FERRUM_SIZE.depth/LOT.back;
  if(parked.some(p=>{
   const dx=p.x-x,dz=p.z-z,u=-(dx*sx+dz*sz)/scaleX,v=(dx*fx+dz*fz)/scaleZ,r=.73;
   return FERRUM_SOLIDS.some(b=>u>=b[0]-r/scaleX&&u<=b[1]+r/scaleX&&v>=b[2]-r/scaleZ&&v<=b[3]+r/scaleZ);
  }))continue;
  const shoulderX=Math.round(x-fx*.5),shoulderZ=Math.round(z-fz*.5);
  const first=core.idx(shoulderX,shoulderZ),queue=[[shoulderX,shoulderZ]],prev=new Map([[first,-1]]);
  let end=-1;
  // Short, checked approach between the gate and the existing road, without
  // writing to the road network or moving another site's logical anchor.
  for(let n=0;n<queue.length&&n<150;n++){
   const [X,Z]=queue[n],i=core.idx(X,Z);
   if(road.mask[i]){end=i;break;}
   if(!safe(X,Z,i)||lot.has(i))continue;
   for(const [dx,dz] of dirs){
    const cx=X+dx,cz=Z+dz,j=core.idx(cx,cz);
    if(j<0||prev.has(j)||lot.has(j)||Math.abs(cx-site.x)+Math.abs(cz-site.z)>13)continue;
    if(!safe(cx,cz,j)&&!road.mask[j])continue;
    prev.set(j,i);queue.push([cx,cz]);
   }
  }
  if(end<0)continue;
  const path=[];
  for(let i=end;i>=0;i=prev.get(i))if(!road.mask[i])path.push(i);
  const clear=new Set([...lot,...path]);
  return {x,z,yaw:rot*Math.PI/2,lot,clear,approach:path.map(i=>core.coords(i))};
 }
 return null;
}

export function selectFerrumSign(core,site,road){
 for(const [dx,dz] of [[-2,1],[2,1],[-2,0],[2,0],[-2,-1],[2,-1],[0,-2]]){
  const x=site.x+dx,z=site.z+dz,i=core.idx(x,z);
  if(i>=0&&!road.mask[i]&&!road.buildings[i]&&!core.grid[i]&&!core.agricultureReserved?.(i)&&core.land[i]==null&&!core.waterAt(i)&&
   !(road.protectedAreas||[]).some(p=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r)&&
   !(core.fleet?.vehicles||[]).some(v=>Math.hypot(v.x-x,v.z-z)<.9))
   return {x,z,scale:1,clear:new Set([i]),only:true};
 }
 return null;
}
