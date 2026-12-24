import {Vector3,Quaternion} from 'three';
import {createFineEarth,FINE_RESOLUTION} from './fine-earth-001.js?v=004';
import {createEarthworks,loaderAtStand} from './earthworks-001.js?v=001';

// MAX_GRAINS is the initial rendering allocation, not a world soil limit.
export const BACKHOE_CAPACITY=Object.freeze({backhoeFront:96,backhoeRear:48});
export const CAPACITY=72, MAX_GRAINS=216, SOIL_UNIT=.082/12;
const STEP=1/90, G=7.75, R=.039;
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const finite=Number.isFinite;
const ZERO_MOTION={x:0,y:0,z:0};
const grain=(x,y,z,vx=0,vy=0,vz=0,rest=false)=>({x,y,z,vx,vy,vz,rest});
const iv=(n)=>Math.round(n);
function restoredGrain(g){
 return Array.isArray(g)&&g.length===7&&g.slice(0,6).every(finite)?grain(...g):null;
}
const dumpGrain=g=>[g.x,g.y,g.z,g.vx,g.vy,g.vz,+g.rest];

// Independent terrain, bucket payload and loose soil. Each rendered grain is
// a simulated parcel with conserved volume, not an untracked particle effect.
export function createGranularEarth(world,raw,protectedCell=()=>false,riverBank=()=>false,{baseHeight=()=>0,editableBed=false,sandbox=false,fineTerrain=false,onChange=()=>{},onCoverClear=()=>{}}={}){
 const width=world.W+1,depth=world.H+1,vertices=new Map(),held=[],excavator=[],backhoeFront=[],backhoeRear=[],loose=[];
 let mounted=false,stand=null,revision=0,carry=0,serial=0,bounds=null;const dirtyRegions=new Map();
 const excavated=new Set();
 if(sandbox&&Array.isArray(raw?.excavatedCells))for(const i of raw.excavatedCells)if(Number.isSafeInteger(i)&&i>=0&&i<world.W*world.H)excavated.add(i);
 function clearCover(x,z){if(!sandbox)return;const i=world.idx(x,z);if(i<0||excavated.has(i))return;excavated.add(i);onCoverClear(x,z);}
 const localG=new Vector3(),p=new Vector3(),v=new Vector3(),q=new Quaternion(),qInv=new Quaternion();
 const key=(x,z)=>z*width+x, at=(x,z)=>vertices.get(key(x,z))??0;
 const changed=(x,z)=>{
  const k=Math.floor(x/32)+':'+Math.floor(z/32),r=dirtyRegions.get(k);if(r){r.x0=Math.min(r.x0,x);r.z0=Math.min(r.z0,z);r.x1=Math.max(r.x1,x);r.z1=Math.max(r.z1,z);}else dirtyRegions.set(k,{x0:x,z0:z,x1:x,z1:z});
  if(!bounds)bounds={x0:x,z0:z,x1:x,z1:z};
  else{bounds.x0=Math.min(bounds.x0,x);bounds.z0=Math.min(bounds.z0,z);bounds.x1=Math.max(bounds.x1,x);bounds.z1=Math.max(bounds.z1,z);}
 };
 const fine=fineTerrain?createFineEarth(world,raw,(x,z)=>{
  changed(Math.floor(x),Math.floor(z));changed(Math.ceil(x),Math.ceil(z));
 }):null;
 const write=(x,z,n)=>{if(n)vertices.set(key(x,z),n);else vertices.delete(key(x,z));};
 function addHeld(n,target=held){
  for(let i=0;i<n;i++){
   const k=serial++,s=target.length;
   target.push(grain((k%9-4)*.105,.10+.078*Math.floor(s/18),.03+.113*(Math.floor(k/9)%3)));
  }
 }
 if(raw?.version===2){
  if(Array.isArray(raw.vertices))for(const pair of raw.vertices.slice(0,width*depth)){
   if(!Array.isArray(pair))continue;
   const [k,h]=pair;
   if(Number.isInteger(k)&&k>width&&k<(depth-1)*width&&k%width>0&&k%width<width-1&&Number.isSafeInteger(h)&&h){
    vertices.set(k,h);changed(k%width,Math.floor(k/width));
   }
  }
  const loc=raw.stand;
  if(loc&&[loc.x,loc.z,loc.yaw].every(finite)&&world.idx(iv(loc.x),iv(loc.z))>=0)stand={x:loc.x,z:loc.z,yaw:loc.yaw};
  mounted=!!stand&&raw.mounted===true;
  if(mounted&&Array.isArray(raw.held)){
   for(const g of raw.held.slice(0,CAPACITY).map(restoredGrain))if(g&&Math.abs(g.x)<1&&g.y>=0&&g.y<1&&g.z>=-.3&&g.z<.6)held.push(g);
   serial=held.length;
  }
  if(Array.isArray(raw.excavator))for(const g of raw.excavator.slice(0,CAPACITY).map(restoredGrain)){
   if(g&&Math.abs(g.x)<1&&g.y>=0&&g.y<1&&g.z>=-.3&&g.z<.6)excavator.push(g);
  }
  for(const [key,target] of [['backhoeFront',backhoeFront],['backhoeRear',backhoeRear]])if(Array.isArray(raw[key]))for(const g of raw[key].slice(0,BACKHOE_CAPACITY[key]).map(restoredGrain))if(g&&Math.abs(g.x)<1&&g.y>=0&&g.y<1&&g.z>=-.3&&g.z<.6)target.push(g);
  if(Array.isArray(raw.loose))for(const g of raw.loose.map(restoredGrain)){
   if(g&&Math.abs(g.vx)<15&&Math.abs(g.vy)<30&&Math.abs(g.vz)<15&&world.idx(iv(g.x),iv(g.z))>=0)loose.push(g);
  }
 }else if(raw?.version===1){
  const old=createEarthworks(world,raw),state=old.snapshot();
  mounted=state.mounted;stand=state.stand;
  if(state.area){
   const r=state.area,n=r.width+1;
   for(let i=0;i<state.vertices.length;i++)if(state.vertices[i]){
    const x=r.x+i%n,z=r.z+Math.floor(i/n);
    write(x,z,state.vertices[i]*12);changed(x,z);
   }
  }
  addHeld(state.amount*12);
 }
 function baseline(x,z){
  const base=baseHeight(x,z);
  if(x<-.5||z<-.5||x>=world.W-.5||z>=world.H-.5)return base;
  let coarse=0;
  if(vertices.size){
   const u=x+.5,t=z+.5,i=Math.floor(u),j=Math.floor(t),a=u-i,b=t-j;
   const h00=at(i,j),h10=at(i+1,j),h01=at(i,j+1),h11=at(i+1,j+1);
   coarse=a+b<=1?(1-a-b)*h00+a*h10+b*h01:(a+b-1)*h11+(1-b)*h10+(1-a)*h01;
  }
  return base+SOIL_UNIT*coarse;
 }
 function height(x,z){return baseline(x,z)+SOIL_UNIT*(fine?.sample(x,z)??0);}
 function hasGround(x,z){
  const a=iv(x),b=iv(z);
  return !!(at(a,b)||at(a+1,b)||at(a,b+1)||at(a+1,b+1)||fine?.hasCell(a,b));
 }
 function allowed(x,z){
  if(!Number.isInteger(x)||!Number.isInteger(z)||x<1||x>=world.W-1||z<1||z>=world.H-1)return false;
  // Sandbox uses actual contacts, rather than reservation masks or a
  // mandatory three-cell exclusion zone around otherwise editable ground.
  if(sandbox)return !protectedCell(world.idx(x,z),x,z);
  if(!editableBed&&world.waterAt(world.idx(x,z)))return false;
  const editableBank=riverBank(x,z);
  // The trial may cut the dry bank to the shared edge, but not the original riverbed.
  // All other one-cell skirts continue to protect their surroundings.
  for(let j=z-1;j<=z+1;j++)for(let i=x-1;i<=x+1;i++){
   const index=world.idx(i,j);
   if(index<0||(!editableBank&&world.waterAt(index))||world.publicRoads?.mask[index]||world.publicRoads?.buildings[index]||
     world.protectedCells?.has(index)||world.grid?.[index]||world.land?.[index]!=null||protectedCell(index,i,j))return false;
  }
  return true;
 }
 function change(x,z,d,known=false){
  if(!known&&!allowed(x,z))return false;
  const k=[key(x,z),key(x+1,z),key(x,z+1),key(x+1,z+1)];
  for(const i of k){
   const h=(vertices.get(i)??0)+d;
   if(!Number.isSafeInteger(h))return false;
  }
  for(const i of k){const h=(vertices.get(i)??0)+d;if(h)vertices.set(i,h);else vertices.delete(i);}
  revision++;changed(x,z);changed(x+1,z+1);onChange(x,z,d);return true;
 }
 const allowedPoint=(x,z)=>allowed(iv(x),iv(z));
 function settleTerrain(budget=1800){
  if(!fine?.pending)return 0;
  const options={baseline,unit:SOIL_UNIT,allowed,onCell:onChange,budget};
  const moved=fine.settle(options);
  const spilled=fine.spillOverflow({...options,limit:budget>=12000?72:12,
   onLoose:(x,y,z,vx,vz)=>loose.push(grain(x,y,z,vx,.08,vz))});
  // Make the visible surface stable immediately after the parcels leave.
  const residual=spilled?fine.settle(options):0;
  if(moved||spilled||residual)revision++;
  return moved+spilled+residual;
 }
 function changeAt(x,z,d,known=false,vertexAllowed,cutCover=false){
  if(!fine){const ok=change(iv(x),iv(z),d,known);if(ok&&cutCover)clearCover(iv(x),iv(z));return ok;}
  const notify=cutCover?(a,b,delta)=>{onChange(a,b,delta);clearCover(a,b);}:onChange;
  if(!fine.change(x,z,d,allowed,notify,vertexAllowed))return false;
  revision++;return true;
 }
 function cut(x,z,n=5,forExcavator=false,vertexAllowed){
  const target=forExcavator==='backhoeFront'?backhoeFront:forExcavator==='backhoeRear'?backhoeRear:forExcavator?excavator:held;
  if((!forExcavator&&!mounted)||!Number.isFinite(x)||!Number.isFinite(z))return 0;
  const a=iv(x),b=iv(z),room=(BACKHOE_CAPACITY[forExcavator]??CAPACITY)-target.length;
  if(!room)return 0;
  let gained=0;
  // Reclaim loose clods that previously stopped on hard surfaces.
  for(let i=loose.length-1;i>=0&&gained<n&&gained<room;i--){
   const g=loose[i];
   if(g.rest&&Math.hypot(g.x-x,g.z-z)<.67){loose.splice(i,1);gained++;}
  }
  const free=allowed(a,b);
  // Bucket capacity is local; settled soil elsewhere must not prevent digging.
  if(free)while(gained<n&&gained<room&&changeAt(x,z,-1,true,vertexAllowed,true))gained++;
  if(gained){addHeld(gained,target);settleTerrain();}
  return gained;
 }
 // A shallow, distance-triggered blade pass works on the exact same soil
 // vertices as the loader. Every cut is paired with a fill in the same update.
 function grade(targets,windrow=[],spill=false,budget=5){
  const free=targets.filter(p=>allowedPoint(p.x,p.z)&&finite(p.target));
  if(!free.length)return 0;
  const route=spill?windrow.filter(p=>allowedPoint(p.x,p.z)&&!free.some(q=>q.x===p.x&&q.z===p.z)):[];
  let moved=0;
  for(let unit=0;unit<Math.min(12,Math.max(0,budget));unit++){
   let high=null,low=null,cut=fine ? .025 : .007,fill=fine ? .025 : .007;
   for(const p of free){
    const gap=height(p.x,p.z)-p.target;
    if(gap>cut){high=p;cut=gap;}
    if(-gap>fill){low=p;fill=-gap;}
   }
   if(!high)break;
   if(fine&&low&&Math.hypot(low.x-high.x,low.z-high.z)<.45){
    low=null;let deficit=.025;
    for(const p of free){const d=p.target-height(p.x,p.z);if(d>deficit&&Math.hypot(p.x-high.x,p.z-high.z)>=.45){low=p;deficit=d;}}
   }
   const dest=low??route.filter(p=>!fine||Math.hypot(p.x-high.x,p.z-high.z)>=.45).reduce((best,p)=>!best||height(p.x,p.z)<height(best.x,best.z)?p:best,null);
   if(!dest||!changeAt(high.x,high.z,-1,true,undefined,true))break;
   if(!changeAt(dest.x,dest.z,1,true)){changeAt(high.x,high.z,1,true);break;}
   moved++;
  }
  if(moved)settleTerrain();
  return moved;
 }
 function holdPhysics(dt,bucket,motion,target){
  bucket.updateWorldMatrix(true,false);bucket.getWorldQuaternion(q);qInv.copy(q).invert();
  localG.set(0,-G,0).applyQuaternion(qInv);
  // Side walls, heel and cutting edge follow the procedural mesh's local axes.
  for(let i=target.length-1;i>=0;i--){
   const g=target[i];
   g.vx=(g.vx+localG.x*dt)*.974;g.vy=(g.vy+localG.y*dt)*.974;g.vz=(g.vz+localG.z*dt)*.974;
   g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;
   if(Math.abs(g.x)>.515){g.x=clamp(g.x,-.515,.515);g.vx*=-.17;}
   if(g.z<-.098){g.z=-.098;g.vz=Math.max(0,-g.vz*.15);}
   const floor=.037-.055*g.z;
   if(g.y<floor){
    g.y=floor;g.vy=Math.max(0,-g.vy*.13);g.vx*=.82;g.vz*=.94;
    const friction=Math.max(0,-localG.y)*(.31+.07*Math.abs(g.x));
    if(Math.abs(localG.z)<friction&&Math.abs(g.vz)<.13)g.vz=0;
   }
   if(g.z>.395){
    if(localG.z>2.15){
     p.set(g.x,g.y,g.z+.045).applyMatrix4(bucket.matrixWorld);
     v.set(g.vx,g.vy,g.vz).applyQuaternion(q);
     loose.push(grain(p.x,p.y,p.z,v.x+motion.x,v.y+(motion.y??0),v.z+motion.z));
     target.splice(i,1);continue;
    }
    g.z=.395;g.vz=Math.min(0,-g.vz*.10);
   }
  }
  // A bounded contact pass avoids grains all collapsing into the same thin sheet.
  for(let i=0;i<target.length;i++)for(let j=0;j<i;j++){
   const a=target[i],b=target[j],x=a.x-b.x,y=a.y-b.y,z=a.z-b.z,d=x*x+y*y+z*z,min=.076;
   if(d<1e-7||d>=min*min)continue;
   const t=(min/Math.sqrt(d)-1)*.43;
   a.x+=x*t;a.y+=y*t;a.z+=z*t;b.x-=x*t;b.y-=y*t;b.z-=z*t;
  }
 }
 function fall(dt){
  let landed=0;
  for(let i=loose.length-1;i>=0;i--){
   const g=loose[i];if(g.rest)continue;
   g.vy-=G*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.z+=g.vz*dt;
   // The edge of the playable map is a hard boundary; no parcels are lost.
   if(g.x<-.49||g.x>world.W-.51){g.x=clamp(g.x,-.49,world.W-.51);g.vx*=-.18;}
   if(g.z<-.49||g.z>world.H-.51){g.z=clamp(g.z,-.49,world.H-.51);g.vz*=-.18;}
   const floor=height(g.x,g.z)+R;
   if(g.y>floor)continue;
   g.y=floor;
   if(g.vy<-.8){g.vy*=-.19;g.vx*=.62;g.vz*=.62;continue;}
   if(changeAt(g.x,g.z,1)){loose.splice(i,1);if(++landed%4===0)settleTerrain(900);continue;}
   // Roads / occupied spots catch loose soil without changing the structure.
   g.vx=g.vy=g.vz=0;g.rest=true;
  }
 }
 return {
  height,hasGround,vegetationCleared(x,z){return sandbox&&(excavated.has(world.idx(iv(x),iv(z)))||height(x,z)-baseHeight(x,z)<-.055);},cut,grade,held,excavator,backhoeFront,backhoeRear,loose,allowed,settleTerrain,
  resolution:fine?FINE_RESOLUTION:1,
  pressure(a,b,units=8){
   if(Math.hypot(a.x-b.x,a.z-b.z)<.25||!allowed(iv(a.x),iv(a.z))||!allowed(iv(b.x),iv(b.z)))return false;
   // Ordinary travel displaces a small fraction of one excavator parcel,
   // not an entire shovel load. Stop deepening wheel ruts once the
   // adjacent shoulder is raised; deliberate excavation remains unlimited.
   if(fine){
    if(height(b.x,b.z)-height(a.x,a.z)>.047)return false;
    const n=Math.max(1,Math.min(12,Math.round(units)));
    if(!fine.change(a.x,a.z,-1,allowed,onChange,undefined,n))return false;
    if(!fine.change(b.x,b.z,1,allowed,onChange,undefined,n)){
     fine.change(a.x,a.z,1,allowed,onChange,undefined,n);return false;
    }
    revision++;settleTerrain();return true;
   }
   if(height(b.x,b.z)-height(a.x,a.z)>.14)return false;
   if(!changeAt(a.x,a.z,-1,true))return false;
   if(!changeAt(b.x,b.z,1,true)){changeAt(a.x,a.z,1,true);return false;}
   settleTerrain();return true;
  },
  get amount(){return held.length;},get mounted(){return mounted;},get stand(){return stand;},get revision(){return revision;},
  setStand(s){if(!stand)stand=s;},
  hitch(p){
   if(!loaderAtStand(stand,p))return {ok:false,message:'Pare na vaga, de frente para a pá.'};
   if(mounted&&held.length)return {ok:false,message:'Esvazie a concha antes de desengatar.'};
   mounted=!mounted;return {ok:true,message:mounted?'Pá engatada.':'Pá deixada no pátio.'};
  },
  tick(dt,bucket,motion=ZERO_MOTION,digBucket=null,digMotion=ZERO_MOTION,extra=[]){
   if(!held.length&&!excavator.length&&!backhoeFront.length&&!backhoeRear.length&&!loose.length){carry=0;settleTerrain();return;}
   carry+=clamp(dt,0,.092);
   while(carry>=STEP){
    if(mounted&&held.length&&bucket)holdPhysics(STEP,bucket,motion,held);
   if(digBucket&&excavator.length)holdPhysics(STEP,digBucket,digMotion,excavator);
    for(const [frame,target,velocity] of extra)if(frame&&target.length)holdPhysics(STEP,frame,velocity??ZERO_MOTION,target);
    if(loose.length)fall(STEP);
    carry-=STEP;
    settleTerrain();
   }
  },
  dirtyRegions(){const list=[...dirtyRegions.values()].map(({x0,z0,x1,z1})=>({x:x0,z:z0,width:Math.max(1,x1-x0),depth:Math.max(1,z1-z0)}));dirtyRegions.clear();bounds=null;return list;},
  dirty(){
   if(!bounds)return null;
   dirtyRegions.clear();
   const {x0,z0,x1,z1}=bounds;bounds=null;
   // vertices live at half-cell positions.
   return {x:x0,z:z0,width:Math.max(1,x1-x0),depth:Math.max(1,z1-z0)};
  },
  snapshot:()=>({version:2,...(sandbox&&excavated.size?{excavatedCells:[...excavated].sort((a,b)=>a-b)}:{}),vertices:Array.from(vertices).sort((a,b)=>a[0]-b[0]),...(fine?fine.snapshot():{}),mounted,stand:stand?{...stand}:null,
   held:held.map(dumpGrain),...(excavator.length?{excavator:excavator.map(dumpGrain)}:{}),...(backhoeFront.length?{backhoeFront:backhoeFront.map(dumpGrain)}:{}),...(backhoeRear.length?{backhoeRear:backhoeRear.map(dumpGrain)}:{}),loose:loose.map(dumpGrain)})
 };
}
