import * as T from 'three';
import {chooseEtherOfficeSite} from './ether-office-site-001.js?v=001';

const materials={
 concrete:new T.MeshStandardMaterial({color:0x77776d,roughness:1,flatShading:true}),
 paleConcrete:new T.MeshStandardMaterial({color:0x918c7d,roughness:1,flatShading:true}),
 darkConcrete:new T.MeshStandardMaterial({color:0x56584f,roughness:1,flatShading:true}),
 iron:new T.MeshStandardMaterial({color:0x474e4b,roughness:.82,metalness:.42,flatShading:true}),
 rust:new T.MeshStandardMaterial({color:0x74452e,roughness:.96,metalness:.12,flatShading:true}),
 wood:new T.MeshStandardMaterial({color:0x544536,roughness:1,flatShading:true}),
 bark:new T.MeshStandardMaterial({color:0x493523,roughness:1,flatShading:true}),
 root:new T.MeshStandardMaterial({color:0x594229,roughness:1,flatShading:true}),
 soil:new T.MeshStandardMaterial({color:0x65533b,roughness:1,flatShading:true}),
 moss:new T.MeshStandardMaterial({color:0x536b32,roughness:1,flatShading:true}),
 leaf:new T.MeshStandardMaterial({color:0xffffff,roughness:.92,flatShading:true}),
 safe:new T.MeshStandardMaterial({color:0x59645b,roughness:.77,metalness:.45,flatShading:true}),
 safeEdge:new T.MeshStandardMaterial({color:0x71786c,roughness:.68,metalness:.55,flatShading:true}),
 safeDark:new T.MeshStandardMaterial({color:0x292f2c,roughness:.8,metalness:.24}),
 safeRust:new T.MeshStandardMaterial({color:0x75462f,roughness:.92,metalness:.14,flatShading:true}),
 dial:new T.MeshStandardMaterial({color:0x858578,roughness:.48,metalness:.72}),
 page:new T.MeshStandardMaterial({color:0xc2aa76,roughness:1,flatShading:true}),
 cover:new T.MeshStandardMaterial({color:0x624633,roughness:1,flatShading:true})
};
const up=new T.Vector3(0,1,0);
const volume=(x,z)=>x*x/121+z*z/100;

function makeBuilder(){
 const parts=new Map(),tmp=new T.Vector3(),quat=new T.Quaternion(),mat=new T.Matrix4();
 function add(key,geometry,position=new T.Vector3(),rotation=new T.Euler()){
  const q=quat.setFromEuler(rotation),m=mat.compose(position,q,new T.Vector3(1,1,1));
  geometry.applyMatrix4(m);
  const list=parts.get(key)||[];list.push(geometry);parts.set(key,list);
 }
 function box(key,w,h,d,x,y,z,rx=0,ry=0,rz=0){
  add(key,new T.BoxGeometry(w,h,d),new T.Vector3(x,y,z),new T.Euler(rx,ry,rz));
 }
 function segment(key,a,b,r1,r2=r1,sides=6){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=tmp.subVectors(end,start),len=dir.length();
  if(len<.01)return;
  const g=new T.CylinderGeometry(r2,r1,len,sides,1);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  g.translate(...start.add(end).multiplyScalar(.5).toArray());
  const list=parts.get(key)||[];list.push(g);parts.set(key,list);
 }
 function prism(key,points,depth,x,y,z,rotation=new T.Euler()){
  const shape=new T.Shape();
  shape.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);
  shape.closePath();
  add(key,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),new T.Vector3(x,y,z),rotation);
 }
 function slab(key,points,x,z,y=.12,depth=.14){
  const shape=new T.Shape();shape.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);
  shape.closePath();
  add(key,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),new T.Vector3(x,y,z),new T.Euler(Math.PI/2,0,0));
 }
 return {parts,box,segment,prism,slab,add};
}

