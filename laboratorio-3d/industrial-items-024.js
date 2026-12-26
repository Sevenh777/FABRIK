import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const itemMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.29});
const steel=0xb9c9d0,dark=0x35434b,light=0xe0e6e8,copper=0xd88a49,wood=0xb98a51,bark=0x795032,rubber=0x30363a;
const builders={};
// Vehicle parts share the catalog's baked colours, footprint and two LODs.
define('motoFrame',({add,C,lod})=>{
 for(const side of [-1,1]){
  const z=side*.054;
  const points=[[-.18,.17,z],[-.058,.15,z],[.154,.192,z*.44],[.064,.015,z],[-.066,.015,z]];
  for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[4,1],[0,4],[1,3]]){
   const from=new T.Vector3(...points[a]),to=new T.Vector3(...points[b]),v=to.clone().sub(from);
   const g=new T.CylinderGeometry(.013,.013,v.length(),lod===2?7:4);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
   const mid=from.lerp(to,.5);add(g,a===1?0xe58332:steel,mid.x,mid.y,mid.z);
  }
 }
 for(const [x,y] of [[-.18,.17],[-.066,.015],[.064,.015]])C(.019,.134,x,y,0,dark,'z',6);
 C(.029,.088,.154,.188,0,dark);
});
define('compactEngine',({B,C,lod})=>{
 B(.23,.112,.17,0,.068,0,dark);
 for(const z of [-.093,.093]){
  C(.073,.045,-.043,.077,z,steel,'z');
  C(.039,.058,-.043,.077,z,dark,'z');
  C(.042,.043,.06,.073,z,0xab864e,'z');
 }
 B(.128,.123,.114,-.021,.175,0,dark);
 const n=lod===2?6:3;
 for(let j=0;j<n;j++)B(.17,.011,.147,-.021,.131+j*.107/n,0,steel);
 B(.164,.045,.142,-.021,.254,0,0x58646d);
 for(const x of [-.08,.04])C(.012,.02,x,.28,0,light,'y',6);
 C(.022,.093,.086,.203,0,copper,'x');
});
define('tire',({tube,B,R,lod})=>{
 const n=lod===2?18:10;
 tube(.147,.052,.093,0,.062,0,rubber,'y',n);
 R(.108,.01,0,.109,0,0x20262b);
 for(let j=0;j<n;j++)for(const side of [-1,1]){
  const a=(j+side*.13)*Math.PI*2/n;
  B(.024,.049,.68/n,.148*Math.cos(a),.062+side*.025,.148*Math.sin(a),0x1b2024,0,-a+side*.24);
 }
});
define('wheel',({tube,B,C,lod})=>{
 tube(.159,.016,.066,0,.043,0,steel,'y',lod===2?20:10);
 tube(.16,.009,.011,0,.077,0,light,'y');
 const n=lod===2?8:4;
 for(let j=0;j<n;j++)B(.295,.013,.009,0,.05,0,steel,0,j*Math.PI/n);
 C(.047,.094,0,.051,0,dark);tube(.038,.017,.026,0,.102,0,steel,'y');
});
define('suspension',({add,C,R,lod})=>{
 C(.036,.139,0,.106,0,dark);C(.019,.15,0,.214,0,light);
 for(const y of [.064,.246])C(.066,.017,0,y,0,steel);
 for(const y of [.028,.284])R(.022,.01,0,y,0,dark,'z');
 const points=Array.from({length:61},(_,i)=>new T.Vector3(.052*Math.cos(i*Math.PI/5),.074+i*.0027,.052*Math.sin(i*Math.PI/5)));
 add(new T.TubeGeometry(new T.CatmullRomCurve3(points),lod===2?60:36,.009,lod===2?5:3,false),0xf79519);
});
define('gearbox',({B,C,lod})=>{
 B(.267,.083,.166,0,.046,0,dark);
 for(const [x,r,n,col] of [[-.057,.066,12,steel],[.072,.05,9,0xe7ab53]]){
  C(r+.024,.085,x,.055,0,0x526774);
  C(r,.034,x,.119,0,col);
  if(lod===2)for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n+(x>0?.17:0);
   B(.019,.034,.016,r*Math.cos(a)+x,.119,r*Math.sin(a),col,0,-a);
  }
  C(.03,.018,x,.144,0,dark);C(.016,.043,x,.164,0,light,'y',6);
 }
});
define('fuelTank',({add,B,C,lod})=>{
 const g=new T.SphereGeometry(1,lod===2?16:9,lod===2?10:6);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*(1+.32*p.getX(i)));
 g.computeVertexNormals();add(g,0xbe4129,0,.105,0,0,0,0,.166,.095,.105);
 B(.235,.022,.139,0,.034,0,dark);
 C(.045,.021,.046,.198,0,steel);C(.031,.012,.046,.215,0,dark);
 C(.014,.05,-.095,.033,0,copper);C(.011,.074,-.121,.014,0,copper,'x');
});
define('compactBattery',({B,C})=>{
 B(.224,.147,.139,0,.08,0,dark);B(.236,.031,.15,0,.16,0,0x1c2632);
 B(.155,.063,.009,0,.087,.071,0xe3a82a);
 for(const x of [-.077,.077])C(.022,.04,x,.19,0,x<0?0xcf3422:steel);
});
define('wiringKit',({B,add,lod})=>{
 B(.119,.094,.154,-.092,.055,0,dark);
 for(let j=0;j<5;j++)B(.01,.025,.134,-.136+j*.022,.111,0,steel);
 for(const [j,col] of [0xe2472b,0xe6b635,0x247c97,0x263038].entries()){
  const z=(j-1.5)*.04;
  const points=[[-.046,.06,z*.76],[.038,.09,z],[.068,.028,z*1.6],[.13,.04,z*1.6]];
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),lod===2?12:5,.01,4),col);
  B(.05,.043,.041,.143,.042,z*1.6,light);B(.016,.02,.023,.173,.042,z*1.6,copper);
 }
});
function define(keys,fn){for(const k of keys.split(' '))builders[k]=fn;}
function build(k,color,lod){
 const parts=[],seg=lod===2?12:8;
 function add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
  if(g.index){const old=g;g=g.toNonIndexed();old.dispose();}
  g.scale(sx,sy,sz);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  const a=new Float32Array(g.attributes.position.count*3),q=new T.Color(c);
  // Bake underside shading and edge contrast once, shared by all instances.
  const normal=g.attributes.normal;
  for(let i=0;i<normal.count;i++){
   const ny=normal.getY(i),v=.81+.23*ny+.075*normal.getX(i);
   const edge=.024*Math.max(0,ny);
   a.set([q.r*v+edge,q.g*v+edge,q.b*v+edge],3*i);
  }
  g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');parts.push(g);
 }
 const B=(w,h,d,x,y,z,c=color,rz=0,ry=0)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,0,ry,rz);
 const C=(r,h,x,y,z,c=color,axis='y',n=seg,r2=r)=>add(new T.CylinderGeometry(r,r2,h,n),c,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
 const R=(r,t,x,y,z,c=color,axis='y')=>add(new T.TorusGeometry(r,t,lod===2?4:3,seg),c,x,y,z,axis==='y'?Math.PI/2:0,axis==='x'?Math.PI/2:0);
 const O=(r,x,y,z,c=color,sx=1,sy=1,sz=1,ry=0)=>add(new T.DodecahedronGeometry(r,0),c,x,y,z,0,ry,0,sx,sy,sz);
 // True hollow cylinder, including inner walls and annular ends.
 function tube(r,t,len,x=0,y=0,z=0,c=color,axis='x',n=seg){
  const shape=new T.Shape();shape.absarc(0,0,r,0,Math.PI*2,false);
  const hole=new T.Path();hole.absarc(0,0,r-t,0,Math.PI*2,true);shape.holes.push(hole);
  const g=new T.ExtrudeGeometry(shape,{depth:len,bevelEnabled:false,curveSegments:Math.max(3,Math.floor(n/2)),steps:1});
  g.translate(0,0,-len/2);add(g,c,x,y,z,axis==='y'?-Math.PI/2:0,axis==='x'?Math.PI/2:0);
 }
 if(!builders[k])throw new Error('Missing cargo visual: '+k);
 builders[k]({add,B,C,R,O,tube,seg,lod,color,k});
 const g=mergeGeometries(parts,false);for(const p of parts)p.dispose();
 if(!g)throw new Error('Invalid cargo geometry: '+k);
 g.computeBoundingBox();const b=g.boundingBox,dx=b.max.x-b.min.x,dy=b.max.y-b.min.y,dz=b.max.z-b.min.z;
 const s=Math.min(1,.46/Math.hypot(dx,dz),.32/Math.max(dy,.001));
 g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(s,s,s);
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
define('stone coal charcoal copper iron limestone slag',({O,k,color,lod,add})=>{
 const vein=({iron:0xaccbda,copper:0xf49752,coal:0x475261,slag:0xb67a52,limestone:0xffedc5})[k];
 if(k==='charcoal'){
  for(let i=-1;i<=1;i++)add(new T.CylinderGeometry(.06,.068,.29,5),i?0x383737:0x595755,0,i?.065:.14,i*.077,0,i*.16,1.52);
  return;
 }
 O(.155,-.036,.12,0,vein?new T.Color(color).multiplyScalar(.57):color,1.08,.91,.93,.6);
 O(.102,.091,.08,.045,color,1,.83,1,1.2);
 if(lod===2||vein)O(.076,.03,.203,.044,vein||color,1.1,.67,.85,2);
});
define('gravel crushed dri quicklime limepowder',({add,k,color,lod})=>{
 const powder=k==='limepowder',r=k==='gravel'?.069:.081;
 if(powder)add(new T.CylinderGeometry(.036,.18,.126,9),color,0,.063,0);
 const n=lod===2?8:5;
 for(let i=0;i<n;i++){
  const a=i*2.4,d=.126*Math.sqrt(i/n),size=powder?.036:r*(1-.09*(i%4));
  const g=k==='dri'||(k==='crushed'&&i%3===0)?new T.IcosahedronGeometry(size):new T.OctahedronGeometry(size);
  add(g,new T.Color(color).multiplyScalar(.65+.22*(i%4)),Math.cos(a)*d,size*.7+.084*(1-i/n)**3,Math.sin(a)*d,.34,a,.21,1.16,.92,1);
 }
});
define('wood',({C,B})=>{C(.106,.37,0,.11,0,bark,'x',10);C(.094,.012,-.191,.11,0,wood,'x',10);C(.094,.012,.191,.11,0,wood,'x',10);for(const z of [-.055,.055])B(.31,.018,.013,0,.203,z,0x98683d);});
define('plate cuplate pig steel',({add,B,k,color,lod})=>{
 const cast=new T.BoxGeometry(.382,.115,.182),p=cast.attributes.position;
 for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setXYZ(i,p.getX(i)*.88,p.getY(i),p.getZ(i)*.76);
 cast.computeVertexNormals();
 add(cast,k==='cuplate'?0xe58346:color,0,.0575,0);
 if(k==='pig')for(const x of [-.09,0,.09])B(.019,.007,.139,x,.115,0,dark);
 else if(lod===2)B(.091,.004,.039,0,.116,0,new T.Color(color).multiplyScalar(.58));
});
define('bar',({B,color})=>{
 for(const z of [-.047,.047])B(.398,.09,.09,0,.045,z,color);
 B(.398,.09,.09,0,.135,0,color);
 for(const x of [-.119,.119])B(.021,.186,.19,x,.09,0,dark);
});
define('sheet cusheet steelsheet',({B,color})=>{
 for(let i=0;i<3;i++)B(.36,.023,.271,i*.009,.012+i*.024,-i*.009,new T.Color(color).multiplyScalar(.54+i*.22));
});
define('brick',({B})=>{B(.31,.125,.18,0,.063,0,0xb66b50);B(.27,.015,.14,0,.133,0,0xc17a60);for(const x of [-.07,.07])B(.044,.009,.065,x,.143,0,0x805044);});
define('gear',({add,tube,lod,color})=>{
 const n=lod===2?10:8,outline=new T.Shape(),hole=new T.Path();
 for(let i=0;i<n;i++)for(const [phase,r] of [[0,.136],[.105,.184],[.45,.184],[.555,.136]]){
  const a=(i+phase)*2*Math.PI/n;
  outline[i||phase?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
 }
 hole.absarc(0,0,.051,0,Math.PI*2,true);outline.holes.push(hole);
 add(new T.ExtrudeGeometry(outline,{depth:.061,bevelEnabled:false,curveSegments:5}),color,0,0,0,-Math.PI/2);
 if(lod===2)tube(.084,.033,.027,0,.0745,0,steel,'y',10);
});
define('wire steelwire',({R,B,lod,k})=>{
 const c=k==='wire'?0xeb843a:steel;
 for(let i=0;i<(lod===2?3:2);i++)R(.126,.021,0,.021+.04*i,0,c);
 for(const z of [-.126,.126])B(.028,lod===2?.128:.087,.05,0,lod===2?.061:.041,z,dark);
 B(.165,.024,.024,.083,.024,.124,c);
});
define('bolt nail rivet',({C,k,lod,color})=>{
 const r=k==='bolt'?.037:.024;
 C(r,k==='nail'?.23:.28,k==='nail'?-.025:0,.065,0,color,'x',8);
 if(k==='nail')C(r,.074,.127,.065,0,color,'x',8,.001);
 C(k==='bolt'?.071:.059,k==='nail'?.019:.045,k==='nail'?-.148:-.16,.065,0,color,'x',k==='bolt'?6:10);
 if(k==='bolt')for(let i=0;i<(lod===2?5:3);i++)C(.044,.012,-.073+i*(lod===2?.043:.085),.065,0,steel,'x',8);});
define('nut washer bearing',({tube,C,k,color,lod})=>{const n=k==='nut'?6:lod===2?16:10;tube(.15,k==='washer'?.054:k==='bearing'?.042:.072,k==='washer'?.025:.095,0,.05,0,color,'y',n);if(k==='bearing'){tube(.081,.024,.095,0,.05,0,light,'y',n);for(let i=0;i<(lod===2?8:4);i++){const a=i*2*Math.PI/(lod===2?8:4);C(.022,.063,.095*Math.cos(a),.05,.095*Math.sin(a),dark,'y',6);}}});
define('staple',({B,color})=>{B(.30,.035,.045,0,.05,-.09,color);for(const x of [-.13,.13])B(.038,.035,.18,x,.05,0,color);});
define('spring',({add,lod,color})=>{
 const path=new T.Curve();
 path.getPoint=(t,v=new T.Vector3())=>v.set(.33*(t-.5),.088*Math.cos(t*10*Math.PI),.088*Math.sin(t*10*Math.PI));
 add(new T.TubeGeometry(path,lod===2?48:30,.017,lod===2?4:3,false),color);
});
define('steelpipe copperpipe',({tube,color,k,lod})=>{
 tube(.086,.018,.38,0,.10,0,color);
 for(const x of [-.145,.145])tube(.103,.019,.037,x,.10,0,k==='steelpipe'?steel:0xe8a26c,'x',8);
 if(lod===2)tube(.092,.008,.034,0,.10,0,k==='steelpipe'?0x158d99:dark,'x',8);
});
define('terminal',({tube,B,color})=>{tube(.076,.035,.025,-.1,.035,0,color,'y',10);B(.19,.045,.09,.05,.035,0,color);B(.07,.075,.09,.13,.052,0,dark);});
define('coil',({C,R,lod})=>{C(.073,.28,0,.10,0,dark,'x');C(.095,.294,0,.11,0,copper,'x');const n=lod===2?6:3;for(let i=0;i<n;i++)C(.101,.022,-.115+i*.23/(n-1),.11,0,0xf1a35f,'x',10);for(const x of [-.16,.16])C(.115,.028,x,.11,0,steel,'x');});
define('plank woodbeam plywood woodpanel',({B,k,color})=>{if(k==='woodbeam'){B(.39,.13,.13,0,.065,0,color);B(.37,.012,.025,0,.135,.035,bark);}else if(k==='plank'){B(.39,.05,.14,0,.025,0,color);B(.32,.006,.012,0,.053,.03,bark);}else{B(.36,.041,.28,0,.024,0,color);if(k==='plywood')for(const z of [-.141,.141])B(.36,.012,.008,0,.025,z,bark);else for(const z of [-.07,0,.07])B(.35,.007,.008,0,.05,z,bark);}});
define('woodspool',({C})=>{C(.065,.22,0,.14,0,wood,'x');for(const x of [-.13,.13]){C(.13,.04,x,.14,0,wood,'x',12);C(.038,.043,x,.14,0,bark,'x',8);}});
define('crate reinforcedcrate industrialcrate',({B,k,color,lod})=>{B(.31,.20,.27,0,.12,0,color);B(.33,.025,.29,0,.022,0,bark);for(const z of [-.143,.143]){B(.34,.027,.022,0,.225,z,bark);B(.34,.027,.022,0,.045,z,bark);for(const x of [-.15,.15])B(.035,.21,.028,x,.13,z,k==='reinforcedcrate'?steel:bark);}if(k==='industrialcrate')B(.34,.04,.30,0,.24,0,steel);else if(k==='reinforcedcrate')for(const z of [-.145,.145])B(.28,.024,.025,0,.13,z,steel,.45);else if(lod===2)for(const z of [-.137,.137])for(const x of [-.07,.07])B(.008,.17,.009,x,.13,z,bark);});
define('pallet',({B})=>{for(const z of [-.105,0,.105])B(.37,.048,.055,0,.025,z,bark);for(const x of [-.15,-.075,0,.075,.15])B(.056,.035,.31,x,.066,0,wood);});
define('beam',({B,color})=>{B(.40,.025,.15,0,.025,0,color);B(.40,.025,.15,0,.14,0,color);B(.40,.10,.035,0,.083,0,color);});
define('structure chassis',({B,k,color})=>{const wide=k==='chassis'?.22:.28;for(const z of [-wide/2,wide/2])B(.41,.055,.048,0,.07,z,color);for(const x of [-.18,0,.18])B(.047,.05,wide,x,.07,0,color);if(k==='structure')for(const x of [-.18,.18])for(const z of [-wide/2,wide/2])B(.045,.21,.045,x,.17,z,color);else for(const z of [-wide/2,wide/2])B(.12,.025,.063,.07,.105,z,dark);});
define('housing',({B,tube,color})=>{B(.30,.17,.23,0,.09,0,color);tube(.09,.03,.08,.17,.10,0,dark);B(.34,.032,.27,0,.018,0,dark);});
define('shaft piston',({C,k,color})=>{C(.035,.39,0,.055,0,color,'x');if(k==='piston'){C(.10,.105,-.13,.105,0,color,'x');C(.105,.025,-.18,.105,0,dark,'x');}else for(const x of [-.12,.12])C(.065,.065,x,.067,0,steel,'x');});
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
define('truckcab',({B,color})=>{B(.31,.15,.29,0,.08,0,color);B(.22,.14,.28,-.035,.22,0,color);B(.02,.09,.23,.079,.235,0,0x344e5a);for(const z of [-.145,.145])B(.15,.085,.012,-.035,.235,z,0x344e5a);B(.29,.03,.30,0,.025,0,dark);for(const z of [-.10,.10])B(.015,.04,.05,.16,.10,z,light);});
define('sand',({add,O,lod})=>{
 add(new T.CylinderGeometry(.028,.177,.127,10),0xd8b674,0,.064,0,0,.18,0,1,1,.86);
 for(let i=0,n=lod===2?11:5;i<n;i++){
  const a=i*2.4,r=.135*Math.sqrt((i+.3)/n);
  O(.013+(.005*(i%3)),Math.cos(a)*r,.126-.49*r,Math.sin(a)*r*.84,
   [0xe8cb96,0xc39c5d,0xf0d7a1][i%3],1.4,.76,1,a);
 }
});
// Solid inventory models only: no flight hardware or operational entities.
function miniPropeller({B,C},x,y,z,scale=1){
 C(.043*scale,.038*scale,x,y,z,0x444d56,'y',10);
 for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3;
  const blade=(r,l,c)=>B(l*scale,.018*scale,.057*scale,x+Math.cos(a)*r*scale,y,z+Math.sin(a)*r*scale,c,0,-a);
  blade(.086,.123,0x242b30);blade(.153,.035,0xf0b93c);
 }
}
define('glass',({B})=>{
 for(const [y,w] of [[.025,.25],[.064,.28],[.103,.31]])B(w,.025,.19,0,y,0,0xa6d4d8,0,.15);
 B(.22,.006,.014,-.01,.119,.045,0xd3f3f2,0,.15);
});
define('dronePropeller',(a)=>miniPropeller(a,0,.035,0));
define('droneMotor',({C,B,lod})=>{
 C(.097,.134,0,.079,0,steel,'y',lod===2?14:8);
 C(.105,.027,0,.025,0,dark,'y',10);
 C(.106,.027,0,.146,0,0xd8a745,'y',10);
 C(.024,.102,0,.190,0,0xbcc8cc,'y',8);
 for(const [x,c] of [[-.035,0xdd6744],[.035,copper]])B(.021,.014,.082,x,.047,.105,c);
});
function miniAirframe({B,C},assembled){
 B(.150,.055,.144,0,.062,0,0x37434e);
 B(.146,.044,.128,0,.104,0,assembled?0xd8a745:0xa8b9bf);
 for(const [x,z,a] of [[1,1,-.785],[1,-1,.785],[-1,-1,-.785],[-1,1,.785]]){
  B(.138,.038,.034,x*.109,.054,z*.109,0x7c8d96,0,a);
  B(.103,.016,.024,x*.113,.079,z*.113,0xafbec4,0,a);
  C(.043,.042,x*.159,.061,z*.159,0x33414a,'y',8);
  if(assembled)C(.038,.028,x*.159,.091,z*.159,0x8c9ba0,'y',8);
 }
}
define('droneFrame',a=>miniAirframe(a,false));
define('circuitBoard',({B,lod})=>{
 B(.281,.031,.20,0,.028,0,0x347154);
 B(.091,.033,.07,0,.054,0,0x273138);
 for(let i=0;i<(lod===2?7:4);i++){
  const x=(i-(lod===2?3:1.5))*.032;
  B(.011,.004,.044,x,.047,.065,0xe2b06e);
  B(.011,.008,.033,x,.049,-.059,0xc0c8c7);
 }
 B(.033,.025,.055,-.107,.055,0,0xb3bbc0);
});
define('controlModule',({B,C})=>{
 B(.25,.105,.19,0,.060,0,0x34434e);
 B(.231,.020,.166,0,.121,0,0x526672);
 for(const x of [-.076,.075])B(.054,.047,.032,x,.058,.108,0x9babad);
 for(const x of [-.054,0,.054])C(.011,.006,x,.134,.039,x===0?0xebbf4e:0x72d39e,'y',6);
});
define('cameraModule',({B,C,lod})=>{
 B(.191,.123,.139,0,.069,0,0x35434e);
 C(.058,.058,0,.074,.086,0x667885,'z',lod===2?14:8);
 C(.041,.014,0,.074,.119,0x23394d,'z',10);
 C(.022,.010,0,.077,.127,0x63a3bd,'z',8);
 B(.089,.021,.045,0,.140,-.018,0x87949d);
});
define('dr01',a=>{
 miniAirframe(a,true);
 const {B,C}=a;
 B(.088,.058,.046,0,.029,.075,0x273740);
 C(.023,.024,0,.032,.107,0x63a3bd,'z',8);
 for(const x of [-.159,.159])for(const z of [-.159,.159])miniPropeller(a,x,.117,z,.43);
});
define('plastic',({O,lod})=>{
 // Lote compacto de grânulos: uma geometria compartilhada por nível de detalhe.
 const palette=[0xe9edea,0xc6cecf,0xf7f8f4,0xd7dddd];
 for(const [y,n,r,sz] of [[.045,lod===2?11:7,.087,.048],[.107,lod===2?7:4,.058,.046],[.149,1,0,.041]]){
  for(let j=0;j<n;j++){
   const t=(j/n)*2*Math.PI+y*19,s=sz*(.92+(j%3)*.05);
   O(s,Math.cos(t)*r,y,Math.sin(t)*r*.83,palette[j%4],1.14,.91,.97,t);
  }
 }
});
define('naphtha',({C,B})=>{
 C(.101,.247,0,.124,0,0xb7a276,'y',10);
 for(const y of [.027,.216])C(.105,.021,0,y,0,0x5e686b,'y',10);
 C(.035,.027,.028,.26,0,0x454e50,'y',8);
 B(.082,.059,.009,0,.134,.098,0xe5d292);
});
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
define('scrap',({B,C})=>{
 B(.30,.03,.20,-.02,.03,.01,0x8a4a2c,.14,.3);
 B(.22,.03,.17,.06,.10,-.03,0x6d7980,-.3,-.5);
 B(.36,.05,.06,.02,.09,.07,0x59646b,.12,.6);
 C(.03,.32,-.02,.14,-.02,0xa65a35,'x',6);
 C(.075,.035,.10,.15,.07,0x96a2a8,'y',8);
});
define('gasoline',({B,C,lod})=>{
 const enamel=0xb93220;
 B(.225,.215,.139,0,.111,0,enamel);
 for(const x of [-.023,.08])B(.021,.05,.039,x,.235,0,dark);
 B(.124,.018,.039,.029,.26,0,dark);
 C(.035,.026,-.073,.224,0,steel);C(.036,.016,-.073,.244,0,dark);
 for(const side of [-1,1]){
  B(.162,.099,.006,0,.119,.071*side,0xffc247);
  if(lod===2)for(const y of [.104,.131])B(.096,.011,.009,0,y,.075*side,dark);
 }
});
// Kits de manutenção: a mesma maleta, com a faixa e a peça de cada categoria.
function serviceCase({B,C},band,detail){
 B(.28,.13,.18,0,.072,0,0x39444d);B(.29,.022,.19,0,.142,0,0x59666f);
 for(const x of [-.105,.105])B(.03,.045,.012,x,.118,.095,light);
 B(.10,.018,.026,0,.185,0,dark);for(const x of [-.05,.05])B(.014,.035,.026,x,.168,0,dark);
 B(.282,.04,.183,0,.062,0,band);detail();
}
define('mechanicalKit',a=>serviceCase(a,0xd8a33c,()=>{a.C(.034,.012,0,.062,.097,steel,'z',8);a.C(.014,.014,0,.062,.099,dark,'z',6);}));
define('electricalKit',a=>serviceCase(a,0x4b8fd0,()=>{a.B(.018,.045,.012,-.008,.074,.097,0xffe07a,-.45);a.B(.018,.045,.012,.008,.048,.097,0xffe07a,-.45);}));
define('advancedKit',a=>serviceCase(a,0x8c6fd6,()=>{a.B(.055,.04,.012,0,.062,.097,0x347154);a.B(.024,.02,.014,0,.062,.099,dark);}));
export const ITEM_KEYS=Object.freeze(Object.keys(builders));
export function createItemCatalog(items){
 const missing=Object.keys(items).filter(k=>!builders[k]);
 if(missing.length)throw new Error('Missing industrial items: '+missing.join(', '));
 const models=Object.create(null);
 for(const [k,v] of Object.entries(items))models[k]=[build(k,v[1],1),build(k,v[1],2)];
 return {keys:Object.keys(models),get:(k,lod=2)=>models[k]?.[lod>=2?1:0]};
}
