// Sandbox hydrology shares the exact triangular terrain surface with the
// earthmoving machinery. Original wet cells are geography, not permanent water.
import {riverLevel} from './river-trial-001.js?v=002';
const DIR=[[1,0],[-1,0],[0,1],[0,-1]],EPS=.013;
export function createSandboxBed(world){
 const w=world.W+1,h=world.H+1,vertices=new Float32Array(w*h);
 for(let z=0;z<h;z++)for(let x=0;x<w;x++){
  let count=0,deep=0;
  for(let v=-1;v<=0;v++)for(let u=-1;u<=0;u++){
   const wet=world.water[world.idx(x+u,z+v)]||0;
   if(wet){count++;if(wet===2)deep++;}
  }
  // A continuous, excavatable bed. The shallow shoulders slope gently into
  // the original river; shared terrain vertices never leave holes.
  vertices[z*w+x]=count?-(count===1?.10:.10+.12*count+.025*deep):0;
 }
 return (x,z)=>{
  if(x<-.5||z<-.5||x>world.W-.5||z>world.H-.5)return 0;
  const u=x+.5,v=z+.5,i=Math.min(w-2,Math.floor(u)),j=Math.min(h-2,Math.floor(v)),a=u-i,b=v-j,k=j*w+i;
  return a+b<=1?(1-a-b)*vertices[k]+a*vertices[k+1]+b*vertices[k+w]:
   (a+b-1)*vertices[k+w+1]+(1-b)*vertices[k+1]+(1-a)*vertices[k+w];
 };
}
// Keep original inflows only at the upstream borders of each connected river.
// Enclosed original lakes have one spring; excavated isolated holes have none.
export function sandboxSources(world){
 const seen=new Uint8Array(world.W*world.H),sources=[];
 for(let id=0;id<seen.length;id++){
  if(seen[id]||!world.water[id])continue;
  const cells=[id],up=[],border=[];
  seen[id]=1;
  for(let k=0;k<cells.length;k++){
   const p=cells[k],{x,z}=world.coords(p);
   if(x===0||z===0)up.push(p);
   if(x===0||z===0||x===world.W-1||z===world.H-1)border.push(p);
   for(const [u,v] of DIR){const j=world.idx(x+u,z+v);if(j>=0&&!seen[j]&&world.water[j]){seen[j]=1;cells.push(j);}}
  }
  if(up.length)sources.push(...up);
  else if(border.length)sources.push(border.reduce((a,b)=>a<b?a:b));
  else sources.push(cells.reduce((a,b)=>world.water[b]>world.water[a]||world.water[b]===world.water[a]&&b<a?b:a));
 }
 return sources;
}
export function createSandboxHydrology(world,height,blocked=()=>false){
 const sources=sandboxSources(world),level=(x,z)=>riverLevel(world,x,z);
 let cells=new Map(),pending=true,revision=0,time=0;
 const low=(x,z)=>height(x,z)<level(x,z)-EPS;
 function solve(){
  const next=new Map(),queue=[];
  function add(id,x,z,step,dx,dz){
   if(id<0||next.has(id)||!low(x,z)||(!world.water[id]&&blocked(id,x,z)))return;
   const p={id,x,z,step,dx,dz};next.set(id,p);queue.push(p);
  }
  for(const id of sources){const {x,z}=world.coords(id);add(id,x,z,0,x===0?1:0,x===0?0:1);}
  for(let n=0;n<queue.length;n++){
   const p=queue[n];
   for(const [u,v] of DIR){
    const x=p.x+u,z=p.z+v;
    if(low(p.x+u*.5,p.z+v*.5))add(world.idx(x,z),x,z,p.step+1,u,v);
   }
  }
  cells=next;revision++;
 }
 return {site:null,mapWide:true,editableBed:true,get revision(){return revision;},active:()=>cells,seams:()=>[],
  mark(r){
   // Recompute only for edits that touch wet cells or could introduce water.
   for(let z=Math.max(0,Math.floor(r.z)-2);z<=Math.min(world.H-1,Math.ceil(r.z+r.depth)+1)&&!pending;z++)
    for(let x=Math.max(0,Math.floor(r.x)-2);x<=Math.min(world.W-1,Math.ceil(r.x+r.width)+1);x++){
     if(cells.has(world.idx(x,z))||low(x,z)){pending=true;break;}
    }
  },
  tick(dt,fast=false){time+=dt;if(!fast&&(!pending||time<.17))return false;pending=false;time=0;solve();return true;},
  depth(x,z){return cells.has(world.idx(Math.round(x),Math.round(z)))?Math.max(0,level(x,z)-height(x,z)):0;}
 };
}
