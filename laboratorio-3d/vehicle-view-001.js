import * as T from 'three';
import {makeTrailBike,poseTrailBike} from './trail-bike-001.js?v=003';
const visuals={trail:{make:makeTrailBike,pose:poseTrailBike}};
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// One pool for the active vehicle. No particle storage per parked vehicle.
function makeEffects(scene){
 const headlight=new T.SpotLight(0xffefc6,0,8,.55,.62,1.45);
 headlight.visible=false;scene.add(headlight,headlight.target);
 const particles=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false}),20);
 particles.frustumCulled=false;particles.visible=false;scene.add(particles);
 const pool=Array.from({length:20},()=>({life:0,p:new T.Vector3(),velocity:new T.Vector3()}));
 const o=new T.Object3D(),colour=new T.Color();
 let next=0,dust=0,exhaust=0;
 function emit(smoke,v,root){
  const p=pool[next];next=(next+1)%pool.length;
  p.smoke=smoke;p.life=smoke?.58:.38;p.max=p.life;
  if(smoke)p.p.set(.105,.42,.454);
  else p.p.set(.1*(Math.random()-.5),.038,.415);
  p.p.applyMatrix4(root.matrixWorld);
  p.velocity.set((Math.random()-.5)*(smoke?.11:.55),smoke?.19:.14+Math.random()*.38,smoke?.36:.58*Math.sign(v.speed));
  p.velocity.applyQuaternion(root.quaternion);
 }
 return function update(v,model,night,dt,simple,first){
  headlight.visible=!!v&&night>.18&&v.fuel>0;
  if(headlight.visible){
   const fork=model.parts.fork;
   headlight.position.set(0,0,-.145).applyMatrix4(fork.matrixWorld);
   headlight.target.position.set(0,-.56,-3.55).applyMatrix4(fork.matrixWorld);
   headlight.intensity=night*8;
  }
  if(!v||first){particles.visible=false;for(const p of pool)p.life=0;return;}
  dust+=dt*Math.abs(v.speed);
  if(dust>(simple?.6:.28)&&Math.abs(v.speed)>.8&&model.root.position.y<.05){dust=0;emit(false,v,model.root);}
  exhaust+=dt;
  if(exhaust>(simple?.29:.14)&&v.fuel){exhaust=0;emit(true,v,model.root);}
  let count=0;
  for(const p of pool){
   if(p.life<=0)continue;
   p.life-=dt;if(p.life<=0)continue;
   p.p.addScaledVector(p.velocity,dt);o.position.copy(p.p);
   const t=p.life/p.max;
   o.scale.setScalar((p.smoke?.032:.044)*Math.sin(Math.PI*t));
   o.rotation.set(t*3,0,t*5);o.updateMatrix();
   particles.setColorAt(count,colour.setHex(p.smoke?0x89908b:0xb29467).multiplyScalar(1-night*.73));
   particles.setMatrixAt(count++,o.matrix);
  }
  particles.count=count;particles.visible=!!count;
  if(count){particles.instanceMatrix.needsUpdate=true;particles.instanceColor.needsUpdate=true;}
 };
}

