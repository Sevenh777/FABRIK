import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {TIMBER_NAME,TIMBER_PORTS,anchoredLocal,timberPose} from './timber-site-001.js?v=002';
import {TIMBER_SOLIDS,AISLES,hits,shuttle,CUT,cutState} from './timber-motion-001.js?v=001';

const palette={green:0x31563e,trim:0x6f8274,wood:0xd2b38b,bark:0x59412f,white:0xe5e0d5,
 roof:0x616969,steel:0x838c86,iron:0x414b47,black:0x292c29,ring:0x9a6f47,concrete:0xa7a090,
 joint:0x858379,sawdust:0xc9aa72,yellow:0xb68b3f,brick:0x7d4c3d,oil:0x716758,
 glass:0x769086,gate:0xa84738,light:0xffe3b6,beacon:0xffa130};
const hash=(a,b)=>{const x=Math.sin(a*83.479+b*29.731+17.78)*43758.5453;return x-Math.floor(x);};
const size=96,P=Math.PI,up=new T.Vector3(0,1,0);
const spots=[[1.18,2.20,2.30],[4.55,2.65,4.43],[9.83,2.12,6.59],[.67,2.58,11.58],[11.47,2.58,9.24],[5.92,1.44,11.54]];
function grain(kind){
 const pixels=new Uint8Array(size*size*4);
 for(let v=0;v<size;v++)for(let u=0;u<size;u++){
  const noise=hash(u,v),x=u/size,y=v/size;
  const radial=Math.hypot((x-.51)*1.02,(y-.48)*.97);
  let shade=kind==='roof'?215+Math.sin(u*P/2)*23+noise*16:
   kind==='end'?226+Math.sin(radial*175+Math.sin(v*.14)*.34)*19+noise*10:
   kind==='wood'||kind==='bark'?216+Math.sin(u*1.72+Math.sin(v*.115)*1.2)*15+
    Math.sin(u*.38+v*.016)*9+noise*(kind==='bark'?21:10):
    218+9*Math.cos(u*.44)*Math.sin(v*.39)+noise*25;
  const i=4*(u+size*v);
  pixels[i]=shade; pixels[i+1]=shade; pixels[i+2]=shade; pixels[i+3]=255;
 }
 const t=new T.DataTexture(pixels,size,size,T.RGBAFormat);
 // NPOT power is fine in the same WebGL2 profile used by the game.
 t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;
}
function signTexture(){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=640;c.height=160;
 const g=c.getContext('2d');if(!g)return null;
 g.fillStyle='#31563E';g.fillRect(0,0,640,160);g.strokeStyle='#B6A989';g.lineWidth=5;g.strokeRect(7,7,626,146);
 g.fillStyle='#D2B38B';g.beginPath();g.ellipse(85,80,53,49,-.11,0,P*2);g.fill();
 for(let i=0;i<5;i++){
  g.strokeStyle='#59412F';g.lineWidth=i===0?5:3;g.beginPath();g.ellipse(86-i,80+i,50-i*8,46-i*8,-.15-i*.045,0,P*2);g.stroke();
 }
 g.font='900 104px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#E5E0D5';g.fillText(TIMBER_NAME,387,86);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
export function createTimber(scene,core,pose){
 const root=new T.Group();root.name='timber';scene.add(root);
 const meshes=new Set(),resources=new Set(),obj=new T.Object3D(),col=new T.Color();
 const own=g=>(resources.add(g),g);
 const box=own(new T.BoxGeometry()),cyl=own(new T.CylinderGeometry(1,1,1,10)),fine=own(new T.CylinderGeometry(1,1,1,18));
 const troncoGeo=own(new T.CylinderGeometry(1,.95,1,14)),cone=own(new T.CylinderGeometry(.82,1,1,12)),tire=own(new T.TorusGeometry(1,.24,7,16));
 const tex={wood:own(grain('wood')),bark:own(grain('bark')),roof:own(grain('roof')),concrete:own(grain('concrete')),end:own(grain('end'))};
 const blankSign=signTexture();if(blankSign)own(blankSign);
 const mats={},casts=own(new T.MeshStandardMaterial({roughness:.82})),castMet=own(new T.MeshStandardMaterial({roughness:.82,metalness:.24}));
 for(const [id,color] of Object.entries({...palette,end:0xd2b38b})){
  mats[id]=own(new T.MeshStandardMaterial({color,roughness:.82,map:tex[id]||null,
   metalness:['steel','roof','iron'].includes(id)?.24:0,emissive:id==='light'||id==='beacon'?color:0,emissiveIntensity:.1}));
 }
 mats.brand=own(new T.MeshStandardMaterial({color:blankSign?0xffffff:palette.green,map:blankSign,roughness:.86,emissive:palette.green,emissiveIntensity:.15}));
 mats.brand.name='timber-gate-sign';
 const staticGroup=new T.Group(),details=new T.Group(),mobile=new T.Group(),ambient=new T.Group(),apron=new T.Group();
 for(const g of [staticGroup,details,mobile,ambient,apron])root.add(g);
 // One instanced draw per shared material/geometry in each rigid assembly.
 function batch(g,bake=false){
  const data=new Map();
  function put(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0,shade=1,q=null){
   let m=data.get(geo);if(!m)data.set(geo,m=new Map());
   const tint=tex[mat]||['brand','light','beacon'].includes(mat)?null:palette[mat];
   const key=tint===null?mat:['steel','iron'].includes(mat)?'@metal':'@solid';
   let a=m.get(key);if(!a)m.set(key,a=[]);
   obj.position.set(x,y,z);obj.scale.set(w,h,d);
   if(q)obj.quaternion.copy(q);else obj.rotation.set(rx,ry,rz);
   obj.updateMatrix();a.push([obj.matrix.clone(),shade,tint]);
  }
  const B=(w,h,d,x,y,z,m='iron',rx=0,ry=0,rz=0,k=1)=>put(box,m,x,y,z,w,h,d,rx,ry,rz,k);
  const C=(r,h,x,y,z,m='steel',axis='y',geo=cyl,k=1)=>put(geo,m,x,y,z,r,h,r,axis==='z'?P/2:0,0,axis==='x'?P/2:0,k);
  function beam(a,b,w,m='iron',round=false,d=w){
   const from=new T.Vector3(...a),v=new T.Vector3(...b).sub(from),n=v.length();
   if(n<.001)return;
   from.addScaledVector(v,.5);const q=new T.Quaternion().setFromUnitVectors(up,v.normalize());
   put(round?cyl:box,m,from.x,from.y,from.z,w,n,d,0,0,0,1,q);
  }
  function log(x,y,z,r,l,axis='z',shade=1){
   C(r,l,x,y,z,'bark',axis,troncoGeo,shade);
   for(const sign of [-1,1])C(r*.976,.009,x+(axis==='x'?sign*l*.5:0),y,z+(axis==='z'?sign*l*.5:0),'end',axis,troncoGeo,shade);
  }
  function done(){
   // Moving hulls are small rigid assemblies. Bake their matte details per
   // material instead of issuing an extra draw for every primitive type.
   if(bake){
    for(const [key,mat] of [['@solid',casts],['@metal',castMet]]){
     const parts=[];
     for(const [geo,byMat] of data){
      for(const [matrix,shade,tint] of byMat.get(key)||[]){
       const p=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(matrix);
       const count=p.attributes.position.count,colors=new Float32Array(count*3);
       col.setHex(tint).multiplyScalar(shade);
       for(let i=0;i<colors.length;i+=3){colors[i]=col.r;colors[i+1]=col.g;colors[i+2]=col.b;}
       p.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(p);
      }
      byMat.delete(key);
     }
     if(parts.length){
      const geo=own(mergeGeometries(parts));for(const p of parts)p.dispose();
      const m=new T.Mesh(geo,own(new T.MeshStandardMaterial({vertexColors:true,roughness:mat.roughness,metalness:mat.metalness})));
      m.receiveShadow=true;g.add(m);
     }
    }
   }
   for(const [geo,byMat] of data)for(const [material,items] of byMat){
    const mesh=new T.InstancedMesh(geo,material==='@metal'?castMet:material==='@solid'?casts:mats[material],items.length);
    for(let i=0;i<items.length;i++){mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,(items[i][2]===null?col.setRGB(1,1,1):col.setHex(items[i][2])).multiplyScalar(items[i][1]));}
    mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=true;g.add(mesh);meshes.add(mesh);
   }
   data.clear();
  }
  return {B,C,beam,log,put,done};
 }
 const {B,C,beam,log,done}=batch(staticGroup);
 const d=batch(details);
 const floor=.045;
 B(12,.055,12,6,.013,6,'concrete');
 for(let j=1;j<6;j++){
  B(.014,.003,11.5,j*2,.0425,6,'joint');B(11.5,.003,.014,6,.0425,j*2,'joint');
 }
 // Ground features are planar and inside the reservation, never obstacles.
 for(let i=0;i<88;i++){
  const x=.35+11.3*hash(i,7),z=.35+11.3*hash(i,9);
  if(x<6.75&&z<8)d.B(.10+hash(i,15)*.23,.002,.035+hash(i,11)*.12,x,.043+i*.000001,z,'sawdust',0,hash(i,5)*P,0,.68+hash(i,3)*.30);
 }
 for(const k of [-.36,.36])for(let j=0;j<16;j++){
  const t=j/16,x=7.55+k+Math.sin(t*1.55)*1.28,z=11.73-t*3.92;
  d.B(.087,.002,.28,x,.044,z,'oil',0,-Math.atan(.51*Math.cos(t*1.55)),0,.88);
 }
 function sign(x,y,z,w,angle=0){
  B(w+.075,w*.27,.073,x,y,z,'wood',0,angle);
  B(w,w*.25,.079,x,y,z+.012,'brand',0,angle);
 }
 function gable(x0,x1,z0,z1,e,open,clearIntake=false){
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,depth=z1-z0,lift=w*.22,hip=e+lift;
  // The clear-span receiving canopy keeps vertical supports out of the middle belt.
  for(const xx of [x0,x1])for(const zz of clearIntake?[z0,z1]:[z0,(z0+z1)/2,z1]){
   B(.23,.17,.23,xx,.126,zz,'concrete'); B(.145,e,.15,xx,e/2+.04,zz,'bark');
   for(const y of [.33,e-.09])d.B(.163,.06,.166,xx,y,zz,'iron');
   beam([xx,e-.53,zz],[xx+(xx===x0?.44:-.44),e+.02,zz],.071,'bark');
  }
  for(const xx of [x0,x1]) B(.17,.17,depth+.22,xx,e, z,'green');
  for(const zz of [z0,z1,(z0+z1)/2]){
   beam([x0,e,zz],[x1,e,zz],.112,'bark');
   for(const s of [-1,1]){
    beam([x+s*w/2,e,zz],[x,hip,zz],.12,'bark');
    beam([x+s*w*.26,e,zz],[x+s*w*.085,hip-lift*.16,zz],.067,'bark');
   }
   beam([x,e,zz],[x,hip,zz],.091,'bark');
  }
  const slope=Math.atan(lift/(w*.5)), span=Math.hypot(w*.5,lift)+.19;
  for(const s of [-1,1]){
   B(span,.095,depth+.36,x+s*w*.255,e+lift*.5,z,'roof',0,0,-s*slope);
   for(let n=0;n<Math.ceil(w*6);n++){
    const dist=.02+n*(w*.5)/(Math.ceil(w*6)-1);
    d.B(.021,.023,depth+.34,x+s*dist,hip-dist*Math.tan(slope)+.057,z,'steel',0,0,-s*slope,.80+(n%4)*.025);
   }
   for(const zz of [z-depth*.22,z+depth*.21]) d.B(span*.32,.022,.42,x+s*w*.27,e+lift*.46+.062,zz,'joint',0,0,-s*slope);
   B(.069,.088,depth+.39,x+s*(w*.5+.09),e-.03,z,'iron');
   if(!open)B(.081,e-.22,depth,x+s*w*.5,(e+.06)*.5,z,'wood');
  }
  B(.11,.072,depth+.39,x,hip+.025,z,'steel');
  if(!open)B(w,.128+e,.085,x,e/2+.085,z0,'wood');
  for(let n=0;n<Math.floor(w/.12);n++){
   const xx=x0+.065+n*.12,h=lift*(1-Math.abs(xx-x)/(w*.5));
   if(h>.02)B(.115,h+.048,.082,xx,e+h/2,z1+.025,'wood',0,0,0,.75+hash(n,29)*.24);
  }
  for(const x of [x0+.26,x1-.26])B(.24,.055,.16,x,e-.15,z1-.18,'light');
 }
 gable(2.70,6.60,1.05,6.43,2.48,true);
 gable(.41,1.99,1.06,4.00,1.88,true,true);
 gable(9.02,11.49,3.59,6.87,2.23,false);
 for(const x of [9.0,11.5])for(let j=0;j<25;j++)
  d.B(.024,1.91,.024,x,1.03,3.65+j*.13,'bark',0,0,0,.73+hash(j,3)*.22);
 for(const x of [9.58,10.91]){
  B(1.15,1.81,.10,x,.96,5.24,'black');B(1.08,.53,.09,x,1.75,6.91,'green');
  for(const side of [-.59,.59])B(.10,1.93,.11,x+side,1.01,6.95,'green');
 }
 // Dry kilns, flanged ducting, biomass boiler, baghouse and fan heads.
 for(const x of [7.68,8.64]){
  B(.90,1.68,2.63,x,.88,1.92,'steel');B(.96,.13,2.75,x,1.77,1.92,'roof',.045);
  for(let j=0;j<15;j++)d.B(.032,1.62,.071,x-.451,.89,.64+j*.18,'iron');
  B(.73,1.37,.066,x,.76,3.25,'iron');B(.56,1.24,.071,x,.74,3.295,'trim');
  d.B(.22,.04,.06,x+.13,.84,3.35,'black');beam([x,1.79,1.95],[x,2.10,1.95],.093,'steel',true);
  beam([x,2.10,1.95],[x,2.10,.90],.093,'steel',true);
 }
 B(1.05,1.30,1.12,10.91,.72,1.94,'iron');B(.92,.11,1.2,10.91,1.44,1.94,'green');
 B(.72,.60,.091,10.91,.66,2.49,'black');B(.67,.54,.092,10.91,.66,2.53,'brick');
 C(.159,1.58,11.27,2.26,1.87,'brick', 'y',fine);
 for(const y of [1.50,1.91,2.33,2.77,3.055])C(.182,.052,11.27,y,1.87,'iron', 'y',fine);
 for(const x of [9.58,10.47]){
  C(.38,1.45,x,1.18,.97,'steel','y',fine);C(.39,.33,x,1.99,.97,'steel','y',cone);
  for(const y of [.61,1.10,1.65,1.88])C(.392,.033,x,y,.97,'iron','y',fine);
  for(const d of [-.25,.25])for(const v of [-.25,.25])B(.067,.57,.067,x+d,.316,.97+v,'iron');
  beam([x,2.03,.97],[x,2.29,.97],.087,'steel',true);
 }
 beam([9.58,2.29,.97],[11.09,2.29,.97],.096,'steel',true);
 beam([11.09,2.29,.97],[11.09,1.53,1.43],.096,'steel',true);
 // Mill hardware. Stock stays below roof and clear of belts and swept aisles.
 function conveyor(cx,cz,len,axis,deck,width=.66){
  const X=(u,v)=>cx+(axis==='x'?v:u),Z=(u,v)=>cz+(axis==='x'?u:v);
  for(const s of [-1,1]){
   B(axis==='x'?len:.065,.09,axis==='x'?.065:len,X(s*width*.52,0),deck-.018,Z(s*width*.52,0),'yellow');
   for(const t of [-len*.39,len*.39]){
    B(.07,deck-.08,.07,X(s*width*.45,t),deck/2,Z(s*width*.45,t),'iron');
    d.B(.12,.028,.12,X(s*width*.45,t),.055,Z(s*width*.45,t),'steel');
   }
  }
  for(let k=0;k<Math.round(len/.136);k++){
   const t=-len*.48+k*.134;
   C(.037,width,X(0,t),deck-.038,Z(0,t),'steel',axis==='x'?'z':'x');
  }
 }
 if(!pose.linked)for(const p of (pose.ports||TIMBER_PORTS)){
  conveyor(.895,p.local.z,1.75,'x',p.height);
  B(.06,.14,.79,.062,.13,p.local.z,'iron');
  for(const s of [-1,1])B(.07,.40,.11,.24,.23,p.local.z+s*.345,'green');
 }
 conveyor(CUT.x,3.82,4.58,'z',CUT.y-CUT.radius,.91);
 conveyor(5.62,3.95,3.98,'z',.38,.81);
 B(1.30,.25,1.02,CUT.x,.27,CUT.z,'iron');B(.24,.40,.65,3.39,.32,3.73,'green');
 for(const x of [3.53,4.40]){C(.15,.27,x,.46,3.68,'green','x');C(.097,.37,x,.56,3.82,'iron','x');}
 C(.07,.81,CUT.x,.39,CUT.z,'steel','x');
 for(const x of [3.48,4.40]){
  beam([x,.29,3.66],[x,.53,3.93],.03,'black',true);
  for(const z of [3.61,3.95])C(.036,.06,x,.51,z,'steel');
 }
 // Feed and discharge shrouds conceal the only time the cyclic stock resets.
 B(1.38,.91,1.37,3.94,.50,1.51,'green');B(1.45,.12,1.43,3.94,.995,1.51,'roof');
 B(.96,.36,.019,3.94,.51,2.201,'black');
 for(const x of [3.36,4.52])B(.11,.73,1.08,x,.42,5.96,'green');
 B(1.24,.095,1.13,3.94,.83,5.99,'roof');
 B(1.17,.65,.081,3.94,.38,6.53,'iron');
 // Feed shielding beyond the blade is modelled as side panels, not a false wall.
 for(const x of [3.27,4.61])B(.07,.43,.94,x,.29,5.66,'steel');
 function pile(x,z,n,length=.94,axis='x',rows=3){
  const r=.101;
  for(let level=0;level<rows;level++)for(let k=0;k<n-level;k++){
   const off=(k-(n-level-1)/2)*r*2.02,l=length*(.91+hash(k,level+13)*.16), y=floor+r+level*r*1.71;
   log(x+(axis==='z'?off:0),y,z+(axis==='x'?off:0),r,l,axis,.67+hash(k+13,level)*.33);
  }
 }
 function bundle(b,x,z,w,l,rows,y=floor){
  for(const side of [-1,1])b.B(.082,.065,l,x+w*.29*side,y+.033,z,'bark');
  for(let h=0;h<rows;h++)for(let j=0;j<5;j++)b.B(w/5-.009,.054,l,x-w*.40+j*w*.20,y+.091+h*.057,z,'wood',0,0,0,.7+hash(j,h+3)*.29);
  for(const s of [-1,1]){
   b.B(w+.018,.013,.042,x,y+.069+rows*.057,z+s*l*.32,'iron');
   for(const e of [-1,1])b.B(.012,rows*.057,.042,x+e*w*.50,y+.065+rows*.057*.5,z+s*l*.32,'iron');
  }
 }
 pile(1.96,7.11,5,1.46,'x',3);
 pile(6.62,8.77,5,1.17,'z',3);
 bundle({B},4.65,7.76,.83,.75,5);bundle({B},5.42,7.79,.52,.57,4);
 for(let j=0;j<4;j++)bundle({B},1.05+j*.91,10.86,.77,.76,3+(j%3));
 for(const x of [9.61,10.89])bundle({B},x,5.88,.83,.61,6);
 bundle({B},11.01,7.91,.73,.74,4);bundle({B},11.01,10.82,.73,.74,3);
 function crate(x,z,s){
  B(s,s,s,x,s*.5+floor,z,'wood');
  for(const q of [-1,1]){
   for(const y of [floor+.02,floor+s-.04])B(s+.037,.065,.044,x,y,z+q*s*.5,'bark');
   beam([x-s*.42,.12,z+q*s*.506],[x+s*.42,s-.014,z+q*s*.506],.051,'bark');
  }
 }
 crate(10.61,8.22,.29);crate(11.27,10.79,.36);crate(11.19,10.45,.30);crate(5.78,11.29,.23);
 // Open gate held up; fence segments stop at conveyor and vehicle apertures.
 function fence(a,b){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.81);
  for(const y of [.083,.83])beam([a[0],y,a[1]],[b[0],y,b[1]],y<.1?.055:.025,y<.1?'concrete':'iron',false,.035);
  for(let j=0;j<=n;j++){
   const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   B(.054,.84,.054,x,.436,z,'steel'); B(.106,.08,.106,x,.079,z,'concrete');
  }
  // Shared strip geometry mimics the mesh without a mesh/material per wire.
  for(let j=0;j<len/.18;j++){
   const t=j*.18/len,t2=Math.min(1,t+.29/len);
   const p=(v,y)=>[a[0]+(b[0]-a[0])*v,y,a[1]+(b[1]-a[1])*v];
   d.beam(p(t,.18),p(t2,.77),.009,'steel');d.beam(p(t2,.18),p(t,.77),.009,'steel');
  }
 }
 fence([.16,.17],[11.84,.17]);fence([11.84,.17],[11.84,11.84]);
 if(pose.linked)fence([.16,.17],[.16,11.84]);
 else{fence([.16,.17],[.16,.98]);fence([.16,4.03],[.16,11.84]);}
 fence([.16,11.84],[6.26,11.84]);fence([8.77,11.84],[11.84,11.84]);
 B(.88,1.02,1.03,5.90,.555,11.016,'white');B(.98,.1,1.15,5.90,1.105,11.016,'green');
 B(.65,.40,.025,5.9,.76,11.54,'glass');B(.023,.39,.02,5.90,.76,11.56,'iron');
 for(const x of [6.41,8.67]){B(.16,2.12,.16,x,1.10,11.67,'bark');B(.25,.10,.23,x,.09,11.67,'concrete');}
 sign(7.54,1.95,11.70,2.42);
 B(.18,.52,.20,8.59,.31,11.49,'yellow');beam([8.57,.52,11.49],[7.96,1.70,11.49],.041,'white');
 for(let i=0;i<4;i++)d.B(.14,.046,.095,8.52-i*.142,.62+i*.276,11.49,'gate',0,0,-1.09);
 for(const [x,y,z] of spots){
  if(y===2.58){C(.034,y,x,y/2,z,'iron');C(.095,.11,x,.10,z,'concrete');}
  B(.21,.077,.13,x,y,z,'iron');B(.17,.043,.109,x,y-.048,z,'light');
 }
 done();d.done();

 const makeGroup=(x=0,y=0,z=0,parent=mobile)=>{const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a;};
 const rotor=makeGroup(CUT.x,.395,CUT.z),carbide=new T.Shape();
 for(let j=0;j<28;j++)for(const [f,r] of [[0,.265],[.53,.299],[.72,.308],[.91,.268]]){
  const a=(j+f)*2*P/28,x=Math.cos(a)*r,y=Math.sin(a)*r;
  if(!j&&!f)carbide.moveTo(x,y);else carbide.lineTo(x,y);
 }
 const disk=own(new T.ExtrudeGeometry(carbide,{depth:.017,bevelEnabled:false,curveSegments:1}));
 disk.translate(0,0,-.0085);disk.rotateY(P/2);
 rotor.add(new T.Mesh(disk,mats.steel));
 const rb=batch(rotor);rb.C(.070,.081,0,0,0,'iron','x');rb.done();
 const raw=makeGroup(CUT.x,CUT.y,CUT.start),rawParts=batch(raw);
 rawParts.C(CUT.radius,1,0,0,0,'bark','z',troncoGeo);rawParts.done();
 const tailCap=new T.Mesh(fine,mats.end);tailCap.rotation.x=P/2;tailCap.scale.set(CUT.radius*.974,.01,CUT.radius*.974);mobile.add(tailCap);
 const boards=makeGroup(CUT.x,CUT.y,CUT.start),bp=batch(boards);
 for(let j=0;j<5;j++){const yy=(j-2)*.048;bp.B(2*Math.sqrt(CUT.radius**2-yy**2)*.92,.043,1,0,yy,0,'wood');}
 bp.done();

 // These baffles hide entry/exit resets but leave the cutting line open.
 const hoodBatch=batch(details);
 for(const x of [3.30,4.59])hoodBatch.B(.11,.67,.33,x,.405,5.98,'green');
 hoodBatch.done();

 const fans=[];
 for(const [x,y,z] of [[1.56,2.16,1.98],[8.59,1.90,.81],[10.92,2.67,4.90]]){
  const fan=makeGroup(x,y,z),fb=batch(fan);fb.C(.08,.095,0,0,0,'iron');
  for(let j=0;j<5;j++){const a=j*2*P/5;fb.B(.26,.028,.071,.135*Math.cos(a),0,.135*Math.sin(a),'steel',0,-a-.30,0);}
  fb.done();fans.push(fan);
 }
 const rollers=[];
 for(const z of [2.52,3.03,4.36,4.77,5.33]){
  const g=makeGroup(CUT.x,.342,z),b=batch(g);
  b.B(.81,.014,.022,0,.034,0,'iron');b.B(.81,.022,.014,0,0,.034,'iron');
  b.done();rollers.push(g);
 }
 function vehicle(s){
  const hull=makeGroup(0,floor,0);hull.rotation.y=s.yaw;
  const l=s.loader,w=l?.94:.65,r=l?.216:.148,base=batch(hull,true);
  base.B(w,.16,1.08,0,.236,0,'yellow');base.B(w*.97,.19,.34,0,.34,-.34,'green');
  base.B(w*.84,.12,.43,0,.47,-.30,'yellow');base.B(w*.88,.06,.48,0,.165,-.10,'iron');
  for(const side of [-1,1])for(const z of [-.35,.31]){
   base.C(r,.132,side*w*.477,r,z,'black','x',fine);
   base.C(r*.62,.159,side*w*.477,r,z,'steel','x');
   base.C(r*.40,.170,side*w*.477,r,z,'yellow','x');
   for(let j=0;j<10;j++){const a=j*2*P/10;base.B(.102,.036,.056,side*w*.49,r+Math.cos(a)*r*.96,z+Math.sin(a)*r*.96,'black',a);}
  }
  for(const x of [-w*.41,w*.41])for(const z of [-.44,.08]){
   base.beam([x,.45,z],[x,l?1.40:1.17,z],.036,'iron');
   if(l)base.B(.019,.48,.41,x,1.05,-.16,'glass');
  }
  base.B(w*.92,.05,.58,0,l?1.42:1.19,-.18,'green');
  base.B(.21,.07,.23,-.06,.53,-.21,'black');base.B(.21,.21,.046,-.06,.63,-.32,'black');
  base.beam([.02,.49,.02],[.02,.71,.075],.024,'steel',true);
  base.put(tire,'black',.02,.73,.076,.088,.088,.035,-.78);
  base.C(.040,.055,w*.27,l?1.47:1.24,-.36,'beacon');
  for(const x of [-w*.34,w*.34])base.B(.092,.065,.036,x,.40,.54,'light');
  const cargo=makeGroup(),cb=batch(cargo),state={};
  if(l)cb.log(0,0,0,.121,.95,'x');else bundle(cb,0,0,.56,.48,3,0);
  cb.done();
  let update;
  if(!l){
   for(const x of [-.197,.197]){base.B(.055,1.12,.085,x,.64,.49,'iron');base.C(.037,.74,x,.49,.415,'steel');}
   base.B(.43,.065,.083,0,1.20,.49,'iron');
   const carriage=makeGroup(0,0,0,hull),f=batch(carriage);
   f.B(.48,.15,.062,0,.223,.53,'iron');
   for(const x of [-.16,.16]){f.B(.069,.038,.56,x,.055,.801,'steel');f.B(.069,.17,.045,x,.14,.535,'iron');}
   f.done();
   update=(t)=>{
    shuttle(s,t,state);
    const h=state.lift*.42;carriage.position.y=h;
    cargo.position.set(s.axis==='x'?state.cargo:s.cross,floor+.078+state.cargoY*.42,s.axis==='x'?s.cross:state.cargo);
   };
   cargo.rotation.y=s.yaw;
  }else{
   const arm=makeGroup(0,.77,.28,hull),stick=makeGroup(0,0,.58,arm),grip=makeGroup(0,0,.50,stick),a=batch(arm),b=batch(stick),ga=batch(grip);
   a.B(.153,.16,.63,0,0,.29,'yellow');a.C(.091,.22,0,0,.57,'steel','x');
   b.B(.12,.12,.52,0,0,.25,'yellow');b.C(.066,.16,0,0,.49,'steel','x');
   ga.B(.37,.07,.13,0,.0,0,'iron');ga.done();a.done();b.done();
   const jaws=[];
   for(const sign of [-1,1]){
    const j=makeGroup(0,0,sign*.142,grip),m=batch(j);
    m.beam([0,0,0],[0,-.14,sign*.055],.028,'iron');
    m.beam([0,-.14,sign*.055],[0,-.263,-sign*.033],.029,'iron');m.done();jaws.push(j);
   }
   const strut=(r,mat)=>{
    const o=new T.Mesh(cyl,mats[mat]);o.scale.set(r,1,r);hull.add(o);return o;
   };
   const pistons=[strut(.043,'iron'),strut(.026,'steel'),strut(.034,'iron'),strut(.021,'steel'),strut(.012,'black')];
   const v=new T.Vector3();
   const mount=(o,ax,ay,az,bx,by,bz)=>{
    v.set(bx-ax,by-ay,bz-az);o.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);o.scale.y=v.length();
    o.quaternion.setFromUnitVectors(up,v.normalize());
   };
   update=(t)=>{
    shuttle(s,t,state);
    // Analytic planar two-link inverse kinematics keeps pivot endpoints,
    // hydraulic rods and the suspended log coincident throughout the cycle.
    const targetY=.121+.27+state.lift*.46,targetZ=s.reach;
    const y=targetY-.77,z=targetZ-.28;
    const elbow=-Math.acos(T.MathUtils.clamp((y*y+z*z-.58**2-.50**2)/(2*.58*.50),-1,1));
    const angle=Math.atan2(y,z)-Math.atan2(.50*Math.sin(elbow),.58+.50*Math.cos(elbow));
    arm.rotation.x=-angle;stick.rotation.x=-elbow;grip.rotation.x=angle+elbow;
    for(let j=0;j<2;j++)jaws[j].rotation.x=(j?1:-1)*.57*(1-state.grip);
    cargo.position.set(s.cross,floor+.121+state.cargoY*.46,state.cargo);
    const A=.77+.39*Math.sin(angle),Q=.28+.39*Math.cos(angle);
    mount(pistons[0],.12,.53,.37,.12,(A+.53)/2,(Q+.37)/2);
    mount(pistons[1],.12,(A+.53)/2,(Q+.37)/2,.12,A,Q);
    const E=.77+.49*Math.sin(angle),J=.28+.49*Math.cos(angle),K=E+.32*Math.sin(angle+elbow),L=J+.32*Math.cos(angle+elbow);
    mount(pistons[2],-.116,E,J,-.116,(E+K)/2,(J+L)/2);
    mount(pistons[3],-.116,(E+K)/2,(J+L)/2,-.116,K,L);
    mount(pistons[4],-.147,.76,.34,-.147,E,J);
   };
  }
  base.done();
  return {s,state,hull,cargo,update(t){update(t);hull.position.x=state.x;hull.position.z=state.z;}};
 }
 const fleet=AISLES.map(vehicle);for(const f of fleet)f.update(0);

 function particles(n,color,size){
  const geometry=own(new T.BufferGeometry()),xyz=new Float32Array(n*3),fade=new Float32Array(n);
  geometry.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('fade',new T.BufferAttribute(fade,1).setUsage(T.DynamicDrawUsage));
  const material=own(new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{c:{value:new T.Color(color)},size:{value:size},pixels:{value:550}},
   vertexShader:'attribute float fade; varying float a; uniform float size,pixels; void main(){a=fade;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(size*pixels/max(1.,-q.z),1.,64.);}',
   fragmentShader:'varying float a; uniform vec3 c; void main(){vec2 p=gl_PointCoord-.5;float f=1.-smoothstep(.06,.5,length(p));gl_FragColor=vec4(c,a*f);}' }));
  const p=new T.Points(geometry,material);p.frustumCulled=false;ambient.add(p);
  return {geometry,xyz,fade,material,p,n};
 }
 const dust=particles(26,0xeac48a,.045),smoke=particles(18,0x807a70,.30);
 const lights=spots.filter((_,i)=>[1,2,3].includes(i)).map(([x,y,z])=>{
  const light=new T.PointLight(0xffdab0,0,3.4,2);light.position.set(x,y-.13,z);ambient.add(light);return light;
 });
 const rough=batch(apron);
 const bounds=new T.Box3(),spanBounds=new T.Box3(),linkBounds=new T.Box3(),cen=new T.Vector3(),windowBox=new T.Box3(new T.Vector3(-.08,0,-.08),new T.Vector3(12.08,5.6,12.08));
 const target=new T.Vector3(),snap={};
 // An approach uses already-validated cells. It touches the existing road;
 // it is not part of the 144-cell lot or the serialized network.
 for(const i of pose.approachSet){
  if(core.publicRoads.mask[i])continue;
  const p=core.coords(i),q=anchoredLocal(pose,p.x,p.z);
  rough.B(1.001,.014,1.001,q.x,.023,q.z,'concrete',0,0,0,.84+hash(p.x,p.z)*.12);
 }
 const support=[];
 if(pose.linked){
  const track=[];
  for(const i of pose.link){
   const p=core.coords(i),q=anchoredLocal(pose,p.x,p.z);
   track.push({...q,road:!!core.publicRoads.mask[i]||!pose.linkCells?.has(i)});
   linkBounds.expandByPoint(new T.Vector3(q.x-.4,0,q.z-.4));
   linkBounds.expandByPoint(new T.Vector3(q.x+.4,3.2,q.z+.4));
  }
  // The company link is overhead, leaving public roads usable. Supports are
  // installed off the road and inside the already verified link cells.
  for(let j=0;j<track.length;j++){
   const a=track[j],y=2.65;
   if(j){const b=track[j-1],x=(a.x+b.x)/2,z=(a.z+b.z)/2,alongX=Math.abs(a.x-b.x)>.5;
    rough.B(alongX?1.02:.56,.27,alongX?.56:1.02,x,y,z,'green');
    rough.B(alongX?1.02:.61,.07,alongX?.61:1.02,x,y+.17,z,'roof');
    rough.B(alongX?1.02:.61,.05,alongX?.61:1.02,x,y-.17,z,'iron');
   }
   if(j%3===1&&j<track.length-1&&!a.road){
    rough.B(.113,y-.25,.113,a.x,(y-.25)/2,a.z,'steel');
    rough.B(.22,.15,.22,a.x,.075,a.z,'concrete');support.push(a);
   }
  }
  const e=track.at(-1);
  rough.B(.61,1.16,.61,e.x,2.07,e.z,'iron'); // Enclosed material drop inside the hall.
 }
 rough.done();
 function setPose(p){
  pose={...p,...timberPose(p.x,p.z,p.turn)};
  root.position.set(pose.x,0,pose.z);root.rotation.y=pose.turn*P/2;
  root.scale.z=pose.mirror??1;
  if(blankSign){blankSign.repeat.x=root.scale.z;blankSign.offset.x=root.scale.z<0?1:0;}
  root.updateMatrixWorld(true);
  bounds.copy(windowBox).applyMatrix4(root.matrixWorld);bounds.getCenter(cen);
  if(!linkBounds.isEmpty())spanBounds.copy(linkBounds).applyMatrix4(root.matrixWorld);
 }
 setPose(pose);
 let t=0,active=true,visible=true,shadowing=false;
 function update(camera,frustum,frame={}){
  const settings=frame.settings??{},distance=bounds.distanceToPoint(camera.position);
  visible=distance<105&&(!frustum||frustum.intersectsBox(bounds));
  const spanVisible=!spanBounds.isEmpty()&&spanBounds.distanceToPoint(camera.position)<80&&(!frustum||frustum.intersectsBox(spanBounds));
  root.visible=visible||spanVisible;
  staticGroup.visible=visible;apron.visible=root.visible;
  if(!visible){details.visible=mobile.visible=ambient.visible=false;return;}

  const near=distance<24,high=settings.operational!==0;
  details.visible=distance<(high?42:24);mobile.visible=distance<60;
  active=distance<36;
  const nextShadow=!!settings.shadows&&near;
  if(shadowing!==nextShadow){shadowing=nextShadow;for(const m of staticGroup.children)m.castShadow=nextShadow;}

  ambient.visible=distance<30;
  dust.p.visible=near&&settings.particles!=='off'&&settings.particles!==false;smoke.p.visible=ambient.visible&&settings.particles!=='off'&&settings.particles!==false;
  const night=frame.night||0;
  mats.light.emissiveIntensity=.12+night*1.5;
  mats.beacon.emissiveIntensity=(.38+.24*Math.sin(t*5))*night+.08;
  for(const l of lights)l.intensity=near&&night>.05&&settings.lights!==false?night*3.0:0;
  if(!active||!frame.dt)return;
  t+=Math.min(.1,frame.dt);
  rotor.rotation.x=t*19;
  cutState(t,snap);
  const length=CUT.length*(1-snap.progress),cut=CUT.length-length;
  raw.visible=snap.visible&&length>.004;
  raw.position.z=snap.z+cut/2;raw.scale.z=Math.max(.001,length);
  tailCap.visible=raw.visible;tailCap.position.set(CUT.x,CUT.y,snap.z+CUT.length/2);
  boards.visible=snap.visible&&cut>.004;
  boards.position.z=snap.z-length/2;boards.scale.z=Math.max(.001,cut);
  for(let i=0;i<fans.length;i++)fans[i].rotation.y=t*(4.2+i*.77)+i*1.3;
  for(let i=0;i<rollers.length;i++)rollers[i].rotation.x=-t*4.7+i*.54;
  for(const f of fleet)f.update(t);
  for(const p of [dust,smoke]){
   if(!p.p.visible)continue;
   p.material.uniforms.pixels.value=frame.pixels||550;
   for(let i=0;i<p.n;i++){
    const isDust=p===dust,speed=isDust?2.0:.47,a=(t*(speed+hash(i,17)*.17)+hash(i,8))%1,k=i*3;
    if(isDust){
     p.xyz[k]=CUT.x+(hash(i,4)-.5)*a*.45;p.xyz[k+1]=CUT.y+.06+(.40-a*.82)*a;
     p.xyz[k+2]=CUT.z+(hash(i,5)-.18)*a*.71;
     p.fade[i]=snap.visible&&snap.progress>0&&snap.progress<1?.65*(1-a):0;
    }else{
     p.xyz[k]=11.27-a*1.02+(hash(i,4)-.5)*a*.48;
     p.xyz[k+1]=3.07+a*2.23;p.xyz[k+2]=1.87+(hash(i,5)-.5)*a*.62;
     p.fade[i]=Math.sin(a*P)*.21;
    }
   }
   p.geometry.attributes.position.needsUpdate=p.geometry.attributes.fade.needsUpdate=true;
  }
 }
 function blocks(x,z,r){
  const dx=x-pose.x,dz=z-pose.z,u=pose.cos*dx-pose.sin*dz,v=(pose.sin*dx+pose.cos*dz)*(pose.mirror??1);
  if(support.some(s=>Math.hypot(s.x-u,s.z-v)<.12+r))return true;
  if(u<-r||u>12+r||v<-r||v>12+r)return false;
  if(hits(u,v,r)||pose.linked&&Math.abs(u-.16)<.07+r&&v>=.98-r&&v<=4.03+r)return true;
  for(const {s,state} of fleet){
   const cross=s.axis==='x'?v:u,on=s.axis==='x'?u:v;
   if(Math.abs(cross-s.cross)<s.halfWidth+r&&on>state.at-s.back-r&&on<state.at+s.front+r)return true;
   if(Math.abs(cross-s.cross)<(s.loader?.5:.29)+r&&Math.abs(on-state.cargo)<.25+r)return true;
  }
  return false;
 }
 function dispose(){root.removeFromParent();for(const m of meshes)m.dispose();for(const p of resources)p.dispose();}
 return {root,update,setPose,blocks,dispose,staticGroup,animables:fleet,solids:TIMBER_SOLIDS};
}

