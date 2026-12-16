import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Bake the rigid pieces into vertex-coloured meshes once, on the first strike.
function model(build,material){
 const parts=[];
 function part(raw,color,x,y,z,angle=0){
  const g=raw.index?raw.toNonIndexed():raw;
  g.deleteAttribute('uv');g.rotateZ(angle);g.translate(x,y,z);
  const c=new T.Color(color),rgb=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g);
 }
 const box=(color,x,y,z,w,h,d,a)=>part(new T.BoxGeometry(w,h,d),color,x,y,z,a);
 const band=(color,y,r1,r2,h)=>part(new T.CylinderGeometry(r1,r2,h,10),color,0,y,0);
 function profile(color,points,depth){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  part(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),color,0,.47,-depth/2);
 }
 build(box,band,profile);
 const mesh=new T.Mesh(mergeGeometries(parts),material);
 for(const g of parts)g.dispose();
 return mesh;
}

export function createHarvest(scene,camera){
 const overlay=new T.Scene(),view=new T.PerspectiveCamera(70,1,.025,4);
 const light=new T.DirectionalLight(0xffebc6,2.2);
 light.position.set(-2,4,2);
 overlay.add(light,new T.HemisphereLight(0xe4f3ff,0x96867b,1.45));
 const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,flatShading:true});
 const steel=0x465362,edge=0xbdcdd0,black=0x202733,orange=0xeb8526;
 const shaft=model((box,band)=>{
  band(0x9d572d,.17,.029,.025,.72);
  band(black,-.07,.031,.033,.25);
  band(orange,-.183,.034,.034,.02);
  band(steel,.4,.038,.031,.1);
  band(orange,.35,.033,.033,.023);
  band(black,.47,.052,.052,.096);
  band(0x98603c,.526,.027,.027,.018);
  box(edge,0,.47,.05,.023,.023,.006,.785);
 },finish);
 overlay.add(shaft);
 const pick=model((box,band,profile)=>{
  profile(steel,[[-.29,-.087],[-.185,-.004],[-.06,.04],[.075,.04],[.218,-.02],[.24,-.068],[.074,-.03],[-.085,-.03],[-.19,-.047]],.055);
  profile(edge,[[-.29,-.087],[-.184,-.005],[-.19,-.047]],.057);
  profile(edge,[[.218,-.02],[.248,-.03],[.266,-.078],[.24,-.068]],.084);
 },finish);
 const axe=model((box,band,profile)=>{
  profile(steel,[[-.18,.091],[-.05,.044],[.085,.036],[.085,-.041],[-.069,-.045],[-.177,-.128],[-.197,-.018]],.072);
  profile(edge,[[-.18,.091],[-.21,.105],[-.232,-.02],[-.213,-.146],[-.177,-.128],[-.197,-.018]],.073);
  box(orange,.061,.47,0,.022,.076,.074);
 },finish);
 shaft.add(pick,axe);
 // Opposing gloves wrap the grip. Each sleeve tracks its wrist from below frame.
 const arms=[-1,1].map(side=>{
  const glove=model((box,band)=>{
   box(black,side*.032,0,.012,.074,.105,.095);
   box(0x996039,side*.066,0,.014,.022,.085,.08);
   for(let i=0;i<4;i++)box(0xb87a46,0,i*.024-.036,-.035,.089,.021,.039);
   box(0xd09557,-side*.026,.021,.03,.045,.07,.037,side*.56);
   box(0x694329,side*.022,-.023,.061,.072,.071,.05);
  },finish);
  glove.position.y=side===1?-.07:.126;shaft.add(glove);
  const arm=model((box,band)=>{
   band(0x32455b,.315,.073,.095,.63);
   band(orange,.68,.075,.078,.12);
   band(0xf2d7a3,.68,.078,.081,.042);
   band(black,.84,.061,.074,.2);
   band(0x785238,.95,.053,.064,.1);
  },finish);
  overlay.add(arm);return {side,arm,glove};
 });
 const chips=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({flatShading:true}),10);
 chips.frustumCulled=false;chips.visible=false;scene.add(chips);
 const dummy=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0);
 const point=new T.Vector3(),tip=new T.Vector3(),screen=new T.Vector3(),wrist=new T.Vector3();
 let action=null,next=null,time=0,age=1,wood=false,phase=0;
 const diagonal=new T.Quaternion().setFromAxisAngle(up,.45);
 const hit=.235,life=.46,ready=.108,finishTime=.61;
 const startPosition=new T.Vector3(),startRotation=new T.Quaternion();
 const contact=new T.Vector3(),axis=new T.Vector3(),endTip=new T.Vector3();
 const smooth=T.MathUtils.smoothstep;
 let repeat=false,contactFrame=false,swapAt=0;
 // Rotate the pick through a vertical plane angled across the right shoulder.
 // At full extension the pointed end is below both the socket and the flat end.
 function orientTool(woodcut,arc){
  if(woodcut)shaft.rotation.set(-.10-.80*arc,-.32,-.38+.26*arc,'ZXY');
  else{
   shaft.rotation.set(.13-1.17*arc,-1.21,.05,'ZXY');
   shaft.quaternion.premultiply(diagonal);
  }
 }
 function surface(out,a){
  const yaw=Math.atan2(camera.position.x-a.x,camera.position.z-a.z);
  return out.set(a.x+Math.sin(yaw)*.15,a.wood?.42:.22,a.z+Math.cos(yaw)*.15);
 }
 function begin(a,chain=false){
  repeat=chain;
  if(chain){
   startPosition.copy(shaft.position);startRotation.copy(shaft.quaternion);
  }
  action=a;next=null;time=0;swapAt=0;contactFrame=false;
  axe.visible=a.wood;pick.visible=!a.wood;
  tip.set(a.wood?-.232:-.29,a.wood?-.02:-.087,0);tip.y+=.47;
  orientTool(a.wood,1);
  endTip.copy(tip).applyQuaternion(shaft.quaternion);
 }
 function strike(x,z,key,tint){
  const a={x,z,wood:key==='wood',tint};
  if(!action)begin(a);
  else next=a; // Coalesce fast taps without interrupting the current swing.
 }
 function impact(){
  const {tint}=action;
  wood=action.wood;age=0;phase+=2.4;
  surface(point,action);
  for(let i=0;i<chips.count;i++)chips.setColorAt(i,color.set(wood?0xd69a54:tint).multiplyScalar(.68+.35*(i%4)));
  chips.instanceColor.needsUpdate=true;
 }
 function update(dt){
  contactFrame=false;
  if(action){
   const before=time;time+=dt;
   if(before<hit&&time>=hit){impact();contactFrame=true;}
   if(!contactFrame&&next&&time>=hit+.085){
    if(next.wood===action.wood)begin(next,true);
    else if(!swapAt)swapAt=time;
   }
   if(time>=finishTime||(swapAt&&time>=swapAt+.115)){
    if(next)begin(next);else action=null;
   }
  }
  age+=dt;chips.visible=age<life;
  if(!chips.visible)return;
  for(let i=0;i<chips.count;i++){
   const a=phase+i*2.4,r=age*(.42+.26*(i%4)),size=(.019+.007*(i%3))*Math.min(1,(life-age)*9);
   dummy.position.set(point.x+Math.sin(a)*r,Math.max(.02,point.y+age*(1.12+.31*(i%5)-5.6*age)),point.z+Math.cos(a)*r);
   dummy.scale.set(size,wood?size*2.65:size*.81,size*(wood?.37:.9));
   dummy.rotation.set(i+age*13,a+age*8,i-age*10);dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);
  }
  chips.instanceMatrix.needsUpdate=true;
 }
 function draw(renderer){
  if(!action)return;
  if(view.aspect!==camera.aspect){
   view.aspect=camera.aspect;view.fov=2*Math.atan(.7*Math.max(1,.68/view.aspect))*180/Math.PI;
   view.updateProjectionMatrix();
  }
  // Show contact even when the simulation steps over the exact hit time.
  const t=contactFrame?hit:time;
  const lift=smooth(t,0,ready),u=T.MathUtils.clamp((t-ready)/(hit-ready),0,1);
  const after=Math.max(0,t-hit),woodcut=action.wood;
  // Steel kicks back promptly. The axe bites briefly before pulling free.
  const release=Math.max(0,after-(woodcut?.044:.012));
  const kick=(woodcut?.12:.24)*smooth(release,0,.086);
  const settle=(woodcut?.035:.08)*smooth(release,.086,.17);
  const lower=Math.max(smooth(t,.405,finishTime),swapAt?smooth(t,swapAt,swapAt+.115):0);
  const arc=u*u*(1.35-.35*u)-kick+settle;
  orientTool(woodcut,arc);
  if(woodcut)screen.set(action.x,.42,action.z);
  else surface(screen,action);
  screen.project(camera);
  contact.copy(endTip);
  const k=(.61-contact.z)*Math.tan(view.fov*Math.PI/360);
  contact.set(k*view.aspect*T.MathUtils.clamp(screen.x,-.62,.62)-contact.x,
   k*T.MathUtils.clamp(screen.y,-.45,.48)-contact.y,-.61);
  // The hands lead the head through a shallow arc, then yield under load.
  const drive=arc+.46*arc*(1-arc),bow=4*drive*(1-drive);
  if(woodcut){
   shaft.position.set(-.015,-.06,-.53).lerp(contact,drive);
   shaft.position.x+=.074*bow;
   shaft.position.y+=.046*bow+.043*Math.sin(Math.min(1,release/.2)*Math.PI);
   shaft.position.z+=.061*bow-.012*Math.sin(Math.min(1,after/.074)*Math.PI);
  }else{
   shaft.position.set(.16,-.018,-.55).lerp(contact,drive);
   shaft.position.y+=.065*bow;
  }
  if(repeat&&t<ready){
   shaft.position.lerp(startPosition,1-lift);
   shaft.quaternion.slerp(startRotation,1-lift);
  }else{
   const drop=1-lift+lower;
   shaft.position.x+=.09*drop;
   shaft.position.y-=1.12*drop;
   shaft.position.z+=.10*drop;
  }
  for(const {side,arm,glove} of arms){
   // Keep each cuff attached to its glove. The elbow follows outside the frame.
   wrist.set(side*.027,-.03,.065).add(glove.position)
    .applyQuaternion(shaft.quaternion).add(shaft.position);
   axis.set(side*(.27+.058*bow)+(woodcut?0:.235*drive),Math.min(-.48,wrist.y-.18),-.28-.06*drive);
   axis.subVectors(wrist,axis).normalize();
   arm.scale.y=.68;
   arm.position.copy(wrist).addScaledVector(axis,-arm.scale.y);
   arm.quaternion.setFromUnitVectors(up,axis);
  }
  const clear=renderer.autoClear;
  renderer.autoClear=false;
  try{renderer.clearDepth();renderer.render(overlay,view);}finally{renderer.autoClear=clear;}
 }
 function reset(){action=next=null;age=1;chips.visible=false;}
 return {strike,update,draw,reset};
}
