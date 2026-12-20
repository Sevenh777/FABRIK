// Local +Z faces the road. Select a clear roadside lot without moving the field or road.
export const ARRIVAL_SECONDS=10;
const clamp=(n)=>Math.max(0,Math.min(1,n));
const ease=(n)=>{const t=clamp(n);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
export const freshArrival=(saved,locked=false)=>locked?null:!saved?'cinematic':
 ['cinematic','house','farm'].includes(saved.arrival)?saved.arrival:null;
export const doorstep={x:-.52,z:3.7};
export const doorCenter={x:0,z:1.72};
export const muralPoint={x:.34,z:-.87};
export function localPoint(site,x,z){
 return {x:site.x+x*site.c+z*site.s,z:site.z-x*site.s+z*site.c};
}
export function worldPoint(site,x,z){
 const dx=x-site.x,dz=z-site.z;
 return {x:dx*site.c-dz*site.s,z:dx*site.s+dz*site.c};
}
export function insideHouse(site,x,z){
 const p=worldPoint(site,x,z);return Math.abs(p.x)<1.76&&Math.abs(p.z)<1.49;
}
export function houseBlocks(site,x,z,vehicles=false){
 const p=worldPoint(site,x,z),a=Math.abs(p.x);
 const exterior=a<2.12&&p.z> -1.99&&p.z<2.62;
 const wreck=p.x> -4.45&&p.x< -1.06&&p.z>1.85&&p.z<3.41;
 if(vehicles)return exterior||wreck;
 return wreck||(Math.abs(a-1.21)<.14&&Math.abs(p.z-2.52)<.15)||(a<2.03&&p.z> -1.94&&p.z<1.94&&
 (a>1.73||p.z< -1.56||(p.z>1.48&&a>.43)||(p.x< -1&&p.z< -.12)||(p.x>.8&&p.z< -.89)));
}
export function chooseHome(spawn,road,available,walkable){
 const out=[];
 for(let dz=-11;dz<=11;dz++)for(let dx=-11;dx<=11;dx++){
  const r={x:spawn.x+dx,z:spawn.z+dz};
  if(!road(r.x,r.z))continue;
  for(const [s,c,yaw] of [[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]]){
   const site={x:r.x-6*s,z:r.z-6*c,s,c,yaw};
   const at=(x,z,fn)=>{const p=localPoint(site,x,z);return fn(Math.round(p.x),Math.round(p.z));};
   // Straight road for the approach; the last metres peel into a dirt pullout.
   if(![-11,-9,-7,-5,-3,-1].every(x=>at(x,6,road)))continue;
   let ok=true;
   for(let z=-2;z<=4&&ok;z++)for(let x=-5;x<=2&&ok;x++){
    if(z<2&&x<-2)continue;
    ok=at(x,z,(a,b)=>!road(a,b)&&available(a,b));
   }
   if(!ok)continue;
   // Check the full body corridor, not just the wheels' centreline.
   for(let x=-11;x<=-2.5&&ok;x+=.5){
    const z=truckPathZ(x);
    for(const dx of [-1.5,0,1.5])for(const dz of [-.8,0,.8])ok=ok&&at(x+dx,z+dz,(a,b)=>road(a,b)||available(a,b));
   }
   if(!ok||!at(0,4,walkable)||!at(0,5,walkable))continue;
   out.push({site,score:Math.hypot(site.x-spawn.x,site.z-spawn.z)+Math.hypot(r.x-spawn.x,r.z-spawn.z)*.2});
  }
 }
 return out.sort((a,b)=>a.score-b.score)[0]?.site??null;
}
const truckPathZ=x=>mix(6,2.65,ease((x+9)/6.3));
export function arrivalFrame(t){
 const x=mix(-11,-2.72,1-Math.pow(1-clamp(t/4.2),1.48)),z=truckPathZ(x);
 const yaw=Math.atan2(.08,truckPathZ(x+.04)-truckPathZ(x-.04));
 const door=1.11*(ease((t-4.84)/.42)-ease((t-6.17)/.35));
 const step=ease((t-5.02)/1.13);
 const bumper=ease((t-6.76)/.5),hood=ease((t-7.08)/.33),cap=ease((t-7.36)/1.35);
 return {x,z,yaw,door,bumper,hood,cap,step,person:t>=5&&t<10,shake:(1-ease(t/4.2))*.022*Math.sin(t*19),
  cameraBlend:ease((t-3.55)/2.1),done:t>=ARRIVAL_SECONDS};
}
