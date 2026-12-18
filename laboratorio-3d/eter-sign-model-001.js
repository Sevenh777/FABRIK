// Painel de boas-vindas do Projeto Éter: só a criação visual do modelo.
// Frente em +Z, base em y = 0. Nada aqui lê o mundo nem o salvamento.
import * as T from 'three';

const PI=Math.PI,V=T.Vector3;
export const SIGN_SCALE=1.45;                // ~4,6 m de largura total
export const SIGN_POST_X=1.72;                 // centro dos pilares
const PANEL={w:3.2,h:1.85,y:1.72};             // chapa principal
const TEX={w:1024,h:592};

const stream=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const hash=(x,y,s)=>{let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s,1597334677);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
function noise(x,y,s){
 const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
 return (hash(i,j,s)*(1-u)+hash(i+1,j,s)*u)*(1-v)+(hash(i,j+1,s)*(1-u)+hash(i+1,j+1,s)*u)*v;
}

// Granulação em tons claros, multiplicada pela pintura por vértice.
function grime(){
 const n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const f=hash(x,y,31)*.3+noise(x/8,y/8,32)*.4+noise(x/32,y/32,33)*.3;
  const v=Math.round(clamp(228+(f-.5)*120,0,255)),i=4*(y*n+x);
  data.set([v,v*(f<.4?.9:1),v*(f<.4?.82:1),255],i);
 }
 const map=new T.DataTexture(data,n,n);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return map;
}

