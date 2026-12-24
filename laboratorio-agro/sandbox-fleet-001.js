// Persistent damage to the existing machines, independent of the campaign.
import {createDamageView} from './sandbox-damage-view-001.js?v=002';
import {VEHICLE_BODY} from './vehicle-exit-001.js?v=007';
const finite=Number.isFinite;
export function createSandboxFleet(saved=[],scene=null,height=()=>0){
 const damage=new Map(),view=createDamageView(scene,height);
 if(Array.isArray(saved))for(const [id,value,zones,parts,viewVersion] of saved.filter(r=>Array.isArray(r)&&r.length>=2).slice(0,40)){
  if(typeof id!=='string'||id.length>=64||!finite(value)||value<=0)continue;
  const total=Math.min(1,value),hit=Array.isArray(zones)&&zones.length===4&&zones.every(finite)?zones.map(n=>Math.min(1,Math.max(0,n))):[0,0,total,0];
  damage.set(id,{total,zones:hit,viewVersion:viewVersion===2?2:undefined,parts:Array.isArray(parts)?parts.slice(0,3).map(p=>({path:p?.path,tri:Array.isArray(p?.tri)?p.tri.slice(0,14):[],pose:Array.isArray(p?.pose)?p.pose.slice(0,6):null})):null});
 }
 const broken=id=>(damage.get(id)?.total??0)>=1;
 function impact(a,b,force,targets){
  if(![a.x,a.z,b.x,b.z,force].every(finite)||Math.hypot(b.x-a.x,b.z-a.z)<1e-5)return {blocked:false,destroyed:[],changed:[]};
  let blocked=false;const destroyed=[],changed=[];
  for(const t of targets){
   if(!t.pose||!t.contains(b.x,b.z)||!finite(t.pose.x))continue;
   if(t.contains(a.x,a.z)&&Math.hypot(b.x-t.pose.x,b.z-t.pose.z)>Math.hypot(a.x-t.pose.x,a.z-t.pose.z)+1e-6)continue;
   blocked=true;
   if(broken(t.id)||force<.35)continue;
   const rec=damage.get(t.id)??{total:0,zones:[0,0,0,0],parts:null};
   const n=Math.min(1,rec.total+Math.min(.34,.035+force*force*.037)/(t.resistance??1)),delta=n-rec.total;
   const yaw=t.pose.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw),dx=b.x-t.pose.x,dz=b.z-t.pose.z;
   const [w,f,r]=VEHICLE_BODY[t.id]??[.75,1,1],u=(dx*c-dz*s)/w,v=(dx*s+dz*c);
   const longitudinal=v/(v>=0?f:r);
   const sector=Math.abs(u)>Math.abs(longitudinal)?(u<0?0:1):(v>=0?2:3);
   rec.zones[sector]=Math.min(1,rec.zones[sector]+delta);rec.total=n;damage.set(t.id,rec);changed.push(t.id);
   if(n>=1){destroyed.push(t.id);t.onBreak?.();}
  }
  return {blocked,destroyed,changed};
 }
 return {impact,broken,visual:(id,root)=>view.apply(id,root,damage.get(id)),update:view.update,
  repair(id){view.repair(id);return damage.delete(id);},hasDamage:id=>damage.has(id),shards:view.shards,
  snapshot:()=>[...damage].sort((a,b)=>a[0].localeCompare(b[0])).map(([id,p])=>p.viewVersion?[id,p.total,p.zones,p.parts,p.viewVersion]:[id,p.total,p.zones,p.parts])};
}
