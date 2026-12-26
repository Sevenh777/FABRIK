import {circuitAt,raptorRampAhead,raptorRampLip,raptorLoopGate,raptorLoopDeck,raptorLoopPoint,RAPTOR_LOOP_RADIUS} from './raptor-circuit-001.js?v=004';
import {roadMudAt} from './road-mud-001.js?v=002';

// Infer world scale from the procedural pickup's wheelbase, not from a nominal
// speed cap: 2.584 world units represent 3.270 metres (each cell is one unit).
const WHEELBASE_WORLD=2.584,WHEELBASE_METRES=3.270,TOP_SPEED=32;
export const METRES_PER_CELL=WHEELBASE_METRES/WHEELBASE_WORLD;
export const KMH_PER_CELL_RATE=3.6*METRES_PER_CELL;
export const RAPTOR_GEAR_STEP_KMH=14.5;
export const raptorKmh=speed=>Math.abs(speed)*KMH_PER_CELL_RATE;
export function raptorCameraSpeed(speed,portrait,first){
 const t=clamp((Math.abs(speed)-2)/18,0,1),effect=t*t*(3-2*t);
 return {fov:(first?(portrait?104:69):(portrait?53:47))+effect*(first?(portrait?4:7):8),
  followTightening:first?0:effect*.75};
}
export const RAPTOR=Object.freeze({powerCV:397,torqueNm:583,gears:10,zeroTo100:5.8,wadeMm:850,metres:[5.381,2.208,1.922],wheelbaseMetres:WHEELBASE_METRES,tire:'285/70 R17',gameMaxKmh:Math.round(raptorKmh(TOP_SPEED)),gameTopSpeed:TOP_SPEED,gameZeroTo100:5.8,scale:.79});
export const RAPTOR_MODES=Object.freeze(['2H','4A','4H','4L']);
export const RAPTOR_WHEELS=Object.freeze([[-.72,1.292],[.72,1.292],[-.72,-1.292],[.72,-1.292]]);
export const TIRE=.326;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const GRAVITY=9.81/METRES_PER_CELL;
const RAMP_PACE=11.3,RAMP_BRAKE=16;
const towards=(a,b,n)=>a+clamp(b-a,-n,n);
const mix=(a,b,t)=>a+(b-a)*t;
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.yaw);
const points=[...RAPTOR_WHEELS,[0,0],[-.68,1.91],[.68,1.91],[-.69,-1.91],[.69,-1.91]];
const clean=p=>({x:p.x,z:p.z,yaw:p.yaw});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

