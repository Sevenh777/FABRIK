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
export function makeParts(electric=false,sideSign=1){
  const staticParts=[],drillParts=[],headParts=[],pistonParts=[],rollerParts=[];
  const add=(parts,g,c,p,r)=>parts.push(colored(g,electric&&c==='yellow'?0x249bc5:paint[c]??c,p,r));
  const box=(parts,x,y,z,p,c,beveled=false)=>add(parts,beveled?bevel(x,y,z,Math.min(.045,x/4,y/4,z/4)):B(x,y,z),c,p);
  const strut=(a,b,r,c)=>{const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),g=C(r,D.length(),8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize()));add(staticParts,g,c,A.addScaledVector(D,.5).toArray());};
  // Platform with central opening.
  for(const x of [-.72,.72])box(staticParts,.52,.19,2,[x,.12,0],'metal',true);
  for(const z of [-.72,.72])box(staticParts,.92,.19,.52,[0,.12,z],'metal',true);
  for(const x of [-1,1])for(const z of [-1,1]){
    box(staticParts,.35,.28,.35,[x*.77,.31,z*.77],'yellow',true);
    strut([x*.77,.4,z*.77],[x*.53,1.58,z*.53],.115,'metal');
    strut([x*.78,.4,z*.78],[x*.53,1.58,z*.53],.045,'steel');
    for(const dx of [-.11,.11])for(const dz of [-.11,.11])add(staticParts,C(.035,.035,6),'dark',[x*.77+dx,.47,z*.77+dz]);
  }
  box(staticParts,1.52,.25,1.36,[0,1.68,0],'yellow',true);
  box(staticParts,1.31,.23,1.12,[0,1.91,0],'metal',true);
  box(staticParts,.84,.09,.62,[0,2.07,0],'dark',true);
  for(const x of [-.44,.44]){
    add(staticParts,C(.095,.62,10),'dark',[x,1.22,0]);
    add(staticParts,C(.12,.07,10),'yellow',[x,.93,0]);
  }
  box(staticParts,.45,.62,.61,[-.71,.53,-.41],'metal',true);
  box(staticParts,.05,.42,.49,[-.95,.56,-.41],'yellow');
  for(let i=0;i<5;i++)box(staticParts,.055,.035,.42,[-.98,.40+i*.07,-.41],'dark');
  for(const x of [-1,1]){
    strut([x*.52,1.54,-.37],[x*.62,1.13,-.49],.035,'dark');
    strut([x*.62,1.13,-.49],[x*.62,.69,-.49],.035,'dark');
    box(staticParts,.16,.1,.055,[x*.53,1.69,.696],'dark');
    box(staticParts,.12,.055,.062,[x*.53,1.69,.726],'light');
    for(let i=0;i<4;i++)box(staticParts,.055,.085,.012,[x*.67-.12+i*.08,.13,1.007],i%2?'black':'yellow');
  }
  box(staticParts,.27,.16,.06,[.38,1.51,.69],'dark');
  box(staticParts,.085,.065,.025,[.33,1.52,.73],'green');
  box(staticParts,.045,.04,.025,[.44,1.52,.73],'yellow');
  // Chutes aligned to the actual centers of the two output lanes, not the drill axis.
  for(const lane of electric?[-.5,.5]:[sideSign*.5]){
    box(staticParts,.72,.15,.72,[lane,.24,.84],'metal');
    box(staticParts,.62,.055,.72,[lane,.355,.84],'black');
    for(const x of [-.33,.33])box(staticParts,.07,.16,.72,[lane+x,.415,.84],'yellow');
    for(let z=.55;z<1.18;z+=.14)box(staticParts,.60,.025,.035,[lane,.39,z],'steel');
  }
  if(electric){
    // Electric drive, blue cooling fins, terminal box and cable gland on the roof.
    box(staticParts,.95,.23,.75,[0,2.16,0],0x205b79,true);
    for(let x=-.37;x<=.38;x+=.125)box(staticParts,.055,.12,.67,[x,2.33,0],0x56bde2);
    box(staticParts,.28,.23,.38,[.57,2.14,-.05],'dark',true);
    add(staticParts,C(.10,.16,12),'steel',[.57,2.33,-.05]);
    box(staticParts,.40,.14,.065,[0,1.95,.59],0x63d9f4);
  }
  add(headParts,C(.35,.42,12),'dark',[0,1.36,0]);
  for(let i=0;i<5;i++)add(headParts,C(.39,.035,12),'metal',[0,1.17+i*.08,0]);
  add(headParts,C(.31,.12,12),'yellow',[0,1.08,0]);
  add(drillParts,C(.10,1.02,12),'steel',[0,.59,0]);
  add(drillParts,helical(),'steel',[0,0,0]);
  add(drillParts,C(.16,.18,12,.005),'dark',[0,.04,0]);
  for(const x of [-.44,.44])add(pistonParts,C(.047,.56,10),'steel',[x,.78,0]);
  add(rollerParts,C(.043,.46,10),'steel',[0,0,0],[0,0,Math.PI/2]);
  // A faceted ore lump with a single shared geometry.
  const ore=colored(new T.DodecahedronGeometry(.105,0),paint.ore,[0,0,0],[.2,.4,.1]);
  return {body:merged(staticParts),head:merged(headParts),drill:merged(drillParts),pistons:merged(pistonParts),roller:merged(rollerParts),ore};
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
