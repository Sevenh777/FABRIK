import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {UTV} from './utv-001.js?v=002';
export function createUTV(scene){
 const root=new T.Group();root.name='UTV · quatro lugares';scene.add(root);
 const body=new T.Group();root.add(body);
 const mat=(color,metalness=.1,roughness=.8)=>new T.MeshStandardMaterial({color,metalness,roughness,flatShading:true});
 const blue=mat(0x577c99,.38,.61),light=mat(0x7897ad,.30,.6),dark=mat(0x22282c,.32),black=mat(0x111619),rubber=mat(0x242a2d),orange=mat(0xed9b25,.35),steel=mat(0x7f8e95,.7,.42),seat=mat(0x32373b),white=mat(0xe2edf2,.2),red=mat(0x9e2926);
 const unit=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,8);
 function box(g,m,x,y,z,w,h,l){const q=new T.Mesh(unit,m);q.position.set(x,y,z);q.scale.set(w,h,l);g.add(q);return q;}
 const vec=p=>new T.Vector3(...p),up=new T.Vector3(0,1,0);
 function link(g,m,a,b,r){const q=new T.Mesh(cyl,m);g.add(q);beam(q,vec(a),vec(b),r);return q;}
 const delta=new T.Vector3();
 function beam(q,a,b,r){delta.subVectors(b,a);q.position.copy(a).addScaledVector(delta,.5);const len=delta.length();q.quaternion.setFromUnitVectors(up,delta.normalize());q.scale.set(r,len,r);}
 // Faceted closed surface defined by cross sections (rather than stacked boxes).
 function shell(g,m,sections){
  const pts=[],idx=[];for(const [z,w,lo,hi,top] of sections)pts.push(-w,lo,z,w,lo,z,w,hi,z,top,hi+.05,z,-top,hi+.05,z,-w,hi,z);
  for(let j=0;j<sections.length-1;j++)for(let i=0;i<6;i++){const a=j*6+i,b=j*6+(i+1)%6;idx.push(a,b,b+6,a,b+6,a+6);}
  for(let i=1;i<5;i++){idx.push(0,i+1,i);const k=(sections.length-1)*6;idx.push(k,k+i,k+i+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();const q=new T.Mesh(geo,m);g.add(q);return q;
 }
 shell(body,dark,[[-1.55,.38,.35,.66,.30],[-1.15,.49,.36,.71,.42],[1.00,.45,.36,.72,.37],[1.57,.40,.42,.78,.31]]);
 shell(body,blue,[[.68,.48,.73,.94,.33],[1.17,.46,.80,1.01,.37],[1.53,.42,.70,.89,.22],[1.66,.29,.65,.78,.20]]);
 shell(body,blue,[[-1.56,.40,.72,.90,.33],[-1.22,.59,.66,1.03,.47],[-.82,.50,.69,.92,.37]]);
 box(body,black,0,.93,1.39,.44,.085,.23);
 // Front split intake, angular bumper and inset radiator.
 for(const side of [-1,1]){
  link(body,dark,[side*.10,.54,1.69],[side*.40,.63,1.62],.038);
  link(body,dark,[side*.40,.63,1.62],[side*.53,.87,1.45],.042);
  link(body,orange,[side*.20,.38,1.49],[side*.46,.38,1.36],.031);
 }
 for(let j=0;j<4;j++)box(body,steel,0,.58+j*.045,1.696,.30,.012,.018);
 box(body,light,0,.94,1.09,.34,.048,.22);
 box(body,black,0,.68,1.65,.55,.30,.075);
 for(const x of [-.21,.21]){link(body,dark,[0,.55,1.70],[x,.78,1.70],.035);link(body,dark,[x,.78,1.70],[x*.84,.87,1.64],.035);}
 for(const s of [-1,1]){
  // Angular wheel arches, rocker sill and partially open side doors.
  for(const z of [-1.12,1.12]){const f=[[-.38,.09],[-.28,.31],[-.07,.41],[.19,.39],[.36,.24],[.40,.07]];
   link(body,dark,[s*.44,.78,z],[s*.72,1.08,z],.045);
   for(let k=0;k<f.length-1;k++){
    link(body,dark,[s*.72,.69+f[k][1],z+f[k][0]],[s*.72,.69+f[k+1][1],z+f[k+1][0]],.078);
    const dz=f[k+1][0]-f[k][0],dy=f[k+1][1]-f[k][1];
    const flare=box(body,k===2?blue:dark,s*.745,.69+(f[k][1]+f[k+1][1])*.5,z+(f[k][0]+f[k+1][0])*.5,.18,.055,Math.hypot(dz,dy)+.015);flare.rotation.x=-Math.atan2(dy,dz);
   }}
  link(body,dark,[s*.55,.38,-1.27],[s*.55,.38,1.21],.073);
  // Separate side panels with sloped edges; no opaque slab across cockpit.
  const panel=new T.BufferGeometry();panel.setAttribute('position',new T.Float32BufferAttribute([s*.55,.54,-.86,s*.57,.93,-.72,s*.57,.87,.48,s*.54,.62,.70,s*.55,.54,-.86,s*.57,.87,.48,s*.53,.48,.32],3));panel.setIndex([0,1,2,0,2,6,2,3,6]);panel.computeVertexNormals();
  const pm=blue.clone();pm.side=T.DoubleSide;body.add(new T.Mesh(panel,pm));
  box(body,orange,s*.57,.86,.53,.035,.09,.25);
  // Small geometric model badge on both side panels, no texture reads.
  const glyphs={U:[[0,1,0,0],[0,0,1,0],[1,0,1,1]],T:[[0,1,1,1],[.5,1,.5,0]],V:[[0,1,.5,0],[.5,0,1,1]]};
  for(const [j,k] of [...'UTV'].entries())for(const [a,b,c,d] of glyphs[k]){
   const z0=-.49+s*(j*.12-.12),w=.082,h=.13;
   link(body,light,[s*.58,.76+b*h,z0+s*a*w],[s*.58,.76+d*h,z0+s*c*w],.012);
  }
  const head=box(body,white,s*.43,.87,1.51,.17,.065,.045);head.rotation.y=s*.32;
  link(body,white,[s*.23,.96,1.57],[s*.50,.98,1.37],.021);
  link(body,white,[s*.50,.98,1.37],[s*.56,.83,1.45],.022);
  box(body,red,s*.43,.86,-1.53,.19,.07,.05);
  // Cage uprights and triangulated roof; open cabin.
  const a=[s*.48,.86,.82],b=[s*.43,1.73,.35],c=[s*.43,1.72,-.94],d=[s*.51,.83,-1.42];
  link(body,dark,a,b,.055);link(body,dark,b,c,.055);link(body,dark,c,d,.055);
  link(body,dark,[s*.53,.79,-.35],[s*.43,1.73,-.35],.045);
  link(body,dark,[s*.49,.87,-1.35],[s*.43,1.72,-.35],.035);
 }
 for(const z of [.35,-.35,-.94])link(body,dark,[-.43,1.73,z],[.43,1.73,z],.052);
 link(body,dark,[-.43,1.73,.35],[.43,1.72,-.94],.033);
 box(body,dark,0,1.75,-.31,.55,.045,1.15);
 // Four bucket seats, bolsters and headrests.
 for(const z of [-.72,.17])for(const x of [-.255,.255]){
  box(body,seat,x,.66,z,.35,.11,.36);
  const back=box(body,seat,x,.91,z-.16,.31,.45,.11);back.rotation.x=-.17;
  box(body,dark,x,1.16,z-.20,.22,.13,.105);
  for(const s of [-1,1]){box(body,black,x+s*.15,.73,z,.055,.13,.32);box(body,black,x+s*.14,.93,z-.12,.052,.30,.075);}
 }
 box(body,dark,0,.95,.60,.88,.17,.25);
 box(body,orange,0,.94,1.05,.15,.045,.31);
 link(body,orange,[-.32,.41,1.41],[.32,.41,1.41],.035);
 const steering=new T.Group();steering.position.set(-.255,1.04,.49);steering.rotation.x=-.58;body.add(steering);
 const rim=new T.Mesh(new T.TorusGeometry(.115,.017,6,12),black);steering.add(rim);box(steering,metal(),0,0,0,.19,.028,.024);box(steering,dark,0,0,0,.055,.055,.04);
 function metal(){return steel;}
 const wheels=[],tireGeo=new T.CylinderGeometry(UTV.tire,UTV.tire,.23,16,1),rimGeo=new T.CylinderGeometry(.20,.20,.242,12);
 tireGeo.rotateZ(Math.PI/2);rimGeo.rotateZ(Math.PI/2);
 const springPts=[];for(let i=0;i<=80;i++){const t=i/80,a=t*Math.PI*14;springPts.push(new T.Vector3(Math.cos(a)*.072,t,Math.sin(a)*.072));}
 const springGeo=new T.TubeGeometry(new T.CatmullRomCurve3(springPts),80,.013,5,false);
 const lugGeo=new T.BoxGeometry(.118,.055,.095),dummy=new T.Object3D();
 for(const [i,[x,z]] of UTV.wheels.entries()){
  const pivot=new T.Group(),spin=new T.Group();root.add(pivot);pivot.add(spin);
  spin.add(new T.Mesh(tireGeo,rubber),new T.Mesh(rimGeo,dark));
  const lugs=new T.InstancedMesh(lugGeo,rubber,40);for(let j=0;j<40;j++){const side=j%2?1:-1,a=(Math.floor(j/2)+side*.21)*Math.PI/10;dummy.position.set(side*.060,Math.cos(a)*.318,Math.sin(a)*.318);dummy.rotation.set(a,side*.37,0,"XYZ");dummy.updateMatrix();lugs.setMatrixAt(j,dummy.matrix);}spin.add(lugs);
  const s=Math.sign(x);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;link(spin,steel,[s*.126,0,0],[s*.126,Math.cos(a)*.176,Math.sin(a)*.176],.013);}
  const hub=new T.Mesh(new T.CylinderGeometry(.067,.067,.27,10),steel);hub.rotation.z=Math.PI/2;spin.add(hub);
  const shock=new T.Mesh(springGeo,orange),rod=new T.Mesh(cyl,steel),housing=new T.Mesh(cyl,dark);
  const arms=Array.from({length:4},()=>new T.Mesh(cyl,orange));root.add(shock,rod,housing,...arms);
  wheels.push({x,z,s,pivot,spin,shock,rod,housing,arms});
 }
 // Bake static body parts by material, leaving steering and suspension separate.
 const batches=new Map();
 for(const child of [...body.children]){
  if(!child.isMesh)continue;
  child.updateMatrix();const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
  g.applyMatrix4(child.matrix);if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  if(!g.attributes.normal)g.computeVertexNormals();
  if(!batches.has(child.material))batches.set(child.material,[]);batches.get(child.material).push(g);body.remove(child);
 }
 for(const [m,parts] of batches){const g=mergeGeometries(parts);for(const p of parts)p.dispose();const q=new T.Mesh(g,m);q.castShadow=true;q.receiveShadow=true;body.add(q);}
 const a=new T.Vector3(),b=new T.Vector3(),mid=new T.Vector3();
 function render(p){
  const phys=p.rigid;root.position.set(p.x,phys?.y??(p.ground??0)+UTV.rideHeight,p.z);
  if(phys)root.quaternion.copy(phys.q);else root.rotation.set(p.pitch??0,p.yaw,p.roll??0,'YXZ');
  body.position.y=-UTV.cg;
  for(let i=0;i<4;i++){
   const w=wheels[i],d=phys?.wheels[i],y=phys?UTV.mount-d.length:UTV.tire-UTV.rideHeight;
   w.pivot.position.set(w.x,y,w.z);w.pivot.rotation.y=i<2?p.steer??0:0;w.spin.rotation.x=p.wheelRoll?.[i]??0;
   const {s,x,z}=w;
   a.set(s*.43,.31,z);b.set(x-s*.09,y+.055,z);mid.copy(a).lerp(b,.48);
   beam(w.housing,a,mid,.033);beam(w.rod,mid,b,.021);
   w.shock.position.copy(a);delta.subVectors(b,a);const len=delta.length();w.shock.quaternion.setFromUnitVectors(up,delta.normalize());w.shock.scale.set(1,len,1);
   for(let j=0;j<4;j++){const upper=j>=2,side=j%2?1:-1;a.set(s*.26,upper?.07:-.13,z+side*.22);b.set(x-s*.07,y+(upper?.12:-.10),z);beam(w.arms[j],a,b,.029);}
  }
  steering.rotation.z=-(p.steer??0)*2.1;
 }
 return {root,body,wheels,render,setInterior(){},setOccupied(){},eye(out){return body.localToWorld(out.set(-.255,1.34,.20));}};
}
