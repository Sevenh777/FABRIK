import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createTrailBike(scene){
 const root=new T.Group();root.name='Serra 250 · Moto de trilha';scene.add(root);
 const bars=new T.Group();bars.position.set(0,.84,.31);bars.name='Guidão e suspensão';root.add(bars);
 const rear=new T.Group(),front=new T.Group();rear.position.set(0,.285,-.55);front.position.set(0,-.535,.29);
 rear.name='Roda traseira';front.name='Roda dianteira';root.add(rear);bars.add(front);
 const stand=new T.Group();root.add(stand);
 const rider=new T.Group();root.add(rider);rider.name='Piloto da moto';rider.visible=false;
 const palette=[0xa54225,0xebe1cc,0x232727,0x555958,0xaeb5ad,0xc76638,0xe0b756,0xd04431,0x344746,0x696052,0x25201b];
 const mats=palette.map((color,i)=>new T.MeshStandardMaterial({color,roughness:i===4?.46:.84,flatShading:true,metalness:i===4?.29:.04}));
 const batches=new Map(),wheelAxis=new T.Vector3(0,1,0);
 const box=(p,k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(p,k,new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z));
 const cyl=(p,k,x,y,z,r1,r2,h,n=10,rz=0)=>add(p,k,new T.CylinderGeometry(r1,r2,h,n).rotateZ(rz).translate(x,y,z));
 function add(p,k,g){
  const b=batches.get(p)??new Map();batches.set(p,b);
  const l=b.get(k)??[];b.set(k,l);
  if(g.index){const p=g.toNonIndexed();g.dispose();g=p;}l.push(g);
 }
 function bar(p,k,a,b,r){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);
  const g=new T.CylinderGeometry(r,r,d.length(),6);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(wheelAxis,d.normalize()));
  const m=A.lerp(B,.5);g.translate(m.x,m.y,m.z);add(p,k,g);
 }
 for(const [p,r,w] of [[rear,.286,.123],[front,.306,.108]]){
  add(p,2,new T.TorusGeometry(r-.047,.045,6,18).rotateY(Math.PI/2));
  add(p,4,new T.TorusGeometry(r-.086,.013,5,16).rotateY(Math.PI/2));
  cyl(p,4,0,0,0,.054,.054,w*.84,10,Math.PI/2);
  for(let i=0;i<14;i++){
   const a=Math.PI*2*i/14;
   const block=new T.BoxGeometry(w*.89,.025,.077).translate(0,r-.014,0).rotateX(a);
   add(p,2,block);
   const b=[0,Math.cos(a)*(r-.084),Math.sin(a)*(r-.084)];
   bar(p,4,[i%2?.035:-.035,0,0],b,.006);
  }
  for(const side of [-1,1])cyl(p,3,side*w*.50,0,0,.081,.081,.016,10,Math.PI/2);
 }
 bar(stand,3,[-.10,.34,-.16],[-.25,.02,-.27],.017);
 box(stand,3,-.25,.016,-.29,.071,.018,.051);
 // Short steel cradle, exposed single-cylinder engine and long swingarm.
 for(const x of [-.10,.10]){
  bar(root,3,[x,.77,.31],[x,.30,.03],.024);
  bar(root,3,[x,.31,.01],[x,.29,-.28],.022);
  bar(root,3,[x,.31,-.21],[x,.76,-.29],.021);
  bar(root,4,[x,.39,-.24],[x,.285,-.55],.022);
  box(root,4,x*1.56,.40,-.09,.107,.024,.090);
 }
 box(root,3,0,.421,-.056,.23,.232,.266,-.12);
 for(let n=0;n<5;n++)box(root,4,0,.46+n*.026,.038,.24,.011,.104,-.24);
 bar(root,4,[.08,.49,.135],[.11,.389,.209],.025);
 bar(root,4,[.11,.389,.209],[.13,.34,-.23],.022);
 bar(root,4,[.13,.34,-.23],[.13,.59,-.43],.023);
 bar(root,3,[.13,.59,-.43],[.13,.64,-.70],.043);
 bar(root,6,[0,.631,-.27],[0,.40,-.424],.027);
 // Narrow red tank, cream number plates, high fenders and kicked tail.
 box(root,0,0,.738,.113,.27,.162,.429,.19);
 box(root,5,0,.816,.102,.208,.049,.302,.15);
 cyl(root,2,0,.852,.15,.033,.033,.014);
 box(root,2,0,.792,-.289,.235,.049,.50,-.047);
 box(root,2,0,.797,-.071,.226,.038,.17,.10);
 box(root,0,0,.762,-.615,.177,.052,.34,-.17);
 box(root,0,0,.742,-.758,.143,.041,.102,-.24);
 box(root,7,0,.716,-.802,.096,.038,.022);
 for(const side of [-1,1]){
  box(root,0,side*.116,.648,-.24,.036,.153,.325,.13);
  box(root,1,side*.138,.643,-.26,.014,.11,.221,.13);
  box(root,3,side*.149,.647,-.27,.010,.061,.040,.13);
 }
 for(const x of [-.105,.105]){
  bar(bars,4,[x,.012,0],[x,-.51,.29],.023);
  bar(bars,3,[x,-.257,.155],[x,-.535,.30],.031);
  bar(bars,3,[0,.085,.012],[x*2.56,.183,-.019],.015);
  box(bars,2,x*2.54,.182,-.017,.120,.034,.052,0,x*.7);
  box(bars,4,x*2.43,.164,.033,.084,.014,.021);
 }
 box(bars,3,0,-.075,.064,.211,.063,.099);
 box(bars,1,0,.008,.142,.176,.157,.048,.23);
 box(bars,6,0,-.009,.171,.112,.070,.019,.23);
 box(bars,0,0,-.169,.324,.168,.039,.423,-.12);
 box(bars,0,0,-.203,.498,.121,.033,.145,-.24);
 // Stylised rider: hide torso/head in first person, keep hands on the bar.
 box(rider,8,0,1.009,-.22,.26,.31,.159,-.23);
 box(rider,2,0,1.24,-.144,.185,.186,.18,-.09);
 box(rider,6,0,1.237,-.036,.161,.050,.049);
 for(const x of [-.105,.105]){
  bar(rider,9,[x,.856,-.32],[x*1.46,.663,-.073],.063);
  bar(rider,9,[x*1.46,.663,-.073],[x*1.49,.44,-.087],.057);
  box(rider,2,x*1.49,.428,-.051,.112,.121,.174);
 }
 const arms=new T.Group();arms.name='Luvas e braços';bars.add(arms);
 for(const x of [-.26,.26]){
  bar(arms,8,[x*.45,.282,-.35],[x*.73,.16,-.151],.046);
  bar(arms,8,[x*.73,.16,-.15],[x,.181,-.034],.042);
  box(arms,10,x,.181,-.026,.074,.060,.074);
 }
 arms.visible=false;
 for(const [p,m] of batches)for(const [k,gs] of m){
  const g=mergeGeometries(gs);gs.forEach(geo=>geo.dispose());if(g)p.add(new T.Mesh(g,mats[k]));
 }
 const eye=new T.Vector3(0,1.22,-.11);
 let occupied=false,inside=false,spin=0;
 return {root,front,rear,bars,eye:out=>root.localToWorld(out.copy(eye)),
  setOccupied(on){occupied=on;stand.visible=!on;rider.visible=on&&!inside;arms.visible=on;},
  setInterior(on){inside=on;rider.visible=occupied&&!inside;},
  render(p,travel,lean=0){
   root.position.set(p.x,.020+(p.ground??0),p.z);
   root.rotation.set(p.pitch??0,p.yaw,(p.roll??0)*.35+(occupied?lean:.055),'YXZ');
   bars.rotation.y=p.steer??0;spin+=travel;
   rear.rotation.x=spin/.286;front.rotation.x=spin/.306;
  }
 };
}
