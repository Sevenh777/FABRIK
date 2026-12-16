// FABRIK • scrambler. One map cell is about 1.8 m. The origin is midway
// between contact patches. Only moving assemblies need separate draw calls.
import * as T from 'three';
const pi=Math.PI,half=pi/2;
const black=0x151b20,graphite=0x2e363c,rubber=0x202327,tread=0x313438,
 alloy=0xbcc6c6,gunmetal=0x525e65,steel=0x889597,olive=0x747d36,shade=0x424c24,
 gold=0xffaa22,red=0xab2018,cream=0xe4e5c5,leather=0x24252a,bronze=0xa27846;
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.3});
const lens=new T.MeshBasicMaterial({color:0xfff6ce}),brake=new T.MeshBasicMaterial({color:0xff341c});
const proto=new Map(),primitives=new Map();
function shape(key,make){if(!primitives.has(key))primitives.set(key,make());return primitives.get(key);}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8);
const vec=a=>new T.Vector3(...a);
function batch(){
 const vertices=[],normals=[],colours=[],indices=[];
 const mat=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0);
 const colour=new T.Color(),v=new T.Vector3();
 function bake(g,p,c,scale=[1,1,1],rot=[0,0,0]){
  const base=vertices.length/3;
  mat.compose(vec(p),rot.isQuaternion?rot:q.setFromEuler(new T.Euler(...rot)),vec(scale));
  nm.getNormalMatrix(mat);colour.setHex(c);
  const {position,normal}=g.attributes;
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(mat);vertices.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,i).applyNormalMatrix(nm);normals.push(v.x,v.y,v.z);
   colours.push(colour.r,colour.g,colour.b);
  }
  for(const i of g.index.array)indices.push(i+base);
 }
 function box(p,size,c,rx=0,ry=0,rz=0){bake(cube,p,c,size,[rx,ry,rz]);}
 function oval(p,size,c,rx=0){bake(ball,p,c,size,[rx,0,0]);}
 function rod(a,b,r,c,n=8){
  const u=vec(b).sub(vec(a)),h=u.length();
  const g=shape('c'+n,()=>new T.CylinderGeometry(1,1,1,n));
  bake(g,vec(a).lerp(vec(b),.5).toArray(),c,[r,h,r],q.setFromUnitVectors(axis,u.normalize()));
 }
 function tubing(points,r,c,steps=14,n=6){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),steps,r,n);
  bake(g,[0,0,0],c);
 }
 function hoop(p,r,t,c,ry=half,rx=0,n=24,s=6){
  bake(shape([r,t,n,s].join('/'),()=>new T.TorusGeometry(r,t,s,n)),p,c,[1,1,1],[rx,ry,0]);
 }
 // Rounded cross sections [z, centre height, half width, half height].
 function loft(sections,c,power=.8,n=16){
  const pos=[],idx=[],curve=t=>Math.sign(t)*Math.abs(t)**power;
  sections.forEach(([z,y,w,h],j)=>{
   for(let i=0;i<n;i++){
    const a=i*2*pi/n;
    pos.push(curve(Math.cos(a))*w,y+curve(Math.sin(a))*h,z);
    if(j){const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;idx.push(k,l,l+n,k,l+n,k+n);}
   }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  bake(g,[0,0,0],c);
 }
 function mesh(name,material=finish){
  const g=new T.BufferGeometry();
  for(const [k,data] of [['position',vertices],['normal',normals],['color',colours]])g.setAttribute(k,new T.Float32BufferAttribute(data,3));
  g.setIndex(indices);g.computeBoundingSphere();
  const m=new T.Mesh(g,material);m.name=name;m.userData.skipShadow=true;return m;
 }
 return {bake,box,oval,rod,tubing,hoop,loft,mesh};
}
function wheel(){
 const {box,rod,hoop,mesh}=batch();
 hoop([0,0,0],.146,.036,rubber,half,0,36,12);
 hoop([0,0,0],.112,.008,steel,half,0,32);
 for(const s of [-1,1]){
  hoop([s*.017,0,0],.111,.005,alloy,half,0,32);
  hoop([s*.029,0,0],.134,.002,graphite,half,0,32,4);
 }
 rod([-.04,0,0],[.04,0,0],.025,gunmetal,12);
 rod([-.055,0,0],[.055,0,0],.011,alloy,8);
 for(let j=0;j<32;j++){
  const a=j*2*pi/32,s=j%2?1:-1,d=a+(j%4<2?.46:-.46);
  const polar=(x,r,t)=>[x,r*Math.cos(t),r*Math.sin(t)];
  rod(polar(s*.019,.018,d),polar(-s*.007,.111,a),.0017,alloy,4);
  box(polar(s*.006,.181,a),[.036,.017,.021],tread,a,s*.21);
  for(const side of [-1,1]){
   const b=a+.075*side;
   box(polar(.027*side,.172,b),[.021,.019,.023],graphite,b,-side*.3,-side*.6);
  }
 }
 // Drilled disc and carrier
 hoop([.038,0,0],.059,.005,alloy,half,0,24,4);
 hoop([.038,0,0],.05,.004,steel);
 for(let j=0;j<6;j++){
  const a=j*pi/3;
  rod([.038,0,0],[.038,.05*Math.cos(a),.05*Math.sin(a)],.004,steel,5);
 }
 return mesh('rim');
}
function fender(b,z,r,from,to,w,c){
 const rows=[];
 for(let i=0;i<=16;i++){
  const t=i/16,a=from+(to-from)*t,k=i===0||i===16?.54:i===1||i===15?.88:1;
  rows.push([z+Math.sin(a)*r,.19+Math.cos(a)*r,w*k,.0095]);
 }
 b.loft(rows,c,.63,10);
}
function coachwork(b,detail){
 const {box,rod,loft,oval,hoop,tubing}=b;
 loft([[-.25,.477,0,0],[-.237,.491,.049,.044],[-.198,.493,.082,.077],[-.144,.492,.094,.085],[-.092,.485,.093,.079],[-.01,.468,.075,.06],[.046,.461,.053,.037],[.058,.46,0,0]],olive);
 loft([[-.014,.477,0,0],[.019,.481,.057,.031],[.081,.479,.076,.038],[.19,.481,.084,.041],[.34,.492,.084,.042],[.406,.491,.078,.037],[.426,.487,0,0]],leather,.56);
 fender(b,.39,.238,-.88,1.07,.053,shade);
 for(const s of [-1,1]){
  const x=s*.059;
  rod([x,.465,.352],[x,.205,.108],.013,gunmetal);
  rod([x,.205,.108],[x,.153,-.119],.014,gunmetal);
  rod([x,.153,-.119],[x*.45,.497,-.244],.014,steel);
  rod([x*.45,.497,-.244],[x,.436,.305],.016,graphite);
  rod([x,.197,.051],[s*.061,.19,.39],.015,gunmetal);
  rod([x,.421,.269],[s*.063,.19,.363],.016,alloy);
  box([s*.06,.365,.134],[.04,.117,.171],shade,.12);
  if(!detail)continue;
  // Tank flashes, knee pad, saddle seam, pegs and subframe.
  for(let j=0;j<3;j++)box([s*(.094-j*.001),.508,-.157+.013*j],[.003,.041,.007],cream,-.31);
  oval([s*.079,.463,-.051],[.008,.03,.043],black,-.28);
  tubing([[s*.06,.466,.027],[s*.084,.47,.19],[s*.084,.476,.367],[s*.066,.478,.412]],.0022,steel);
  tubing([[x,.389,.14],[s*.082,.434,.344],[s*.085,.44,.436],[s*.052,.438,.463]],.007,steel);
  rod([x,.169,.037],[s*.16,.169,.037],.011,alloy);
  for(let j=0;j<7;j++)rod([s*(.111+j*.008),.169,.037],[s*(.117+j*.008),.169,.037],.014,black,6);
  rod([s*.116,.173,.046],[s*.12,.187,-.069],.005,alloy);
  box([s*.133,.189,-.07],[.035,.009,.014],black);
  // Paired coilovers
  const coil=[];
  for(let j=0;j<=54;j++){
   const t=j/54,a=t*15*pi;
   coil.push([s*.066+.022*Math.cos(a),.406-.145*t,.276+.059*t+.021*Math.sin(a)]);
  }
  tubing(coil,.0045,graphite,68,5);
  rod([s*.062,.426,.266],[s*.062,.395,.28],.026,black);
  rod([s*.058,.191,.391],[s*.083,.191,.391],.012,steel);
 }
 box([0,.455,.466],[.092,.035,.034],black);
 box([0,.455,.483],[.071,.024,.011],red);
 box([0,.405,.483],[.077,.049,.006],graphite,.23);
 if(!detail)return;
 rod([0,.566,-.151],[0,.583,-.151],.031,alloy,20);
 rod([0,.582,-.151],[0,.586,-.151],.025,graphite,16);
 box([0,.587,-.151],[.018,.002,.005],alloy);
 for(const s of [-1,1]){
  rod([s*.04,.45,.432],[s*.108,.45,.432],.005,black);
  oval([s*.108,.45,.432],[.014,.013,.016],gold);
 }
 // Air-cooled single cylinder, split crankcase and bronze exhaust header.
 oval([0,.239,-.034],[.104,.091,.111],graphite);
 rod([-.101,.235,-.047],[.1,.235,-.047],.074,gunmetal,20);
 for(const s of [-1,1]){
  rod([s*.097,.235,-.047],[s*.109,.235,-.047],.055,graphite,18);
  hoop([s*.11,.235,-.047],.049,.0028,steel);
  for(let j=0;j<6;j++)rod([s*.098,.235+.063*Math.cos(j*pi/3),-.047+.063*Math.sin(j*pi/3)],[s*.106,.235+.063*Math.cos(j*pi/3),-.047+.063*Math.sin(j*pi/3)],.004,alloy,6);
 }
 box([0,.341,-.093],[.117,.137,.105],black,-.22);
 for(let j=0;j<8;j++)box([0,.297+.014*j,-.083-.003*j],[.15,.0067,.136],j%2?steel:gunmetal,-.22);
 box([0,.409,-.113],[.134,.032,.116],gunmetal,-.22);
 rod([0,.37,-.063],[0,.368,.052],.037,steel);
 tubing([[.054,.397,-.15],[.088,.36,-.19],[.106,.303,-.147],[.115,.316,.066],[.113,.354,.189]],.017,bronze,24,8);
 rod([.113,.345,.129],[.105,.411,.433],.032,graphite,14);
 rod([.113,.35,.15],[.105,.403,.394],.035,alloy,12);
 rod([.105,.41,.426],[.105,.416,.453],.02,black,12);
 for(let j=0;j<9;j++)box([.146-.00074*j,.364+.0046*j,.19+j*.021],[.003,.025,.01],gunmetal,.23);
 hoop([-.06,.19,.39],.055,.007,steel);
 for(const sign of [-1,1]){
  const a=[-.067,.22+.027*sign,.05],b=[-.067,.19+.055*sign,.39];
  rod(a,b,.005,black,5);
  for(let j=0;j<23;j++)box([-.073,a[1]+(b[1]-a[1])*j/23,.05+j*.0148],[.004,.008,.009],bronze);
 }
}
function steering(b,detail){
 const {box,rod,oval,hoop,tubing}=b;
 for(const s of [-1,1]){
  const a=[s*.054,.19,-.39],b=[s*.054,.586,-.263];
  rod(a,b,.014,alloy);
  rod(a,[s*.054,.312,-.351],.021,steel);
  rod([s*.054,.336,-.343],[s*.054,.468,-.301],.022,black);
  if(detail)for(let i=0;i<10;i++)rod([s*.054,.34+i*.013,-.342+i*.0042],[s*.054,.348+i*.013,-.34+i*.0042],.025,graphite);
 }
 box([0,.471,-.299],[.158,.021,.043],graphite);
 box([0,.57,-.266],[.156,.02,.042],gunmetal);
 rod([0,.55,-.29],[0,.55,-.374],.066,black,16);
 rod([0,.55,-.37],[0,.55,-.387],.063,alloy,20);
 rod([0,.55,-.386],[0,.55,-.39],.055,0xc8d5ce,20);
 tubing([[-.23,.65,-.169],[-.12,.659,-.212],[-.066,.603,-.247],[.066,.603,-.247],[.12,.659,-.212],[.23,.65,-.169]],.009,steel,22);
 if(!detail)return;
 hoop([0,.55,-.39],.056,.004,gunmetal,0);
 for(let i=-4;i<=4;i++)box([i*.01,.55,-.391],[.002,.102-.003*i*i,.002],steel);
 for(const s of [-1,1]){
  rod([s*.06,.553,-.299],[s*.118,.553,-.299],.006,graphite);
  oval([s*.118,.553,-.299],[.019,.017,.021],gold);
  box([s*.043,.602,-.244],[.026,.032,.029],black);
  rod([s*.043,.615,-.244],[s*.043,.621,-.244],.006,alloy,6);
  rod([s*.151,.656,-.2],[s*.237,.649,-.167],.015,black,12);
  for(let j=0;j<10;j++)rod([s*(.157+j*.008),.656-j*.0007,-.197+j*.003],[s*(.16+j*.008),.656-j*.0007,-.196+j*.003],.016,graphite);
  box([s*.139,.656,-.207],[.032,.037,.037],graphite,0,-s*.34);
  box([s*.139,.666,-.19],[.019,.013,.01],s>0?red:gold);
  tubing([[s*.13,.65,-.21],[s*.15,.655,-.251],[s*.188,.651,-.24],[s*.231,.648,-.22]],.0043,alloy);
  oval([s*.231,.648,-.22],[.007,.007,.007],steel);
  tubing([[s*.135,.643,-.229],[s*.096,.596,-.299],[s*.075,.549,-.244],[s*.024,.461,-.22]],.0035,black);
 }
 // Angled analogue speedometer, luminous scale and neutral indicator.
 const dial=(x,y,z)=>[x,.64+y*.837-z*.547,-.272+y*.547+z*.837];
 rod(dial(0,-.042,0),dial(0,.005,0),.046,black,24);
 rod(dial(0,.003,0),dial(0,.008,0),.044,alloy,24);
 rod(dial(0,.008,0),dial(0,.009,0),.04,black,24);
 for(let j=0;j<19;j++){
  const a=-2.25+j*.25;
  rod(dial(.036*Math.sin(a),.01,-.036*Math.cos(a)),dial(.029*Math.sin(a),.01,-.029*Math.cos(a)),.0014,j>=15?red:cream,4);
 }

 oval(dial(0,.011,.022),[.004,.003,.004],0x36dfac);
}
// Each sleeve starts at a glove and points at a body-relative elbow.
// Bake folds, stitching, cuff and elbow reinforcement into a shared mesh.
function sleeve(){
 const {loft,oval,box,tubing,mesh}=batch(),cloth=0x405055;
 const sections=[
  [0,0,0,0],[.012,0,.027,.024],[.035,0,.031,.026],
  [.044,0,.036,.032],[.055,0,.033,.03],[.064,.002,.038,.033],
  [.088,0,.036,.033],[.103,-.001,.041,.036],[.115,.002,.037,.034],
  [.148,.004,.044,.039],[.19,.006,.048,.043],[.211,.004,.049,.044],
  [.224,.002,.045,.04],[.235,.005,.051,.044],[.259,.003,.049,.044],
  [.271,0,.044,.042],[.285,0,.049,.045],[.309,0,.046,.043],
  [.332,0,.032,.029],[.342,0,0,0]];
 loft(sections,cloth,.92,12);
 loft([[.004,0,.026,.023],[.01,0,.032,.028],[.036,0,.034,.03],[.042,0,.032,.029]],black);
 loft([[.068,.002,.038,.034],[.081,0,.038,.034]],gold);
 box([0,.029,.024],[.033,.006,.017],graphite);
 box([0,.033,.024],[.017,.002,.004],steel);
 oval([0,-.025,.286],[.046,.028,.058],graphite);
 tubing([[0,.034,.088],[0,.042,.15],[0,.049,.2],[0,.046,.224],[0,.05,.24],[0,.044,.292]],.0016,gunmetal);
 return mesh('sleeve');
}
const forwardAxis=new T.Vector3(0,0,1),armVector=new T.Vector3();
function poseSleeves(p,visible){
 for(const side of [-1,1]){
  const arm=side<0?p.leftSleeve:p.rightSleeve;
  arm.visible=visible;
  if(!visible)continue;
  // Transform the wrist through the same pivot as the bars, leaving the
  // elbow low and outside the view even at full steering lock.
  arm.position.set(side*.194,.66,-.156).sub(p.fork.position).applyQuaternion(p.fork.quaternion).add(p.fork.position);
  armVector.set(side*.236,.397,.172+(arm.position.z+.156)*.48).sub(arm.position);
  arm.scale.z=armVector.length()/.30;
  arm.quaternion.setFromUnitVectors(forwardAxis,armVector.normalize());
 }
}
function cockpit(){
 const {oval,rod,tubing,mesh}=batch();
 for(const side of [-1,1]){
  const at=(x,y,z)=>[side*(.191+x),.653+y,-.185+.38*x+z];
  oval(at(0,.013,.014),[.039,.022,.041],black);
  oval(at(0,.032,.008),[.031,.008,.021],graphite);
  for(let j=0;j<4;j++){
   const x=(j-1.5)*.017;
   tubing([at(x,.025,.009),at(x,.023,-.014),at(x,.002,-.024),at(x,-.015,-.014)],.008,black,8,6);
   rod(at(x,.031,-.013),at(x,.032,-.003),.006,gunmetal,6);
  }
  tubing([at(-.022,.01,.035),at(-.037,.001,.017),at(-.032,-.019,.002),at(-.018,-.021,-.006)],.011,black,10);
 }
 return mesh('gloves');
}
function rider(){
 const b=batch(),{rod,oval,box}=b;
 const fabric=0x354449,boots=0x322d29,trim=0xe7a338;
 oval([0,.553,.135],[.091,.071,.098],graphite);
 oval([0,.701,.075],[.117,.17,.082],fabric,-.35);
 oval([0,.788,.041],[.14,.071,.074],fabric);
 oval([0,.638,.097],[.112,.032,.086],black);
 oval([0,.815,.034],[.112,.028,.081],trim);
 rod([0,.802,.047],[0,.887,.006],.051,black);
 oval([0,.914,.009],[.091,.098,.106],olive);
 oval([0,.916,-.026],[.093,.061,.092],black);
 oval([0,.92,-.051],[.088,.044,.076],0x223940);
 box([0,.971,-.086],[.18,.009,.127],shade,-.11);
 for(const s of [-1,1]){
  rod([s*.064,.55,.147],[s*.133,.411,-.017],.056,graphite);
  oval([s*.13,.409,-.017],[.054,.053,.055],black);
  rod([s*.13,.409,-.017],[s*.13,.223,.055],.046,fabric);
  rod([s*.13,.299,.034],[s*.13,.216,.052],.049,boots);
  oval([s*.128,.214,.003],[.045,.037,.086],boots);
  box([s*.128,.188,.004],[.082,.014,.142],black);
  rod([s*.106,.79,.049],[s*.18,.673,.021],.042,fabric);
  oval([s*.18,.673,.021],[.042,.045,.042],graphite);
  rod([s*.184,.672,.022],[s*.195,.66,-.156],.033,fabric);
  rod([s*.191,.663,-.103],[s*.192,.662,-.121],.036,trim);
  oval([s*.191,.655,-.17],[.043,.036,.043],black);
 }
 return b.mesh('operator');
}
function prototype(lod){
 const root=new T.Group(),body=batch();
 if(lod===0){
  body.box([0,.332,0],[.173,.287,.451],graphite);
  body.box([0,.487,-.131],[.176,.145,.221],olive);
  body.box([0,.478,.216],[.16,.08,.426],black);
  body.rod([0,.19,-.39],[0,.648,-.236],.033,steel,5);
  body.rod([-.231,.64,-.205],[.231,.64,-.205],.018,black,5);
 }else coachwork(body,lod===2);
 if(lod<2){
  if(lod===1){
   steering(body,false);fender(body,-.39,.238,-1.12,1.03,.052,olive);
   body.oval([0,.263,-.045],[.104,.12,.135],gunmetal);
  }
  for(const z of [-.39,.39]){
   body.hoop([0,.19,z],.149,.041,rubber,half,0,lod?18:10,5);
   body.rod([-.04,.19,z],[.04,.19,z],.054,steel,6);
   if(lod)for(let j=0;j<10;j++)body.rod([0,.19,z],[0,.19+.114*Math.cos(j*pi/5),z+.114*Math.sin(j*pi/5)],.003,steel,4);
  }
  root.add(body.mesh('parked'));return root;
 }
 root.add(body.mesh('frame'));
 const fork=new T.Group(),forkBatch=batch(),frontBatch=batch(),stand=batch(),lamp=batch(),tail=batch();
 fork.name='fork';fork.position.set(0,.55,-.265);
 steering(forkBatch,true);fender(frontBatch,-.39,.239,-1.18,1.03,.052,olive);
 frontBatch.box([.046,.24,-.351],[.032,.056,.037],gunmetal,.36);
 const front=wheel(),rear=front.clone();
 front.name='front';rear.name='rear';
 front.position.set(0,.19,-.39);rear.position.set(0,.19,.39);
 lamp.rod([0,.55,-.392],[0,.55,-.394],.052,cream,20);
 tail.box([0,.455,.49],[.066,.02,.002],red);
 stand.rod([-.069,.19,.062],[-.171,.003,.172],.007,graphite);
 stand.box([-.171,.006,.172],[.032,.01,.038],black);
 const head=forkBatch.mesh('handlebar'),mud=frontBatch.mesh('mudguard'),beam=lamp.mesh('light',lens);
 for(const o of [head,mud,beam,front,cockpit()]){o.position.sub(fork.position);fork.add(o);}
 const hand=batch();
 hand.rod([0,0,0],[0,0,-.028],.002,0xff6027,5);
 const needle=hand.mesh('needle');
 needle.position.set(0,.64+.011*.837,-.272+.011*.547).sub(fork.position);
 fork.add(needle);
 const left=sleeve(),right=left.clone();
 left.name='leftSleeve';right.name='rightSleeve';left.visible=right.visible=false;left.position.y=right.position.y=.6;
 root.add(left,right);
 root.add(fork,rear,stand.mesh('stand'),rider(),tail.mesh('stop',brake));
 return root;
}
export function makeTrailBike(lod=2){
 if(!proto.has(lod))proto.set(lod,prototype(lod));
 const root=proto.get(lod).clone(),parts={};
 root.traverse(o=>{if(o.name)parts[o.name]=o;});
 if(lod===2)for(const k of ['operator','stop','light','gloves'])parts[k].visible=false;
 return {root,parts,lod};
}
export function poseTrailBike(model,v,mounted,first,night,front,rear,hideOperator=false){
 const p=model.parts;
 p.stand.visible=!mounted;p.operator.visible=mounted&&!first&&!hideOperator;
 p.gloves.visible=mounted&&first;
 p.stop.visible=mounted&&v.braking;p.light.visible=mounted&&night>.18&&v.fuel>0;
 p.fork.rotation.y=-v.steer*.45;
 poseSleeves(p,p.gloves.visible);
 p.needle.rotation.set(.579,2.25-4.5*Math.min(1,Math.abs(v.speed)/12),0);
 p.front.rotation.x=p.rear.rotation.x=-v.roll;
 p.front.position.y=-.36+front;p.mudguard.position.y=-.55+front;
 p.rear.position.y=.19+rear;
}
