// Search actual space, never change terrain or remove obstacles to recover.
// Candidates are ordered by squared distance; yaw changes only when needed.
export function recoveryPose(p,clear,{step=.5,radius=18,minDistance=.65}={}){
 if(!p||![p.x,p.z,p.yaw].every(Number.isFinite)||!(step>0&&radius>=minDistance))return null;
 const n=Math.ceil(radius/step),points=[];
 for(let z=-n;z<=n;z++)for(let x=-n;x<=n;x++){
  const d=(x*x+z*z)*step*step;
  if(d>=minDistance*minDistance&&d<=radius*radius)points.push({x,z,d});
 }
 points.sort((a,b)=>a.d-b.d||a.z-b.z||a.x-b.x);
 for(const a of points){
  const x=p.x+a.x*step,z=p.z+a.z*step;
  for(const angle of [0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI]){
   const yaw=Math.atan2(Math.sin(p.yaw+angle),Math.cos(p.yaw+angle)),q={x,z,yaw};
   if(clear(q))return q;
  }
 }
 return null;
}
