// Field jobs run on the same world clock, implement footprints and silo as manual play.
import {harvestTankCapacity,MAX_FIELD_STOCK} from './agriculture-001.js?v=008';
import {COMBINE_HEADER,TRACTOR_IMPLEMENT} from './combine-drive-001.js?v=005';
import {unloadAvailability,withinUnloadReach} from './combine-unload-001.js?v=002';
export const CROPS=Object.freeze({wheat:'Trigo'});
export const MACHINES=Object.freeze({tractor:'Trator do Agro',combine:'Colheitadeira do Agro'});
export const HELPER_LABELS=Object.freeze({paused:'Pausado',plow:'Arando',seed:'Semeando',grow:'Aguardando amadurecer',
 harvest:'Colhendo',deliver:'Indo à doca',unloading:'Descarregando',full:'Estoque cheio. Ensaque o trigo para continuar.',
 parkTractor:'Estacionando o trator',parkCombine:'Liberando a passagem após descarregar',
 blocked:'Trajeto bloqueado. Reposicione a máquina ou verifique o acesso.'});
const DIRECTIONS=[[0,1],[1,0],[0,-1],[-1,0]];
const TURNS=[1,-1];
const yawOf=(dx,dz)=>Math.atan2(dx,dz);
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const same=(a,b)=>a.x===b.x&&a.z===b.z;
const blankMotion=()=>({x:0,z:0,yaw:0,steer:0,speed:0,travel:0,down:false});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

export function fieldLanes(p){
 const cells=[];
 const alongX=p.width>=p.depth,rows=alongX?p.depth:p.width,span=alongX?p.width:p.depth;
 for(let lane=0;lane<rows;lane++){
  const sign=TURNS[lane%2];
  for(let j=0;j<span;j++){
   const n=sign===1?j:span-1-j,ix=alongX?n:lane,iz=alongX?lane:n;
   cells.push({x:p.x+ix,z:p.z+iz,index:iz*p.width+ix,dx:alongX?sign:0,dz:alongX?0:sign});
  }
 }
 return cells;
}

