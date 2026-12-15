import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Y = altura. A mineradora ocupa 2 x 2 células; a esteira de saída avança em Z.
const paint={yellow:0xe6a329,metal:0x48565b,dark:0x222b2f,steel:0xa0adb2,black:0x151b1e,green:0x70df64,light:0xffe9b1,ore:0x9e7962};
const B=(x,y,z)=>new T.BoxGeometry(x,y,z);
const C=(r,h,n=12,r2=r)=>new T.CylinderGeometry(r,r2,h,n);
function bevel(x,y,z,b=.055){
  const s=new T.Shape();s.moveTo(-x/2+b,-z/2+b);s.lineTo(x/2-b,-z/2+b);s.lineTo(x/2-b,z/2-b);s.lineTo(-x/2+b,z/2-b);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.01,y-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1,steps:1});
  g.translate(0,0,-(y-2*b)/2);g.rotateX(-Math.PI/2);return g;
}
function colored(g,c,p=[0,0,0],r=[0,0,0]){
  g.rotateX(r[0]);g.rotateY(r[1]);g.rotateZ(r[2]);g.translate(...p);
  if(g.index){const old=g;g=g.toNonIndexed();old.dispose();}
  // Consistent attribute schema for merging.
  for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();
  const col=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);
  for(let i=0;i<n;i++){a[i*3]=col.r;a[i*3+1]=col.g;a[i*3+2]=col.b;}
  g.setAttribute('color',new T.BufferAttribute(a,3));return g;
}
function merged(parts){const g=mergeGeometries(parts,false);for(const p of parts)p.dispose();if(!g)throw Error('Falha ao unir geometria');g.computeBoundingSphere();return g;}
function helical(){
  const a=[],steps=48,turns=3;
  const v=(i,j)=>{const t=i/steps,angle=t*turns*Math.PI*2;const r=j%2?.32:.105;return [Math.cos(angle)*r,.08+t*.98+(j>=2?.045:0),Math.sin(angle)*r];};
  const quad=(p,q,r,s)=>a.push(...p,...q,...r,...p,...r,...s);
  for(let i=0;i<steps;i++){
    for(const [j,k] of [[0,1],[1,3],[3,2],[2,0]])quad(v(i,j),v(i+1,j),v(i+1,k),v(i,k));
  }
  quad(v(0,0),v(0,1),v(0,3),v(0,2));quad(v(steps,2),v(steps,3),v(steps,1),v(steps,0));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();return g;
}
// FABRIK industrial reference model 0.1.43.
// Local +Z = discharge. Safety colors are reserved for guards and access panels.
// Four merged meshes per rig; detail geometry doesn't introduce draw calls.
export function makeParts(electric=false,sideSign=1){
 if(electric)return electricRig();
 const body=[],head=[],drill=[],pistons=[],roller=[];
 const colors={frame:0x35434a,base:0x293338,steel:0x88979e,bright:0xb5c1c7,guard:0xd9a12c,edge:0x9e6c18,rubber:0x171f24,engine:0x46545b,black:0x151d21,red:0xb94332,copper:0xb27442};
 const add=(arr,g,c,p,r)=>arr.push(colored(g,colors[c]??c,p,r));
 const box=(arr,x,y,z,p,c,b=false)=>add(arr,b?bevel(x,y,z,Math.min(.035,x/5,y/5,z/5)):B(x,y,z),c,p);
 const cyl=(arr,r,h,p,c,n=10,r2=r,rot)=>add(arr,C(r,h,n,r2),c,p,rot);
 const beam=(a,b,w,c)=>{const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),g=B(w,D.length(),w);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize()));add(body,g,c,A.addScaledVector(D,.5).toArray());};
 // Welded skid with central drilling opening, flanged feet and anchor bolts.
 for(const x of [-.77,.77])box(body,.38,.19,1.92,[x,.12,0],'base',true);
 for(const z of [-.77,.77])box(body,1.17,.19,.38,[0,.12,z],'frame',true);
 for(const x of [-.77,.77])for(const z of [-.77,.77]){
  box(body,.39,.08,.39,[x,.255,z],'steel');box(body,.24,.30,.24,[x,.43,z],'frame',true);
  for(const dx of [-.13,.13])for(const dz of [-.13,.13])cyl(body,.026,.035,[x+dx,.31,z+dz],'bright',6);
  box(body,.19,1.26,.19,[x,1.0,z],'frame');box(body,.23,.08,.23,[x,1.63,z],'steel');
 }
 for(const x of [-.77,.77]){beam([x,.61,-.67],[x,1.55,.66],.09,'steel');beam([x,1.55,-.67],[x,.61,.66],.065,'frame');}
 beam([-.67,.60,-.77],[.67,1.55,-.77],.095,'steel');
 box(body,1.82,.20,1.73,[0,1.76,0],'guard',true);box(body,1.62,.09,1.48,[0,1.905,0],'frame',true);
 for(const x of [-.70,.70])for(const z of [-.60,.60])cyl(body,.038,.055,[x,1.965,z],'bright',6);
 box(body,.77,.19,.75,[0,2.00,0],'engine',true);
 // Combustion drive.
 {
  box(body,.83,.45,.72,[0,2.18,-.06],'engine',true);box(body,.70,.08,.59,[0,2.44,-.06],'guard',true);
  for(let z=-.30;z<=.25;z+=.10)box(body,.045,.25,.045,[-.438,2.18,z],'black');
  box(body,.26,.18,.42,[.62,2.08,-.39],'guard',true);
  cyl(body,.065,.34,[-.48,2.33,-.41],'steel',8);cyl(body,.09,.045,[-.48,2.52,-.41],'black',8);
 }
 // Guide columns and feed cylinders; carriage and piston rods move together.
 for(const x of [-.43,.43]){
  cyl(body,.09,1.18,[x,1.01,0],'steel',10);cyl(body,.135,.47,[x,1.45,0],'engine',10);
  cyl(body,.148,.07,[x,1.24,0],'guard',10);cyl(pistons,.055,.52,[x,.92,0],'bright',10);
 }
 box(head,1.08,.23,.62,[0,1.14,0],'frame',true);box(head,.68,.25,.65,[0,1.36,0],'guard',true);
 cyl(head,.30,.26,[0,1.10,0],'engine',12);cyl(head,.23,.12,[0,.92,0],'steel',12);
 cyl(drill,.105,.98,[0,.48,0],'steel',12);
 const spiral=helical();spiral.scale(1,.82,1);add(drill,spiral,'bright',[0,-.02,0]);cyl(drill,.14,.18,[0,.07,0],'engine',10,.025);
 box(body,.32,.51,.63,[-.77,.87,-.36],'guard',true);box(body,.035,.40,.48,[-.94,.87,-.36],'engine');
 for(let y=.74;y<=.96;y+=.065)box(body,.043,.028,.36,[-.966,y,-.36],'black');
 cyl(body,.045,.045,[-.95,1.10,-.16],'red',8,.045,[0,0,Math.PI/2]);
 // Discharge lanes at exactly +/- 0.5 relative to the rig center.
 for(const lane of [sideSign*.5]){
  box(body,.72,.12,.64,[lane,.16,.78],'frame',true);box(body,.60,.04,.64,[lane,.24,.78],'rubber');
  for(const x of [-.33,.33])box(body,.06,.12,.64,[lane+x,.28,.78],'guard');
  for(let z=.51;z<=1.04;z+=.12)box(body,.59,.024,.038,[lane,.263,z],'steel');
  for(const x of [-.25,.25])box(body,.12,.065,.065,[lane+x,.30,1.08],'bright');
  for(let x=-.26;x<=.27;x+=.105)box(body,.055,.085,.018,[lane+x,.16,1.107],Math.round((x+.26)/.105)%2?'black':'guard');
 }
 box(body,.30,.15,.035,[.45,1.76,.88],'black');for(let x=.36;x<=.52;x+=.08)box(body,.045,.055,.041,[x,1.76,.9],'bright');
 cyl(roller,.043,.46,[0,0,0],'steel',10,.043,[0,0,Math.PI/2]);
 const ore=colored(new T.DodecahedronGeometry(.105,0),paint.ore,[0,0,0],[.2,.4,.1]);
 return {body:merged(body),head:merged(head),drill:merged(drill),pistons:merged(pistons),roller:merged(roller),ore};
}

