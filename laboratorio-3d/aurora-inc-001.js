import {showCompanyDetail} from './company-detail-001.js?v=001';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {AURORA_NAME,pumps,shop,tank,sign,floor} from './aurora-site-001.js?v=001';

const teal=0x12383e,edge=0x23505a,orange=0xf36a19,ochre=0xffa927,black=0x192327,
 slate=0x49555a,silver=0xa3aaa4,white=0xeee3cb,concrete=0x938e82,rust=0x934a32,
 red=0xc32a1a,green=0x338c5d,warm=0xffc572,pi=Math.PI;

// A mesma pintura serve à marquise, ao totem, às bombas e à vitrine.
function artwork(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=768;
 const c=canvas.getContext('2d');if(!c)return null;
 const bg='#12373d',sun='#ffb22c',cream='#fff1d6',fire='#ff731b';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 function label(text,x,y,size,width,color){
  c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px sans-serif';c.fillStyle=color;c.fillText(text,x,y,width);
 }
 function logo(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=sun;c.beginPath();c.arc(0,0,64,pi,2*pi);c.fill();
  for(let j=-3;j<=3;j++){c.save();c.rotate(j*.437);rect(-7,-105,14,27,sun);c.restore();}
  c.fillStyle=bg;c.beginPath();c.moveTo(-109,7);c.quadraticCurveTo(-28,-40,109,5);c.lineTo(109,25);c.lineTo(-109,25);c.fill();
  for(const [dx,color] of [[-27,'#91b35c'],[33,fire]]){
   c.fillStyle=color;c.beginPath();c.moveTo(dx-76,11);c.quadraticCurveTo(dx,-34,dx+76,11);c.fill();
  }
  c.restore();
 }
 rect(0,0,1536,768,bg);logo(156,167,1.22);
 label('POSTO',510,120,139,404,cream);label('AURORA',995,120,139,536,fire);
 logo(179,484,1.52);label('AURORA',180,558,75,320,cream);
 label('CONVENIÊNCIA',820,336,98,834,cream);label('DIESEL',622,520,100,402,cream);
 rect(882,436,362,195,'#171f22');rect(898,452,330,111,'#245886');
 label('00.00 L',1060,513,57,280,'#acf8ff');
 for(let j=0;j<6;j++)rect(907+j*54,579,40,28,[cream,cream,cream,sun,fire,'#4ad173'][j]);
 rect(1300,0,236,189,fire);logo(1416,142,.96);
 rect(1292,203,244,410,'#b86022');
 for(let j=0;j<4;j++){
  for(let i=0;i<10;i++){
   const h=33+(17*i+29*j)%31;
   rect(1298+24*i,296+99*j-h,17,h,['#ffda87','#c34d25','#96a146','#774130','#ffac40'][(i+3*j)%5]);
   rect(1298+24*i,275+99*j,17,9,cream);
  }
  rect(1292,296+99*j,244,10,'#492919');
 }
 rect(0,652,1536,116,'#161e20');
 for(let j=-1;j<18;j++){c.fillStyle=sun;c.beginPath();c.moveTo(j*96,768);c.lineTo(j*96+48,768);c.lineTo(j*96+128,652);c.lineTo(j*96+80,652);c.fill();}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map});
}

