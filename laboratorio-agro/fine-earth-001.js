// Four subcells per axis inside each territorial cell. The persistent layer
// stores only edited shared vertices, with exact signed parcel accounting.
export const FINE_RESOLUTION=4;
export const FINE_PARCEL=4*FINE_RESOLUTION*FINE_RESOLUTION;
const R=FINE_RESOLUTION, S=1/R, EPS=1e-6, KERNEL_RADIUS=.54;
export function fineKey(x,z,resolution=R){
 return [Math.floor((x+.5)*resolution),Math.floor((z+.5)*resolution)].join(':');
}
export function fineCenter(x,z){
 return {x:(Math.floor((x+.5)*R)+.5)*S-.5,z:(Math.floor((z+.5)*R)+.5)*S-.5};
}
export function createFineEarth(world,raw,onDirty=()=>{}){
 const W=world.W*R+1,H=world.H*R+1,values=new Map();
 const key=(x,z)=>z*W+x,at=(x,z)=>values.get(key(x,z))??0;
 const valid=(x,z)=>x>0&&z>0&&x<W-1&&z<H-1;
 if(raw?.fineResolution===R&&Array.isArray(raw.fineVertices))for(const pair of raw.fineVertices.slice(0,W*H)){
  if(!Array.isArray(pair))continue;
  const [k,h]=pair,x=k%W,z=Math.floor(k/W);
  if(!Number.isSafeInteger(k)||!Number.isSafeInteger(h)||!h||!valid(x,z))continue;
  values.set(k,h);onDirty(x*S,z*S);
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
 function change(x,z,d,allowed,onCell=()=>{}){
  if(d!==1&&d!==-1)return false;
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
   const wx=i*S-.5,wz=j*S-.5,neighbors=new Set();let clear=true;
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
  let remainder=FINE_PARCEL;
  for(const p of points){const n=p.w/weight*FINE_PARCEL;p.units=Math.floor(n);p.fraction=n-p.units;remainder-=p.units;}
  points.sort((a,b)=>b.fraction-a.fraction||a.j-b.j||a.i-b.i);
  for(let n=0;n<remainder;n++)points[n].units++;
  for(const p of points)if(!Number.isSafeInteger(at(p.i,p.j)+d*p.units))return false;
  const touched=new Set();
  for(const p of points)if(p.units){
   const k=key(p.i,p.j),value=at(p.i,p.j)+d*p.units;
   if(value)values.set(k,value);else values.delete(k);
   onDirty(p.i*S,p.j*S);
   for(const c of p.neighbors)touched.add(c);
  }
  touched.add(Math.round(x)+':'+Math.round(z));
  for(const s of touched){const [a,b]=s.split(':').map(Number);onCell(a,b,d);}
  return true;
 }
 return {sample,hasCell,change,get size(){return values.size;},snapshot:()=>({fineResolution:R,fineVertices:[...values].sort((a,b)=>a[0]-b[0])})};
}
