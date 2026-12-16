// Twin-cylinder coal generator. Local +Z is the service face, not a fuel port.
import * as T from 'three';
import {coalFinish,coalParts} from './coal-miner-001.js?v=002';

const {bake,add,box,slab,cyl,pipe,rim}=coalParts;
const iron=0x46454a,edge=0x858582,steel=0xd9d5c5,oil=0x1d1c21,coal=0x2b2828,
      gold=0xf7a722,amber=0xd17c1e,rust=0xad4630,copper=0xe28b48;
const stack={x:-.253,y:1.906,z:-.245,scale:.79};
const shaftY=.672,radius=.098,length=.317,offset=.205;
const lit=new T.MeshBasicMaterial({vertexColors:true});
const cycles=new WeakMap();

function castings(){
 const base=[],cover=[],trim=[],wheel=[],rod=[],piston=[],fire=[],far=[];
 slab(base,iron,0,.088,0,.982,.168,.982,.028);
 box(base,oil,0,.178,0,.903,.044,.901);
 // Roller crowns meet the belts at .26. The three intakes rotate with the rig.
 for(const yaw of [Math.PI/2,Math.PI,-Math.PI/2]){
  const port=[];
  box(port,oil,0,.216,.391,.575,.042,.218);
  for(const s of [-1,1])box(port,gold,s*.326,.253,.393,.064,.104,.214);
  for(const z of [.34,.402,.465])cyl(port,edge,0,.234,z,.026,.561,'x',8);
  for(const g of port)base.push(g.rotateY(yaw));
 }
 for(const x of [-.411,.411])for(const z of [-.408,.408]){
  box(base,edge,x,.259,z,.125,.184,.134);
  cyl(trim,steel,x,.368,z,.038,.045,'y',6);
 }
 box(base,coal,0,.283,.025,.568,.195,.575);
 slab(base,iron,0,.397,0,.891,.117,.912,.024);
 slab(base,gold,0,.293,.408,.944,.188,.151,.024);
 for(const s of [-1,1]){
  box(trim,oil,s*.273,.291,.483,.333,.124,.012);
  for(let i=-1;i<=1;i++)box(trim,gold,s*.273+i*.1,.291,.491,.047,.112,.009,s*.42);
 }
 // Enamel lightning badge above the base.
 box(base,oil,0,.291,.484,.176,.167,.021);
 const bolt=new T.Shape();
 bolt.moveTo(.009,.072);
 for(const [x,y] of [[-.052,-.008],[-.011,-.008],[-.029,-.073],[.051,.018],[.009,.018],[.043,.072]])bolt.lineTo(x,y);
 bolt.closePath();add(trim,new T.ShapeGeometry(bolt).translate(0,.291,.496),0xffc844);

 // Blackened firebox, hot louvers, and copper windings on the alternator.
 slab(base,coal,0,.837,-.211,.857,.815,.437,.048);
 for(const s of [-1,1]){
  box(base,iron,s*.413,.829,-.201,.09,.76,.322);
  for(let j=0;j<5;j++){
   const y=.642+j*.089;
   box(trim,oil,s*.457,y,-.206,.02,.062,.274);
   box(fire,0xff7320,s*.47,y,-.206,.01,.029,.229);
  }
  for(const y of [.51,1.15])box(base,amber,s*.421,y,-.202,.106,.083,.361);
  cyl(base,iron,s*.257,shaftY,.119,.169,.374,'x',12);
  for(let j=0;j<5;j++)cyl(trim,copper,s*(.279+j*.032),shaftY,.119,.177,.021,'x',12);
  cyl(base,oil,s*.446,shaftY,.119,.159,.064,'x',12);
  cyl(trim,edge,s*.475,shaftY,.119,.108,.032,'x',10);
  cyl(trim,amber,s*.488,shaftY,.119,.054,.023,'x',6);
 }
 slab(base,iron,0,.827,-.432,.623,.542,.085,.021);
 box(trim,oil,0,.829,-.479,.526,.424,.013);
 for(let j=0;j<4;j++){
  const y=.693+j*.088;
  box(fire,0xff8725,0,y,-.486,.414,.038,.009);
  box(trim,edge,0,y+.034,-.485,.468,.019,.019);
 }
 for(const x of [-.262,.262])for(const y of [.593,1.06])cyl(trim,steel,x,y,-.475,.027,.039,'z',6);
 // Twin cylinder heads and a common live-steam manifold.
 slab(cover,iron,0,1.214,-.142,.917,.133,.661,.026);
 slab(cover,gold,0,1.291,-.19,.946,.113,.559,.027);
 for(const s of [-1,1]){
  const x=s*offset;
  cyl(cover,iron,x,1.373,.217,.18,.327,'y',12);
  cyl(cover,oil,x,1.21,.217,.145,.071);
  cyl(cover,gold,x,1.386,.217,.19,.206,'y',12);
  for(const y of [1.262,1.506])cyl(cover,edge,x,y,.217,.196,.046,'y',12);
  cyl(cover,oil,x,1.548,.217,.164,.046,'y',12);
  cyl(cover,copper,x,1.597,.217,.066,.077,'y',8);
  for(let j=0;j<6;j++){
   const q=j*Math.PI/3;
   cyl(trim,steel,x+.125*Math.cos(q),1.577,.217+.125*Math.sin(q),.021,.037,'y',6);
  }
  for(let i=-1;i<=1;i++)box(cover,oil,x+i*.065,1.386,.217+Math.sqrt(.185**2-(i*.065)**2),.031,.129,.02);
  pipe(trim,copper,.023,[[s*.361,.665,-.403],[s*.446,.751,-.444],[s*.446,1.138,-.43],[s*.311,1.163,-.418]]);
  cyl(cover,steel,s*.418,.961,.066,.043,.434,'y',8);
  cyl(cover,oil,s*.418,1.108,.066,.067,.119,'y',8);
 }
 pipe(cover,copper,.042,[[-offset,1.609,.217],[-.19,1.689,.217],[-.12,1.704,.217],[.12,1.704,.217],[.19,1.689,.217],[offset,1.609,.217]]);
 cyl(cover,iron,0,1.703,.217,.057,.097,'x',8);
 box(cover,oil,0,1.494,.359,.133,.098,.091);
 box(fire,0x82ffaf,0,1.494,.409,.084,.052,.019);
 // Elevated coal bunker, ceramic insulators and scorched stack.
 slab(cover,iron,.19,1.4,-.279,.436,.141,.289,.025);
 box(cover,rust,.19,1.476,-.413,.45,.049,.034);
 for(let j=0;j<10;j++){
  const chip=new T.IcosahedronGeometry(.057+.011*Math.cos(j),0);
  add(trim,chip.rotateY(j).translate(.031+(j%5)*.079,1.477+.02*Math.sin(j*3),-.323+.105*Math.floor(j/5)),j%2?oil:0x3c393a);
 }
 for(const x of [.079,.331]){
  cyl(cover,iron,x,1.412,-.051,.061,.153);
  for(let i=0;i<3;i++)cyl(trim,steel,x,1.404+i*.052,-.051,.074,.029);
  cyl(cover,copper,x,1.531,-.051,.034,.068,'y',8);
 }
 const {x,y,z}=stack;
 cyl(cover,iron,x,1.461,z,.193,.245,'y',12,.13);
 cyl(cover,coal,x,1.693,z,.127,.301,'y',12,.138);
 for(const [h,r,c] of [[1.398,.19,rust],[1.552,.16,copper],[1.612,.145,edge],[1.79,.155,iron],[1.86,.174,oil]]){
  cyl(cover,c,x,h,z,r,.046,'y',12);
 }
 cyl(cover,0x0d0b0a,x,y-.02,z,.142,.024,'y',12);
 rim(cover,coal,x,y-.008,z,.151,.019);

 // One eccentric pin per wheel. The lower rod eye rotates around this pin.
 cyl(wheel,oil,0,0,-.069,.166,.074,'z',12);
 rim(wheel,rust,0,0,0,.17,.026,true);
 rim(wheel,edge,0,0,.022,.174,.011,true);
 for(let i=0;i<3;i++)box(wheel,amber,0,0,0,.32,.039,.037,i*Math.PI/3);
 cyl(wheel,edge,0,0,.013,.06,.058,'z');
 cyl(wheel,copper,0,radius,.044,.035,.073,'z',8);
 box(rod,edge,0,length/2,0,.045,length,.036);
 box(rod,steel,0,length/2,.019,.021,length-.078,.011);
 for(const h of [0,length]){
  cyl(rod,iron,0,h,0,.049,.053,'z');
  cyl(rod,copper,0,h,.031,.029,.029,'z',8);
  cyl(rod,steel,0,h,.046,.016,.014,'z',6);
 }
 cyl(piston,steel,0,.178,-.061,.064,.362);
 cyl(piston,oil,0,.024,-.061,.091,.079);
 cyl(piston,amber,0,.052,-.061,.096,.034);
 cyl(piston,edge,0,0,.047,.032,.224,'z',8);
 // One low-detail mesh replaces the moving assembly from a distance.
 slab(far,gold,0,1.299,-.04,.925,.351,.797);
 cyl(far,coal,x,1.611,z,.152,.584,'y',8);
 for(const s of [-1,1]){
  cyl(far,iron,s*offset,1.119,.229,.119,.751,'y',8);
  cyl(far,rust,s*offset,shaftY,.295,.191,.122,'z',10);
  cyl(far,edge,s*offset,shaftY,.362,.103,.045,'z',8);
 }
 return {base:bake(base),trim:bake(trim),cover:bake(cover),fire:bake(fire),far:bake(far),
         wheel:bake(wheel),rod:bake(rod),piston:bake(piston)};
}
const geo=castings();
function pose(parts,phase){
 for(let i=0;i<2;i++){
  const {wheel,rod,piston}=parts[i],q=phase+i*Math.PI;
  const dx=-radius*Math.sin(q),y=shaftY+radius*Math.cos(q);
  wheel.rotation.z=q;
  rod.position.set(wheel.position.x+dx,y,.418);
  rod.rotation.z=Math.asin(dx/length);
  piston.position.set(wheel.position.x,y+Math.sqrt(length*length-dx*dx),.278);
 }
}

