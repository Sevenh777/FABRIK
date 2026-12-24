import {fineKey} from './fine-earth-001.js?v=004';
// Shared contact sampling for earthmoving tools. Work depends on the actual
// swept cutting edge, rather than the machine's joint angle or cell center.
export const CONTACT_MARGIN=.16;
export function soilContacts(height,from,to,{margin=CONTACT_MARGIN,ignore=()=>false,resolution=1}={}){
 const cells=new Map();
 for(let i=0;i<to.length;i++){
  const b=to[i],a=from?.[i]??b;
  const steps=Math.max(1,Math.min(12,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.14)));
  for(let j=0;j<=steps;j++){
   const t=j/steps,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;
   const gap=y-height(x,z),cx=Math.round(x),cz=Math.round(z);
   if(gap>margin||ignore(x,z,cx,cz))continue;
   const k=resolution>1?fineKey(x,z,resolution):cx+':'+cz,previous=cells.get(k);
   if(!previous||gap<previous.gap)cells.set(k,{x,z,y,cx,cz,gap});
  }
 }
 return [...cells.values()].sort((a,b)=>a.gap-b.gap);
}
export function collectSoil(earth,from,to,{limit=9,excavator=false,margin=CONTACT_MARGIN,ignore}={}){
 // Keep the physical edge tolerance for both meshes; a high-resolution
 // surface can still sit between the sampled teeth of a wide tool.
 const cells=soilContacts(earth.height,from,to,{margin,ignore,resolution:earth.resolution??1});
 if(!cells.length){
  const blocked=ignore&&soilContacts(earth.height,from,to,{margin,resolution:earth.resolution??1}).length>0;
  return {gained:0,contact:!!blocked,reason:blocked?'protected':'air'};
 }
 let gained=0,free=false;
 // Recheck contact after every parcel. A motionless edge cannot continue
 // digging once its local soil level has dropped away from that edge.
 for(let pass=0;gained<limit&&pass<limit;pass++){
  let any=false;
  for(const p of cells){
   if(gained>=limit)break;
   if(p.y-earth.height(p.x,p.z)>margin)continue;
   free||=earth.allowed(p.cx,p.cz);
   const n=earth.cut(p.x,p.z,1,excavator,ignore?(x,z)=>!ignore(x,z,Math.round(x),Math.round(z)):undefined);
   if(n){gained+=n;any=true;}
  }
  if(!any)break;
 }
 return {gained,contact:true,reason:gained?'cut':free?'noBite':'protected'};
}
