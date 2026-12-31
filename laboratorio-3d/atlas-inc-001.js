import {showCompanyDetail} from './company-detail-001.js?v=001';
import * as T from 'three';
import {ATLAS_NAME,buildings,office,legs,silos,cargo,tarp,desk,bridge,mixer,floor,depth,halfWidth} from './atlas-site-001.js?v=001';

const dark=0x23272c,coal=0x14181d,iron=0x424750,steel=0x747981,zinc=0xbeb7a7,
 stone=0x948a80,sand=0xb1a18e,oxide=0x934b31,gold=0xffae0b,safety=0xee6220,
 lamp=0xffda8e,glass=0xb06e35,blue=0x2f4651,pi=Math.PI;

// Uma textura local para a marca, as pinturas de segurança e os vestígios da obra.
function paint(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return null;
 const ink='#2d2929',cream='#ffedd1',yellow='#ffb419';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const stroke=(pts,color,w)=>{
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();
  for(const [x,y] of pts)c.lineTo(x,y);
  c.stroke();
 };
 const text=(msg,x,y,size,width,color)=>{
  c.fillStyle=color;c.font='900 '+size+'px sans-serif';c.textAlign='center';
  c.textBaseline='middle';c.fillText(msg,x,y,width);
 };
 function logo(x,y,s,color){
  c.save();c.translate(x,y);c.scale(s,s);
  stroke([[-95,68],[-5,-75]],color,25);stroke([[95,68],[5,-75]],color,25);
  for(let i=-2;i<=2;i++)stroke([[i*22,17+i*i*3],[i*22,50+i*i*3]],color,6);
  for(const b of [19,49]){
   c.beginPath();c.moveTo(-72,b+18);c.quadraticCurveTo(0,b-18,72,b+18);
   c.lineWidth=9;c.stroke();
  }
  for(const n of [-1,1])for(let j=0;j<4;j++)rect(n*(18+20*j)-3,-56+j*31,6,6,ink);
  c.restore();
 }
 rect(0,0,1024,512,ink);logo(133,125,1,yellow);
 text('RECONSTRUTORA',626,69,66,688,cream);text('ATLAS',624,172,158,687,cream);
 rect(0,256,246,256,'#484344');logo(123,384,1,cream);
 rect(250,256,412,193,'#b5906a');text('OPERAÇÃO DE',456,300,47,368,ink);
 text('CONTENÇÃO',456,359,55,376,ink);text('AT–C  /  ETR–04',456,419,25,320,ink);
 for(let i=0;i<230;i++)rect(250+i*71%400,256+i*47%184,2+i%19,1+i%5,i%3?'#d8ba9675':'#47271d70');
 rect(670,256,354,190,'#46677a');
 for(let i=0;i<3;i++){
  const x=686+106*i;
  stroke([[x,396],[x+52,301],[x+106,396]],cream,3);
  rect(x,284,3,133,cream);
 }
 for(const y of [282,297,395,411])rect(681,y,325,3,cream);
 for(let i=0;i<11;i++)stroke([[267+i*72,523],[281+i*72,451]],yellow,34);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map});
}

