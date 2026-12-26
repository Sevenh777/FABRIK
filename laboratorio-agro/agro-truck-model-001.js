import {set7Identity,set7Badges,set7Sides} from './set7-brand-001.js?v=001';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createAgroTruck(scene,{old=false,item=()=>'flour'}={}){
 const root=new T.Group(),sets=new Map(),wheels=[],materials=[];
 root.name='caminhao-agro';set7Identity(root,'truck');scene.add(root);
 const colors=[0x496b50,0x24312d,0xa8b1aa,0x778c82,0xe1d3a0,0xb94835,0xe9e4d6,0xb5d0d4,0x765246,0x8a6949];
 if(old){colors[0]=0x6b7660;colors[2]=0x89847a;colors[3]=0x73665a;}
 const mat=(old?colors:colors.slice(0,8)).map((color,i)=>new T.MeshStandardMaterial({color,roughness:.83,transparent:i===7,opacity:i===7?.31:1}));materials.push(...mat);
 function add(parent,key,g){
  if(g.index){const u=g.toNonIndexed();g.dispose();g=u;}
  if(!sets.has(parent))sets.set(parent,new Map());
  const by=sets.get(parent);if(!by.has(key))by.set(key,[]);by.get(key).push(g);
 }
 const box=(parent,k,x,y,z,w,h,d)=>add(parent,k,new T.BoxGeometry(w,h,d).translate(x,y,z));
 const tube=(parent,k,x,y,z,r,len)=>add(parent,k,new T.CylinderGeometry(r,r,len,12).rotateZ(Math.PI*.5).translate(x,y,z));
 box(root,1,0,.27,0,1.13,.23,2.74);
 const hinge=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);root.add(g);return g;};
 const front=old?hinge(0,.42,1.39):root,hood=old?hinge(0,.77,.30):null;
 const left=old?hinge(-.584,.96,1.02):null;
 if(old){
  box(root,0,0,.49,.78,1.16,.32,.99);
  box(hood,0,0,0,.484,1.16,.062,1.01);
  box(hood,8,.39,.033,.54,.20,.008,.31);
  box(hood,9,-.30,.033,.72,.13,.008,.15);
  box(root,1,0,.665,.80,.62,.08,.55);
 }else box(root,0,0,.55,.78,1.16,.44,.99);
 box(root,0,0,1.30,.61,1.18,.10,.80);
 if(old){
  box(left,8,0,-.13,-.378,.078,.43,.756);
  box(left,2,-.046,.13,-.58,.024,.055,.146);
  box(left,7,0,.27,-.378,.03,.24,.70);
 }else box(root,0,-.584,.96,.65,.065,.65,.82);
 box(root,0,.584,.96,.65,.065,.65,.82);
 box(root,1,0,.56,1.31,1.10,.29,.069);box(front,old?9:2,0,old?0:.42,old?0:1.39,1.19,.11,.15);
 for(const x of [-.43,.43])box(root,4,x,.67,1.364,.22,.13,.068);
 for(const x of [-.49,.49]){
  box(root,0,x,1.06,1.04,.10,.48,.11);
  if(!old||x>0)box(root,7,x,1.067,.52,.028,.36,.62);
  box(root,1,x,.78,.42,.19,.26,.28);
  box(root,5,x,.485,-1.36,.15,.13,.048);
  if(!old||x>0)box(root,2,x*1.34,1.105,.91,.15,.15,.045);
 }
 box(root,7,0,1.065,1.028,.93,.41,.02);
 box(root,7,0,1.065,.247,.93,.40,.028);
 box(root,1,0,.88,.92,1.02,.16,.17);
 const steering=new T.Group();steering.position.set(-.25,.96,.78);steering.rotation.x=-.58;root.add(steering);
 const rim=new T.TorusGeometry(.097,.012,5,11);add(steering,1,rim);
 box(steering,2,0,0,0,.143,.018,.018);
 box(root,2,0,.525,-.59,1.14,.10,1.38);
 for(const x of [-.55,.55])box(root,3,x,.72,-.58,.078,.33,1.41);
 box(root,3,0,.72,-1.25,1.10,.33,.073);
 box(root,3,0,.78,.085,1.12,.43,.073);
 let looseCap=null;
 for(const x of [-.58,.58])for(const z of [-.90,.95]){
  const pivot=new T.Group(),wheel=new T.Group();pivot.position.set(x,.266,z);pivot.add(wheel);root.add(pivot);
  tube(wheel,1,0,0,0,.265,.17);
  if(old&&x<0&&z>0){looseCap=hinge(x-.102,.266,z);tube(looseCap,2,0,0,0,.12,.025);}
  else tube(wheel,2,x<0?-.092:.092,0,0,.12,.025);
  wheels.push({pivot,wheel,front:z>0});
 }
 for(const [p,by] of sets)for(const [k,gs] of by){
  const g=mergeGeometries(gs);gs.forEach(v=>v.dispose());if(g)p.add(new T.Mesh(g,mat[k]));
 }
 const cargoGeo=new T.BoxGeometry(.23,.135,.27,1,1,1),drumGeo=new T.CylinderGeometry(.1,.1,.2,10).translate(0,.03,0),cargoMat=new T.MeshStandardMaterial({color:colors[6],roughness:.83}),
  sacks=new T.InstancedMesh(cargoGeo,cargoMat,16),tmp=new T.Object3D();
 sacks.count=0;root.add(sacks);
 for(let i=0;i<16;i++){
  tmp.position.set(-.37+(i%4)*.245,.66+(i>=12?.14:0),-.13-(Math.floor(i/4)%3)*.35);
  tmp.rotation.y=(i%3-1)*.045;tmp.updateMatrix();sacks.setMatrixAt(i,tmp.matrix);
 }
 sacks.instanceMatrix.needsUpdate=true;sacks.computeBoundingSphere();
 if(old){set7Badges(left,[{x:-.041,y:-.13,z:-.37,width:.37,height:.105,yaw:-Math.PI/2}]);set7Badges(root,[{x:.619,y:.92,z:.65,width:.38,height:.11,yaw:Math.PI/2}]);}
 else set7Sides(root,{x:.619,y:.86,z:.65,width:.39,height:.115});
 set7Badges(root,[{x:0,y:.60,z:1.346,width:.36,height:.105}]);
 let roll=0,sink=0,shown='flour';
 const eye=new T.Vector3(-.25,1.139,.58);
 return {root,render(p,travel=0,cargo=0,slip=0,stuck=false,dt=.04){
  sink+=((stuck?.093:0)-sink)*Math.min(1,dt*7);
  root.position.set(p.x,.027-sink+(p.ground??0),p.z);root.rotation.set(p.pitch??0,p.yaw,p.roll??0,'YXZ');roll+=travel+slip;
  for(const {pivot,wheel,front} of wheels){pivot.rotation.y=front?(p.steer??0):0;wheel.rotation.x=roll/.265;}
  steering.rotation.z=-(p.steer??0)*2.6;
  sacks.count=Math.min(16,Math.ceil(cargo/2));sacks.visible=cargo>0;
  const kind=item();if(kind!==shown){shown=kind;cargoMat.color.setHex({cornmeal:0xe8bc62,oil:0xe8a226}[kind]??colors[6]);sacks.geometry=kind==='oil'?drumGeo:cargoGeo;}
 },setBreakdown(f){
  if(!old)return;
  left.rotation.y=f.door;
  front.position.set(0,.42-.366*f.bumper,1.39+.44*f.bumper);
  front.rotation.x=.43*f.bumper;front.rotation.z=-.05*f.bumper;
  hood.rotation.x=-.26*f.hood;hood.rotation.z=.045*f.hood;
  looseCap.position.set(-.682-.12*f.cap,Math.max(.024,.266+.04*Math.sin(f.cap*Math.PI)-.24*f.cap**4),.95+1.58*f.cap);
  looseCap.rotation.set(.4*f.cap,.28*f.cap,1.48*f.cap,'XYZ');looseCap.rotateX(12*f.cap);
 },setInterior:on=>{mat[7].opacity=on?.05:.31;},eye:out=>root.localToWorld(out.copy(eye)),
 stats:{batches:sets.size,instancedSacks:sacks.instanceMatrix.count}};
}
