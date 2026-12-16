// Conventional coal-fired rig. Local +Z faces the single discharge lane.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const stack={x:-.55,y:3.06,z:-.365};
export const flywheelHub=[.155,2.505,.661];
const pi=Math.PI,iron=0x43454a,edge=0x808382,steel=0xd1cbb8,oil=0x201e21,
      soot=0x322d2a,ochre=0xf5a626,amber=0xc56c16,rust=0x924327,brass=0xe3944e;

// Tileable value noise. Bake the grime and the smoke mask once, off the render path.
export function minerTexture(size,sample){
 const data=new Uint8Array(size*size*4),table=new Float32Array(256*256);
 let seed=1031;
 for(let i=0;i<table.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  table[i]=seed/4294967296;
 }
 const mix=(a,b,t)=>a+(b-a)*t;
 function noise(x,y,n,m=n){
  x*=n;y*=m;
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  const a=i%n,b=(i+1)%n,c=(j%m)*256,d=((j+1)%m)*256;
  return mix(mix(table[c+a],table[c+b],u),mix(table[d+a],table[d+b],u),v);
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  data.set(sample(x/size,y/size,noise),(y*size+x)*4);
 }
 const map=new T.DataTexture(data,size,size);
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;
 return map;
}
const weathering=minerTexture(256,(u,v,noise)=>{
 const grain=noise(u,v,256),runs=noise(u,v,128,6);
 const dirt=.45*noise(u,v,8)+.28*noise(u,v,27)+.17*noise(u,v,73)+.10*grain;
 const wear=Math.min(1,Math.max(.16,.43+dirt*.93+(grain-.5)*.27-Math.max(0,runs-.68)*1.6));
 const stains=dirt<.32||grain<.025;
 return stains?[wear*129,wear*79,wear*55,255]:[255*wear,249*wear,235*wear,255];
});
export const coalFinish=new T.MeshStandardMaterial({
 map:weathering,vertexColors:true,roughness:.73,metalness:.29,side:T.DoubleSide,flatShading:true
});

function bake(parts){
 const g=mergeGeometries(parts,false);
 for(const p of parts)p.dispose();
 g.computeBoundingSphere();
 return g;
}
function add(parts,geometry,c){
 const g=geometry.index?geometry.toNonIndexed():geometry;
 if(g!==geometry)geometry.dispose();
 const {position:p,normal:n}=g.attributes,col=new T.Color(c);
 const colors=new Float32Array(p.count*3),uv=new Float32Array(p.count*2);
 // Planar mapping in local metres keeps flaking paint and oil streaks fixed
 // to moving parts, with the same grain size on feet, panels and bolts.
 for(let i=0;i<p.count;i++){
  const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));
  uv[i*2]=(x>z?p.getZ(i):p.getX(i))*.71;
  uv[i*2+1]=(y>Math.max(x,z)?(x>z?p.getX(i):p.getZ(i)):p.getY(i))*.71;
  col.toArray(colors,i*3);
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
}
function box(a,c,x,y,z,w,h,d,angle=0){
 add(a,new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z),c);
}
function slab(a,c,x,y,z,w,h,d,b=.045){
 const s=new T.Shape(),u=w/2-b,v=d/2-b;
 s.moveTo(-u,-v);s.lineTo(u,-v);s.lineTo(u,v);s.lineTo(-u,v);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1});
 add(a,g.translate(0,0,b-h/2).rotateX(-pi/2).translate(x,y,z),c);
}
function cyl(a,c,x,y,z,r,h,axis='y',n=10,top=r){
 const g=new T.CylinderGeometry(top,r,h,n);
 if(axis==='x')g.rotateZ(pi/2);if(axis==='z')g.rotateX(pi/2);
 add(a,g.translate(x,y,z),c);
}
function pipe(a,c,r,path){
 const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
 add(a,new T.TubeGeometry(curve,path.length*2,r,6,false),c);
}
function rim(a,c,x,y,z,r,t,front=false){
 const g=new T.TorusGeometry(r,t,5,16);
 if(!front)g.rotateX(pi/2);
 add(a,g.translate(x,y,z),c);
}

