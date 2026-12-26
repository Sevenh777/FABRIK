// Original roads are compacted soil, not immutable infrastructure. Preserve
// their routing identity until the player actually cuts or cultivates a cell.
export function createSandboxSurfaces(world,saved=[]){
 const plan=world.publicRoads,removed=new Set(),dirty=new Set();
 const erase=i=>{
  if(i<0||!plan.mask[i])return false;
  plan.mask[i]=0;removed.add(i);dirty.add(i);return true;
 };
 const restore=()=>{for(const i of Array.isArray(saved)?saved:[])if(Number.isInteger(i)&&i>=0&&i<world.W*world.H)erase(i);};
 const clearRect=r=>{let n=0;for(let z=r.z;z<r.z+r.depth;z++)for(let x=r.x;x<r.x+r.width;x++)n+=+erase(world.idx(x,z));return n;};
 const paint=(x,z)=>{
  let n=0;const a=Math.floor(x+.001),b=Math.floor(z+.001);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)n+=plan.mask[world.idx(a+i,b+j)]||0;
  return Math.min(1,n/2.2);
 };
 function markAll(){for(let i=0;i<plan.mask.length;i++)if(plan.mask[i])dirty.add(i);}
 function dirtyRects(){const sectors=new Map();for(const i of dirty){const {x,z}=world.coords(i),sx=Math.floor(x/16),sz=Math.floor(z/16);sectors.set(sx+':'+sz,{x:sx*16-1,z:sz*16-1,width:18,depth:18});}dirty.clear();return [...sectors.values()];}
 return {erase,clearRect,restore,paint,markAll,dirtyRects,removedAt:i=>removed.has(i),roadAt:(x,z)=>!!plan.mask[world.idx(Math.round(x),Math.round(z))],snapshot:()=>[...removed].sort((a,b)=>a-b)};
}