export function raptorCourse(w,spawn,freeExtra=()=>true){
 const candidates=[];
 for(const [dx,dz] of [[0,1],[1,0]])for(let z=5;z<w.H-5;z++)for(let x=5;x<w.W-5;x++){
  const i=w.idx(x,z);
  if(w.waterAt(i)!==1||w.waterAt(w.idx(x-dx,z-dz)))continue;
  let length=0;while(length<=7&&w.waterAt(w.idx(x+length*dx,z+length*dz))===1)length++;
  if(length<2||length>7||w.waterAt(w.idx(x+length*dx,z+length*dz)))continue;
  let ok=true;
  for(let l=-4;l<=length+3&&ok;l++)for(let s=-1;s<=1;s++){
   const j=w.idx(x+dx*l+dz*s,z+dz*l-dx*s);
   if(j<0||w.grid[j]||w.publicRoads.buildings[j]||w.publicRoads.mask[j]||w.protectedCells.has(j)||
     w.land[j]!=null||w.waterAt(j)!==(l>=0&&l<length?1:0)){ok=false;break;}
  }
  if(ok){const entry={x:x-3*dx,z:z-3*dz,yaw:Math.atan2(dx,dz)};
   candidates.push({entry,exit:{x:x+(length+2)*dx,z:z+(length+2)*dz},x,z,dx,dz,length,distance:distance(entry,spawn)});}
 }
 candidates.sort((a,b)=>a.distance-b.distance||a.z-b.z||a.x-b.x);
 const ford=candidates[0]??null,rocks=[];
 // Small course near the farm on plain soil. No rocks in traffic lanes or crops at spawn.
 const rect=w.starterRect;
 const free=(x,z)=>{const i=w.idx(x,z);return i>=0&&!w.waterAt(i)&&!w.publicRoads.mask[i]&&!w.publicRoads.buildings[i]&&
  !w.protectedCells.has(i)&&!w.grid[i]&&w.land[i]==null&&freeExtra(i,x,z)&&!(rect&&x>=rect.x-2&&x<rect.x+rect.width+2&&z>=rect.z-2&&z<rect.z+rect.depth+2);};
 // Place on a straight spur so players can run only one tire over the obstacle.
 let rockEntry=null;
 for(let r=9;r<=22&&!rockEntry;r++)for(const [u,v] of [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1]]){
  const x=Math.round(spawn.x+u*r),z=Math.round(spawn.z+v*r);
  if(![-2,-1,0,1,2].every(a=>[-3,-2,-1,0,1,2,3].every(b=>free(x+a,z+b))))continue;
  rockEntry={x,z:z-3,yaw:0};rocks.push({x:x-.72,z:z-.65,r:.72,h:.17},{x:x+.72,z:z+1.30,r:.95,h:.32});break;
 }
 return {ford,rocks,rockEntry};
}
export function raptorTerrain(w,rocks,mud,solid=()=>false,circuit=null){
 return {loopGate:(x,z,nx,nz,yaw)=>raptorLoopGate(circuit,x,z,nx,nz,yaw),loopDeck:(x,z,y)=>raptorLoopDeck(circuit,x,z,y),rampLip:(x,z,nx,nz)=>raptorRampLip(circuit,x,z,nx,nz),rampAhead:(x,z,yaw,d)=>raptorRampAhead(circuit,x,z,yaw,d),sample(x,z){
  const i=w.idx(Math.round(x),Math.round(z));
  if(i<0||w.agroBlockAt(i)||solid(x,z))return {blocked:true,height:0,depth:0,loose:false,rock:0,mud:0};
  const road=!!w.publicRoads.mask[i],water=road?0:w.waterAt(i),depth=water===1?.55:water>=2?1.05:0;
  const mudLevel=roadMudAt(mud,x,z)?.strength??0;
  let rock=0,height=road?.026:water===1?-.20:water?-.33:.019*Math.sin(1.9*x+.6*z)*Math.sin(1.3*z);
  for(const r of rocks){
   const t=distance(r,{x,z})/r.r;
   if(t<1){const uplift=r.h*(.5+.5*Math.cos(Math.PI*t));height+=uplift;rock=Math.max(rock,uplift);}
  }
  const track=circuitAt(circuit,x,z);height+=track.height;
  height-=mudLevel*.067;
  return {blocked:false,height,depth,rock,loose:!road||depth>0||mudLevel>.12||track.track,mud:mudLevel,ramp:(track.jump??0)>.035};
 }};
}
export function findRaptorStart(ground,spawn,free=()=>true){
 for(let d=3;d<=12;d++)for(const [x,z] of [[d,0],[-d,0],[0,d],[0,-d],[d,d],[-d,d],[d,-d],[-d,-d]]){
  const pose={x:spawn.x+x,z:spawn.z+z,yaw:0};
  if(free(pose)&&[-.90,0,.90].every(u=>[-2,0,2].every(v=>{const q=ground.sample(pose.x+u,pose.z+v);return !q.blocked&&!q.depth&&!q.rock;})))return pose;
 }
 return null;
}
function surface(ground,x,z,yaw,wheels){
 const s=Math.sin(yaw),c=Math.cos(yaw);let depth=0,rock=0,mud=0,loose=false,blocked=false,ramp=false;
 for(let i=0;i<points.length;i++){
  const [u,v]=points[i],q=ground.sample(x+u*c+v*s,z-u*s+v*c);
  depth=Math.max(depth,q.depth);rock=Math.max(rock,q.rock);mud=Math.max(mud,q.mud);loose||=q.loose;blocked||=q.blocked;ramp||=!!q.ramp;
  if(wheels&&i<4)wheels[i]=q.height;
 }
 return {depth,rock,mud,loose,blocked,ramp};
}
export function raptorProfile(mode,{depth,rock,mud,loose}){
 const front=mode==='2H'?0:mode==='4A'?(depth||mud>.13||rock>.08?.44:loose?.23:.12):.50;
 const low=mode==='4L';
 const obstacle=low?.40:mode==='4H'?.33:mode==='4A'?.24:.18;
 const water=mode==='2H'?.39:RAPTOR.wadeMm/1000;
 const forward=low?2.45:depth?(mode==='4H'?2.75:2.40):rock>.11?(mode==='4H'?3.65:3.25):
  mud>.08?RAPTOR.gameTopSpeed*(1-mud*(mode==='2H'?.61:mode==='4H'?.28:.35)):RAPTOR.gameTopSpeed;
 const accel=low?4.65:depth?1.34:mud>.15?mix(.65,1.34,front/.5):100/(KMH_PER_CELL_RATE*RAPTOR.gameZeroTo100);
 return {front,obstacle,water,forward,accel};
}
export function restoreRaptor(saved,ground,home){
 if(saved?.version!==1||!finite(saved.pose)||!RAPTOR_MODES.includes(saved.mode))return {pose:clean(home),mode:'2H'};
 const surf=surface(ground,saved.pose.x,saved.pose.z,saved.pose.yaw),limits=raptorProfile(saved.mode,surf);
 return !surf.blocked&&surf.depth<=limits.water&&surf.rock<=limits.obstacle?{pose:clean(saved.pose),mode:saved.mode}:{pose:clean(home),mode:'2H'};
}
export function createRaptorDrive(ground,pose,mode='2H'){
 const s={...clean(pose),speed:0,steer:0,travel:0,mode,front:0,note:'',bodyY:0,pitch:0,roll:0,
  contacts:[0,0,0,0],wheelHeight:[0,0,0,0],wheelVelocity:[0,0,0,0],wheelRoll:[0,0,0,0],gear:1,braking:false,reversing:false,sliding:false,headlights:false,motionYaw:pose.yaw,airborne:false,airRotation:0,recovering:0,loopAngle:null,loopY:0,landing:0};
 let throttle=0,vy=0,loop=null,pitchRate=0,safe=clean(pose),pace=Infinity,paceClock=0;
 const springs=(y)=>{s.wheelHeight.fill(y);s.wheelVelocity.fill(0);};

 function loopGround(note,yaw=s.yaw){
  loop=null;s.loopAngle=null;s.loopY=0;s.airRotation=0;s.yaw=s.motionYaw=yaw;
  surface(ground,s.x,s.z,s.yaw,s.contacts);s.bodyY=support();s.wheelHeight.splice(0,4,...s.contacts);
  safe=clean(s);s.note=note;
 }
 function runLoop(h,brake,handbrake,turn=0){
  const trackRadius=RAPTOR_LOOP_RADIUS*(loop.course.scale??1),radius=trackRadius-.56,a=s.loopAngle;
  s.steer=towards(s.steer,turn*.16,h*1.1);
  const slip=s.steer*s.speed*.32;
  loop.offset+=slip*h;

  const engine=throttle<0?throttle*1.7:throttle*3.45;
  const free=s.speed+(engine-GRAVITY*Math.sin(a))*h;
  s.speed=towards(free,0,h*(brake?13*clamp(Number(brake),0,1):handbrake?7:.33+Math.abs(s.speed)*.042));
  const end=2*Math.PI,next=clamp(a+s.speed*h/radius,0,end);
  const q=raptorLoopPoint(loop.course,next,loop.offset),dq=raptorLoopPoint(loop.course,next+.001,loop.offset);
  s.x=q.x;s.z=q.z;s.loopY=q.y+.028;s.loopAngle=next;s.note=s.speed<0?'Recuperando embalo · em ré':'Looping';s.pitch=s.roll=s.bodyY=0;
  const chord=trackRadius-Math.sqrt(trackRadius*trackRadius-RAPTOR_WHEELS[0][1]**2);
  springs(-chord);s.travel+=(next-a)*radius;
  for(let i=0;i<4;i++)s.wheelRoll[i]+=(next-a)*radius/TIRE;
  if(next>=end){
   loopGround('Looping completo',Math.atan2(dq.x-q.x,dq.z-q.z));return;
  }
  if(next===0&&loop.advanced&&s.speed<=0){
   const f=loop.yaw;s.x-=Math.sin(f)*.12;s.z-=Math.cos(f)*.12;
   loopGround('Sem embalo · a Raptor voltou');return;
  }
  loop.advanced||=next>.004;
  // For the inside of the track, centripetal acceleration plus the gravity
  // component is the normal force per unit mass. A negative value means the
  // tires would have to pull on the steel: detach and go ballistic instead.
  if((Math.abs(loop.offset)>.73&&next>.09)||(next>Math.PI*.5&&next<Math.PI*1.5&&s.speed*s.speed/radius+GRAVITY*Math.cos(next)<0)){
   const signed=s.speed,angle=next,arc=Math.hypot(dq.x-q.x,dq.y-q.y,dq.z-q.z);
   s.motionYaw=Math.atan2((dq.x-q.x)*signed,(dq.z-q.z)*signed);
   vy=signed*(dq.y-q.y)/arc;
   s.speed=Math.abs(signed)*Math.hypot(dq.x-q.x,dq.z-q.z)/arc;
   s.bodyY=s.loopY;s.loopY=0;s.airRotation=angle;s.loopAngle=null;s.airborne=true;
   pitchRate=signed/radius;loop=null;s.note='Perdeu contato com a pista';
  }
 }
 function support(){return s.contacts.reduce((a,b)=>a+b,0)*.25;}
 function floorAtTilt(){
  const t=Math.tan(s.pitch),r=Math.tan(s.roll);
  let y=-Infinity;
  for(let i=0;i<4;i++)y=Math.max(y,s.contacts[i]-RAPTOR_WHEELS[i][1]*t-RAPTOR_WHEELS[i][0]*r);
  return y;
 }
 function fly(h){
  const startY=s.bodyY,flipped=s.airRotation!==0;
  const ds=s.speed*h,x=s.x+Math.sin(s.motionYaw)*ds,z=s.z+Math.cos(s.motionYaw)*ds;
  const q=surface(ground,x,z,s.yaw);
  if(q.blocked||q.depth>raptorProfile(s.mode,q).water)s.speed=0;
  else{s.x=x;s.z=z;s.travel+=ds;}
  if(flipped)s.airRotation+=pitchRate*h;
  else s.pitch=clamp(s.pitch+pitchRate*h,-.45,.45);
  pitchRate*=Math.exp(-h*.9);
  surface(ground,s.x,s.z,s.yaw,s.contacts);
  s.bodyY=startY+vy*h-GRAVITY*h*h*.5;vy-=h*GRAVITY;
  const t=Math.tan(s.pitch),r=Math.tan(s.roll);
  const deck=flipped?ground.loopDeck?.(s.x,s.z,startY-.045):null;
  const supportY=flipped?Math.max(support(),deck?.y??-Infinity):floorAtTilt();
  const reach=flipped?Math.max(0,-Math.cos(s.airRotation)*1.5)+Math.abs(Math.sin(s.airRotation))*1.28:0;
  const floor=supportY+reach+.028;
  if(s.bodyY<=floor){
   s.airborne=false;s.landing=clamp(-vy/7,.14,1);s.bodyY=Math.max(floor,support());
   s.wheelHeight.splice(0,4,...s.contacts);s.wheelVelocity.fill(-Math.min(3.5,Math.max(0,-vy*.5)));
   s.speed*=1-.18*s.landing;vy=0;s.note='Aterrissagem';
   if(flipped){s.speed=0;s.recovering=.54;s.note='A Raptor caiu da pista';recoverY=supportY;}
   safe=clean(s);
  }else{
   s.note=flipped?'A Raptor perdeu contato':'No ar';
   for(let i=0;i<4;i++)s.wheelHeight[i]=s.bodyY+RAPTOR_WHEELS[i][1]*t+RAPTOR_WHEELS[i][0]*r-.035;
  }
 }
 let recoverY=0;
 function recover(h){
  s.recovering=Math.max(0,s.recovering-h);s.note='A Raptor caiu da pista';
  const target=Math.round(s.airRotation/(2*Math.PI))*2*Math.PI;
  s.airRotation=towards(s.airRotation,target,h*6.3);
  s.bodyY=recoverY+Math.max(0,-Math.cos(s.airRotation)*1.5)+Math.abs(Math.sin(s.airRotation))*1.28;
  if(!s.recovering){s.airRotation=0;s.bodyY=recoverY;s.wheelHeight.fill(recoverY);}
 }
 function suspension(dt,accel=0){
  const b=Math.min(.024,Math.max(.001,dt));let avg=0;
  for(let i=0;i<4;i++){
   const error=s.contacts[i]-s.wheelHeight[i];
   s.wheelVelocity[i]=(s.wheelVelocity[i]+error*b*99)*Math.exp(-b*11.5);
   s.wheelHeight[i]=clamp(s.wheelHeight[i]+s.wheelVelocity[i]*b,s.contacts[i]-.055,s.contacts[i]+.24);
   avg+=s.wheelHeight[i]*.25;
  }
  const pitch=clamp((s.wheelHeight[0]+s.wheelHeight[1]-s.wheelHeight[2]-s.wheelHeight[3])/5.168+accel*.011,-.23,.23);
  const roll=clamp((s.wheelHeight[1]+s.wheelHeight[3]-s.wheelHeight[0]-s.wheelHeight[2])/2.88-s.steer*s.speed*.018,-.24,.24);
  s.bodyY=mix(s.bodyY,avg,Math.min(1,b*7.8));s.pitch=mix(s.pitch,pitch,Math.min(1,b*8));s.roll=mix(s.roll,roll,Math.min(1,b*8));
 }
 surface(ground,s.x,s.z,s.yaw,s.wheelHeight);s.bodyY=s.wheelHeight.reduce((a,b)=>a+b,0)/4;
 function select(next){
  if(!RAPTOR_MODES.includes(next))return {ok:false,reason:'Modo desconhecido.'};
  if(next===s.mode)return {ok:true,reason:''};
  if((next==='4L'||s.mode==='4L')&&(Math.abs(s.speed)>.10||Math.abs(throttle)>.04))
   return {ok:false,reason:'Pare e solte o acelerador para trocar de ou para 4L.'};
  s.mode=next;return {ok:true,reason:''};
 }
 function rollingGate(x,z,nx,nz,yaw){return ground.loopGate?.(x,z,nx,nz,yaw);}
 function step(dt,gas,turn,{brake=false,handbrake=false,headlights=false}={}){
  dt=clamp(dt,0,.09);throttle=clamp(gas,-1,1);turn=clamp(turn,-1,1);s.travel=0;s.note='';
  s.braking=!!(brake||handbrake);s.reversing=throttle<-.04||s.speed<-.14;s.sliding=false;s.headlights=!!headlights;
  while(dt>1e-7){
   // Bound travel per collision sample, even below 30 FPS.
   const h=Math.min(dt,.022,.29/Math.max(1,Math.abs(s.speed)+.4));dt-=h;s.landing=Math.max(0,s.landing-h*3);
   if(loop){runLoop(h,brake,handbrake,turn);continue;}
   if(s.airborne){fly(h);continue;}
   if(s.recovering){recover(h);continue;}
   const now=surface(ground,s.x,s.z,s.yaw,s.contacts),p=raptorProfile(s.mode,now);
   const oldX=s.x,oldZ=s.z;
   const locked=s.mode==='4H'||s.mode==='4L',bind=locked&&!now.loose&&Math.abs(turn)>.65;
   s.front=p.front;
   const maxSteer=mix(.69,handbrake?.19:.092,clamp(Math.abs(s.speed)/22,0,1))*(bind?.75:1);
   s.steer=towards(s.steer,turn*maxSteer,h*2.6);
   paceClock-=h;
   if(s.speed>RAMP_PACE*.85&&paceClock<=0&&ground.rampAhead){
    const range=Math.max(4,(s.speed*s.speed-RAMP_PACE*RAMP_PACE)/(2*RAMP_BRAKE)+4);
    const end=ground.rampAhead(s.x,s.z,s.yaw,range);
    pace=Number.isFinite(end)?Math.sqrt(RAMP_PACE*RAMP_PACE+2*RAMP_BRAKE*Math.max(0,end-2.75)):Infinity;
    paceClock=.045;
   }else if(s.speed<RAMP_PACE*.82)pace=Infinity;
   const cap=throttle<0?(s.mode==='4L'?1.45:2.7):Math.min(p.forward,pace);
   const pedal=throttle>0&&p.forward>7?throttle**1.40:throttle;
   const target=pedal*cap*(bind?.76:1),last=s.speed;
   const burnout=brake&&s.mode==='2H'&&throttle>.32&&Math.abs(last)<.46;
   const pullFront=handbrake&&!brake&&p.front>.10&&throttle>.20;
   const drift=handbrake&&!brake&&Math.abs(last)>.80&&Math.abs(s.steer)>.11;
   if(brake)s.speed=towards(last,0,h*18*clamp(Number(brake),0,1));
   else if(handbrake){
    if(pullFront&&Math.abs(last)<1.25)s.speed=towards(last,throttle*1.54,h*1.50);
    else s.speed=towards(last,0,h*(drift?1.25:3.15));
   }else s.speed=towards(last,target,h*(last>pace+1?RAMP_BRAKE:Math.abs(target)<Math.abs(last)||target*last<0?7:p.accel*(.34+.66*Math.abs(pedal))));
   if(burnout)s.speed=0;
   const ds=s.speed*h,lateral=drift?clamp(1.65+Math.abs(s.speed)*.29,1.65,3):1;
   const yaw=s.yaw+ds*Math.tan(s.steer)*lateral/2.585;
   const ideal=(s.yaw+yaw)*.5;
   const skidRate=drift?(now.loose?.85:1.15):7.4;
   const nextHeading=s.motionYaw+clamp(Math.atan2(Math.sin(ideal-s.motionYaw),Math.cos(ideal-s.motionYaw)),-h*skidRate,h*skidRate);
   const heading=drift?nextHeading:ideal;
   const x=s.x+Math.sin(heading)*ds,z=s.z+Math.cos(heading)*ds;
   const gate=rollingGate(oldX,oldZ,x,z,yaw);
   if(gate&&!gate.blocked){
    loop=gate;s.loopAngle=0;s.loopY=0;s.yaw=gate.yaw;
    runLoop(h,brake,handbrake,turn);continue;
   }
   const deck=ground.loopDeck?.(x,z,s.bodyY+1.5);
   const oldDeck=deck?ground.loopDeck?.(oldX,oldZ,s.bodyY+1.5):null;
   const hittingDeck=deck?.y>.22&&(!oldDeck||deck.y>oldDeck.y+.016);
   const q=surface(ground,x,z,yaw),limits=raptorProfile(s.mode,q);
   let rolling=0;
   if(gate?.blocked||hittingDeck||q.blocked||q.depth>limits.water||q.rock>limits.obstacle){
    s.note=gate?.blocked||hittingDeck?'Alinhe na entrada do looping.':q.blocked?'Obstáculo sólido ou limite do mapa.':q.depth>RAPTOR.wadeMm/1000?'Água funda demais. Procure uma travessia rasa.':q.depth>limits.water?'Travessia rasa: ligue o 4x4.':'Obstáculo alto para este modo.';
    s.speed=0;
   }else{
    s.x=x;s.z=z;s.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));s.travel+=ds;rolling=ds;
    s.motionYaw=heading;s.sliding||=drift;
    s.note=burnout?'Rodas traseiras patinando':drift?'Traseira deslizando':pullFront?'Rodas dianteiras puxando · traseiras travadas':
     q.depth?'Travessia rasa':q.rock>.08?'Suspensão articulando':q.mud>.16?'Lama · tração mantida':
     bind?'Piso firme: prefira 4x2.':'';
   }
   for(let i=0;i<4;i++){
    const front=i<2;
    const lockedWheel=brake||handbrake&&!front;
    const spin=burnout&&!front?throttle*9.4*h:pullFront&&front?throttle*h*(.41+Math.max(0,1.4-Math.abs(s.speed))):0;
    s.wheelRoll[i]+=(lockedWheel?0:rolling/TIRE)+spin;
   }
   surface(ground,s.x,s.z,s.yaw,s.contacts);
   const rear=Math.abs(RAPTOR_WHEELS[2][1]),rx=rear*Math.sin(s.yaw),rz=rear*Math.cos(s.yaw);
   const grade=rolling>0?ground.rampLip?.(oldX-rx,oldZ-rz,s.x-rx,s.z-rz):0;
   if(grade>0&&s.speed>=4.6&&!q.depth&&!drift){
    const angle=Math.atan(grade),v=s.speed;
    vy=v*Math.sin(angle);s.speed=v*Math.cos(angle);s.airborne=true;
    s.pitch=clamp(s.pitch,-.035,angle*.72);pitchRate=-Math.min(.35,angle*.94);
    s.bodyY=Math.max(s.bodyY,floorAtTilt()+.043);
    const t=Math.tan(s.pitch),r=Math.tan(s.roll);
    for(let i=0;i<4;i++)s.wheelHeight[i]=s.bodyY+RAPTOR_WHEELS[i][1]*t+RAPTOR_WHEELS[i][0]*r-.035;
    s.note='No ar';
   }else{
    suspension(h,(s.speed-last)/h);safe=clean(s);
   }
  }
  const kmh=raptorKmh(s.speed);
  s.gear=s.speed<-.05?'R':Math.abs(throttle)<.02&&kmh<1?'N':Math.min(10,1+Math.floor(kmh/RAPTOR_GEAR_STEP_KMH));
  return s;
 }
 return {state:s,step,select,snapshot:()=>({version:1,pose:clean(s.airborne||loop?safe:s),mode:s.mode})};
}
