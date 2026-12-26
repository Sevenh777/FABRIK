// Four subcells per axis inside each territorial cell. The persistent layer
// stores only edited shared vertices, with exact signed parcel accounting.
export const FINE_RESOLUTION=4;
export const FINE_PARCEL=4*FINE_RESOLUTION*FINE_RESOLUTION;
const R=FINE_RESOLUTION, S=1/R, EPS=1e-6, KERNEL_RADIUS=.54;
// Loose fill settles near 32 degrees; a fresh cut can retain steeper banks.
// This is a repose approximation, not a maximum depth or height of the world.
export const SOIL_REPOSE_SLOPE=.65,SOIL_CUT_SLOPE=1;
const SLOPE_VERSION=1;
const DIR=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
export function fineKey(x,z,resolution=R){
 return [Math.floor((x+.5)*resolution),Math.floor((z+.5)*resolution)].join(':');
}
export function fineCenter(x,z){
 return {x:(Math.floor((x+.5)*R)+.5)*S-.5,z:(Math.floor((z+.5)*R)+.5)*S-.5};
}
export function createFineEarth(world,raw,onDirty=()=>{}){
 const W=world.W*R+1,H=world.H*R+1,values=new Map(),pending=new Set(),overflow=new Set();
 const key=(x,z)=>z*W+x,at=(x,z)=>values.get(key(x,z))??0;
 const valid=(x,z)=>x>0&&z>0&&x<W-1&&z<H-1;
 const enqueue=(x,z)=>{
  if(valid(x,z))pending.add(key(x,z));
  for(const [u,v] of DIR)if(valid(x+u,z+v))pending.add(key(x+u,z+v));
 };
 const set=(x,z,n)=>{const k=key(x,z);if(n)values.set(k,n);else values.delete(k);onDirty(x*S,z*S);};
 const cellsAt=(i,j)=>{
  const x=i*S-.5,z=j*S-.5,a=[];
  for(const u of [-EPS,EPS])for(const v of [-EPS,EPS]){
   const cx=Math.round(x+u),cz=Math.round(z+v);
   if(!a.some(p=>p[0]===cx&&p[1]===cz))a.push([cx,cz]);
  }
  return a;
 };
 if(raw?.fineResolution===R&&Array.isArray(raw.fineVertices))for(const pair of raw.fineVertices.slice(0,W*H)){
  if(!Array.isArray(pair))continue;
  const [k,h]=pair,x=k%W,z=Math.floor(k/W);
  if(!Number.isSafeInteger(k)||!Number.isSafeInteger(h)||!h||!valid(x,z))continue;
  values.set(k,h);onDirty(x*S,z*S);if(raw.fineSlopeVersion!==SLOPE_VERSION||raw.finePending===true)enqueue(x,z);
 }
 function sample(x,z){
  if(!values.size||x<-.5||z<-.5||x>=world.W-.5||z>=world.H-.5)return 0;
  const u=(x+.5)*R,v=(z+.5)*R,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
  const h00=at(i,j),h10=at(i+1,j),h01=at(i,j+1),h11=at(i+1,j+1);
  return a+b<=1?(1-a-b)*h00+a*h10+b*h01:(a+b-1)*h11+(1-b)*h10+(1-a)*h01;
 }
 function hasCell(x,z){
  if(!values.size||x<0||z<0||x>=world.W||z>=world.H)return false;
  for(let j=z*R;j<=z*R+R;j++)for(let i=x*R;i<=x*R+R;i++)if(at(i,j))return true;
  return false;
 }
 function change(x,z,d,allowed,onCell=()=>{},vertexAllowed=()=>true,units=FINE_PARCEL){
  if((d!==1&&d!==-1)||!Number.isSafeInteger(units)||units<1||units>FINE_PARCEL)return false;
  const ix=(x+.5)*R,iz=(z+.5)*R,r=KERNEL_RADIUS*R,points=[],cache=new Map();
  const cellAllowed=(a,b)=>{
   const k=a+':'+b;if(!cache.has(k))cache.set(k,allowed(a,b));return cache.get(k);
  };
  if(!cellAllowed(Math.round(x),Math.round(z)))return false;
  let weight=0;
  // Require the neighboring cells of a shared vertex to be editable too.
  // This keeps a fine edit from undercutting a solid obstacle next to it.
  for(let j=Math.floor(iz-r);j<=Math.ceil(iz+r);j++)for(let i=Math.floor(ix-r);i<=Math.ceil(ix+r);i++){
   if(!valid(i,j))continue;
   const q=((i-ix)**2+(j-iz)**2)/(r*r);if(q>=1)continue;
   const wx=i*S-.5,wz=j*S-.5,neighbors=new Set();let clear=vertexAllowed(wx,wz);
   for(const a of [-EPS,EPS])for(const b of [-EPS,EPS]){
    const cx=Math.round(wx+a),cz=Math.round(wz+b);
    if(!cellAllowed(cx,cz))clear=false;
    neighbors.add(cx+':'+cz);
   }
   if(!clear)continue;
   const w=(1-q)**2;weight+=w;points.push({i,j,w,neighbors});
  }
  if(!points.length||weight<=0)return false;
  // Distribute exactly one existing parcel across the contact footprint.
  // Each fine vertex contributes 1/R² of its old-grid height volume.
  let remainder=units;
  for(const p of points){const n=p.w/weight*units;p.units=Math.floor(n);p.fraction=n-p.units;remainder-=p.units;}
  points.sort((a,b)=>b.fraction-a.fraction||a.j-b.j||a.i-b.i);
  for(let n=0;n<remainder;n++)points[n].units++;
  for(const p of points)if(!Number.isSafeInteger(at(p.i,p.j)+d*p.units))return false;
  const touched=new Set();
  for(const p of points)if(p.units){
   set(p.i,p.j,at(p.i,p.j)+d*p.units);
   enqueue(p.i,p.j);
   for(const c of p.neighbors)touched.add(c);
  }
  touched.add(Math.round(x)+':'+Math.round(z));
  for(const s of touched){const [a,b]=s.split(':').map(Number);onCell(a,b,d);}
  return true;
 }
 // Relax only work-induced slopes. Move signed integer height units from
 // high vertices to lower neighbors; equal vertex areas conserve volume.
 // Baseline differences are retained so old ramps and riverbeds do not
 // avalanche just because somebody works nearby.
 function settle({baseline,unit,allowed,onCell=()=>{},budget=1800}){
  if(!pending.size)return 0;
  const cache=new Map(),baseCache=new Map(),cellChanges=new Map();
  const baseAt=(x,z)=>{
   const k=key(x,z);if(!baseCache.has(k))baseCache.set(k,baseline(x*S-.5,z*S-.5));
   return baseCache.get(k);
  };
  const free=(x,z)=>{
   const k=key(x,z);if(!cache.has(k))cache.set(k,cellsAt(x,z).every(([a,b])=>allowed(a,b)));
   return cache.get(k);
  };
  const note=(x,z,d)=>{
   for(const [a,b] of cellsAt(x,z)){const k=a+':'+b,delta=cellChanges.get(k)??{a,b,d:0};delta.d+=d;cellChanges.set(k,delta);}
  };
  let processed=0,moved=0;
  while(pending.size&&processed++<budget){
   const k=pending.values().next().value;pending.delete(k);
   const x=k%W,z=Math.floor(k/W);if(!valid(x,z))continue;
   // Evaluate both downhill and uphill neighbors, since a fresh cut pulls
   // the exposed soil into itself, while a fresh fill spreads outward.
   for(const [u,v] of DIR){
    const a=x+u,b=z+v;if(!valid(a,b))continue;
    const h0=baseAt(x,z),h1=baseAt(a,b),n0=at(x,z),n1=at(a,b);
    const diff=h0-h1+(n0-n1)*unit;
    if(!Number.isFinite(diff)||Math.abs(diff)<unit*2)continue;
    const positive=diff>0,high=positive?n0:n1,low=positive?n1:n0;
    const limit=Math.max(Math.abs(h0-h1),S*Math.hypot(u,v)*(high>0?SOIL_REPOSE_SLOPE:SOIL_CUT_SLOPE));
    let amount=Math.floor((Math.abs(diff)-limit)/(2*unit)+1e-7);
    if(amount<1)continue;
    const sx=positive?x:a,sz=positive?z:b,dx=positive?a:x,dz=positive?b:z;
    // Do not excavate under obstacles as a side effect. Already deposited
    // soil can flow out of a newly occupied cell, and an old depression can
    // be restored toward its baseline without digging underneath a body.
    if(!free(sx,sz))amount=Math.min(amount,Math.max(0,high));
    if(!free(dx,dz)){
     if(high>0)overflow.add(key(sx,sz));
     amount=Math.min(amount,Math.max(0,-low));
    }
    if(amount<1||!Number.isSafeInteger(high-amount)||!Number.isSafeInteger(low+amount))continue;
    set(sx,sz,high-amount);set(dx,dz,low+amount);note(sx,sz,-amount);note(dx,dz,amount);
    enqueue(sx,sz);enqueue(dx,dz);moved+=amount;
   }
  }
  for(const p of cellChanges.values())onCell(p.a,p.b,Math.sign(p.d)||1);
  return moved;
 }
 // A pile confined by physical obstacles must not become a needle simply
 // because its neighboring ground cannot be edited. Convert unsupported
 // *added* soil into the same mobile parcels used by the bucket. They slide
 // across the edge and either land on free ground or remain recoverable on
 // the obstacle. Never remove pre-existing ground to do this.
 function spillOverflow({baseline,unit,allowed,onCell=()=>{},onLoose,limit=12}){
  if(pending.size||!overflow.size||limit<=0)return 0;
  const candidates=[],cache=new Map();
  const free=(x,z)=>{
   const k=key(x,z);if(!cache.has(k))cache.set(k,valid(x,z)&&cellsAt(x,z).every(([a,b])=>allowed(a,b)));
   return cache.get(k);
  };
  for(const k of overflow){
   const x=k%W,z=Math.floor(k/W),n=at(x,z);
   if(n<=0||!valid(x,z))continue;
   const wx=x*S-.5,wz=z*S-.5,base=baseline(wx,wz),h=base+n*unit;
   let best=null;
   for(const [u,v] of DIR){
    const a=x+u,b=z+v;
    if(!valid(a,b)||free(a,b))continue;
    const bx=a*S-.5,bz=b*S-.5,baseB=baseline(bx,bz),low=baseB+at(a,b)*unit;
    const repose=Math.max(Math.abs(base-baseB),S*Math.hypot(u,v)*SOIL_REPOSE_SLOPE);
    // Tolerate a compact bank against a solid obstacle, but release
    // unsupported slender peaks rather than accumulating them there.
    const excess=Math.min(n,Math.floor((h-low-repose-.38)/unit));
    if(excess>0&&(!best||excess>best.excess))best={x,z,a,b,h,excess};
   }
   if(best)candidates.push(best);
  }
  overflow.clear();candidates.sort((a,b)=>b.excess-a.excess||a.z-b.z||a.x-b.x);
  let count=0;
  for(const anchor of candidates){
   if(count>=limit)break;
   while(anchor.excess>0&&count<limit){
    const local=candidates.filter(p=>p.excess>0&&Math.hypot(p.x-anchor.x,p.z-anchor.z)<=6);
    let need=FINE_PARCEL;const withdrawal=[];
    for(const p of local){
     const take=Math.min(need,p.excess,Math.max(0,at(p.x,p.z)));if(!take)continue;
     withdrawal.push({p,take});need-=take;if(!need)break;
    }
    if(need)break;
    for(const {p,take} of withdrawal){
     set(p.x,p.z,at(p.x,p.z)-take);p.excess-=take;enqueue(p.x,p.z);
     for(const [x,z] of cellsAt(p.x,p.z))onCell(x,z,-1);
    }
    // Spawn one real parcel just beyond the unsupported edge.
    const dx=anchor.a-anchor.x,dz=anchor.b-anchor.z,len=Math.hypot(dx,dz);
    onLoose(anchor.a*S-.5,Math.max(baseline(anchor.a*S-.5,anchor.b*S-.5)+at(anchor.a,anchor.b)*unit+.05,baseline(anchor.x*S-.5,anchor.z*S-.5)+at(anchor.x,anchor.z)*unit+.05),anchor.b*S-.5,dx/len*.75,dz/len*.75);
    count++;
   }
  }
  if(count>=limit)for(const p of candidates)if(p.excess>0)overflow.add(key(p.x,p.z));
  return count;
 }
 return {sample,hasCell,change,settle,spillOverflow,get pending(){return pending.size||overflow.size;},get size(){return values.size;},snapshot:()=>({fineResolution:R,fineSlopeVersion:SLOPE_VERSION,...((pending.size||overflow.size)?{finePending:true}:{}),fineVertices:[...values].sort((a,b)=>a[0]-b[0])})};
}