// Primitivas compartilhadas, fundidas por material e nível de detalhe ao montar a sede.
function workshop(){
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),drum=new T.CylinderGeometry(.5,.5,1,12),
  cone=new T.CylinderGeometry(.5,.23,1,12),rod=new T.CylinderGeometry(.5,.5,1,8),
  ring=new T.CylinderGeometry(.5,.5,1,10,1,true);
 const axis=new T.Vector3(0,1,0),q=new T.Quaternion(),v=new T.Vector3(),n=new T.Vector3(),tint=new T.Color();
 function group(name,material){
  const pos=[],normal=[],colors=[],uv=[],index=[];
  function add(g,x,y,z,w,h,d,color,rot,rect){
   const a=g.attributes,base=pos.length/3;
   tint.setHex(color);
   for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i);v.set(v.x*w,v.y*h,v.z*d);
    n.fromBufferAttribute(a.normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize();
    if(rot){v.applyQuaternion(rot);n.applyQuaternion(rot);}
    pos.push(x+v.x,y+v.y,z+v.z);
    if(rect){
     const [u,b,W,H]=rect;
     uv.push((u+W*a.uv.getX(i))/1024,1-(b+H*(1-a.uv.getY(i)))/512);
    }else{
     const shade=material.isMeshStandardMaterial?(.91+.09*n.y)*(.68+.32*T.MathUtils.clamp((y+v.y)*1.55,0,1)):1;
     colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
     if(material.isMeshStandardMaterial)normal.push(n.x,n.y,n.z);
    }
   }
   for(const j of g.index.array)index.push(base+j);
  }
  function box(x,y,z,w,h,d,c,rz=0,rx=0){
   add(cube,x,y,z,w,h,d,c,rz||rx?q.setFromEuler(new T.Euler(rx,0,rz)):null);
  }
  function beam(a,b,t,c,round=false){
   v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=v.length();
   q.setFromUnitVectors(axis,v.normalize());
   add(round?rod:cube,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,t,len,t,c,q);
  }
  function cylinder(x,y,z,r,h,c,rx=0,rz=0,g=drum){
   add(g,x,y,z,2*r,h,2*r,c,q.setFromEuler(new T.Euler(rx,0,rz)));
  }
  function face(x,y,z,w,h,rect,rx=0,ry=0){
   add(plane,x,y,z,w,h,1,0xffffff,q.setFromEuler(new T.Euler(rx,ry,0)),rect);
  }
  function finish(parent){
   const g=new T.BufferGeometry();
   for(const [key,data,size] of [['position',pos,3],['normal',normal,3],['color',colors,3],['uv',uv,2]])
    if(data.length)g.setAttribute(key,new T.Float32BufferAttribute(data,size));
   g.setIndex(index);g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=!!normal.length;
   parent.add(mesh);return mesh;
  }
  return {box,beam,cylinder,face,finish};
 }
 return {group,cone,ring,release(){for(const g of [cube,plane,drum,cone,rod,ring])g.dispose();}};
}

