import {toolPoint} from './farm-implements-001.js?v=004';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// This adapter temporarily owns the visible tractor while it services the rack.
// It uses the same navigation/collision callback as the field-job scheduler.
export function createImplementHelper({rack,yard,route,width,depth,update,save}){
 let task=null,cooldown=0;
 const reset=()=>{task=null;cooldown=0;};
 function service(desired,m,dt,safe){
  if(rack.attached===desired){reset();return null;}
  if(!yard)return 'toolBlocked';
  if(cooldown>0){cooldown-=dt;m.speed=0;return 'toolBlocked';}
  if(task?.desired!==desired){
   const drop=rack.attached;
   const target=drop?yard.slots[drop]:rack.getPos(desired,m);
   if(!target)return 'toolBlocked';
   const hitchOffset=distance(rack.pinFor(m),m);
   task={desired,drop,phase:'approach',path:null,
    dock:{...toolPoint(target,0,hitchOffset),yaw:target.yaw},
    stage:{...toolPoint(target,0,hitchOffset+2.55),yaw:target.yaw}};
   rack.raise();
  }
  const t=task,kind=t.drop?'toolReturn':desired==='seed'?'toolSeed':'toolPlow';
  m.down=false;m.travel=0;
  const failed=()=>{reset();cooldown=.65;m.speed=0;return 'toolBlocked';};
  if(t.phase==='approach'){
   if(!t.path){
    const bounds=[Math.max(0,Math.floor(Math.min(m.x,t.stage.x)-11)),Math.max(0,Math.floor(Math.min(m.z,t.stage.z)-11)),
     Math.min(width-1,Math.ceil(Math.max(m.x,t.stage.x)+11)),Math.min(depth-1,Math.ceil(Math.max(m.z,t.stage.z)+11))];
    t.path=route(m,t.stage,safe,bounds);
    if(!t.path)return failed();
   }
   if(t.path.length===0)t.phase='reverse';
  }
  let q=t.phase==='reverse'?{...t.dock,reverse:true}:t.path[0];
  const yaw=q.yaw??Math.atan2(q.x-m.x,q.z-m.z),error=angle(m.yaw,yaw);
  if(Math.abs(error)>.029){
   const next=m.yaw+clamp(error,-dt*2.6,dt*2.6);
   if(!safe(m.x,m.z,next))return failed();
   m.yaw=next;m.speed=0;m.steer=clamp(error,-.52,.52);update(m);return kind;
  }
  const d=distance(m,q);
  if(d>.005){
   const v=q.reverse?1.64:3.4,k=Math.min(dt*v,d)/d,x=m.x+(q.x-m.x)*k,z=m.z+(q.z-m.z)*k;
   if(!safe(x,z,yaw))return failed();
   m.travel=d*k*(q.reverse?-1:1);m.speed=q.reverse?-v:v;m.steer=0;m.x=x;m.z=z;m.yaw=yaw;update(m);return kind;
  }
  m.speed=0;m.steer=0;update(m);
  if(t.phase!=='reverse'){t.path.shift();return kind;}
  const result=rack.hitch(m,false);
  if(!result.ok)return failed();
  if(!t.drop&&rack.attached!==desired)return failed();
  save();reset();return kind;
 }
 return {service,reset};
}