export function createAurora(scene,pose){
 const root=new T.Group();root.name=AURORA_NAME;root.position.set(pose.x,0,pose.z);root.rotation.y=pose.yaw;scene.add(root);
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.22});
 const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
 const glow=new T.MeshBasicMaterial({vertexColors:true}),paint=artwork();
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,12),plane=new T.PlaneGeometry();
 const color=new T.Color(),up=new T.Vector3(0,1,0);
 // As peças estáticas viram um único desenho por material e nível de detalhe.
 function batch(name,material){
  const parts=[];
  function add(shape,x,y,z,w,h,d,hex,rotation,rect){
   const g=shape.clone().scale(w,h,d);
   if(rotation)g.applyQuaternion(rotation);
   g.translate(x,y,z);
   if(rect){
    const uv=g.attributes.uv,[a,b,W,H]=rect;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(a+uv.getX(i)*W)/1536,1-(b+(1-uv.getY(i))*H)/768);
   }else{
    g.deleteAttribute('uv');
    const {position,normal}=g.attributes,tints=new Float32Array(position.count*3);
    color.setHex(hex);
    for(let i=0;i<position.count;i++){
     const factor=material.isMeshBasicMaterial?1:(.93+.07*normal.getY(i))*(.74+.26*Math.min(1,Math.max(0,position.getY(i)*2)));
     tints.set([color.r*factor,color.g*factor,color.b*factor],i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(tints,3));
   }
   parts.push(g);
  }
  const box=(x,y,z,w,h,d,col,angle=0)=>add(cube,x,y,z,w,h,d,col,angle?new T.Quaternion().setFromAxisAngle(up,angle):null);
  const cyl=(x,y,z,r,h,col,rx=0)=>add(tube,x,y,z,2*r,h,2*r,col,new T.Quaternion().setFromEuler(new T.Euler(rx,0,0)));
  function beam(a,b,size,col,round=false){
   const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),length=v.length();
   add(round?tube:cube,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,size,length,size,col,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function face(x,y,z,w,h,rect,yaw=0){
   add(plane,x,y,z,w,h,1,white,new T.Quaternion().setFromAxisAngle(up,yaw),rect);
  }
  function floorLight(x,z,w,h){
   parts.push(plane.clone().scale(w,h,1).rotateX(-pi/2).translate(x,.026,z));
  }
  function finish(){
   if(!parts.length)return;
   const g=mergeGeometries(parts);for(const p of parts)p.dispose();parts.length=0;
   const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=!!material.isMeshStandardMaterial;root.add(mesh);return mesh;
  }
  return {box,cyl,beam,face,floorLight,finish};
 }
 const main=batch('estrutura',metal),base=batch('fundacao',matte),trim=batch('detalhes',metal),
  lights=batch('luzes',glow),art=paint&&batch('placas',paint);
 const {box:b,cyl,beam}=main,d=trim.box,l=lights.box;
 base.box(0,floor-.094,-3,9,.164,7,slate);
 for(let j=0;j<7;j++)for(let i=-4;i<=4;i++)
  base.box(i,floor-.012,-j,.995,.024,.995,[0x969084,0x9c978f,0x928f88,0x95918c][(i*i+j*3+i*j+40)%4]);
 if(pose.gap)base.box(pose.gate,floor-.074,.5+pose.gap/2,3,.148,pose.gap,concrete);
 function stripe(x,z,w,h,angle=0){base.box(x,floor+.003,z,w,.006,h,white,angle);}
 function arrow(x,z,dir){
  stripe(x,z,.062,.43);
  for(const s of [-1,1])stripe(x+s*.09,z+dir*.127,.06,.268,dir*s*-.79);
 }
 arrow(-1.76,-.24,-1);arrow(2.88,-.24,1);
 for(let i=0;i<5;i++)d(1.995,.018,-2.73-i*.71,.054,.008,.34,ochre);
 // Marquise principal e pista independente para veículos pesados.
 function canopy(x,z,w,h,depth){
  b(x,h,z,w,.29,depth,teal);b(x,h-.17,z,w+.014,.062,depth+.014,orange);
  b(x,h+.154,z,w-.039,.023,depth-.039,slate);

  for(let j=0;j<9;j++)d(x-w*.46+j*w*.115,h+.178,z,.026,.025,depth-.045,edge);
  for(const s of [-1,1]){
   const front=z+s*(depth/2+.009);
   if(w>4){
    for(const side of [-1,1]){
     b(x+side*2.322,h-.096,front,.971,.042,.032,orange);
     l(x+side*1.656,h-.183,front,.385,.046,.042,warm);
    }
   }
   if(w>4)art?.face(x,h,front,2.52,.289,[11,19,1264,203],s===1?0:pi);
   else art?.face(x,h,front,.79,.198,[406,454,438,125],s===1?0:pi);
   for(const side of [-1,1])l(x+side*w*.292,h-.207,z+s*depth*.375,.52,.032,.133,warm);
  }
 }
 canopy(-1.25,-2.35,5.94,2.55,2.42);canopy(3.22,-4.46,2.45,2.98,1.97);
 for(const p of pumps){
  const {x,z,lane}=p,isDiesel=p.fuel==='diesel',height=isDiesel?2.98:2.55;
  b(x,.079,z,.566,.13,1.63,concrete);
  for(const s of [-1,1])art?.face(x,.084,z+s*.82,.515,.079,[45,657,706,104],s>0?0:pi);
  b(x,height/2,z-.354,.164,height-.08,.224,teal);
  for(const s of [-1,1]){
   beam([x,height-.61,z-.354],[x+.454*s,height-.196,z-.354],.085,teal);
   const v=z+s*.703;
   cyl(x,.345,v,.052,.402,ochre);cyl(x,.394,v,.055,.104,black);
  }
  b(x,.357,z-.354,.273,.43,.269,slate);
  trim.cyl(x-.125,.565,z-.19,.058,.244,red);
  d(x-.125,.713,z-.19,.076,.052,.047,black);
  const v=z+.159;
  b(x,.21,v,.409,.134,.333,black);b(x,.563,v,.36,.587,.298,silver);
  b(x,.571,v+.144,.289,.539,.053,teal);
  b(x,.948,v,.45,.247,.355,edge);
  b(x,1.123,v,.48,.135,.377,orange);
  art?.face(x,1.124,v+.192,.207,.134,[1307,4,220,179]);
  art?.face(x,.948,v+.182,.366,.199,[884,438,355,187]);
  for(const side of [-1,1]){
   b(x+side*.179,.567,v+.15,.045,.533,.053,orange);
   l(x+side*.228,.945,v,.012,.132,.194,0x59b5db);
   const points=[[.205,.943,-.101],[.256,.811,-.121],[.28,.303,-.045],[.244,.228,.067],[.19,.257,.235],[.127,.544,.221]];
   for(let j=1;j<points.length;j++){
    const at=([u,y,q])=>[x+side*u,y,v+q];
    trim.beam(at(points[j-1]),at(points[j]),.023,black,true);
   }
   trim.beam([x+side*.127,.532,v+.225],[x+side*.092,.695,v+.216],.045,isDiesel?ochre:side===1?green:red);
   d(x+side*.092,.731,v+.189,.027,.087,.045,silver);
  }
  for(const s of [-1,1]){
   stripe(lane+s*.531,z,.039,1.817);
   stripe(lane,z+s*.904,1.084,.041);
  }
  for(let j=-3;j<=3;j++)d(lane+j*.146,.021,z+1.061,.066,.009,.184,white);
 }
 // Loja com alvenaria, vitrines, prateleiras e iluminação interna.
 const [sx,sz,sw,sd]=shop,front=sz+sd/2;
 b(sx,.864,sz,sw,1.7,sd,rust);
 b(sx,1.763,sz,sw+.15,.129,sd+.16,teal);
 b(sx,1.843,sz,sw+.074,.041,sd+.081,slate);
 for(let j=0;j<15;j++){
  d(sx,.109+j*.106,front+.002,sw-.024,.009,.011,0x673e33);
  for(let k=0;k<14;k++)d(sx-2.099+.307*k+(j%2)*.149,.161+j*.106,front+.002,.009,.095,.010,0x633b32);
 }
 for(const side of [-1,1]){
  const x=sx+side*.92;
  b(x,.799,front+.029,1.095,1.09,.052,black);
  l(x,.799,front+.061,.997,.968,.024,0xf6a54b);
  for(const s of [-1,1])art?.face(x+s*.246,.739,front+.08,.456,.723,[1294,205,236,406]);
  b(x,.802,front+.087,.048,1.013,.032,teal);
  d(x,1.107,front+.093,1.021,.029,.031,teal);
  b(x,.251,front+.071,1.171,.063,.155,concrete);
  b(sx+side*1.838,1.223,front+.054,.148,.248,.133,black);
  l(sx+side*1.838,1.225,front+.125,.102,.185,.063,warm);
 }
 b(sx,.705,front+.031,.746,1.382,.056,teal);
 for(const s of [-1,1]){
  l(sx+s*.171,.697,front+.066,.298,1.261,.025,0xcb7132);
  d(sx+s*.049,.667,front+.102,.024,.243,.039,black);
 }
 b(sx,1.54,front+.145,2.067,.282,.384,teal);
 art?.face(sx,1.54,front+.343,1.959,.25,[393,267,863,141]);
 l(sx,1.387,front+.237,1.78,.036,.139,warm);
 b(.51,2.024,-5.91,.782,.323,.572,silver);
 for(let j=0;j<6;j++)d(.508,1.906+j*.043,-5.618,.654,.021,.021,slate);
 // Banco, calibrador e mangueira enrolada.
 for(const s of [-1,1])b(-2.64+s*.31,.129,-4.48,.058,.232,.315,black);
 for(let j=0;j<3;j++)b(-2.64,.251,-4.59+j*.118,.859,.043,.098,0xaa6229);
 b(.66,.151,-4.46,.565,.273,.39,edge);b(.66,.474,-4.46,.322,.39,.312,slate);
 l(.66,.534,-4.296,.188,.089,.024,0x83cfea);
 for(let j=0;j<10;j++){
  const at=a=>[.66+.113*Math.cos(a),.263+.113*Math.sin(a),-4.24];
  trim.beam(at(j*pi/5),at((j+1)*pi/5),.036,ochre);
 }
 // Tanque horizontal, berços, válvula de descarga e guarda-corpos.
 const [tx,tz,tw,td]=tank;
 b(tx,.087,tz,tw,.146,td,concrete);
 for(const s of [-1,1])b(tx,.289,tz+s*.48,.634,.266,.127,slate);
 cyl(tx,.731,tz,.418,1.499,white,pi/2);
 for(const s of [-1,1]){
  cyl(tx,.731,tz+s*.514,.426,.144,orange,pi/2);
  cyl(tx,.731,tz+s*.752,.355,.027,silver,pi/2);
 }
 cyl(tx,1.181,tz,.125,.114,teal);
 art?.face(tx,.74,tz+.773,.413,.349,[6,303,347,329]);
 for(const x of [tx-.501,tx+.501]){
  for(const v of [-.831,0,.831])d(x,.457,tz+v,.031,.597,.033,ochre);
  for(const y of [.437,.746])d(x,y,tz,.03,.027,1.686,ochre);
 }
 beam([tx,.497,tz+.52],[-4.451,.497,tz+.52],.128,teal,true);
 b(-4.427,.497,-5,.071,.199,.209,orange);
 for(const s of [-1,1])d(tx+.303+s*.095,.795,tz+.815,.026,1.29,.038,ochre);
 for(let j=0;j<9;j++)d(tx+.303,.227+j*.146,tz+.818,.188,.028,.039,ochre);
 // Totem de entrada, visível nos dois sentidos.
 const [x,z,w,h]=sign;
 b(x,.108,z,w,.187,h,concrete);b(x,.829,z,.673,1.263,.211,teal);
 b(x,.383,z,.685,.083,.224,orange);
 for(const s of [-1,1])art?.face(x,.984,z+s*.111,.658,.671,[2,281,353,340],s===1?0:pi);
 // Reflexos quentes sobre o piso. Uma malha sem luzes dinâmicas.
 const fade=new Uint8Array(32*32*4);
 for(let i=0;i<1024;i++){
  const r=Math.hypot(i%32-15.5,Math.floor(i/32)-15.5)/15.5;
  fade.set([255,255,255,Math.round(255*Math.max(0,1-r)**2)],i*4);
 }
 const map=new T.DataTexture(fade,32,32);map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const spill=new T.MeshBasicMaterial({color:0xffaa52,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const pools=batch('reflexos',spill);
 for(const [x,z,w,h] of [[-1,-4.02,3.87,1.84],[-2,-2.21,3.44,3.12],[.7,-2.21,3.42,3.12],[3.14,-4.38,2.63,3.12]]){
  pools.floorLight(x,z,w,h);
 }
 const reflection=pools.finish();reflection.raycast=()=>{};reflection.visible=false;
 const body=main.finish(),fine=trim.finish();base.finish();lights.finish();art?.finish();
 cube.dispose();tube.dispose();plane.dispose();
 const center=root.localToWorld(new T.Vector3(0,1.54,-3+pose.gap*.5));
 const bounds=new T.Sphere(center,Math.hypot(4.6,3.5+pose.gap*.5,1.7));
 function update(camera,frustum,{night=0,settings={}}){
  const distance=camera.position.distanceTo(center);
  root.visible=distance<115&&(!frustum||frustum.intersectsSphere(bounds));
  if(!root.visible)return;
  showCompanyDetail(fine,distance,settings.detail==='basic'||settings.operational===0?14:32);
  body.castShadow=!!settings.shadows&&distance<26;
  reflection.visible=night>.03&&distance<30&&settings.lights!==false;
  spill.opacity=.77*night;
  glow.color.setScalar(.72+night*.93);
  paint?.color.setScalar(.96+night*.16);
 }
 function dispose(){
  root.removeFromParent();
  for(const m of root.children)m.geometry.dispose();
  spill.dispose();map.dispose();metal.dispose();matte.dispose();glow.dispose();paint?.map.dispose();paint?.dispose();
 }
 return {root,update,dispose};
}
