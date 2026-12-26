// Pure rendering data. The saved road, water, vegetation collision and bike ground are read-only.
const DIV=3,span=24;
const clamp=(x)=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function random(x,z,s){
 let n=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(s,1274126177);
 n=Math.imul(n^(n>>>13),1274126177);
 return ((n^(n>>>16))>>>0)/4294967295;
}
function noise(x,z,s){
 const a=Math.floor(x),b=Math.floor(z),u=ease(x-a),v=ease(z-b);
 return mix(mix(random(a,b,s),random(a+1,b,s),u),mix(random(a,b+1,s),random(a+1,b+1,s),u),v);
}
const rgb=(hex)=>[(hex>>>16)/255,((hex>>>8)&255)/255,(hex&255)/255];
const sand=rgb(0xa3875e),rut=rgb(0x735a40),shoulder=rgb(0x8f8458),hollow=rgb(0x70543c),grass=rgb(0x737a49),plank=rgb(0x876f51);
const lerpColor=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const tint=(a,k)=>a.map(v=>clamp(v*k));

export function buildRoadSurface(core){
 const plan=core.publicRoads;if(!plan?.spine.length)return [];
 const spine=new Set(plan.spine),{idx,coords}=core, chunks=new Map(), samples=new Map();
 for(const i of plan.nexusRoad??[])spine.add(i);
 // A normal road endpoint has a rounded nose that stops just short of a
 // building edge. Continue the same gravel shape to the new TIMBER gate,
 // clipped by the already validated road mask (no extra road cells).
 const timber=plan.timber,marker=plan.sites?.find(p=>p.id===3&&p.timber);
 const apron=marker&&timber?.approach.length===1?{
  x:marker.x,z:marker.z,dx:-(marker.timber.mirror===-1?-1:1)*1.5,dz:timber.gate.z-marker.z
 }:null;
 function sample(x,z,cache=true){
  const k=Math.round((x+.5)*DIV)+1024*Math.round((z+.5)*DIV);if(cache&&samples.has(k))return samples.get(k);
  let best=Infinity,axis=0;
  for(let j=Math.floor(z)-1;j<=Math.ceil(z)+1;j++)for(let i=Math.floor(x)-1;i<=Math.ceil(x)+1;i++){
   if(!spine.has(idx(i,j)))continue;
   const dot=(x-i)**2+(z-j)**2;
   if(dot<best){best=dot;}
   if(spine.has(idx(i+1,j))){
    const d=(x-i-clamp(x-i))**2+(z-j)**2;
    if(d<=best){best=d;axis=0;}
   }
   if(spine.has(idx(i,j+1))){
    const d=(x-i)**2+(z-j-clamp(z-j))**2;
    if(d<best){best=d;axis=1;}
   }
  }
  if(apron&&Math.abs(x-apron.x)<3&&Math.abs(z-apron.z)<3){
   const {x:sx,z:sz,dx,dz}=apron;
   const t=clamp(((x-sx)*dx+(z-sz)*dz)/(dx*dx+dz*dz));
   const d=(x-sx-t*dx)**2+(z-sz-t*dz)**2;
   if(d<best){best=d;axis=0;}
  }
  const distance=Math.sqrt(best), width=1.26+.15*noise(x*.47,z*.47,31)+.06*noise(x*1.43,z*1.43,37);
  const waviness=.008*noise(x*.62,z*.62,18)+.008*noise(x*.28,z*.28,19);
  const laneCenter=.57+.11*(noise(x*.7,z*.7,16)-.5);
  const tracks=1-ease((Math.abs(distance-laneCenter)-.02)/.22);
  // Sparse shallow hollows. Per-patch seeds keep them irregular and avoid a repeated grid motif.
  const a=Math.floor(x/2.8),b=Math.floor(z/2.8),roll=random(a,b,501);
  let depression=0,rim=0;
  if(roll<.33&&distance<.89){
   const px=(a+.2+.6*random(a,b,502))*2.8,pz=(b+.2+.6*random(a,b,503))*2.8;
   const rr=Math.hypot((x-px)/(.29+.32*random(a,b,504)),(z-pz)/(.25+.31*random(a,b,505)));
   depression=(1-ease(rr))*ease((.89-distance)/.22);
   rim=(1-ease(Math.abs(rr-.91)/.18))*ease((.89-distance)/.22);
  }
  const edge=ease((distance-1.04)/.31);
  const lift= .016+waviness+.009*(1-ease(distance/1.4))-.006*tracks;
  const y=Math.max(.007,lift-.027*depression);
  let color=tint(lerpColor(lerpColor(sand,rut,.35*tracks),shoulder,.75*edge),
   .91+.16*noise(x*1.8,z*1.8,81)+.09*noise(x*.33,z*.33,84)+rim*.13);
  color=lerpColor(color,hollow,.77*depression);
  const s={x,z,y,color,axis,gap:width-distance,distance,depression};
  if(cache)samples.set(k,s);return s;
 }
 function mesh(x,z){
  const k=Math.floor(x/span)+':'+Math.floor(z/span);let c=chunks.get(k);
  if(!c)chunks.set(k,c={points:[],colors:[],uv:[],tri:[],pool:new Map()});
  return c;
 }
 function vertex(c,p,w,face=0){
  const k=p.x+':'+p.y+':'+p.z+':'+w+':'+face,i=c.pool.get(k);
  if(i!==undefined)return i;
  const n=c.points.length/3;c.pool.set(k,n);
  c.points.push(p.x,p.y,p.z);c.uv.push(p.x*1.31,p.z*1.31);
  const tone=w==='grass'?p.color:w? tint(plank,.77+.16*noise(p.x*2.7,p.z*2.7,72)+.12*(Math.round(4*(p.axis?p.z:p.x))%2===0)):p.color;
  c.colors.push(...tone);return n;
 }
 function lerpVertex(a,b){
  const t=a.gap/(a.gap-b.gap),x=mix(a.x,b.x,t),z=mix(a.z,b.z,t);
  return {x,z,y:mix(a.y,b.y,t),axis:t<.5?a.axis:b.axis,color:lerpColor(a.color,b.color,t),gap:0};
 }
 function surface(c,v,wet){
  const p=[];for(let i=0;i<3;i++){
   const a=v[i],b=v[(i+1)%3];
   if(a.gap>=0)p.push(a);
   if((a.gap>=0)!==(b.gap>=0))p.push(lerpVertex(a,b));
  }
  if(p.length<3)return;
  const a=vertex(c,p[0],wet);
  for(let i=1;i<p.length-1;i++){
   const b=vertex(c,p[i],wet),d=vertex(c,p[i+1],wet);if(a!==b&&b!==d&&a!==d)c.tri.push(a,b,d);
  }
 }
 for(let i=0;i<plan.mask.length;i++){
  if(!plan.mask[i])continue;
  const {x,z}=coords(i),wet=!!core.waterAt(i),c=mesh(x,z);
  const pts=[];
  for(let dz=0;dz<=DIV;dz++)for(let dx=0;dx<=DIV;dx++)pts.push(sample(x-.5+dx/DIV,z-.5+dz/DIV));
  for(let dz=0;dz<DIV;dz++)for(let dx=0;dx<DIV;dx++){
   const a=dx+dz*(DIV+1),b=a+DIV+1;
   surface(c,[pts[a],pts[b],pts[a+1]],wet);
   surface(c,[pts[a+1],pts[b],pts[b+1]],wet);
  }
  if(wet||random(x,z,93)>.29)continue;
  const px=x+(random(x,z,94)-.5)*.7,pz=z+(random(x,z,95)-.5)*.7,p=sample(px,pz,false);
  if(p.distance<1.1||p.distance>1.43||p.gap<-.08||p.gap>.23)continue;
  for(let n=0;n<3;n++){
   const angle=random(x,z,101+n)*Math.PI*2,dx=Math.cos(angle)*.036,dz=Math.sin(angle)*.036;
   const color=tint(grass,.84+random(x,z,123+n)*.25),height=.055+random(x,z,151+n)*.09;
   const blade=[{x:px-dx,y:.013,z:pz-dz,color},{x:px+dx,y:.013,z:pz+dz,color},
    {x:px+dx*1.58,y:.013+height,z:pz+dz*1.58,color}];
   c.tri.push(...blade.map(p=>vertex(c,p,'grass')), ...[blade[0],blade[2],blade[1]].map(p=>vertex(c,p,'grass',1)));
  }
 }
 return [...chunks.values()].filter(c=>c.tri.length).map(({pool,...c})=>c);
}
export function roadGrain(size=64){
 const data=new Uint8Array(size*size*4);
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const i=(z*size+x)*4,roll=random(x,z,45);
  const n=Math.round(226+25*roll-(roll<.085?35*random(x,z,49):0));
  data.set([n,n,n,255],i);
 }
 return data;
}
