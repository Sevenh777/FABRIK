// Texturas pintadas da entrada do laboratório: face de concreto e placa de atenção.
// Geradas uma única vez, com desgaste determinístico. Sem canvas (Node), devolvem null.
import * as T from 'three';
import {paintEterMark} from './eter-mark-001.js?v=001';
import {PLATE_LINES,PLATE,TEXT_LINES,LOGO,FACE,FACE_TEX,FACE_PPM,JUNCTION_BOX,TERMINAL} from './eter-lab-layout-001.js?v=001';

const PI=Math.PI;
const stream=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const FONT=px=>`bold ${px}px "Roboto Condensed","Arial Narrow","Liberation Sans Narrow",Roboto,Arial,sans-serif`;
const px=x=>(x-FACE.x0)*FACE_PPM,py=y=>(FACE.H-y)*FACE_PPM;

function makeCanvas(w,h){
 if(typeof document==='undefined'||typeof document.createElement!=='function')return null;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas;
}
function finish(canvas,anisotropy=4){
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=anisotropy;
 map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
 return map;
}
function blobber(g,r){
 return (x,y,rx,ry,color)=>{
  g.fillStyle=color;g.beginPath();
  for(let i=0;i<20;i++){
   const a=i*PI/10,k=.55+r()*.7;
   const X=x+Math.cos(a)*rx*k,Y=y+Math.sin(a)*ry*k;
   i?g.lineTo(X,Y):g.moveTo(X,Y);
  }
  g.closePath();g.fill();
 };
}

// Rachadura: caminhada aleatória com ramificações e realce na borda.
function crack(g,r,x,y,angle,length,width,depth=0){
 const pts=[[x,y]];let a=angle;
 for(let d=0;d<length;d+=7+r()*9){
  a+=(r()-.5)*.9;x+=Math.cos(a)*(7+r()*9);y+=Math.sin(a)*(7+r()*9);pts.push([x,y]);
 }
 for(const [color,w,dx] of [['rgba(222,218,200,.35)',width+1.6,1.6],['#34332c',width,0]]){
  g.strokeStyle=color;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';
  g.beginPath();pts.forEach(([X,Y],i)=>i?g.lineTo(X+dx,Y+dx):g.moveTo(X+dx,Y+dx));g.stroke();
 }
 if(depth<2)for(let i=2;i<pts.length-1;i+=3){
  if(r()<.55)crack(g,r,pts[i][0],pts[i][1],angle+(r()<.5?-1:1)*(.5+r()*.8),length*.4,Math.max(1,width*.6),depth+1);
 }
}