// The direct segment is preferred. For detours, the original terrain/collision
// callback validates swept segments, including headlands and the dock approach.
export function routeHelper(from,to,safe,bounds){
 function turnAt(a,heading,angle){
  const change=delta(heading,angle),n=Math.max(1,Math.ceil(Math.abs(change)/.095));
  for(let i=0;i<=n;i++)if(!safe(a.x,a.z,heading+change*i/n))return false;
  return true;
 }
 function straight(a,b,heading){
  const count=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.27));
  for(let j=0;j<=count;j++)if(!safe(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count,heading))return false;
  return true;
 }
 function legs(a,b,end){
  if(same(a,b))return !end||turnAt(a,a.yaw,b.yaw)?(end?[b]:[]):null;
  const heading=yawOf(b.x-a.x,b.z-a.z);
  const options=[{yaw:heading,reverse:false},{yaw:heading+Math.PI,reverse:true}];
  options.sort((x,y)=>Math.abs(delta(a.yaw,x.yaw))-Math.abs(delta(a.yaw,y.yaw)));
  for(const option of options){
   if(turnAt(a,a.yaw,option.yaw)&&straight(a,b,option.yaw)&&(!end||turnAt(b,option.yaw,b.yaw)))
    return [{x:b.x,z:b.z,...option},...(end?[b]:[])];
  }
  return null;
 }
 if(!safe(to.x,to.z,to.yaw))return null;
 const direct=legs(from,to,true);if(direct)return direct;
 const [loX,loZ,hiX,hiZ]=bounds,w=hiX-loX+1;
 const positions=[],seen=new Map(),queue=[];
 const idx=(x,z)=>x<loX||x>hiX||z<loZ||z>hiZ?-1:(z-loZ)*w+x-loX;
 const add=(last,parent,edges)=>{
  const i=idx(last.x,last.z),key=i+':'+Math.round((last.yaw+8*Math.PI)%(2*Math.PI)*1000);
  if(i<0||seen.has(key))return;
  seen.set(key,positions.length);queue.push(positions.length);positions.push({last,parent,edges});
 };
 for(let z=Math.floor(from.z)-1;z<=Math.ceil(from.z)+1;z++)for(let x=Math.floor(from.x)-1;x<=Math.ceil(from.x)+1;x++){
  const edges=legs(from,{x,z},false);
  if(edges)add(edges.at(-1)??from,-1,edges);
 }
 for(let at=0;at<queue.length&&at<2200;at++){
  const i=queue[at],{last:q}=positions[i];
  const end=Math.abs(q.x-to.x)<=1&&Math.abs(q.z-to.z)<=1&&legs(q,to,true);
  if(end){
   const path=[end];
   for(let j=i;j>=0;j=positions[j].parent)path.push(positions[j].edges);
   return path.reverse().flat();
  }
  for(const [dx,dz] of DIRECTIONS){
   const x=q.x+dx,z=q.z+dz;if(idx(x,z)<0)continue;
   const forward=yawOf(dx,dz);
   for(const reverse of [false,true]){
    const yaw=forward+(reverse?Math.PI:0),r={x,z,yaw,reverse};
    const key=idx(x,z)+':'+Math.round((yaw+8*Math.PI)%(2*Math.PI)*1000);
    if(!seen.has(key)&&turnAt(q,q.yaw,yaw)&&straight(q,r,yaw))add(r,i,[r]);
   }
  }
 }
 return null;
}
export function createFarmHelpers(farm,{getDock,getPose,setPose,canDrive,parkCandidates=()=>[],worldWidth,worldDepth}){
 const plans=new Map();let runner=null,activeId=null;
 const stage=p=>{
  const ripeness=farm.stage(p);
  if(p.tank&&(p.tank>=harvestTankCapacity(p)||ripeness!=='ripe'))return 'deliver';
  if(ripeness==='ripe')return 'harvest';
  if(p.plantedAt!==null)return 'grow';
  return p.cover.includes('0')?'plow':'seed';
 };
 const cancelRoute=()=>{if(runner?.motion){runner.motion.speed=0;runner.motion.down=false;runner.motion.steer=0;runner.motion.travel=0;}runner=null;};
 function configure(id,{crop,tractor,combine}){
  if(!farm.get(id)||!Object.hasOwn(CROPS,crop)||tractor!=='tractor'||combine!=='combine')return false;
  const existing=plans.get(id);if(existing?.enabled)return false;
  plans.set(id,{id,crop,tractor,combine,enabled:false,cycles:existing?.cycles??0});return true;
 }
 function enable(id,on){
  const p=plans.get(id);if(!p)return false;
  if(on&&activeId!==null&&activeId!==id)return false;
  p.enabled=!!on;
  if(on)activeId=id;else if(activeId===id){activeId=null;cancelRoute();}
  return true;
 }
 function remove(id){enable(id,false);plans.delete(id);}
 function frame(dt){
  const plan=plans.get(activeId),p=plan&&farm.get(activeId);
  if(!p||!Number.isFinite(dt)||dt<=0)return {changed:false};
  dt=Math.min(.09,dt);
  if(!runner)runner={parked:{},lastDelivered:false,id:p.id,lanes:fieldLanes(p),cursor:0,job:null,path:null,motion:null,wait:0,retry:0,result:null,dock:getDock(p)};
  const r=runner;
  if(r.wait>0){r.wait=Math.max(0,r.wait-dt);return {changed:false,view:r.result};}
  const desired=stage(p);
  // Clear the turning area before the second machine is sent in.
  let job=desired;
  if((desired==='grow'||desired==='harvest'||desired==='deliver')&&!r.parked.tractor&&parkCandidates('tractor',p,r.dock).length)job='parkTractor';
  if(desired==='plow'&&r.lastDelivered&&!r.parked.combine&&parkCandidates('combine',p,r.dock).length)job='parkCombine';
  const parking=job==='parkTractor'||job==='parkCombine';
  const machine=(job==='plow'||job==='seed'||job==='parkTractor')?'tractor':'combine';
  if(job==='grow'){
   r.job=job;r.path=null;r.result={id:p.id,kind:job,dock:r.dock};
   return {changed:false,view:r.result};
  }
  if(r.job!==job){
   r.job=job;r.path=null;r.cursor=0;r.target=null;r.retry=0;
   if(job==='seed'){r.parked.tractor=false;r.lastDelivered=false;}else if(job==='harvest')r.parked.combine=false;
   r.motion={...blankMotion(),...getPose(machine,p)};r.motion.speed=0;r.motion.down=false;
  }
  const m=r.motion;
  const present=(kind=job,changed=false,unloading=false)=>{
   const view={id:p.id,kind,machine,dock:r.dock,motion:m,unloading};r.result=view;
   return {changed,view};
  };
  m.travel=0;
  if(job==='deliver'&&p.stock>=MAX_FIELD_STOCK&&withinUnloadReach(r.dock,m.x,m.z)){m.speed=0;m.down=false;return present('full');}
  const safe=(x,z,yaw)=>canDrive(machine,p,x,z,yaw);
  if(!Number.isFinite(m.x)||!safe(m.x,m.z,m.yaw)){
   m.speed=0;m.down=false;return present('blocked');
  }
  const b=[Math.max(0,Math.floor(Math.min(p.x-8,m.x-4))),Math.max(0,Math.floor(Math.min(p.z-8,m.z-4))),
   Math.min(worldWidth-1,Math.ceil(Math.max(p.x+p.width+7,m.x+4))),
   Math.min(worldDepth-1,Math.ceil(Math.max(p.z+p.depth+7,m.z+4)))];
  if(r.retry>0){r.retry-=dt;m.speed=0;m.down=false;return present('blocked');}
  const route=(target)=>routeHelper(m,target,safe,b);
  if(!r.path){
   if(parking){
    for(const q of parkCandidates(machine,p,r.dock)){
     const path=route(q);if(path){r.path=path;r.target=q;break;}
    }
    if(!r.path){r.parked[machine]=true;return present();}
   }else if(job==='deliver'){
    const d=r.dock,candidates=[];
    if(d)for(let z=Math.floor(d.centerZ-3);z<=Math.ceil(d.centerZ+3);z++)for(let x=Math.floor(d.centerX-3);x<=Math.ceil(d.centerX+3);x++){
     if(withinUnloadReach(d,x,z))candidates.push({x,z,yaw:yawOf(d.centerX-x,d.centerZ-z)});
    }
    // If already beside the grate, do not unnecessarily reposition.
    if(unloadAvailability(p,{...m,speed:0},d).ok)candidates.unshift({x:m.x,z:m.z,yaw:m.yaw});
    candidates.sort((a,b)=>(a.x-m.x)**2+(a.z-m.z)**2-(b.x-m.x)**2-(b.z-m.z)**2);
    for(const q of candidates){const path=route(q);if(path){r.path=path;r.target=q;break;}}
   }else{
    const prev={plow:'0',seed:'1',harvest:'2'}[job];
    const cut=job==='harvest'?COMBINE_HEADER:TRACTOR_IMPLEMENT;
    // Skip completed stripes in O(n) total, not by rescanning the whole map.
    while(r.cursor<r.lanes.length&&p.cover[r.lanes[r.cursor].index]!==prev)r.cursor++;
    const cell=r.lanes[r.cursor];
    if(cell){
     for(const [dx,dz] of [[cell.dx,cell.dz],[-cell.dx,-cell.dz],[-cell.dz,cell.dx],[cell.dz,-cell.dx]]){
      const q={x:cell.x-dx*Math.round(cut.offset),z:cell.z-dz*Math.round(cut.offset),yaw:yawOf(dx,dz),dx,dz,cut};
      const path=route(q);if(path){r.path=path;r.target=q;break;}
     }
    }
   }
   if(!r.path){m.speed=0;m.down=false;r.retry=1;return present('blocked');}
  }
  const next=r.path[0],distance=Math.hypot(next.x-m.x,next.z-m.z);
  const heading=next.yaw??(distance>.0001?yawOf(next.x-m.x,next.z-m.z):m.yaw);
  const diff=delta(m.yaw,heading);
  m.down=!parking&&job!=='deliver'&&r.path.length<=2&&!next.reverse&&Math.abs(delta(heading,r.target.yaw))<.2;
  if(Math.abs(diff)>.035){
   const yaw=m.yaw+clamp(diff,-dt*3,dt*3);
   if(!safe(m.x,m.z,yaw)){r.path=null;r.retry=1;m.speed=0;return present('blocked');}
   m.yaw=yaw;m.steer=clamp(diff,-.6,.6);m.speed=0;
   setPose(machine,m);return present();
  }
  if(distance>.0001){
   const speed=job==='deliver'?3:job==='harvest'?2.45:2.8;
   const step=Math.min(distance,dt*speed),x=m.x+(next.x-m.x)*step/distance,z=m.z+(next.z-m.z)*step/distance;
   if(!safe(x,z,heading)){r.path=null;r.retry=1;m.speed=0;return present('blocked');}
   Object.assign(m,{x,z,yaw:heading,steer:0,speed:next.reverse?-speed:speed,travel:next.reverse?-step:step});setPose(machine,m);return present();
  }
  r.path.shift();if(r.path.length)return present();
  m.speed=0;m.steer=0;r.path=null;
  if(parking){r.parked[machine]=true;return present();}
  if(job==='deliver'){
   if(p.stock>=MAX_FIELD_STOCK)return present('full');
   if(!unloadAvailability(p,m,r.dock).ok){r.retry=1;return present('blocked');}
   const result=farm.unload(p.id);
   if(result.ok&&!result.plot.tank&&!result.plot.cover.includes('2')&&!result.plot.cover.includes('1')){plan.cycles++;r.lastDelivered=true;}
   if(result.ok){r.wait=.85;return present('unloading',true,true);}
   return present('full');
  }
  const q=r.target;
  m.down=true;
  const result=farm.work(p.id,job,m.x,m.z,q.dx,q.dz,q.cut);
  if(!result.changed){r.retry=1;return present('blocked');}
  r.cursor++;
  return present(job,true);
 }
 return {configure,enable,remove,frame,
  get activeId(){return activeId;},
  get:id=>plans.has(id)?{...plans.get(id)}:null,
  status:id=>activeId===id?(runner?.result?.kind??stage(farm.get(id))):'paused',
  snapshot:()=>[...plans.values()].map(p=>({...p})),
  load(data){
   if(!Array.isArray(data))return;
   for(const p of data){
    if(!p||plans.has(p.id)||!configure(p.id,p))continue;
    if(Number.isSafeInteger(p.cycles)&&p.cycles>=0)plans.get(p.id).cycles=p.cycles;
    if(p.enabled===true)enable(p.id,true);
   }
  }
 };
}