export function makeCoalGenerator(machine,preview=false){
 const root=new T.Group(),engine=new T.Group(),parts=[];
 root.rotation.y=[Math.PI/2,0,-Math.PI/2,Math.PI][machine.dir]||0;
 root.add(engine);
 function mesh(parent,key,mat=coalFinish){
  const o=new T.Mesh(geo[key],mat);parent.add(o);return o;
 }
 mesh(root,'base');
 const detail=mesh(root,'trim'),cover=mesh(engine,'cover'),fire=mesh(engine,'fire',lit);
 const drive=new T.Group();engine.add(drive);
 for(const s of [-1,1]){
  const wheel=mesh(drive,'wheel');wheel.position.set(s*offset,shaftY,.355);
  parts.push({wheel,rod:mesh(drive,'rod'),piston:mesh(drive,'piston')});
 }
 pose(parts,.45);fire.visible=preview;
 return {type:'industrial',base:'generator',root,engine,drive,parts,cover,fire,detail,machine,
         exhaust:stack,seed:0,fxAge:0};
}
export function updateCoalGenerator(a,dt,playing,camera,frustum,fx){
 const d2=camera.position.distanceToSquared(a.root.position),near=d2<30*30;
 const running=a.machine.status==='Gerando energia';
 if(a.detail.visible!==near){
  a.detail.visible=a.drive.visible=near;
  a.cover.geometry=near?geo.cover:geo.far;
  a.engine.position.set(0,0,0);
 }
 a.fire.visible=running&&near;
 if(!playing)return;
 let cycle=cycles.get(a.machine);
 if(!cycle){cycle={time:0,age:0};cycles.set(a.machine,cycle);}
 if(!running){
  cycle.age=a.fxAge=0;
  a.engine.position.set(0,0,0);
  return;
 }
 cycle.time+=dt;cycle.age+=dt;
 a.fxAge=cycle.age;
 a.seed=(a.root.position.x*29+a.root.position.z*13)%101;
 if(near){
  const phase=cycle.time*9.8+a.seed;
  pose(a.parts,phase);
  a.engine.position.set(.005*Math.sin(phase*4),.006*Math.cos(phase*2),0);
 }
 fx.generator(a,d2,frustum);
}
