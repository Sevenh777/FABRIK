// Local-space motion shared with the scene and regression tests. The robot
// wrist is solved in one vertical plane; pivots do not leave the links.
const clamp=u=>Math.min(1,Math.max(0,u)),ease=u=>{u=clamp(u);return u*u*(3-2*u);};
const lerp=(a,b,u)=>a+(b-a)*u;
export const STATIONS=Object.freeze([7.18,5.53,3.88]);
export const VERTICE_CYCLE=22;
export const stationX=i=>5.43+(i-1)*.130;
export const BELT_X=5.43,DECK=.45,ROBOT_X=6.63,SHOULDER=.84,ARM_A=.72,ARM_B=.66;
const PICKS=Object.freeze(STATIONS.map(z=>Object.freeze({x:6.88,y:.69,z:z+.70})));
const starts=[2.35,8.05,13.75],duration=3.58;
export function chassisAt(t){
 const u=((t%VERTICE_CYCLE)+VERTICE_CYCLE)%VERTICE_CYCLE;
 let begin=0,z=9.23;
 for(let i=0;i<3;i++){
  const a=starts[i],b=a+duration;
  if(u<a)return lerp(z,STATIONS[i],ease((u-begin)/(a-begin)));
  if(u<b)return STATIONS[i];
  z=STATIONS[i];begin=b;
 }
 return lerp(z,1.78,ease((u-begin)/(VERTICE_CYCLE-begin)));
}
export function armFrame(i,t,out={}){
 const u=((t%VERTICE_CYCLE)+VERTICE_CYCLE)%VERTICE_CYCLE-starts[i];
 const p=PICKS[i],z=STATIONS[i],putY=.875,putX=stationX(i);
 let x=p.x,y=p.y,zz=p.z,gap=.105,part=0;
 if(u<0){y+=.24;}
 else if(u<.44){y+=.24*(1-ease(u/.44));}
 else if(u<.68){gap=lerp(.105,.044,ease((u-.44)/.24));}
 else if(u<1.23){gap=.044;part=1;y+=.36*ease((u-.68)/.55);}
 else if(u<1.95){const v=ease((u-1.23)/.72);gap=.044;part=1;x=lerp(p.x,putX,v);zz=lerp(p.z,z,v);y+=.36;}
 else if(u<2.47){gap=.044;part=1;x=putX;zz=z;y=lerp(p.y+.36,putY,ease((u-1.95)/.52));}
 else if(u<2.74){part=2;x=putX;zz=z;y=putY;gap=lerp(.044,.105,ease((u-2.47)/.27));}
 else if(u<3.04){part=2;x=putX;zz=z;y=putY+.14*ease((u-2.74)/.30);}
 else if(u<duration){const v=ease((u-3.04)/.54);part=2;x=lerp(putX,p.x,v);zz=lerp(z,p.z,v);y=lerp(putY+.14,p.y+.24,v);}
 else {part=2;y+=.24;}
 const dx=x-ROBOT_X,dz=zz-z,r=Math.hypot(dx,dz),h=y+.14-SHOULDER;
 const e=-Math.acos(Math.max(-1,Math.min(1,(r*r+h*h-ARM_A**2-ARM_B**2)/(2*ARM_A*ARM_B))));
 const a=Math.atan2(h,r)-Math.atan2(ARM_B*Math.sin(e),ARM_A+ARM_B*Math.cos(e));
 out.yaw=Math.atan2(dx,dz);out.a=a;out.e=e;out.x=x;out.y=y;out.z=zz;out.gap=gap;out.part=part;out.putY=putY;out.feedZ=p.z+.36*(1-ease((u+.82)/.75));
 return out;
}
export const forkLane={x:8.70,near:5.78,far:9.55,reach:.81,halfWidth:.35,back:.52,front:1.09};
export function forkFrame(t,s={}){
 const u=((t+7)%30+30)%30/30,{near,far,reach}=forkLane;
 let z=near,h=0,c=near+reach;
 if(u<.13)z=lerp(near-.38,near,ease(u/.13));
 else if(u<.19)h=.32*ease((u-.13)/.06);
 else if(u<.38){z=lerp(near,far,ease((u-.19)/.19));h=.32;}
 else if(u<.44){z=far;h=.32*(1-ease((u-.38)/.06));}
 else if(u<.51){z=lerp(far,far-.36,ease((u-.44)/.07));c=far+reach;}
 else if(u<.58){z=lerp(far-.36,far,ease((u-.51)/.07));c=far+reach;}
 else if(u<.64){z=far;h=.32*ease((u-.58)/.06);}
 else if(u<.85){z=lerp(far,near,ease((u-.64)/.21));h=.32;}
 else if(u<.91)h=.32*(1-ease((u-.85)/.06));
 else z=lerp(near,near-.38,ease((u-.91)/.09));
 s.z=z;s.h=h;s.c=h>0?z+reach:c;return s;
}
