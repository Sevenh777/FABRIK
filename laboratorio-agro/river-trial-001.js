// Small deterministic headwater experiment. The original river remains the
// source; the wet branch is derived from the edited terrain, never saved.
export const RIVER_RADIUS=10;
export const RIVER_STEP=.17;
const E=.013,NEIGHBORS=[[1,0],[-1,0],[0,1],[0,-1]];
export const riverLevel=(world,x,z)=>-.13-.09*(x+z)/(world.W+world.H);
export function overlapsRiverTrial(site,r){
 return !!site&&r.x-1<=site.x+site.radius&&r.z-1<=site.z+site.radius&&r.x+r.width>=site.x-site.radius-1&&r.z+r.depth>=site.z-site.radius-1;
}
export function inRiverTrial(site,x,z){
 return !!site&&Math.abs(x-site.x)<=site.radius&&Math.abs(z-site.z)<=site.radius;
}
const water=(w,x,z)=>w.waterAt(w.idx(x,z));
export function chooseRiverTrial(world,anchor,blocked,parkable,radius=RIVER_RADIUS){
 let best=null,bestScore=Infinity;
 const dry=(x,z)=>world.idx(x,z)>=0&&!water(world,x,z)&&!blocked(world.idx(x,z),x,z);
 for(let z=radius+1;z<world.H-radius-1;z++)for(let x=radius+1;x<world.W-radius-1;x++){
  if(water(world,x,z))continue;
  const score=Math.hypot(x-anchor.x,z-anchor.z);
  if(score>=bestScore)continue;
  for(const [u,v] of NEIGHBORS){
   if(!water(world,x-u,z-v)||!dry(x,z)||!dry(x+u,z+v)||!dry(x+u*2,z+v*2))continue;
   if(!water(world,x-u*2,z-v*2)&&!water(world,x-u+v,z-v-u)&&!water(world,x-u-v,z-v+u))continue;
   const pose={x:x+u*1.89,z:z+v*1.89,yaw:Math.atan2(-u,-v)};
   if(!parkable(pose))continue;
   bestScore=score;best={x,z,radius,pose};break;
  }
 }
 return best;
}
export function solveRiverTrial(world,site,height,blocked=()=>false,edited=null){
 const queue=[],cells=new Map(),seams=[],candidate=new Set();
 if(!site&&!edited)return {queue,cells,seams};
 const H=(x,z)=>riverLevel(world,x,z);
 const low=(x,z)=>height(x,z)<H(x,z)-E;
 const crossed=(x,z,u,v)=>low(x+u*.5,z+v*.5);
 function consider(id,x,z){
  if(id<0||world.waterAt(id)||!low(x,z)||blocked(id,x,z))return;
  candidate.add(id);
  let flow=null;
  for(const [u,v] of NEIGHBORS){
   if(!water(world,x+u,z+v)||!crossed(x,z,u,v))continue;
   seams.push({id,x,z,u,v});
   if(!flow)flow={id,x,z,step:0,dx:-u,dz:-v};
  }
  if(flow){cells.set(id,flow);queue.push(flow);}
 }
 if(edited)for(const id of edited){const {x,z}=world.coords(id);consider(id,x,z);}
 else for(let z=site.z-site.radius;z<=site.z+site.radius;z++)for(let x=site.x-site.radius;x<=site.x+site.radius;x++)consider(world.idx(x,z),x,z);
 // Four-connected spill: the shared edge must be below the river level, so
 // the solver cannot cross a ridge or leak through a single diagonal corner.
 for(let i=0;i<queue.length;i++){
  const p=queue[i];
  for(const [u,v] of NEIGHBORS){
   const x=p.x+u,z=p.z+v,id=world.idx(x,z);
   if(!candidate.has(id)||cells.has(id)||!crossed(p.x,p.z,u,v))continue;
   const q={id,x,z,step:p.step+1,dx:u,dz:v};cells.set(id,q);queue.push(q);
  }
 }
 return {queue,cells,seams};
}
export function createRiverTrial(world,site,height,blocked,{mapWide=false}={}){
 let target={queue:[],cells:new Map(),seams:[]},active=new Map(),pending=false,timer=0,advance=0,front=0,changed=false,rest=true,revision=0;
 const edited=mapWide?new Set():null;
 const draining=new Map();
 function recompute(fast){
  const old=target.cells;target=solveRiverTrial(world,site,height,blocked,edited);
  // If the ditch has been dammed, the branch recedes one ring at a time.
  for(const [i,p] of active)if(!target.cells.has(i)&&height(p.x,p.z)>=riverLevel(world,p.x,p.z)-E){
   active.delete(i);changed=true;
  }
  if(fast){active=new Map(target.cells);changed=true;}
  else if(active.size||old.size||target.cells.size)changed=true;
  advance=0;front=0;draining.clear();
  if(!fast)for(const [id,p] of active)if(!target.cells.has(id)){
    const ring=draining.get(p.step)??[];ring.push(id);draining.set(p.step,ring);
  }
  rest=fast||(!active.size&&!target.cells.size);
 }
 function step(){
  if(draining.size){
   let last=-1;for(const ring of draining.keys())last=Math.max(last,ring);
   for(const id of draining.get(last))active.delete(id);
   draining.delete(last);changed=true;
  }
  // Advance a cursor, not the whole flood front on every update.
  while(front<target.queue.length&&target.queue[front].step<=advance){
   const p=target.queue[front++],old=active.get(p.id);
   if(!old||old.dx!==p.dx||old.dz!==p.dz)changed=true;
   active.set(p.id,p);
  }
  advance++;
  if(!draining.size&&front===target.queue.length)rest=true;
 }
 return {site,mapWide,get revision(){return revision;},active:()=>active,seams:()=>target.seams.filter(q=>active.has(q.id)),
  mark(r){
   if(!mapWide){if(overlapsRiverTrial(site,r))pending=true;return;}
   if(active.size)pending=true; // Refresh the clipped shoreline after nearby terrain edits.
   const x0=Math.max(0,Math.floor(r.x)-2),z0=Math.max(0,Math.floor(r.z)-2);
   const x1=Math.min(world.W-1,Math.ceil(r.x+r.width)+1),z1=Math.min(world.H-1,Math.ceil(r.z+r.depth)+1);
   for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
    const id=world.idx(x,z);
    if(world.waterAt(id))continue;
    if(height(x,z)<riverLevel(world,x,z)-E){edited.add(id);pending=true;}
    else if(edited.delete(id))pending=true;
   }
  },
  tick(dt,fast=false){
   if(!site&&!mapWide)return false;
   timer+=dt;
   if(fast){pending=false;timer=0;recompute(true);}
   else if(timer>=RIVER_STEP){timer=0;if(pending){pending=false;recompute(false);}if(!rest)step();}
   const dirty=changed;changed=false;if(dirty)revision++;return dirty;
  },
  depth(x,z){
   return active.has(world.idx(Math.round(x),Math.round(z)))?Math.max(0,riverLevel(world,x,z)-height(x,z)):0;
  }};
}
