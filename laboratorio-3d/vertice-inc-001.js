import {showCompanyDetail} from './company-detail-001.js?v=001';
import * as T from 'three';
import {VERTICE_ID,VERTICE_NAME,halls,deck,stair,floor,transformers,crates} from './vertice-site-001.js?v=001';

const iron=0x303841,black=0x1d252c,edge=0x59616a,steel=0x8f989e,zinc=0x747d84,
      yellow=0xd3a049,blue=0x37627b,wood=0xba8751,warm=0xffdea0,led=0x96f8cf;
const up=new T.Vector3(0,1,0);
// Luz de serviço pré-calculada por vértice. A transição dia/noite altera só
// um uniforme, sem criar luzes ou recalcular distâncias durante a simulação.
const pools=[[-.6,1.93,-2.1],[1.04,1.93,-2.1],[2.68,1.93,-2.1],
 [-3.02,1.5,-4],[-3.02,3.32,-4],[-7.29,1.55,-5.88],[-5.4,2.19,-7.89],[5.35,2.19,-7.89]];
function bakeServiceLights(geometry){
 const pos=geometry.attributes.position,values=new Float32Array(pos.count);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  if(y>3.8)continue;
  for(const [X,Y,Z] of pools){
   const dy=Y-y;
   if(dy<-.12||dy>2.15)continue;
   const radial=((X-x)**2+(Z-z)**2)/(.27+Math.max(0,dy)*.8);
   values[i]=Math.max(values[i],Math.max(0,1-radial)**2/(1+dy*dy*.75));
  }
 }
 geometry.setAttribute('service',new T.BufferAttribute(values,1));
}
function serviceShader(night){
 return shader=>{
  shader.uniforms.verticeNight=night;
  shader.vertexShader='attribute float service; varying float serviceLight;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nserviceLight = service;');
  shader.fragmentShader='uniform float verticeNight; varying float serviceLight;\n'+shader.fragmentShader
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(.76,.48,.22)*serviceLight*verticeNight*(.17+diffuseColor.rgb*1.8);');
 };
}

// Escreve cada lote estático diretamente em buffers indexados. Não mantém um
// Object3D por peça, nem cópias intermediárias de todos os perfis metálicos.
function batch(root,name,mat){
 const positions=[],normals=[],colors=[],uv=[],indices=[];
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,8,1,false);
 const p=new T.Vector3(),n=new T.Vector3(),c=new T.Color(),q=new T.Quaternion();
 function add(geo,x,y,z,w,h,d,color,rot){
  c.setHex(color);
  const first=positions.length/3,a=geo.attributes;
  for(let i=0;i<a.position.count;i++){
   p.fromBufferAttribute(a.position,i);
   p.set(p.x*w,p.y*h,p.z*d);n.fromBufferAttribute(a.normal,i);
   if(rot){p.applyQuaternion(rot);n.applyQuaternion(rot);}
   positions.push(p.x+x,p.y+y,p.z+z);normals.push(n.x,n.y,n.z);
   const Y=p.y+y;
   const shade=(.94+.06*n.y)*(mat.isMeshBasicMaterial ? .95+.05*p.y : .72+.28*Math.min(1,Math.max(0,Y*1.4)));
   colors.push(c.r*shade,c.g*shade,c.b*shade);
   uv.push(a.uv.getX(i)*(Math.abs(a.normal.getX(i))>.5?d:w),a.uv.getY(i)*(Math.abs(a.normal.getY(i))>.5?d:h));
  }
  for(const j of geo.index.array)indices.push(first+j);
 }
 function box(x,y,z,w,h,d,color,angle=0){
  add(cube,x,y,z,w,h,d,color,angle?q.setFromAxisAngle(new T.Vector3(1,0,0),angle):null);
 }
 function rod(a,b,width,color,round=false){
  const [x,y,z]=a,[X,Y,Z]=b;
  p.set(X-x,Y-y,Z-z);const h=p.length();q.setFromUnitVectors(up,p.normalize());
  add(round?tube:cube,(X+x)/2,(Y+y)/2,(Z+z)/2,width,h,width,color,q);
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  if(mat.isMeshStandardMaterial)bakeServiceLights(g);
  g.setIndex(indices);g.computeBoundingSphere();cube.dispose();tube.dispose();
  const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.receiveShadow=true;root.add(mesh);return mesh;
 }
 return {box,rod,finish};
}

