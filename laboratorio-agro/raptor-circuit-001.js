const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=x=>{const a=clamp(x);return a*a*(3-2*a);};
export const circuitToWorld=(r,u,v)=>({x:r.x+r.dx*v+r.dz*u,z:r.z+r.dz*v-r.dx*u});
function local(r,x,z){return [(x-r.x)*r.dz-(z-r.z)*r.dx,(x-r.x)*r.dx+(z-r.z)*r.dz];}
export function findRaptorCircuit(w,spawn,free=()=>true){
 // Find a compact dry loop next to an existing road, not under plots, saves or a runway.
 const road=new Set(w.publicRoads.spine),candidates=[];
 for(const i of road){
  const d=w.coords(i),distance=Math.hypot(d.x-spawn.x,d.z-spawn.z);
  if(distance<10||distance>88||(w.publicRoads.sites??[]).some(p=>Math.hypot(p.x-d.x,p.z-d.z)<12))continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(road.has(w.idx(d.x+dx,d.z+dz)))continue;
   candidates.push({x:d.x+dx*2,z:d.z+dz*2,dx,dz,distance});
  }
 }
 candidates.sort((a,b)=>a.distance-b.distance||a.x-b.x||a.z-b.z);
 for(const r of candidates){
  let safe=true;
  for(let v=0;v<=17&&safe;v++)for(let u=-3;u<=10;u++){
   if(v<3&&Math.abs(u)>2)continue; // Only the entrance must touch the road.
   const q=circuitToWorld(r,u,v),i=w.idx(q.x,q.z);
   if(i<0||w.waterAt(i)||w.grid[i]||w.land[i]!=null||w.publicRoads.buildings[i]||
    v>1&&w.publicRoads.mask[i]||w.protectedCells.has(i)||!free(i,q.x,q.z)){safe=false;break;}
  }
  if(safe)return {...r,entry:circuitToWorld(r,0,1),path:[[0,-1],[0,13],[1,15],[5,16],[8,14],[8,5],[7,3],[3,3],[0,3]].map(([u,v])=>circuitToWorld(r,u,v))};
 }
 return null;
}
export function circuitAt(r,x,z){
 if(!r)return {height:0,track:false,ramp:false};
 const [u,v]=local(r,x,z);
 if(u< -2.4||u>10.4||v< -2||v>17.6)return {height:0,track:false,ramp:false};
 const track=r.path.some((b,i)=>{
  const a=r.path[i-1];if(!a)return false;
  const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz));
  return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<1.53;
 });
 const side=1-smooth((Math.abs(u)-.87)/.79);
 let rise=v<7.4?smooth((v-3.9)/3.5):1-smooth((v-7.4)/3.2);
 const ramp=side*rise*.67;
 const ripple=(v>6.4&&v<11.2&&Math.abs(u-8)<1.1)?
  .105*(.5-.5*Math.cos((v-6.4)*Math.PI*1.14))*Math.sin((v-6.4)*Math.PI/4.8)**2*(1-smooth((Math.abs(u-8)-.35)/.75)):0;
 return {height:ramp+ripple,track:track||ramp>.008,ramp:ramp>.04};
}
