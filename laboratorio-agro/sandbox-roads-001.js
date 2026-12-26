// A road is an editable compacted soil surface, not a bridge or a public road.
// Cells get work only under a lowered, moving grader blade.
export function createSandboxRoads(world,saved=[]){
 const cells=new Map(),dirty=new Set();
 const cap=8;
 if(Array.isArray(saved))for(const row of saved){
  if(!Array.isArray(row))continue;
  const [i,n]=row;
  if(Number.isInteger(i)&&i>=0&&i<world.W*world.H&&Number.isInteger(n)&&n>0&&n<=cap)cells.set(i,n);
 }
 const at=i=>cells.get(i)??0;
 function work(targets,allowed,travel){
  if(!Number.isFinite(travel)||travel<=0)return 0;
  let count=0;
  for(const p of targets){
   const i=world.idx(p.x,p.z);if(i<0||!allowed(p.x,p.z))continue;
   const n=at(i);if(n>=cap)continue;
   cells.set(i,n+1);dirty.add(i);count++;
  }
  return count;
 }
 function clearRect(r){
  for(let z=r.z;z<r.z+r.depth;z++)for(let x=r.x;x<r.x+r.width;x++){
   const i=world.idx(x,z);if(cells.delete(i))dirty.add(i);
  }
 }
 function strength(x,z){
  const i=world.idx(Math.round(x),Math.round(z));return at(i)/cap;
 }
 // Vertex colors blend the four adjacent road cells. Terrain remains one mesh.
 function paint(x,z){
  const a=Math.floor(x+.001),b=Math.floor(z+.001);
  let total=0;
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)total+=at(world.idx(a+i,b+j));
  return Math.min(1,total/(cap*2.2));
 }
 function dirtyRects(){
  const sectors=new Map();
  for(const i of dirty){const {x,z}=world.coords(i),sx=Math.floor(x/16),sz=Math.floor(z/16),k=sx+':'+sz;
   let r=sectors.get(k);
   if(!r)sectors.set(k,r={x:x-1,z:z-1,width:3,depth:3});
   else {const X=Math.min(r.x,x-1),Z=Math.min(r.z,z-1),R=Math.max(r.x+r.width,x+2),B=Math.max(r.z+r.depth,z+2);Object.assign(r,{x:X,z:Z,width:R-X,depth:B-Z});}
  }
  dirty.clear();return [...sectors.values()];
 }
 function markAll(){for(const i of cells.keys())dirty.add(i);}
 return {work,clearRect,strength,paint,dirtyRects,markAll,snapshot:()=>[...cells].sort((a,b)=>a[0]-b[0]),get size(){return cells.size;}};
}
