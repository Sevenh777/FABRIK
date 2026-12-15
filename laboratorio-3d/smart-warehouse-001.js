// FABRIK · Armazém Inteligente. Dimensions in map cells, +Z is the front.
// The shell and raised lettering are baked once per layout, never per frame.
import * as T from 'three';
import {smartLayout} from './fabrik-regiao-038.js?v=038';
import {industrialBox} from './industrial-finish-001.js?v=001';

const ink=0x181b20,black=0x0d1115,iron=0x36383d,dark=0x282c32,panel=0x55565c,
 steel=0x83858a,bright=0xb9bab9,edge=0x9c9b9a,ochre=0xa55c0d,gold=0xf7a515,
 yellow=0xffbe26,glass=0x4f6375,light=0xffbb28,white=0xfffbe8;
const shell=new T.MeshStandardMaterial({vertexColors:true,metalness:.36,roughness:.57,flatShading:true});
const enamel=new T.MeshBasicMaterial({vertexColors:true});
const lit=new T.MeshStandardMaterial({vertexColors:true,metalness:.13,roughness:.45,emissive:0xff8a08,emissiveIntensity:1.35});
const sleeping=new T.MeshStandardMaterial({color:0x6b4825,metalness:.26,roughness:.6});
const lens=hex=>new T.MeshBasicMaterial({color:hex});
const lamp={off:lens(0x343c3e),waiting:lens(0xf9bc43),sending:lens(0x90f849),blocked:lens(0xff5030)};
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,12);
const cache=new Map(),ghosts=new Map();
function group(parent,x=0,y=0,z=0,angle=0){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);return g;
}
function part(parent,geo,x,y,z,color,layer='body'){
 const mesh=new T.Mesh(geo,shell);mesh.position.set(x,y,z);mesh.userData={color,layer};parent.add(mesh);return mesh;
}
function box(parent,x,y,z,w,h,d,color,bevel=false,layer='body'){
 const o=part(parent,bevel?industrialBox(w,h,d)||cube:cube,x,y,z,color,layer);
 o.scale.set(w,h,d);return o;
}
function tube(p,x,y,z,r,h,color,axis='y'){
 const o=part(p,cylinder,x,y,z,color);o.scale.set(r,h,r);
 if(axis==='x')o.rotation.z=Math.PI/2;else if(axis==='z')o.rotation.x=Math.PI/2;
 return o;
}
// Flat steel plates with clipped upper corners, readable from oblique angles.
function plaque(p,x,y,z,w,h,cut,depth,color){
 const a=w/2,b=h/2,s=new T.Shape();
 s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b-cut);s.lineTo(a-cut,b);
 s.lineTo(-a+cut,b);s.lineTo(-a,b-cut);s.closePath();
 return part(p,new T.ExtrudeGeometry(s,{depth,steps:1,bevelEnabled:false}),x,y,z,color);
}
function stroke(p,x,y,z,x2,y2,width,color,layer='body'){
 const o=box(p,(x+x2)/2,(y+y2)/2,z,Math.hypot(x2-x,y2-y)+width*.4,width,.012,color,false,layer);
 o.rotation.z=Math.atan2(y2-y,x2-x);return o;
}
function glyph(p,x,y,z,points,w,h,c,layer){
 const s=new T.Shape();points.forEach(([u,v],j)=>s[j?'lineTo':'moveTo'](u*w,v*h));s.closePath();
 return part(p,new T.ShapeGeometry(s),x,y,z,c,layer);
}
const letters={
 E:[[0,0],[1,0],[1,.19],[.25,.19],[.25,.41],[.9,.41],[.9,.59],[.25,.59],[.25,.81],[1,.81],[1,1],[0,1]],
 S:[[0,0],[.83,0],[1,.14],[1,.47],[.82,.59],[.26,.59],[.26,.81],[1,.81],[1,1],[.17,1],[0,.86],[0,.53],[.18,.41],[.74,.41],[.74,.19],[0,.19]],
 1:[[.08,0],[.94,0],[.94,.18],[.65,.18],[.65,1],[.42,1],[.07,.82],[.07,.62],[.38,.75],[.38,.18],[.08,.18]],
 2:[[0,0],[1,0],[1,.19],[.26,.19],[.26,.33],[.86,.5],[1,.62],[1,.84],[.82,1],[.16,1],[0,.86],[0,.7],[.26,.7],[.26,.81],[.74,.81],[.74,.64],[.12,.46],[0,.36]],
 3:[[0,0],[.83,0],[1,.14],[1,.41],[.85,.5],[1,.6],[1,.86],[.83,1],[0,1],[0,.81],[.74,.81],[.74,.59],[.2,.59],[.2,.41],[.74,.41],[.74,.19],[0,.19]]
};
function bake(root){
 root.updateMatrixWorld(true);
 const blocks=new Map(),mat=new T.Matrix3(),v=new T.Vector3(),tint=new T.Color();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const {layer,color}=o.userData;
  if(!blocks.has(layer))blocks.set(layer,{p:[],n:[],c:[],ix:[]});
  const b=blocks.get(layer),base=b.p.length/3,g=o.geometry,a=g.attributes;
  mat.getNormalMatrix(o.matrixWorld);tint.setHex(color);
  for(let j=0;j<a.position.count;j++){
   v.fromBufferAttribute(a.position,j).applyMatrix4(o.matrixWorld);b.p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(a.normal,j).applyNormalMatrix(mat);b.n.push(v.x,v.y,v.z);
   b.c.push(tint.r,tint.g,tint.b);
  }
  for(let j=0;j<(g.index?g.index.count:a.position.count);j++)b.ix.push(base+(g.index?g.index.getX(j):j));
 });
 const result=new T.Group();
 for(const [layer,b] of blocks){
  const g=new T.BufferGeometry();
  for(const [k,a] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
  g.setIndex(b.ix);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,layer==='body'?shell:layer==='type'?enamel:layer==='gold'?lit:lamp.off);
  mesh.name='wh:'+layer;result.add(mesh);
 }
 return result;
}
function buildBay(root,q,j,output){
 const wall=output?1:(q.d+2)%4;
 const port=group(root,q.x-1.5,0,q.z-1.5,[Math.PI/2,0,-Math.PI/2,Math.PI][wall]);
 // Short sill and rollers meet the existing belts exactly at Y=.26.
 box(port,0,.135,.21,.86,.19,.55,dark,true);
 box(port,0,.235,.24,.67,.044,.52,ink);
 for(const z of [.08,.19,.30,.41])box(port,0,.252,z,.60,.016,.038,steel);
 box(port,0,.46,.114,.76,.45,.04,black);
 for(const x of [-.406,.406]){
  box(port,x,.36,.285,.095,.60,.407,ochre,true);
  box(port,x,.40,.476,.088,.49,.044,gold);
  box(port,x,.145,.415,.11,.19,.163,iron,true);
  box(port,x,.31,.469,.11,.065,.05,yellow);
 }
 box(port,0,.637,.278,.915,.08,.389,gold,true);
 plaque(port,0,.91,.11,.925,.515,.088,.335,steel);
 plaque(port,0,.91,.443,.882,.49,.078,.043,gold);
 plaque(port,0,.915,.484,.777,.383,.048,.009,black);
 const text=(output?'S':'E')+(j+1);
 for(let k=0;k<2;k++)glyph(port,-.224+k*.25,.828,.496,letters[text[k]],.197,.245,white,'type');
 const target=output?'lane'+j:'power';
 const arrow=group(port,0,.708,.499);
 arrow.rotation.z=output?Math.PI:0;
 glyph(arrow,0,0,0,[[-.5,0],[-.21,0],[-.21,.56],[.21,.56],[.21,0],[.5,0],[0,-.52]],.188,.166,white,target);
 for(const x of [-.345,.345])tube(port,x,.894,.494,.016,.009,steel,'z');
 box(port,0,1.191,.23,.78,.115,.33,iron,true).rotation.x=.36;
 box(port,0,1.207,.295,.626,.036,.122,light,false,'gold').rotation.x=.36;
 box(port,0,1.17,.418,.70,.038,.06,yellow);
}
function vent(p,x,y,z,w,h){
 box(p,x,y,z,w,h,.05,steel,true);
 box(p,x,y,z+.028,w-.052,h-.043,.025,black);
 for(let j=0;j<4;j++)box(p,x,y-h*.32+j*h*.215,z+.05,w-.082,.027,.037,iron).rotation.x=.23;
}
function lightBar(p,x,y,z,w,h){
 box(p,x,y,z,w+.116,h+.126,.083,iron,true);
 box(p,x,y,z+.05,w+.055,h+.06,.048,ochre);
 box(p,x,y,z+.08,w,h,.03,light,false,'gold');
}
function facade(p){
 // The service shutter uses the fourth column, separate from all three lanes.
 const door=group(p,-1.41,0,1.66);
 box(door,0,.698,0,.91,1.276,.14,ink,true);
 for(let j=0;j<7;j++)box(door,0,.345+j*.137,.078,.725,.119,.055,j%2?steel:edge);
 for(const x of [-.407,.407])box(door,x,.68,.092,.076,1.19,.098,dark,true);
 box(door,0,.191,.084,.745,.137,.061,ink);
 for(let j=-2;j<=2;j++)box(door,j*.144,.19,.117,.073,.147,.009,gold).rotation.z=-.47;
 box(door,0,.086,.18,.923,.09,.304,steel,true);
 box(door,0,1.268,.082,.90,.082,.14,steel,true);
 lightBar(door,0,1.411,.043,.668,.09);
 box(door,.421,1.066,.15,.157,.217,.102,ochre,true);
 box(door,.421,1.066,.208,.108,.14,.029,white,false,'power');
 const sign=group(p,-.08,1.775,1.753);
 sign.scale.set(1.04,.92,1.0);
 plaque(sign,0,0,0,1.36,.76,.144,.092,bright);
 plaque(sign,0,0,.091,1.272,.68,.127,.039,iron);
 plaque(sign,0,0,.129,1.197,.619,.111,.016,dark);
 for(const x of [-.56,.56])for(const y of [-.258,.178])tube(sign,x,y,.15,.019,.022,steel,'z');
 const outline=[[0,.239],[.234,.12],[.234,-.126],[0,-.242],[-.234,-.126],[-.234,.12],[0,.239]];
 for(const [a,b] of [...outline.slice(1).map((v,j)=>[outline[j],v]),[[-.234,.12],[0,.006]],[[0,.006],[.234,.12]],[[0,.006],[0,-.242]],[[-.111,.177],[.116,.064]],[[.116,.064],[.116,-.025]]])
  stroke(sign,...a,.155,...b,.031,light,'gold');
 lightBar(p,.286,1.319,1.72,2.322,.088);
 for(const x of [-.561,.165,.88])box(p,x,1.319,1.819,.033,.135,.042,ochre);
 vent(p,-1.304,1.812,1.719,.524,.368);
 const power=group(p,1.21,1.797,1.745);
 box(power,0,0,0,.648,.633,.088,edge,true);box(power,0,0,.05,.549,.545,.04,ink,true);
 glyph(power,-.151,-.22,.076,[[.48,1],[.94,1],[.61,.61],[1,.61],[.21,0],[.4,.448],[.03,.448]],.305,.445,light,'gold');
 for(const x of [-.87,.73])box(p,x,1.753,1.735,.055,.645,.063,steel);
}
function wallDetails(p,ports){
 for(let j=0;j<3;j++){
  const x=(j-1)*1.018;
  if(j===1)vent(p,x,1.712,1.704,.65,.30);
  else lightBar(p,x,1.718,1.71,.598,.125);
 }
 for(const x of [-1.53,-.512,.512,1.53]){
  box(p,x,1.70,1.727,.077,.865,.07,edge);
  box(p,x,2.008,1.762,.112,.297,.08,gold,true);
 }
 box(p,0,1.34,1.706,3.325,.076,.083,dark);
 if(!ports){
  box(p,0,.634,1.599,3.367,1.09,.218,iron,true);
  for(const x of [-1.21,-.403,.403,1.21]){
   box(p,x,.675,1.718,.696,.889,.055,panel,true);
   for(const y of [.42,.63,.84])box(p,x,y,1.752,.606,.023,.024,dark);
  }
  box(p,0,.24,1.756,3.41,.088,.042,gold);
 }
}
function buildRoof(p){
 // Sloped eaves, raised yellow bands and interlocking graphite roof slats.
 box(p,0,2.034,0,3.55,.154,3.55,dark,true);
 box(p,0,2.186,0,3.103,.212,3.103,iron,true);
 for(let j=0;j<10;j++)box(p,0,2.302,(j-4.5)*.304,3.08,.066,.291,j%3?panel:0x636368);
 for(let j=0;j<4;j++){
  const side=group(p,0,0,0,j*Math.PI/2);
  box(side,0,2.204,1.652,3.36,.148,.358,steel,true).rotation.x=.718;
  for(const x of [-1.49,-.43,.43,1.49])box(side,x,2.249,1.69,.016,.032,.34,dark).rotation.x=.718;
  box(side,0,2.089,1.79,3.49,.094,.055,iron);
  if(j%2===1)for(const x of [-.512,.512]){
   box(side,x,2.25,1.69,.124,.092,.391,gold,true).rotation.x=.718;
   box(side,x,2.068,1.829,.122,.207,.082,gold,true);
   box(side,x,1.861,1.758,.121,.251,.076,ochre,true);
  }
 }
 for(const x of [-1.214,1.214]){
  box(p,x,2.371,0,.215,.112,3.112,gold,true);
  for(const z of [-1,1]){
   box(p,x,2.262,z*1.666,.225,.128,.426,yellow,true).rotation.x=z*.722;
   box(p,x,2.121,z*1.835,.245,.151,.098,ochre,true);
   box(p,x,2.112,z*1.884,.21,.104,.032,gold);
   for(const dx of [-.067,.067])tube(p,x+dx,2.432,z*1.368,.018,.018,dark);
  }
  const sky=group(p,x*.728,2.382,.31);
  box(sky,0,0,0,.63,.11,1.138,edge,true);
  box(sky,0,.061,0,.539,.039,.991,dark);
  for(const dx of [-.123,.123])for(const dz of [-.214,.214]){
   box(sky,dx,.088,dz,.229,.023,.39,glass);
   box(sky,dx,.102,dz-.135,.205,.007,.033,0x718091);
  }
  box(sky,0,.09,0,.029,.046,.91,edge);
  box(sky,0,.09,0,.542,.041,.03,edge);
  for(const dz of [-.522,.522])box(sky,0,.061,dz,.603,.067,.14,steel).rotation.x=Math.sign(dz)*.38;
 }
 for(const z of [-1.19,-.901]){
  tube(p,0,2.427,z,.058,2.66,iron,'x');
  for(const x of [-1.19,-.76,.76,1.19])tube(p,x,2.427,z,.079,.101,edge,'x');
 }
 for(const x of [-1.68,1.68])for(const z of [-1.68,1.68]){
  box(p,x,2.222,z,.244,.169,.239,iron,true);
  tube(p,x,2.312,z,.029,.015,steel);
 }
 const unit=group(p,0,2.335,-.912);
 box(unit,0,.259,0,.945,.50,.84,dark,true);box(unit,0,.508,0,.991,.079,.895,edge,true);
 for(const x of [-.431,.431])for(const z of [-.393,.393]){
  box(unit,x,.294,z,.115,.532,.111,steel,true);
  tube(unit,x,.565,z,.027,.017,ink);
 }
 lightBar(unit,0,.248,.406,.493,.112);
 for(const x of [-1,1]){
  const side=group(unit,0,.235,0,x*Math.PI/2);lightBar(side,0,0,.454,.316,.085);
 }
 tube(unit,0,.55,0,.385,.026,iron);tube(unit,0,.569,0,.332,.014,black);
 for(const z of [-.342,.342])box(unit,0,.563,z,.451,.027,.038,steel);
}
function makeRotor(){
 const p=new T.Group();
 for(let j=0;j<6;j++){
  const blade=group(p,0,0,0,j*Math.PI/3);
  box(blade,.169,0,0,.24,.024,.089,steel).rotation.y=.259;
 }
 tube(p,0,.006,0,.089,.05,edge);tube(p,0,.035,0,.044,.018,iron);
 return bake(p);
}
function prefab(opposite){
 const p=new T.Group();
 box(p,0,.07,0,3.977,.121,3.977,steel,true);
 box(p,0,.661,0,3.14,1.123,3.14,dark,true);
 box(p,0,1.623,0,3.397,.94,3.397,panel,true);
 box(p,0,1.218,0,3.461,.119,3.461,steel,true);
 for(const x of [-1,1])for(const z of [-1,1]){
  const post=group(p,x*1.711,0,z*1.711);
  box(post,0,1.585,0,.182,1.011,.177,iron,true);
  box(post,0,1.652,0,.133,.932,.212,steel,true);
  box(post,0,1.652,0,.212,.932,.137,steel,true);
  box(post,0,.716,0,.207,1.195,.207,steel,true);
  box(post,0,1.268,0,.247,.154,.247,edge,true);
  box(post,0,.32,0,.232,.078,.23,gold);
  box(post,0,.201,0,.252,.159,.252,dark,true);
  box(post,0,2.104,0,.224,.184,.219,iron,true);
  for(const y of [.192,.951,1.285,1.614,2.092])tube(post,0,y,.12*z,.024,.019,dark,'z');
 }
 facade(p);wallDetails(group(p,0,0,0,-Math.PI/2),!opposite);
 wallDetails(group(p,0,0,0,Math.PI),opposite);
 wallDetails(group(p,0,0,0,Math.PI/2),false);
 const layout=smartLayout(1,opposite);
 layout.inputs.forEach((q,j)=>buildBay(p,q,j,false));
 layout.outputs.forEach((q,j)=>buildBay(p,q,j,true));
 buildRoof(p);
 const full=bake(p),fan=makeRotor();fan.name='wh:fan';fan.position.set(0,2.94,-.912);full.add(fan);
 const simple=new T.Group();
 box(simple,0,1.11,0,3.67,2.22,3.67,panel);
 box(simple,0,2.251,0,3.54,.129,3.54,steel);
 for(const x of [-1.204,1.204])box(simple,x,2.339,0,.22,.079,3.61,gold);
 box(simple,0,2.543,-.91,.961,.453,.873,dark);
 for(const q of [...layout.inputs,...layout.outputs]){
  const g=group(simple,q.x-1.5,0,q.z-1.5,[Math.PI/2,0,-Math.PI/2,Math.PI][layout.inputs.includes(q)?(q.d+2)%4:q.d]);
  box(g,0,.563,.332,.88,1.074,.288,gold);
  box(g,0,.522,.476,.688,.777,.026,ink);
 }
 const far=bake(simple);
 return {full,far};
}
function ghostMaterial(mat){
 if(!ghosts.has(mat)){const copy=mat.clone();copy.transparent=true;copy.opacity=.54;copy.depthWrite=false;ghosts.set(mat,copy);}
 return ghosts.get(mat);
}
export function makeSmartWarehouse(m,mode='map'){
 const opposite=!!m.flip;
 if(!cache.has(opposite))cache.set(opposite,prefab(opposite));
 const parts=cache.get(opposite),root=new T.Group(),full=parts.full.clone(true);
 root.rotation.y=[Math.PI/2,0,-Math.PI/2,Math.PI][m.dir];
 const item={type:'smartwarehouse',machine:m,root,full,fan:full.getObjectByName('wh:fan'),
  lights:full.getObjectByName('wh:gold'),power:full.getObjectByName('wh:power'),
  lanes:[0,1,2].map(j=>full.getObjectByName('wh:lane'+j))};
 root.add(full);
 if(mode==='map'){item.far=parts.far.clone(true);item.far.visible=false;root.add(item.far);}
 updateSmartWarehouse(item,0,true,0);
 if(mode==='preview')full.traverse(o=>{if(o.isMesh)o.material=ghostMaterial(o.material);});
 return item;
}
export function updateSmartWarehouse(a,dt,playing,distance){
 if(a.far){a.far.visible=distance>48;a.full.visible=!a.far.visible;if(a.far.visible)return;}
 const m=a.machine,on=!!m.electricOn;
 a.lights.material=on?lit:sleeping;
 a.power.material=on?lamp.sending:lamp.blocked;
 if(on&&playing&&distance<30)a.fan.rotation.y+=dt*3.6;
 for(let j=0;j<3;j++){
  const state=m.outputState?.[j]||'off';
  a.lanes[j].material=on?lamp[state]||lamp.off:lamp.off;
 }
}
