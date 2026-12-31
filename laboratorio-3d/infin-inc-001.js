import {showCompanyDetail} from './company-detail-001.js?v=001';
import * as T from 'three';
import {INFIN_NAME,halls,floor,stair,banks,frames,legs,cabinets,fences} from './infin-site-001.js?v=001';

const steel=0x84929c,zinc=0xa6afb3,slate=0x465361,iron=0x2b3440,black=0x172029,
 brass=0xe3a63d,rust=0x82513d,warm=0xffbe62,ice=0x8bddff,red=0xff3723;
const up=new T.Vector3(0,1,0);
const lamps=[[-2,1.64,-.65],[-5,1.8,-1],[1,1.8,-1],[5,1.36,0],
 ...banks.flatMap(x=>[...frames.map(z=>[x,2.96,z,true]),[x,2.7,-6,true]]),[3.9,2,-8.7],[-4,2,-8.6]];

// Lotes opacos indexados. As peças temporárias não entram no grafo da cena.
function batch(root,name,material){
 const positions=[],normals=[],colors=[],uv=[],indices=[],light=[];
 const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.5,.5,1,10),plane=new T.PlaneGeometry();
 const ribs=new T.CylinderGeometry(.5,.5,1,6);
 const p=new T.Vector3(),n=new T.Vector3(),c=new T.Color();
 function add(g,x,y,z,w,h,d,color,q,rect,emission=0){
  const first=positions.length/3,a=g.attributes;
  c.setHex(color);
  for(let i=0;i<a.position.count;i++){
   p.fromBufferAttribute(a.position,i);n.fromBufferAttribute(a.normal,i);
   const u=a.uv.getX(i),v=a.uv.getY(i);
   if(rect)uv.push((rect[0]+u*rect[2])/1024,1-(rect[1]+(1-v)*rect[3])/512);
   else uv.push(u*(Math.abs(n.x)>.5?d:w),v*(Math.abs(n.y)>.5?d:h));
   p.set(p.x*w,p.y*h,p.z*d);
   if(q){p.applyQuaternion(q);n.applyQuaternion(q);}
   p.x+=x;p.y+=y;p.z+=z;
   positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
   const shade=material.userData.baked?(.92+.08*n.y)*(.67+.33*Math.min(1,Math.max(0,p.y*1.7))):1;
   colors.push(c.r*shade,c.g*shade,c.b*shade);
   if(material.userData.baked){
    let hot=0,cold=0;
    for(const [X,Y,Z,blue] of lamps){
     const dy=Y-p.y;if(dy<-.15||dy>3.1)continue;
     const f=Math.max(0,1-((p.x-X)**2+(p.z-Z)**2)/(.52+dy*1.1))**2/(1+dy*.39);
     if(blue)cold=Math.max(cold,f*1.56);else hot=Math.max(hot,f);
    }
    // Reflexo local do tanque nos tubos, aros e suporte, calculado só na montagem.
    const distance2=((p.x-4)*.55)**2+(p.y-3.47)**2+(p.z+10.56)**2;
    const reflected=p.y>=2.62 ? .28*Math.max(0,1-distance2/4.6)**2:0;
    light.push(hot,cold,emission?emission*(.86+.2*n.y):reflected);
   }
  }
  for(const j of g.index.array)indices.push(first+j);
 }
 function box(x,y,z,w,h,d,color){add(cube,x,y,z,w,h,d,color);}
 function rod(a,b,width,color,round=false,emission=0){
  const [x,y,z]=a,[X,Y,Z]=b;
  p.set(X-x,Y-y,Z-z);
  const h=p.length(),q=new T.Quaternion().setFromUnitVectors(up,p.normalize());
  add(round?(width<=.2?ribs:cylinder):cube,(X+x)/2,(Y+y)/2,(Z+z)/2,width,h,width,color,q,null,emission);
 }
 function face(x,y,z,w,h,rect,angle=0){
  add(plane,x,y,z,w,h,1,0xffffff,new T.Quaternion().setFromAxisAngle(up,angle),rect);
 }
 // A face superior é a própria malha de ladrilhos, sem outra face coincidente.
 function base(){
  const g=new T.BoxGeometry();
  g.setIndex(Array.from(g.index.array).filter((_,i)=>i<12||i>=18));
  add(g,0,(floor-.14)/2,-6,15,floor+.14,13,0x696960);
  g.dispose();
 }
 const horizontal=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
 function tile(x,z,color){add(plane,x,floor,z,1,1,1,color,horizontal);}
 function finish(){
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2],['spill',light,3]])
   if(data.length)g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  g.setIndex(indices);g.computeBoundingSphere();cube.dispose();cylinder.dispose();ribs.dispose();plane.dispose();
  const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=!!material.userData.baked;
  root.add(mesh);return mesh;
 }
 return {box,rod,face,base,tile,finish};
}

