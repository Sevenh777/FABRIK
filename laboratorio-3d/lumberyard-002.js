import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Reference: blue-trimmed dark lumber mill, open log canopy, saw and loading yard.
const palette={base:0x77776d,concrete:0x9b998d,frame:0x35434a,dark:0x263239,roof:0x444e55,steel:0x88979e,bright:0xb8c4ca,blue:0x328da6,wood:0xc69a57,bark:0x98683e,end:0xd3ac72,yellow:0xd5a43c,black:0x172125,light:0xffbc61,window:0xffa33d};
const materials=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new T.MeshStandardMaterial({color,metalness:['steel','bright','frame','roof'].includes(k)?.38:0,roughness:['steel','bright'].includes(k)?.45:.78,emissive:['light','window'].includes(k)?color:0,emissiveIntensity:k==='light'?1.4:k==='window'?.65:0})]));
const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,8),disc=new T.CylinderGeometry(1,1,1,32);
let template;
function create(){
 const g=new T.Group();
 function B(w,h,d,x,y,z,c='frame',rx=0,ry=0,rz=0){const m=new T.Mesh(box,materials[c]);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz);g.add(m);return m;}
 function C(r,l,x,y,z,c='steel',axis='y',geo=cylinder){const m=new T.Mesh(geo,materials[c]);m.position.set(x,y,z);m.scale.set(r,l,r);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;g.add(m);return m;}
 function beam(a,b,w,c='frame'){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),p=new T.Vector3(...a).addScaledVector(v,.5);const m=B(w,v.length(),w,p.x,p.y,p.z,c);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());}
 // Coordinates are centred on the 5 x 5 footprint.
 B(4.92,.10,4.92,0,.05,0,'base');B(4.76,.025,4.76,0,.112,0,'concrete');
 // Main hall: open front and charcoal panels, blue structural trim.
 B(2.78,1.68,.14,.80,.97,-2.08,'dark');
 B(.14,1.68,2.72,2.19,.97,-.78,'dark');
 B(.14,1.68,2.72,-.59,.97,-.78,'dark');
 B(2.78,.43,.16,.80,1.62,.61,'frame');
 B(.42,1.40,.18,-.38,.83,.61,'frame');B(.42,1.40,.18,1.98,.83,.61,'frame');
 for(const x of [-.56,2.16])for(const z of [-2.07,.62]){
  B(.23,1.77,.23,x,1.01,z,'frame');B(.27,.25,.27,x,.25,z,'blue');B(.27,.18,.27,x,1.77,z,'blue');
 }
 B(2.98,.19,.22,.80,1.82,.66,'blue');B(2.98,.19,.22,.80,1.82,-2.10,'blue');
 for(const x of [-.64,2.24])B(.20,.19,2.83,x,1.82,-.72,'blue');
 // Gabled roof, two slopes, corrugation and skylights.
 const slope=.23,half=1.50,roofLen=3.02,roofY=2.02;
 for(const sign of [-1,1]){
  const x=.80+sign*.73;B(half,.13,roofLen,x,roofY,-.72,'roof',0,0,-sign*slope);
  for(let j=0;j<9;j++)B(.025,.025,roofLen,x+(j-4)*.16,roofY+.075-sign*(j-4)*.16*Math.tan(slope),-.72,'frame',0,0,-sign*slope);
  for(const z of [-1.42,-.38]){B(.65,.06,.60,x,roofY+.09,z,'frame',0,0,-sign*slope);B(.53,.035,.48,x,roofY+.13,z,'bright',0,0,-sign*slope);}
 }
 B(.13,.12,roofLen,.80,2.23,-.72,'frame');
 // Exhaust stack, ducts and roof vents.
 B(.56,2.20,.63,-1.20,1.23,-1.92,'frame');B(.64,.23,.70,-1.20,2.26,-1.92,'blue');B(.67,.16,.73,-1.20,2.43,-1.92,'dark');
 C(.23,.38,-1.20,2.70,-1.92,'steel');for(const y of [2.57,2.80])C(.26,.09,-1.20,y,-1.92,'bright');
 B(.35,.64,.026,-1.20,1.65,-1.59,'window');B(.75,.26,.34,-.67,2.27,-1.87,'steel');B(.30,.45,.34,-.27,2.06,-1.87,'steel');
 for(const x of [.65,1.22]){B(.47,.13,.46,x,2.20,-1.78,'dark');C(.16,.42,x,2.47,-1.78,'steel');for(const y of [2.35,2.53,2.68])C(.19,.07,x,y,-1.78,'bright');}
 // Front portal and lit windows.
 B(2.06,.15,.17,.80,1.38,.72,'yellow');B(1.06,.09,.045,.80,1.65,.73,'light');
 for(const x of [-.39,1.99]){B(.13,.27,.06,x,.83,.73,'dark');B(.075,.20,.028,x,.83,.77,'light');}
 for(const z of [-1.65,-.83,-.01]){B(.04,.42,.65,2.27,1.25,z,'frame');B(.03,.30,.52,2.30,1.25,z,'window');}
 // Open left-side canopy with log stacks and braced columns.
 B(1.72,.14,2.43,-1.47,1.40,.36,'roof');B(1.80,.15,.15,-1.47,1.41,1.57,'blue');B(.15,.15,2.43,-2.30,1.41,.36,'blue');
 for(let j=0;j<10;j++)B(.035,.033,2.40,-2.22+j*.166,1.49,.36,'frame');
 for(const z of [-.77,1.52]){B(.16,1.25,.16,-2.20,.75,z,'frame');B(.28,.10,.28,-2.20,.19,z,'steel');B(.18,.18,.18,-2.20,.36,z,'yellow');beam([-2.20,.98,z],[-1.83,1.33,z],.08);B(.62,.065,.14,-1.74,1.30,z,'light');}
 for(const z of [-.25,.76])B(1.39,.13,.15,-1.45,.20,z,'frame');
 for(let row=0;row<3;row++)for(let n=0;n<3-row;n++){
  const x=-1.91+n*.36+row*.18,y=.43+row*.31,z=.36;
  C(.19,1.64,x,y,z,'bark','z');C(.165,.025,x,y,z+.835,'end','z');C(.165,.025,x,y,z-.835,'end','z');
 }
 // Continuous feed bed, recessed motor, slotted cutting table and discharge hood.
 for(const x of [.23,1.35]){B(.12,.15,3.75,x,.39,.25,'yellow');for(const z of [-1.40,.34,1.82])B(.13,.29,.16,x,.27,z,'frame');}
 for(let j=0;j<20;j++){const z=-1.46+j*.18;if(Math.abs(z-.12)<.24)continue;C(.055,1.03,.79,.39,z,'steel','x');}
 // Keep the blade's cutting plane exactly on the log centreline (x=.79).
 for(const x of [.52,1.06])B(.49,.075,.48,x,.407,.12,'steel');
 B(.80,.24,.52,.79,.22,.12,'dark');
 for(const x of [.28,1.30])B(.34,.34,.52,x,.33,.12,'blue');
 C(.075,.43,.79,.36,.12,'steel','x');
 // Rear guard and discharge enclosure hide the end of the visual cycle.
 B(.70,.13,.32,.79,.83,-.27,'frame');for(const x of [.43,1.15])B(.085,.46,.32,x,.59,-.27,'frame');
 B(1.27,.76,.96,.79,.54,-1.61,'frame');B(1.34,.13,1.02,.79,.98,-1.61,'blue');
 B(.83,.45,.035,.79,.48,-1.115,'black');
 // Stacked board bundles, straps and pallet skids.
 function bundle(x,y,z,w,d,layers){
  for(const dx of [-w*.35,0,w*.35])B(.10,.075,d,x+dx,y-.04,z,'frame');
  for(let j=0;j<layers;j++)for(let n=0;n<4;n++)B(w/4-.017,.115,d,x-w/2+w/8+n*w/4,y+.063+j*.119,z,'wood');
  for(const zz of [z-d*.32,z+d*.32]){B(w+.02,.027,.055,x,y+layers*.119+.015,zz,'frame');for(const xx of [x-w/2,x+w/2])B(.025,layers*.119,.055,xx,y+layers*.119/2,zz,'frame');}
 }
 bundle(1.79,.20,1.83,1.10,.85,3);
 for(const x of [1.38,2.31])for(const z of [.76,1.26])B(.10,.96,.10,x,.62,z,'frame');
 for(const y of [.25,.70]){B(1.06,.075,.61,1.84,y,1.01,'frame');bundle(1.84,y+.045,1.01,.89,.52,2);}
 B(1.10,.12,.70,1.84,1.14,1.01,'roof');B(1.15,.10,.08,1.84,1.15,1.37,'blue');
 // Painted yard outline and low bollards.
 B(1.28,.014,.035,.79,.134,2.32,'yellow');for(const x of [.15,1.43])B(.035,.014,.43,x,.134,2.11,'yellow');
 for(const x of [.09,1.48]){B(.15,.23,.15,x,.25,2.09,'frame');B(.17,.055,.17,x,.39,2.09,'yellow');}
 // One static draw call per material; the cutting mechanism remains separate.
 g.updateMatrixWorld(true);const buckets=new Map();
 for(const mesh of g.children){let geo=mesh.geometry.clone();geo.applyMatrix4(mesh.matrixWorld);if(geo.index){const old=geo;geo=geo.toNonIndexed();old.dispose();}const a=buckets.get(mesh.material)||[];a.push(geo);buckets.set(mesh.material,a);}
 const result=new T.Group();result.name='lumberyard';
 for(const [mat,geos] of buckets){const geo=mergeGeometries(geos,false);for(const p of geos)p.dispose();if(!geo)throw Error('Lumberyard mesh merge failed');geo.computeBoundingBox();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;result.add(mesh);}
 // True toothed profile instead of rectangular blocks around a thick disc.
 const saw=new T.Group();saw.name='fx:saw';saw.position.set(.79,.365,.12);
 const profile=new T.Shape(),teeth=28;
 for(let i=0;i<teeth;i++)for(const [fraction,r] of [[0,.275],[.55,.31],[.70,.31],[.93,.275]]){
  const a=(i+fraction)*Math.PI*2/teeth,x=Math.cos(a)*r,y=Math.sin(a)*r;
  if(i===0&&fraction===0)profile.moveTo(x,y);else profile.lineTo(x,y);
 }
 profile.closePath();const bladeGeo=new T.ExtrudeGeometry(profile,{depth:.026,bevelEnabled:false,curveSegments:1});
 bladeGeo.translate(0,0,-.013);bladeGeo.rotateY(Math.PI/2);
 const blade=new T.Mesh(bladeGeo,materials.bright);blade.castShadow=true;saw.add(blade);
 const hub=new T.Mesh(cylinder,materials.steel);hub.scale.set(.058,.085,.058);hub.rotation.z=Math.PI/2;saw.add(hub);result.add(saw);
 const logRoot=new T.Group();logRoot.name='fx:log';logRoot.position.set(.79,.56,1.48);
 const r=.115,len=.86;
 const intact=new T.Mesh(new T.CylinderGeometry(r,r,len,10),[materials.bark,materials.end,materials.end]);intact.name='log:intact';intact.rotation.x=Math.PI/2;intact.castShadow=true;logRoot.add(intact);
 for(let i=0;i<2;i++){
  const half=new T.Group();half.name='log:half'+i;
  const shell=new T.Mesh(new T.CylinderGeometry(r,r,len,5,1,false,i*Math.PI,Math.PI),[materials.bark,materials.end,materials.end]);shell.rotation.x=Math.PI/2;shell.castShadow=true;half.add(shell);
  const face=new T.Mesh(box,materials.wood);face.scale.set(.004,2*r,len);face.position.x=i===0?.002:-.002;half.add(face);half.visible=false;logRoot.add(half);
 }
 result.add(logRoot);return result;
}
export function makeLumberyard(){template??=create();return template.clone(true);}
export function lumberyardCycle(t){
 const cycle=((t%8)+8)%8;
 const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 const travel=clamp((cycle-.65)/6.35),z=1.48-3.14*travel;
 const split=z<-.34,spread=split?.095*smooth((-.34-z)/.55):0;
 return {z,split,spread,visible:cycle>=.15&&cycle<7.2,scale:smooth((cycle-.15)/.50),spin:smooth(cycle/.55)*(1-smooth((cycle-7.05)/.65))};
}
export function updateLumberyard(a,dt,playing,distance){
 if(!playing||distance>52)return;
 a.age=(a.age||0)+dt;const f=lumberyardCycle(a.age);
 const saw=a.saw,log=a.log;
 saw.rotation.x=(saw.rotation.x+dt*22*f.spin)%(Math.PI*2);
 log.visible=f.visible;log.position.z=f.z;log.scale.setScalar(Math.max(.001,f.scale));
 a.intact.visible=!f.split;a.halves[0].visible=a.halves[1].visible=f.split;
 a.halves[0].position.x=f.spread;a.halves[1].position.x=-f.spread;
}
