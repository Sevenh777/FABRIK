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
 const body=[],head=[],drill=[],pistons=[],roller=[];
 const colors={frame:0x35434a,base:0x293338,steel:0x88979e,bright:0xb5c1c7,guard:electric?0x278fb6:0xd9a12c,edge:electric?0x175a77:0x9e6c18,rubber:0x171f24,engine:0x46545b,black:0x151d21,red:0xb94332,copper:0xb27442};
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
 // Distinct electric and combustion drive modules.
 if(electric){
  cyl(body,.24,.84,[0,2.23,-.06],'engine',12,.24,[0,0,Math.PI/2]);
  for(let x=-.31;x<=.32;x+=.105)cyl(body,.267,.038,[x,2.23,-.06],'guard',12,.267,[0,0,Math.PI/2]);
  cyl(body,.15,.065,[.445,2.23,-.06],'steel',10,.15,[0,0,Math.PI/2]);
  box(body,.25,.19,.32,[.12,2.49,-.06],'guard',true);box(body,.12,.10,.16,[.43,2.42,-.28],'black',true);
 }else{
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
 for(const lane of electric?[-.5,.5]:[sideSign*.5]){
  box(body,.72,.18,.64,[lane,.23,.78],'frame',true);box(body,.61,.055,.64,[lane,.35,.78],'rubber');
  for(const x of [-.33,.33])box(body,.068,.15,.64,[lane+x,.40,.78],'guard');
  for(let z=.51;z<=1.04;z+=.12)box(body,.59,.024,.038,[lane,.391,z],'steel');
  for(const x of [-.25,.25])box(body,.12,.065,.065,[lane+x,.41,1.08],'bright');
  for(let x=-.26;x<=.27;x+=.105)box(body,.055,.085,.018,[lane+x,.22,1.107],Math.round((x+.26)/.105)%2?'black':'guard');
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
