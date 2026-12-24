// Field jobs run on the same world clock, implement footprints and silo as manual play.
import {harvestTankCapacity,MAX_FIELD_STOCK} from './agriculture-001.js?v=012';
import {COMBINE_HEADER,TRACTOR_IMPLEMENT} from './combine-drive-001.js?v=010';
import {unloadAvailability,withinUnloadReach} from './combine-unload-001.js?v=006';
import {CROPS} from './crop-stages-001.js?v=003';
export {CROPS};
export const MACHINES=Object.freeze({tractor:'Trator do Agro',combine:'Colheitadeira do Agro'});
export const HELPER_LABELS=Object.freeze({paused:'Pausado',plow:'Arando',seed:'Semeando',grow:'Aguardando amadurecer',
 harvest:'Colhendo',deliver:'Indo à doca',unloading:'Descarregando',full:'Estoque cheio. Ensaque o trigo para continuar.',
 parkTractor:'Estacionando o trator',parkCombine:'Liberando a passagem após descarregar',
 transit:'Em deslocamento',waiting:'Aguardando preparo ou maturação',done:'Roteiro concluído',
 toolPlow:'Buscando e engatando o arado',toolSeed:'Buscando e engatando a semeadeira',toolReturn:'Guardando o implemento no pátio',toolBlocked:'Acesso ao implemento bloqueado.',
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
 const cost=i=>positions[i].score;
 function push(i){let j=queue.length;queue.push(i);while(j){const p=(j-1)>>1;if(cost(queue[p])<=cost(i))break;queue[j]=queue[p];j=p;}queue[j]=i;}
 function pop(){const result=queue[0],last=queue.pop();if(queue.length){let j=0;
  while((j*2+1)<queue.length){let k=j*2+1;if(k+1<queue.length&&cost(queue[k+1])<cost(queue[k]))k++;if(cost(last)<=cost(queue[k]))break;queue[j]=queue[k];j=k;}
  queue[j]=last;}return result;}
 const directionKey=yaw=>Math.round(delta(0,yaw)*1000);
 const idx=(x,z)=>x<loX||x>hiX||z<loZ||z>hiZ?-1:(z-loZ)*w+x-loX;
 const add=(last,parent,edges)=>{
  const i=idx(last.x,last.z),key=i+':'+directionKey(last.yaw);
  if(i<0)return;
  const previous=parent<0?from:positions[parent].last;
  const g=(parent<0?0:positions[parent].g)+Math.hypot(last.x-previous.x,last.z-previous.z)+(last.reverse?.16:0)+Math.abs(delta(previous.yaw,last.yaw))*.10;
  const old=seen.get(key);if(old!==undefined&&positions[old].g<=g)return;
  const j=positions.length;seen.set(key,j);positions.push({last,parent,edges,g,key,score:g+1.08*(Math.abs(last.x-to.x)+Math.abs(last.z-to.z))});push(j);
 };
 for(let z=Math.floor(from.z)-1;z<=Math.ceil(from.z)+1;z++)for(let x=Math.floor(from.x)-1;x<=Math.ceil(from.x)+1;x++){
  const edges=legs(from,{x,z},false);
  if(edges)add(edges.at(-1)??from,-1,edges);
 }
 for(let at=0;queue.length&&at<3000;at++){
  const i=pop(),{last:q,key}=positions[i];if(seen.get(key)!==i)continue;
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
    const key=idx(x,z)+':'+directionKey(yaw),old=seen.get(key);
    if((old===undefined||positions[old].g>positions[i].g+1)&&turnAt(q,q.yaw,yaw)&&straight(q,r,yaw))add(r,i,[r]);
   }
  }
 }
 return null;
}
export function createFarmHelpers(farm,{getDock,getPose,setPose,canDrive,parkCandidates=()=>[],worldWidth,worldDepth,prepareImplement=null,tractorCut=()=>TRACTOR_IMPLEMENT}){
 const plans=new Map();let runner=null,activeId=null,sequence=null;
 const sequenceRunners={tractor:null,combine:null};let sequenceDelay=null;
 const stage=p=>{
  const ripeness=farm.stage(p);
  if(p.tank&&(p.tank>=harvestTankCapacity(p)||ripeness!=='ripe'))return 'deliver';
  if(ripeness==='ripe')return 'harvest';
  if(p.plantedAt!==null)return 'grow';
  return p.cover.includes('0')?'plow':'seed';
 };
 const cancelRoute=()=>{if(runner?.motion){runner.motion.speed=0;runner.motion.down=false;runner.motion.steer=0;runner.motion.travel=0;}runner=null;};
 function configure(id,{crop,tractor,combine}){
  if(!farm.get(id)||farm.get(id).free||!Object.hasOwn(CROPS,crop)||tractor!=='tractor'||combine!=='combine')return false;
  const existing=plans.get(id);if(existing?.enabled)return false;
  plans.set(id,{id,crop,tractor,combine,enabled:false,cycles:existing?.cycles??0});return true;
 }
 function enable(id,on){
  const p=plans.get(id);if(!p)return false;
  if(on&&(sequence?.enabled||activeId!==null&&activeId!==id))return false;
  p.enabled=!!on;
  if(on)activeId=id;else if(activeId===id){activeId=null;cancelRoute();}
  return true;
 }
 function remove(id){enable(id,false);plans.delete(id);if(sequence?.stops.some(s=>s.id===id)){sequence=null;resetSequenceRunners();}}
 function resetSequenceRunners(){sequenceRunners.tractor=null;sequenceRunners.combine=null;sequenceDelay=null;}
 function makeRunner(p){return {parked:{},lastDelivered:false,id:p.id,lanes:fieldLanes(p),cursor:0,job:null,path:null,motion:null,wait:0,retry:0,result:null,dock:getDock(p),arrived:false};}
 function setSequence(stops,repeat=false){
  if(sequence?.enabled||!Array.isArray(stops)||stops.length<2||stops.length>12)return false;
  const ids=new Set();
  for(const s of stops){
   const p=farm.get(s?.id);if(!p||p.free||ids.has(s.id)||!Object.hasOwn(CROPS,s.crop))return false;
   if(s.sow!==false&&p.crop!==s.crop&&(p.plantedAt!==null||p.tank||p.cover.includes('2')))return false;
   ids.add(s.id);
  }
  sequence={stops:stops.map(s=>({id:s.id,crop:s.crop,sow:s.sow!==false,hold:s.hold===true})),repeat:!!repeat,enabled:false,tractor:0,combine:0};
  resetSequenceRunners();return true;
 }
 function enableSequence(on){
  if(!sequence)return false;
  if(on){
   if(activeId!==null)enable(activeId,false);
   if(!sequence.repeat&&sequence.tractor>=sequence.stops.length&&sequence.combine>=sequence.stops.length){
    sequence.tractor=0;sequence.combine=0;resetSequenceRunners();
   }
  }else resetSequenceRunners();
  sequence.enabled=!!on;return true;
 }
 function advanceStop(kind){sequence[kind]++;sequenceRunners[kind]=null;}
 function itineraryFrame(dt){
  const views=[],total=sequence.stops.length;
  let changed=false;
  for(const kind of ['tractor','combine']){
   if(kind==='combine'&&sequenceDelay){sequenceDelay.rest-=dt;if(sequenceDelay.rest>0){if(sequenceDelay.view)views.push(sequenceDelay.view);continue;}sequenceDelay=null;}
   const cursor=sequence[kind];
   if(!sequence.repeat&&cursor>=total)continue;
   const order=sequence.stops[cursor%total],p=farm.get(order.id);
   if(!p){enableSequence(false);break;}
   let r=sequenceRunners[kind];
   if(!r)r=sequenceRunners[kind]=makeRunner(p);
   const stationary=(k)=>({id:p.id,kind:k,machine:kind,dock:r.dock});
   const advance=()=>{advanceStop(kind);changed=true;};
   let job=null;
   if(kind==='tractor'){
    if(sequence.repeat&&cursor>=sequence.combine+total){r.result=stationary('waiting');views.push(r.result);continue;}
    const cultivated=order.sow?p.plantedAt!==null:!p.cover.includes('0')||p.plantedAt!==null;
    if(cultivated){
     if(order.sow&&sequence.combine<=cursor&&(order.hold||cursor%total===total-1)){
      if(!r.parked.tractor)job='parkTractor';
      else if(order.hold){r.result=stationary('waiting');views.push(r.result);continue;}else{advance();continue;}
     }else{advance();continue;}
    }else if(!r.arrived)job='transit';
    else{
     if(order.sow&&!farm.setCrop(p.id,order.crop)){r.result=stationary('blocked');views.push(r.result);continue;}
     job=p.cover.includes('0')?'plow':'seed';
    }
   }else{
    if(!order.sow){advance();continue;}
    // The tank must reach this field's dock before the combine can leave.
    if(r.lastDelivered&&r.wait<=0){advance();continue;}
    if(!r.arrived&&p.plantedAt!==null)job='transit';
    else if(p.tank||p.plantedAt!==null){
     const stageNow=stage(p);
     if(stageNow==='grow'){r.result=stationary('grow');views.push(r.result);continue;}
     job=stageNow;
    }else if(sequence.tractor>cursor&&!p.cover.includes('2')){advance();continue;}
    else{r.result=stationary('waiting');views.push(r.result);continue;}
    if(r.wait>0){r.wait=Math.max(0,r.wait-dt);if(r.result)views.push(r.result);continue;}
   }
   const result=workFrame(r,farm.get(p.id),job,dt,{cycles:0},kind,true);
   if(result.view)views.push(result.view);
   changed||=result.changed;
   // The last load and its cursor advance must be atomic for reloading.
   if(kind==='combine'&&r.lastDelivered){
    const v=result.view,rest=r.wait;
    advance();
    sequenceDelay={rest,view:v};
   }
  }
  if(!sequence.repeat&&sequence.tractor>=total&&sequence.combine>=total&&!sequenceDelay)sequence.enabled=false;
  return {changed,views};
 }
 function frame(dt){
  if(sequence?.enabled&&Number.isFinite(dt)&&dt>0)return itineraryFrame(Math.min(.09,dt));
  const plan=plans.get(activeId),p=plan&&farm.get(activeId);
  if(!p||!Number.isFinite(dt)||dt<=0)return {changed:false};
  dt=Math.min(.09,dt);
  if(!runner)runner=makeRunner(p);
  const r=runner;
  if(r.wait>0){r.wait=Math.max(0,r.wait-dt);return {changed:false,view:r.result};}
  const desired=stage(p);
  if((desired==='plow'||desired==='seed')&&!farm.setCrop(p.id,plan.crop))return {changed:false,view:{id:p.id,kind:'blocked'}};
  let job=desired;
  if((desired==='grow'||desired==='harvest'||desired==='deliver')&&!r.parked.tractor&&parkCandidates('tractor',p,r.dock).length)job='parkTractor';
  if(desired==='plow'&&r.lastDelivered&&!r.parked.combine&&parkCandidates('combine',p,r.dock).length)job='parkCombine';
  const machine=(job==='plow'||job==='seed'||job==='parkTractor')?'tractor':'combine';
  return workFrame(r,farm.get(p.id),job,dt,plan,machine,false);
 }
 function workFrame(r,p,job,dt,plan,machine,itinerary){
  const parking=job==='parkTractor'||job==='parkCombine',transit=job==='transit';
  if(job==='grow'){
   r.job=job;r.path=null;r.result={id:p.id,kind:job,dock:r.dock};
   return {changed:false,view:r.result};
  }
  if(r.job!==job){
   r.job=job;r.path=null;r.cursor=0;r.target=null;r.retry=0;
   if(job==='seed'){r.parked.tractor=false;r.lastDelivered=false;}else if(job==='harvest')r.parked.combine=false;
   r.motion={...blankMotion(),...getPose(machine,p,itinerary)};r.motion.speed=0;r.motion.down=false;
  }
  const m=r.motion;
  const present=(kind=job,changed=false,unloading=false)=>{
   const view={id:p.id,kind,machine,dock:r.dock,motion:m,unloading};r.result=view;
   return {changed,view};
  };
  m.travel=0;
  if(job==='deliver'&&p.stock>=MAX_FIELD_STOCK&&withinUnloadReach(r.dock,m.x,m.z)){m.speed=0;m.down=false;return present('full');}
  const safe=(x,z,yaw)=>canDrive(machine,p,x,z,yaw);
  if(machine==='tractor'&&(job==='plow'||job==='seed'||transit)&&prepareImplement){
   const task=transit?(p.cover.includes('0')?'plow':'seed'):job;
   const swapping=prepareImplement(task,m,dt,safe);
   if(swapping){r.path=null;r.retry=0;return present(swapping);}
  }
  if(!Number.isFinite(m.x)||!safe(m.x,m.z,m.yaw)){
   m.speed=0;m.down=false;return present('blocked');
  }
  const b=[Math.max(0,Math.floor(Math.min(p.x-(transit?24:8),m.x-(transit?24:4)))),Math.max(0,Math.floor(Math.min(p.z-(transit?24:8),m.z-(transit?24:4)))),
   Math.min(worldWidth-1,Math.ceil(Math.max(p.x+p.width+(transit?24:7),m.x+(transit?24:4)))),
   Math.min(worldDepth-1,Math.ceil(Math.max(p.z+p.depth+(transit?24:7),m.z+(transit?24:4))))];
  if(r.retry>0){r.retry-=dt;m.speed=0;m.down=false;return present('blocked');}
  const route=(target)=>routeHelper(m,target,safe,b);
  if(!r.path){
   if(transit){
    const candidates=[];
    if(machine==='combine')candidates.push(...parkCandidates(machine,p,r.dock));
    for(const [x,z] of [[p.x-2,p.z],[p.x+p.width+1,p.z],[p.x,p.z-2],[p.x,p.z+p.depth+1],[p.x,p.z],[p.x+p.width-1,p.z+p.depth-1]]){
     const yaw=yawOf(p.x+(p.width-1)*.5-x,p.z+(p.depth-1)*.5-z);
     candidates.push({x,z,yaw});
    }
    candidates.sort((a,b)=>((a.x-m.x)**2+(a.z-m.z)**2)-((b.x-m.x)**2+(b.z-m.z)**2));
    for(const q of candidates){const path=route(q);if(path){r.path=path;r.target=q;break;}}
   }else if(parking){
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
    const cut=job==='harvest'?COMBINE_HEADER:tractorCut(job);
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
  m.down=!parking&&!transit&&job!=='deliver'&&r.path.length<=2&&!next.reverse&&Math.abs(delta(heading,r.target.yaw))<.2;
  if(Math.abs(diff)>.035){
   const yaw=m.yaw+clamp(diff,-dt*3,dt*3);
   if(!safe(m.x,m.z,yaw)){r.path=null;r.retry=1;m.speed=0;return present('blocked');}
   m.yaw=yaw;m.steer=clamp(diff,-.6,.6);m.speed=0;
   setPose(machine,m,p.id);return present();
  }
  if(distance>.0001){
   const speed=transit?3.6:job==='deliver'?3:job==='harvest'?2.45:2.8;
   const step=Math.min(distance,dt*speed),x=m.x+(next.x-m.x)*step/distance,z=m.z+(next.z-m.z)*step/distance;
   if(!safe(x,z,heading)){r.path=null;r.retry=1;m.speed=0;return present('blocked');}
   Object.assign(m,{x,z,yaw:heading,steer:0,speed:next.reverse?-speed:speed,travel:next.reverse?-step:step});setPose(machine,m,p.id);return present();
  }
  r.path.shift();if(r.path.length)return present();
  m.speed=0;m.steer=0;r.path=null;
  if(parking){r.parked[machine]=true;return present();}
  if(transit){r.arrived=true;return present();}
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
 return {configure,enable,remove,frame,setSequence,enableSequence,
  itinerary:()=>sequence?{...sequence,stops:sequence.stops.map(v=>({...v}))}:null,
  itineraryStatus:kind=>{
   if(!sequence)return null;
   if(!sequence.repeat&&sequence[kind]>=sequence.stops.length)return {kind:'done'};
   const id=sequence.stops[sequence[kind]%sequence.stops.length]?.id;
   return {id,kind:sequence.enabled?(sequenceRunners[kind]?.result?.kind??'waiting'):'paused'};
  },
  loadSequence(data){
   if(!data||!Array.isArray(data.stops))return;
   // Validate references and types, but don't revalidate the previous seed
   // as though this existing itinerary were a new order.
   if(!data.stops.every(s=>s&&farm.get(s.id)&&Object.hasOwn(CROPS,s.crop)))return;
   if(data.stops.length<2||data.stops.length>12||new Set(data.stops.map(s=>s.id)).size!==data.stops.length)return;
   const cursor=k=>Number.isSafeInteger(data[k])&&data[k]>=0&&data[k]<Number.MAX_SAFE_INTEGER-1?data[k]:0;
   const tractor=cursor('tractor'),combine=cursor('combine');
   sequence={stops:data.stops.map(s=>({id:s.id,crop:s.crop,sow:s.sow!==false,hold:s.hold===true})),repeat:data.repeat===true,enabled:false,tractor,combine};
   if(data.enabled===true)enableSequence(true);
  },
  get activeId(){return activeId;},get itineraryRunning(){return !!sequence?.enabled;},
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