export function createAtlas(scene,pose,site){
 const root=new T.Group();root.name=ATLAS_NAME;root.position.set(pose.x,0,pose.z);
 root.rotation.y=pose.yaw;scene.add(root);
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.22}),
  concrete=new T.MeshStandardMaterial({vertexColors:true,roughness:.98}),
  light=new T.MeshBasicMaterial({vertexColors:true}),sign=paint();
 const {group,cone,ring,release}=workshop();
 // Fachos e luz refletida são manchas aditivas, sem luzes por baia.
 const poolMaterial=new T.MeshBasicMaterial({color:0xff9840,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const spots=group('reflexos',poolMaterial);
 const guideMaterial=new T.MeshBasicMaterial({color:0x45ffdf});
 const guide=group('localizar',guideMaterial);
 const main=group('estrutura',metal),detail=group('detalhes',metal),base=group('fundacao',concrete),
  lit=group('luminarias',light),decals=sign&&group('pintura',sign),
  trolley=group('carro',metal),barrel=group('misturador',metal);
 const {box:b,beam,cylinder:cyl}=main,{box:d,beam:line}=detail,l=lit.box;
 const mark=[5,260,235,244],stripe=[302,459,640,47];
 function pool(x,y,z,w,h,ground=false){
  spots.face(x,y,z,w,h,[0,0,1024,512],ground?-pi/2:0);
 }
 function rail(x,z,X,Z,y){
  const count=Math.ceil(Math.hypot(X-x,Z-z)/.57);
  for(let j=0;j<=count;j++)d(x+(X-x)*j/count,y+.165,z+(Z-z)*j/count,.029,.33,.029,gold);
  for(const h of [.17,.33])line([x,y+h,z],[X,y+h,Z],.027,gold);
 }
 function ladder(x,y,z,h){
  for(const s of [-1,1])d(x+.158*s,y+h/2,z,.035,h,.045,gold);
  for(let j=.09;j<h;j+=.16)d(x,y+j,z,.3,.024,.031,zinc);
 }
 function flood(x,y,z){
  b(x,y,z,.34,.19,.105,dark);l(x,y,z+.057,.28,.13,.016,lamp);
 }
 const width=halfWidth*2+1;
 base.box(0,floor-.174,(1-depth)/2,width,.324,depth,iron);
 for(let j=0;j<depth;j++)for(let i=-halfWidth;i<=halfWidth;i++)
  base.box(i,floor-.016,-j,.994,.032,.994,[0x89827d,0x938b81,0x88817a,0x90877f][(i*i+j*7+i*j+100)%4]);
 // Faixas de circulação e juntas de reparo.
 for(let j=0;j<6;j++)for(const x of [-1.64,-.18])d(x,.059,.19-j*.42,.042,.007,.3,0xe5b449);
 for(let i=0;i<22;i++)d(-5.97+i*41%113*.1,.058,-2.01-i*31%37*.1,.13+i%4*.071,.005,.045,0x736962);
 function block([x,X,z,Z],top,c){
  b((x+X)/2,(floor+top)/2,(z+Z)/2,X-x,top-floor,Z-z,c);
 }
 // Administração, platibandas, bandeiras e marquise.
 block(buildings[0],1.85,stone);
 b(office,1.82,-1.23,4.53,.13,1.39,sand);
 b(office,1.95,-1.24,2.68,.28,1.3,iron);
 for(const x of [-6.13,-5.39,-4.92,-3.08,-2.61,-1.87])b(x,.94,-.557,.126,1.76,.121,sand);
 for(const x of [-5.78,-2.22,-4.58,-4,-3.42]){
  b(x,.617,-.557,.51,1.065,.06,dark);
  l(x,.633,-.522,.42,.94,.018,glass);
  d(x,.64,-.501,.032,.94,.032,iron);
  for(const y of [.4,.87])d(x,y,-.5,.44,.031,.033,iron);
 }
 for(let j=0;j<3;j++)b(office,floor+.02*(j+1),-.16-j*.16,1.74- .04*j,.04*(j+1),.16,sand);
 pool(office,.69,-.474,1.76,.91);
 b(office,1.137,-.3,1.98,.111,.59,steel);l(office,1.068,-.27,.72,.02,.12,lamp);
 b(office,1.66,-.487,2.55,.89,.205,dark);
 decals?.face(office,1.66,-.378,2.48,.806,[4,3,1016,249]);
 for(const x of [-5.18,-2.82]){
  b(x,1.03,-.448,.343,1.23,.057,safety);
  decals?.face(x,.947,-.415,.295,.31,mark);
  d(x,1.679,-.45,.43,.052,.09,steel);
 }
 for(const x of [-5.72,-2.37]){
  b(x,1.998,-1.28,.57,.23,.58,steel);
  for(let j=0;j<5;j++)d(x,2.122,-1.49+j*.1,.45,.02,.045,dark);
 }
 // Três baias sem texto. O centro do rolete coincide com a entrega.
 block(buildings[1],1.59,iron);
 b(3,1.61,-1.01,6.07,.103,1.13,stone);
 for(const x of [.08,2,4,5.92]){
  b(x,.86,-.52,.165,1.61,.4,steel);b(x,.37,-.426,.168,.62,.23,gold);
  for(let j=0;j<3;j++)d(x,.183+j*.18,-.304,.175,.077,.018,dark,.48);
 }
 const indicatorMaterial=new T.MeshBasicMaterial(),indicatorGeo=new T.BoxGeometry();
 const indicators=new T.InstancedMesh(indicatorGeo,indicatorMaterial,6),matrix=new T.Matrix4();
 indicators.name='sinais';root.add(indicators);
 for(const p of pose.ports){
  const x=p.local.x,y=p.height;
  b(x,.64,-.664,1.48,1.12,.069,coal);
  b(x,.129,-.083,.92,.148,1.164,dark);
  pool(x,.718,-.618,1.32,.962);
  for(const s of [-1,1]){
   guide.box(x+s*.447,.317,1,.057,.018,.934,gold);
   guide.box(x,.317,1+s*.445,.846,.018,.056,gold);
   guide.beam([x+s*.23,.324,1.134],[x,.324,.91],.06,gold);
  }
  for(let j=0;j<11;j++)b(x,y-.024,.408-j*.102,.748,.048,.074,steel);
  for(let j=0;j<11;j++)d(x,y-.011,.408-j*.102,.741,.024,.037,zinc);
  for(const s of [-1,1]){
   b(x+s*.414,.249,-.078,.09,.105,1.15,steel);
   b(x+s*.738,.632,-.523,.131,1.154,.335,safety);
   beam([x+s*.727,.911,-.34],[x+s*.461,1.183,-.34],.105,safety);
   b(x+s*.652,.731,-.611,.071,.422,.108,iron);l(x+s*.65,.713,-.549,.036,.21,.027,glass);
   rail(x+s*.446,-.265,x+s*.446,.475,.288);
   for(const z of [.194,.413])beam([x+s*.222,.269,z],[x,.269,z-.127],.032,gold);
  }
  b(x,1.236,-.486,1.611,.161,.31,safety);
  b(x,1.406,-.478,1.593,.18,.292,dark);
  decals?.face(x,1.408,-.323,1.53,.127,stripe);
  l(x,1.132,-.442,.68,.049,.09,lamp);
  b(x,1.335,-.297,.461,.203,.091,coal);
  rail(x-.72,-.623,x+.72,-.623,1.662);
  indicators.setMatrixAt(p.id-1,matrix.makeScale(.34,.109,.045).setPosition(x,1.335,-.234));
  indicators.setMatrixAt(p.id+2,matrix.makeScale(.71,.014,.032).setPosition(x,.27,.474));
 }
 // Galpão central e oficina lateral, com lanternim e telhas nervuradas.
 function shed(bounds,h,rise,c,doors){
  const [a,A,z,Z]=bounds,x=(a+A)/2,w=A-a,v=(z+Z)/2,len=Z-z;
  block(bounds,h,c);
  const angle=Math.atan2(rise,w/2),slope=Math.hypot(w/2,rise);
  for(let j=0;j<12;j++)b(x,h+rise*(j+.5)/12,v,w*(12-j)/12,rise/12,len,c);
  for(const s of [-1,1]){
   b(x+s*w/4,h+rise/2+.062,v,slope+.17,.123,len+.16,iron,-s*angle);
   for(let j=0;j<=8;j++)d(x+s*w/4,h+rise/2+.134,z+j*len/8,slope+.14,.033,.038,steel,-s*angle);
   b(x+s*(w/2-.086),h/2,Z+.033,.154,h,.103,stone);
  }
  b(x,h+rise+.115,v,.147,.124,len+.23,steel);
  for(let j=0;j<doors;j++){
   const dx=a+(j+.5)*w/doors,dw=w/doors-.337;
   b(dx,h*.397,Z+.031,dw,.754*h,.07,dark);
   for(let k=0;k<9;k++)d(dx,h*(.08+k*.073),Z+.074,dw-.055,.068*h,.022,iron);
   for(const s of [-1,1])b(dx+s*dw/2,.4*h,Z+.097,.082,.74*h,.114,steel);
   pool(dx,h*.536,Z+.112,dw,.51*h);
   decals?.face(dx,h*.238,Z+.099,dw-.06,.13,stripe);
   b(dx,.79*h,Z+.09,dw+.126,.131,.15,steel);
   flood(dx,.793*h,Z+.202);
  }
 }
 shed(buildings[3],2.85,.884,0x655e59,2);shed(buildings[4],2.06,.49,stone,2);
 b(-.5,3.77,-7.7,1.41,.48,2.86,dark);b(-.5,4.05,-7.7,1.64,.107,2.98,steel);
 for(const x of [-1.211,.211])for(let j=0;j<8;j++)l(x,3.85,-8.9+j*.34,.022,.222,.284,glass);
 decals?.face(-.5,2.949,-6.102,1.065,.917,mark);
 for(const x of [-3.13,2.17,3.58]){
  const y=x>3?1.91:2.46;
  b(x,y,-6.065,.128,.098,.128,iron);flood(x,y,-6.008);
 }
 pool(-.42,.066,-4.415,5.7,3.341,true);
 pool(3.72,.066,-4.59,2.94,2.73,true);
 // Porta de contenção, arquivos e planta da ponte no fundo do pátio.
 block(buildings[2],2.14,0x796b60);b(-4.81,2.17,-7.674,2.939,.101,3.204,iron);
 for(let j=0;j<7;j++)d(-6.12+j*.416,2.251,-7.7,.049,.066,3.17,steel);
 b(-4.126,.824,-6.069,1.045,1.539,.102,oxide);
 for(const s of [-1,1]){
  b(-4.126+.242*s,.828,-6.012,.449,1.368,.036,iron);
  beam([-4.126-.422*s,.29,-5.976],[-4.126+.422*s,1.36,-5.976],.067,oxide);
 }
 for(let i=0;i<9;i++)d(-4.123,.206+i*.139,-5.948,.052,.101,.029,i%2?steel:oxide);
 decals?.face(-4.126,.196,-5.943,.943,.163,stripe);
 decals?.face(desk[0],1.39,-6.093,1.335,.729,[254,260,400,184]);
 for(let i=0;i<5;i++)d(-6.02+i*.558,1.95,-6.094,.35,.072,.079,oxide,.08-i*.04);
 const [tx,tz,tw,td]=desk;
 b(tx,.521,tz,tw,.061,td,0x826149);
 for(const s of [-1,1])b(tx+s*.482,.275,tz,.078,.479,.45,iron);
 decals?.face(tx,.56,tz,.964,.48,[675,259,343,182],-pi/2);
 detail.cylinder(tx+.499,.596,tz,.057,.51,sand,pi/2);
 for(const y of [.27,.705]){
  b(-2.935,y,-5.825,.571,.43,.58,stone);
  for(const s of [-1,1])d(-2.935+.176*s,y,-5.825,.042,.441,.593,dark);
  d(-2.935,y,-5.527,.125,.106,.036,oxide);
 }
 // Coroa de aço parcialmente coberta por uma lona com pregas e cintas.
 const [ax,az,aw,ad]=tarp;
 b(ax,.129,az,aw,.146,ad,oxide);
 cyl(ax,.798,az,.711,1.22,iron,pi/2);cyl(ax,.798,az+.625,.574,.05,oxide,pi/2);
 cyl(ax,.798,az+.66,.452,.024,dark,pi/2);
 for(let j=0;j<12;j++){
  const a=j*pi/6;
  d(ax+.509*Math.sin(a),.798+.509*Math.cos(a),az+.668,.107,.086,.089,steel,-a);
 }
 for(let i=0;i<9;i++){
  const a=(i-4)*.365;
  b(ax+.737*Math.sin(a),.798+.737*Math.cos(a),az-.088,.329,.081,1.126+.06*Math.cos(i),i%2?0x435049:0x3a443f,-a);
  for(const v of [-.41,.27])d(ax+.794*Math.sin(a),.798+.794*Math.cos(a),az+v,.319,.024,.043,0xad7d42,-a);
 }
 // Travessa de viaduto em montagem, andaime e ferragem de espera.
 const [bx,bz,bw,bd]=bridge;
 for(const s of [-1,1]){
  const z=bz+s*1.125;
  b(bx,.184,z,1.08,.26,.61,stone);b(bx,.723,z,.516,.963,.428,sand);
  b(bx,1.202,z,1.13,.24,.501,stone);
  for(const a of [-1,1]){
   const x=bx+.579*a;
   for(const t of [-1,1])d(x,.758,z+t*.403,.045,1.402,.045,gold);
   for(let j=0;j<3;j++){
    d(x,.283+j*.442,z,.044,.041,.853,safety);
    line([x,.283+j*.442,z-.401],[x,.72+j*.442,z+.401],.034,gold);
   }
  }
  b(bx,1.479,bz+s*1.69,bw,.286,.099,stone);
  b(bx+s*.61,1.593,bz,.103,.137,bd,sand);
  for(let j=0;j<18;j++)d(bx+s*.607,1.739,bz-1.61+j*.19,.025,.161,.03,oxide);
 }
 b(bx,1.446,bz,bw-.1,.26,bd-.2,sand);
 ladder(3.517,.062,-2.073,1.32);
 // Paletes de perfis I, tubos ocos e chapas.
 cargo.forEach(([x,z,w,h],i)=>{
  b(x,.141,z,w,.078,h,0x936433);
  for(const s of [-1,1])b(x+s*w*.374,.099,z,.112,.087,h,0xbb8446);
  if(i===0){
   for(let j=-1;j<=1;j++)for(let k=0;k<2;k++){
    const y=.302+k*.254,v=z+j*.266;
    b(x,y,v,w-.089,.227,.053,oxide);
    for(const s of [-1,1])b(x,y+.108*s,v,w-.09,.037,.217,0xb36944);
   }
  }else if(i===1){
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const u=x+(j-1)*.397,y=.37+.386*k;
    cyl(u,y,z,.19,h,steel,pi/2);cyl(u,y,z,.153,h+.009,coal,pi/2);

   }
  }else{
   for(let k=0;k<7;k++)b(x,.21+k*.066,z,w-.04,.059,h-.041,k%2?steel:zinc);
   for(const s of [-1,1])b(x+.481*s,.405,z,.052,.473,h-.012,oxide);
  }
 });
 // Silos de agregados, escada de serviço e tambor inclinado.
 for(const z of silos){
  for(const s of [-1,1])for(const t of [-1,1])b(5.51+s*.367,.693,z+t*.367,.089,1.276,.089,iron);
  cyl(5.51,1.06,z,.602,.693,steel,0,0,cone);
  cyl(5.51,2.765,z,.607,2.803,sand);
  cyl(5.51,3.637,z,.617,.391,safety);cyl(5.51,4.195,z,.629,.097,iron);
  for(const y of [1.43,2.61,4.072])cyl(5.51,y,z,.617,.071,steel);
  for(let j=0;j<12;j++){
   const a=j*pi/6,X=t=>5.51+.543*Math.cos(t),Z=t=>z+.543*Math.sin(t);
   line([X(a),4.247,Z(a)],[X(a),4.532,Z(a)],.025,iron);
   line([X(a),4.532,Z(a)],[X(a+pi/6),4.532,Z(a+pi/6)],.025,iron);
  }
 }
 ladder(5.51,.082,-6.603,4.43);
 const [mx,mz,mw,md]=mixer;
 b(mx,.411,mz,mw,.710,md,iron);b(mx,.824,mz,mw,.116,md,steel);
 for(const s of [-1,1])b(mx+s*.51,1.107,mz,.112,.463,.73,gold);
 barrel.cylinder(0,0,0,.454,1.113,zinc,0,pi/2);
 for(const s of [-1,1]){
  barrel.cylinder(.276*s,0,0,.461,.182,safety,0,pi/2);
  barrel.cylinder(.569*s,0,0,.338,.076,iron,0,pi/2);
 }
 for(let j=0;j<6;j++)barrel.box(0,.451*Math.cos(j*pi/3),.451*Math.sin(j*pi/3),1.062,.035,.045,steel,0,j*pi/3);
 // Pórtico amarelo, cabine, passarela, moitão e treliça suspensa.
 const cz=-4.645;
 for(const x of legs){
  b(x,.221,cz,.412,.327,2.032,dark);
  for(const s of [-1,1]){
   const z=cz+.802*s;
   b(x,.423,z,.42,.281,.438,gold);
   beam([x,.463,z],[x,4.346,cz+s*.222],.271,gold);
   for(let j=0;j<3;j++)d(x-.112+j*.114,.42,z+s*.227,.058,.124,.022,iron,.45);
  }
  b(x,4.338,cz,.439,.411,1.044,gold);
  b(x,2.193,cz,.247,.163,1.173,0xc58210);
  b(x,4.804,cz,.613,.694,.92,gold);
  b(x,5.173,cz,.709,.086,.967,iron);
  for(const s of [-1,1]){
   b(x+s*.167,5.354,cz+.284,.047,.291,.042,dark);
   flood(x+s*.167,5.535,cz+.284);
  }
 }
 b(-.12,4.811,cz,5.893,.616,.714,gold);
 for(const x of legs){
  b(x,.283,cz+.965,.378,.191,.132,steel);
  for(const s of [-1,1]){
   d(x+s*.106,.267,cz+1.044,.042,.048,.043,coal);
   b(x+s*.136,4.801,cz+.504,.061,.727,.061,0xe69916);
  }
  l(x,4.126,cz+.253,.247,.048,.138,lamp);
 }
 for(const s of [-1,1])b(-.12,4.821+s*.305,cz,5.956,.073,.813,0xd98c06);
 decals?.face(-.12,4.811,cz+.364,.704,.549,mark);
 for(let j=0;j<31;j++)d(-2.083+j*37%41*.094,4.575+j*23%37*.012,cz+.36,.021+j%4*.01,.025,.007,0xa45d19);
 b(-.12,5.174,cz,4.194,.077,.67,steel);
 for(const s of [-1,1])rail(-2.17,cz+.308*s,1.93,cz+.308*s,5.211);
 b(1.763,4.337,cz+.412,.647,.794,.676,gold);
 b(1.763,4.393,cz+.759,.523,.374,.034,blue);
 b(1.763,4.393,cz+.78,.044,.379,.021,iron);
 b(1.763,4.77,cz+.453,.752,.105,.803,dark);
 ladder(-2.698,.341,cz+.254,4.847);
 for(const y of [.649,2.18,4.142])d(-2.619,y,cz+.472,.501,.041,.717,iron);
 trolley.box(0,-.094,0,.653,.193,.526,iron);
 for(const s of [-1,1]){
  trolley.beam([s*.132,-.133,0],[s*.089,-.961,0],.027,dark);
  trolley.beam([0,-1.266,0],[s*.852,-1.857,0],.026,gold);
  trolley.box(0,-2.087+s*.222,0,2.293,.085,.24,zinc);
 }
 trolley.box(0,-.978,0,.331,.31,.268,gold);
 for(const x of [-.097,.052])trolley.box(x,-.971,.143,.066,.253,.021,iron,-.41);
 trolley.cylinder(0,-1.226,0,.124,.072,dark,pi/2,0,ring);
 trolley.box(0,-1.263,0,.053,.056,.116,gold);
 for(let j=0;j<9;j++)trolley.beam([-1.109+j*.246,-2.087+(j%2?.206:-.206),0],[-1.109+(j+1)*.246,-2.087+(j%2?-.206:.206),0],.062,steel);

 const body=main.finish(root),trim=detail.finish(root),cart=trolley.finish(root),mix=barrel.finish(root);
 cart.position.set(0,4.462,cz);mix.position.set(mx,1.393,mz);mix.rotation.order='ZXY';mix.rotation.z=.123;
 base.finish(root);lit.finish(root);decals?.finish(root);
 const guides=guide.finish(root),pools=spots.finish(root);
 guides.visible=pools.visible=false;
 guides.raycast=pools.raycast=()=>{};
 const falloff=new Uint8Array(32*32*4);
 for(let j=0;j<1024;j++){
  const a=Math.max(0,1-Math.hypot((j%32-15.5)/15.5,(Math.floor(j/32)-15.5)/15.5));
  falloff.set([255,255,255,Math.round(255*a*a)],4*j);
 }
 const map=new T.DataTexture(falloff,32,32);map.magFilter=T.LinearFilter;map.needsUpdate=true;
 poolMaterial.map=map;release();
 const center=root.localToWorld(new T.Vector3(0,2.8,(1-depth)/2));
 const sphere=new T.Sphere(center,8.85),color=new T.Color();
 let time=0,last=-1;
 function update(camera,frustum,{night=0,dt=0,settings={}}){
  const distance=camera.position.distanceTo(center);
  root.visible=distance<118&&(!frustum||frustum.intersectsSphere(sphere));
  if(!root.visible)return;
  const low=settings.operational===0||settings.detail==='basic';
  showCompanyDetail(trim,distance,low?14:39);
  body.castShadow=!!settings.shadows&&distance<28;
  if(dt>0&&distance<(low?19:43)){
   time=(time+dt)%(pi*20);
   cart.position.x=.584*Math.sin(.4*time);cart.rotation.z=.019*Math.sin(1.6*time);
   mix.rotation.x=.7*time;
  }
  light.color.setScalar(.88+night*(.67+.049*Math.sin(3*time)));
  sign?.color.setScalar(.97-.235*night);
  const highlight=pose.highlight>0;
  guides.visible=highlight;
  pools.visible=night>.035&&settings.lights!==false&&distance<37;
  poolMaterial.opacity=.58*night;
  if(highlight)pose.highlight=Math.max(0,pose.highlight-dt);
  const active=!!site?.company?.contracts?.length;
  let mask=(active?8:0)|(highlight?16:0);
  if(site)for(const {dock} of site.transit)mask|=1<<(dock-1);
  if(mask===last)return;
  last=mask;
  for(let i=0;i<3;i++){
   const arriving=mask&(1<<i);
   indicators.setColorAt(i,color.setHex(arriving?0xffffae:active?0x59ff8b:0xf5a122));
   indicators.setColorAt(i+3,color.setHex(arriving?0xffffae:highlight?0x4dfaff:active?0x50ed88:0x66594b));
  }
  indicators.instanceColor.needsUpdate=true;
 }
 function dispose(){
  root.removeFromParent();
  for(const mesh of root.children)mesh.geometry.dispose();
  guideMaterial.dispose();poolMaterial.dispose();map.dispose();
  indicators.dispose();indicatorMaterial.dispose();metal.dispose();concrete.dispose();light.dispose();
  sign?.map.dispose();sign?.dispose();
 }
 return {root,update,dispose};
}
