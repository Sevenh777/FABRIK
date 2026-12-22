// Persistent damage to the existing machines, independent of the campaign.
// Contact is in world coordinates; no duplicate vehicle simulation or inventory.
export function createSandboxFleet(saved=[]){
 const damage=new Map(),scales=new WeakMap();
 if(Array.isArray(saved))for(const [id,value] of saved.filter(r=>Array.isArray(r)&&r.length===2).slice(0,40))
  if(typeof id==='string'&&id.length<64&&Number.isFinite(value)&&value>0)damage.set(id,Math.min(1,value));
 const broken=id=>(damage.get(id)??0)>=1;
 function impact(a,b,force,targets){
  if(![a.x,a.z,b.x,b.z,force].every(Number.isFinite)||Math.hypot(b.x-a.x,b.z-a.z)<1e-5)return {blocked:false,destroyed:[]};
  let blocked=false;const destroyed=[];
  for(const t of targets){
   if(!t.pose||!t.contains(b.x,b.z)||!Number.isFinite(t.pose.x))continue;
   if(t.contains(a.x,a.z)&&Math.hypot(b.x-t.pose.x,b.z-t.pose.z)>Math.hypot(a.x-t.pose.x,a.z-t.pose.z)+1e-6)continue;
   blocked=true;
   if(broken(t.id)||force<.35)continue;
   const n=Math.min(1,(damage.get(t.id)??0)+Math.min(.34,.035+force*force*.037)/(t.resistance??1));
   damage.set(t.id,n);
   if(n>=1){destroyed.push(t.id);t.onBreak?.();}
  }
  return {blocked,destroyed};
 }
 // Keep the physical footprint, but flatten the wreck, so the obstruction
 // corresponds to something actually visible. The original scale is restored
 // on repair, including models created at non-unit scale.
 function visual(id,root){
  if(!root)return;
  let scale=scales.get(root);
  if(!scale){scale=root.scale.y;scales.set(root,scale);}
  root.scale.y=scale*(broken(id)?.37:1);
 }
 return {impact,broken,visual,repair:id=>damage.delete(id),hasDamage:id=>damage.has(id),
  snapshot:()=>[...damage].sort((a,b)=>a[0].localeCompare(b[0]))};
}