// The integrated receiving pavilion is on the original company cells. No
// separate commercial entity is created. Where no land exists for an
// extension, this is a complete compact TIMBER with the same working doors.
const intakeTemplates=new Map();
export function makeTimberIntake(compact=false){
 if(!intakeTemplates.has(compact)){
  const g=new T.Group(),geo=new T.BoxGeometry();
  g.name=compact?'timber-compact':'timber-recebimento';
  const material=(color,map=null)=>new T.MeshStandardMaterial({color,map,roughness:.87});
  const concrete=material(palette.concrete),steel=material(palette.iron),green=material(palette.green);
  const wood=material(palette.wood,grain('wood')),roof=material(palette.roof,grain('roof')),brand=compact?material(0xffffff,signTexture()):null;
  if(brand)brand.name='timber-gate-sign';
  const batches=new Map(),stamp=new T.Object3D();
  function slab(x,y,z,w,h,d,m,rx=0,rz=0){
   let list=batches.get(m);if(!list)batches.set(m,list=[]);
   stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.set(rx,0,rz);stamp.updateMatrix();list.push(stamp.matrix.clone());
  }
  slab(2,.026,2,4.98,.054,4.98,concrete);
  for(const x of [.43,3.57])for(const z of [1.90,4.16]){
   slab(x,.11,z,.23,.16,.25,concrete);slab(x,.80,z,.142,1.43,.15,wood);
  }
  slab(2,1.57,3.058,3.37,.108,2.49,roof,.060);
  slab(2,1.49,4.23,3.35,.14,.13,green);
  for(const x of [1,2,3]){
   for(const side of [-.33,.33]){
    slab(x+side,.217,3.36,.064,.11,2.26,green);
    for(const z of [2.48,3.57,4.23])slab(x+side,.107,z,.09,.14,.086,steel);
   }
   for(let i=0;i<16;i++)slab(x,.226,2.333+i*.139,.59,.068,.059,concrete);
  }
  // Rear equipment stage receives all three graphic lanes; the visible
  // carrier cover turns toward the main saw hall when the site can expand.
  slab(2,.40,1.67,3.38,.75,.91,green);slab(2,.83,1.67,3.43,.13,1.02,roof);
  slab(2,.81,.46,1.03,1.54,1.55,steel);slab(2,1.61,.46,1.11,.11,1.62,roof);
  for (const x of [1.10,2.90])for(let j=0;j<3;j++)
   slab(x,.10+j*.108,.55,.63,.099,.92,wood);
  if(compact){
   slab(3.62,1.18,3.72,.14,2.24,.15,wood);
   slab(3.62,2.12,3.78,1.42,.36,.083,brand);
  }else{
   slab(2,2.24,.12,.62,1.04,.63,green);
   slab(2,2.83,.13,.74,.13,.69,roof);
  }
  for(const [mat,matrices] of batches){
   const parts=matrices.map(q=>geo.clone().applyMatrix4(q)),buffer=mergeGeometries(parts);
   for(const part of parts)part.dispose();
   const mesh=new T.Mesh(buffer,mat);mesh.receiveShadow=true;g.add(mesh);
  }
  geo.dispose();intakeTemplates.set(compact,g);
 }
 return intakeTemplates.get(compact).clone(true);
}

let portPick;
export function makeTimberPortInspector(){
 if(!portPick){
  portPick=new T.Mesh(new T.BoxGeometry(3.1,.24,.59),new T.MeshBasicMaterial({
   colorWrite:false,depthWrite:false
  }));
 }
 return portPick.clone();
}