function flushBuilder(root,builder,group=root){
 for(const [key,geometries] of builder.parts){
  let count=0;
  for(const g of geometries)count+=g.index?g.index.count:g.attributes.position.count;
  const positions=new Float32Array(count*3),normals=new Float32Array(count*3);
  let offset=0;
  for(const g of geometries){
   const p=g.attributes.position,n=g.attributes.normal,index=g.index;
   for(let i=0;i<(index?index.count:p.count);i++){
    const j=index?index.getX(i):i;
    positions[offset]=p.getX(j);positions[offset+1]=p.getY(j);positions[offset+2]=p.getZ(j);
    if(n){normals[offset]=n.getX(j);normals[offset+1]=n.getY(j);normals[offset+2]=n.getZ(j);}
    offset+=3;
   }
   g.dispose();
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  if(normals.some(v=>v!==0))geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
  else geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,materials[key]);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='ether_ruins_'+key;
  group.add(mesh);
 }
 builder.parts.clear();
}

function addWall(builder,x,z,length,thickness,height,rotation,seed){
 const rand=(()=>{let s=seed>>>0||1;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);})();
 const steps=5,points=[[0,0],[length,0],[length,height*(.35+rand()*.45)]];
 for(let i=steps;i>=0;i--){
  const px=length*i/steps;
  points.push([px,Math.max(.24,height*(.52+rand()*.49))]);
 }
 points.push([0,height*(.25+rand()*.55)]);
 builder.prism('concrete',points,thickness,x-Math.sin(rotation)*thickness/2,0,z-Math.cos(rotation)*thickness/2,new T.Euler(0,rotation,0));
 for(let i=0;i<3;i++){
  const px=length*(.15+.7*rand()),h=height*(.45+.45*rand()),lean=(rand()-.5)*.2;
  const from=[x+px*Math.cos(rotation),h,z-px*Math.sin(rotation)];
  const tip=[from[0]+Math.sin(rotation)*lean,h+.3+rand()*.36,from[2]+Math.cos(rotation)*lean];
  builder.segment('rust',from,tip,.022,.016,5);
  builder.segment('rust',tip,[tip[0]+(rand()-.5)*.18,tip[1]-.12,tip[2]+(rand()-.5)*.18],.016,.01,5);
 }
}