// Frente pintada. Gerada uma única vez, com desgaste determinístico.
function paintFace(){
 const canvas=document.createElement('canvas');canvas.width=TEX.w;canvas.height=TEX.h;
 const g=canvas.getContext('2d'),r=stream(2117),W=TEX.w,H=TEX.h;
 const between=(a,b)=>a+(b-a)*r();
 function blob(x,y,rx,ry,color){
  g.fillStyle=color;g.beginPath();
  for(let i=0;i<22;i++){
   const a=i*PI/11,k=.55+r()*.7,px=x+Math.cos(a)*rx*k,py=y+Math.sin(a)*ry*k;
   i?g.lineTo(px,py):g.moveTo(px,py);
  }
  g.closePath();g.fill();
 }
 function streak(x,y,w,len,alpha){
  const f=g.createLinearGradient(0,y,0,y+len);
  f.addColorStop(0,`rgba(122,62,30,${alpha})`);f.addColorStop(1,'rgba(122,62,30,0)');
  g.fillStyle=f;g.fillRect(x-w/2,y,w,len);
 }
 // Pintura original e variações de tom.
 g.fillStyle='#3f544b';g.fillRect(0,0,W,H);
 for(let i=0;i<260;i++)blob(r()*W,r()*H,between(12,80),between(10,55),
  ['rgba(132,148,132,.10)','rgba(30,44,40,.12)','rgba(92,100,82,.10)'][i%3]);
 // Desbotamento do sol, mais forte no alto à direita.
 let f=g.createRadialGradient(W*.85,0,20,W*.85,0,W*.7);
 f.addColorStop(0,'rgba(190,188,160,.24)');f.addColorStop(1,'rgba(190,188,160,0)');g.fillStyle=f;g.fillRect(0,0,W,H);
 // Emendas entre as chapas.
 const seams=[[[196,0],[196,H]],[[682,0],[682,H]],[[0,372],[196,366]],[[682,306],[W,290]]];
 for(const [[x1,y1],[x2,y2]] of seams){
  g.lineWidth=5;g.strokeStyle='#1d2a27';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.lineWidth=2;g.strokeStyle='rgba(170,180,160,.35)';g.beginPath();g.moveTo(x1+4,y1+3);g.lineTo(x2+4,y2+3);g.stroke();
 }
 // Faixas amarelas e pretas nos quatro cantos.
 for(const [x,y,w] of [[18,18,166],[W-290,18,272],[18,H-48,180],[W-300,H-48,282]]){
  g.save();g.beginPath();g.rect(x,y,w,30);g.clip();
  g.fillStyle='#262521';g.fillRect(x,y,w,30);g.fillStyle='#b8943a';
  for(let s=x-30;s<x+w+30;s+=48){g.beginPath();g.moveTo(s,y+30);g.lineTo(s+22,y+30);g.lineTo(s+46,y);g.lineTo(s+24,y);g.fill();}
  for(let i=0;i<14;i++)blob(x+r()*w,y+r()*30,between(3,14),between(2,7),i%2?'#4d6158':'#7d4526');
  g.restore();
 }
 // Símbolo: hexágono, dois triângulos entrelaçados e o raio.
 const ink='#efe9cf',cx=150,cy=176,R=92;
 const hex=Array.from({length:6},(_,i)=>[cx+R*Math.cos(-PI/2+i*PI/3),cy+R*Math.sin(-PI/2+i*PI/3)]);
 g.strokeStyle=ink;g.lineWidth=7;g.lineJoin='round';
 for(const ids of [[0,1,2,3,4,5],[0,2,4],[1,3,5]]){
  g.beginPath();ids.forEach((k,i)=>i?g.lineTo(...hex[k]):g.moveTo(...hex[k]));g.closePath();g.stroke();
  g.lineWidth=5;
 }
 g.fillStyle='#4d6158';g.beginPath();g.arc(cx,cy,R*.43,0,2*PI);g.fill();
 g.fillStyle=ink;g.beginPath();
 [[10,-44],[-20,6],[-1,6],[-12,46],[22,-9],[3,-9]].forEach(([x,y],i)=>i?g.lineTo(cx+x,cy+y):g.moveTo(cx+x,cy+y));
 g.closePath();g.fill();
 // Inscrições. maxWidth mantém o arranjo em qualquer fonte disponível.
 const font=(px)=>`bold ${px}px "Roboto Condensed","Arial Narrow","Liberation Sans Narrow",Roboto,Arial,sans-serif`;
 g.fillStyle=ink;g.textBaseline='alphabetic';
 g.font=font(112);g.fillText('PROJETO',276,156,640);g.fillText('ÉTER',276,268,640);
 g.font=font(68);g.fillText('Bem-vindo ao futuro',72,378,880);g.fillText('da humanidade.',72,450,880);
 g.font=font(43);g.fillText('Energia ilimitada. Possibilidades infinitas.',72,520,890);
 // Desgaste das letras: falhas pequenas, sem apagar a leitura.
 for(let i=0;i<1500;i++){
  g.fillStyle=i%5?'rgba(63,84,75,.8)':'rgba(128,72,40,.7)';
  g.fillRect(between(60,950),between(70,535),between(1,4),between(1,3));
 }
 for(let i=0;i<34;i++)blob(between(60,960),between(70,530),between(10,34),between(6,20),'rgba(77,97,88,.22)');
 // Ferrugem presa às bordas, junções e rebites.
 function patch(x,y,s){
  blob(x,y,s*1.35,s,'rgba(150,112,72,.55)');blob(x,y,s,s*.72,'#80482a');
  blob(x+s*.1,y,s*.55,s*.42,'#5b2e1c');
  for(let i=0;i<s*.8;i++){g.fillStyle=i%2?'#a2602f':'#3c2217';g.fillRect(x+between(-1.5,1.5)*s,y+between(-1.1,1.1)*s,between(1,4),between(1,4));}
  streak(x,y+s*.4,s*.35,between(30,130),.55);
 }
 for(let i=0;i<30;i++)patch(r()*W,i%2?between(0,14):H-between(0,16),between(7,28));
 for(let i=0;i<22;i++)patch(i%2?between(0,18):W-between(0,18),r()*H,between(7,26));
 for(let i=0;i<14;i++)patch((i%2?682:196)+between(-8,8),r()*H,between(5,17));
 // Grandes descascados, concentrados longe das frases.
 for(const [x,y,s] of [[962,70,54],[880,150,26],[1000,330,36],[850,268,22],[30,560,46],[700,30,30],[240,575,34],[985,470,30]])patch(x,y,s);
 // Rebites e escorrimento de água.
 for(const [x,y] of [[20,70],[20,330],[20,520],[176,70],[176,344],[216,20],[216,352],[216,570],[662,20],[662,300],[662,570],[702,50],[702,280],[702,330],[1004,60],[1004,270],[1004,320],[1004,530]]){
  streak(x,y,7,between(35,120),.7);
  g.fillStyle='#27302c';g.beginPath();g.arc(x,y,9,0,2*PI);g.fill();
  g.fillStyle='#8b7560';g.beginPath();g.arc(x-2,y-2,4,0,2*PI);g.fill();
 }
 for(let i=0;i<46;i++){
  const x=r()*W,len=between(80,360),h=g.createLinearGradient(0,0,0,len);
  h.addColorStop(0,i%3?'rgba(20,30,24,.20)':'rgba(176,178,150,.14)');h.addColorStop(1,'rgba(20,30,24,0)');
  g.fillStyle=h;g.fillRect(x,0,between(2,9),len);
 }
 f=g.createLinearGradient(0,H*.7,0,H);
 f.addColorStop(0,'rgba(25,44,28,0)');f.addColorStop(1,'rgba(25,44,28,.45)');g.fillStyle=f;g.fillRect(0,H*.7,W,H*.3);
 // Bordas corroídas e furos (recortados pelo alphaTest).
 g.globalCompositeOperation='destination-out';
 for(let i=0;i<34;i++){
  const top=i%2,x=r()*W,y=top?0:H;blob(x,y,between(6,22),between(4,13),'#000');
 }
 blob(W,0,46,34,'#000');blob(0,H,34,24,'#000');blob(996,205,9,13,'#000');blob(30,240,7,9,'#000');
 g.globalCompositeOperation='source-over';
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

const C={steel:0x5b646a,dark:0x343d41,yellow:0xb58c2c,rust:0x8a4526,brown:0x5c3522,bolt:0x777068,
 concrete:0x9a988a,crack:0x3b3a33,moss:0x55702c,leaf:0x6f9440,vine:0x4c4226,grass:0x6d8a38,lens:0x1b2326,cable:0x17191a};

// Toda a estrutura é assada em um único buffer com cor por vértice.
function structure(fine){
 const positions=[],colors=[],uvs=[],tint=new T.Color(),rusty=new T.Color(C.rust),mossy=new T.Color(C.moss),
  c=new T.Color(),n=new V(),a=new V(),b=new V(),r=stream(77);
 let lean=null;
 // kind: 'metal' enferruja, 'stone' escurece junto ao solo, 'plain' mantém a cor.
 function add(geometry,color,kind='metal'){
  const g=geometry.index?geometry.toNonIndexed():geometry;
  if(g!==geometry)geometry.dispose();
  if(lean)g.applyMatrix4(lean);
  const p=g.attributes.position;
  tint.set(color);
  const v=[new V(),new V(),new V()];
  for(let i=0;i<p.count;i+=3){
   for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,i+j);
   n.subVectors(v[1],v[0]).cross(a.subVectors(v[2],v[0])).normalize();
   const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
   for(const q of v){
    c.copy(tint);
    if(kind==='metal'){
     // Manchas amplas, escorrimento vertical e mais corrosão nas junções e na base.
     const blotch=noise(q.x*5.3+q.z*3,q.y*4.1,5),run=noise((q.x+q.z)*17,q.y*1.3,6);
     const joint=Math.max(0,1-Math.abs(q.y-.62)*4,1-Math.abs(q.y-2.78)*5,1-(q.y-.3)*2.2);
     c.lerp(rusty,clamp((blotch-.55)*2+(run-.65)*1.2+joint*.5));
     c.multiplyScalar(.82+.3*noise(q.x*11,q.y*9+q.z*7,8));
    }else if(kind==='stone'){
     c.multiplyScalar((.55+.45*clamp(q.y/.3))*(.86+.24*noise(q.x*14+q.z*9,q.y*13,9)));
     c.lerp(mossy,clamp((noise(q.x*7,q.z*7,10)-.35)*2)*clamp(1-q.y/.2));
    }
    positions.push(q.x,q.y,q.z);colors.push(c.r,c.g,c.b);
    uvs.push((ax>ay&&ax>az?q.z:q.x)*1.4,(ay>az&&ay>ax?q.z:q.y)*1.4);
   }
  }
  g.dispose();
 }
 function box(w,h,d,x,y,z,color,rz=0,ry=0,rx=0,kind){
  const seg=s=>fine?Math.max(1,Math.min(14,Math.ceil(s/.16))):1;
  add(new T.BoxGeometry(w,h,d,seg(w),seg(h),seg(d)).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),color,kind);
 }
 function rod(from,to,radius,color,sides=fine?6:4,kind){
  a.set(...from);b.set(...to);
  const axis=b.clone().sub(a),g=new T.CylinderGeometry(radius,radius,axis.length(),sides,1,false);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
  add(g.translate((from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2),color,kind);
 }
 const strand=(points,radius,color,kind)=>{for(let i=1;i<points.length;i++)rod(points[i-1],points[i],radius,color,4,kind);};
 // Cabeça de parafuso (ou rebite) virada para a frente (dir=1) ou para trás (-1).
 function bolt(x,y,z,dir=1,radius=.024){
  if(!fine)return;
  rod([x,y,z],[x,y,z+.022*dir],radius,r()<.45?C.brown:C.bolt,6);
 }
 function leafAt(x,y,z,s,color){
  add(new T.OctahedronGeometry(1,0).scale(s,s*.62,s*.22).rotateZ(r()*PI).rotateY(r()*PI).translate(x,y,z),color,'plain');
 }

 // Bases de concreto, chumbadores e pilares em perfil I.
 for(const side of [-1,1]){
  const X=side*SIGN_POST_X;
  lean=null;
  const block=new T.BoxGeometry(.56,.34,.56,4,3,4);
  const p=block.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   // Lascas: os cantos superiores recuam de forma desigual.
   const chip=Math.max(0,(x*side+z)-.34)*Math.max(0,y)*3.2;
   const k=.012*(noise(x*19+side,y*19+z*11,12)-.5)*2;
   p.setXYZ(i,x-side*chip*.6+k,y-chip*.75+k*.5,z-chip*.6+k);
  }
  add(block.translate(X,.15,0),C.concrete,'stone');
  if(fine){
   // Rachaduras e ferragem exposta no canto quebrado.
   strand([[X-.12*side,.325,.283],[X-.07*side,.23,.285],[X-.13*side,.15,.285],[X-.09*side,.03,.283]],.005,C.crack,'plain');
   strand([[X+.283*side,.29,-.08],[X+.285*side,.19,-.02],[X+.283*side,.12,-.1]],.005,C.crack,'plain');
   strand([[X+.17*side,.17,.19],[X+.23*side,.3,.23],[X+.29*side,.31,.26]],.009,C.rust);
   strand([[X+.2*side,.16,.13],[X+.28*side,.26,.15]],.009,C.brown);
  }
  box(.36,.045,.34,X,.34,0,C.dark);
  for(const dx of [-.14,.14])for(const dz of [-.13,.13]){
   rod([X+dx,.36,dz],[X+dx,.44,dz],.015,C.brown);
   rod([X+dx,.36,dz],[X+dx,.385,dz],.03,C.bolt);
  }
  // O pilar direito cedeu um pouco.
  if(side===1)lean=new T.Matrix4().makeTranslation(X,.36,0).multiply(new T.Matrix4().makeRotationZ(-.014)).multiply(new T.Matrix4().makeTranslation(-X,-.36,0));
  const top=2.98,h=top-.36,mid=.36+h/2;
  box(.05,h,.17,X,mid,0,C.dark);
  for(const z of [-.1,.1])box(.19,h,.035,X,mid,z,C.steel);
  box(.23,.04,.25,X,top+.02,0,C.steel);
  for(let y=.55;y<top;y+=.27)for(const z of [-1,1]){bolt(X-.055,y,z*.117,z);bolt(X+.055,y,z*.117,z);}
  for(const y of [.62,2.78]){box(.3,.24,.025,X,y,.128,C.dark);for(const dx of [-.11,.11])for(const dy of [-.08,.08])bolt(X+dx,y+dy,.14);}
  lean=null;
 }
 // Vigas superiores e inferiores, com mesas amarelas desbotadas.
 for(const [y,h] of [[2.78,.11],[.66,.1],[.5,.07]]){
  box(3.3,h,.09,0,y,.03,C.steel);
  box(3.34,.032,.15,0,y+h/2+.012,.05,C.yellow);
  for(let x=-1.45;x<=1.46;x+=.29)bolt(x,y,.076);
 }
 // Pendurais que prendem a chapa às vigas.
 for(const x of [-1.05,0,1.05])for(const y of [2.69,.75])box(.1,.13,.05,x,y,0,C.dark);
 // Moldura independente, levemente amassada.
 const {w,h,y}=PANEL;
 box(w+.1,.055,.12,0,y+h/2+.025,0,C.dark,.0022);
 box(w*.57,.055,.12,-w*.215,y-h/2-.025,0,C.dark);
 box(w*.45,.055,.12,w*.27,y-h/2-.032,0,C.dark,-.008);
 box(.055,h,.12,-w/2-.025,y,0,C.dark);
 box(.055,h*.7,.12,w/2+.025,y-h*.15,0,C.dark);
 box(.055,h*.32,.12,w/2+.034,y+h*.34,.008,C.dark,-.035);
 for(let x=-1.5;x<=1.51;x+=.375)for(const yy of [y+h/2+.026,y-h/2-.028])bolt(x,yy,.06,1,.018);
 for(let yy=y-.72;yy<=y+.73;yy+=.36)for(const x of [-w/2-.026,w/2+.026])bolt(x,yy,.06,1,.018);
 // Núcleo da chapa e verso em placas rebitadas, com reforços.
 box(w-.07,h-.07,.03,0,y,0,C.brown);
 const cols=[-1.58,-.56,.5,1.58],rows=[y-h/2+.02,y+.02,y+h/2-.02];
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const pw=cols[i+1]-cols[i]-.018,ph=rows[j+1]-rows[j]-.018,px=(cols[i]+cols[i+1])/2,py=(rows[j]+rows[j+1])/2;
  box(pw,ph,.016,px,py,-.028,(i+j)%2?0x4a5852:0x424c4a,i===2&&j===1?.006:0);
  for(const dx of [-pw/2+.05,pw/2-.05])for(const dy of [-ph/2+.05,ph/2-.05])bolt(px+dx,py+dy,-.036,-1,.018);
 }
 for(const x of [-.56,.5])box(.08,h+.3,.05,x,y,-.064,C.dark);
 box(3.3,.07,.05,0,y+.02,-.072,C.dark);
 for(const s of [-1,1]){
  rod([s*1.62,.68,-.1],[0,y,-.1],.02,C.steel);
  rod([0,y,-.1],[-s*1.62,2.74,-.1],.02,C.steel);
 }
 box(.22,.22,.02,0,y,-.11,C.steel);
 // Braços e calha dos refletores, apagados para sempre.
 const lx=-.45;
 for(const x of [lx-.48,lx+.48]){
  box(.1,.09,.05,x,2.86,.07,C.dark);
  rod([x,2.85,.08],[x,3.14,.14],.022,C.steel);
  rod([x,3.14,.14],[x,3.19,.4],.022,C.steel);
  rod([x,2.88,.1],[x,3.16,.3],.012,C.dark);
 }
 box(1.3,.09,.15,lx,3.19,.45,C.dark);
 box(1.34,.022,.18,lx,3.245,.45,C.steel);
 for(const x of [lx-.38,lx]){
  box(.24,.08,.13,x,3.12,.45,C.steel,0,0,-.35);
  box(.19,.012,.09,x,3.077,.465,C.lens,0,0,-.35,'plain');
 }
 // Refletor quebrado: pendurado pelo fio, sem lente.
 box(.24,.09,.13,lx+.5,2.99,.47,C.brown,.55,.2,-.5);
 box(.17,.014,.08,lx+.52,2.945,.49,C.lens,.55,.2,-.5,'plain');
 strand([[lx+.4,3.15,.45],[lx+.46,3.08,.49],[lx+.5,3.02,.47]],.008,C.cable,'plain');
 strand([[lx-.5,3.15,.4],[lx-.62,2.98,.36],[lx-.66,2.72,.2],[lx-.63,2.5,.12],[lx-.68,2.36,.11]],.008,C.cable,'plain');
 if(fine){
  for(const x of [lx-.56,lx+.56])for(const z of [.41,.49])rod([x,3.25,z],[x,3.28,z],.018,C.brown);
  strand([[SIGN_POST_X-.13,2.75,-.1],[1.5,2.3,-.13],[1.54,1.72,-.12],[1.47,1.4,-.14]],.009,C.cable,'plain');
 }
 // Musgo junto às bases e sobre as vigas baixas.
 for(const [x,yy,z,s] of [[-1.82,.33,.18,.1],[-1.6,.32,.22,.07],[1.6,.32,.2,.08],[1.86,.31,-.14,.11],[-1.9,.04,.24,.17],[1.92,.04,.22,.15],
   [-1.53,.04,-.25,.14],[1.55,.04,.3,.12],[-1.2,.73,.1,.08],[-1.02,.725,.09,.05],[.82,.56,.1,.06],[1.33,.73,.08,.09],[-1.72,.43,.13,.06]]){
  add(new T.IcosahedronGeometry(1,fine?1:0).scale(s,s*.34,s*.75).translate(x,yy,z),r()<.5?C.moss:0x45602a,'plain');
 }
 // Vegetação baixa nas bases.
 for(const side of [-1,1])for(let i=0;i<(fine?26:8);i++){
  const ang=r()*2*PI,d=.33+r()*.2,x=side*SIGN_POST_X+Math.cos(ang)*d,z=Math.sin(ang)*d,len=.1+r()*.22;
  add(new T.ConeGeometry(.018+r()*.014,len,3).rotateZ((r()-.5)*.8).rotateX((r()-.5)*.8).translate(x,len*.45,z),i%3?C.grass:C.leaf,'plain');
 }
 // Trepadeiras: uma sobe alto no pilar direito, outra fica baixa no esquerdo.
 function vine(X,height,phase,turn){
  const points=[];
  for(let i=0;i<=(fine?26:8);i++){
   const t=i/(fine?26:8),ang=phase+t*turn;
   // O pé se apoia no concreto; acima dele o caule abraça o perfil.
   const rx=t*height<.36?.3:.125,rz=t*height<.36?.3:.14;
   points.push([X+Math.cos(ang)*rx,.04+t*height,Math.sin(ang)*rz]);
  }
  strand(points,.011,C.vine,'plain');
  for(const [x,yy,z] of points)for(let k=0;k<(fine?3:1);k++)
   leafAt(x+(r()-.5)*.11,yy+(r()-.5)*.09,z+(r()-.5)*.09,(fine?.038:.07)+r()*.022,[C.leaf,C.moss,0x86a84a][Math.floor(r()*3)]);
 }
 vine(SIGN_POST_X,1.75,.6,9);
 vine(-SIGN_POST_X,.95,2.4,7);

 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 return g;
}

// Chapa frontal com pequenas ondulações e um canto amassado.
function facePlane(){
 const g=new T.PlaneGeometry(PANEL.w,PANEL.h,28,16),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);
  const dent=Math.exp(-((x-1.45)**2+(y-.75)**2)*9)*.045;
  p.setZ(i,(noise(x*3.1+9,y*3.7+9,21)-.5)*.014+dent);
 }
 g.translate(0,PANEL.y,.031);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

export function createEterSignModel(){
 const group=new T.Group();group.name='eter_sign';group.scale.setScalar(SIGN_SCALE);
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.2,map:grime()});
 const paint=new T.MeshStandardMaterial({map:paintFace(),roughness:.86,metalness:.08,alphaTest:.5});
 let near=null;
 const far=structure(false);
 const body=new T.Mesh(far,metal),face=new T.Mesh(facePlane(),paint);
 body.name='eter_sign_structure';face.name='eter_sign_face';
 body.castShadow=body.receiveShadow=true;face.receiveShadow=true;
 group.add(body,face);
 // As duas geometrias ficam em cache: a troca de detalhe não recria nada.
 function setDetail(fine){body.geometry=fine?(near??=structure(true)):far;}
 return {group,setDetail,isFine:()=>body.geometry===near};
}
