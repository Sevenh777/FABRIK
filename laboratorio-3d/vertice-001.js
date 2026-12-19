import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {VERTICE_ID,VERTICE_PORTS,VERTICE_NAME,verticePose,verticeLocal,verticeHit} from './vertice-site-001.js?v=001';
import {STATIONS,stationX,BELT_X,ROBOT_X,DECK,SHOULDER,ARM_A,ARM_B,chassisAt,armFrame,forkLane,forkFrame} from './vertice-motion-001.js?v=001';

const P=Math.PI,up=new T.Vector3(0,1,0);
const palette={blue:0x376d91,metal:0x9aa9b5,graphite:0x263139,silver:0xd1d9df,
 zinc:0x788a97,tire:0x232725,glass:0x5e7885,glint:0x94a9b3,yellow:0xc7a546,
 wood:0xb49571,bark:0x79624b,concrete:0xa5a29a,joint:0x777d7c,red:0xaa493c,
 enamel:0xb9c7cd,green:0x78b7a3,landing:0x94876c,lamp:0xffefd0,beacon:0xffae38};
const hash=(x,y)=>{const n=Math.sin(x*37.47+y*61.52+4.92)*43758.5453;return n-Math.floor(n);};
function finish(kind){
 const n=64,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const f=hash(x,y),c=kind==='roof'?219+21*Math.cos(x*Math.PI*.5)+f*11:kind==='metal'?233+Math.sin(x*1.7)*9+13*hash(x,1)*f:218+11*Math.sin(x/6)*Math.cos(y/9)+f*25;
  for(let i=0;i<3;i++)data[(y*n+x)*4+i]=c;data[(y*n+x)*4+3]=255;
 }
 const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
function logoTexture(){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=600;c.height=192;const g=c.getContext('2d');if(!g)return null;
 g.fillStyle='#D1D9DF';g.fillRect(0,0,600,192);g.strokeStyle='#9AA9B5';g.lineWidth=7;g.strokeRect(9,9,582,174);
 const poly=(a,color)=>{g.fillStyle=color;g.beginPath();for(let j=0;j<a.length;j+=2)j?g.lineTo(a[j],a[j+1]):g.moveTo(a[j],a[j+1]);g.closePath();g.fill();};
 poly([31,40,93,59,114,114,98,153],'#376D91');poly([140,49,184,35,117,154,104,132],'#263139');
 poly([62,55,82,62,114,128,103,130],'#9AA9B5');poly([141,61,165,53,127,109,117,113],'#6b8ba2');
 g.font='bold 92px sans-serif';g.fillStyle='#263139';g.textAlign='center';g.textBaseline='middle';g.fillText(VERTICE_NAME,387,100,382);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}

