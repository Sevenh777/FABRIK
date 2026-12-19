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
export function selectFerrumFit(core,site,road){
 const occupied=site&&core.regions?.[site.id];
 if(!site?.build||!occupied)return null;
 const ox=site.x,oz=site.z+1.58;
 const parked=core.fleet?.vehicles||[];
 for(const scale of [1,.86,.72,.59,.46,.35]){
  const left=ox+LOT.left*scale,right=ox+LOT.right*scale,back=oz+LOT.back*scale;
  // Integer cells are centered at their coordinate. Rect tests include the true
  // footprint and do not claim any of the approach outside the fence.
  if(left<occupied.x-.48||right>occupied.x+63.48||oz<occupied.z-.48||back>occupied.z+63.48)continue;
  const clear=new Set();let safe=true;
  for(let z=Math.floor(oz+.5);safe&&z<=Math.floor(back+.5);z++)
   for(let x=Math.floor(left+.5);x<=Math.floor(right+.5);x++){
    const i=core.idx(x,z);
    if(i<0||core.grid[i]||core.land[i]!=null||core.waterAt(i)||road.mask[i]||road.buildings[i]||
       (road.protectedAreas||[]).some(p=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r)){
     safe=false;break;
    }
    clear.add(i);
   }
  // Never spawn the facade around a player vehicle from an older save. Extra
  // room protects its probes, not just the center of the parked vehicle.
  if(safe&&parked.every(v=>v.x<left-.7||v.x>right+.7||v.z<oz-.7||v.z>back+.7))return {x:ox,z:oz,scale,clear};
 }
 return null;
}

export function selectFerrumSign(core,site,road){
 for(const [dx,dz] of [[-2,1],[2,1],[-2,0],[2,0],[-2,-1],[2,-1],[0,-2]]){
  const x=site.x+dx,z=site.z+dz,i=core.idx(x,z);
  if(i>=0&&!road.mask[i]&&!road.buildings[i]&&!core.grid[i]&&core.land[i]==null&&!core.waterAt(i)&&
   !(road.protectedAreas||[]).some(p=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r)&&
   !(core.fleet?.vehicles||[]).some(v=>Math.hypot(v.x-x,v.z-z)<.9))
   return {x,z,scale:1,clear:new Set([i]),only:true};
 }
 return null;
}
