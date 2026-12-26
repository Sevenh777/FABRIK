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
 rootWeathered:new T.MeshStandardMaterial({color:0x665036,roughness:1,flatShading:true}),
 soil:new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),
 moss:new T.MeshStandardMaterial({color:0x536b32,roughness:1,flatShading:true}),
 leaf:new T.MeshStandardMaterial({color:0xffffff,roughness:.92,flatShading:true}),
 safe:new T.MeshStandardMaterial({color:0x5d695f,roughness:.84,metalness:.35,flatShading:true}),
 safeEdge:new T.MeshStandardMaterial({color:0x737b70,roughness:.72,metalness:.48,flatShading:true}),
 safeDark:new T.MeshStandardMaterial({color:0x292f2c,roughness:.8,metalness:.24}),
 safeRust:new T.MeshStandardMaterial({color:0x75462f,roughness:.92,metalness:.14,flatShading:true}),
 dial:new T.MeshStandardMaterial({color:0x858578,roughness:.48,metalness:.72}),
 page:new T.MeshStandardMaterial({color:0xc2aa76,roughness:1,flatShading:true}),
 cover:new T.MeshStandardMaterial({color:0x624633,roughness:1,flatShading:true}),
 pointer:new T.MeshStandardMaterial({color:0xf0b443,roughness:.5,emissive:0xf0b443,emissiveIntensity:.55})
};
// Materiais do cofre ganham um brilho próprio só enquanto a câmera está nele (leitura à noite).
const focusGlow=['safe','safeEdge','safeRust','safeDark','dial','page','cover'];
let dialMaterial=null;
function makeDialMaterial(){
 if(dialMaterial)return dialMaterial;
 if(typeof document==='undefined')return materials.dial;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const g=canvas.getContext('2d');
 g.fillStyle='#d8d2bd';g.fillRect(0,0,512,512);
 g.translate(256,256);
 g.strokeStyle='#23282a';
 for(let i=0;i<50;i++){
  g.save();g.rotate(i*Math.PI/25);g.lineWidth=i%5?4:9;
  g.beginPath();g.moveTo(0,-248);g.lineTo(0,i%5?-224:-212);g.stroke();g.restore();
 }
 g.fillStyle='#181c1e';g.font='900 66px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';
 for(let n=0;n<10;n++){g.save();g.rotate(n*Math.PI/5);g.fillText(String(n),0,-168);g.restore();}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return dialMaterial=new T.MeshStandardMaterial({map,roughness:.6,metalness:.2,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.35});
}
function setFocusGlow(on){
 for(const key of focusGlow){
  const m=materials[key];
  m.emissive.copy(m.color);m.emissiveIntensity=on?.34:0;
 }
}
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

