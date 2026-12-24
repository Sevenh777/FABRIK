import R from '@dimforge/rapier3d-compat';
import {Quaternion,Vector3,Euler} from 'three';
import {RAPTOR,RAPTOR_WHEELS,raptorKmh,RAPTOR_GEAR_STEP_KMH,METRES_PER_CELL,TIRE} from './ranger-raptor-001.js?v=007';

// World units are cells, time is seconds, mass is in kg. The geometry of the
// prototype pickup is not an engineering model; mass/inertia are tunable.
export const RIGID_RAPTOR=Object.freeze({mass:3050,cg:.65,steerLow:.69,steerHigh:.12,dt:1/120,gravity:9.81/METRES_PER_CELL});
const H=RIGID_RAPTOR.dt,CG=RIGID_RAPTOR.cg,M=RIGID_RAPTOR.mass,DOWN={x:0,y:-1,z:0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const signed=(v,a)=>Math.min(Math.abs(v),a)*Math.sign(v);
const approach=(a,b,h)=>a+signed(b-a,h);
const uniform=(x,y,z)=>({x,y,z});
let init;
export function initRaptorRigid(){return init??=R.init().catch(e=>{init=null;throw e;});}

// Shared collision tiles: terrain triangles, optional steel deck and hull-only obstacles.
export function createVehicleGround(world,land,deck=null,waterLimit=.85){
 const mesh=(vertices,index)=>world.createCollider(R.ColliderDesc.trimesh(vertices,index,R.TriMeshFlags.FIX_INTERNAL_EDGES)
  .setFriction(.72).setRestitution(.025));
 const deckCollider=deck?mesh(deck.vertices,deck.index):null;
 const blockHandles=new Set();
 const wheelFilter=c=>!blockHandles.has(c.handle);
 const tiles=new Map(),tilesToDrop=[];
 const tileSize=12,offset=land.terrainResolution??2,resolution=tileSize*offset+1;
 let tileX,tileZ,obstacleRevision,terrainRevision;
 const obstacleColliders=[],obstacleHandles=new Set();
 const obstacleAxis=new Vector3(),obstacleUp=new Vector3(0,1,0),obstacleRotation=new Quaternion();
 function syncObstacles(tx,tz){
  if(!land.wheelObstacles)return;
  for(const c of obstacleColliders){blockHandles.delete(c.handle);world.removeCollider(c,false);}
  obstacleColliders.length=0;obstacleHandles.clear();
  for(const o of land.wheelObstacles((tx+.5)*tileSize,(tz+.5)*tileSize,2*tileSize)){
   const a=o.a,b=o.b;
   obstacleAxis.set(b.x-a.x,b.y-a.y,b.z-a.z);
   const length=obstacleAxis.length();
   if(!(length>.001&&o.radius>0))continue;
   obstacleRotation.setFromUnitVectors(obstacleUp,obstacleAxis.normalize());
   // Both wheel suspension queries and the rigid chassis resolve the same
   // round wooden surface. Never add these to the hull-only block set.
   const collider=world.createCollider(R.ColliderDesc.cylinder(length/2,o.radius)
    .setTranslation((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
    .setRotation(obstacleRotation).setFriction(.78).setRestitution(.025));
   obstacleColliders.push(collider);if(o.hullOnly)blockHandles.add(collider.handle);else obstacleHandles.add(collider.handle);
  }
 }
 function tile(tx,tz){
  const baseX=tx*tileSize,baseZ=tz*tileSize,res=resolution,vertices=new Float32Array(res*res*3),ids=[];
  let v=0;
  for(let j=0;j<res;j++)for(let i=0;i<res;i++){
   const x=baseX+i/offset,z=baseZ+j/offset;
   vertices[v++]=x;vertices[v++]=land.sample(x,z).height;vertices[v++]=z;
   if(i+1<res&&j+1<res){const k=j*res+i;ids.push(k,k+res,k+1,k+1,k+res,k+res+1);}
  }
  const blocks=[];
  // Existing world obstacles are solid to the hull, not suspension rays.
  for(let j=0;j<tileSize;j++)for(let i=0;i<tileSize;i++){
   const x=baseX+i,z=baseZ+j,a=land.sample(x,z);
   if(a.blocked||a.depth>waterLimit){
    const o=world.createCollider(R.ColliderDesc.cuboid(.5,.92,.5).setTranslation(x,.90,z).setFriction(.36));
    blocks.push(o);blockHandles.add(o.handle);
   }
  }
  return {tx,tz,mesh:mesh(vertices,new Uint32Array(ids)),blocks};
 }
 function stream(x,z,refresh=false){
  const tx=Math.floor(x/tileSize),tz=Math.floor(z/tileSize);
  const revision=land.obstacleRevision?.(),groundRevision=land.terrainRevision?.(),obstaclesChanged=revision!==obstacleRevision;
  obstacleRevision=revision;
  if(groundRevision!==terrainRevision){refresh=true;terrainRevision=groundRevision;}
  if(tx===tileX&&tz===tileZ&&!refresh){if(obstaclesChanged)syncObstacles(tx,tz);return;}
  if(refresh){for(const t of tiles.values()){world.removeCollider(t.mesh,false);for(const b of t.blocks){blockHandles.delete(b.handle);world.removeCollider(b,false);}}tiles.clear();}
  tileX=tx;tileZ=tz;
  for(let a=tx-1;a<=tx+1;a++)for(let b=tz-1;b<=tz+1;b++){
   const key=a+','+b;if(!tiles.has(key))tiles.set(key,tile(a,b));
  }
  for(const [k,t] of tiles)if(Math.abs(t.tx-tx)>1||Math.abs(t.tz-tz)>1)tilesToDrop.push([k,t]);
  for(const [k,t] of tilesToDrop){world.removeCollider(t.mesh,false);for(const b of t.blocks){blockHandles.delete(b.handle);world.removeCollider(b,false);}tiles.delete(k);}
  tilesToDrop.length=0;syncObstacles(tx,tz);
 }
 return {deckCollider,wheelFilter,stream,obstacleHandles};
}

// The steel deck uses the exact triangles rendered by Three.js, not a path.
// Welded internal edges avoid artificial impulses at triangle seams.
export function createRaptorRigid(land,pose,mode='2H',deck=null,profile={}){
 const CG=profile.cg??RIGID_RAPTOR.cg,M=profile.mass??RIGID_RAPTOR.mass,rideHeight=profile.rideHeight??CG;
 const wheelPoints=profile.wheels??RAPTOR_WHEELS,tire=profile.tire??TIRE,rest=profile.rest??.32,mount=profile.mount??-.055;
 const world=new R.World(uniform(0,-RIGID_RAPTOR.gravity,0));world.timestep=H;
 world.integrationParameters.numSolverIterations=6;
 const yawQ=yaw=>({x:0,y:Math.sin(yaw*.5),z:0,w:Math.cos(yaw*.5)});
 const ch=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(pose.x,land.sample(pose.x,pose.z).height+rideHeight+.08,pose.z)
  .setRotation(yawQ(pose.yaw)).setCcdEnabled(true).setCanSleep(false).setLinearDamping(.014).setAngularDamping(.34)
  .setAdditionalMassProperties(M,uniform(0,0,0),uniform(...(profile.inertia??[5650,5350,1410])),yawQ(0)));
 const hull=(x,y,z,hx,hy,hz)=>world.createCollider(R.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z)
  .setDensity(0).setFriction(.56).setRestitution(.07),ch);
 if(profile.hulls){for(const h of profile.hulls)hull(...h);}else{
 hull(0,-.065,0,.72,.22,1.58);
 hull(0,.035,1.77,.69,.14,.27);hull(0,.03,-1.79,.70,.15,.28);
 hull(0,.52,.06,.63,.38,.94);}
 const controller=world.createVehicleController(ch);controller.indexUpAxis=1;controller.setIndexForwardAxis=2;
 for(let i=0;i<4;i++){
  const [x,z]=wheelPoints[i];
  controller.addWheel(uniform(x,mount,z),DOWN,uniform(-1,0,0),rest,tire);
  controller.setWheelSuspensionStiffness(i,profile.stiffness??38);
  controller.setWheelSuspensionCompression(i,profile.compression??6.25);controller.setWheelSuspensionRelaxation(i,profile.relaxation??7.1);
  controller.setWheelMaxSuspensionForce(i,profile.maxForce??28500);
  controller.setWheelMaxSuspensionTravel(i,profile.travel??.24);
  controller.setWheelSideFrictionStiffness(i,1.16);
 }
 const {deckCollider,wheelFilter,stream,obstacleHandles}=createVehicleGround(world,land,deck,profile.waterLimit??.85);
 const q=new Quaternion(),p=new Vector3(),f=new Vector3(),localUp=new Vector3(),rel=new Vector3(),angles=new Euler(0,0,0,'YXZ');
 const wheelBase=Array.from({length:4},()=>({length:rest,rotation:0,contact:false,load:0}));
 const state={...pose,mode,speed:0,steer:0,headlights:false,gear:'N',travel:0,bodyY:0,loopY:0,loopAngle:null,
  airborne:false,braking:false,reversing:false,sliding:false,front:0,note:'',wheelRoll:[0,0,0,0],pitch:0,roll:0,
  rigid:{x:pose.x,y:CG,z:pose.z,q:{...yawQ(pose.yaw)},cg:CG,wheels:wheelBase}};
 let safe={x:pose.x,z:pose.z,yaw:pose.yaw},acc=0,upside=0,speedInput=0,stuckTime=0;
 const recoveryTrail=[{...safe}],driveWeights=[1,1,1,1];
 const tireSpin=[0,0,0,0],axleAngularRate=[0,0,0,0];
 function read(){
  const a=ch.translation(),v=ch.linvel(),b=ch.rotation(),rigid=state.rigid;
  p.set(a.x,a.y,a.z);q.set(b.x,b.y,b.z,b.w);angles.setFromQuaternion(q);
  f.set(0,0,1).applyQuaternion(q);localUp.set(0,1,0).applyQuaternion(q);
  state.x=a.x;state.z=a.z;state.bodyY=a.y-CG;state.yaw=Math.hypot(f.x,f.z)>.05?Math.atan2(f.x,f.z):state.yaw;
  state.pitch=-angles.x;state.roll=angles.z;
  state.speed=Math.hypot(v.x,v.y,v.z)*(v.x*f.x+v.y*f.y+v.z*f.z<-.04?-1:1);
  state.reversing=speedInput<-.05||state.speed<-.4;
  state.gear=state.reversing?'R':Math.abs(state.speed)<.17&&Math.abs(speedInput)<.05?'N':Math.min(RAPTOR.gears,1+Math.floor(raptorKmh(state.speed)/RAPTOR_GEAR_STEP_KMH));
  rigid.x=a.x;rigid.y=a.y;rigid.z=a.z;rigid.q.x=b.x;rigid.q.y=b.y;rigid.q.z=b.z;rigid.q.w=b.w;
  let on=0,deckOn=0;
  for(let i=0;i<4;i++){
   const w=wheelBase[i];
   w.contact=controller.wheelIsInContact(i);w.length=controller.wheelSuspensionLength(i)??rest;
   w.obstacle=w.contact&&obstacleHandles.has(controller.wheelGroundObject(i)?.handle);
   w.drive=controller.wheelEngineForce(i)??0;w.slip=profile.allTerrainDrive?axleAngularRate[i]:0;
   w.rotation=controller.wheelRotation(i)??0;w.load=controller.wheelSuspensionForce(i)??0;
   state.wheelRoll[i]=w.rotation+tireSpin[i];
   if(w.contact){on++;if(deckCollider&&controller.wheelGroundObject(i)?.handle===deckCollider.handle)deckOn++;}
  }
  state.airborne=on===0;
  rigid.tireContacts=on;rigid.deckContacts=deckOn;rigid.up=localUp.y;
  if(on>=3&&localUp.y>.72&&!deckOn&&Math.abs(v.y)<.9&&!land.sample(a.x,a.z).blocked){
   safe={x:a.x,z:a.z,yaw:state.yaw};
   if(profile.allTerrainDrive&&!wheelBase.some(w=>w.obstacle)&&Math.abs(state.speed)>.5){
    const last=recoveryTrail.at(-1);
    if(Math.hypot(a.x-last.x,a.z-last.z)>.85){
     recoveryTrail.push({...safe});if(recoveryTrail.length>16)recoveryTrail.shift();
    }
   }
  }
  state.stuck=!!profile.allTerrainDrive&&stuckTime>=1.25;
  state.note=upside>.36?'Capotou · use Recuperar':state.stuck?'Preso · tente ré ou Recuperar':deckOn?'Pneus na pista':on===0?'Sem contato com o chão':on<4?'Suspensão articulando':state.sliding?'Traseira deslizando':state.mode==='4H'?'4x4':'Tração traseira';
 }
 function simulate(throttle,steer,brake,handbrake){
  const start=ch.translation(),v=ch.linvel(),rotation=ch.rotation();
  stream(start.x,start.z);
  q.set(rotation.x,rotation.y,rotation.z,rotation.w);f.set(0,0,1).applyQuaternion(q);
  const forward=v.x*f.x+v.y*f.y+v.z*f.z,speed=Math.abs(forward),terrain=land.sample(start.x,start.z);
  const limit=throttle<0?2.85:terrain.depth>.1?(state.mode==='4H'?3.1:2.4):(profile.topSpeed??RAPTOR.gameTopSpeed);
  const blend=clamp((speed-2.7)/21,0,1);
  const wheelTurn=((profile.steerLow??RIGID_RAPTOR.steerLow)+((profile.steerHigh??RIGID_RAPTOR.steerHigh)-(profile.steerLow??RIGID_RAPTOR.steerLow))*blend)*steer;
  state.steer=approach(state.steer,wheelTurn,H*2.3);
  const drive=clamp(1.05-speed/limit,0,1)*M*(profile.acceleration??5.72)*(terrain.depth>.12?.73:1)*Math.abs(throttle)**1.16*Math.sign(throttle);
  const vdrag=.31*Math.hypot(v.x,v.y,v.z);
  ch.resetForces(false);ch.addForce(uniform(-v.x*vdrag,-v.y*vdrag,-v.z*vdrag),false);
  state.front=state.mode==='4H'?.5:0;state.sliding=handbrake&&speed>.9;
  let weightSum=4;
  if(profile.allTerrainDrive&&state.mode==='4H'){
   weightSum=0;
   for(let i=0;i<4;i++){
    // Torque bias: send most effort to tyres still supporting the vehicle,
    // while keeping the unloaded axle powered.
    driveWeights[i]=controller.wheelIsInContact(i)?clamp((controller.wheelSuspensionForce(i)??0)/(M*RIGID_RAPTOR.gravity/4),.55,1.6):.16;
    weightSum+=driveWeights[i];
   }
  }
  const burnout=state.mode==='2H'&&brake&&!handbrake&&throttle>.36&&speed<.30;
  for(let i=0;i<4;i++){
   const front=i<2,contact=controller.wheelContactPoint(i),surface=controller.wheelIsInContact(i)&&contact?land.sample(contact.x,contact.z):terrain;
   const onSteel=deckCollider&&controller.wheelGroundObject(i)?.handle===deckCollider.handle;
   const mud=surface.mud??0;
   const grip=onSteel?1.62:surface.depth>.08?.88:surface.loose?1.24-mud*.55:1.52;
   const powered=!front||state.mode==='4H', share=state.mode==='4H'?(profile.allTerrainDrive?driveWeights[i]/weightSum:.25):.5;
   const spinning=burnout&&!front&&controller.wheelIsInContact(i);
   const demand=powered&&!brake&&(!handbrake||front)?drive*share:0;
   // The ray vehicle reports rolling rotation, not free wheel spin. Animate
   // only the excess when a powered wheel is airborne or loses traction.
   const impulse=Math.abs(controller.wheelForwardImpulse(i)??0);
   const loss=profile.allTerrainDrive&&Math.abs(demand)>10?
    (!controller.wheelIsInContact(i)?1:clamp(1-impulse/(Math.abs(demand)*H),0,1)):0;
   const extra=profile.allTerrainDrive&&Math.abs(throttle)>.16&&!brake?
    Math.sign(throttle)*loss*Math.abs(throttle)*18:0;
   axleAngularRate[i]=approach(axleAngularRate[i],spinning?throttle*(grip<1.33?37:30):extra,H*(spinning||extra?36:62));
   tireSpin[i]+=axleAngularRate[i]*H;
   controller.setWheelSteering(i,front?state.steer:0);
   controller.setWheelFrictionSlip(i,handbrake&&!front?grip*.30:grip);
   controller.setWheelEngineForce(i,demand);
   const idle=Math.abs(throttle)<.05;
   const hold=idle?(speed<.17?58*(M/3050):(3.8+speed*.11)*(M/3050)):0;
   controller.setWheelBrake(i,brake?M*H*3.15*clamp(Number(brake),0,1):handbrake&&!front?M*H*2.1:hold);
  }
  controller.updateVehicle(H,R.QueryFilterFlags.EXCLUDE_DYNAMIC,undefined,wheelFilter);
  world.step();
  let end=ch.translation();
  if(profile.traffic){
   const rot=ch.rotation(),heading=Math.atan2(2*(rot.w*rot.y+rot.x*rot.z),1-2*(rot.x*rot.x+rot.y*rot.y));
   if(!profile.traffic(start.x,start.z,state.yaw)&&profile.traffic(end.x,end.z,heading)&&end.y-CG<land.sample(end.x,end.z).height+.85){
    ch.setTranslation(start,true);ch.setRotation(rotation,true);ch.setLinvel(uniform(0,Math.min(0,v.y),0),true);ch.setAngvel(uniform(0,0,0),true);end=ch.translation();
   }
  }
  state.travel+=Math.hypot(end.x-start.x,end.z-start.z)*Math.sign(forward);
  rel.set(0,1,0).applyQuaternion(q);
  const angular=ch.angvel();
  if(profile.allTerrainDrive){
   if(!brake&&Math.abs(throttle)>.35&&speed<.18&&Math.hypot(end.x-start.x,end.z-start.z)<.003)stuckTime+=H;
   else if(speed>.4)stuckTime=0;
   else if(stuckTime<1.25)stuckTime=0;
  }
  if(rel.y<.15&&Math.hypot(v.x,v.y,v.z)<.8&&Math.hypot(angular.x,angular.y,angular.z)<1.2)upside+=H;else upside=0;
 }
 stream(pose.x,pose.z);
 // Seed the query pipeline before spawning wheel forces, then settle the springs.
 world.step();for(let i=0;i<30;i++)simulate(0,0,false,false);
 state.travel=0;read();
 return {state,body:ch,
  step(dt,throttle,steer,{brake=false,handbrake=false,headlights=false}={}){
   state.travel=0;state.braking=brake||handbrake;state.headlights=headlights;speedInput=throttle;
   acc+=clamp(dt,0,.10);
   while(acc>=H-1e-9){simulate(throttle,steer,brake,handbrake);acc-=H;}
   read();return state;
  },
  select(next){if(next!=='2H'&&next!=='4H')return {ok:false,reason:'Selecione 4x2 ou 4x4.'};state.mode=next;return {ok:true,reason:''};},
  stalled:()=>upside>.36||state.stuck,
  recover(){
   const v=ch.linvel();
   if(Math.hypot(v.x,v.y,v.z)>1.15)return false;
   let previous=null;
   if(profile.allTerrainDrive&&(state.stuck||upside>.36||state.rigid.up<.55)){
    const free=p=>{
     const t=land.sample(p.x,p.z);
     if(t.blocked||t.depth>(profile.waterLimit??.85)||profile.traffic?.(p.x,p.z,p.yaw))return false;
     // Check the full wheel-width/chassis envelope in the actual physics
     // world. Only an explicit recovery can relocate a trapped vehicle.
     return !world.intersectionWithShape(uniform(p.x,t.height+rideHeight,p.z),yawQ(p.yaw),
      new R.Cuboid(1.03,.46,1.73),undefined,undefined,undefined,ch);
    };
    previous=[...recoveryTrail].reverse().find(p=>Math.hypot(p.x-state.x,p.z-state.z)>1.65&&free(p));
    if(!previous)for(let r=2.4;r<=6&&!previous;r+=.6)for(let k=0;k<8&&!previous;k++){
     const a=state.yaw+Math.PI+k*Math.PI/4,p={x:state.x+Math.sin(a)*r,z:state.z+Math.cos(a)*r,yaw:state.yaw};
     if(free(p))previous=p;
    }
    if(!previous)return false;
   }
   const {x,z,yaw}=previous??safe;
   ch.setTranslation(uniform(x,land.sample(x,z).height+rideHeight+.12,z),true);ch.setRotation(yawQ(yaw),true);
   ch.setLinvel(uniform(0,0,0),true);ch.setAngvel(uniform(0,0,0),true);
   acc=0;upside=0;stuckTime=0;for(let i=0;i<28;i++)simulate(0,0,false,false);
   state.travel=0;read();return true;
  },
  relocate(p){
   const {x,z,yaw}=p;
   ch.setTranslation(uniform(x,land.sample(x,z).height+rideHeight+.12,z),true);ch.setRotation(yawQ(yaw),true);
   ch.setLinvel(uniform(0,0,0),true);ch.setAngvel(uniform(0,0,0),true);
   acc=0;upside=0;stuckTime=0;safe={x,z,yaw};recoveryTrail.length=0;recoveryTrail.push({...safe});
   stream(x,z,true);for(let i=0;i<28;i++)simulate(0,0,false,false);
   state.travel=0;read();return true;
  },
  snapshot:()=>({version:1,pose:{...safe},mode:state.mode}),
  dispose:()=>world.free()
 };
}
