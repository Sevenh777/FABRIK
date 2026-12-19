// Coordinates in the model's yard. Each forklift uses a dedicated straight
// aisle and backs out without turning its forks through the adjacent stock.
export const FORKLIFT_AISLES=[
 {x:-.67,near:2.69,far:4.78,period:17,phase:1.4},
 {x:2.64,near:2.22,far:5.68,period:23,phase:8.1}
];
export const VEHICLE_SWEEP={halfWidth:.26,back:.45,front:.63,top:.58};
export const CRANE={x0:-.03,x1:3.20,z0:1.89,z1:6.94,railY:2.95,trolleyY:2.78,period:23};
export const LOAD_SWEEP={halfWidth:.30,halfDepth:.48,top:.49};
const mod=(v,n)=>(v%n+n)%n;
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export function sampleForklift(i,t,out){
 const lane=FORKLIFT_AISLES[i],p=mod(t+lane.phase,lane.period)/lane.period;
 const f=p<.13?0:p<.52?ease((p-.13)/.39):p<.64?1:1-ease((p-.64)/.36);
 out.x=lane.x;out.z=lane.near+(lane.far-lane.near)*f;
 out.lift=.072+.113*(p<.13?ease(p/.13):p<.52?1:p<.64?1-ease((p-.52)/.12):0);
 return out;
}
export function sampleCrane(t,out){
 const a=mod(t+2.2,CRANE.period);
 const u=.29+.43*(a<5?0:a<12?ease((a-5)/7):a<16?1:1-ease((a-16)/7));
 const lower=a<2?ease(a/2):a<5?1-ease((a-2)/3):a<12?0:a<14?ease((a-12)/2):a<16?1-ease((a-14)/2):0;
 out.x=CRANE.x0+(CRANE.x1-CRANE.x0)*u;
 out.z=CRANE.z0+(CRANE.z1-CRANE.z0)*u;
 out.depth=.66+.68*lower;
 return out;
}