// Three full flights, with a polished cutting edge and tungsten teeth at the bit.
function auger(a){
 const verts=[],lip=[],steps=48;
 const v=(i,r,h)=>{const t=i/steps,q=t*6*pi;return [r*Math.cos(q),.037+t*.89+h,r*Math.sin(q)];};
 const quad=(arr,p,q,r,s)=>arr.push(...p,...q,...r,...p,...r,...s);
 for(let i=0;i<steps;i++){
  for(const h of [0,.066])quad(verts,v(i,.12,h),v(i+1,.12,h),v(i+1,.38,h),v(i,.38,h));
  quad(lip,v(i,.38,0),v(i+1,.38,0),v(i+1,.38,.066),v(i,.38,.066));
 }
 for(const i of [0,steps])quad(verts,v(i,.12,0),v(i,.38,0),v(i,.38,.066),v(i,.12,.066));
 for(const [points,c] of [[verts,edge],[lip,steel]]){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();add(a,g,c);
 }
 cyl(a,iron,0,.515,0,.137,1.12);
 cyl(a,rust,0,.091,0,.31,.154,'y',10,.223);
 for(let j=0;j<7;j++){
  const q=2*pi*j/7;
  add(a,new T.BoxGeometry(.102,.136,.102).rotateZ(.26).translate(.306,.072,0).rotateY(q),steel);
 }
}

// At long range keep the stack, boiler, wheel, head and bit in one static mesh.
// The load-bearing frame stays in the normal sector batch at all distances.
function makeDistantDrive(){
 const a=[],[hx,hy,hz]=flywheelHub;
 slab(a,iron,.099,2.321,-.114,1.406,.528,1.18,.061);
 box(a,amber,.127,2.618,-.171,1.1,.14,.95);
 box(a,iron,.127,2.695,-.171,.79,.039,.604);
 cyl(a,soot,stack.x,2.548,stack.z,.243,.951,'y',8,.171);
 cyl(a,oil,stack.x,2.981,stack.z,.237,.164,'y',8);
 cyl(a,rust,hx,hy,hz-.06,.394,.163,'z',10);
 cyl(a,iron,hx,hy,hz+.032,.30,.063,'z',10);
 cyl(a,brass,hx,hy,hz+.087,.113,.075,'z',6);
 cyl(a,iron,0,1.179,0,.435,.473);
 cyl(a,ochre,0,1.18,0,.456,.201);
 cyl(a,edge,0,.463,0,.252,.951);
 for(let i=0;i<3;i++)cyl(a,steel,0,.162+i*.284,0,.369,.081,'y',8);
 return bake(a);
}
export const distantDrive=makeDistantDrive();