export function paintFacade(){
 const canvas=makeCanvas(FACE_TEX.w,FACE_TEX.h);
 if(!canvas)return null;
 const g=canvas.getContext('2d'),r=stream(2301),W=FACE_TEX.w,H=FACE_TEX.h,between=(a,b)=>a+(b-a)*r();
 const blob=blobber(g,r);
 // Concreto: base quente com manchas largas claras e escuras.
 g.fillStyle='#a8a496';g.fillRect(0,0,W,H);
 for(let i=0;i<340;i++)blob(r()*W,r()*H,between(18,110),between(14,80),
  ['rgba(204,200,184,.13)','rgba(86,88,74,.12)','rgba(120,126,96,.09)','rgba(150,138,112,.08)'][i%4]);
 // Juntas das formas e furos dos tirantes, típicos do concreto armado moldado in loco.
 g.strokeStyle='rgba(60,60,50,.30)';g.lineWidth=2;
 for(const y of [1.4,2.8,4.2]){
  g.beginPath();g.moveTo(0,py(y)+(r()-.5)*3);g.lineTo(W,py(y)+(r()-.5)*3);g.stroke();
 }
 for(const x of [-2.5,.2]){g.beginPath();g.moveTo(px(x),0);g.lineTo(px(x)+(r()-.5)*4,H);g.stroke();}
 g.fillStyle='rgba(52,52,44,.55)';
 for(let y=.7;y<5.4;y+=1.4)for(let x=-3.6;x<2.8;x+=1.3){
  g.beginPath();g.arc(px(x),py(y),3.2,0,2*PI);g.fill();
  g.fillStyle='rgba(205,200,184,.28)';g.beginPath();g.arc(px(x)-1,py(y)-1.2,1.6,0,2*PI);g.fill();
  g.fillStyle='rgba(52,52,44,.55)';
 }
 // Sombra suave sob a cornija.
 let f=g.createLinearGradient(0,0,0,H*.2);
 f.addColorStop(0,'rgba(32,32,24,.0)');f.addColorStop(1,'rgba(32,32,24,0)');
 // A cornija é inclinada: o escurecimento segue o topo da face.
 for(let x=0;x<W;x+=8){
  const top=py(4.3+.2176*((x/FACE_PPM+FACE.x0)-(-4.4))-.38);
  f=g.createLinearGradient(0,top,0,top+120);
  f.addColorStop(0,'rgba(36,40,28,.34)');f.addColorStop(1,'rgba(36,40,28,0)');
  g.fillStyle=f;g.fillRect(x,top,8,120);
 }
 // Escorrimentos de água, da cornija para baixo.
 for(let i=0;i<70;i++){
  const x=r()*W,top=py(4.3+.2176*((x/FACE_PPM+FACE.x0)+4.4)-.38),len=between(90,460);
  f=g.createLinearGradient(0,top,0,top+len);
  f.addColorStop(0,i%3?'rgba(44,56,36,.30)':'rgba(70,64,50,.26)');f.addColorStop(1,'rgba(44,56,36,0)');
  g.fillStyle=f;g.fillRect(x,top,between(3,15),len);
 }
 // Ferrugem escorrendo da caixa de passagem, dos grampos dos tubos e do terminal.
 const rust=(x,y,len,w,a)=>{
  f=g.createLinearGradient(0,y,0,y+len);
  f.addColorStop(0,`rgba(124,62,30,${a})`);f.addColorStop(1,'rgba(124,62,30,0)');
  g.fillStyle=f;g.fillRect(x-w/2,y,w,len);
 };
 rust(px(JUNCTION_BOX.x),py(JUNCTION_BOX.y)+16,170,16,.55);rust(px(JUNCTION_BOX.x)-14,py(JUNCTION_BOX.y)+12,120,8,.45);
 for(const x of [-3.62,-3.38])for(const y of [3.7,3.1,2.6])rust(px(x),py(y),between(60,140),7,.5);
 rust(px(TERMINAL.x),py(2.1),190,26,.35);
 // Musgo na base, nos cantos e junto ao contraforte.
 for(let i=0;i<90;i++){
  const x=r()*W,y=H-Math.abs(between(-14,150))*r();
  blob(x,y,between(10,48),between(6,22),i%2?'rgba(78,112,44,.50)':'rgba(96,126,52,.42)');
 }
 for(const [x,y,s] of [[.04,.52,70],[.02,.34,48],[.94,.7,56],[.97,.52,40],[.5,.97,60]])
  blob(x*W,y*H,s*1.3,s*.8,'rgba(86,120,46,.55)');
 // Rachaduras: faixa sobre a porta, vertical junto ao contraforte, canto esquerdo e a fenda sobre a porta.
 crack(g,r,px(.9),py(3.32),-.08,300,3.6);
 crack(g,r,px(2.25),py(2.3),PI/2+.1,250,3);
 crack(g,r,px(-3.15),py(.1),-PI/2+.4,160,2.6);
 crack(g,r,px(-3.95),py(3.4),PI/2-.4,220,2.6);
 crack(g,r,px(-.35),py(3.25),-PI/2+.2,150,3.4);
 // Lasca de concreto perdida acima da porta, expondo o interior escuro e a armadura.
 g.fillStyle='#3a3830';g.beginPath();
 [[-.55,3.28],[-.2,3.36],[.12,3.3],[.28,3.18],[.02,3.12],[-.3,3.15]].forEach(([x,y],i)=>i?g.lineTo(px(x),py(y)):g.moveTo(px(x),py(y)));
 g.closePath();g.fill();
 g.strokeStyle='#8a4a28';g.lineWidth=3;g.beginPath();g.moveTo(px(-.5),py(3.2));g.lineTo(px(.2),py(3.24));g.stroke();
 // Logo e inscrição, em tinta escura envelhecida.
 const ink='rgba(64,63,56,.96)';
 paintEterMark(g,px(LOGO.x),py(LOGO.y),LOGO.r*FACE_PPM,ink,'rgba(168,164,150,1)');
 g.fillStyle=ink;g.textBaseline='alphabetic';
 for(const l of TEXT_LINES){
  g.font=FONT(Math.round(l.cap/.72*FACE_PPM));
  g.fillText(l.text,px(l.x),py(l.y),l.w*FACE_PPM);
 }
 // Desgaste: falhas pequenas sobre as letras, sem comprometer a leitura.
 for(let i=0;i<650;i++){
  g.fillStyle=i%4?'rgba(168,164,150,.85)':'rgba(120,70,40,.55)';
  g.fillRect(between(px(-1.9),px(1.6)),between(py(4.6),py(3.3)),between(1,3.4),between(1,2.4));
 }
 // Cor final do topo da face, escurecida pela sombra da cornija e pelo musgo.
 return finish(canvas,4);
}