// Soft contact under the tyres, independent of the dynamic shadow budget.
function contactShadow(){
 const g=new T.CircleGeometry(1,16),colors=[];
 for(let i=0;i<g.attributes.position.count;i++)colors.push(.026,.031,.024,i?0:.65);
 g.setAttribute('color',new T.Float32BufferAttribute(colors,4));
 const shadow=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
 shadow.scale.set(.27,.67,1);shadow.rotation.x=-Math.PI/2;
 shadow.userData.skipShadow=true;return shadow;
}
export function createVehicleView(scene,camera){
 const shadow=contactShadow(),models=new Map(),bounds=new T.Sphere(new T.Vector3(),.95);
 const focus=new T.Vector3(),target=new T.Vector3(),offset=new T.Vector3();
 let current=null,last=null,mode=false,arm=0,heading=0,phase=0,bodyY=0,pitch=0,front=0,rear=0;
 let effects=null,hideOperator=false;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function zoom(value){
  if(camera.zoom!==value){camera.zoom=value;camera.updateProjectionMatrix();}
 }
 function follow(fleet,v,first,dt){
  const reset=v!==last||mode!==first;
  last=v;mode=first;
  const {axle}=fleet.types[v.type],s=Math.sin(v.yaw),c=Math.cos(v.yaw);
  const ground=fleet.collision.ground;
  const a=ground(v.x-s*axle,v.z-c*axle),b=ground(v.x+s*axle,v.z+c*axle);
  const height=(a+b)*.5,angle=Math.atan2(a-b,2*axle)+v.accel*.0032;
  bodyY=reset?height:damp(bodyY,height,18,dt);
  pitch=reset?angle:damp(pitch,angle,11,dt);
  front=clamp(a-bodyY-pitch*axle,-.034,.034);
  rear=clamp(b-bodyY+pitch*axle,-.034,.034);
  phase=(phase+dt*(60+Math.abs(v.speed)*10))%(Math.PI*2);
  hideOperator=false;
  // Keep both grips inside the narrower horizontal field on portrait phones.
  zoom(first?clamp(camera.aspect*1.36,.5,1):1);
  if(first){
   const seat=.255+clamp(.89-camera.aspect,0,.45)*.22;
   const lateral=-Math.sin(v.lean)*.69;
   camera.position.set(v.x+s*seat+c*lateral,bodyY+.89+pitch*.07,v.z+c*seat-s*lateral);
   camera.rotation.set(-.287+pitch*.55,v.yaw+v.steer*.117,v.lean*.24,'YXZ');
  }else{
   // Smooth angular lag but sweep the entire arm every frame, even when a
   // previously clear camera path becomes obstructed by a turn.
   const delta=v.yaw-heading;
   heading=reset?v.yaw:heading+Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*8));
   const sx=Math.sin(heading),cz=Math.cos(heading),length=2.48+Math.abs(v.speed)*.042;
   let clear=length;
   for(let d=.12;d<length+.12;d+=.12){
    if(fleet.collision.blocked(v.x+sx*d,v.z+cz*d,.115,v)){clear=Math.max(0,d-.14);break;}
   }
   arm=reset?clear:Math.min(clear,damp(arm,clear,6,dt));
   hideOperator=arm<.78;
   focus.set(v.x,bodyY+.57,v.z);
   offset.set(sx*arm,.51+arm*.275,cz*arm);
   camera.position.copy(focus).add(offset);
   target.set(v.x-s*.97,bodyY+.55,v.z-c*.97);
   camera.lookAt(target);
  }
  camera.updateMatrixWorld(true);
 }
 function clear(){
  for(const model of models.values())model.root.removeFromParent();
  models.clear();last=null;
 }
 function render(fleet,frustum,night,dt,quality,particles=true,contact=true){
  if(fleet!==current){clear();current=fleet;}
  const rider=fleet.rider;
  if(!rider)last=null;
  const simple=quality==='basic',near=simple?5:9;
  for(const v of fleet.vehicles){
   let model=models.get(v);
   const active=v===rider;
   bounds.center.set(v.x,.49,v.z);
   const distance=camera.position.distanceToSquared(bounds.center);
   if(!active&&(distance>145**2||!frustum.intersectsSphere(bounds))){
    if(model)model.root.visible=false;
    continue;
   }
   const lod=active||distance<near*near?2:distance<52**2?1:0;
   if(!model||model.lod!==lod){
    model?.root.removeFromParent();model=visuals[v.type].make(lod);models.set(v,model);
    if(lod>0){model.shadow=shadow.clone();model.root.add(model.shadow);}
    scene.add(model.root);model.root.name='vehicle_'+v.id;
   }
   if(model.shadow)model.shadow.visible=contact;
   if(!active&&model.parked&&model.root.visible)continue;
   const root=model.root;
   root.visible=true;model.parked=!active;
   const vibration=active&&v.fuel&&!reduced?.0016*Math.sin(phase):0;
   root.position.set(v.x,active?bodyY+vibration:fleet.collision.ground(v.x,v.z),v.z);
   root.rotation.set(active?pitch:0,v.yaw,active?v.lean:0,'YXZ');
   if(model.shadow){
    model.shadow.rotation.set(-Math.PI/2-(active?pitch:0),0,active?-v.lean:0,'ZYX');
    model.shadow.position.y=(fleet.collision.ground(v.x,v.z)>.05?.069:.004)-root.position.y;
   }
   if(lod===2)visuals[v.type].pose(model,v,active,mode,night,active?front:0,active?rear:0,hideOperator);
   if(active)root.updateMatrixWorld(true);
  }
  if(rider&&!effects)effects=makeEffects(scene);
  effects?.(rider,models.get(rider),night,dt,simple,mode||!particles);
 }
 return {follow,render,reset(){last=null;zoom(1);}};
}
