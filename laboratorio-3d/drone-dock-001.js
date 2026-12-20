// FABRIK 3D game asset. Units are map cells; the landing contact plane is y=0.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {DOCK} from './drone-dock-state-001.js?v=001';

const grey=0x4a565e,graphite=0x273139,black=0x182026,mid=0x68757e,zinc=0x97a5ab,
 light=0xc7cdd0,yellow=0xe8ac36,ochre=0x916320,rubber=0x332c2a,copper=0xb78a50,glass=0x36626c;
const pi=Math.PI,up=new T.Vector3(0,1,0);
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.67,metalness:.23});
const ghost=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.52,depthWrite:false});
const lampOn=new T.MeshBasicMaterial({color:0x69e8a3}),lampOff=new T.MeshBasicMaterial({color:0x586369});
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,10),cyl6=new T.CylinderGeometry(1,1,1,6);
function batch(){
 const list=[];
 function put(source,color,position,rotation,scale){
  const g=source.index?source.toNonIndexed():source.clone();
  g.applyMatrix4(new T.Matrix4().compose(position,rotation,scale));
  const v=new T.Color(color),count=g.attributes.position.count,data=new Float32Array(count*3);
  for(let i=0;i<count;i++)v.toArray(data,i*3);
  g.setAttribute('color',new T.BufferAttribute(data,3));list.push(g);
 }
 function box(w,h,d,x,y,z,c,rx=0,ry=0,rz=0){
  put(cube,c,new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(w,h,d));
 }
 function tube(a,b,r,c,hex=false,square=false){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),axis=to.clone().sub(from);
  const len=axis.length();if(!len)return;
  put(square?cube:hex?cyl6:cyl,c,from.lerp(to,.5),new T.Quaternion().setFromUnitVectors(up,axis.normalize()),new T.Vector3(square?r*2:r,len,square?r*2:r));
 }
 function wire(points,r,c){for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,c,true);}
 function drum(r,h,x,y,z,c){tube([x,y-h/2,z],[x,y+h/2,z],r,c);}
 // Bevel plan corners without generating coplanar overlays.
 function slab(w,d,h,x,y,z,cut,c){
  const q=w/2,b=d/2;const pts=[[-q+cut,-b],[q-cut,-b],[q,-b+cut],[q,b-cut],[q-cut,b],[-q+cut,b],[-q,b-cut],[-q,-b+cut]];
  const shape=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,v)));
  const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,steps:1});
  put(g,c,new T.Vector3(x,y+h/2,z),new T.Quaternion().setFromEuler(new T.Euler(pi/2,0,0)),new T.Vector3(1,1,1));g.dispose();
 }
 function bake(){const g=mergeGeometries(list,false);for(const b of list)b.dispose();g.computeBoundingBox();g.computeBoundingSphere();return g;}
 return {box,wire,tube,drum,slab,bake};
}
let shapes;
function assets(){
 if(shapes)return shapes;
 const pad=batch(),air=batch(),prop=batch(),lens=batch(),led=batch();
 pad.slab(1.91,1.87,.06,0,.03,0,.12,graphite);
 pad.slab(1.83,1.79,.089,0,.1025,0,.115,yellow);
 pad.slab(1.66,1.62,.032,0,.148,0,.09,grey);
 const contacts=[];
 for(const x of [-.215,.215])for(const z of [-.242,.242]){
  pad.box(.188,.012,.19,x,.169,z,black);
  pad.box(.155,.009,.151,x,.1755,z,copper); // Touch plane exactly at .180.
  contacts.push([x,z]);
  for(const dz of [-.050,0,.050])pad.box(.025,.009,.016,x+.055,.1759,z+dz,light);
 }
 for(const sign of [-1,1]){
  for(let i=-4;i<=4;i++){
   if(i===0)continue;
   pad.box(.042,.003,.072,i*.122,.149,sign*.845,graphite,0,.43);
   pad.box(.072,.003,.042,sign*.870,.149,i*.122,graphite,0,-.43);
  }
  for(const z of [-.673,.673]){
   pad.box(.14,.078,.171,sign*.846,.040,z,graphite);
   pad.box(.055,.082,.12,sign*.853,.094,z,mid,0,0,-sign*.24);
   pad.drum(.029,.017,sign*.860,.087,z,zinc);
  }
 }
 for(const z of [-.505,.505])for(let x=-3;x<=3;x++)pad.box(.029,.006,.070,x*.163,.168,z+(x%2)*.057,mid,0,.48);
 pad.box(.231,.145,.285,.847,.116,.348,graphite);
 pad.box(.212,.031,.263,.847,.199,.337,mid,.27);
 pad.box(.119,.010,.118,.847,.219,.315,black,.27);
 pad.box(.099,.006,.099,.847,.226,.313,glass,.27);
 for(const x of [.788,.831,.876,.915])pad.box(.023,.008,.025,x,.200,.430,zinc,.27);
 led.box(.035,.015,.026,.923,.228,.252,zinc,.27);
 for(const z of [.262,.309])pad.wire([[.73,.086,z],[.833,.061,z],[.948,.05,z],[.956,.105,z+.03]],.015,black);

 air.slab(.52,.61,.205,0,.319,0,.05,graphite);
 air.slab(.49,.575,.058,0,.444,-.01,.052,grey);
 air.box(.36,.14,.235,0,.407,.212,grey,-.34);
 air.box(.294,.017,.184,0,.490,.237,mid,-.34);
 for(const x of [-.139,.139])for(const z of [.160,.302])air.drum(.015,.009,x,.492-(z-.237)*.35,z,zinc);
 air.slab(.31,.383,.105,0,.528,-.070,.033,black);
 for(const x of [-.113,.113])air.box(.034,.108,.370,x,.534,-.069,yellow);
 air.wire([[0,.578,-.215],[0,.636,-.177],[0,.636,-.060],[0,.578,-.026]],.021,yellow);
 air.box(.128,.036,.021,0,.526,.130,mid);
 for(let i=-1;i<=1;i++)air.box(.021,.014,.005,i*.027,.528,.143,i===1?0xaa8736:0x6fba6f);
 const positions=[];
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*.536,z=sz*.536,ix=sx*.169,iz=sz*.174,ax=sx*.453,az=sz*.453;
  const yaw=sx*sz*pi/4;
  air.box(.115,.105,.433,(ix+ax)/2,.357,(iz+az)/2,graphite,0,yaw);
  air.box(.083,.026,.40,(ix+ax)/2,.418,(iz+az)/2,mid,0,yaw);
  air.wire([[ix,.312,iz],[sx*.33,.299,sz*.295],[sx*.416,.354,sz*.417],[x,.356,z]],.012,rubber);
  for(const q of [.34,.69]){
   const u=ix+(ax-ix)*q,v=iz+(az-iz)*q;
   air.box(.130,.128,.032,u,.365,v,grey,0,yaw);air.drum(.016,.014,u,.436,v,zinc);
  }
  air.drum(.102,.078,x,.404,z,yellow);
  air.drum(.087,.069,x,.472,z,grey);
  air.drum(.062,.021,x,.516,z,zinc);
  positions.push([x,.547,z]);
  const angle=Math.atan2(z,x),radius=.297;
  const v=(n,y)=>[x+Math.cos(angle+n)*radius,y,z+Math.sin(angle+n)*radius];
  for(let j=0;j<8;j++){
   const a=-1.24+j*.31,b=a+.31;
   air.tube(v(a,.431),v(b,.431),.014,grey,true,true);
   air.tube(v(a,.570),v(b,.570),.013,mid,true,true);
   if(j%2===0)air.tube(v(a,.431),v(a,.570),.014,grey,true,true);
  }
  air.tube(v(1.24,.431),v(1.24,.570),.014,grey,true,true);
  for(const a of [-1.24,0,1.24])air.tube([x,.416,z],v(a,.431),.015,grey,true);
  air.tube([sx*.158,.26,sz*.159],[sx*.215,.039,sz*.242],.028,grey);
  air.box(.127,.027,.118,sx*.215,.0135,sz*.242,rubber);
 }
 for(const x of [-.215,.215])air.box(.074,.026,.624,x,.037,0,grey);
 for(const x of [-.154,.154])air.wire([[x,.431,.265],[x,.421,.391],[x,.372,.442],[x,.230,.442],[x,.194,.385],[x,.207,.267]],.018,zinc);
 air.tube([-.154,.420,.391],[.154,.420,.391],.016,zinc);
 air.tube([-.154,.200,.391],[.154,.200,.391],.016,zinc);
 lens.slab(.219,.151,.133,0,0,0,.022,graphite);
 for(const x of [-.116,.116])lens.tube([x-.018,0,0],[x+.018,0,0],.049,grey);
 lens.tube([0,0,.046],[0,0,.107],.067,black);
 lens.tube([0,0,.106],[0,0,.114],.053,zinc);
 lens.tube([0,0,.114],[0,0,.122],.043,glass);
 lens.box(.014,.015,.006,-.079,.030,.077,0x77ce7c);
 lens.box(.014,.015,.006,-.079,-.013,.077,0xc96343);
 prop.drum(.04,.035,0,0,0,grey);prop.drum(.025,.013,0,.022,0,zinc);
 for(let i=0;i<3;i++){
  const a=i*2*pi/3,c=Math.cos(a),s=Math.sin(a);
  prop.box(.210,.018,.055,.132*c,0,.132*s,graphite,0,-a,.040);
  prop.box(.037,.018,.054,.252*c,.005,.252*s,yellow,0,-a,.040);
 }
 return shapes={pad:pad.bake(),air:air.bake(),blade:prop.bake(),camera:lens.bake(),lamp:led.bake(),positions,contacts};
}
function mesh(geo,mat=material){return new T.Mesh(geo,mat);}
export function makeDR01Visual(){
 const a=assets(),root=new T.Group(),rotors=a.positions.map(([x,y,z],i)=>{
  const pivot=new T.Group();pivot.name='rotor-'+(i+1);pivot.position.set(x,y,z);pivot.rotation.y=.43+i*.50;
  const blade=mesh(a.blade);blade.userData.skipShadow=true;pivot.add(blade);root.add(pivot);return pivot;
 });
 const cameraPivot=new T.Group();cameraPivot.name='camera-gimbal';cameraPivot.position.set(0,.306,.360);
 const cameraMount=new T.Object3D();cameraMount.name='camera-anchor';cameraMount.position.set(0,0,.140);cameraMount.rotation.y=pi;
 cameraPivot.add(mesh(a.camera),cameraMount);root.add(mesh(a.air),cameraPivot);
 return {root,rotors,cameraPivot,cameraMount};
}
export function makeDroneDock(dir,preview=false){
 const a=assets(),root=new T.Group();root.rotation.y=(1-dir)*pi/2;
 root.add(mesh(a.pad,preview?ghost:material));
 const led=preview?null:mesh(a.lamp,lampOff);if(led)root.add(led);
 return {root,led,drone:null};
}
export function syncDroneDock(view,state){
 if(view.led)view.led.material=state.electricOn?lampOn:lampOff;
 if(state.drone&&!view.drone){
  view.drone=makeDR01Visual();view.drone.root.position.y=DOCK.deck;view.root.add(view.drone.root);
 }else if(!state.drone&&view.drone){
  view.drone.root.removeFromParent();view.drone=null;
 }
}