function finishMap(){
 const size=64,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const grain=8*Math.sin(x*79+y*13)+4*Math.cos(x*3-y*29);
  const value=236+grain+5*Math.sin((x+y)*Math.PI/16)+4*Math.cos(y*Math.PI/8);
  data.set([value,value,value,255],4*(y*size+x));
 }
 const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
}
// As seis ventoinhas compartilham uma única malha e uma chamada de desenho.
function ventilation(root,centers){
 const geo=new T.BoxGeometry(.475,.031,.048);
 const mat=new T.MeshStandardMaterial({color:steel,roughness:.63,metalness:.24});
 const fan=new T.InstancedMesh(geo,mat,3*centers.length),m=new T.Matrix4();
 fan.name='ventoinhas';fan.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(fan);
 let angle=0;
 function update(dt,visible){
  fan.visible=visible;if(!visible)return;
  angle=(angle+dt*3.7)%(Math.PI*2);
  let i=0;
  for(const [x,y,z] of centers)for(let blade=0;blade<3;blade++){
   m.makeRotationY(angle+blade*Math.PI/3);m.setPosition(x,y,z);
   fan.setMatrixAt(i++,m);
  }
  fan.instanceMatrix.needsUpdate=true;
 }
 update(0,true);fan.computeBoundingSphere();
 return {update,dispose(){fan.dispose();mat.dispose();}};
}
function signage(root){
 const canvas=globalThis.document?.createElement?.('canvas');
 if(!canvas)return null;
 canvas.width=768;canvas.height=160;
 const g=canvas.getContext('2d');if(!g)return null;
 g.fillStyle='#222932';g.fillRect(0,0,768,160);
 g.fillStyle=g.strokeStyle='#ffe3ae';g.lineWidth=5;g.lineJoin='round';
 const tri=[[27,29],[154,21],[91,137],[27,29],[128,60],[91,137],[70,45],[154,21]];
 g.beginPath();for(const [x,y] of tri)g.lineTo(x,y);g.stroke();
 for(const [x,y] of tri){g.beginPath();g.arc(x,y,7,0,2*Math.PI);g.fill();}
 g.font='bold 122px Arial,sans-serif';g.fillText(VERTICE_NAME,179,126,568);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffe6c1,roughness:.76});
 const sign=new T.Mesh(new T.PlaneGeometry(4.26,.91),mat);
 sign.position.set(.56,5.08,-4.042);sign.name=VERTICE_NAME;root.add(sign);return mat;
}
export function createVertice(scene,pose){
 const root=new T.Group();root.name='vertice';root.userData.siteId=VERTICE_ID;
 root.position.set(pose.x,0,pose.z);root.rotation.y=pose.yaw;scene.add(root);
 const grain=finishMap();
 const metal=new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:.66,metalness:.23});
 const concrete=new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:.94});
 const nightLevel={value:0};
 metal.onBeforeCompile=concrete.onBeforeCompile=serviceShader(nightLevel);
 const glow=new T.MeshBasicMaterial({vertexColors:true});
 const main=batch(root,'estrutura',metal),near=batch(root,'acabamentos',metal);
 const yard=batch(root,'fundacao',concrete),lights=batch(root,'luminarias',glow);
 const {box,rod}=main,{box:b,rod:r}=near,{box:lit}=lights;
 const pipe=(a,b,d=.16,color=zinc)=>rod(a,b,d,color,true);
 const sign=signage(root);
 yard.box(0,-.028,-4,15,.15,9,0x656662);
 for(let x=-7;x<=7;x++)for(let z=-8;z<=0;z++){
  if(halls.some(([l,h,b,f])=>x-.5>=l&&x+.5<=h&&z-.5>=b&&z+.5<=f))continue;
  const c=[0x898882,0x858480,0x908e86,0x858481,0x888985][(x+7-3*z)%5];
  yard.box(x,.05,z,.991,.01,.991,c);
 }
 function rail(x,z,X,Z,y){
  const count=Math.ceil(Math.hypot(X-x,Z-z)/.97);
  for(let i=0;i<=count;i++)b(x+(X-x)*i/count,y+.31,z+(Z-z)*i/count,.035,.63,.035,iron);
  for(const h of [.31,.62])r([x,y+h,z],[X,y+h,Z],.031,yellow);
 }
 function lamp(x,y,z){
  b(x,y+.035,z,.39,.11,.17,iron);lit(x,y-.012,z+.055,.32,.056,.10,0xffecbc);
 }
 function duct(points,width=.16){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],p=points[i];pipe(a,p,width);
   const inset=t=>a.map((v,j)=>v+(p[j]-v)*t);
   if(Math.hypot(...a.map((v,j)=>p[j]-v))>.48)
    for(const t of [.16,.81])r(inset(t),inset(t+.035),width*1.16,iron,true);
   if(i<points.length-1)box(...p,width*1.04,width*1.04,width*1.04,zinc);
  }
 }
 // A superfície iluminada recua atrás das esquadrias e do maquinário em relevo.
 function windowBay(x,y,z,w,h,side=0,shop=false){
  const pane=(fn,u,v,depth,W,H,D,c)=>side?
   fn(x+side*depth,y+v,z+u,D,H,W,c):fn(x+u,y+v,z+depth,W,H,D,c);
  pane(box,0,0,.035,w+.11,h+.12,.07,iron);
  pane(lit,0,0,.081,w,h,.025,shop?0xe9bd83:0xd9b98f);
  if(shop){
   pane(b,0,-h*.31,.129,w*.91,.095,.067,edge);
   for(const s of [-1,1]){
    pane(b,s*w*.25,-h*.19,.126,w*.23,.20,.06,blue);
    pane(b,s*w*.25,-h*.11,.13,w*.12,.08,.06,steel);
   }
   if(!side){
    const a=[x-.19,y-h*.25,z+.15],p=[x-.32,y+.055,z+.15],q=[x+.11,y+.23,z+.15];
    r(a,p,.095,yellow);r(p,q,.085,yellow);r(q,[x+.16,y+.03,z+.15],.062,iron);
    for(const [X,Y,Z] of [a,p,q])r([X,Y,Z-.05],[X,Y,Z+.045],.133,iron,true);
   }
  }
  const cols=Math.max(3,Math.round(w/.37)),rows=Math.max(3,Math.round(h/.36));
  for(let j=0;j<=cols;j++)pane(box,(j/cols-.5)*w,0,.215,.036,h+.05,.049,iron);
  for(let j=0;j<=rows;j++)pane(box,0,(j/rows-.5)*h,.218,w+.04,.038,.044,iron);
  pane(b,0,-h/2-.038,.13,w+.15,.07,.27,zinc);
 }
 function pitched(l,h,back,front,y,rise){
  const mid=(front+back)/2,run=(front-back)/2,angle=Math.atan2(rise,run);
  // Fecha as empenas com lâminas sucessivas sob o telhado.
  for(let i=0;i<10;i++)box((l+h)/2,y+rise*(i+.5)/10,mid,h-l,rise/10,2*run*(1-i/10),edge);
  for(const s of [-1,1]){
   const len=Math.hypot(run,rise)+.17;
   box((l+h)/2,y+rise/2,mid+s*run/2,h-l+.30,.145,len,iron,s*angle);
   for(let x=l;x<h+.01;x+=.27)b(x,y+rise/2+.079,mid+s*run/2,.035,.04,len,edge,s*angle);
  }
  box((l+h)/2,y+rise+.067,mid,h-l+.36,.11,.18,zinc);
 }
 // Nas divisórias, só o galpão mais alto leva pilares e frisos até o topo.
 const posts=new Set();
 for(const [l,h,back,front,y] of [...halls].sort((a,b)=>b[4]-a[4])){
  const x=(l+h)/2,z=(front+back)/2;
  box(x,(y+.30)/2,z,h-l,y-.30,front-back,edge);
  // O rodapé avança apenas nas bordas externas do conjunto.
  const left=l-(halls.some(a=>a[1]===l)?0:.0275),right=h+(halls.some(a=>a[0]===h)?0:.0275);
  const rear=back-(halls.some(a=>a[3]===back)?0:.0275),end=front+(halls.some(a=>a[2]===front)?0:.0275);
  yard.box((left+right)/2,.17,(rear+end)/2,right-left,.26,end-rear,0x99988f);
  for(const X of [l+.08,h-.08])for(const Z of [front,back]){
   const key=X+','+Z;
   if(posts.has(key))continue;
   posts.add(key);box(X,y/2,Z,.14,y,.15,iron);
  }
  for(const Z of [front,back])box(x,y-.12,Z,h-l,.16,.16,iron);
  for(const Z of [front,back])for(let X=l+.22;X<h-.1;X+=.19){
   const neighbor=halls.find(([a,e,g,f])=>a<=X&&X<=e&&(Z===front?g===Z:f===Z));
   const bottom=neighbor?neighbor[4]:.26;
   if(y>bottom)b(X,(y+bottom)/2,Z,.029,y-bottom,.05,zinc);
  }
  if(l===-3.35||l===-7.12)pitched(l,h,back,front,y,l===-3.35 ? .59 : .38);
  else box(x,y,z,h-l+.16,.135,front-back+.15,iron);
 }
 for(const x of [-3.35,3.55]){
  for(const z of [-7.51,-6.25,-4.98])windowBay(x,4.61,z,1.065,.87,Math.sign(x));
  for(const z of [-8.19,-6.89,-5.61,-4.32])box(x,4.76,z,.15,1.99,.105,iron);
  for(const h of [5.27,5.59])b(x,h,-6.25,.12,.066,3.97,iron);
  for(let i=0;i<10;i++)r([x,5.27+i%2*.32,-8.22+i*.39],[x,5.59-i%2*.32,-7.83+i*.39],.057,black);
 }
 for(const z of [-6.76,-5.14])windowBay(-7.12,2.87,z,1.35,.99,-1);
 for(const x of [-6.10,-4.34])windowBay(x,2.87,-4.25,1.48,1.0,0,true);
 windowBay(-2.21,3.83,-4.25,.76,2.76);
 for(const x of [-.53,1.61])windowBay(x,3.62,-4.25,1.87,1.20,0,true);
 for(const x of [-1.68,.54,2.78])box(x,4.16,-4.17,.103,3.25,.21,iron);
 box(.56,5.08,-4.15,4.44,1.045,.19,black);
 for(const z of [-6.55,-4.57])windowBay(7.15,2.54,z,1.66,.89,1);
 for(const x of [-2.42,-.74,.94,2.62]){
  box(x,3.23,-8.29,.115,4.96,.12,iron);
  // Faixa de vidro e pilares do fundo.
  box(x,4.32,-8.35,1.48,1.16,.10,iron);lit(x,4.32,-8.414,1.36,1.02,.04,0xc0a682);
  for(let i=-1;i<=1;i++)b(x+i*.35,4.32,-8.45,.043,1.04,.04,black);
  b(x,4.32,-8.45,1.4,.04,.04,black);
 }
 for(const x of [-5.4,5.35]){
  box(x,1.14,-7.71,1.62,2.2,.14,iron);box(x,1.07,-7.8,1.37,1.96,.065,zinc);
  lamp(x,2.19,-7.89);
 }
 for(const x of [-1.58,.10,1.78]){
  box(x,1.64,-8.32,1.26,1.60,.115,iron);
  for(let j=0;j<7;j++)b(x,1.09+j*.18,-8.395,1.15,.076,.058,zinc,.28);
 }
 // Acesso lateral, escada com piso contínuo e mezanino de manutenção.
 box(-7.21,.72,-5.88,.17,1.39,1.29,iron);box(-7.27,1.53,-5.88,.43,.09,1.51,black);
 for(const z of [-6.14,-5.62]){b(-7.31,.72,z,.055,1.25,.49,zinc);lit(-7.343,.97,z,.016,.36,.38,warm);}
 box(-4.255,deck.y-.074,-3.75,5.19,.148,1,iron);
 for(const x of [-6.70,-3.65]){
  box(x,.93,-3.38,.12,1.86,.12,iron);
  for(const s of [-1,1])r([x,1.32,-3.38],[x+s*.4,1.78,-3.38],.07,iron);
 }
 rail(deck.left,deck.front,-2.67,deck.front,deck.y);
 for(const x of [deck.left,deck.right])rail(x,deck.back,x,deck.front,deck.y);
 for(const y of [floor,deck.y]){
  box(-3.02,y+.65,-4.19,.60,1.30,.13,iron);
  b(-3.02,y+.64,-4.11,.51,1.21,.056,zinc);b(-3.02,y+.87,-4.076,.37,.27,.02,black);
  lamp(-3.02,y+1.44,-4.06);
 }
 const rise=deck.y-floor,run=stair.front-stair.back;
 for(let i=1;i<=15;i++){
  const z=stair.front-run*(i-.5)/15;
  box(stair.x,floor+rise*(i-.5)/15,z,stair.w,rise/15,run/15,edge);
  b(stair.x,floor+rise*i/15-.017,z+.098,stair.w,.029,.025,yellow);
 }
 for(const x of [stair.x-.45,stair.x+.45]){
  for(const h of [0,.31,.62])rod([x,floor+h,stair.front],[x,deck.y+h,stair.back],h ? .035 : .086,h?yellow:iron);
  for(let i=0;i<=4;i++)b(x,floor+rise*i/4+.31,stair.front-run*i/4,.04,.62,.04,iron);
 }
 // Três portões de expedição e cobertura com claraboias.
 for(const x of [-.60,1.04,2.68]){
  if(x===1.04){
   for(const X of [.78,1.30]){
    box(X,.126,-2.162,.49,.136,.20,0x815735);
    box(X,.457,-2.152,.47,.53,.172,wood);
    for(const s of [-1,1])b(X+s*.145,.457,-2.054,.03,.53,.035,0x704e35);
   }
  }
  box(x,1.04,-2.36,1.48,2.07,.17,iron);
  box(x,.97,-2.255,1.26,1.81,.058,black);
  const bottom=x===1.04 ? .89 : .18;
  box(x,(1.84+bottom)/2,-2.205,1.20,1.84-bottom,.07,zinc);
  for(let y=1.76;y>bottom;y-=.126)b(x,y,-2.163,1.18,.022,.024,edge);
  for(const s of [-1,1]){
   const X=x+s*.68;
   b(X,.41,-2.20,.081,.711,.09,yellow);
   for(const y of [.19,.39,.59])b(X,y,-2.147,.084,.084,.02,black);
  }
  lamp(x,1.99,-2.19);
  box(x,2.55,-3.25,1.02,.061,.74,black,.18);
  lit(x,2.573,-3.25,.91,.029,.62,0xb99971,.18);
  for(const s of [-1,0,1])b(x+s*.24,2.6,-3.25,.028,.027,.63,iron,.18);
  for(const s of [-1,1])b(x+s*.716,.061,-1.22,.034,.012,1.64,0xd6b563);
 }
 box(1.03,2.47,-3.29,5.26,.115,2.18,iron,.18);
 duct([[-1.38,2.22,-2.39],[-1.38,2.22,-2.12],[3.43,2.22,-2.12],[3.43,2.22,-2.39]],.103);
 for(const [x,z] of crates){
  for(const s of [-1,0,1])b(x+s*.225,.10,z,.088,.09,.535,wood);
  box(x,.181,z,.60,.073,.54,0x865b39);
  box(x,.442,z,.56,.45,.5,wood);
  for(const s of [-1,1]){
   b(x+s*.18,.442,z,.033,.46,.515,0x765337);
   b(x,.442+s*.17,z+.26,.572,.046,.035,0xdca66c);
  }
  b(x,.47,z+.257,.17,.105,.01,0xede0bd);
 }
 // Leito a .26, do limite compartilhado até a boca escura na célula de destino.
 for(const {local:{x,z},height} of pose.ports){
  box(x,.966,z-.16,.896,.219,.47,iron);
  for(const s of [-1,1])box(x+s*.40,.55,z-.16,.09,.997,.45,edge);
  box(x,.575,z-.72,.90,1.04,.67,iron);
  box(x,.532,z-.367,.706,.69,.053,black);
  box(x,height-.056,z+.05,.70,.112,.9,black);
  for(const s of [-1,1]){
   box(x+s*.346,.23,z+.05,.052,.137,.9,zinc);
   b(x+s*.313,.127,z+.387,.065,.145,.065,iron);
   b(x+s*.39,.59,z-.355,.06,1.0,.09,edge);
   lit(x+s*.267,.986,z+.058,.107,.041,.067,led);
  }
  for(let j=0;j<7;j++)b(x,height+.002,z+.431-j*.127,.61,.004,.029,edge);
  for(let j=0;j<7;j++)b(x+(j-3)*.089,.177,z+.505,.041,.057,.013,yellow);
  for(const s of [-1,1])r([x+s*.128,height+.009,z+.259],[x,height+.009,z+.122],.028,yellow);
 }
 // Subestação, isoladores e alimentação em eletrocalha.
 for(const x of transformers){
  yard.box(x,.11,-.98,.86,.11,1,0xa5a298);
  box(x,.544,-.98,.70,.76,.84,zinc);
  box(x,.95,-.98,.81,.075,.94,edge);
  for(let j=-3;j<=3;j++)b(x+j*.092,.54,-.537,.041,.628,.12,iron);
  for(const s of [-1,0,1]){
   const X=x+s*.25;
   pipe([X,.97,-.98],[X,1.34,-.98],.062,0x743e2b);
   for(let j=0;j<3;j++)r([X,1+j*.096,-.98],[X,1.053+j*.096,-.98],.109,0x904e38,true);
   r([X,1.34,-.98],[X,1.61,-1.56],.024,black);
   r([X,1.61,-1.56],[X,1.62,-4.26],.024,black);
  }
 }
 box(-6.14,1.56,-2.91,1.96,.094,2.78,iron);
 for(const x of [-6.85,-5.45])box(x,.822,-1.75,.07,1.54,.07,edge);
 for(const x of [-5.03,-4.36]){
  box(x,.56,-3.99,.59,1.06,.49,zinc);
  b(x,.62,-3.727,.46,.78,.04,edge);lit(x,.81,-3.7,.17,.05,.023,led);
 }
 const fence=[[-7.25,-3.35],[-7.25,.15],[-5.06,.15],[-5.06,-1.87]];
 for(let side=1;side<fence.length;side++){
  const [x,z]=fence[side-1],[X,Z]=fence[side];
  const n=Math.ceil(Math.hypot(X-x,Z-z)/.87);
  for(let i=side===1?0:1;i<=n;i++)box(x+(X-x)*i/n,.54,z+(Z-z)*i/n,.045,1.03,.045,iron);
  for(const y of [.14,.99])rod([x,y,z],[X,y,Z],.04,zinc);
  for(let i=1;i<n*5;i++)if(i%5)r([x+(X-x)*i/(n*5),.14,z+(Z-z)*i/(n*5)],[x+(X-x)*i/(n*5),.99,z+(Z-z)*i/(n*5)],.014,iron);
 }
 // Bancos de motores, ventilação e dutos de processo.
 for(const [y,z] of [[2.14,-2.26],[3.52,-5.26]]){
  rail(3.69,z+1.03,7.09,z+1.03,y);rail(7.09,z+1.03,7.09,z-1.1,y);
  for(const x of [4.31,5.57]){
   box(x,y+.085,z,.97,.18,.62,edge);
   pipe([x-.42,y+.426,z],[x+.42,y+.426,z],.54,blue);
   for(const s of [-1,1])pipe([x+s*.35,y+.426,z],[x+s*.45,y+.426,z],.57,iron);
   duct([[x,y+.38,z-.13],[x,y+.38,z-.56],[x,y+.07,z-.56],[x,y-.03,z-.56]],.11);
  }
  box(6.65,y+.415,z,.55,.83,.58,zinc);
  for(let i=0;i<5;i++)b(6.65,y+.21+i*.064,z+.30,.39,.026,.04,black);
 }
 for(const y of [1.09,1.68]){
  duct([[7.11,y,-6.95],[7.29,y,-6.95],[7.29,y,-2.54],[7.11,y,-2.54]],.162);
  duct([[3.76,y,-1.08],[3.76,y,-.81],[6.93,y,-.81],[6.93,y,-1.08]],.125);
 }
 for(const x of [2.98,3.29]){
  duct([[x,2.31,-4.01],[x,5.94,-4.01],[x,6.51,-6.14],[x,6.51,-6.49],[x,6.19,-6.49]],.217);
  for(const y of [3.43,4.98])b(x,y,-4.135,.30,.072,.29,iron);
 }
 duct([[-2.64,6.06,-6.26],[-2.64,6.76,-6.26],[2.51,6.76,-6.26],[2.51,6.05,-6.26]],.25);
 for(const x of [-1.51,1.53])box(x,6.53,-6.26,.12,.24,.22,iron);
 for(const x of [-1.27,-.72,.21]){
  pipe([x,5.93,-7.31],[x,6.89,-7.31],.21,edge);
  pipe([x,6.82,-7.31],[x,6.95,-7.31],.304,iron);
 }
 const fanCenters=[];
 for(const [x,y,z] of [[-5.26,4.10,-5.56],[-1.48,6.20,-5.08],[.65,6.20,-5.08]]){
  box(x,y-.12,z,1.47,.38,.71,iron);
  box(x,y,z,1.55,.464,.74,zinc);
  for(const s of [-1,1]){
   const X=x+s*.38;
   pipe([X,y+.23,z],[X,y+.299,z],.55,iron);
   fanCenters.push([X,y+.311,z]);
   pipe([X,y+.27,z],[X,y+.352,z],.103,zinc);
   for(let j=0;j<4;j++)b(X,y-.095+j*.066,z+.37,.57,.038,.042,iron);
  }
 }
 const mast=[-2.81,6.03,-7.48];
 for(const s of [-1,1]){
  const [x,y,z]=mast;
  rod([x+s*.17,y,z],[x+s*.09,y+1.72,z],.042,iron);
  for(let j=0;j<4;j++)r([x+s*(.17-j*.02),y+j*.43,z],[x-s*(.15-j*.02),y+(j+1)*.43,z],.029,edge);
 }
 box(-2.81,7.75,-7.48,.22,.055,.056,iron);
 rod([-2.81,7.32,-7.48],[-2.81,8.17,-7.48],.034,steel);
 lit(-2.81,8.18,-7.48,.078,.11,.078,0xff593d);
 const structure=main.finish(),trim=near.finish();yard.finish();lights.finish();
 const fans=ventilation(root,fanCenters);
 const center=new T.Vector3(0,3,-4).applyEuler(root.rotation).add(root.position);
 const bounds=new T.Sphere(center,10.5);
 function update(camera,frustum,{night=0,dt=0,settings={}}){
  const distance=camera.position.distanceTo(center);
  root.visible=distance<120&&(!frustum||frustum.intersectsSphere(bounds));
  if(!root.visible)return;
  showCompanyDetail(trim,distance,settings.operational===0?22:38);
  fans.update(dt,trim.visible&&distance<25&&camera.position.y>3.85);
  structure.castShadow=!!settings.shadows&&distance<26;
  nightLevel.value=night;
  glow.color.setScalar(.55+.51*night);
  if(sign)sign.emissiveIntensity=.36+1.32*night;
 }
 function dispose(){
  fans.dispose();root.removeFromParent();for(const mesh of root.children)mesh.geometry.dispose();
  grain.dispose();sign?.map.dispose();sign?.dispose();glow.dispose();metal.dispose();concrete.dispose();
 }
 return {root,update,dispose};
}
