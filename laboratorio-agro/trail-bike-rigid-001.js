import R from '@dimforge/rapier3d-compat';
import {Euler,Quaternion,Vector3} from 'three';
import {createVehicleGround,initRaptorRigid,RIGID_RAPTOR} from './raptor-rigidbody-001.js?v=008';

export const initTrailBikeRigid=initRaptorRigid;
const H=RIGID_RAPTOR.dt,M=204,CG=.52;
const DOWN={x:0,y:-1,z:0},AXLE={x:-1,y:0,z:0};
const wheels=[{z:.60,r:.306,rest:.18,top:.485},{z:-.55,r:.286,rest:.17,top:.455}];
const point=(x,y,z)=>({x,y,z});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const clean=({x,z,yaw})=>({x,z,yaw});
const yawQ=yaw=>({x:0,y:Math.sin(yaw*.5),z:0,w:Math.cos(yaw*.5)});

export function createTrailBikeRigid(land,start,{deck=null,traffic=()=>false,terrainRevision=()=>0}={}){
 const world=new R.World(point(0,-RIGID_RAPTOR.gravity,0));world.timestep=H;
 world.integrationParameters.numSolverIterations=6;
 const {deckCollider,wheelFilter,stream}=createVehicleGround(world,land,deck,.35);
 const baseline=land.sample(start.x,start.z).height;
 const body=world.createRigidBody(R.RigidBodyDesc.dynamic()
  .setTranslation(start.x,baseline+CG+.035,start.z).setRotation(yawQ(start.yaw))
  .setCcdEnabled(true).setCanSleep(false).setLinearDamping(.065).setAngularDamping(.48)
  .setAdditionalMassProperties(M,point(0,0,0),point(53,48,22),yawQ(0)));
 for(const [y,z,w,h,l] of [[-.17,0,.146,.146,.40],[.18,-.20,.125,.135,.21],[.10,.20,.105,.13,.16]])
  world.createCollider(R.ColliderDesc.cuboid(w,h,l).setTranslation(0,y,z).setDensity(0).setFriction(.65).setRestitution(.04),body);
 const vehicle=world.createVehicleController(body);vehicle.indexUpAxis=1;vehicle.setIndexForwardAxis=2;
 for(const [i,w] of wheels.entries()){
  vehicle.addWheel(point(0,w.top-CG,w.z),DOWN,AXLE,w.rest,w.r);
  vehicle.setWheelSuspensionStiffness(i,64);
  vehicle.setWheelSuspensionCompression(i,5.2);vehicle.setWheelSuspensionRelaxation(i,6);
  vehicle.setWheelMaxSuspensionTravel(i,.12);vehicle.setWheelMaxSuspensionForce(i,6300);
  vehicle.setWheelSideFrictionStiffness(i,1.38);
 }
 const q=new Quaternion(),f=new Vector3(),up=new Vector3(),angles=new Euler(0,0,0,'YXZ'),torque=new Vector3();
 const pose={...clean(start),speed:0,steer:0,bodyY:baseline,airborne:false,fallen:false,withinDeck:false,
  bikePhysics:true,q:yawQ(start.yaw),wheelRoll:[0,0],wheelOffset:[0,0],contacts:0};
 let safe=clean(start),lastSafe=clean(start),acc=0,steer=0,downFor=0,distance=0,revision=terrainRevision();
 function orientation(rot){
  q.copy(rot);angles.setFromQuaternion(q);f.set(0,0,1).applyQuaternion(q);up.set(0,1,0).applyQuaternion(q);
 }
 function read(){
  const p=body.translation(),v=body.linvel();orientation(body.rotation());
  pose.q.x=q.x;pose.q.y=q.y;pose.q.z=q.z;pose.q.w=q.w;
  pose.x=p.x;pose.z=p.z;pose.bodyY=p.y-CG;pose.steer=steer;
  if(Math.hypot(f.x,f.z)>.06)pose.yaw=Math.atan2(f.x,f.z);
  pose.speed=Math.hypot(v.x,v.z)*((v.x*f.x+v.z*f.z)<-.04?-1:1);
  pose.contacts=0;pose.withinDeck=false;
  for(let i=0;i<2;i++){
   if(vehicle.wheelIsInContact(i)){
    pose.contacts++;
    if(deckCollider&&vehicle.wheelGroundObject(i)?.handle===deckCollider.handle)pose.withinDeck=true;
   }
   pose.wheelRoll[i]=vehicle.wheelRotation(i)??0;
   const w=wheels[i],isFront=i===0,restY=isFront?.305:.285;
   pose.wheelOffset[i]=clamp(w.top-(vehicle.wheelSuspensionLength(i)??w.rest)-restY,-.115,.115);
  }
  const down=up.y<.5;
  pose.airborne=pose.contacts===0&&!down;
  if(downFor>.30||p.y<land.sample(p.x,p.z).height-1.4)pose.fallen=true;
  if(!pose.fallen&&!pose.withinDeck&&pose.contacts===2&&up.y>.85&&Math.abs(v.y)<.65&&
   !land.sample(p.x,p.z).blocked&&!traffic(p.x,p.z,pose.yaw)){
   lastSafe=clean(pose);
   if(Math.hypot(lastSafe.x-safe.x,lastSafe.z-safe.z)>1.25)safe=lastSafe;
  }
 }
 function step(gas,turn){
  const p=body.translation(),rot=body.rotation(),v=body.linvel(),a=body.angvel();
  stream(p.x,p.z);
  orientation(rot);
  const beforeYaw=Math.hypot(f.x,f.z)>.06?Math.atan2(f.x,f.z):pose.yaw;
  const speed=v.x*f.x+v.y*f.y+v.z*f.z,abs=Math.abs(speed),surface=land.sample(p.x,p.z);
  const contact=Number(vehicle.wheelIsInContact(0))+Number(vehicle.wheelIsInContact(1));
  const falling=up.y<.5;downFor=falling?downFor+H:0;
  if(falling||pose.fallen)gas=turn=0;
  const target=turn*(.52/(1+abs*.25));
  steer+=clamp(target-steer,-H*3.9,H*3.9);
  // Simulate the rider balancing the frame instead of locking the bike upright.
  body.resetTorques(false);
  if(contact&&up.y>.45&&!pose.fallen){
   const lean=-steer*Math.min(1.32,abs*.22);
   const rollRate=a.x*f.x+a.y*f.y+a.z*f.z;
   torque.copy(f).multiplyScalar(clamp((lean-angles.z)*1850-rollRate*410,-1650,1650));
   body.addTorque(torque,false);
  }
  const max=gas<0?1.04:(surface.mud??0)>.16?6.6:10.4;
  const opposing=gas*speed<-.08,grip=pose.withinDeck?1.7:surface.loose?1.53-(surface.mud??0)*.64:1.76;
  const engine=M*4.85*Math.abs(gas)*Math.sign(gas)*clamp(1.12-abs/max,0,1);
  for(let i=0;i<2;i++){
   vehicle.setWheelSteering(i,i===0?steer:0);
   vehicle.setWheelEngineForce(i,i===1&&!opposing?engine:0);
   vehicle.setWheelBrake(i,opposing?M*H*3.8:Math.abs(gas)<.04?(abs<.24?8:M*H*2.6):0);
   vehicle.setWheelFrictionSlip(i,grip);
  }
  vehicle.updateVehicle(H,R.QueryFilterFlags.EXCLUDE_DYNAMIC,undefined,wheelFilter);
  world.step();
  const end=body.translation(),endQ=body.rotation();
  orientation(endQ);
  const yaw=Math.hypot(f.x,f.z)>.06?Math.atan2(f.x,f.z):beforeYaw;
  if(!traffic(p.x,p.z,beforeYaw)&&traffic(end.x,end.z,yaw)&&end.y-CG<land.sample(end.x,end.z).height+.84){
   body.setTranslation(p,true);body.setRotation(rot,true);
   body.setLinvel(point(0,Math.min(0,v.y),0),true);body.setAngvel(point(0,0,0),true);
  }else distance+=Math.hypot(end.x-p.x,end.z-p.z)*Math.sign(speed);
 }
 stream(start.x,start.z);
 world.step();for(let i=0;i<32;i++)step(0,0);read();
 return {pose,body,
  update(dt,gas,turn){
   if(revision!==terrainRevision()){revision=terrainRevision();stream(pose.x,pose.z,true);}
   distance=0;acc+=clamp(dt,0,.10);
   while(acc>=H-1e-9){step(gas,turn);acc-=H;}
   read();return distance;
  },
  parkPose(){return pose.airborne||pose.fallen||pose.withinDeck?{...safe}:clean(pose);},
  recover(){
   if(!pose.fallen&&!pose.airborne&&Math.abs(pose.speed)>.3)return false;
   if(pose.airborne&&!pose.fallen)return false;
   const p=traffic(safe.x,safe.z,safe.yaw)?lastSafe:safe;
   if(traffic(p.x,p.z,p.yaw))return false;
   body.setTranslation(point(p.x,land.sample(p.x,p.z).height+CG+.055,p.z),true);
   body.setRotation(yawQ(p.yaw),true);
   body.setLinvel(point(0,0,0),true);body.setAngvel(point(0,0,0),true);
   acc=steer=downFor=0;pose.fallen=false;
   for(let i=0;i<35;i++)step(0,0);distance=0;read();return true;
  },
  relocate(p){
   body.setTranslation(point(p.x,land.sample(p.x,p.z).height+CG+.055,p.z),true);
   body.setRotation(yawQ(p.yaw),true);body.setLinvel(point(0,0,0),true);body.setAngvel(point(0,0,0),true);
   acc=steer=downFor=0;pose.fallen=false;safe=clean(p);lastSafe=clean(p);
   stream(p.x,p.z,true);for(let i=0;i<35;i++)step(0,0);distance=0;read();return true;
  },
  dispose:()=>world.free()
 };
}
