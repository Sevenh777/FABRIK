import {SET7_GLYPHS} from './set7-identity-001.js?v=001';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {BACKHOE,BACKHOE_PARK,FRONT,REAR,BACKHOE_WHEELS,BACKHOE_RIDE_LIFT,BACKHOE_LINK,backhoeCurl,backhoeBucketLinkage} from './backhoe-001.js?v=006';
const pal={yellow:0xe6a129,gold:0xf4bc48,shade:0xb17922,black:0x25272a,rubber:0x303132,tread:0x242526,steel:0x626668,edge:0x91928e,rod:0xc0c8cb,glass:0x627e80,seat:0x42443f,light:0xe6e2c7,red:0xad4235,amber:0xf19723};
const mats=Object.fromEntries(Object.entries(pal).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='rod'?.31:.82,metalness:k==='rod'?.7:k==='steel'?.35:.07,...(k==='glass'?{transparent:true,opacity:.37,depthWrite:false,side:T.DoubleSide}:{})})]));
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,16),axis=new T.Vector3(0,1,0);
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
function builder(parent){
 const batches={},o=new T.Object3D();
 function put(geo,key,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();
  const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(o.matrix);(batches[key]??=[]).push(g);
 }
 const box=(k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(cube,k,x,y,z,w,h,d,rx,ry,rz);
 function profile(k,pts,w,x=0,b=.025){
  const shape=new T.Shape();pts.forEach(([z,y],i)=>i?shape.lineTo(-z,y):shape.moveTo(-z,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:Math.max(.002,w-2*b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,steps:1});
  g.rotateY(Math.PI/2);put(g,k,x-w*.5+b,0,0);g.dispose();
 }
 function bevel(k,x,y,z,w,h,d,b=.035){
  b=Math.min(b,w*.24,h*.24,d*.24);
  profile(k,[[z-d/2+b,y-h/2+b],[z+d/2-b,y-h/2+b],[z+d/2-b,y+h/2-b],[z-d/2+b,y+h/2-b]],w,x,b);
 }
 function hose(k,pts,r=.019){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const g=new T.TubeGeometry(curve,9,r,6,false);put(g,k,0,0,0);g.dispose();}
 const pin=(k,x,y,z,d,w)=>put(cylinder,k,x,y,z,d,w,d,0,0,Math.PI/2);
 function link(k,a,b,r){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);
  o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(axis,d.clone().normalize());o.scale.set(r,d.length(),r);o.updateMatrix();
  const g=cylinder.toNonIndexed().applyMatrix4(o.matrix);(batches[k]??=[]).push(g);
 }
 function finish(panel=false){for(const [k,list] of Object.entries(batches)){const g=mergeGeometries(list);for(const a of list)a.dispose();const m=new T.Mesh(g,mats[k]);if(panel)m.userData.damagePanel=true;m.castShadow=k!=='glass';m.receiveShadow=true;parent.add(m);}}
 return {box,bevel,profile,pin,link,put,hose,finish};
}
// Four-letter industrial stencil, raised only millimetres above the side
// panel and batched with the existing vehicle geometry (no canvas texture).
const brandGlyphs=SET7_GLYPHS;
function set7(b,side,x,y,z,unit){
 b.bevel('black',side*x,y,z,.015,unit*6.1,unit*16.2,.003);
 for(let j=0;j<brandGlyphs.length;j++)brandGlyphs[j].split(' ').forEach((row,i)=>{
  [...row].forEach((bit,k)=>{if(bit==='1')b.box('light',side*(x+.009),y+(2-i)*unit,z+side*(7-4*j-k)*unit,.006,unit*1.025,unit*1.025);});
 });
}
function piston(parent,r=.12){
 const tube=new T.Mesh(cylinder,mats.black),rod=new T.Mesh(cylinder,mats.rod);parent.add(tube,rod);
 const d=new T.Vector3(),m=new T.Vector3();
 function span(obj,a,b,diam){d.subVectors(b,a);obj.position.copy(a).lerp(b,.5);obj.scale.set(diam,Math.max(.001,d.length()),diam);obj.quaternion.setFromUnitVectors(axis,d.normalize());}
 return (a,b)=>{m.copy(a).lerp(b,.58);span(tube,a,m,r);span(rod,m,b,r*.53);};
}
const v=(...a)=>new T.Vector3(...a);
function tire(parent,x,y,z,r,w,steerable){
 const steering=group(parent,x,y,z),rolling=group(steering);const b=builder(rolling);
 b.pin('rubber',0,0,0,r*1.82,w);b.pin('steel',0,0,0,r*1.23,w+.014);b.pin('black',0,0,0,r*.84,w+.032);b.pin('edge',0,0,0,r*.50,w+.07);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const s of [-1,1])b.pin('edge',s*(w*.5+.024),Math.cos(a)*r*.38,Math.sin(a)*r*.38,.07,.034);}
 for(let i=0;i<22;i++){const a=i*Math.PI*2/22;for(const s of [-1,1])b.box('tread',s*w*.29,Math.cos(a)*(r-.023),Math.sin(a)*(r-.023),w*.68,.065,r*.28,a,0,s*.18);}
 b.finish();return {steering,rolling,r,steerable};
}
// Same normalized open-bucket coordinates as granular earth; scale is applied
// to both the steel and the retained soil. Cutting teeth are sampled from mesh coordinates.
const shell=[[-.15,.43],[-.19,.35],[-.17,.15],[-.10,.04],[.02,-.026],[.44,-.026],[.44,.027],[.03,.035],[-.06,.093],[-.115,.23],[-.11,.41]];
function bucket(parent,sx,sy,sz){
 const frame=group(parent);frame.scale.set(sx,sy,sz);const b=builder(frame);
 b.profile('steel',shell,1.06,0,.008);
 for(const s of [-1,1]){
  b.profile('steel',[[-.13,.43],[-.18,.34],[-.12,.055],[.43,-.02],[.36,.065],[.07,.32],[-.015,.45]],.067,s*.529,.012);
  b.pin('edge',s*.575,.36,-.09,.105,.035);
 }
 b.bevel('black',0,.405,-.105,1.10,.085,.115,.012);
 b.bevel('edge',0,.004,.441,1.10,.055,.12,.012);
 for(let i=-3;i<=3;i++)b.profile('edge',[[.42,.025],[.56,.008],[.52,-.039],[.42,-.025]],.092,i*.15,.006);
 for(const x of [-.33,0,.33])b.link('black',[x,.11,-.12],[x,.39,-.15],.075);
 b.finish();return frame;
}
export function createBackhoe(scene){
 const root=group(scene);root.name=BACKHOE.name;root.userData.brand=BACKHOE.brand;root.userData.vehicleName=BACKHOE.name;root.userData.damagePolicy='shell-only';root.rotation.order='YXZ';
 const body=builder(root),bodyShell=builder(root),glass=group(root),g=builder(glass);
 body.bevel('black',0,.57,0,1.29,.31,2.34,.06);body.bevel('shade',0,.62,-1.49,1.48,.24,.36,.045);body.bevel('black',0,.48,-1.43,.87,.21,.42,.025);
 bodyShell.profile('yellow',[[.20,.74],[1.23,.72],[1.34,.95],[1.18,1.25],[.4,1.38],[.31,1.31]],1.05,0,.045);
 bodyShell.profile('shade',[[1.25,.77],[1.30,.94],[1.19,1.23],[1.11,1.23],[1.18,.79]],1.03,0,.018);
 bodyShell.profile('black',[[1.38,.88],[1.38,.99],[1.233,1.268],[1.185,1.265],[1.32,.87]],.91,0,.009);
 for(let i=0;i<6;i++)bodyShell.bevel('steel',0,.895+i*.062,1.404-i*.029,.82,.025,.028,.006);
 for(const x of [-.27,.27])bodyShell.bevel('shade',x,1.405,.64,.035,.026,.48,.005);
 for(const s of [-1,1]){
  bodyShell.bevel('light',s*.40,1.223,1.273,.18,.093,.054,.015);
  body.bevel('red',s*.62,.85,-1.25,.16,.085,.075,.015);
  bodyShell.profile('yellow',[[-1.42,.81],[-1.28,1.28],[-1.02,1.48],[-.61,1.48],[-.30,1.22],[-.21,.92],[-.35,.92],[-.73,1.27],[-1.07,1.27],[-1.29,.81]],.37,s*.73,.032);
  body.bevel('steel',s*.68,.61,.21,.39,.37,.58,.035);
  for(let i=0;i<3;i++)body.bevel('edge',s*.87,.43+.13*i,.19,.23,.055,.48,.01);
  body.bevel('black',s*.64,.99,.88,.035,.24,.46,.009);
  for(let i=0;i<4;i++)body.bevel('shade',s*.565,.93+i*.06,.89,.018,.026,.38,.007);
 }
 // Slightly tapered cab, visible interior, real pillars instead of a solid box.
 body.bevel('yellow',0,.88,-.39,1.38,.15,1.23,.035);
 body.profile('yellow',[[-1.14,2.06],[-1.08,2.20],[.18,2.20],[.29,2.08],[.22,2.04],[-1.14,2.04]],1.43,0,.035);
 for(const x of [-.615,.615]){
  for(const [a,b] of [[[-1.0,.98],[-1.06,2.07]],[[.18,.99],[.07,2.07]],[[-.45,.98],[-.47,2.07]]])body.link('black',[x,a[1],a[0]],[x,b[1],b[0]],.072);
  body.link('black',[x,1.17,-1.01],[x,1.17,.18],.055);
  g.profile('glass',[[-1.01,1.20],[-1.05,2.055],[-.49,2.055],[-.47,1.20]],.016,x,.001);
  g.profile('glass',[[-.43,1.20],[-.45,2.055],[.065,2.055],[.16,1.20]],.016,x,.001);
  body.link('black',[x,1.7,.11],[x*1.36,1.81,.19],.04);body.bevel('black',x*1.38,1.78,.20,.10,.24,.16,.02);
 }
 g.box('glass',0,1.57,.125,1.18,1.03,.018,-.10);g.box('glass',0,1.57,-1.03,1.18,1.04,.018,.05);
 body.bevel('seat',0,1.15,-.45,.48,.15,.44,.05);body.bevel('seat',0,1.41,-.66,.45,.48,.13,.045,-.0);
 body.bevel('black',0,1.18,.03,1.05,.22,.24,.04);
 const steering=group(root,0,1.42,-.02);steering.rotation.x=-.53;
 const wheel=new T.Mesh(new T.TorusGeometry(.145,.022,6,16),mats.black);wheel.rotation.x=Math.PI/2;steering.add(wheel);
 const steeringTrim=builder(steering);steeringTrim.box('black',0,0,0,.28,.032,.035);steeringTrim.box('steel',0,0,0,.034,.032,.27);steeringTrim.finish();
 body.link('black',[.33,1.30,1.00],[.33,1.87,1.00],.095);body.link('steel',[.33,1.87,1],[.33,1.94,.93],.068);
 body.put(cylinder,'black',-.32,1.42,.58,.14,.07,.14);
 for(const x of [-.47,.47])body.bevel('shade',x,2.241,-.42,.025,.019,.88,.004);
 body.link('black',[.43,2.22,-.81],[.43,2.49,-.84],.024);
 body.put(cylinder,'black',-.43,2.249,-.52,.19,.07,.19);body.put(cylinder,'amber',-.43,2.33,-.52,.135,.12,.135);
 for(const s of [-1,1])set7(body,s,.716,2.115,-.36,.022);
 for(const s of [-1,1])for(const z of [.23,-1.10])body.bevel('light',s*.47,2.04,z,.18,.095,.055,.012);
 body.finish();bodyShell.finish(true);g.finish();
 const tires=BACKHOE_WHEELS.map(q=>tire(root,q.u,q.r-BACKHOE_RIDE_LIFT,q.v,q.r,q.w,q.v>0));
 // Mechanical axle links follow the real wheel hub positions. A backhoe
 // uses an oscillating front axle and rigid rear axle, not racing coils.
 const axles=[[0,2],[1,3]].map(([a,b])=>{
  const beam=new T.Mesh(cylinder,mats.steel),mount=new T.Mesh(cylinder,mats.shade);
  root.add(beam,mount);beam.castShadow=mount.castShadow=true;
  return {a,b,beam,mount};
 });
 const axleVector=v(0,0,0),axleMid=v(0,0,0),axleAnchor=v(0,0,0);
 function spanAxle(mesh,a,b,width){
  axleVector.subVectors(b,a);mesh.position.copy(a).lerp(b,.5);mesh.scale.set(width,Math.max(.001,axleVector.length()),width);
  mesh.quaternion.setFromUnitVectors(axis,axleVector.normalize());
 }
 const front=group(root,...FRONT.pivot),frontPivot=group(front,0,0,FRONT.length),frontFrame=bucket(frontPivot,1.62,1.03,1.03);frontFrame.position.set(0,-.28,.19);
 const fb=builder(front),fh=builder(frontPivot),frontEars=builder(frontFrame);
 for(const s of [-1,1]){
  fb.profile('yellow',[[-.13,-.09],[-.12,.13],[.37,.18],[1.04,.025],[1.65,.08],[1.73,-.05],[1.52,-.18],[.82,-.19],[.24,-.16]],.17,s*.64,.028);
  fb.pin('edge',s*.64,0,0,.18,.22);
  fb.hose('black',[[s*.73,.12,-.03],[s*.76,.20,.30],[s*.74,.10,.79],[s*.74,.06,1.22],[s*.74,.11,1.46]],.023);fb.pin('edge',s*.64,0,FRONT.length,.17,.23);
  // Bucket towers meet the exact front arm pin (frame has an offset).
  fh.link('gold',[s*.64,0,0],[s*.91,0,0],.13);fh.pin('edge',s*.91,0,0,.12,.13);
  frontEars.link('steel',[s*.55,.28/1.03,-.19/1.03],[s*.52,.14,-.12],.09);
  frontEars.link('steel',[s*.55,.28/1.03,-.19/1.03],[s*.52,.39,-.12],.09);
  frontEars.pin('edge',s*.55,.28/1.03,-.19/1.03,.12,.09);
 }
 fb.bevel('yellow',0,-.02,1.24,1.32,.12,.16,.025);fb.finish();fh.finish();frontEars.finish();
 const frontJacks=[-1,1].map(s=>({s,move:piston(root,.145),curl:piston(front,.085)}));
 const rearMount=group(root,...REAR.pivot),rear=group(rearMount),stick=group(rear,0,0,REAR.boom),hinge=group(stick,0,0,REAR.stick),rearFrame=bucket(hinge,.70,.80,.83);
 rearFrame.position.y=-REAR.drop;rearFrame.rotation.y=Math.PI;
 const ears=builder(rearFrame);
 for(const s of [-1,1])ears.profile('steel',[[-.16,.47],[.045,.47],[.065,.39],[-.055,.30],[-.16,.33]],.08,s*.22,.01);
 ears.pin('edge',0,.4,0,.115,.65);ears.pin('edge',0,.35,-.12,.10,.59);ears.finish();
 const rm=builder(rearMount);rm.bevel('shade',0,0,0,.57,.34,.36,.04);rm.pin('steel',0,0,0,.22,.59);rm.finish();
 const rb=builder(rear),sb=builder(stick);
 rb.profile('yellow',[[-.15,-.15],[-.14,.15],[.36,.22],[.64,.16],[1.46,.12],[1.57,.03],[1.51,-.11],[.75,-.14],[.31,-.20]],.28,0,.034);
 sb.profile('yellow',[[-.13,-.1],[-.12,.13],[.25,.16],[.94,.08],[1.24,.06],[1.23,-.09],[.36,-.10]],.23,0,.025);
 for(const [b,len,w] of [[rb,REAR.boom,.35],[sb,REAR.stick,.29]]){b.pin('edge',0,0,0,.18,w);b.pin('edge',0,0,len,.16,w);}
 for(const s of [-1,1]){for(let i=0;i<2;i++)rb.box('black',s*.148,.025,.30+i*.115,.014,.15,.06,-.28);set7(rb,s,.145,.022,.927,.030);}
 rb.hose('black',[[.18,.13,.02],[.20,.23,.32],[.20,.18,.69],[.20,.15,1.29]],.023);sb.hose('black',[[-.14,.12,.02],[-.17,.20,.22],[-.17,.12,.85],[-.14,.06,1.12]],.02);
 rb.finish();sb.pin('edge',0,BACKHOE_LINK.pivotY,BACKHOE_LINK.pivotZ,.10,.32);sb.finish();
 const rearJacks=[piston(rearMount,.145),piston(rear,.12),piston(stick,.09)];
 const rocker=new T.InstancedMesh(cylinder,mats.steel,2),link=new T.InstancedMesh(cylinder,mats.shade,2);
 rocker.name='Balancim traseiro';link.name='Biela traseira';
 for(const m of [rocker,link]){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;stick.add(m);}
 const lkA=v(0,0,0),lkB=v(0,0,0),lkD=v(0,0,0),lkObj=new T.Object3D();
 function rearLinkSpan(mesh,i,x,a,b,r){lkA.set(x,a.y,a.z);lkB.set(x,b.y,b.z);lkD.subVectors(lkB,lkA);lkObj.position.copy(lkA).lerp(lkB,.5);lkObj.scale.set(r,lkD.length(),r);lkObj.quaternion.setFromUnitVectors(axis,lkD.normalize());lkObj.updateMatrix();mesh.setMatrixAt(i,lkObj.matrix);}

 const supports=[-1,1].map(s=>{
  const anchor=group(root,s*.60,.66,-1.58),leg=group(anchor),b=builder(leg);
  b.profile('yellow',[[-.105,-.09],[.105,-.09],[.105,.90],[-.105,.90]],.23,0,.022);b.pin('steel',0,0,0,.17,.29);b.finish();
  const foot=group(root),f=builder(foot);f.bevel('steel',0,.038,0,.37,.075,.39,.023);f.bevel('shade',0,.144,0,.16,.15,.18,.022);f.pin('edge',0,.16,0,.105,.22);f.finish();
  return {s,anchor,leg,foot,jack:piston(root,.11)};
 });
 const tmp=v(0,0,0),end=v(0,0,0),start=v(0,0,0);
 const remote=(p,c,x,y,z,out)=>p.worldToLocal(c.localToWorld(out.set(x,y,z)));
 function render(p,a=BACKHOE_PARK,travel=0,height=()=>p.ground??0){
  root.position.set(p.x,(p.ground??0)+BACKHOE_RIDE_LIFT,p.z);root.rotation.set(p.pitch??0,p.yaw,p.roll??0,'YXZ');
  front.rotation.x=a.lift;frontPivot.rotation.x=a.frontTilt-a.lift;
  rearMount.rotation.y=Math.PI+a.swing;rear.rotation.x=a.boom;stick.rotation.x=a.stick;hinge.rotation.x=-a.tilt-a.boom-a.stick;
  for(let i=0;i<tires.length;i++){const t=tires[i];t.steering.position.y=t.r-BACKHOE_RIDE_LIFT+(p.wheelLift?.[i]??0)-(a.legs*.018);t.steering.rotation.y=t.steerable?p.steer??0:0;t.rolling.rotation.x+=travel/t.r;}
  for(const a of axles){const left=tires[a.a].steering.position,right=tires[a.b].steering.position;
   spanAxle(a.beam,left,right,a.a===0?.14:.20);axleMid.copy(left).lerp(right,.5);axleAnchor.set(0,.62,axleMid.z);spanAxle(a.mount,axleMid,axleAnchor,.19);
  }
  steering.rotation.z=-(p.steer??0)*3.2;root.updateMatrixWorld(true);
  for(const j of frontJacks){
   j.move(start.set(j.s*.64,.82,.17),remote(root,front,j.s*.64,.13,.88,end));
   j.curl(start.set(j.s*.64,.13,.94),remote(front,frontPivot,j.s*.64,-.16,.02,end));
  }
  rearJacks[0](start.set(.18,-.19,-.05),remote(rearMount,rear,.17,.15,.71,end));
  rearJacks[1](start.set(-.18,.16,.48),remote(rear,stick,-.15,.10,.35,end));
  const linkage=backhoeBucketLinkage(backhoeCurl(a));
  for(let i=0;i<2;i++){const x=(i?1:-1)*.107;rearLinkSpan(rocker,i,x,linkage.a,linkage.b,.075);rearLinkSpan(link,i,x,linkage.b,linkage.c,.065);}
  rocker.instanceMatrix.needsUpdate=link.instanceMatrix.needsUpdate=true;
  rearJacks[2](start.set(0,.12,.26),end.set(0,linkage.b.y,linkage.b.z));
  for(const q of supports){
   const t=a.legs,x=q.s*(.67+.69*t),z=-1.58;
   let y=0;for(let i=0;i<4;i++){root.localToWorld(tmp.set(x,y,z));y+=height(tmp.x,tmp.z)-tmp.y;}
   q.foot.position.set(x,.94*(1-t)+y*t,z);q.foot.quaternion.copy(root.quaternion).invert();
   const target=end.copy(q.foot.position).add(start.set(0,.15,0)),base=q.anchor.position;
   const d=target.clone().sub(base);q.leg.quaternion.setFromUnitVectors(axis,d.clone().normalize());q.leg.scale.y=d.length()/.9;
   q.jack(start.copy(base).add(v(q.s*.14,.21,-.10)),end.copy(base).lerp(target,.69).add(v(0,0,-.12)));
  }
  root.updateMatrixWorld(true);
 }
 function edge(which){const f=which==='front'?frontFrame:rearFrame;f.updateWorldMatrix(true,false);return [-.48,-.32,-.16,0,.16,.32,.48].flatMap(x=>[f.localToWorld(v(x,-.03,.55)),f.localToWorld(v(x,-.025,.33))]);}
 function safeRear(){
  // Prevent bucket crossing the arm or the back of the chassis: sampled
  // shell/tooth points are checked in the actual joint coordinate frames.
  for(const [z,y] of [...shell,[.56,-.039]])for(const x of [-.55,.55]){
   const local=remote(root,rearFrame,x,y,z,tmp);
   if(local.z> -1.34&&local.y<2.12)return false;
   const p=remote(stick,rearFrame,x,y,z,tmp);
   if(p.z> .12&&p.z<REAR.stick-.13&&Math.abs(p.y)<.13)return false;
   const b=remote(rear,rearFrame,x,y,z,tmp);
   if(b.z>.05&&b.z<REAR.boom-.12&&Math.abs(b.y)<.18)return false;
  }return true;
 }
 function eye(out,rearView=false){return root.localToWorld(out.set(0,1.70,rearView?-.73:-.15));}
 function setInterior(on){glass.visible=!on;}
 render({x:0,z:0,yaw:0},BACKHOE_PARK);
 return {root,frontFrame,frontPivot,rearFrame,front,stick,rear,rearMount,hinge,coupling:{rocker,link},supports,tires,axles,render,edge,safeRear,eye,setInterior};
}
