// Quadro de procedimento da estação: pista da ordem da senha do cofre.
// Aponta para lugares do mapa (laboratório, ATLAS, INFIN), nunca para os números.
import * as T from 'three';

export const SIGN_TITLE=Object.freeze(['PROCEDIMENTO','DE EMERGÊNCIA']);
// eaten: posição da letra comida pela ferrugem (PR▒TOCOLO, C▒NTENÇÃO, EN▒RGIA).
export const SIGN_STEPS=Object.freeze([
 {order:'1º',word:'PROTOCOLO',eaten:2},
 {order:'2º',word:'CONTENÇÃO',eaten:1},
 {order:'3º',word:'ENERGIA',eaten:2}
].map(Object.freeze));
export const SIGN_SIZE=Object.freeze({w:1.8,h:1.2});

const W=900,H=600;
function seeded(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}

function rustPatch(g,r,x,y,radius,alpha){
 for(let i=0;i<14;i++){
  g.fillStyle=['rgba(121,58,27,','rgba(158,84,38,','rgba(74,39,22,'][i%3]+alpha*(.5+r()*.5)+')';
  g.beginPath();g.arc(x+(r()-.5)*radius*1.5,y+(r()-.5)*radius*1.5,radius*(.2+r()*.55),0,Math.PI*2);g.fill();
 }
}
function paintSign(){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const g=canvas.getContext('2d'),r=seeded(746001);
 g.fillStyle='#b9ab85';g.fillRect(0,0,W,H);
 for(let i=0;i<2200;i++){
  g.fillStyle=r()<.5?'rgba(80,62,40,.13)':'rgba(232,222,190,.16)';
  g.fillRect(r()*W,r()*H,2+r()*9,2+r()*5);
 }
 // bordas enferrujadas e escorridos dos parafusos
 for(let i=0;i<130;i++){
  const side=i%4,x=side<2?r()*W:(side===2?0:W),y=side<2?(side?H:0):r()*H;
  rustPatch(g,r,x,y,10+r()*34,.75);
 }
 for(const [x,y] of [[38,38],[W-38,38],[38,H-38],[W-38,H-38],[W*.5,30]]){
  const length=60+r()*170,grad=g.createLinearGradient(0,y,0,y+length);
  grad.addColorStop(0,'rgba(120,58,26,.75)');grad.addColorStop(1,'rgba(120,58,26,0)');
  g.fillStyle=grad;g.fillRect(x-9,y,18,length);
  rustPatch(g,r,x,y,24,.9);
 }
 // faixa de advertência desbotada
 g.fillStyle='#8a321f';g.fillRect(52,62,W-104,150);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#efe3bd';g.font='900 62px system-ui, sans-serif';
 SIGN_TITLE.forEach((line,i)=>g.fillText(line,W/2,104+i*68,W-150));
 g.textAlign='left';g.fillStyle='#1f1a14';g.font='900 82px system-ui, sans-serif';
 SIGN_STEPS.forEach((step,i)=>{
  const y=290+i*108,x=190;
  g.fillStyle='#8a321f';g.fillText(step.order,70,y);
  g.fillStyle='#1f1a14';g.fillText(step.word,x,y);
  const before=g.measureText(step.word.slice(0,step.eaten)).width,letter=g.measureText(step.word[step.eaten]).width;
  rustPatch(g,r,x+before+letter/2,y,letter*.62,.97);
 });
 for(let i=0;i<26;i++)rustPatch(g,r,r()*W,225+r()*(H-225),3+r()*11,.5);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 return map;
}

// Face pintada. A chapa, os suportes e os parafusos fazem parte da malha da torre.
export function createSignFace(){
 // Sem DOM (testes em Node) fica só a chapa lisa.
 const map=typeof document==='undefined'?null:paintSign();
 const material=new T.MeshStandardMaterial({color:map?0xffffff:0xb9ab85,map,roughness:.86,metalness:.18,
  emissive:0xffffff,emissiveMap:map,emissiveIntensity:map?.2:0});
 const mesh=new T.Mesh(new T.PlaneGeometry(SIGN_SIZE.w,SIGN_SIZE.h),material);
 mesh.name='launch_station.markings.procedure_sign';mesh.receiveShadow=true;
 mesh.matrixAutoUpdate=false;
 return {mesh,dispose(){mesh.geometry.dispose();map?.dispose();material.dispose();}};
}