function makeInstances(root,name,geometry,material,items,colors){
 if(!items.length)return null;
 const mesh=new T.InstancedMesh(geometry,material,items.length),dummy=new T.Object3D();
 for(let i=0;i<items.length;i++){
  const a=items[i];dummy.position.set(a.x,a.y,a.z);dummy.rotation.set(a.rx||0,a.ry||0,a.rz||0);
  dummy.scale.set(a.sx,a.sy,a.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  if(colors)mesh.setColorAt(i,new T.Color(colors[i%colors.length]));
 }
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=name;root.add(mesh);return mesh;
}

function addTree(builder,root,rand){
 const x=-3.9,z=2.05;
 builder.segment('bark',[x,.04,z],[x+.15,1.05,z-.1],.48,.33,7);
 builder.segment('bark',[x+.15,1.05,z-.1],[x-.03,2.1,z-.14],.34,.23,7);
 builder.segment('bark',[x-.03,2.1,z-.14],[x+.23,3.35,z-.26],.24,.12,6);
 for(const [a,b,r] of [
  [[x+.04,1.8,z-.12],[x-1.6,3.45,z-.05],.14],
  [[x+.02,2.1,z-.15],[x+1.55,3.6,z-.34],.13],
  [[x+.12,2.4,z-.18],[x-.45,3.85,z+1.2],.12],
  [[x+.12,2.65,z-.16],[x+.65,3.9,z-1.28],.11]
 ])builder.segment('bark',a,b,r,r*.62,5);
 for(const [dx,dz,spread] of [[-2.4,.2,.9],[-1.2,1.7,.8],[.2,2,.8],[1.7,1.2,.9],[2.5,-.4,.85],[1.2,-1.8,.9],[-.8,-1.9,.8],[-2.2,-1.1,.85]]){
  const curve=new T.CatmullRomCurve3([
   new T.Vector3(x,.05,z),new T.Vector3(x+dx*.38,.12,z+dz*.34),
   new T.Vector3(x+dx*.78,.10,z+dz*.75),new T.Vector3(x+dx,.06,z+dz)
  ]);
  const geo=new T.TubeGeometry(curve,10,.12+spread*.035,5,false);
  const list=builder.parts.get('root')||[];list.push(geo);builder.parts.set('root',list);
 }
 const crown=[];
 for(const [dx,dy,dz,s] of [
  [-2.4,4.0,.1,1.55],[-1.45,4.45,1.35,1.62],[.1,4.65,1.55,1.72],[1.7,4.35,1.0,1.65],
  [2.4,4.0,-.55,1.48],[1.25,4.35,-1.72,1.55],[-.65,4.55,-1.7,1.6],[-2.0,4.15,-1.25,1.5],
  [-.5,5.25,.1,1.5]
 ])crown.push({x:x+dx,y:dy,z:z+dz,sx:s*1.05,sy:s*.72,sz:s,ry:rand()*Math.PI});
 makeInstances(root,'ether_office_tree_canopy',new T.IcosahedronGeometry(1,1),materials.leaf,crown,
  [0x526d35,0x617b3b,0x718743,0x496333,0x82944b]);
}

function buildOffice(root,site){
 let state=((site.x*73856093)^(site.z*19349663)^42917)>>>0||1;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const builder=makeBuilder();
 const perimeter=[
  [[-5,-3.6],[-1.2,-3.7],2.0,101],
  [[.5,-3.75],[3.1,-3.7],1.3,102],
  [[-5,-2],[-5,1.0],1.6,103],
  [[-5,1.8],[-5,3.5],.75,104],
  [[4.8,-2.8],[4.8,-.4],1.55,105],
  [[4.8,.2],[4.8,2.9],.95,106],
  [[-4.5,3.7],[-2.0,3.75],.9,107],
  [[1.0,3.7],[4.7,3.65],1.25,108]
 ];
 for(const [[x,z],[ex,ez],h,seed] of perimeter){
  const rotation=Math.atan2(-(ez-z),ex-x),len=Math.hypot(ex-x,ez-z);
  addWall(builder,x,z,len,.34,h,rotation,seed);
 }
 for(const [x,z] of [[-4,-2.7],[-2.2,-3.2],[1.1,-3.2],[3.9,-2.9],[-4.3,1.4],[4.2,2.4],[-3.6,3.1],[2.8,3.05]]){
  builder.box(rand()<.4?'darkConcrete':'paleConcrete',.75+rand()*.75,.16+rand()*.32,.55+rand()*.65,x,.12+rand()*.1,z,rand()*.4,rand()*Math.PI,rand()*.3);
 }
 const slabs=[];
 for(let z=-2.8;z<=2.8;z+=1.35)for(let x=-3.7;x<=3.7;x+=1.45){
  if(rand()<.16)continue;
  const w=.56+rand()*.12,d=.53+rand()*.15,jx=(rand()-.5)*.17,jz=(rand()-.5)*.16;
  slabs.push({x:x+jx,z:z+jz,w,d});
 }
 for(const a of slabs){
  const points=[[-a.w,-a.d*.65],[-a.w*.55,-a.d],[a.w*.7,-a.d*.88],[a.w,a.d*.23],[a.w*.62,a.d],[ -a.w*.76,a.d*.82]];
  builder.slab(rand()<.22?'darkConcrete':'concrete',points,a.x,a.z,.13+rand()*.045,.1+rand()*.07);
 }
 addTree(builder,root,rand);

 const trunkX=-3.9,trunkZ=2.05;
 const rootPaths=[
  [[trunkX,.12,trunkZ],[ -3,.18,.9],[-1.8,.13,.2],[-.4,.1,-.28],[1.2,.13,-.65],[2.18,.2,-.92]],
  [[trunkX,.1,trunkZ],[-3.1,.18,2.9],[-2.1,.12,3.25],[-1,.1,2.65],[-.4,.09,1.55]],
  [[trunkX,.12,trunkZ],[-4.6,.15,1.1],[-4.7,.1,-.2],[-3.6,.08,-1.4],[-2.4,.1,-1.75]],
  [[-3.1,.14,1.4],[-1.8,.18,.5],[-.4,.16,-1.25],[.8,.17,-1.95],[2.05,.2,-1.8],[2.9,.16,-1.35]],
  [[-2.1,.1,2.4],[-.7,.12,1.4],[.65,.14,.3],[1.8,.17,.1],[2.45,.18,.65],[2.65,.14,1.45]],
  [[-.8,.1,-2.2],[.6,.14,-2.65],[1.8,.18,-2.5],[2.7,.18,-2.18],[3.55,.14,-2.3]]
 ];
 for(let i=0;i<rootPaths.length;i++){
  const pts=rootPaths[i].map(p=>new T.Vector3(...p));
  const curve=new T.CatmullRomCurve3(pts),geo=new T.TubeGeometry(curve,16,.20+(i%3)*.035,6,false);
  const list=builder.parts.get('root')||[];list.push(geo);builder.parts.set('root',list);
 }

 builder.box('rust',1.8,.11,.82,-.15,.88,.25,.04,-.04,.02);
 builder.box('darkConcrete',1.68,.055,.72,-.15,.96,.25,.04,-.04,.02);
 for(const x of [-.88,.55])for(const z of [-.05,.55]){
  builder.segment('iron',[x,.04,z],[x,.84,z],.045,.035,6);
  builder.segment('rust',[x-.08,.08,z],[x+.1,.08,z],.04,.025,5);
 }
 builder.box('iron',.66,.35,.64,.65,.56,.14);
 builder.box('rust',.7,.07,.7,.65,.77,.14);
 for(let i=0;i<3;i++){
  const y=.42+i*.11;
  builder.box('darkConcrete',.47,.085,.025,.65,y,.51);
  builder.box('rust',.15,.025,.035,.65,y,.54);
 }
 builder.box('wood',.64,.08,.16,-1.85,.28,.7,.04,.07,-.12);
 builder.segment('iron',[-2.05,.06,.65],[-1.98,.52,.7],.035,.025,5);
 builder.segment('rust',[-1.64,.06,.74],[-1.7,.47,.69],.035,.025,5);
 builder.box('wood',.3,.65,.12,-2.3,.35,-.3,0,.12,.17);

 for(let i=0;i<32;i++){
  const x=(rand()-.5)*9.1,z=(rand()-.5)*6.8,s=.12+rand()*.42;
  if(Math.abs(x)<.7&&Math.abs(z)<.8)continue;
  builder.box(i%4===0?'paleConcrete':'darkConcrete',s*(.8+rand()),s*(.35+rand()*.5),s*(.65+rand()),x,.11+s*.18,z,rand()*.5,rand()*Math.PI,rand()*.35);
 }
 flushBuilder(root,builder);

 const safe=new T.Group();safe.name='ether_programmer_safe';safe.position.set(2.8,-.1,-1.05);
 safe.rotation.set(.055,0,.105);root.add(safe);
 const boxGeo=new T.BoxGeometry(1,1,1);
 function safeBox(parent,name,w,h,d,x,y,z,material,rotation=0){
  const m=new T.Mesh(boxGeo,material);m.name=name;m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.y=rotation;
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 }
 safeBox(safe,'safe_inner_cavity',.91,.83,.68,0,.54,-.055,materials.safeDark);
 safeBox(safe,'safe_back',1.13,1.04,.1,0,.53,-.39,materials.safe);
 safeBox(safe,'safe_left',.1,1.04,.78,-.52,.53,0,materials.safe);
 safeBox(safe,'safe_right',.1,1.04,.78,.52,.53,0,materials.safe);
 safeBox(safe,'safe_top',1.12,.1,.78,0,1.02,0,materials.safe);
 safeBox(safe,'safe_bottom',1.12,.11,.78,0,.055,0,materials.safe);
 safeBox(safe,'safe_inner_shelf',.84,.045,.58,0,.32,-.035,materials.safeEdge);
 safeBox(safe,'safe_inner_wall',.82,.8,.025,0,.54,-.325,materials.safeEdge);
 for(const x of [-.46,.46])safeBox(safe,'safe_front_frame',.095,.94,.085,x,.54,.39,materials.safeEdge);
 for(const y of [.09,.99])safeBox(safe,'safe_front_frame',.98,.08,.085,0,y,.39,materials.safeEdge);
 for(const x of [-.5,.5])for(const y of [.12,.94]){
  const spot=safeBox(safe,'safe_rust_edge',.045,.16,.012,x,y,.438,materials.safeRust);
  spot.rotation.z=(x<0?-.2:.2);
 }
 const doorPivot=new T.Group();doorPivot.name='ether_safe_door_pivot';doorPivot.position.set(-.46,.07,.43);
 doorPivot.userData.animationReady=true;doorPivot.userData.closedRotationY=0;safe.add(doorPivot);
 safeBox(doorPivot,'safe_door',.94,.88,.15,.47,.45,.02,materials.safe);
 for(const [x,y,w,h] of [[0,.45,.065,.82],[.94,.45,.065,.82],[.47,.04,.91,.065],[.47,.86,.91,.065]]){
  safeBox(doorPivot,'safe_door_rim',w,h,.035,x,y,.11,materials.safeEdge);
 }
 safeBox(doorPivot,'safe_door_face',.78,.71,.035,.47,.45,.105,materials.safe);
 for(const y of [.14,.76])safeBox(safe,'safe_hinge_leaf',.08,.22,.025,-.55,y,.47,materials.rust);
 for(const y of [.16,.5,.82]){
  const hinge=new T.Mesh(new T.CylinderGeometry(.055,.055,.17,8),materials.safeRust);
  hinge.name='external_safe_hinge';hinge.position.set(-.56,y,.47);hinge.castShadow=true;safe.add(hinge);
 }
 const dialBase=new T.Mesh(new T.CylinderGeometry(.17,.17,.045,12),materials.safeDark);
 dialBase.position.set(doorPivot.position.x+.69,.57,.61);dialBase.rotation.x=Math.PI/2;safe.add(dialBase);
 const dialRing=new T.Mesh(new T.TorusGeometry(.14,.022,6,16),materials.dial);
 dialRing.position.set(doorPivot.position.x+.69,.57,.644);safe.add(dialRing);
 const dial=new T.Mesh(new T.CylinderGeometry(.105,.105,.05,12),materials.dial);
 dial.position.set(doorPivot.position.x+.69,.57,.638);dial.rotation.x=Math.PI/2;dial.name='mechanical_combination_dial';safe.add(dial);
 const handle=new T.Group();handle.name='safe_handle';handle.position.set(.03,.5,.61);safe.add(handle);
 safeBox(handle,'safe_handle_hub',.12,.12,.055,0,0,.02,materials.dial);
 safeBox(handle,'safe_handle_bar',.28,.045,.045,0,0,.065,materials.dial);
 for(const x of [-.28,.28]){
  const m=new T.Mesh(new T.CylinderGeometry(.032,.032,.17,8),materials.safeRust);
  m.position.set(-.46,.49+x,.56);m.rotation.z=Math.PI/2;safe.add(m);
 }
 safeBox(safe,'diary_pages',.38,.075,.27,0,.16,.15,materials.page,.07);
 safeBox(safe,'diary_cover',.42,.09,.3,0,.20,.15,materials.cover,.07);
 safeBox(safe,'diary_spine',.055,.1,.31,-.18,.20,.15,materials.safeRust,.07);
 safeBox(safe,'diary_page_block',.35,.025,.245,0,.215,.15,materials.page,.07);
 const emblem=new T.Group();emblem.name='aged_project_ether_mark';emblem.position.set(.26,.81,.59);safe.add(emblem);
 const emblemRing=new T.Mesh(new T.TorusGeometry(.052,.006,4,12),materials.dial);emblem.add(emblemRing);
 safeBox(emblem,'ether_mark_stem',.012,.07,.008,0,0,0,materials.dial);
 safeBox(emblem,'ether_mark_crossbar',.044,.009,.008,0,-.005,0,materials.dial);
 for(const y of [.19,.76])safeBox(safe,'safe_rust_streak',.018,.17,.014,.53,y,.575,materials.safeRust);
 const nearDetail=new T.Group();nearDetail.name='ether_ruins_close_detail';safe.add(nearDetail);nearDetail.visible=false;
 const detailBuilder=makeBuilder();
 for(let i=0;i<9;i++){
  const x=(rand()-.5)*.62,y=.22+rand()*.012,z=.15+(rand()-.5)*.22;
  detailBuilder.box('safeDark',.14+rand()*.1,.004,.003,x,y,z);
 }
 for(let i=0;i<16;i++){
  const a=i*Math.PI*2/16,x=.23+Math.cos(a)*.12,y=.57+Math.sin(a)*.12;
  detailBuilder.box('safeRust',.014,.028,.008,x,y,.666,0,0,-a);
 }
 for(let i=0;i<24;i++){
  const x=(rand()-.5)*.86,y=.15+rand()*.77,z=.585;
  detailBuilder.box('safeRust',.018+rand()*.035,.015+rand()*.09,.009,x,y,z,0,0,(rand()-.5)*.28);
 }
 flushBuilder(root,detailBuilder,nearDetail);

 const rockGeo=new T.IcosahedronGeometry(1,0),rockItems=[];
 for(let i=0;i<27;i++){
  const a=rand()*Math.PI*2,r=3.6+rand()*2.0,s=.16+rand()*.38;
  rockItems.push({x:Math.cos(a)*r,y:.04+s*.24,z:Math.sin(a)*r,sx:s*(.9+rand()),sy:s*.56,sz:s*(.7+rand()),ry:rand()*Math.PI});
 }
 makeInstances(root,'ether_ruins_concrete_fragments',rockGeo,materials.paleConcrete,rockItems);
 const earthItems=[];
 for(let i=0;i<22;i++){
  const a=rand()*Math.PI*2,r=4.5+rand()*.75,s=.42+rand()*.64;
  earthItems.push({x:Math.cos(a)*r,y:.045,z:Math.sin(a)*r*.78,sx:s*1.5,sy:.11+rand()*.1,sz:s,ry:rand()*Math.PI});
 }
 makeInstances(root,'ether_ruins_buried_foundation_soil',rockGeo,materials.soil,earthItems,[0x584832,0x6b5537,0x4c422f]);
 const mossItems=[];
 for(let i=0;i<34;i++){
  const x=(rand()-.5)*9.5,z=(rand()-.5)*7.1,s=.2+rand()*.54;
  if(volume(x,z)<.28)continue;
  mossItems.push({x,y:.035,z,sx:s,sy:.075+rand()*.05,sz:s*.72,ry:rand()*Math.PI});
 }
 makeInstances(root,'ether_ruins_moss',rockGeo,materials.moss,mossItems);
 const grassGeo=new T.ConeGeometry(.075,.62,4),grassItems=[],fernItems=[];
 for(let i=0;i<108;i++){
  const x=(rand()-.5)*10.4,z=(rand()-.5)*7.5;
  if(volume(x,z)<.23&&rand()>.35)continue;
  const h=.38+rand()*.58;
  grassItems.push({x,y:h*.5,z,sx:.65+rand()*.6,sy:h/.62,sz:.65+rand()*.6,ry:rand()*Math.PI,rz:(rand()-.5)*.32});
  if(i%3===0)fernItems.push({x:x+(rand()-.5)*.18,y:.18,z:z+(rand()-.5)*.18,sx:.45+rand()*.45,sy:.9+rand()*.7,sz:.45+rand()*.45,ry:rand()*Math.PI,rz:(rand()-.5)*.5});
 }
 makeInstances(root,'ether_ruins_ferns',grassGeo,materials.leaf,fernItems,[0x617943,0x748b48,0x526e3b]);
 makeInstances(root,'ether_ruins_grass',grassGeo,materials.leaf,grassItems,[0x738642,0x83944b,0x657a37]);
}

export function createEtherOfficeRuins(parent,math){
 const root=new T.Group();root.name='ether_project_office_ruins';root.visible=false;parent.add(root);
 let core=null,site=null,blocked=true,nearDetail=null;
 function sync(next){
  if(core!==next){
   core=next;site=chooseEtherOfficeSite(core,math);
   if(site){
    root.position.set(site.x,site.y,site.z);root.rotation.y=site.rotation;
    nearDetail=root.getObjectByName('ether_ruins_close_detail');
    if(!nearDetail){buildOffice(root,site);nearDetail=root.getObjectByName('ether_ruins_close_detail');}
   }
  }
  if(site){
   blocked=false;
   for(let dz=-9;dz<=9&&!blocked;dz++)for(let dx=-10;dx<=10;dx++){
    if(dx*dx/81+dz*dz/81>1)continue;
    const i=core.idx(site.x+dx,site.z+dz);
    if(i<0||core.grid[i]){blocked=true;break;}
   }
  }else blocked=true;
  root.visible=!blocked;
 }
 function update(camera){
  if(blocked||!site)return;
  const distance=camera.position.distanceToSquared(root.position);
  root.visible=distance<128*128;
  if(nearDetail)nearDetail.visible=distance<36*36;
 }
 function clears(x,z){
  if(!site||blocked)return false;
  const dx=x-site.x,dz=z-site.z;
  return dx*dx+dz*dz<12.5*12.5;
 }
 return {sync,update,clears};
}
