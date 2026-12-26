import {solveBucketLinkage} from './bucket-linkage-001.js?v=001';
import {SET7_NAMES} from './set7-identity-001.js?v=001';
import {collectSoil} from './soil-contact-001.js?v=004';
export const EXCAVATOR={name:SET7_NAMES.excavator,width:1.17,nose:1.59,tail:1.57};
export const BOOM=1.85,STICK=1.47,BASE=Object.freeze({x:.19,y:1.13,z:.45});
export const BUCKET_DROP=.43;
export const BUCKET_SHELL=[[-.15,.46],[-.20,.38],[-.19,.22],[-.14,.07],[-.05,-.027],[.25,-.028],[.438,-.022],[.438,.022],[.24,.033],[-.03,.044],[-.10,.118],[-.126,.255],[-.128,.417]];
export const BUCKET_TEETH=[[.39,.034],[.475,.041],[.526,.001],[.49,-.029],[.394,-.011]];
export const BOOM_PROFILE=[[-.155,-.148],[-.16,.108],[.307,.268],[.592,.289],[1.657,.138],[1.888,.112],[1.97,.054],[1.94,-.095],[1.844,-.144],[.91,-.047],[.54,-.038],[.22,-.17]];
export const STICK_PROFILE=[[-.127,-.11],[-.155,.089],[.11,.173],[.28,.147],[1.287,.083],[1.487,.139],[1.566,.035],[1.519,-.11],[1.361,-.101],[.297,-.102]];
export const DIG=Object.freeze({swing:0,boom:-.45,stick:1.88,tilt:-.04});
export const PARK=Object.freeze({swing:0,boom:-.87,stick:2.12,tilt:-.56});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
// The bucket cylinder moves the bucket relative to the dipper, not
// relative to the horizon. Keep tilt (absolute pitch) in old saves and
// derive it from the independently controlled joint angle.
export const BUCKET_CURL_MIN=-.51,BUCKET_CURL_MAX=2.73;
export const excavatorCurl=a=>a.boom+a.stick+a.tilt;
// Fixed-length rocker and connecting link, solving the planar four-bar
// from the actual bucket lug and the fixed dipper pivot. Lengths in cells.
export const BUCKET_LINK=Object.freeze({stick:STICK,drop:BUCKET_DROP,pivotY:.16,pivotZ:STICK-.42,lugY:.34,lugZ:-.12,rocker:.34,link:.33});
export const excavatorBucketLinkage=curl=>solveBucketLinkage(curl,BUCKET_LINK);
const atCurl=(a,c)=>({...a,tilt:c-a.boom-a.stick});
function clampArm(raw,defaults=PARK){
 const f=(k,a,b)=>Number.isFinite(raw?.[k])?clamp(raw[k],a,b):defaults[k];
 const a={swing:f('swing',-Math.PI,Math.PI),boom:f('boom',-1.38,.48),stick:f('stick',.36,2.53),tilt:Number.isFinite(raw?.tilt)?raw.tilt:defaults.tilt};
 return atCurl(a,clamp(excavatorCurl(a),BUCKET_CURL_MIN,BUCKET_CURL_MAX));
}
// Profiles are shared with the mesh. In the hinge plane both solids overlap in X.
function clipEnd(poly,end){
 const result=[];
 let a=poly.at(-1);
 for(const b of poly){
  if((a[0]<=end)!==(b[0]<=end))result.push([end,a[1]+(b[1]-a[1])*(end-a[0])/(b[0]-a[0])]);
  if(b[0]<=end)result.push(b);
  a=b;
 }
 return result;
}
const armFace=clipEnd(STICK_PROFILE,STICK-.16); // The pin and mounting ears share the hinge by design.
const lip=[[.357,-.0055],[.439,-.0055],[.439,.0475],[.357,.0475]];
const shapes=[BUCKET_SHELL,BUCKET_TEETH,lip];
const cross=(ax,ay,bx,by)=>ax*by-ay*bx;
function inside(z,y,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[j],[c,d]=poly[i];
  if((b>y)!==(d>y)&&z<a+(c-a)*(y-b)/(d-b))hit=!hit;
 }
 return hit;
}
// Fixed-size scratch buffers: no temporary meshes or per-contact allocations.
const polyZ=new Float64Array(BUCKET_SHELL.length),polyY=new Float64Array(BUCKET_SHELL.length);
function overlaps(mesh,against,c,s,z0,y0){
 let lo=Infinity,hi=-Infinity;
 for(let i=0;i<mesh.length;i++){
  const [z,y]=mesh[i];
  polyZ[i]=z0-c*z+s*(y-BUCKET_DROP);polyY[i]=y0+s*z+c*(y-BUCKET_DROP);
  lo=Math.min(lo,polyZ[i]);hi=Math.max(hi,polyZ[i]);
 }
 let insideBucket=false;
 for(let i=0,j=mesh.length-1;i<mesh.length;j=i++){
  const az=polyZ[j],ay=polyY[j],bz=polyZ[i],by=polyY[i];
  if(inside(bz,by,against))return true;
  const dz=bz-az,dy=by-ay;
  for(let u=0,v=against.length-1;u<against.length;v=u++){
   const [cx,cy]=against[v],[dx,ey]=against[u];
   if(Math.max(cx,dx)<lo||Math.min(cx,dx)>hi)continue;
   const ez=dx-cx,eh=ey-cy,det=cross(dz,dy,ez,eh);
   if(Math.abs(det)<1e-10)continue;
   const t=cross(cx-az,cy-ay,ez,eh)/det,f=cross(cx-az,cy-ay,dz,dy)/det;
   if(t>=0&&t<=1&&f>=0&&f<=1)return true;
  }
  const [z,y]=against[0];
  if((ay>y)!==(by>y)&&z<az+dz*(y-ay)/dy)insideBucket=!insideBucket;
 }
 return insideBucket;
}
export function excavatorArmContact(arm){
 const d=arm.boom+arm.stick+arm.tilt,c=Math.cos(d),s=-Math.sin(d);
 const o=arm.boom+arm.tilt,cb=Math.cos(o),sb=-Math.sin(o);
 const z=BOOM+STICK*Math.cos(arm.stick),y=-STICK*Math.sin(arm.stick);
 for(const p of shapes)
  if(overlaps(p,armFace,c,s,STICK,0)||overlaps(p,BOOM_PROFILE,cb,sb,z,y))return true;
 return false;
}
export function excavatorArm(raw,defaults=PARK){
 const a=clampArm(raw,defaults);
 if(!excavatorArmContact(a))return a;
 // Old save poses can predate mechanical stops. Find the closest safe
 // hinge rotation without moving the other joints unless necessary.
 const curl=excavatorCurl(a);
 for(let i=1;i<=84;i++)for(const dir of [1,-1]){
  const q=atCurl(a,clamp(curl+dir*i*.04,BUCKET_CURL_MIN,BUCKET_CURL_MAX));
  if(!excavatorArmContact(q))return q;
 }
 return {...PARK,swing:a.swing};
}
const joints=['boom','stick','curl'];
function jointPose(a){return {swing:a.swing,boom:a.boom,stick:a.stick,curl:excavatorCurl(a)};}
function armPose(q){return {swing:q.swing,boom:q.boom,stick:q.stick,tilt:q.curl-q.boom-q.stick};}
export function stepExcavatorArm(from,raw){
 const target=clampArm(raw),start=jointPose(from),end=jointPose(target),a={...start,swing:target.swing};
 const n=Math.ceil(Math.max(...joints.map(k=>Math.abs(end[k]-start[k])))/.045);
 let stop=Math.abs(excavatorCurl(raw)-excavatorCurl(target))>1e-6;
 for(let i=1;i<=n;i++){
  const old={...a},desired=Object.fromEntries(joints.map(k=>[k,start[k]+(end[k]-start[k])*i/n]));
  Object.assign(a,desired);
  if(!excavatorArmContact(armPose(a)))continue;
  stop=true;Object.assign(a,old);
  for(const k of joints){
   const prev=a[k],next=desired[k];a[k]=next;
   if(excavatorArmContact(armPose(a))){
    let lo=0,hi=1;
    for(let j=0;j<7;j++){const m=(lo+hi)*.5;a[k]=prev+(next-prev)*m;if(excavatorArmContact(armPose(a)))hi=m;else lo=m;}
    a[k]=prev+(next-prev)*lo;
   }
  }
  break;
 }
 return {arm:armPose(a),stop};
}
export function excavatorTip(p,arm,ground=0,lateral=0,depth=.43,localY=0){
 const {swing,boom,stick,tilt}=arm,d=boom+stick;
 const tz=BASE.z+BOOM*Math.cos(boom)+STICK*Math.cos(d)-depth*Math.cos(tilt)+(BUCKET_DROP-localY)*Math.sin(tilt);
 const ty=BASE.y-BOOM*Math.sin(boom)-STICK*Math.sin(d)-(BUCKET_DROP-localY)*Math.cos(tilt)-depth*Math.sin(tilt);
 const rx=p.pitch??0,rz=p.roll??0,cy=Math.cos(p.yaw),sy=Math.sin(p.yaw);
 const bx=(BASE.x-lateral)*Math.cos(swing)+tz*Math.sin(swing),bz=tz*Math.cos(swing)-(BASE.x-lateral)*Math.sin(swing);
 const x=bx*Math.cos(rz)-ty*Math.sin(rz),ry=ty*Math.cos(rz)+bx*Math.sin(rz);
 const y=ry*Math.cos(rx)-bz*Math.sin(rx),z=ry*Math.sin(rx)+bz*Math.cos(rx);
 return {x:p.x+x*cy+z*sy,z:p.z-x*sy+z*cy,y:ground+y};
}
// Actual five teeth on the procedural model, not just the .43 m cutting
// edge reference. The bucket's physical tip extends to local z=.526.
export function excavatorTeeth(p,arm,ground=p.ground??0){
 return [-.382,-.191,0,.191,.382].map(x=>excavatorTip(p,arm,ground,x,.526,.001));
}
export function excavatorContactGap(points,height){
 let gap=Infinity;
 for(const q of points)gap=Math.min(gap,q.y-height(q.x,q.z));
 return gap;
}
function underTracks(p,x,z,fine=false){
 const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw),u=Math.abs(dx*c-dz*s),v=Math.abs(dx*s+dz*c);
 if(!fine)return u<EXCAVATOR.width+.04&&v<EXCAVATOR.nose+.04;
 // Actual two track belts (.84 +/- .27) and center undercarriage.
 // The space between them, in front of the center frame, is not a solid
 // rectangular cell. Cutting vertices remain outside real track supports.
 return (u>=.55&&u<=1.14&&v<=1.48)||(u<=.85&&v<=.70);
}
// The lower corners and full cutting edge also make contact on slopes
// where none of the five tooth tips happen to land on the high cell.
export function excavatorEdge(p,arm){
 const points=excavatorTeeth(p,arm);
 for(const lateral of [-.51,-.255,0,.255,.51]){
  points.push(excavatorTip(p,arm,p.ground??0,lateral,.438,-.022));
  points.push(excavatorTip(p,arm,p.ground??0,lateral,.25,-.028));
 }
 return points;
}
export function excavatorDig(earth,p,from,to,{manual=false,pressure=false,limit=manual?16:9}={}){
 if(!manual&&!pressure)return {gained:0,contact:false,reason:'idle'};
 // An actively opening mouth directed steeply down is dumping, not cutting.
 // A slightly open or steeply inclined bucket can still cut with its edge.
 if(to.tilt>.58&&excavatorCurl(to)>excavatorCurl(from)+.002)return {gained:0,contact:false,reason:'open'};
 if(earth.excavator.length>=72)return {gained:0,contact:true,reason:'full'};
 return collectSoil(earth,excavatorEdge(p,from),excavatorEdge(p,to),{
  limit,excavator:true,margin:.19,ignore:(x,z,cx,cz)=>earth.resolution>1?underTracks(p,x,z,true):underTracks(p,x,z)||underTracks(p,cx,cz)
 });
}
// Clamp only the portion of a command that would push the solid cutting
// edge further into the ground. A shallow contact is allowed for digging.
export function excavatorGroundStep(p,from,to,height){
 if(from.swing===to.swing&&from.boom===to.boom&&from.stick===to.stick&&from.tilt===to.tilt)return to;
 const gap=a=>excavatorContactGap(excavatorEdge(p,a),height);
 const start=gap(from),end=gap(to),min=Math.min(-.23,start);
 if(end>=min-1e-6)return to;
 const swing=norm(to.swing-from.swing);
 let lo=0,hi=1;
 for(let n=0;n<7;n++){
  const t=(lo+hi)*.5,a={swing:norm(from.swing+swing*t),boom:from.boom+(to.boom-from.boom)*t,stick:from.stick+(to.stick-from.stick)*t,tilt:from.tilt+(to.tilt-from.tilt)*t};
  if(gap(a)>=min&&!excavatorArmContact(a))lo=t;else hi=t;
 }
 return {swing:norm(from.swing+swing*lo),boom:from.boom+(to.boom-from.boom)*lo,stick:from.stick+(to.stick-from.stick)*lo,tilt:from.tilt+(to.tilt-from.tilt)*lo};
}
const FEET=[-1.13,0,1.13].flatMap(u=>[-1.56,-.78,0,.78,1.52].map(v=>[u,v]));
// Desnível além do que as esteiras vencem. Quem já está numa posição ruim (a borda
// do próprio buraco cedeu) pode sair dela, desde que o movimento não a piore.
export const TRACK_STEP=1.08;
export function excavatorTerrainPassable(p,height,previous=null){
 const excess=q=>{const sn=Math.sin(q.yaw),cs=Math.cos(q.yaw),ground=height(q.x,q.z);
  return Math.max(0,...FEET.map(([u,v])=>Math.abs(height(q.x+cs*u+sn*v,q.z-sn*u+cs*v)-ground)-TRACK_STEP));};
 const now=excess(p);
 return now<=0||!!previous&&now<=excess(previous)+.002;
}
export function excavatorFits(p,clear){
 const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
 for(const [u,v] of FEET)
  if(!clear(p.x+cs*u+sn*v,p.z-sn*u+cs*v))return false;
 return true;
}
export function excavatorGround(p,height){
 const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
 const h=(u,v)=>height(p.x+u*cs+v*sn,p.z-u*sn+v*cs);
 const a=h(-.81,1.1),b=h(.81,1.1),c=h(-.81,-1.1),d=h(.81,-1.1);
 return {ground:(a+b+c+d)*.25,pitch:clamp(-Math.atan2((a+b-c-d)*.5,2.2),-.22,.22),
  roll:clamp(Math.atan2((b+d-a-c)*.5,1.62),-.22,.22)};
}
export const EXCAVATOR_AXES=Object.freeze(['swing','stick','boom','bucket','tracks','travel']);
export function excavatorControlPrefs(raw){
 return {...Object.fromEntries(EXCAVATOR_AXES.map(key=>[key,raw?.[key]===true])),
  trackLeft:typeof raw?.trackLeft==='boolean'?raw.trackLeft:raw?.travel===true,
  trackRight:typeof raw?.trackRight==='boolean'?raw.trackRight:raw?.travel===true};
}
const signed=(prefs,key,n)=>prefs?.[key]?-n:n;
// Screen-space input: right +X, up +forward. Convert only here;
// the mechanical joint formulas and collision limits remain independent.
export function excavatorArmCommands(left,right,dirs,loaderKeys,prefs){
 const k=key=>Number(loaderKeys.has(key));
 return {
  swing:signed(prefs,'swing',left.held?left.x:Number(dirs.has('right'))-Number(dirs.has('left'))),
  stick:signed(prefs,'stick',left.held?left.forward:Number(dirs.has('up'))-Number(dirs.has('down'))),
  boom:signed(prefs,'boom',right.held?-right.forward:k('KeyK')-k('KeyI')),
  bucket:signed(prefs,'bucket',right.held?right.x:k('KeyL')-k('KeyJ'))
 };
}
export function excavatorTrackCommands(axes,prefs){
 return {throttle:signed(prefs,'travel',axes.throttle),turn:signed(prefs,'tracks',axes.turn)};
}
// Raw levers are independent and spring to zero; keyboard controls remain
// separate from the arm (T/G left, Y/H right).
export function excavatorLevers(left,right,keys,prefs){
 const value=(stick,up,down)=>stick?.held?stick.value:Number(keys.has(up))-Number(keys.has(down));
 return {left:signed(prefs,'trackLeft',value(left,'KeyT','KeyG')),right:signed(prefs,'trackRight',value(right,'KeyY','KeyH'))};
}
export function driveArm(arm,dt,input){
 const boom=clamp(arm.boom-(input.boom??0)*dt*.75,-1.38,.48),stick=clamp(arm.stick-(input.stick??0)*dt*.79,.36,2.53);
 const curl=excavatorCurl(arm)+(input.bucket??0)*dt*1.46;
 return stepExcavatorArm(arm,{swing:norm(arm.swing-(input.swing??0)*dt*.97),boom,stick,tilt:curl-boom-stick});
}
export function moveArm(arm,dt,input){return driveArm(arm,dt,input).arm;}
export function createExcavatorDrive(pose,clear){
 const p={...pose,speed:0,steer:0},travel={left:0,right:0};
 let speedLeft=0,speedRight=0;
 const nextSpeed=(n,want,dt)=>n+clamp(want-n,-dt*(want===0?12:4),dt*(want===0?12:4));
 const target=(n,pivot)=>clamp(n,-1,1)*(pivot||n<0?1.45:2.05);
 return {pose:p,travel,stop(){speedLeft=speedRight=p.speed=p.steer=0;},updateTracks(dt,left,right){
  dt=clamp(dt,0,.055);
  const pivot=left*right<0;
  speedLeft=nextSpeed(speedLeft,target(left,pivot),dt);speedRight=nextSpeed(speedRight,target(right,pivot),dt);
  const dl=speedLeft*dt,dr=speedRight*dt,dist=(dl+dr)*.5,turn=(dr-dl)/1.68;
  const yaw=norm(p.yaw+turn),dir=p.yaw+turn*.5;
  const candidate={x:p.x+Math.sin(dir)*dist,z:p.z+Math.cos(dir)*dist,yaw};
  if((dl||dr)&&!clear(candidate)){speedLeft=speedRight=p.speed=p.steer=0;return 0;}
  Object.assign(p,candidate);p.speed=(speedLeft+speedRight)*.5;p.steer=turn/Math.max(dt,.001);
  // The visual's local -X track is on the driver's right.
  travel.left+=dr;travel.right+=dl;return dist;
 },update(dt,power,steer){
  dt=clamp(dt,0,.055);const target=clamp(power,-1,1)*(power<0?1.45:2.05);
  p.speed+=clamp(target-p.speed,-dt*(power?2.1:7),dt*(power?2.1:7));
  const turn=clamp(steer,-1,1)*dt*(.86+.19*Math.abs(power));
  const d=p.speed*dt,yaw=norm(p.yaw+turn),dir=p.yaw+turn*.5;
  const test={x:p.x+Math.sin(dir)*d,z:p.z+Math.cos(dir)*d,yaw};
  if((d||turn)&&clear(test)){Object.assign(p,test);travel.left+=d+turn*.87;travel.right+=d-turn*.87;return d;}
  if(d||turn)p.speed=0;
  return 0;
 }};
}
