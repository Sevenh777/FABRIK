// Shared by the three-dimensional model, collision probes and regression tests.
// Rectangles are [left,near,right,far] in local cells; isolated aisles avoid
// both synchronisation dependencies and intersection with static inventory.
export const TIMBER_SOLIDS=[
 [.11,.12,11.89,.22],[11.78,.15,11.9,11.88],
 [.1,.15,.22,.98],[.1,4.03,.22,11.88],[.1,11.78,6.22,11.9],[8.78,11.78,11.89,11.9],
 [.36,.99,2.03,1.13],[.36,3.91,2.03,4.05],
 [2.60,.95,2.81,1.16],[2.60,3.63,2.81,3.85],[2.60,6.32,2.81,6.54],
 [6.50,.95,6.71,1.16],[6.50,3.63,6.71,3.85],[6.50,6.32,6.71,6.54],
 [3.26,1.45,4.63,6.15],[5.12,1.44,6.08,5.94],
 [7.18,.56,9.13,3.27],[9.29,.56,11.55,2.69],
 [8.93,3.53,9.10,6.94],[11.42,3.53,11.57,6.94],[9.10,3.53,11.42,3.66],
 [9.05,5.16,11.47,5.30],[9.18,5.57,10.04,6.18],[10.47,5.57,11.31,6.18],[10.53,7.4,11.57,8.51],
 [5.46,10.50,6.34,11.53],[8.54,11.45,8.82,11.82],[6.27,11.45,6.53,11.82],
 [1.00,6.55,2.93,7.69],[4.05,7.29,5.70,8.14],[5.86,8.03,7.04,9.49],
 [.7,10.31,4.23,11.37],[10.42,10.20,11.46,11.46],
 [.4,.32,.65,.57],[.55,11.47,.81,11.74],[11.33,9.12,11.58,9.40]
];
for(let j=0;j<3;j++)TIMBER_SOLIDS.push([.02,1.5+j-.35,1.78,1.5+j+.35]);
export const hits=(x,z,r,solids=TIMBER_SOLIDS)=>solids.some(([a,b,c,d])=>
 (Math.max(0,a-x,x-c))**2+(Math.max(0,b-z,z-d))**2<=r*r);
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const interp=(a,b,t)=>a+(b-a)*ease(t);
// Both loaders shuttle the same physical cargo. Returning a crate/tora to
// its original rack closes the loop without material popping into existence.
export const AISLES=Object.freeze([
 {axis:'x',cross:9.14,low:1.31,high:4.36,yaw:Math.PI/2,reach:.94,halfWidth:.38,back:.60,front:1.11,period:32,phase:1.2},
 {axis:'z',cross:9.6,low:8.07,high:9.77,yaw:0,reach:.94,halfWidth:.38,back:.60,front:1.11,period:37,phase:9.3},
 {axis:'z',cross:7.82,low:4.45,high:6.44,yaw:0,reach:1.10,halfWidth:.70,back:.64,front:1.33,period:42,phase:4.4,loader:true}
]);
export function shuttle(spec,t,o={}){
 const q=((t+spec.phase)%spec.period+spec.period)%spec.period/spec.period;
 const {low,high,reach}=spec,backoff=.41;
 let at=low, lift=0,closed=0,cargo=low+reach, cargoY=0;
 if(q<.085)at=interp(low-backoff,low,q/.085);
 else if(q<.15){closed=ease((q-.085)/.065);}
 else if(q<.205){lift=ease((q-.15)/.055);closed=1;}
 else if(q<.32){at=interp(low,high,(q-.205)/.115);lift=closed=1;}
 else if(q<.375){at=high;lift=1-ease((q-.32)/.055);closed=1;}
 else if(q<.42){at=high;closed=1-ease((q-.375)/.045);cargo=high+reach;}
 else if(q<.50){at=interp(high,high-backoff,(q-.42)/.08);cargo=high+reach;}
 else if(q<.585){at=interp(high-backoff,high,(q-.50)/.085);cargo=high+reach;}
 else if(q<.65){at=high;closed=ease((q-.585)/.065);cargo=high+reach;}
 else if(q<.705){at=high;lift=ease((q-.65)/.055);closed=1;}
 else if(q<.82){at=interp(high,low,(q-.705)/.115);lift=closed=1;}
 else if(q<.875){lift=1-ease((q-.82)/.055);closed=1;}
 else if(q<.92){closed=1-ease((q-.875)/.045);}
 else at=interp(low,low-backoff,(q-.92)/.08);
 if(lift>0){cargo=at+reach;cargoY=lift;}
 o.at=at;o.lift=lift;o.grip=closed;o.cargo=cargo;o.cargoY=cargoY;
 o.x=spec.axis==='x'?at:spec.cross;o.z=spec.axis==='x'?spec.cross:at;
 return o;
}
export const CUT={x:3.94,y:.54,z:3.7,length:1.22,radius:.16,start:5.86,end:1.55};
export function cutState(t,o={}){
 const q=((t%9.6)+9.6)%9.6;
 const z=CUT.start-(CUT.start-CUT.end)*clamp((q-1)/7.5);
 o.z=z;o.progress=clamp((CUT.z-z+CUT.length/2)/CUT.length);
 o.visible=q>.95&&q<8.6;return o;
}