function surfaces(){
 const data=new Uint8Array(64*64*4);
 for(let j=0;j<4096;j++){
  const a=236+9*Math.sin(47*j)+5*Math.cos(.37*j)+4*Math.sin((j%64)*Math.PI/8);
  data.set([a,a,a,255],4*j);
 }
 const grain=new T.DataTexture(data,64,64);grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.anisotropy=4;grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true;
 const night={value:0},pulse={value:0};
 function surface(roughness,metalness){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,map:grain});
  m.userData.baked=true;
  m.onBeforeCompile=s=>{
   s.uniforms.infinNight=night;s.uniforms.tankPulse=pulse;
   s.vertexShader='attribute vec3 spill; varying vec3 lightMix;\n'+s.vertexShader
    .replace('#include <begin_vertex>','#include <begin_vertex>\nlightMix=spill;');
   s.fragmentShader='uniform float infinNight, tankPulse; varying vec3 lightMix;\n'+s.fragmentShader
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=infinNight*(lightMix.x*vec3(1.,.58,.21)+lightMix.y*vec3(.42,.78,1.))*(.087+diffuseColor.rgb*1.5);
     totalEmissiveRadiance+=tankPulse*lightMix.z*vec3(.43,.055,1.);
    `);
  };
  return m;
 }
 return {night,pulse,grain,metal:surface(.57,.32),concrete:surface(.91,.04),glow:new T.MeshBasicMaterial({vertexColors:true})};
}

// Um único atlas local para a marca, placas e reflexos das salas técnicas.
function signage(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return null;
 c.fillStyle='#182331';c.fillRect(0,0,1024,512);
 c.lineCap='butt';
 for(const [r,a,b,w,color] of [[92,3,4.55,10,'#f3a632'],[72,3,6.15,19,'#ffbe53'],[72,.04,1.98,19,'#8adfff'],[50,3.04,4.89,8,'#ffd58c']]){
  c.beginPath();c.arc(140,126,r,a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 c.fillStyle='#fff2cc';c.font='bold 105px sans-serif';c.fillText('INFIN',270,112);
 c.font='bold 88px sans-serif';c.fillText('ENERGY',266,206);
 // Pista do cofre do programador, complementar ao PROTOCOLO 07 do laboratório.
 c.save();c.textAlign='center';
 c.fillStyle='#edf4fc';c.font='bold 47px sans-serif';c.fillText('PROJETO ÉTER',172,311,315);
 c.font='bold 46px sans-serif';
 const label='unidade ',digit='6',left=172-c.measureText(label+digit).width/2;
 c.textAlign='left';c.fillStyle='#ffa54c';c.fillText(label,left,363);
 c.fillStyle='#ffdc51';c.fillText(digit,left+c.measureText(label).width,363);
 c.restore();
 for(let j=0;j<3;j++){
  c.fillStyle='#ffcb63';c.font='bold 76px sans-serif';c.fillText('0'+(j+1),393+j*202,349);
  c.fillRect(390+j*202,359,105,6);
 }
 const gradient=c.createLinearGradient(0,384,0,512);
 gradient.addColorStop(0,'#664635');gradient.addColorStop(.57,'#ffbd60');gradient.addColorStop(1,'#644836');
 c.fillStyle=gradient;c.fillRect(0,384,1024,128);
 for(let j=0;j<16;j++){
  const x=j*64;
  if(j%3===0){c.fillStyle='#ffe0a0';c.fillRect(x+12,401,90,5);}
  c.fillStyle='#59453b';c.fillRect(x+9,468,52,8);c.fillRect(x+14,475,5,37);
  if(j%2){c.fillStyle='#353338';c.fillRect(x+20,438,31,24);c.fillRect(x+31,461,5,9);}
  c.fillStyle='#222933';c.fillRect(x,384,5,128);
 }
 c.fillRect(0,431,1024,4);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,roughness:.66,metalness:.08});
}

export function createInfin(scene,pose){
 const root=new T.Group();root.name=INFIN_NAME;root.position.set(pose.x,0,pose.z);root.rotation.y=pose.yaw;scene.add(root);
 const {metal,concrete,glow,grain,night,pulse}=surfaces(),sign=signage();
 const main=batch(root,'subestacao',metal),detail=batch(root,'acabamento',metal),
  slab=batch(root,'fundacao',concrete),lit=batch(root,'sinalizacao',glow),atlas=sign&&batch(root,'placas',sign);
 const {box:b,rod:r}=main,{box:d,rod:t}=detail,{box:l,rod:beam}=lit;
 const pipe=(a,z,w,c=steel)=>r(a,z,w,c,true);
 function duct(points,width,color){
  for(let j=1;j<points.length;j++)pipe(points[j-1],points[j],width,color);
 }
 function rail(x,u,y,z){
  const count=Math.ceil((u-x)/.85);
  for(let j=0;j<=count;j++)d(x+(u-x)*j/count,y+.24,z,.034,.48,.046,brass);
  for(const h of [.25,.48])d((u+x)/2,y+h,z,u-x+.03,.034,.034,brass);
 }
 function window(x,y,z,w,h,angle=0){
  if(atlas)atlas.face(x,y,z,w,h,[2,385,Math.min(1018,Math.round(w/h*188)),125],angle);
  else l(x,y,z,w,h,.012,warm);
 }
 function vent(x,y,z){
  b(x,y+.18,z,1.22,.36,.73,slate);
  for(const s of [-1,1]){
   const X=x+s*.29;pipe([X,y+.36,z],[X,y+.405,z],.5,black);
   for(let j=0;j<3;j++){
    const dx=.22*Math.cos(j*1.047),dz=.22*Math.sin(j*1.047);
    t([X-dx,y+.417,z-dz],[X+dx,y+.417,z+dz],.041,steel);
   }
  }
  for(let j=0;j<3;j++)d(x,y+.09+j*.086,z+.371,1.09,.038,.018,black);
 }
 // Base contínua e placas de concreto. A linha superior das esteiras é y=.26.
 slab.base();
 for(let i=-7;i<=7;i++)for(let j=-12;j<=0;j++)
  slab.tile(i,j,[0x838689,0x818489,0x85888a][Math.abs(i*13+j*5)%3]);
 for(const [a,e,g,f,h] of halls){
  const x=(a+e)/2,z=(g+f)/2,w=e-a,v=f-g;
  // A parede começa no rodapé e termina sob a cobertura. Sem tampas internas repetidas.
  const sill=.265,ceiling=h-.07;
  b(x,(ceiling+sill)/2,z,w,ceiling-sill,v,slate);
  b(x,h,z,w+.12,.14,v+.12,iron);
  b(x,(floor+sill)/2,z,w+.05,sill-floor,v+.05,0x63666a);
  for(const X of [a+.06,e-.06]){
   b(X,h/2,z,.14,h,v+.09,iron);
   for(let j=1;j<=3;j++)d(X===a+.06?a-.02:e+.02,h*.5,g+v*j/4,.05,h*.92,.068,steel);
  }
  for(let j=0;j<Math.floor(w);j++)d(a+.45+j,h/2,g-.024,.062,h-.19,.048,steel);
  for(const X of [a+.38,e-.38])l(X,h-.32,g-.042,.24,.046,.086,ice);
 }
 // Administração térrea, sala de controle, marquise e acesso em quatro degraus.
 for(const x of [-4.51,.46]){
  b(x,1.04,-1.14,3.25,1.02,.08,black);
  window(x,1.04,-1.092,3.14,.92);
  for(const X of [x-1.64,x+1.64])b(X,1.05,-1.096,.105,1.97,.14,iron);
  l(x,1.76,-1.088,.51,.058,.14,warm);
 }
 window(-6.56,1,-2.25,1.55,.92,-Math.PI/2);
 b(-2,.943,-1.137,1.47,1.36,.073,black);
 window(-2,.913,-1.094,1.31,1.208);
 b(-2,.91,-1.073,.048,1.235,.041,iron);
 b(-2,2.16,-1.09,3.08,1.12,.24,black);
 for(const x of [-3.25,-.75])b(x,2.38,-1.26,.08,.54,.132,steel);
 atlas?.face(-2,2.16,-.962,3,1.04,[4,5,705,240]);
 b(-2,1.56,-.78,2.08,.106,.93,iron);
 l(-2,1.49,-.72,1.37,.035,.16,warm);
 slab.box(-2,stair.y/2,-.88,1.6,stair.y,.56,0x99968b);
 for(let j=0;j<4;j++){
  const h=(j+1)*.06;
  slab.box(-2,floor+h/2,.135-j*.21,1.6,h,.21,0xada99d);
 }
 for(const x of [-2.8,-1.2]){
  b(x,.81,-.63,.105,1.51,.105,iron);
  d(x,.29,.21,.04,.46,.04,brass);
  t([x,.52,.21],[x,.76,-.63],.044,brass);
 }
 for(const x of [-5.36,-3.67,.81,4.14,5.86])vent(x,x<3?2.13:1.75,-2.45);
 // Três leitos independentes na mesma doca.
 for(const p of pose.ports){
  const x=p.local.x;
  b(x,.615,-.42,.84,.97,.058,black);
  b(x,(floor+p.height)/2,.029,.72,p.height-floor,.942,iron);
  for(const s of [-1,1]){
   b(x+s*.354,.275,.028,.048,.132,.916,steel);
   b(x+s*.427,.61,-.299,.078,1.1,.225,brass);
   for(let j=0;j<4;j++)d(x+s*.427,.23+.204*j,-.18,.08,.086,.021,black);
   r([x+s*.204,.248,.384],[x,.248,.198],.042,brass);
  }
  for(let j=0;j<4;j++)d(x,.257,-.34+j*.134,.62,.008,.023,slate);
  l(x,1.12,-.288,.62,.063,.18,ice);
  atlas?.face(x,1.39,-.412,.59,.38,[357+(p.id-1)*202,258,178,118]);
 }
 b(5,1.19,-.309,3.1,.099,.408,iron);
 for(const x of [3.48,6.52])l(x,1.43,-.39,.076,.12,.1,red);
 b(6.65,.751,-1.85,.075,1.34,1.39,iron);
 for(let j=0;j<8;j++)d(6.698,.18+j*.156,-1.85,.027,.136,1.33,steel);
 l(6.7,1.49,-1.85,.17,.062,.45,warm);
 // Edifício de distribuição, galerias envidraçadas e arcos concêntricos.
 for(let j=0;j<3;j++){
  const x=-5.84+1.38*j;
  b(x,2.42,-8.61,1.29,4.61,.24,iron);
  window(x,3.24,-8.48,1.16,2.42);
  window(x,1.06,-8.48,1.16,1.29);
  for(const s of [-1,1])b(x+s*.635,2.42,-8.44,.098,4.69,.18,steel);
  for(let k=0;k<5;k++)d(x,1.76+k*.065,-8.438,1.18,.04,.06,slate);
  r([x,4.67,-8.64],[x,5.35,-9.42],.102,zinc);
 }
 b(-.95,3.83,-8.644,2.75,2.82,.166,black);
 for(let j=0;j<21;j++)d(-2.28+j*.132,2.71,-8.64,.04,5.11,.19,iron);
 for(const [radius,width,count] of [[2.36,.065,15],[2.05,.22,15],[1.71,.064,10]]){
  const at=a=>[.31-radius*Math.cos(a),2.61+radius*Math.sin(a),-8.532];
  for(let j=0;j<count;j++)beam(at(j*.103),at((j+1)*.103-(j%4===3?.029:0)),width,warm);
 }
 rail(-7,.46,5.42,-8.82);rail(-7,.46,5.42,-11.98);
 for(const x of [-5.81,-4.48]){
  pipe([x,5.42,-10.61],[x,7.28,-10.61],.64,steel);
  for(let j=0;j<4;j++)pipe([x,5.48+j*.57,-10.61],[x,5.56+j*.57,-10.61],.72,iron);
  l(x,7.35,-10.61,.094,.15,.094,red);
 }
 for(const x of [-2.65,-.85])vent(x,5.42,-10.2);
 for(const z of [-11.55,-10.99,-10.43]){
  duct([[-7.09,1.02,z],[-7.32,1.2,z],[-7.32,4.64,z],[-7.11,4.85,z]],.176,zinc);
 }
 for(const x of [-5.66,-3.26,-.86]){
  b(x,1.56,-12.17,1.87,2.72,.12,iron);
  for(let j=0;j<9;j++)d(x,.44+j*.28,-12.256,1.68,.16,.048,steel);
 }
 // Base antiga, conduítes oxidados e painel cego sob o setor restrito.
 slab.box(-6.44,.239,-8.295,.92,.37,.85,0x6d6355);
 for(let j=0;j<3;j++){
  const x=-6.75+j*.24;
  duct([[x,.42,-8.08],[x,2.25,-8.08],[x,2.48,-8.31],[x,2.48,-8.83]],.17,j?steel:rust);
 }
 b(3.21,1.29,-8.91,3.72,2.46,.12,iron);
 atlas?.face(3.2,1.83,-8.839,2.93,1.02,[0,257,345,121]);
 for(let j=0;j<6;j++)t([2.23+j*.35,.49,-8.807],[2.5+j*.35,.91,-8.807],.139,brass);
 b(5.99,.99,-8.91,1.45,1.88,.11,0x655951);
 for(let j=0;j<2;j++)t([5.38,.21+1.53*j,-8.81],[6.58,1.74-1.53*j,-8.81],.083,rust);
 l(5.99,2,-8.85,.39,.056,.09,red);
 for(const x of [1.15,5.18,6.97]){
  b(x,1.29,-8.87,.15,2.52,.19,steel);
  l(x,2.71,-8.93,.091,.105,.091,red);
 }
 b(4,2.95,-10.56,3.66,.54,1.44,iron);
 // Um único ciclo para a carcaça e os dois anéis, no mesmo lote de metal.
 r([2.23,3.47,-10.56],[5.77,3.47,-10.56],1.61,0x77788c,true,.68);
 for(const x of [2.24,2.56,3.44,4.37,5.43,5.76])pipe([x-.06,3.47,-10.56],[x+.06,3.47,-10.56],1.75,iron);
 for(const x of [3.63,4.17])r([x-.04,3.47,-10.56],[x+.04,3.47,-10.56],1.66,0xb795ff,true,2.4);
 for(const z of [-11.31,-9.85]){
  duct([[1.85,2.69,z],[1.85,4.19,z],[2.19,4.53,z],[5.82,4.53,z],[6.16,4.19,z],[6.16,2.69,z]],.186,steel);
 }
 rail(1.15,6.98,2.69,-9.08);rail(1.15,6.98,2.69,-11.98);
 for(const y of [1.8,2.15])pipe([.53,y,-10.72],[1.13,y,-10.72],.24,rust);
 for(const x of [2.85,4.99])vent(x,2.69,-11.67);

 // Campo de transformação: cada fase vai de uma bucha ao barramento.
 function insulator(x,y,z){
  pipe([x,y,z],[x,y+.53,z],.11,0x643629);
  for(let j=0;j<4;j++)t([x,y+.06+j*.11,z],[x,y+.113+j*.11,z],.19,0x794334,true);
  pipe([x,y+.51,z],[x,y+.61,z],.106,zinc);
 }
 function cable(a,end,sag){
  let last=a;
  for(let j=1;j<=6;j++){
   const u=j/6,p=a.map((n,i)=>n+(end[i]-n)*u-(i===1?4*sag*u*(1-u):0));
   r(last,p,.025,steel);last=p;
  }
 }
 for(const x of banks){
  slab.box(x,.15,-6.01,2.08,.19,1.6,0x888d8f);
  b(x,.865,-6.01,1.78,1.24,1.26,0x637681);
  b(x,1.51,-6.01,1.88,.12,1.35,steel);
  for(const s of [-1,1]){
   for(let j=0;j<13;j++)d(x-.79+j*.131,.86,-6.01+s*.661,.069,1.08,.164,zinc);
   b(x+s*.906,.9,-6.01,.18,.93,.97,slate);
   l(x+.73,1.15,-6.01+s*.751,.092,.081,.026,0x82ffd4);
  }
  rail(x-1,x+1,.245,-5.25);
  for(const dx of [-.56,0,.56]){
   const X=x+dx;insulator(X,1.57,-6.01);
   cable([X,2.18,-6.01],[X,3.42,-7.62],.18);
   cable([X,2.18,-6.01],[X,3.42,-4.4],.18);
  }
  for(const side of [-1,1])d(x+side*1.102,floor+.007,-6.01,.041,.014,1.83,brass);
 }
 for(const x of cabinets){
  b(x,.69,-6.01,.62,1.28,.96,steel);
  b(x,.78,-5.514,.51,.89,.046,slate);
  for(let j=0;j<3;j++){
   d(x,.53+j*.26,-5.471,.43,.204,.044,iron);
   l(x+.12,.53+j*.26,-5.441,.07,.036,.02,j===2?red:ice);
   pipe([x,1.33,-6.32+j*.31],[x,1.71,-6.32+j*.31],.243,zinc);
  }
 }
 for(const z of frames){
  for(const x of legs){
   slab.box(x,.139,z,.36,.17,.36,0x76757a);
   for(const s of [-1,1]){
    b(x+s*.128,1.705,z,.069,3.04,.132,iron);
    // Travessas em planos distintos para evitar faces sobrepostas no X.
    const depth=z+s*.019;
    for(let j=0;j<6;j++)t([x+s*.128,.21+j*.5,depth],[x-s*.128,.71+j*.5,depth],.033,steel);
   }
  }
  for(const y of [3.07,3.36])b(.06,y,z,10.94,.088,.14,iron);
  for(let j=0;j<32;j++)t([-5.38+j*.34,3.07+(j%2)*.29,z],[-5.04+j*.34,3.36-(j%2)*.29,z],.042,steel);
  r([-5.33,3.42,z],[5.46,3.42,z],.061,zinc);
  for(const x of banks){
   b(x,3.01,z,.62,.086,.26,slate);
   l(x,2.941,z,.53,.075,.235,ice);
   l(x,3.013,z+.145,.52,.068,.044,ice);
  }
 }
 // Terminal de linha. Os cabos terminam nas travessas, dentro do perímetro.
 const tx=6.29,tz=-6.01;
 slab.box(tx,.167,tz,1.12,.23,1.18,0x7e8083);
 const tower=(s,v,j)=>[tx+s*(.46-.052*j),.27+j*.67,tz+v*(.46-.052*j)];
 for(const s of [-1,1])for(const v of [-1,1]){
  r(tower(s,v,0),tower(s,v,8),.057,steel);
  for(let j=0;j<8;j++)t(tower(s,v,j),tower(v===s?-s:s,v===s?v:-v,j+1),.041,steel);
 }
 for(const [j,z] of frames.entries()){
  const y=4.69+j*.58,Z=tz+(j?1.12:-1.12);
  b(tx,y,tz,.13,.09,2.32,steel);
  r([tx,y-.38,tz],[tx,y,Z],.055,steel);
  insulator(tx,y,Z);
  cable([tx,y+.61,Z],[5.37,3.42,z],.29);
 }
 l(tx,5.68,tz,.11,.146,.11,red);
 const posts=new Set();
 for(const [x,z,u,v] of fences){
  const length=Math.hypot(x-u,z-v),n=Math.ceil(length/1.28);
  for(const y of [.15,.93])r([x,y,z],[u,y,v],.048,slate);
  for(let j=0;j<=n;j++){
   const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;
   const key=X+','+Z;
   if(!posts.has(key)){b(X,.51,Z,.065,.93,.065,iron);posts.add(key);}
   if(j===n)break;
   for(let k=1;k<6;k++)d(X+(u-x)*k/(6*n),.54,Z+(v-z)*k/(6*n),.019,.77,.019,steel);
  }
 }
 const body=main.finish(),trim=detail.finish();slab.finish();lit.finish();atlas?.finish();
 const center=new T.Vector3(0,3.6,-6).applyEuler(root.rotation).add(root.position);
 const bounds=new T.Sphere(center,10.65);
 let pulseTime=0;
 const period=3.6;
 function update(camera,frustum,frame){
  pulseTime=(pulseTime+(frame.dt??0))%period;
  const distance=camera.position.distanceTo(center);
  root.visible=distance<120&&(!frustum||frustum.intersectsSphere(bounds));
  if(!root.visible)return;
  const {settings={},night:value=0}=frame;
  showCompanyDetail(trim,distance,settings.operational===0?23:40);
  body.castShadow=!!settings.shadows&&distance<27;
  pulse.value=(.12+.44*(1-Math.cos(2*Math.PI*pulseTime/period)))*(1-.18*value);
  night.value=value;glow.color.setScalar(.69+.54*value);
  if(sign)sign.emissiveIntensity=.29+.84*value;
 }
 function dispose(){
  root.removeFromParent();for(const mesh of root.children)mesh.geometry.dispose();
  grain.dispose();sign?.map.dispose();sign?.dispose();metal.dispose();concrete.dispose();glow.dispose();
 }
 return {root,update,dispose};
}