// Local +Z is the output direction. The single conventional port uses the
// first lane of the core's world-coordinate port ordering.
export function minerLaneSign(dir){return [1,-1,-1,1][dir];}
export function minerOutputOffsets(dir,electric=false){
 const d=((dir%4)+4)%4,lanes=electric?[-.5,.5]:[minerLaneSign(d)*.5];
 return lanes.map(x=>{const z=1.5;return [{x:.5+z,z:.5-x},{x:.5+x,z:.5+z},{x:.5-z,z:.5+x},{x:.5-x,z:.5-z}][d];});
}

// Lower detail models retain the same footprint, palette, silhouette and output direction.
// The far model is static; the medium model retains a rotating drill and moving ore.
export function makeLowParts(level){
  if(level!==1&&level!==2)throw Error('LOD inválido');
  const far=level===2,body=[],drill=[];
  const add=(arr,g,c,p,r)=>arr.push(colored(g,paint[c]??c,p,r));
  const box=(arr,x,y,z,p,c,r)=>add(arr,B(x,y,z),c,p,r);
  const leg=(a,b)=>{
    const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A);
    const g=B(.24,D.length(),.24);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize()));
    add(body,g,'metal',A.addScaledVector(D,.5).toArray());
  };
  if(far)box(body,2,.19,2,[0,.12,0],'metal');
  else{
    for(const x of [-.72,.72])box(body,.52,.19,2,[x,.12,0],'metal');
    for(const z of [-.72,.72])box(body,.92,.19,.52,[0,.12,z],'metal');
  }
  for(const x of [-1,1])for(const z of [-1,1]){
    if(!far)box(body,.35,.28,.35,[x*.77,.31,z*.77],'yellow');
    leg([x*.77,.23,z*.77],[x*.53,1.58,z*.53]);
  }
  box(body,1.52,.25,1.36,[0,1.68,0],'yellow');
  box(body,1.31,.23,1.12,[0,1.91,0],'metal');
  box(body,.56,.24,.88,[0,.26,1.11],'dark');
  if(far){
    add(body,C(.25,1.12,4,.10),'steel',[0,.67,0]);
    return {body:merged(body)};
  }
  box(body,.84,.09,.62,[0,2.07,0],'dark');
  box(body,.45,.62,.61,[-.71,.53,-.41],'metal');
  for(const x of [-.27,.27])box(body,.06,.12,.88,[x,.36,1.11],'yellow');
  add(body,C(.35,.42,8),'dark',[0,1.36,0]);
  add(body,C(.31,.12,8),'yellow',[0,1.08,0]);
  box(body,.085,.065,.025,[.33,1.52,.73],'green');
  add(drill,C(.12,1.0,8),'steel',[0,.60,0]);
  // Simplified spiral: four crossed fins at successive heights, visibly rotating.
  for(let i=0;i<4;i++)box(drill,.59,.10,.15,[0,.22+i*.21,0],'steel',[0,i*Math.PI/3,.18]);
  add(drill,C(.16,.18,6,.005),'dark',[0,.04,0]);
  const ore=colored(new T.OctahedronGeometry(.105,0),paint.ore,[0,0,0]);
  return {body:merged(body),drill:merged(drill),ore};
}
// Direct-drive electric rig. Body is sector-instanced. Fine trim, rotor and
// power lenses are separate shared buffers for distance and state changes.
function electricRig(){
 const body=[],detail=[],head=[],drill=[],rotor=[],light=[];
 const ivory=0xe7e7d9, trim=0xaab8c2, dark=0x232935, black=0x10151f, gun=0x465162,
       steel=0xbdcad6, copper=0xe47a39, gold=0xffad35, blue=0x4058b5, ice=0x49edff;
 const pi=Math.PI;
 function box(a,c,x,y,z,w,h,d,b=0,rot=0){
  a.push(colored(b?bevel(w,h,d,Math.min(b,w*.4,h*.4,d*.4)):B(w,h,d),c,[x,y,z],[0,0,rot]));
 }
 function cyl(a,c,x,y,z,r,h,n=12,axis=0){
  a.push(colored(C(r,h,n),c,[x,y,z],axis===1?[0,0,pi/2]:axis===2?[pi/2,0,0]:[0,0,0]));
 }
 function ring(a,c,y,r,t){a.push(colored(new T.TorusGeometry(r,t,6,32),c,[0,y,0],[pi/2,0,0]));}
 // Anchors and insulated uprights, with exposed copper windings.
 for(const s of [-1,1]){
  const x=s*.803;
  box(body,dark,x,.115,0,.37,.22,1.96,.045);
  box(body,gun,0,.115,s*.76,1.29,.18,.36);
  for(const k of [-1,1]){
   const z=k*.647;
   box(body,gun,x+s*.049,.33,z,.28,.39,.48,.04);
   box(body,dark,x,1.11,z,.271,1.31,.31,.04);
   box(body,ivory,x,1.27,z,.311,.99,.353,.05);
   box(body,black,x,.632,z,.314,.29,.355,.033);
   box(detail,copper,x,.674,z,.32,.066,.366,.019);
   box(detail,trim,x,.51,z,.342,.042,.395);
   for(const r of [-1,1])cyl(detail,black,x+s*.049+r*.076,.381,z+k*.24,.034,.028,6,2);
   box(detail,black,x,1.28,z+k*.176,.134,.78,.026);
   box(light,ice,x,1.31,z+k*.194,.058,.61,.017);
   box(detail,blue,x+s*.151,1.28,z,.026,.63,.18);
   for(const y of [.892,1.657])cyl(detail,gun,x+s*.155,y,z,.035,.028,6,1);
  }
  cyl(body,gun,x,1.08,0,.165,1.36);
  for(let j=0;j<10;j++)cyl(detail,copper,x,.64+j*.092,0,.182,.063);
  for(const y of [.543,1.57])cyl(body,black,x,y,0,.197,.128);
  for(const k of [-1,1])cyl(detail,steel,x,1.05,k*.226,.029,1.18,8);
  // Guides and sliding carriage
  cyl(body,steel,s*.46,1.086,0,.069,1.25);
  cyl(body,gun,s*.46,1.553,0,.114,.33);
  cyl(head,black,s*.46,1.19,0,.122,.34);
  cyl(head,copper,s*.46,1.07,0,.131,.07);
  // Two grade-level outlets. Rollers finish at the .26 belt surface.
  const lane=s*.5;
  box(body,gun,lane,.16,.712,.72,.15,.576);
  box(body,black,lane,.236,.712,.6,.04,.576);
  for(let j=0;j<5;j++)cyl(detail,trim,lane,.232,.486+j*.11,.032,.57,8,1);
  for(const k of [-1,1])box(body,gold,lane+k*.33,.281,.715,.06,.118,.57);
  box(detail,black,lane,.161,.997,.59,.108,.006);
  for(let j=-2;j<=2;j++)box(detail,gold,lane+j*.105,.161,.998,.048,.106,.006,0,-.37);
 }
 box(body,gun,0,1.06,-.736,1.4,1.2,.211,.035);
 for(let i=0;i<8;i++)box(detail,black,0,.66+i*.122,-.848,1.08,.061,.032);
 box(head,gun,0,1.23,0,1.03,.22,.42,.053);
 cyl(head,black,0,1.236,0,.382,.377,16);
 cyl(head,ivory,0,1.276,0,.39,.195,16);
 cyl(head,copper,0,1.105,0,.356,.077,16);
 cyl(head,steel,0,.99,0,.253,.17,12);
 cyl(drill,gun,0,.49,0,.117,.98);
 const auger=helical();auger.scale(1.1,.82,1.1);drill.push(colored(auger,steel));
 drill.push(colored(C(.145,.23,10,.015),copper,[0,.08,0]));
 // Bridge with recessed drive controls and high voltage insignia.
 box(body,dark,0,1.83,0,1.96,.29,1.78,.079);
 box(body,ivory,0,2.003,0,1.87,.157,1.67,.051);
 for(const s of [-1,1]){
  box(body,ivory,s*.687,1.89,0,.527,.342,1.844,.067);
  box(detail,black,s*.687,1.888,.925,.333,.174,.024);
  for(let j=-1;j<=1;j++)box(light,ice,s*.687+j*.088,1.888,.941,.045,.103,.01,0,-.32);
  box(body,blue,s*.878,1.91,0,.224,.392,.821,.039);
  for(let j=-2;j<=2;j++)box(detail,black,s*.987,1.905,j*.125,.017,.232,.061);
  box(light,ice,0,1.743,s*.896,.798,.038,.018);
  for(const k of [-1,1]){
   cyl(detail,gun,s*.782,2.066,k*.665,.072,.034,8);
   cyl(detail,steel,s*.782,2.091,k*.665,.04,.02,6);
  }
 }
 box(body,black,0,1.935,.907,.72,.338,.095,.036);
 const bolt=new T.Shape();bolt.moveTo(.008,.136);for(const [x,y] of [[-.098,-.015],[-.018,-.015],[-.057,-.146],[.107,.035],[.023,.035],[.08,.136]])bolt.lineTo(x,y);bolt.closePath();
 light.push(colored(new T.ShapeGeometry(bolt),0xcdffff,[0,1.935,.959]));
 // Axial induction motor, split ceramic stator and ventilated rotating cap.
 cyl(body,dark,0,2.118,0,.747,.147,16);
 cyl(body,copper,0,2.232,0,.627,.2,24);
 for(let j=0;j<12;j++){
  const a=j*pi/6;
  detail.push(colored(B(.087,.211,.093),gun,[.63*Math.sin(a),2.239,.63*Math.cos(a)],[0,a,0]));
 }
 cyl(body,gun,0,2.363,0,.697,.1,24);
 cyl(body,ivory,0,2.429,0,.668,.066,24);
 cyl(body,black,0,2.467,0,.575,.041,24);
 ring(light,ice,2.489,.506,.036);
 ring(detail,gun,2.492,.427,.025);
 for(let j=0;j<8;j++){
  const a=j*pi/4;
  rotor.push(colored(B(.139,.047,.284),trim,[.255*Math.sin(a),2.496,.255*Math.cos(a)],[.06,a+.39,0]));
 }
 cyl(rotor,gun,0,2.516,0,.148,.087,12);
 cyl(rotor,copper,0,2.569,0,.108,.036,8);
 cyl(rotor,steel,0,2.594,0,.055,.025,6);
 return {body:merged(body),detail:merged(detail),head:merged(head),drill:merged(drill),light:merged(light),rotor:merged(rotor)};
}