export const VERTICE_ROBOT_LINKS=STATIONS.length;
export function createVertice(scene,core,initial){
 const root=new T.Group();root.name='vertice';root.userData.companyId=VERTICE_ID;scene.add(root);
 const statics=new T.Group(),detail=new T.Group(),moving=new T.Group(),pathGroup=new T.Group(),fx=new T.Group();
 for(const g of [statics,detail,moving,pathGroup,fx])root.add(g);
 const owned=new Set(),instances=new Set(),own=a=>(owned.add(a),a);
 const box=own(new T.BoxGeometry()),cyl=own(new T.CylinderGeometry(1,1,1,10)),fine=own(new T.CylinderGeometry(1,1,1,16)),ring=own(new T.TorusGeometry(.81,.18,7,16));
 const paint=own(new T.MeshStandardMaterial({roughness:.78})),steel=own(new T.MeshStandardMaterial({roughness:.58,metalness:.34}));
 const paintRigid=own(new T.MeshStandardMaterial({roughness:.78,vertexColors:true}));
 const steelRigid=own(new T.MeshStandardMaterial({roughness:.58,metalness:.34,vertexColors:true}));
 const roof=own(new T.MeshStandardMaterial({map:own(finish('roof')),roughness:.72,metalness:.31}));
 const floor=own(new T.MeshStandardMaterial({map:own(finish('floor')),roughness:.92}));
 const brushed=own(new T.MeshStandardMaterial({map:own(finish('metal')),roughness:.51,metalness:.43}));
 const tex=logoTexture();if(tex)own(tex);
 const brand=own(new T.MeshStandardMaterial({map:tex,color:tex?0xffffff:palette.silver,roughness:.73}));
 brand.name='vertice-brand';
 const lamps=own(new T.MeshStandardMaterial({color:palette.lamp,emissive:palette.lamp,emissiveIntensity:.16}));
 const alarm=own(new T.MeshStandardMaterial({color:palette.beacon,emissive:palette.beacon,emissiveIntensity:.30}));
 const obj=new T.Object3D(),col=new T.Color();
 function batch(parent,rigid=false){
  const groups=new Map();
  function put(geom,mat,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,q=null,tone=1){
   let m=groups.get(geom);if(!m)groups.set(geom,m=new Map());
   let a=m.get(mat);if(!a)m.set(mat,a=[]);
   obj.position.set(x,y,z);obj.scale.set(w,h,d);if(q)obj.quaternion.copy(q);else obj.rotation.set(rx,ry,rz);obj.updateMatrix();
   a.push([obj.matrix.clone(),c,tone]);
  }
  const mFor=k=>k==='roof'?roof:k==='concrete'?floor:k==='machined'?brushed:k==='brand'?brand:k==='lamp'?lamps:k==='beacon'?alarm:
   ['metal','silver','zinc','graphite'].includes(k)?steel:paint;
  const color=k=>k==='roof'?palette.metal:k==='machined'?palette.silver:k==='brand'||k==='lamp'||k==='beacon'?0xffffff:palette[k]??palette.metal;
  const B=(w,h,d,x,y,z,k='metal',rx=0,ry=0,rz=0,tone=1)=>put(box,mFor(k),color(k),x,y,z,w,h,d,rx,ry,rz,null,tone);
  const C=(r,l,x,y,z,k='metal',axis='y',geo=cyl)=>put(geo,mFor(k),color(k),x,y,z,r,l,r,axis==='z'?P/2:0,0,axis==='x'?P/2:0);
  function beam(a,b,w,k='graphite',round=false,d=w){
   const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start),length=v.length();
   if(length<.001)return;
   start.addScaledVector(v,.5);
   put(round?cyl:box,mFor(k),color(k),start.x,start.y,start.z,w,length,d,0,0,0,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function done(){
   // Animated assemblies are rigid per pivot: merge their untextured pieces
   // at startup while large repeated scenery continues to use instancing.
   if(rigid)for(const [mat,finish] of [[paint,paintRigid],[steel,steelRigid]]){
    const pieces=[];
    for(const [geo,map] of groups){
     for(const [matrix,tint,tone] of map.get(mat)||[]){
      const g=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(matrix),n=g.attributes.position.count;
      const color=new Float32Array(n*3);col.setHex(tint).multiplyScalar(tone);
      for(let i=0;i<color.length;i+=3){color[i]=col.r;color[i+1]=col.g;color[i+2]=col.b;}
      g.setAttribute('color',new T.BufferAttribute(color,3));pieces.push(g);
     }
     map.delete(mat);
    }
    if(pieces.length){
     const mesh=new T.Mesh(own(mergeGeometries(pieces)),finish);
     for(const g of pieces)g.dispose();
     mesh.receiveShadow=true;parent.add(mesh);
    }
   }
   for(const [g,map] of groups)for(const [m,list] of map){
    const b=new T.InstancedMesh(g,m,list.length);
    for(let i=0;i<list.length;i++){b.setMatrixAt(i,list[i][0]);b.setColorAt(i,col.setHex(list[i][1]).multiplyScalar(list[i][2]));}
    b.castShadow=false;b.receiveShadow=true;b.computeBoundingSphere();parent.add(b);instances.add(b);
   }
   groups.clear();
  }
  return {B,C,beam,put,done};
 }
 const b=batch(statics),d=batch(detail),{B,C,beam}=b;
 const floorY=.043;
 const rooftop=[
  {x:2.48,z:2.33,y:x=>3.07+(x-1.17)*.29},
  {x:6.08,z:2.61,y:x=>3.07+(7.46-x)*.29},
  {x:9.04,z:2.12,y:x=>2.30+(x-8.06)*.262}
 ].map(u=>({...u,base:Math.max(u.y(u.x-.29),u.y(u.x+.29))+.047}));

 B(12,.046,12,6,.020,6,'concrete');
 for(let j=1;j<8;j++){
  d.B(.011,.003,11.78,j*1.5,.044,6,'joint');d.B(11.78,.003,.011,6,.044,j*1.5,'joint');
 }
 const line=(x,z,d1,d2,k='yellow')=>d.B(d1,.003,d2,x,.046,z,k);
 for(let i=0;i<9;i++){line(7.42,7.80+i*.42,.044,.24);line(9.36,5.61+i*.42,.038,.24,'silver');}
 for(const x of [3.12,5.16])for(let i=0;i<8;i++)line(x+i*.093,7.87,.05,.19);
 for(const x of [.74,2.94])line(x,9.93,.034,1.25);
 for(const x of [1.15,1.5,1.85,2.2,2.55])line(x,9.38,.26,.037);

 function column(x,z,h,code='graphite'){
  B(.245,.18,.23,x,.127,z,'concrete');B(.135,h,.17,x,h*.5+floorY,z,code);
  B(.24,.029,.23,x,.222,z,'zinc');
  for(const s of [-1,1])d.C(.022,.04,x+s*.089,.24,z+.066,'silver');
 }
 function duct(a,q,r=.13,flange=true){
  beam(a,q,r,'zinc',true);if(flange){
   const t=new T.Vector3(...bump(a,q,.18)),e=new T.Vector3(...bump(a,q,.22));
   beam(t.toArray(),e.toArray(),r*1.19,'silver',true);
  }
 }
 function bump(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
 function frameDoor(x,z,w,h){
  for(const s of [-1,1])B(.13,h,.22,x+s*w*.50,h*.5+floorY,z,'graphite');
  B(w+.19,.15,.21,x,h+.04,z,'blue');
  for(let s=0;s<2;s++)for(let j=0;j<5;j++)d.B(.053,.004,.115,x+(s?1:-1)*(w*.52-.10-j*.08),.048,z+.16,j%2?'graphite':'yellow',0,-.34);
 }
 function roofHall(x0,x1,z0,z1,eave,{walls=true,workshop=false}={}){
  const cx=(x0+x1)/2,w=x1-x0,depth=z1-z0,zc=(z0+z1)/2,rise=w*(workshop?.131:.145),angle=Math.atan2(rise,w/2);
  for(const x of [x0,x1])for(const z of [z0,zc,z1])column(x,z,eave);
  for(const s of [-1,1]){
   const x=cx+s*w*.252,y=eave+rise*.50;
   B(Math.hypot(w/2,rise)+.31,.102,depth+.37,x,y,zc,'roof',0,0,-s*angle);
   for(let i=1;i<=2;i++){
    const z=z0+depth*(i===1?.28:.72),pw=w*.285,pd=depth*.235;
    B(pw+.08,.056,pd+.08,x,y+.083,z,'graphite',0,0,-s*angle);
    B(pw,.045,pd,x,y+.110,z,'glass',0,0,-s*angle);
    for(const n of [-1,0,1])d.B(.021,.012,pd,x+n*pw*.25,y+.14-n*pw*.25*Math.tan(angle)*s,z,'silver',0,0,-s*angle);
    d.B(pw,.016,.027,x,y+.137,z,'glint',0,0,-s*angle);
   }
   const e=cx+s*w*.52;
   B(.096,.11,depth+.36,e,eave-.05,zc,'graphite');
   if(walls){
    for(let i=0;i<Math.round(depth/.41);i++){
     const z=z0+.185+i*.41;
     B(.082,.38,.344,e-s*.13,eave-.32,z,'glass');
     d.B(.094,.416,.024,e-s*.13,eave-.32,z-.18,'graphite');
    }
    B(.11,.095,depth+.02,e-s*.13,eave-.58,zc,'blue');
   }
  }
  B(.123,.088,depth+.33,cx,eave+rise+.036,zc,'graphite');
  for(const z of [z0,z1]){
   beam([x0,eave,z],[x1,eave,z],.093,'graphite');
   beam([x0,eave,z],[cx,eave+rise,z],.125,'graphite');
   beam([x1,eave,z],[cx,eave+rise,z],.125,'graphite');
   beam([cx,eave,z],[cx,eave+rise,z],.066,'graphite');
  }
  for(let j=0;j<Math.floor(w/.19);j++){
   const x=x0+.095+j*.19,h=rise*(1-Math.abs(x-cx)/(w*.5));
   if(h>0)B(.178,h+.023,.096,x,eave+h*.5,z1+.012,'silver',0,0,0,.86+hash(j,6)*.14);
  }
 }
 roofHall(1.17,7.46,1.0,7.74,3.07,{});
 roofHall(8.06,11.58,1.0,4.72,2.30,{workshop:true});
 // Main hall side walls, upper galleries and open portals.
 B(6.18,3.02,.129,4.31,1.55,1.03,'zinc');B(.117,2.49,6.51,1.18,1.30,4.34,'zinc');
 for(const [z,len] of [[2.30,2.51],[7.30,.79]])B(.126,2.47,len,7.43,1.28,z,'zinc');
 B(.102,.44,6.53,7.43,2.35,4.35,'blue');
 B(.97,2.65,.13,1.68,1.36,7.74,'silver');B(1.29,2.65,.13,6.78,1.36,7.74,'silver');
 frameDoor(4.15,7.79,3.84,2.20);
 B(5.83,.54,.16,4.31,2.72,7.77,'zinc');
 B(2.03,.65,.035,4.1,2.70,7.876,'brand');
 for(const x of [1.50,6.39]){
  for(let j=0;j<3;j++){
   const y=.26+j*.83;
   beam([x-.29,y,7.836],[x+.29,y+.72,7.836],.043);
   beam([x+.29,y,7.836],[x-.29,y+.72,7.836],.043);
  }
 }
 // Door leaves park parallel to walls outside the robot lanes.
 for(const x of [2.22,6.10]){
  B(.102,2.08,.73,x,1.10,8.07,'blue');
  beam([x+.052,.18,7.73],[x+.052,2.09,8.39],.052,'graphite');
  d.B(.028,1.81,.038,x+.063,1.11,8.35,'silver');
 }
 for(const z of [1.38,4.30,6.62]){
  duct([1.19,2.11,z],[2.43,2.11,z],.07);
  B(.33,.39,.41,1.47,1.94,z,'graphite');B(.27,.19,.27,1.49,2.02,z+.22,'zinc');
 }
 // Open workshop lined with recognizable enclosed spindles, drawers and vices.
 B(3.50,2.22,.13,9.82,1.16,1.02,'zinc');
 B(.124,2.16,3.71,11.58,1.12,2.86,'silver');B(.118,2.14,3.68,8.06,1.12,2.86,'silver');
 B(.111,.31,3.55,11.63,1.97,2.86,'blue');B(3.54,.34,.14,9.82,2.13,4.76,'blue');
 frameDoor(9.09,4.76,1.47,1.75);frameDoor(10.72,4.76,1.19,1.75);
 function lathe(x,z){
  B(1.13,.31,.63,x,.20,z,'blue');B(1.08,.075,.69,x,.39,z,'zinc');
  B(.28,.44,.62,x-.42,.61,z,'silver');C(.164,.085,x-.252,.66,z,'graphite','x',fine);
  C(.086,.48,x+.009,.66,z,'machined','x');B(.29,.26,.44,x+.43,.52,z,'silver');
  for(const zz of [-.17,.17])C(.036,.82,x+.02,.463,z+zz,'silver','x');
  B(.24,.085,.36,x+.06,.49,z,'graphite');B(.081,.18,.12,x+.10,.62,z+.18,'zinc');
  B(.15,.14,.047,x-.43,.65,z+.334,'graphite');B(.085,.042,.018,x-.44,.684,z+.360,'glint');
 }
 function cnc(x,z){
  B(1.05,1.19,.90,x,.646,z,'silver');B(1.068,.27,.91,x,.25,z,'blue');
  B(.64,.60,.023,x-.11,.80,z+.462,'graphite');B(.52,.46,.027,x-.11,.82,z+.476,'glass');
  d.B(.051,.37,.038,x+.145,.82,z+.511,'silver');B(.20,.50,.14,x+.427,.79,z+.483,'blue');
  B(.137,.11,.018,x+.429,.93,z+.565,'glint');
  for(let j=0;j<4;j++)d.C(.023,.018,x+.39+j*.025,.795,z+.569,j===0?'red':'metal','z');
  B(.33,.084,.28,x,.71+floorY,z-.515,'zinc');
 }
 lathe(8.96,2.33);cnc(10.75,2.49);
 for(const [x,z] of [[8.68,3.63],[11.17,3.69],[8.73,1.39]]) {
  B(.43,.51,.32,x,.30,z,'blue');
  for(let j=0;j<4;j++)d.B(.27,.019,.048,x,.15+j*.103,z+.176,'silver');
  B(.45,.076,.36,x,.59,z,'zinc');
 }
 B(.91,.081,.39,9.92,.862,1.34,'wood');
 for(const x of [9.54,10.30])for(const z of [1.21,1.46])B(.055,.79,.055,x,.45,z,'graphite');
 B(.21,.12,.16,9.78,.963,1.33,'metal');B(.18,.12,.035,10.23,.963,1.25,'green');
 // Perimeter receiving canopy: all legs at the ends, no post on any lane.
 for(const x of [10.15,11.82])for(const z of [5.97,9.02])column(x,z,1.56,'blue');
 B(1.94,.10,3.25,10.94,1.66,7.50,'roof',0,0,-.06);
 for(const z of [6.00,8.99])beam([10.14,1.39,z],[11.89,1.54,z],.065,'blue');
 function conveyor(x,z,length,axis,deck,width=.69){
  const at=(u,v)=>axis==='x'?[x+u,z+v]:[x+v,z+u];
  for(const s of [-1,1]){
   const [xx,zz]=at(0,s*width*.52);
   B(axis==='x'?length:.060,.105,axis==='x'?.06:length,xx,deck-.019,zz,'zinc');
   for(const t of [-.40,0,.41]){
    const [jx,jz]=at(t*length,s*width*.39);
    B(.082,deck-.092,.076,jx,(deck+.03)*.5,jz,'graphite');
    d.B(.140,.037,.132,jx,.068,jz,'silver');
   }
  }
  const n=Math.round(length/.13);
  for(let j=0;j<n;j++){
   const [xx,zz]=at(-length*.47+length*.94*j/Math.max(1,n-1),0);
   C(.032,width,xx,deck-.032,zz,'machined',axis==='x'?'z':'x',cyl);
  }
 }
 for(const port of VERTICE_PORTS){
  conveyor(10.92,port.local.z,2.13,'x',port.height);
  for(const o of [-.40,.40])B(.13,.41,.06,11.78,.27,port.local.z+o,'blue');
 }
 conveyor(BELT_X,5.46,7.57,'z',DECK,.75);
 for(const x of [4.98,5.88]){
  B(.08,.21,7.43,x,.413,5.45,'blue');
  for(let j=0;j<7;j++)d.B(.129,.065,.092,x,.29,2.10+j*.95,'silver');
 }
 // Shrouds keep wraparound invisible without putting a wall in the load path.
 for(const z of [1.79,9.19]){
  for(const x of [BELT_X-.47,BELT_X+.47])B(.14,.83,.73,x,.47,z,'blue');
  B(1.05,.13,.76,BELT_X,.94,z,'silver');
  B(.83,.49,.034,BELT_X,.66,z+(z<2?-.39:.39),'graphite');
 }
 for(const z of STATIONS){
  B(.62,.10,.63,ROBOT_X,.095,z,'blue');B(.30,.53,.30,ROBOT_X,.36,z,'graphite');
  for(const dx of [-.22,.22])for(const dz of [-.22,.22])d.C(.034,.047,ROBOT_X+dx,.157,z+dz,'machined');
  B(.49,.11,.74,6.88,.612,z+.83,'zinc');
  B(.425,.074,.29,6.88,.819,z+1.08,'blue');
  for(const x of [6.69,7.07])B(.045,.161,.26,x,.745,z+1.093,'graphite');
  B(.412,.158,.032,6.88,.74,z+1.228,'graphite');
  for(const x of [6.69,7.06])B(.06,.49,.07,x,.313,z+.71,'graphite');
  B(.13,.54,.19,7.28,.33,z+.67,'blue');B(.11,.22,.141,7.289,.67,z+.67,'silver');
  B(.021,.15,.10,7.355,.692,z+.667,'glass');d.C(.039,.053,7.28,.81,z+.66,'beacon');
 }
 // Compact electrical yard, test benches and supporting air line.
 for(const z of [6.21,7.24]){
  B(.54,.59,.60,.76,.367,z,'zinc');
  for(let j=0;j<6;j++)d.B(.061,.50,.031,.462,.39,z-.24+j*.091,'graphite');
  for(const x of [.58,.82,.99]){
   C(.027,.32,x,.81,z-.10,'graphite');for(const a of [.70,.76,.82,.88])C(.054,.027,x,a,z-.10,'silver');
   C(.034,.06,x,1.011,z-.10,'red');
  }
 }
 duct([.80,.64,5.93],[.80,.64,4.71],.049);
 C(.19,.81,1.70,.31,5.16,'blue','z',fine);C(.111,.92,1.70,.31,5.16,'silver','z');
 for(const z of [4.89,5.42])B(.32,.089,.112,1.70,.092,z,'graphite');
 duct([1.70,.51,5.17],[1.70,.51,4.65],.040);duct([1.70,.51,4.65],[1.70,1.36,4.65],.04);
 B(1.04,.43,.59,11.02,.27,5.11,'zinc');
 for(let j=0;j<7;j++)d.B(.096,.026,.039,10.72+j*.10,.419,5.434,'graphite');
 function motor(batch,x,y,z,s=1,axis='x'){
  const {B,C}=batch;
  const half=.233*s;
  B(.62*s,.085*s,.40*s,x,y+.040*s,z,'graphite');
  C(.18*s,.46*s,x,y+.251*s,z,'blue',axis,fine);
  for(const t of [-1,1]){
   const xx=x+(axis==='x'?t*half:0),zz=z+(axis==='z'?t*half:0);
   C(.166*s,.061*s,xx,y+.251*s,zz,'machined',axis,fine);
   C(.060*s,.18*s,xx+(axis==='x'?t*.067*s:0),y+.251*s,zz+(axis==='z'?t*.067*s:0),'graphite',axis);
  }
  for(let j=-3;j<=3;j++)B(.43*s,.021*s,.033*s,x,y+(.418-Math.abs(j)*.008)*s,z+j*.043*s,'zinc');
  B(.14*s,.115*s,.14*s,x+.032*s,y+.477*s,z+.058*s,'blue');
 }
 for(const x of [1.17,2.26]){
  B(.93,.15,.66,x,.326,9.93,'zinc');for(const s of [-1,1])B(.11,.25,.46,x+s*.32,.18,9.93,'graphite');
  motor(b,x,.402,9.93,.73);
  B(.12,.398,.37,x+.406,.53,9.93,'blue');B(.025,.132,.276,x+.476,.63,9.93,'glass');
 }
 function pallet(batch,x,z,s=1,y=floorY){
  for(const q of [-.22,0,.22])batch.B(.071*s,.066*s,.51*s,x+q*s,y+.035*s,z,'bark');
  for(let q=-2;q<=2;q++)batch.B(.58*s,.045*s,.094*s,x,y+.089*s,z+q*.093*s,'wood');
 }
 function crateAt(batch,x,z,s=1,y=floorY){
  pallet(batch,x,z,s,y);
  batch.B(.52*s,.41*s,.47*s,x,y+.314*s,z,'wood');
  for(const dx of [-1,1])for(const dz of [-1,1])batch.B(.056*s,.43*s,.054*s,x+dx*.249*s,y+.318*s,z+dz*.224*s,'bark');
  for(const yy of [.14,.51])batch.B(.554*s,.055*s,.49*s,x,y+yy*s,z,'bark');
 }
 for(const [x,z] of [[10.49,10.22],[11.15,10.54],[10.43,11.02],[3.76,10.52]])crateAt(b,x,z,.91);
 for(const [x,z] of [[10.58,9.90],[11.23,9.91],[3.66,10.08]]){
  pallet(b,x,z,.88);motor(b,x,.143,z,.73);
 }
 function gear(batch,x,y,z,r=.24){
  batch.C(r*.82,.12,x,y,z,'machined','y',fine);
  for(let j=0;j<12;j++){const a=j*P/6;batch.B(.106,.106,.083,x+Math.cos(a)*r*.79,y,z+Math.sin(a)*r*.79,'graphite',0,-a);}
  batch.C(r*.38,.127,x,y,z,'graphite','y',cyl);
 }
 for(const [x,z] of [[9.13,11.35],[10.03,11.31],[2.56,8.51]]){
  pallet(b,x,z,.89);gear(b,x,.218,z,.21);gear(b,x,.345,z,.18);
 }
 // A real continuous perimeter except the gate and three conveyor apertures.
 function fence(x,z,a,c){
  const len=Math.hypot(a-x,c-z),n=Math.ceil(len/.83);
  const at=(i,y)=>[x+(a-x)*i,y,z+(c-z)*i];
  for(const h of [.087,.84])beam(at(0,h),at(1,h),h<.1?.047:.024,h<.1?'concrete':'graphite',false,.04);
  for(let j=0;j<=n;j++){const q=at(j/n,.45);B(.044,.82,.044,q[0],q[1],q[2],'zinc');B(.102,.075,.102,q[0],.084,q[2],'concrete');}
  for(let j=0;j<len/.19;j++){
   const a=j*.19/len,b=Math.min(1,a+.28/len);
   d.beam(at(a,.16),at(b,.76),.008,'metal');d.beam(at(b,.16),at(a,.76),.008,'metal');
  }
 }
 fence(.14,.14,11.86,.14);fence(.14,.14,.14,11.85);fence(11.86,.14,11.86,5.94);
 fence(11.86,9.05,11.86,11.86);fence(.14,11.86,6.28,11.86);fence(8.72,11.86,11.86,11.86);
 B(.91,1.04,1.12,5.75,.565,11.14,'silver');B(1.02,.13,1.25,5.75,1.15,11.14,'blue');
 B(.66,.40,.033,5.75,.751,11.704,'glass');B(.019,.40,.035,5.74,.751,11.726,'silver');
 B(.40,.34,.024,6.211,.754,11.09,'glass',0,P/2);B(.34,.119,.34,5.75,1.26,11.13,'zinc');
 for(const x of [6.38,8.67]){B(.152,.58,.17,x,.338,11.80,'zinc');B(.16,.11,.18,x,.586,11.8,'yellow');}
 beam([6.40,.515,11.75],[6.76,1.82,11.75],.04,'silver');
 for(let j=0;j<5;j++)d.B(.036,.101,.082,6.43+j*.066,.61+j*.239,11.75,'red',0,0,-.27);
 B(1.47,.41,.10,9.30,.59,11.86,'blue');B(1.40,.36,.064,9.30,.59,11.925,'brand');
 B(.115,.64,.11,8.75,.331,11.83,'metal');B(.115,.64,.11,9.85,.331,11.83,'metal');
 for(const x of [.32,7.58,11.61]){
  const z=x===11.61?9.97:11.53;
  C(.030,2.39,x,1.231,z,'graphite');C(.086,.105,x,.08,z,'concrete');
  beam([x,2.40,z],[x,2.52,z-.26],.027,'zinc',true);
  B(.175,.066,.116,x,2.514,z-.286,'lamp');
 }
 for(const [x,z] of [[3.36,3.15],[5.58,6.51],[9.82,3.95]])B(.49,.063,.092,x,x>8?2.03:2.91,z,'lamp');
 // Roof air handlers without tall exhaust stacks.
 for(const {x,z,y,base} of rooftop){
  for(const u of [-.268,.268])for(const v of [-.148,.148]){
   const foot=y(x+u)+.034;
   B(.076,Math.max(.014,base-foot),.074,x+u,(foot+base)/2,z+v,'graphite');
  }
  B(.64,.076,.46,x,base+.038,z,'graphite');B(.48,.187,.28,x,base+.1695,z,'silver');
  C(.112,.072,x,base+.299,z,'blue');
 }
 for(const Z of [forkLane.near+forkLane.reach,forkLane.far+forkLane.reach])for(const X of [-.165,.165])B(.054,.079,.32,forkLane.x+X,floorY+.0395,Z,'zinc');
 b.done();d.done();

 // Each physical stage is a rigid child of the appropriate joint; geometry
 // extends only from one pivot to the next, never from an interpolated point.
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
 function drawArm(z){
  const turret=group(moving,ROBOT_X,SHOULDER,z),upper=group(turret),elbow=group(upper,0,0,ARM_A),
    wrist=group(elbow,0,0,ARM_B),mark=batch(turret,true),a=batch(upper,true),f=batch(elbow,true),w=batch(wrist,true);
  mark.C(.177,.063,0,-.213,0,'machined');mark.C(.119,.227,0,-.110,0,'blue');
  a.C(.102,.272,0,0,0,'zinc','x');a.B(.139,.151,ARM_A+.018,0,0,ARM_A*.49,'silver');
  a.B(.16,.031,ARM_A*.62,0,.089,ARM_A*.42,'blue');
  a.beam([-.084,-.06,.01],[-.084,.044,ARM_A-.03],.015,'tire',true);
  f.C(.084,.231,0,0,0,'machined','x');f.B(.112,.114,ARM_B,.0,0,ARM_B*.47,'silver');
  f.B(.116,.019,ARM_B*.65,0,.066,ARM_B*.37,'blue');
  w.C(.078,.103,0,0,0,'graphite','x');w.C(.050,.112,0,-.057,0,'blue');w.B(.19,.034,.127,0,-.112,0,'machined');
  const fingers=[];
  for(const dir of [-1,1]){
   const j=group(wrist,dir*.102,-.139,0),k=batch(j,true);k.B(.029,.060,.106,0,0,0,'graphite');k.B(.061,.027,.103,-dir*.015,-.025,0,'metal');k.done();fingers.push(j);
  }
  for(const x of [mark,a,f,w])x.done();
  return {turret,upper,elbow,wrist,fingers,q:{}};
 }
 const arms=STATIONS.map(drawArm);
 const carrier=group(moving),cob=batch(carrier,true);
 cob.B(.59,.055,.63,0,.031,0,'graphite');
 for(const x of [-.216,.216])cob.B(.076,.10,.51,x,.09,0,'zinc');
 cob.C(.188,.398,0,.213,0,'blue','x',fine);cob.C(.148,.028,-.209,.213,0,'machined','x');
 cob.C(.128,.036,.208,.213,0,'graphite','x');
 for(let j=-3;j<=3;j++)cob.B(.31,.012,.030,0,.382-Math.abs(j)*.008,j*.038,'zinc');
 cob.done();
 const pieces=STATIONS.map((_,i)=>{
  const g=group(moving),b=batch(g);
  b.B(.127,.041,.139,0,0,0,i===1?'metal':'silver');
  for(const x of [-.041,.041])b.C(.020,.035,x,.031,0,i===2?'blue':'graphite');b.done();return g;
 });
 // A single slow straight forklift lane outside all mechanical workcells.
 const fork=group(moving),ch=batch(fork,true),mover=group(fork,0,0,0),forks=batch(mover,true),cargo=group(moving),cb=batch(cargo,true),fs={};
 ch.B(.58,.18,.91,0,.274,-.014,'yellow');ch.B(.59,.22,.31,0,.39,-.281,'yellow');
 ch.B(.47,.065,.54,0,.176,-.03,'graphite');
 for(const x of [-.279,.279])for(const z of [-.295,.267]){
  ch.C(.142,.109,x,.142,z,'tire','x',fine);
  ch.C(.068,.125,x,.142,z,'yellow','x');
 }
 for(const x of [-.232,.232])for(const z of [-.35,.068])ch.beam([x,.44,z],[x,1.09,z],.036,'graphite');
 ch.B(.53,.055,.50,0,1.10,-.145,'yellow');ch.B(.205,.064,.224,0,.50,-.19,'tire');ch.B(.205,.181,.047,0,.58,-.31,'tire');
 ch.beam([.04,.46,.08],[.04,.71,.14],.019,'steel',true);
 ch.put(ring,paint,palette.tire,.04,.74,.151,.091,.091,.022,-.71);
 for(const x of [-.177,.177]){ch.B(.051,.88,.065,x,.559,.42,'graphite');ch.C(.031,.62,x,.44,.37,'machined');}
 ch.C(.047,.058,.171,1.145,-.27,'beacon');
 for(const x of [-.201,.201])ch.B(.075,.058,.032,x,.376,.46,'lamp');
 forks.B(.44,.15,.063,0,.209,.45,'graphite');
 for(const x of [-.15,.15]){forks.B(.057,.036,.51,x,.063,.705,'machined');forks.B(.052,.153,.043,x,.141,.461,'graphite');}
 crateAt(cb,0,0,.66,0);
 for(const obj of [ch,forks,cb])obj.done();
 const rotors=[];
 for(const {x,z,base} of rooftop){
  const a=group(detail,x,base+.348,z),b=batch(a,true);
  for(let i=0;i<4;i++){const h=i*P/2;b.B(.217,.029,.067,Math.cos(h)*.084,0,Math.sin(h)*.084,'zinc',0,-h-.24);}
  b.C(.051,.049,0,0,0,'graphite');b.done();rotors.push(a);
 }
 const spindles=[];
 for(const [x,y,z] of [[8.71,.66,2.33],[1.40,.585,9.93],[2.48,.585,9.93]]){
  const g=group(moving,x,y,z),p=batch(g);p.B(.055,.098,.024,0,.062,0,'silver');p.C(.050,.10,0,0,0,'machined','x');p.done();spindles.push(g);
 }
 const lights=[[5.65,2.55,6.35],[9.90,1.84,4.24],[5.75,1.06,11.74]].map(a=>{
  const l=new T.PointLight(0xffe7c5,0,3.7,2);l.position.set(...a);fx.add(l);return l;
 });

 const path=batch(pathGroup),pathLocal=new T.Box3(),pathWorld=new T.Box3();
 for(const i of initial.access){
  const p=core.coords(i),q=verticeLocal(initial,p.x,p.z);
  path.B(1.003,.019,1.003,q.x,.017,q.z,'landing',0,0,0,.90+hash(p.x,p.z)*.15);
  pathLocal.expandByPoint(new T.Vector3(q.x-.502,0,q.z-.502));
  pathLocal.expandByPoint(new T.Vector3(q.x+.502,.04,q.z+.502));
 }
 path.done();
 let pose=initial;
 const bounds=new T.Box3(),localBox=new T.Box3(new T.Vector3(-.20,0,-.18),new T.Vector3(12.21,5.1,12.20)),tmp={};
 function setPose(p){
  pose={...p,...verticePose(p.x,p.z,p.turn)};
  root.position.set(p.x,0,p.z);root.rotation.y=pose.turn*P/2;
  root.updateMatrixWorld(true);bounds.copy(localBox).applyMatrix4(root.matrixWorld);
  if(!pathLocal.isEmpty())pathWorld.copy(pathLocal).applyMatrix4(root.matrixWorld);
 }
 setPose(initial);
 let time=3.2,lastDetail=null,shadow=false,running=false;
 function once(t){
  carrier.position.set(BELT_X,DECK,chassisAt(t));
  for(let i=0;i<arms.length;i++){
   const a=arms[i],s=armFrame(i,t,a.q),piece=pieces[i];
   a.turret.rotation.y=s.yaw;a.upper.rotation.x=-s.a;a.elbow.rotation.x=-s.e;a.wrist.rotation.x=s.a+s.e;
   for(let j=0;j<2;j++)a.fingers[j].position.x=(j?1:-1)*s.gap;
   if(s.part===2)piece.position.set(stationX(i),s.putY,carrier.position.z);
   else if(s.part===1)piece.position.set(s.x,s.y,s.z);
   else piece.position.set(6.88,.69,s.feedZ);
  }
  forkFrame(t,fs);fork.position.set(forkLane.x,floorY,fs.z);mover.position.y=fs.h;
  cargo.position.set(forkLane.x,floorY+.079+fs.h,fs.c);
  for(let i=0;i<rotors.length;i++)rotors[i].rotation.y=t*(4.11+i);
  for(let i=0;i<spindles.length;i++)spindles[i].rotation.x=t*(9.2+i*2.31);
 }
 once(3.2);
 function update(camera,frustum,frame={}){
  const distance=bounds.distanceToPoint(camera.position),s=frame.settings??{},night=frame.night||0;
  const shown=distance<106&&(!frustum||frustum.intersectsBox(bounds));
  pathGroup.visible=!pathWorld.isEmpty()&&pathWorld.distanceToPoint(camera.position)<106&&(!frustum||frustum.intersectsBox(pathWorld));
  root.visible=shown||pathGroup.visible;
  statics.visible=shown;moving.visible=shown;
  if(!shown){running=false;detail.visible=false;lastDetail=null;for(const l of lights)l.visible=false;return;}
  const above=s.operational!==0,more=distance<(above?37:23),active=distance<(above?37:21);
  if(lastDetail!==more){lastDetail=more;detail.visible=more;}
  // Retain robots/cargo in place even outside the animation budget.
  moving.visible=distance<72;
  const sh=!!s.shadows&&distance<18;
  if(sh!==shadow){shadow=sh;for(const o of statics.children)o.castShadow=sh;}
  for(const l of lights){l.visible=distance<20&&night>.10&&s.lights!==false;l.intensity=l.visible?night*3.15:0;}
  lamps.emissiveIntensity=.18+night*1.28;
  alarm.emissiveIntensity=.25+night*.7;
  if(!active||!frame.dt){running=false;return;}
  running=true;time+=Math.min(.10,frame.dt);once(time);
 }
 function blocks(x,z,r){
  const q=verticeLocal(pose,x,z,tmp);if(q.x<-r||q.z<-r||q.x>12+r||q.z>12+r)return false;
  if(verticeHit(q.x,q.z,r))return true;
  const dx=Math.abs(q.x-forkLane.x);
  return dx<forkLane.halfWidth+r&&q.z>fs.z-forkLane.back-r&&q.z<fs.z+forkLane.front+r||dx<.26+r&&Math.abs(q.z-fs.c)<.25+r;
 }
 function dispose(){root.removeFromParent();for(const m of instances)m.dispose();for(const o of owned)o.dispose();}
 return {root,statics,detail,moving,arms,carrier,pieces,update,once,setPose,blocks,dispose,running:()=>running};
}