// Quebra o texto em linhas que caibam em maxWidth.
function wrap(g,text,maxWidth){
 const lines=[];let line='';
 for(const word of text.split(' ')){
  const test=line?line+' '+word:word;
  if(line&&g.measureText(test).width>maxWidth){lines.push(line);line=word;}else line=test;
 }
 if(line)lines.push(line);
 return lines;
}

// Placa de atenção: envelhecida, mas legível de perto.
export function paintPlate(){
 const {w:W,h:H}=PLATE.tex,canvas=makeCanvas(W,H);
 if(!canvas)return null;
 const g=canvas.getContext('2d'),r=stream(707),between=(a,b)=>a+(b-a)*r();
 const blob=blobber(g,r);
 g.fillStyle='#cdbf96';g.fillRect(0,0,W,H);
 for(let i=0;i<120;i++)blob(r()*W,r()*H,between(20,90),between(16,70),i%2?'rgba(120,98,52,.13)':'rgba(236,226,190,.12)');
 // Moldura escura e faixa de advertência.
 g.fillStyle='#2b2924';g.fillRect(0,0,W,H);
 g.fillStyle='#cdbf96';g.fillRect(18,18,W-36,H-36);
 for(let i=0;i<120;i++)blob(r()*W,r()*H,between(20,90),between(16,70),i%2?'rgba(120,98,52,.15)':'rgba(236,226,190,.14)');
 g.fillStyle='#c4902c';g.fillRect(18,18,W-36,128);
 g.save();g.beginPath();g.rect(18,18,W-36,128);g.clip();
 g.fillStyle='rgba(43,41,36,.28)';
 for(let s=-140;s<W+140;s+=72){g.beginPath();g.moveTo(s,146);g.lineTo(s+34,146);g.lineTo(s+104,18);g.lineTo(s+70,18);g.fill();}
 g.restore();
 g.fillStyle='#262420';g.textAlign='center';g.textBaseline='alphabetic';
 g.font=FONT(92);g.fillText(PLATE_LINES.title,W/2,112,W-90);
 g.fillStyle='#7a2c18';g.font=FONT(76);g.fillText(PLATE_LINES.protocol,W/2,236,W-80);
 g.fillStyle='#2b2924';g.fillRect(58,262,W-116,4);
 g.fillStyle='#262420';g.font=FONT(41);
 let y=322;
 for(const paragraph of PLATE_LINES.body){
  for(const line of wrap(g,paragraph,W-96)){g.fillText(line,W/2,y,W-80);y+=50;}
  y+=24;
 }
 g.fillStyle='#2b2924';g.fillRect(58,H-150,W-116,4);
 g.fillStyle='#262420';g.font=FONT(52);g.fillText(PLATE_LINES.footer,W/2+34,H-76,W-190);
 paintEterMark(g,92,H-92,34,'#262420','#cdbf96');
 g.textAlign='left';
 // Envelhecimento: ferrugem nas bordas, riscos e furos de parafuso.
 for(let i=0;i<46;i++){
  const edge=i%4,x=edge<2?between(0,W):(edge===2?between(0,34):W-between(0,34)),yy=edge<2?(edge?H-between(0,34):between(0,34)):between(0,H);
  blob(x,yy,between(14,48),between(10,36),i%2?'rgba(128,66,32,.62)':'rgba(92,48,26,.5)');
 }
 for(let i=0;i<46;i++){
  const x=between(30,W-30),len=between(60,240),f=g.createLinearGradient(0,0,0,len);
  f.addColorStop(0,'rgba(120,64,30,.22)');f.addColorStop(1,'rgba(120,64,30,0)');
  g.save();g.translate(0,between(0,H-len));g.fillStyle=f;g.fillRect(x,0,between(2,8),len);g.restore();
 }
 for(let i=0;i<260;i++){g.fillStyle='rgba(74,62,40,.28)';g.fillRect(between(24,W-24),between(24,H-24),between(1,5),between(1,2));}
 for(const [x,y] of [[40,40],[W-40,40],[40,H-40],[W-40,H-40]]){
  g.fillStyle='#4a3c2a';g.beginPath();g.arc(x,y,11,0,2*PI);g.fill();
  g.fillStyle='#9a8466';g.beginPath();g.arc(x-3,y-3,4.5,0,2*PI);g.fill();
 }
 return finish(canvas,8);
}
