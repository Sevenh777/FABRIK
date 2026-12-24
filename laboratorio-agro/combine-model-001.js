import {set7Identity,set7Sides,bakeSet7Badge} from './set7-brand-001.js?v=001';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const C={red:0x426f43,ruby:0x304a35,top:0x5d8452,ivory:0x4e7748,trim:0xd6a645,grey:0x687575,black:0x273333,
 tread:0x343c3a,tire:0x262929,rim:0xceaa5c,glass:0xa3c5ce,gold:0xd6ad49,grain:0xdab661,lamp:0xffd595,signal:0xd66736};
export const COMBINE_EYE=Object.freeze([-.13,1.911,.22]);

export function createAgroCombine(scene,dock=null){
 const root=new T.Group(),platform=new T.Group(),reel=new T.Group(),steering=new T.Group(),arm=new T.Group();
 root.name='agro_combine';set7Identity(root,'combine');scene.add(root);
 const batches=new Map(),meshes=[],shared=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.82,metalness:.065});
 const glass=new T.MeshStandardMaterial({color:C.glass,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide,roughness:.22});
 const wheat=new T.MeshStandardMaterial({color:C.grain,flatShading:true,roughness:.96});
 const axis=new T.Vector3(0,1,0),tint=new T.Color(),origin=new T.Vector3(),end=new T.Vector3(),line=new T.Vector3(),eye=new T.Vector3(...COMBINE_EYE);
 let spin=0,angle=0,roll=0,armYaw=0;
 const add=(p,key,g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
  if(g.index){const u=g.toNonIndexed();g.dispose();g=u;}
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  if(key!=='glass'){
   tint.setHex(C[key]);const v=new Float32Array(g.attributes.position.count*3);
   for(let i=0;i<v.length;i+=3){v[i]=tint.r;v[i+1]=tint.g;v[i+2]=tint.b;}
   g.setAttribute('color',new T.BufferAttribute(v,3));
  }
  if(!batches.has(p))batches.set(p,[[],[]]);
  batches.get(p)[key==='glass'?1:0].push(g);
 };
 const box=(p,k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(p,k,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
 const cyl=(p,k,x,y,z,r,l,n=10,rx=0,rz=0)=>add(p,k,new T.CylinderGeometry(r,r,l,n),x,y,z,rx,0,rz);
 function beam(p,k,a,b,w,d=w){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),D=v.clone().sub(u),g=new T.BoxGeometry(w,D.length(),d);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,D.normalize()));u.lerp(v,.5);add(p,k,g,u.x,u.y,u.z);
 }
 function polygons(p,k,tri){
  const g=new T.BufferGeometry(),v=tri.flat(2);
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:v.length/3},(_,i)=>i%3===0?[0,0]:i%3===1?[1,0]:[1,1]).flat(),2));
  g.computeVertexNormals();add(p,k,g);
 }
 function bevelBody(y,z,w,h,d,k){
  const row=e=>[[-w*.5,y,e],[w*.5,y,e],[w*.5,y+h-.12,e],[w*.5-.13,y+h,e],[-w*.5+.13,y+h,e],[-w*.5,y+h-.12,e]];
  const A=row(z+d*.5),B=row(z-d*.5),out=[];
  for(let i=1;i<5;i++){out.push([A[0],A[i],A[i+1]],[B[0],B[i+1],B[i]]);}
  for(let i=0;i<6;i++){const j=(i+1)%6;out.push([A[i],B[i],B[j]],[A[i],B[j],A[j]]);}
  polygons(root,k,out);
 }
 // Threshing body, contrasting panels, engine rear and service ladder.
 box(root,'black',0,.489,-.15,1.02,.29,1.98);
 bevelBody(.59,-.38,1.26,.92,1.63,'red');bevelBody(1.53,-.53,1.23,.306,1.32,'ivory');
 box(root,'ruby',0,.615,-1.20,1.19,.307,.073);
 box(root,'black',0,1.125,-1.207,.91,.317,.025);
 for(let i=0;i<6;i++)box(root,'grey',0,1.002+i*.045,-1.229,.86,.015,.016);
 for(const s of [-1,1]){
  box(root,'red',s*.65,.981,-.444,.072,.464,1.18);
  box(root,'top',s*.697,1.272,-.53,.042,.141,1.08);
  box(root,'trim',s*.703,1.232,-.55,.044,.04,1.103);
  box(root,'black',s*.713,1.109,-.679,.031,.146,.535);
  for(let i=0;i<10;i++)box(root,'top',s*.731,1.108,-.899+i*.049,.012,.132,.016,-.22);
  box(root,'signal',s*.49,.708,-1.259,.126,.072,.041);
  box(root,'black',s*.587,.69,.519,.25,.062,.637);
 }
 for(let i=0;i<4;i++)box(root,'grey',-.743,.383+i*.16,.218,.26,.039,.172);
 beam(root,'black',[-.85,.37,.32],[-.738,1.16,.29],.034);beam(root,'black',[-.86,.36,.126],[-.737,1.17,.137],.035);
 cyl(root,'black',.49,1.67,-.833,.049,.38,8);box(root,'grey',.49,1.847,-.79,.1,.047,.13);
 // Grain tank is open, with sloped walls and a real fill-level surface.
 for(const s of [-1,1]){
  box(root,'grey',s*.47,1.719,-.49,.046,.272,1.10,0,0,-s*.31);
  box(root,'ivory',0,1.724,-.49+s*.531,.95,.272,.051,s*.28);
  box(root,'top',s*.297,1.874,-.55,.34,.046,1.01,0,0,-s*.25);
  for(const z of [-.98,-.14])box(root,'grey',s*.37,1.878,z,.041,.019,.049);
 }
 const grain=new T.Mesh(new T.BoxGeometry(.792,.049,.858),wheat);grain.position.set(0,1.59,-.49);grain.visible=false;root.add(grain);meshes.push(grain);
 // Panoramic cabin, wheel and side console.
 const A=[[-.46,1.10,.078],[.37,1.10,.078],[.37,1.10,.858],[-.46,1.10,.858]];
 const B=[[-.426,2.119,.118],[.331,2.119,.118],[.331,2.119,.722],[-.426,2.119,.722]];
 box(root,'black',-.046,1.095,.43,.894,.089,.894);
 for(let i=0;i<4;i++){const j=(i+1)%4;beam(root,'black',A[i],B[i],.046);beam(root,'black',B[i],B[j],.045);
  polygons(root,'glass',[[A[i],A[j],B[j]],[A[i],B[j],B[i]]]);}
 box(root,'ivory',-.046,2.157,.408,.974,.094,.826);box(root,'top',-.046,2.21,.38,.55,.031,.53);
 box(root,'red',-.046,1.115,.89,.844,.102,.045);
 for(const x of [-.356,.28])box(root,'lamp',x,1.125,.917,.073,.044,.021);
 beam(root,'grey',[-.78,1.12,.41],[-.78,1.56,.41],.024);
 beam(root,'grey',[-.78,1.56,.41],[-.78,1.56,.06],.024);
 beam(root,'grey',[-.78,1.56,.06],[-.78,1.12,.06],.024);
 for(const x of [-.414,-.262,.15,.303])box(root,'lamp',x,2.211,.807,.103,.061,.029);
 cyl(root,'signal',.349,2.265,.041,.051,.091,8);
 box(root,'grey',-.139,1.373,.245,.252,.107,.281);box(root,'grey',-.139,1.578,.119,.255,.325,.074,-.12);
 box(root,'black',-.113,1.553,.745,.642,.135,.335,-.18);
 box(root,'grey',.187,1.57,.511,.159,.132,.322,-.10);box(root,'gold',.176,1.652,.52,.077,.012,.104);
 beam(root,'black',[.214,1.61,.436],[.232,1.776,.491],.034);
 const column=new T.Group();column.position.set(-.131,1.707,.667);column.rotation.x=.72;root.add(column);column.add(steering);steering.name='combine_steering_wheel';
 add(steering,'black',new T.TorusGeometry(.14,.015,5,16),0,0,0,Math.PI/2);
 cyl(steering,'grey',0,0,0,.036,.023,8);
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;beam(steering,'black',[0,0,0],[Math.sin(a)*.134,0,Math.cos(a)*.134],.016);}
 for(const s of [-1,1]){beam(root,'black',[s*.397,2.02,.64],[s*.63,2.018,.794],.024);box(root,'black',s*.63,1.939,.794,.072,.147,.048);}
 beam(root,'black',[.287,2.006,.739],[.145,1.517,.833],.013,.012);
 // Larger front-drive axle, smaller rear-steering axle.
 const wheels=[];
 for(const [rear,r,width,x,z] of [[false,.458,.28,.556,.459],[true,.282,.20,.483,-.871]])for(const side of [-1,1]){
  const pivot=new T.Group(),wheel=new T.Group();pivot.position.set(side*x,r,z);pivot.add(wheel);root.add(pivot);
  pivot.name=rear?'combine_rear_steering':'combine_front_axle';wheel.name='combine_wheel_roll';wheels.push({pivot,wheel,r,rear,side});
  const profile=[[-width*.5,r*.66],[-width*.5,r*.78],[-width*.39,r*.939],[width*.39,r*.939],[width*.5,r*.78],[width*.5,r*.66]];
  add(wheel,'tire',new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(v,u)),16),0,0,0,0,0,Math.PI*.5);
  for(let i=0;i<(rear?12:14);i++)for(const s of [-1,1]){
   const a=i*2*Math.PI/(rear?12:14)+s*.076;
   const g=new T.BoxGeometry(width*.60,r*.13,r*.23).rotateY(s*.47).translate(width*s*.235,r*.925,0).rotateX(a);add(wheel,'tread',g);
  }
  cyl(wheel,'rim',side*width*.51,0,0,r*.58,.038,12,0,Math.PI/2);
  cyl(wheel,'grey',side*width*.65,0,0,r*.27,.045,10,0,Math.PI/2);
  for(let i=0;i<6;i++){const a=i*2*Math.PI/6;cyl(wheel,'black',side*width*.71,r*.36*Math.cos(a),r*.36*Math.sin(a),r*.041,.018,5,0,Math.PI/2);}
 }
 // Feeder throat, knife and five-bar reel. The physical cutting edge sits
 // at COMBINE_HEADER.offset and is also what the field simulation samples.
 root.add(platform);platform.position.set(0,.414,.70);platform.name='combine_platform';
 box(platform,'grey',0,-.015,.094,.607,.32,.636,.28);
 box(platform,'red',0,-.256,.489,2.12,.151,.455,.064);
 box(platform,'black',0,-.153,.348,2.06,.178,.129);
 box(platform,'grey',0,-.325,.676,2.16,.041,.053);
 for(let i=-10;i<=10;i++)box(platform,'grey',i*.099,-.331,.705,.052,.023,.065);
 for(const s of [-1,1]){
  beam(platform,'red',[s*.974,-.168,.331],[s*.958,.236,.493],.089,.101);
  beam(platform,'gold',[s*1.024,-.276,.383],[s*1.068,-.316,.743],.102,.16);
  cyl(platform,'gold',s*.981,.224,.493,.069,.086,8,0,Math.PI/2);
 }
 platform.add(reel);reel.position.set(0,.224,.493);reel.name='combine_reel';
 cyl(reel,'grey',0,0,0,.036,1.945,8,0,Math.PI/2);
 for(let i=0;i<5;i++){
  const a=i*2*Math.PI/5,ys=Math.cos(a)*.174,zs=Math.sin(a)*.174;
  for(const x of [-.91,0,.91])beam(reel,'gold',[x,0,0],[x,ys,zs],.029);
  beam(reel,'gold',[-.923,ys,zs],[.923,ys,zs],.027,.031);
  for(let j=-5;j<=5;j++)beam(reel,'black',[j*.167,ys,zs],[j*.167,ys*1.26,zs*1.26],.012);
 }
 // Folding unload auger and discharge flow to the actual apron.
 root.add(arm);arm.position.set(-.574,1.631,-.276);
 beam(arm,'gold',[0,0,0],[0,.095,-1.04],.123);
 box(arm,'grey',0,.063,-.71,.138,.14,.045,.085);
 box(arm,'black',0,.031,-1.047,.147,.117,.143);
 const pad=new T.Group();scene.add(pad);
 const signal=new T.Mesh(new T.RingGeometry(.42,.48,22).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xa1f07d}));
 box(pad,'grey',0,0,0,1,.035,1);
 for(const i of [-1,1]){box(pad,'gold',i*.49,.022,0,.037,.014,1);box(pad,'gold',0,.022,i*.49,1,.014,.037);}
 for(let i=-4;i<=4;i++)box(pad,'black',0,.024,i*.084,.79,.011,.031);
 signal.position.y=.048;pad.add(signal);
 function setDock(next){
  dock=next;pad.visible=!!dock;signal.visible=false;
  if(dock){pad.position.set(dock.centerX,.039,dock.centerZ);pad.scale.set(dock.width-.12,1,dock.depth-.12);}
 }
 setDock(dock);
 const flow=new T.Mesh(new T.CylinderGeometry(.018,.051,1,7),wheat);flow.visible=false;scene.add(flow);meshes.push(flow);
 for(const [p,sets] of batches)sets.forEach((a,i)=>{
  if(!a.length)return;const m=new T.Mesh(mergeGeometries(a),i?glass:shared);a.forEach(g=>g.dispose());m.renderOrder=i?3:0;p.add(m);meshes.push(m);
 });
 bakeSet7Badge(meshes.find(m=>m.parent===root&&m.material===shared),set7Sides(root,{x:.688,y:.947,z:-.37,width:.64,height:.15}));
 function render({x,z,yaw=0,steer=0,travel=0,dt=.016,down=false,working=false,load=0,unloading=false,unloadTo=null,ground=0,pitch=0,roll:gradeRoll=0}){
  root.position.set(x,.027+ground,z);root.rotation.set(pitch,yaw,gradeRoll,'YXZ');roll+=travel;
  for(const w of wheels){w.pivot.rotation.y=w.rear?-steer*(1+w.side*steer*.16):0;w.wheel.rotation.x=roll/w.r;}
  steering.rotation.y=-steer*3.6;
  angle+=((down?0:-.28)-angle)*Math.min(1,dt*8);platform.rotation.x=angle;
  if(working)spin+=dt*6.1;reel.rotation.x=spin;
  grain.visible=load>0;grain.position.y=1.55+Math.max(0,Math.min(1,load))*.22;
  let aim=0,extension=1;
  const target=unloadTo??dock;
  const deliveryHeight=unloadTo?.height??.087;
  if(unloading&&target){
   const point=root.worldToLocal(end.set(target.centerX,deliveryHeight,target.centerZ));
   const dx=point.x-arm.position.x,dz=point.z-arm.position.z;
   aim=Math.atan2(-dx,-dz);
   extension=Math.min(1.65,Math.max(.72,Math.hypot(dx,dz)/1.06));
  }
  const wind=Math.min(1,dt*9);
  armYaw+=Math.atan2(Math.sin(aim-armYaw),Math.cos(aim-armYaw))*wind;arm.rotation.y=armYaw;
  arm.scale.z+=(extension-arm.scale.z)*wind;
  flow.visible=!!target&&unloading;
  if(flow.visible){
   arm.localToWorld(origin.set(0,.021,-1.07));end.set(target.centerX,deliveryHeight,target.centerZ);line.copy(origin).sub(end);
   flow.scale.y=line.length();flow.quaternion.setFromUnitVectors(axis,line.normalize());flow.position.copy(end).lerp(origin,.5);
  }
 }
 return {root,render,setDock,setDockReady:ok=>{if(signal)signal.visible=ok;},eye:out=>root.localToWorld(out.copy(eye)),setInterior:on=>{glass.opacity=on?.08:.17;},
  stats:{batches:meshes.length,triangles:meshes.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0)},
  dispose(){root.removeFromParent();flow.removeFromParent();pad?.removeFromParent();for(const m of meshes)m.geometry.dispose();for(const m of [shared,glass,wheat])m.dispose();if(signal){signal.geometry.dispose();signal.material.dispose();}}};
}