// Both output orientations share the moving assemblies.
function makeDrive(){
 const head=[],drill=[],engine=[],rotor=[],embers=[];
 for(const s of [-1,1]){
  const ram=s*.498;
  cyl(head,steel,ram,1.253,.071,.073,.39);
  cyl(head,oil,ram,1.122,.071,.111,.081);
  box(engine,iron,s*.745,1.612,.758,.316,.172,.167);
  box(embers,0xffe6a3,s*.745,1.615,.849,.22,.082,.023);
 }
 // Independent carriage, locking collar, and auger.
 slab(head,iron,0,1.097,.026,1.238,.178,.483);
 cyl(head,oil,0,1.187,0,.433,.365,'y',12);
 cyl(head,ochre,0,1.185,0,.457,.215,'y',12);
 cyl(head,edge,0,1.022,0,.343,.104,'y',12);
 cyl(head,iron,0,.946,0,.256,.107);
 for(let j=0;j<10;j++){
  const a=j*pi/5;
  add(head,new T.BoxGeometry(.074,.129,.041).translate(0,1.176,.45).rotateY(a),soot);
 }
 auger(drill);
 // Coal boiler on isolators, with a riveted firebox and exposed copper steam line.
 slab(engine,soot,0,2.113,-.075,1.588,.154,1.28,.035);
 slab(engine,iron,.129,2.364,-.166,1.149,.489,.978,.081);
 slab(engine,amber,.129,2.614,-.176,1.103,.139,.936,.048);
 box(engine,oil,.13,2.689,-.215,.785,.037,.609);
 for(let j=0;j<6;j++)box(engine,edge,.126,2.716,-.452+j*.093,.677,.037,.051);
 for(const x of [-.297,.551]){
  box(engine,ochre,x,2.496,-.174,.079,.413,.982);
  for(const z of [-.557,.183])cyl(engine,steel,x,2.714,z,.032,.036,'y',6);
 }
 for(const x of [-.397,.69]){
  box(engine,oil,x,2.36,-.189,.09,.337,.664);
  for(let j=-1;j<=1;j++)box(embers,0xff7520,x+Math.sign(x)*.05,2.36+j*.091,-.192,.019,.039,.506);
 }
 cyl(engine,iron,-.598,2.302,.242,.191,.477,'z',12);
 for(const z of [.101,.411])cyl(engine,brass,-.598,2.302,z,.21,.064,'z',12);
 cyl(engine,oil,-.598,2.302,.488,.156,.041,'z',12);
 for(let j=0;j<3;j++)box(embers,0xff8b28,-.598,2.224+j*.078,.514,.194,.036,.013);
 pipe(engine,brass,.053,[[.743,2.186,.371],[.822,2.213,.368],[.832,2.471,.316],[.828,2.553,-.43],[.757,2.563,-.575],[.647,2.563,-.574]]);
 // Open coal scuttle behind the boiler, visible from the overhead camera.
 slab(engine,iron,.126,2.352,-.779,1.017,.361,.289,.035);
 box(engine,oil,.126,2.534,-.78,.964,.022,.265);
 box(engine,rust,.126,2.516,-.93,1.058,.082,.062);
 for(const x of [-.382,.634])box(engine,edge,x,2.513,-.788,.051,.104,.31);
 for(let i=0;i<11;i++){
  const chip=new T.IcosahedronGeometry(.093+.023*Math.cos(i*4),0);
  add(engine,chip.scale(1.21,.99,.88).rotateY(2.2*i).translate(-.301+i*.085,2.561+.048*Math.sin(1.7*i),-.779+.041*Math.cos(i*3)),
      [0x1e1e21,0x37343a,0x28272c][i%3]);
 }
 for(const x of [-.282,.534])box(engine,edge,x,2.332,-.928,.068,.29,.047);
 // Tapered stack, soot-black mouth and raised cast lip.
 const {x,y,z}=stack;
 cyl(engine,iron,x,2.415,z,.249,.539,'y',12,.163);
 cyl(engine,soot,x,2.803,z,.159,.381,'y',12,.184);
 for(const [h,r,c] of [[2.222,.268,rust],[2.548,.219,edge],[2.622,.207,brass],[2.891,.211,iron]]){
  cyl(engine,c,x,h,z,r,.058,'y',12);
 }
 cyl(engine,oil,x,y-.074,z,.231,.118,'y',12,.245);
 cyl(engine,0x0b0908,x,y-.012,z,.192,.007,'y',12);
 rim(engine,soot,x,y-.018,z,.219,.031);
 // Rotor vertices are centred on its own axle, not the machine origin.
 const [hx,hy]=flywheelHub;
 cyl(engine,oil,hx,hy,.399,.223,.184,'z',12);
 cyl(engine,steel,hx,hy,.531,.082,.222,'z');
 rim(rotor,rust,0,0,0,.339,.059,true);
 rim(rotor,edge,0,0,.048,.35,.024,true);
 for(let j=0;j<3;j++)box(rotor,amber,0,0,0,.637,.065,.062,j*pi/3);
 cyl(rotor,iron,0,0,.034,.122,.148,'z',12);
 cyl(rotor,brass,0,0,.139,.067,.082,'z',6);
 cyl(rotor,steel,0,.243,.049,.041,.057,'z',6);
 return {head:bake(head),drill:bake(drill),engine:bake(engine),rotor:bake(rotor),embers:bake(embers)};
}
const sharedDrive=makeDrive();

