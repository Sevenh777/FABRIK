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
export function solveRiverTrial(world,site,height,blocked=()=>false){
 const queue=[],cells=new Map(),seams=[],candidate=new Set();
 if(!site)return {queue,cells,seams};
 const H=(x,z)=>riverLevel(world,x,z);
 const low=(x,z)=>height(x,z)<H(x,z)-E;
 const crossed=(x,z,u,v)=>low(x+u*.5,z+v*.5);
 for(let z=site.z-site.radius;z<=site.z+site.radius;z++)for(let x=site.x-site.radius;x<=site.x+site.radius;x++){
  const id=world.idx(x,z);
  if(id<0||world.waterAt(id)||!low(x,z)||blocked(id,x,z))continue;
  candidate.add(id);
  let flow=null;
  for(const [u,v] of NEIGHBORS){
   if(!water(world,x+u,z+v)||!crossed(x,z,u,v))continue;
   seams.push({id,x,z,u,v});
   if(!flow)flow={id,x,z,step:0,dx:-u,dz:-v};
  }
  if(flow){cells.set(id,flow);queue.push(flow);}
 }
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
export function createRiverTrial(world,site,height,blocked){
 let target={queue:[],cells:new Map(),seams:[]},active=new Map(),pending=false,timer=0,advance=0,changed=false,rest=true;
 function recompute(fast){
  const old=target.cells;target=solveRiverTrial(world,site,height,blocked);
  // If the ditch has been dammed, the branch recedes one ring at a time.
  for(const [i,p] of active)if(!target.cells.has(i)&&height(p.x,p.z)>=riverLevel(world,p.x,p.z)-E){
   active.delete(i);changed=true;
  }
  if(fast){active=new Map(target.cells);changed=true;}
  else if(active.size||old.size||target.cells.size)changed=true;
  advance=0;rest=fast||(!active.size&&!target.cells.size);
 }
 function step(){
  let last=-1;for(const [id,p] of active)if(!target.cells.has(id))last=Math.max(last,p.step);
  if(last>=0)for(const [id,p] of active)if(!target.cells.has(id)&&p.step===last){active.delete(id);changed=true;}
  // Start on the shoreline; later frames advance the visible flood front.
  for(const p of target.queue){if(p.step>advance)break;if(!active.has(p.id)){active.set(p.id,p);changed=true;}else active.set(p.id,p);}
  advance++;
  if(last<0&&advance>(target.queue.at(-1)?.step??0))rest=true;
 }
 return {site,active:()=>active,seams:()=>target.seams.filter(q=>active.has(q.id)),
  mark(r){if(overlapsRiverTrial(site,r))pending=true;},
  tick(dt,fast=false){
   if(!site)return false;
   timer+=dt;
   if(fast){pending=false;timer=0;recompute(true);}
   else if(timer>=RIVER_STEP){timer=0;if(pending){pending=false;recompute(false);}if(!rest)step();}
   const dirty=changed;changed=false;return dirty;
  },
  depth(x,z){
   return active.has(world.idx(Math.round(x),Math.round(z)))?Math.max(0,riverLevel(world,x,z)-height(x,z)):0;
  }};
}
