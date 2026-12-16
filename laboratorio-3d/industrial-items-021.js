import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const itemMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.24});
const steel=0xb9c9d0,dark=0x35434b,light=0xe0e6e8,copper=0xd88a49,wood=0xb98a51,bark=0x795032,rubber=0x30363a;
const builders={};
function define(keys,fn){for(const k of keys.split(' '))builders[k]=fn;}
function build(k,color,lod){
 const parts=[],seg=lod===2?14:8;
 function add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
  if(g.index){const old=g;g=g.toNonIndexed();old.dispose();}
  g.scale(sx,sy,sz);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  const a=new Float32Array(g.attributes.position.count*3),q=new T.Color(c);
  for(let i=0;i<a.length;i+=3){a[i]=q.r;a[i+1]=q.g;a[i+2]=q.b;}
  g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');parts.push(g);
 }
 const B=(w,h,d,x,y,z,c=color,rz=0,ry=0)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,0,ry,rz);
 const C=(r,h,x,y,z,c=color,axis='y',n=seg,r2=r)=>add(new T.CylinderGeometry(r,r2,h,n),c,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
 const R=(r,t,x,y,z,c=color,axis='y')=>add(new T.TorusGeometry(r,t,lod===2?6:4,seg),c,x,y,z,axis==='y'?Math.PI/2:0,axis==='x'?Math.PI/2:0);
 const O=(r,x,y,z,c=color,sx=1,sy=1,sz=1,ry=0)=>add(new T.DodecahedronGeometry(r,0),c,x,y,z,0,ry,0,sx,sy,sz);
 // True hollow cylinder, including inner walls and annular ends.
 function tube(r,t,len,x=0,y=0,z=0,c=color,axis='x',n=seg){
  const shape=new T.Shape();shape.absarc(0,0,r,0,Math.PI*2,false);
  const hole=new T.Path();hole.absarc(0,0,r-t,0,Math.PI*2,true);shape.holes.push(hole);
  const g=new T.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false,curveSegments:Math.max(3,Math.floor(n/2)),steps:1});
  g.translate(0,0,-len/2);add(g,c,x,y,z,axis==='y'?-Math.PI/2:0,axis==='x'?Math.PI/2:0);
 }
 if(!builders[k])throw new Error('Missing cargo visual: '+k);
 builders[k]({B,C,R,O,tube,seg,lod,color,k});
 const g=mergeGeometries(parts,false);for(const p of parts)p.dispose();
 if(!g)throw new Error('Invalid cargo geometry: '+k);
 g.computeBoundingBox();const b=g.boundingBox,dx=b.max.x-b.min.x,dy=b.max.y-b.min.y,dz=b.max.z-b.min.z;
 const s=Math.min(1,.46/Math.hypot(dx,dz),.32/Math.max(dy,.001));
 g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(s,s,s);
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
define('stone coal charcoal copper iron limestone slag',({O,k,color,lod})=>{
 O(.16,0,.13,0,color,1.1,.85,.86,.6);O(.09,-.10,.08,.07,k==='coal'?0x15191b:k==='charcoal'?0x414145:color,1,.8,1,1.2);
 if(lod===2)O(.066,.09,.085,-.085,k==='iron'?0x9eb5c3:k==='copper'?0xe4a46a:color,1,.85,1,2);
});
define('gravel crushed dri quicklime limepowder',({O,k,color,lod})=>{
 const r=k==='limepowder'?.052:k==='gravel'?.077:.088;for(let i=0;i<(lod===2?7:4);i++){const a=i*2.399;O(r,Math.cos(a)*.105,.065+(i%3)*.016,Math.sin(a)*.09,color,1,.78,1,a);}
});
define('wood',({C,B})=>{C(.106,.37,0,.11,0,bark,'x',10);C(.094,.012,-.191,.11,0,wood,'x',10);C(.094,.012,.191,.11,0,wood,'x',10);for(const z of [-.055,.055])B(.31,.018,.013,0,.203,z,0x98683d);});
define('plate cuplate pig steel',({B,k,color})=>{B(.34,.075,.21,0,.065,0,color);B(.29,.038,.17,0,.12,0,color);B(.37,.025,.23,0,.013,0,k==='pig'?0x61686b:color);});
define('bar',({B,color})=>{for(const z of [-.07,.07])B(.39,.085,.085,0,.045,z,color);B(.39,.06,.085,0,.113,0,color);});
define('sheet cusheet steelsheet',({B,color})=>{B(.37,.022,.29,0,.012,0,color);B(.35,.018,.27,.008,.035,-.008,color);B(.33,.015,.25,.014,.053,-.014,color);});
define('brick',({B})=>{B(.31,.125,.18,0,.063,0,0xb66b50);B(.27,.015,.14,0,.133,0,0xc17a60);for(const x of [-.07,.07])B(.044,.009,.065,x,.143,0,0x805044);});
define('gear',({tube,B,lod,color})=>{tube(.133,.077,.065,0,.045,0,color,'y',lod===2?16:10);const n=lod===2?12:8;for(let i=0;i<n;i++){const a=i*Math.PI*2/n;B(.065,.064,.067,Math.cos(a)*.146,.045,Math.sin(a)*.146,color,0,-a);}});
define('wire steelwire',({R,lod,color})=>{for(let i=0;i<(lod===2?4:2);i++)R(.113-i*.017,.013,0,.035+i*.014,0,color);});
define('bolt nail rivet',({C,R,k,lod,color})=>{C(k==='bolt'?.037:.024,.28,0,.048,0,color,'x',8,k==='nail'?.008:undefined);C(k==='bolt'?.071:.059,.045,-.16,.065,0,color,'x',k==='bolt'?6:10);if(k==='bolt')for(let i=0;i<(lod===2?5:3);i++)R(.038,.007,-.09+i*.045,.048,0,dark,'x');});
define('nut washer bearing',({tube,C,k,color,lod})=>{const n=k==='nut'?6:lod===2?16:10;tube(.15,k==='washer'?.054:k==='bearing'?.042:.072,k==='washer'?.025:.095,0,.05,0,color,'y',n);if(k==='bearing'){tube(.081,.024,.095,0,.05,0,light,'y',n);for(let i=0;i<(lod===2?8:4);i++){const a=i*2*Math.PI/(lod===2?8:4);C(.022,.063,.095*Math.cos(a),.05,.095*Math.sin(a),dark,'y',6);}}});
define('staple',({B,color})=>{B(.30,.035,.045,0,.05,-.09,color);for(const x of [-.13,.13])B(.038,.035,.18,x,.05,0,color);});
define('spring',({R,lod,color})=>{const n=lod===2?6:4;for(let i=0;i<n;i++)R(.078,.014,-.15+i*.30/(n-1),.095,0,color,'x');});
define('steelpipe copperpipe',({tube,color,k,lod})=>{
 tube(.086,.018,.38,0,.10,0,color);
 for(const x of [-.145,.145])tube(.103,.019,.037,x,.10,0,k==='steelpipe'?steel:0xe8a26c,'x',8);
 if(lod===2)tube(.092,.008,.034,0,.10,0,k==='steelpipe'?0x158d99:dark,'x',8);
});
define('terminal',({tube,B,color})=>{tube(.076,.035,.025,-.1,.035,0,color,'y',10);B(.19,.045,.09,.05,.035,0,color);B(.07,.075,.09,.13,.052,0,dark);});
define('coil',({C,R,lod})=>{C(.073,.28,0,.10,0,dark,'x');const n=lod===2?8:4;for(let i=0;i<n;i++)R(.093,.016,-.12+i*.24/(n-1),.11,0,copper,'x');for(const x of [-.16,.16])C(.115,.028,x,.11,0,steel,'x');});
define('plank woodbeam plywood woodpanel',({B,k,color})=>{if(k==='woodbeam'){B(.39,.13,.13,0,.065,0,color);B(.37,.012,.025,0,.135,.035,bark);}else if(k==='plank'){B(.39,.05,.14,0,.025,0,color);B(.32,.006,.012,0,.053,.03,bark);}else{B(.36,.041,.28,0,.024,0,color);if(k==='plywood')for(const z of [-.141,.141])B(.36,.012,.008,0,.025,z,bark);else for(const z of [-.07,0,.07])B(.35,.007,.008,0,.05,z,bark);}});
define('woodspool',({C})=>{C(.065,.22,0,.14,0,wood,'x');for(const x of [-.13,.13]){C(.13,.04,x,.14,0,wood,'x',12);C(.038,.043,x,.14,0,bark,'x',8);}});
define('crate reinforcedcrate industrialcrate',({B,k,color,lod})=>{B(.31,.20,.27,0,.12,0,color);B(.33,.025,.29,0,.022,0,bark);for(const z of [-.143,.143]){B(.34,.027,.022,0,.225,z,bark);B(.34,.027,.022,0,.045,z,bark);for(const x of [-.15,.15])B(.035,.21,.028,x,.13,z,k==='reinforcedcrate'?steel:bark);}if(k==='industrialcrate')B(.34,.04,.30,0,.24,0,steel);else if(k==='reinforcedcrate')for(const z of [-.145,.145])B(.28,.024,.025,0,.13,z,steel,.45);else if(lod===2)for(const z of [-.137,.137])for(const x of [-.07,.07])B(.008,.17,.009,x,.13,z,bark);});
define('pallet',({B})=>{for(const z of [-.105,0,.105])B(.37,.048,.055,0,.025,z,bark);for(const x of [-.15,-.075,0,.075,.15])B(.056,.035,.31,x,.066,0,wood);});
define('beam',({B,color})=>{B(.40,.025,.15,0,.025,0,color);B(.40,.025,.15,0,.14,0,color);B(.40,.10,.035,0,.083,0,color);});
define('structure chassis',({B,k,color})=>{const wide=k==='chassis'?.22:.28;for(const z of [-wide/2,wide/2])B(.41,.055,.048,0,.07,z,color);for(const x of [-.18,0,.18])B(.047,.05,wide,x,.07,0,color);if(k==='structure')for(const x of [-.18,.18])for(const z of [-wide/2,wide/2])B(.045,.21,.045,x,.17,z,color);else for(const z of [-wide/2,wide/2])B(.12,.025,.063,.07,.105,z,dark);});
define('housing',({B,tube,color})=>{B(.30,.17,.23,0,.09,0,color);tube(.09,.03,.08,.17,.10,0,dark);B(.34,.032,.27,0,.018,0,dark);});
define('shaft piston',({C,k,color})=>{C(.035,.39,0,.055,0,color,'x');if(k==='piston'){C(.10,.105,-.13,.105,0,color,'x');C(.105,.025,-.18,.105,0,dark,'x');}else for(const x of [-.12,.12])C(.065,.065,x,.067,0,steel,'x');});
define('gearbox',({B,C,color})=>{B(.28,.19,.25,0,.10,0,color);C(.10,.06,.16,.105,0,steel,'x');C(.04,.1,.22,.105,0,dark,'x');B(.24,.035,.21,0,.21,0,dark);});
define('industrialvalve',({tube,C,R,B,lod})=>{
 const paint=0x148a95,red=0xe74432;
 tube(.067,.019,.359,0,.09,0,steel);
 for(const x of [-.149,.149])tube(.093,.037,.039,x,.09,0,paint,'x',10);
 C(.086,.11,0,.113,0,paint,'y',10);
 C(.073,.037,0,.18,0,steel,'y',8);
 C(.024,.094,0,.228,0,copper,'y',8);
 R(.103,.014,0,.277,0,red);
 B(.201,.016,.018,0,.277,0,red);B(.018,.016,.201,0,.277,0,red);
 if(lod===2)C(.026,.028,0,.283,0,steel,'y',6);
});
define('motor dieselengine',({B,C,k,color,lod})=>{if(k==='motor'){C(.10,.25,0,.12,0,color,'x');for(const x of [-.145,.145])C(.11,.035,x,.12,0,dark,'x');C(.031,.11,.20,.12,0,steel,'x');B(.23,.035,.21,0,.025,0,dark);B(.09,.065,.09,0,.25,0,0x546b72);}else{B(.32,.17,.23,0,.10,0,color);B(.27,.08,.20,0,.22,0,dark);for(const x of [-.09,0,.09])B(.065,.035,.18,x,.28,0,steel);C(.078,.065,.18,.105,0,steel,'x');B(.28,.035,.07,0,.10,.14,dark);}});
define('tire',({tube,B,lod})=>{tube(.16,.062,.13,0,.09,0,rubber,'y',lod===2?18:10);const n=lod===2?14:8;for(let i=0;i<n;i++){const a=i*2*Math.PI/n;B(.035,.10,.035,.154*Math.cos(a),.09,.154*Math.sin(a),0x252a2d,0,-a);}});
define('truckcab',({B,color})=>{B(.31,.15,.29,0,.08,0,color);B(.22,.14,.28,-.035,.22,0,color);B(.02,.09,.23,.079,.235,0,0x344e5a);for(const z of [-.145,.145])B(.15,.085,.012,-.035,.235,z,0x344e5a);B(.29,.03,.30,0,.025,0,dark);for(const z of [-.10,.10])B(.015,.04,.05,.16,.10,z,light);});
define('rubber',({B,lod})=>{
 for(let i=0;i<3;i++)B(.312,.055,.234,0,.029+i*.06,0,i===1?0x3d464b:rubber,0,(i-1)*.044);
 for(const x of [-.091,.091])B(.026,.189,.258,x,.093,0,0x151c21);
 if(lod===2){B(.096,.009,.073,0,.181,.029,light);B(.067,.005,.022,0,.189,.029,0x148a95);}
});
define('oil',({C,B,lod})=>{
 C(.113,.279,0,.141,0,0x292b30,'y',12);
 C(.115,.074,0,.144,0,0xe49c24,'y',12);
 for(const y of [.014,.092,.194,.277])C(.119,.016,0,y,0,dark,'y',12);
 C(.098,.012,0,.285,0,0x25292f,'y',12);
 C(.024,.017,.047,.299,0,steel,'y',8);
 if(lod===2)for(const z of [-.118,.118])B(.051,.051,.006,0,.144,z,0x22242b,Math.PI/4);
});
export const ITEM_KEYS=Object.freeze(Object.keys(builders));
export function createItemCatalog(items){
 const missing=Object.keys(items).filter(k=>!builders[k]);
 if(missing.length)throw new Error('Missing industrial items: '+missing.join(', '));
 const models=Object.create(null);
 for(const [k,v] of Object.entries(items))models[k]=[build(k,v[1],1),build(k,v[1],2)];
 return {keys:Object.keys(models),get:(k,lod=2)=>models[k]?.[lod>=2?1:0]};
}