export function makeCoalMiner(side){
 const body=[],detail=[];
 // Leave an open throat around the bit. Anchor the front legs behind the belt.
 for(const s of [-1,1]){
  const x=s*.785;
  slab(body,iron,x,.122,-.205,.39,.239,1.53);
  box(body,soot,x,.058,-.205,.401,.072,1.46);
  for(const z of [-.728,.334]){
   slab(body,edge,x,.276,z,.412,.112,.412,.027);
   slab(body,iron,x,.431,z,.354,.304,.348,.041);
   box(body,oil,x,1.079,z,.273,1.098,.267);
   slab(body,z>0?ochre:amber,x,1.066,z,.30,.831,.305,.038);
   box(detail,iron,x+s*.15,1.09,z,.024,.57,.148);
   for(const y of [.583,1.533])box(body,edge,x,y,z,.337,.117,.346);
   for(const y of [.728,1.398]){
    cyl(detail,oil,x,y,z+.157,.046,.026,'z',6);
    cyl(detail,steel,x,y,z+.173,.029,.02,'z',6);
   }
  }
  // Feed rams and grease seals. The chrome rods travel with the carriage.
  const ram=s*.498;
  cyl(body,iron,ram,1.489,.071,.126,.407);
  cyl(body,amber,ram,1.354,.071,.143,.09);
  pipe(detail,oil,.034,[[ram,1.48,.16],[ram,1.507,.415],[s*.665,1.27,.626],[s*.613,.886,.602],[s*.66,.831,.428]]);
  cyl(detail,brass,s*.632,.838,.518,.053,.113,'z',8);
  // Side guards above the feet, with short yellow wear bars.
  box(body,iron,x,.449,-.194,.234,.221,.758);
  box(detail,amber,s*.917,.476,-.199,.037,.093,.68);
  for(let j=-2;j<=2;j++)box(detail,oil,s*.943,.482,-.2+j*.119,.023,.111,.054);
 }
 slab(body,iron,0,.128,-.785,1.32,.248,.393);
 slab(body,soot,0,1.04,-.733,1.35,1.13,.331);
 for(let j=0;j<6;j++)box(detail,edge,0,.631+j*.144,-.908,1.268,.05,.066);
 for(const x of [-.515,.515])box(detail,rust,x,1.017,-.937,.08,1.01,.083);
 cyl(body,0x493224,0,.033,0,.566,.061,'y',14,.465);
 for(let j=0;j<15;j++){
  const q=j*2.399,r=.452+.062*Math.cos(j*3);
  const chip=new T.IcosahedronGeometry(.071+.033*Math.sin(j*5),0);
  add(detail,chip.scale(1.14,.84,1).rotateY(j).translate(r*Math.sin(q),.072,r*Math.cos(q)),[0x704529,0x9c7049,0x5b5451][j%3]);
 }
 // One 60 cm lane. Roller crowns are flush with the .26 belt surface.
 const lane=side*.5;
 box(body,iron,lane,.139,.766,.753,.188,.446);
 box(body,oil,lane,.218,.77,.59,.068,.46);
 for(let j=0;j<4;j++)cyl(detail,edge,lane,.23,.59+j*.12,.03,.592,'x',8);
 for(const s of [-1,1])box(body,ochre,lane+s*.333,.265,.77,.07,.111,.46);
 box(detail,oil,lane,.143,.993,.638,.116,.006);
 for(let j=-2;j<=2;j++)box(detail,ochre,lane+j*.118,.143,.996,.054,.106,.006,-.4);
 // Structural crown and steel bumper. Diagonal warning bands flank the work lights.
 slab(body,oil,0,1.625,-.044,1.884,.165,1.747);
 slab(body,ochre,0,1.822,-.028,1.948,.336,1.798,.055);
 slab(body,iron,0,2.001,-.037,1.804,.114,1.603,.034);
 for(const s of [-1,1]){
  for(const z of [-.932,.877]){
   box(detail,oil,s*.516,1.816,z,.691,.209,.018);
   for(let j=-2;j<=2;j++)box(detail,ochre,s*.516+j*.129,1.816,z+Math.sign(z)*.013,.067,.186,.013,s*.46);
  }
  for(const z of [-.755,.659]){
   cyl(detail,edge,s*.788,2.062,z,.083,.042,'y',8);
   cyl(detail,steel,s*.788,2.096,z,.044,.038,'y',6);
  }
  for(let j=0;j<6;j++)box(detail,soot,s*.976,1.821,-.566+j*.207,.01,.147,.096);
 }
 // Stamped double chevron on the front service plate.
 box(detail,iron,0,1.816,.881,.277,.227,.023);
 for(const s of [-1,1])for(const y of [1.776,1.861]){
  box(detail,ochre,s*.047,y,.897,.121,.032,.013,s*.49);
 }
 return {body:bake(body),detail:bake(detail),...sharedDrive};
}

// The generator uses the same worn paint, castings and local texture scale.
export const coalParts={bake,add,box,slab,cyl,pipe,rim};
