// Shared dimensions and joint limits for the wheeled backhoe. +Z is forward.
export const BACKHOE={name:'Retroescavadeira SET7',brand:'SET7',width:.95,nose:2.75,tail:2.73};
export const FRONT={pivot:[0,1.12,.35],length:1.63};
export const REAR={pivot:[0,1.04,-1.22],boom:1.46,stick:1.14,drop:.32};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const BACKHOE_PARK=Object.freeze({lift:.18,frontTilt:-.24,boom:-1.04,stick:1.96,tilt:-.58,swing:0,legs:0});
export function backhoeState(raw){
 const at=(k,a,b)=>Number.isFinite(raw?.[k])?clamp(raw[k],a,b):BACKHOE_PARK[k];
 return {lift:at('lift',-.78,.66),frontTilt:at('frontTilt',-1.14,1.03),boom:at('boom',-1.37,.48),stick:at('stick',.37,2.28),tilt:at('tilt',-1.35,1.02),swing:at('swing',-.88,.88),legs:at('legs',0,1)};
}
export function backhoeCommand(a,dt,cmd,mode){
 const n={...a};
 if(mode==='front'){n.lift-=cmd.lift*dt*.70;n.frontTilt+=cmd.tip*dt*1.1;}
 else if(mode==='rear'){n.boom-=cmd.boom*dt*.80;n.stick-=cmd.stick*dt*.95;n.tilt+=cmd.bucket*dt*1.18;n.swing-=cmd.swing*dt*.75;}
 return backhoeState(n);
}
export function rearTransport(a){return Math.abs(a.swing)<.08&&Math.abs(a.boom-BACKHOE_PARK.boom)<.10&&Math.abs(a.stick-BACKHOE_PARK.stick)<.10&&Math.abs(a.tilt-BACKHOE_PARK.tilt)<.12;}
export function localToMap(p,x,z){const c=Math.cos(p.yaw),s=Math.sin(p.yaw);return {x:p.x+x*c+z*s,z:p.z-x*s+z*c};}
export function backhoeGround(p,height,legs=0){
 const f=localToMap(p,0,.91),r=localToMap(p,0,-.88),l=localToMap(p,-.70,0),q=localToMap(p,.70,0);
 const pitch=clamp(-Math.atan2(height(f.x,f.z)-height(r.x,r.z),1.79),-.42,.42),roll=clamp(Math.atan2(height(q.x,q.z)-height(l.x,l.z),1.4),-.40,.40);
 return {ground:(height(f.x,f.z)+height(r.x,r.z)+height(l.x,l.z)+height(q.x,q.z))*.25+legs*.085,pitch,roll};
}
export function backhoeFits(p,clear){
 for(const x of [-.94,-.47,0,.47,.94])for(const z of [-2.65,-1.72,-.9,0,.9,1.7,2.25,2.75]){
  const a=localToMap(p,x,z);if(!clear(a.x,a.z))return false;
 }return true;
}
export function protectBackhoe(p,x,z,legs=0){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=x-p.x,dz=z-p.z,u=Math.abs(dx*c-dz*s),v=dx*s+dz*c;
 return u<.97&&v> -1.25&&v<1.45||legs>.1&&Math.abs(v+1.58)<.25&&Math.abs(u-1.34)<.30;
}