function flushBuilder(root,builder,group=root,materialOverrides=null){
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
  const mesh=new T.Mesh(geometry,materialOverrides?.[key]||materials[key]);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='ether_ruins_'+key;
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
 const faceX=x+Math.sin(rotation)*thickness*.51,faceZ=z+Math.cos(rotation)*thickness*.51;
 const wallPoint=(px,y)=>[faceX+px*Math.cos(rotation),y,faceZ-px*Math.sin(rotation)];
 for(let i=0;i<2;i++){
  const px=length*(.2+.65*rand()),top=height*(.35+.48*rand()),spread=.06+rand()*.08;
  const points=[
   wallPoint(px,top),
   wallPoint(px-spread*.45,top-.12),
   wallPoint(px+spread*.18,top-.23),
   wallPoint(px-spread*.25,top-.34-rand()*.13)
  ];
  for(let j=1;j<points.length;j++)builder.segment('darkConcrete',points[j-1],points[j],.014,.009,4);
 }
 if(rand()<.85){
  const px=length*(.18+.62*rand()),py=.22+height*.18,w=.22+rand()*.24,h=.12+rand()*.13;
  const patch=[[0,0],[w*.72,-.03],[w,h*.35],[w*.68,h],[w*.12,h*.82],[-.04,h*.3]];
  builder.prism('moss',patch,.012,faceX+px*Math.cos(rotation),py,faceZ-px*Math.sin(rotation),new T.Euler(0,rotation,0));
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

function makeRootGeometry(points,radius,seed,sides=7){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const segments=Math.max(16,(points.length-1)*10),geometry=new T.TubeGeometry(curve,segments,1,sides,false);
 const position=geometry.attributes.position;
 for(let i=0;i<=segments;i++){
  const t=i/segments,center=curve.getPointAt(t);
  const taper=.055+.945*Math.pow(1-t,1.22);
  const irregular=1+.055*Math.sin(t*15+seed)+.025*Math.sin(t*29+seed*.7);
  for(let j=0;j<=sides;j++){
   const index=i*(sides+1)+j,point=new T.Vector3().fromBufferAttribute(position,index);
   point.sub(center).multiplyScalar(radius*taper*irregular).add(center);
   position.setXYZ(index,point.x,point.y,point.z);
  }
 }
 geometry.computeVertexNormals();geometry.computeBoundingSphere();return geometry;
}

function makeFernGeometry(){
 const positions=[];
 function triangle(a,b,c){positions.push(...a,...b,...c,...c,...b,...a);}
 for(let i=0;i<8;i++){
  const angle=i*Math.PI*2/8,dx=Math.cos(angle),dz=Math.sin(angle),sx=-dz,sz=dx;
  const reach=.38+(i%3)*.07,tipY=.12+(i%2)*.07;
  const spine=t=>[dx*reach*t,.035+Math.sin(t*Math.PI)*.17+tipY*t,dz*reach*t];
  for(let j=0;j<5;j++){
   const t=.16+j*.14,base=spine(t),end=spine(t+.12);
   for(const side of [-1,1]){
    const width=.075*(1-t*.58),leafTip=[
     base[0]+sx*side*width-dx*.055,
     base[1]+.025,
     base[2]+sz*side*width-dz*.055
    ];
    triangle(base,end,leafTip);
   }
  }
  triangle(spine(.82),spine(.96),spine(1));
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();return geometry;
}

function addTree(builder,root,rand,canopyMaterial){
 const x=-3.9,z=2.05;
 builder.segment('barkWind',[x,.04,z],[x+.15,1.05,z-.1],.48,.33,7);
 builder.segment('barkWind',[x+.15,1.05,z-.1],[x-.03,2.1,z-.14],.34,.23,7);
 builder.segment('barkWind',[x-.03,2.1,z-.14],[x+.23,3.35,z-.26],.24,.12,6);
 for(const [dx,dz] of [[-.75,.12],[.5,.7],[.78,-.52],[-.42,-.75]]){
  builder.segment('barkWind',[x+.08,.43,z-.04],[x+dx,.065,z+dz],.26,.035,6);
 }
 for(const [a,b,r] of [
  [[x+.04,1.8,z-.12],[x-1.6,3.45,z-.05],.14],
  [[x+.02,2.1,z-.15],[x+1.55,3.6,z-.34],.13],
  [[x+.12,2.4,z-.18],[x-.45,3.85,z+1.2],.12],
  [[x+.12,2.65,z-.16],[x+.65,3.9,z-1.28],.11],
  [[x-.01,2.15,z-.14],[x-2.25,3.05,z+1.05],.13],
  [[x+.15,2.75,z-.18],[x+1.9,3.35,z+.84],.12]
 ])builder.segment('barkWind',a,b,r,r*.62,5);
 for(const [a,b,r] of [
  [[x-1.05,2.95,z+.18],[x-1.9,3.8,z+.5],.078],
  [[x-1.0,2.94,z+.17],[x-.86,3.72,z+1.28],.068],
  [[x+1.05,3.18,z-.24],[x+2.35,3.98,z-.02],.075],
  [[x+.95,3.12,z-.22],[x+1.32,3.88,z-.94],.066],
  [[x-.65,2.55,z-.15],[x-1.45,3.18,z-.94],.075],
  [[x+.7,2.85,z-.19],[x+.4,3.58,z+1.0],.065]
 ])builder.segment('barkWind',a,b,r,.025,5);
 for(const [dx,dz,spread] of [
  [-2.7,.35,.82],[-2.1,1.45,.78],[-.8,2.0,.9],[.55,2.25,.82],[1.9,1.45,.84],
  [2.65,.18,.76],[2.2,-1.25,.9],[.85,-2.05,.82],[-.7,-2.1,.76],[-2.15,-1.15,.88]
 ]){
  const geo=makeRootGeometry([
   [x,.05,z],[x+dx*.38,.12,z+dz*.34],[x+dx*.78,.10,z+dz*.75],[x+dx,.06,z+dz]
  ],.12+spread*.035,dx+dz,6);
  const list=builder.parts.get('root')||[];list.push(geo);builder.parts.set('root',list);
 }
 const crown=[];
 for(const [dx,dy,dz,s] of [
  [-2.65,3.85,.1,1.45],[-1.55,4.28,1.48,1.56],[-.15,4.55,1.8,1.62],[1.38,4.25,1.2,1.55],
  [2.42,3.9,.12,1.35],[2.18,4.18,-1.15,1.48],[.82,4.34,-1.85,1.5],[-.78,4.48,-1.78,1.56],
  [-2.18,4.08,-1.1,1.46],[-.35,5.05,.15,1.42]
 ])crown.push({x:x+dx,y:dy,z:z+dz,sx:s*1.12,sy:s*.7,sz:s,ry:rand()*Math.PI});
 makeInstances(root,'ether_office_tree_canopy',new T.DodecahedronGeometry(1,0),canopyMaterial,crown,
  [0x526d35,0x617b3b,0x718743,0x496333,0x82944b,0x5c7540]);
}

// Faixa livre diante do cofre: a câmera e o disco não podem ficar encobertos.
// Os sorteios continuam na mesma ordem; só o objeto deixa de ser desenhado.
const openFront=a=>!(a.x>1.4&&a.x<4.3&&a.z>-.9&&a.z<2.6);

function buildOffice(root,site,windMaterial){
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
 const crackA={x:-3.35,z:1.75},crackB={x:1.95,z:-.46};
 const crackDX=crackB.x-crackA.x,crackDZ=crackB.z-crackA.z;
 const slabs=[];
 for(let z=-2.8;z<=2.8;z+=1.35)for(let x=-3.7;x<=3.7;x+=1.45){
  const crackT=Math.max(0,Math.min(1,((x-crackA.x)*crackDX+(z-crackA.z)*crackDZ)/(crackDX*crackDX+crackDZ*crackDZ)));
  const crackDistance=Math.hypot(x-(crackA.x+crackDX*crackT),z-(crackA.z+crackDZ*crackT));
  if(rand()<.16||crackDistance<.31)continue;
  const w=.56+rand()*.12,d=.53+rand()*.15,jx=(rand()-.5)*.17,jz=(rand()-.5)*.16;
  slabs.push({x:x+jx,z:z+jz,w,d});
 }
 for(const a of slabs){
  const points=[[-a.w,-a.d*.65],[-a.w*.55,-a.d],[a.w*.7,-a.d*.88],[a.w,a.d*.23],[a.w*.62,a.d],[ -a.w*.76,a.d*.82]];
  const key=rand()<.22?'darkConcrete':'concrete',top=.13+rand()*.045,depth=.1+rand()*.07;
  builder.slab(key,points,a.x,a.z,openFront(a)?top:.04,depth);
 }
 const canopyMaterial=windMaterial?windMaterial(materials.leaf.clone(),'crown'):materials.leaf;
 const plantMaterial=windMaterial?windMaterial(materials.leaf.clone(),'grass'):materials.leaf;
 const barkWindMaterial=windMaterial?windMaterial(materials.bark.clone(),'branch'):materials.bark;
 addTree(builder,root,rand,canopyMaterial);

 const trunkX=-3.9,trunkZ=2.05;
 const rootPaths=[
  [[trunkX,.12,trunkZ],[-3.05,.2,1.05],[-1.85,.17,.22],[-.42,.13,-.12],[.92,.1,-.36],[1.95,.11,-.46]],
  [[trunkX,.11,trunkZ],[-3.18,.19,2.92],[-2.06,.14,3.24],[-.98,.12,2.68],[-.42,.11,1.58]],
  [[trunkX,.12,trunkZ],[-4.6,.17,1.08],[-4.72,.12,-.2],[-3.65,.11,-1.42],[-2.4,.12,-1.76]],
  [[-3.1,.14,1.4],[-1.82,.16,.48],[-.42,.13,-1.12],[.78,.11,-2.02],[1.95,.12,-2.38],[3.55,.11,-2.45],[3.92,.1,-1.55],[3.77,.1,-.38]],
  [[-2.1,.11,2.4],[-.72,.13,1.42],[.6,.11,.44],[1.72,.12,.19],[2.04,.1,.46]],
  [[-.8,.11,-2.2],[.56,.12,-2.64],[1.8,.1,-2.58],[2.85,.12,-2.48],[3.88,.1,-2.18]],
  [[-1.05,.12,1.42],[-.12,.1,1.82],[.86,.11,2.48],[1.68,.1,3.0],[2.55,.12,3.05]]
 ];
 for(let i=0;i<rootPaths.length;i++){
  const geo=makeRootGeometry(rootPaths[i],.29+(i%3)*.045,17+i,7);
  const list=builder.parts.get('root')||[];list.push(geo);builder.parts.set('root',list);
 }
 const fineRoots=[
  [[-2.32,.12,.54],[-2.1,.095,.08],[-1.72,.08,-.42]],
  [[-.55,.12,-.05],[-.05,.085,-.52],[.48,.075,-.72]],
  [[1.45,.11,-2.31],[2.38,.085,-2.76],[3.12,.07,-2.92]],
  [[2.88,.11,-2.54],[3.65,.09,-2.23],[4.12,.075,-1.86]],
  [[1.72,.11,2.98],[2.18,.08,2.48],[2.92,.07,2.33]],
  [[-3.64,.12,-1.42],[-3.2,.09,-2.12],[-2.55,.075,-2.54]]
 ];
 for(let i=0;i<fineRoots.length;i++){
  const geo=makeRootGeometry(fineRoots[i],.13+(i%2)*.025,41+i,5);
  const key=i%3===0?'rootWeathered':'root',list=builder.parts.get(key)||[];
  list.push(geo);builder.parts.set(key,list);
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
  const chunk=[i%4===0?'paleConcrete':'darkConcrete',s*(.8+rand()),s*(.35+rand()*.5),s*(.65+rand()),x,.11+s*.18,z,rand()*.5,rand()*Math.PI,rand()*.35];
  if(openFront({x,z}))builder.box(...chunk);
 }
 flushBuilder(root,builder,root,{barkWind:barkWindMaterial});

 const safe=new T.Group();safe.name='ether_programmer_safe';safe.position.set(2.8,-.1,-1.05);
 safe.rotation.set(.055,0,.105);root.add(safe);
 const boxGeo=new T.BoxGeometry(1,1,1);
 function safeBox(parent,name,w,h,d,x,y,z,material,rotation=0){
  const m=new T.Mesh(boxGeo,material);m.name=name;m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.y=rotation;
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 }
 safeBox(safe,'safe_back',1.13,1.04,.1,0,.53,-.39,materials.safe);
 safeBox(safe,'safe_left',.1,1.04,.78,-.52,.53,0,materials.safe);
 safeBox(safe,'safe_right',.1,1.04,.78,.52,.53,0,materials.safe);
 safeBox(safe,'safe_top',1.12,.1,.78,0,1.02,0,materials.safe);
 safeBox(safe,'safe_bottom',1.12,.11,.78,0,.055,0,materials.safe);
 safeBox(safe,'safe_inner_floor',.94,.07,.7,0,.16,-.01,materials.safeDark);
 safeBox(safe,'safe_inner_shelf',.94,.045,.58,0,.32,-.035,materials.safeEdge);
 safeBox(safe,'safe_inner_wall',.94,.89,.025,0,.54,-.325,materials.safeDark);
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
 for(let i=0;i<14;i++){
  const x=.06+rand()*.82,y=.09+rand()*.72;
  if((x-.69)**2+(y-.5)**2<.055||(x-.49)**2+(y-.5)**2<.045||((x-.72)**2+(y-.81)**2<.025))continue;
  const flake=safeBox(doorPivot,'paint_loss',.012+rand()*.026,.004+rand()*.014,.003,x,y,.126,materials.safeRust);
  flake.rotation.z=rand()*.4-.2;
 }
 for(const y of [.14,.76])safeBox(safe,'safe_hinge_leaf',.08,.22,.025,-.55,y,.47,materials.rust);
 for(const y of [.16,.5,.82]){
  const hinge=new T.Mesh(new T.CylinderGeometry(.055,.055,.17,8),materials.safeRust);
  hinge.name='external_safe_hinge';hinge.position.set(-.56,y,.47);hinge.castShadow=true;safe.add(hinge);
 }
 const dialBase=new T.Mesh(new T.CylinderGeometry(.19,.19,.035,24),materials.safeDark);
 dialBase.position.set(.69,.5,.14);dialBase.rotation.x=Math.PI/2;doorPivot.add(dialBase);
 const dialRing=new T.Mesh(new T.TorusGeometry(.176,.016,6,32),materials.dial);
 dialRing.position.set(.69,.5,.165);doorPivot.add(dialRing);
 const dial=new T.Group();dial.name='mechanical_combination_dial';dial.position.set(.69,.5,.175);doorPivot.add(dial);
 const dialBody=new T.Mesh(new T.CylinderGeometry(.155,.162,.05,32),materials.dial);dialBody.rotation.x=Math.PI/2;dial.add(dialBody);
 const dialFace=new T.Mesh(new T.CircleGeometry(.154,48),makeDialMaterial());dialFace.position.z=.027;dial.add(dialFace);
 const knob=new T.Mesh(new T.CylinderGeometry(.05,.058,.05,12),materials.safeEdge);knob.rotation.x=Math.PI/2;knob.position.z=.05;dial.add(knob);
 safeBox(dial,'dial_knob_grip',.018,.08,.02,0,0,.08,materials.dial);
 const pointerGeo=new T.ConeGeometry(.026,.055,3);
 const pointer=new T.Mesh(pointerGeo,materials.pointer);pointer.name='safe_dial_pointer';
 pointer.position.set(.69,.702,.19);pointer.rotation.z=Math.PI;doorPivot.add(pointer);
 const handle=new T.Group();handle.name='safe_handle';handle.position.set(.29,.43,.15);doorPivot.add(handle);
 safeBox(handle,'safe_handle_hub',.12,.12,.055,0,0,.02,materials.dial);
 safeBox(handle,'safe_handle_bar',.28,.045,.045,0,0,.065,materials.dial);
 for(const x of [-.28,.28]){
  const m=new T.Mesh(new T.CylinderGeometry(.032,.032,.17,8),materials.safeRust);
  m.position.set(.01,.42+x,.13);m.rotation.z=Math.PI/2;doorPivot.add(m);
 }
 const diary=new T.Group();diary.name='safe_diary';diary.position.set(.02,.388,.07);diary.rotation.y=-.18;safe.add(diary);
 safeBox(diary,'diary_cover_back',.42,.022,.31,0,-.032,0,materials.cover);
 safeBox(diary,'diary_pages',.39,.055,.285,.012,.006,0,materials.page);
 safeBox(diary,'diary_cover',.42,.022,.31,0,.044,0,materials.cover);
 safeBox(diary,'diary_spine',.045,.1,.316,-.2,.006,0,materials.safeRust);
 const mark=new T.Mesh(new T.TorusGeometry(.055,.007,4,20),materials.dial);mark.rotation.x=Math.PI/2;mark.position.set(.02,.058,0);diary.add(mark);
 safeBox(diary,'diary_mark_stem',.011,.006,.08,.02,.058,0,materials.dial);
 const emblem=new T.Group();emblem.name='aged_project_ether_mark';emblem.position.set(.29,.71,.14);doorPivot.add(emblem);
 const emblemRing=new T.Mesh(new T.TorusGeometry(.052,.006,4,12),materials.dial);emblem.add(emblemRing);
 safeBox(emblem,'ether_mark_stem',.012,.07,.008,0,0,0,materials.dial);
 safeBox(emblem,'ether_mark_crossbar',.044,.009,.008,0,-.005,0,materials.dial);
 for(const y of [.12,.69])safeBox(doorPivot,'safe_rust_streak',.018,.17,.014,.9,y,.135,materials.safeRust);
 const nearDetail=new T.Group();nearDetail.name='ether_ruins_close_detail';doorPivot.add(nearDetail);nearDetail.visible=false;
 const detailBuilder=makeBuilder();
 for(let i=0;i<24;i++){
  const x=(rand()-.5)*.86+.46,y=.08+rand()*.77,z=.128;
  const w=.018+rand()*.035,h=.015+rand()*.09,r=(rand()-.5)*.28;
  // Disco, maçaneta e emblema ficam limpos.
  if(Math.hypot(x-.69,y-.5)<.24||Math.hypot(x-.29,y-.43)<.17||Math.hypot(x-.29,y-.71)<.09)continue;
  detailBuilder.box('safeRust',w,h,.009,x,y,z,0,0,r);
 }
 flushBuilder(root,detailBuilder,nearDetail);
 const rockGeo=new T.IcosahedronGeometry(1,0),rockItems=[];
 for(let i=0;i<27;i++){
  const a=rand()*Math.PI*2,r=3.6+rand()*2.0,s=.16+rand()*.38;
  rockItems.push({x:Math.cos(a)*r,y:.04+s*.24,z:Math.sin(a)*r,sx:s*(.9+rand()),sy:s*.56,sz:s*(.7+rand()),ry:rand()*Math.PI});
 }
 makeInstances(root,'ether_ruins_concrete_fragments',rockGeo,materials.paleConcrete,rockItems.filter(openFront));
 const earthItems=[];
 for(let i=0;i<22;i++){
  const a=rand()*Math.PI*2,r=4.5+rand()*.75,s=.42+rand()*.64;
  earthItems.push({x:Math.cos(a)*r,y:.045,z:Math.sin(a)*r*.78,sx:s*1.5,sy:.11+rand()*.1,sz:s,ry:rand()*Math.PI});
 }
 makeInstances(root,'ether_ruins_buried_foundation_soil',rockGeo,materials.soil,earthItems.filter(openFront),[0x65563f,0x786447,0x5d513c]);
 const mossItems=[];
 for(let i=0;i<34;i++){
  const x=(rand()-.5)*9.5,z=(rand()-.5)*7.1,s=.2+rand()*.54;
  if(volume(x,z)<.28)continue;
  mossItems.push({x,y:.035,z,sx:s,sy:.075+rand()*.05,sz:s*.72,ry:rand()*Math.PI});
 }
 makeInstances(root,'ether_ruins_moss',rockGeo,materials.moss,mossItems.filter(openFront));
 const grassGeo=new T.ConeGeometry(.075,.62,4),grassItems=[],fernItems=[];
 for(let i=0;i<108;i++){
  const x=(rand()-.5)*10.4,z=(rand()-.5)*7.5;
  if(volume(x,z)<.23&&rand()>.35)continue;
  const h=.38+rand()*.58;
  grassItems.push({x,y:h*.5,z,sx:.65+rand()*.6,sy:h/.62,sz:.65+rand()*.6,ry:rand()*Math.PI,rz:(rand()-.5)*.32});
  if(i%3===0)fernItems.push({x:x+(rand()-.5)*.18,y:.02,z:z+(rand()-.5)*.18,sx:.45+rand()*.45,sy:.9+rand()*.7,sz:.45+rand()*.45,ry:rand()*Math.PI,rz:(rand()-.5)*.5});
 }
 makeInstances(root,'ether_ruins_ferns',makeFernGeometry(),plantMaterial,fernItems.filter(openFront),[0x617943,0x748b48,0x526e3b]);
 makeInstances(root,'ether_ruins_grass',grassGeo,plantMaterial,grassItems.filter(openFront),[0x738642,0x83944b,0x657a37]);
}

// Porta, disco, maçaneta e diário: é o que o controlador do cofre movimenta.
export const DOOR_OPEN_ANGLE=-1.95;
export function createEtherOfficeRuins(parent,math,windMaterial){
 const root=new T.Group();root.name='ether_project_office_ruins';root.visible=false;parent.add(root);
 let core=null,site=null,blocked=true,nearDetail=null;
 function sync(next){
  if(core!==next){
   core=next;site=chooseEtherOfficeSite(core,math);
   if(site){
    root.position.set(site.x,site.y,site.z);root.rotation.y=site.rotation;
    nearDetail=root.getObjectByName('ether_ruins_close_detail');
    if(!nearDetail){buildOffice(root,site,windMaterial);nearDetail=root.getObjectByName('ether_ruins_close_detail');}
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
  applySafeState();
 }
 let parts=null,busy=false;
 function safeParts(){
  if(parts)return parts;
  const group=root.getObjectByName('ether_programmer_safe');if(!group)return null;
  return parts={group,
   door:group.getObjectByName('ether_safe_door_pivot'),
   dial:group.getObjectByName('mechanical_combination_dial'),
   handle:group.getObjectByName('safe_handle'),
   diary:group.getObjectByName('safe_diary')};
 }
 function applySafeState(){
  const p=safeParts();if(!p||busy||!core?.etherSafeStatus)return;
  const {opened,diary}=core.etherSafeStatus();
  p.door.rotation.y=opened?DOOR_OPEN_ANGLE:0;
  p.handle.rotation.z=opened?-Math.PI/2:0;
  p.diary.visible=!diary;
  if(!opened)p.dial.rotation.z=0;
 }
 const safe={
  parts:()=>root.visible?safeParts():null,
  // Enquanto o controlador anima, sync() não sobrescreve a pose.
  hold(on){busy=on;setFocusGlow(on);if(!on)applySafeState();}
 };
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
 return {sync,update,clears,safe};
}
