// Local +Z faces the road. Select a clear roadside lot without moving the field or road.
export const ARRIVAL_SECONDS=19;
const clamp=(n)=>Math.max(0,Math.min(1,n));
export const ARRIVAL_STOP=6.1, ARRIVAL_EXIT=8.15, ARRIVAL_BUMPER=11.45, ARRIVAL_HOOD=12.65, ARRIVAL_CAP=14.15;
const ease=(n)=>{const t=clamp(n);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
export const freshArrival=(saved,locked=false)=>locked?null:!saved?'cinematic':
 ['cinematic','house','farm'].includes(saved.arrival)?saved.arrival:null;
export const doorstep={x:-.52,z:3.7};
export const doorCenter={x:0,z:1.72};
export const muralPoint={x:.34,z:-.87};
// Medidas compartilhadas entre o modelo e as colisões da cabana.
export const CABIN=Object.freeze({floor:.30,back:-1.56,
 porch:{x0:-.62,x1:1.25,z1:2.30},steps:{x0:-.42,x1:.62,tread:.17},
 hearth:{x:1.42,z:.12},barrel:{x:1.58,z:2.08,r:.20},stump:{x:1.80,z:2.60,r:.17}});
export const HOME_INTERACTIONS=Object.freeze({tools:{x:.10,z:-1.53,y:1.40,r:1.10},seeds:{x:1.30,z:.88,y:.77,r:1.02}});
export function introKit(saved,stage){return {tools:stage==='farm'||saved?.tools===true,seeds:stage==='farm'||saved?.tools===true&&saved?.seeds===true};}
export function introTarget(site,pose,kit){
 if(!insideHouse(site,pose.x,pose.z))return {id:'door',point:localPoint(site,doorCenter.x,doorCenter.z),y:1.35,ready:false};
 const id=kit.tools?'seeds':'tools',o=HOME_INTERACTIONS[id],point=localPoint(site,o.x,o.z);
 return {id,point,y:o.y,ready:Math.hypot(point.x-pose.x,point.z-pose.z)<=o.r};
}
export function localPoint(site,x,z){
 return {x:site.x+x*site.c+z*site.s,z:site.z-x*site.s+z*site.c};
}
export function worldPoint(site,x,z){
 const dx=x-site.x,dz=z-site.z;
 return {x:dx*site.c-dz*site.s,z:dx*site.s+dz*site.c};
}
export function insideHouse(site,x,z){
 const p=worldPoint(site,x,z);return Math.abs(p.x)<1.76&&p.z>CABIN.back-.01&&p.z<1.49;
}
// Altura do piso sob os pés: chão, degraus, varanda e casa, sem saltos na câmera.
export function houseFloor(site,x,z){
 const p=worldPoint(site,x,z),{floor,porch,steps}=CABIN;
 if(Math.abs(p.x)<=1.95&&Math.abs(p.z)<=1.79)return floor;
 if(p.z<0)return 0;
 if(p.z<=porch.z1&&p.x>=porch.x0&&p.x<=porch.x1)return floor;
 const side=clamp((Math.min(p.x-steps.x0,steps.x1-p.x)+.14)/.14);
 return p.z>porch.z1?floor*side*clamp(1-(p.z-porch.z1)/(steps.tread*2+.10)):0;
}
export function houseBlocks(site,x,z,vehicles=false){
 const p=worldPoint(site,x,z),a=Math.abs(p.x);
 const exterior=a<2.12&&p.z> -1.99&&p.z<2.62;
 const wreck=p.x> -4.45&&p.x< -1.06&&p.z>1.85&&p.z<3.41;
 if(vehicles)return exterior||wreck;
 const {porch,steps,barrel,stump}=CABIN,round=(o,r)=>Math.hypot(p.x-o.x,p.z-o.z)<o.r+r;
 // Bordas da varanda: só os degraus dão acesso. Pilares ficam dentro dessa faixa.
 const edge=p.z>1.72&&p.z<porch.z1+.08&&(Math.abs(p.x-porch.x0)<.09||Math.abs(p.x-porch.x1)<.09||
  (p.z>porch.z1-.08&&p.x>porch.x0&&p.x<porch.x1&&(p.x<steps.x0||p.x>steps.x1)));
 const hearth=p.x>1.10&&Math.abs(p.z-CABIN.hearth.z)<.36;
 return wreck||edge||round(barrel,.10)||round(stump,.08)||(a<2.03&&p.z> -1.94&&p.z<1.94&&
 (a>1.73||hearth||p.z<CABIN.back||(p.z>1.48&&a>.43)||(p.x< -1&&p.z< -.12)||(p.x>.8&&p.z< -.89)||(p.x>1.02&&p.x<1.61&&p.z>-.88&&p.z<-.26)||(p.x>.91&&p.z>.48&&p.z<1.35)));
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
 const drive=clamp(t/ARRIVAL_STOP);
 // The scene opens mid-drive: continuous road speed, then a measured stop.
 const x=mix(-11,-2.72,1-(1-drive)**1.6),z=truckPathZ(x);
 const yaw=Math.atan2(.08,truckPathZ(x+.04)-truckPathZ(x-.04));
 const door=1.15*(ease((t-7.42)/.72)-ease((t-10.22)/.56));
 const step=ease((t-ARRIVAL_EXIT)/2.05);
 const fall=clamp((t-ARRIVAL_BUMPER)/.57),bumper=fall**2;
 const hoodAge=Math.max(0,t-ARRIVAL_HOOD);
 const hood=hoodAge<=.36?ease(hoodAge/.36):
  .72+.28*Math.exp(-(hoodAge-.36)*3.25)*Math.cos((hoodAge-.36)*16);
 const roll=clamp((t-ARRIVAL_CAP)/2.58),cap=1-(1-roll)**1.65;
 const motor=1-ease((t-6.2)/1.37);
 const rattle=motor*(.017*Math.sin(t*15.2)+.011*Math.sin(t*21.6));
 const bob=motor*(.012+.011*Math.sin(t*17.1))+Math.sin(ease((t-5.75)/.71)*Math.PI)**2*.014;
 return {x,z,yaw,drive,door,bumper,hood,cap,step,person:t>=ARRIVAL_EXIT&&t<ARRIVAL_SECONDS,driver:t<ARRIVAL_EXIT,
  motor,rattle,bob,steer:(Math.PI/2-yaw)*.52,lookBack:ease((t-10.56)/.62),
  cameraBlend:ease((t-4.65)/4.65),push:ease((t-10.84)/6.2),done:t>=ARRIVAL_SECONDS};
}
export function arrivalCamera(f,aspect){
 const b=f.cameraBlend, p=f.push;
 // Overhead road-tracking shot descends onto the front wing and stays for the breakdown.
 const lookX=f.x+mix(.13,.49,b)+.58*p,lookZ=mix(f.z,2.36,b);
 const x=f.x+mix(-1.4,4.8,b)-.43*p,z=mix(f.z+2.12,6.29,b)-.81*p;
 const narrow=Math.max(1,Math.min(2.4,.92/aspect));
 const back=1+(narrow-1)*mix(.54,.88,b);
 return {x:lookX+(x-lookX)*back,z:lookZ+(z-lookZ)*back,
  y:mix(7.45,3.01,b)-.33*p+(narrow-1)*mix(2.65,1.14,b)+Math.sin(Math.PI*b)*1.75,
  lookX,lookZ,lookY:mix(.48,.79,b)};
}
