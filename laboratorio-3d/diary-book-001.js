// Diário em 3D: capa rígida e folhas que se curvam ao virar.
// Cria o renderizador ao abrir e o descarta ao fechar.
import * as T from 'three';
import {DIARY_PAGES,DIARY_TITLE} from './ether-safe-001.js?v=001';

const W=1,H=1.42,SEGMENTS=28,TEX_W=768,TEX_H=1090,GAP=.004;
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const HAND='"Dancing Script","Segoe Print","Bradley Hand",cursive';

function seeded(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
function canvasTexture(draw){
 const canvas=document.createElement('canvas');canvas.width=TEX_W;canvas.height=TEX_H;
 draw(canvas.getContext('2d'),TEX_W,TEX_H);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
function paper(g,w,h,seed){
 const r=seeded(seed);
 g.fillStyle='#d9c79c';g.fillRect(0,0,w,h);
 const edge=g.createRadialGradient(w/2,h/2,w*.3,w/2,h/2,h*.72);
 edge.addColorStop(0,'rgba(120,84,40,0)');edge.addColorStop(1,'rgba(120,84,40,.45)');
 g.fillStyle=edge;g.fillRect(0,0,w,h);
 for(let i=0;i<260;i++){
  g.fillStyle='rgba(96,66,32,'+(.03+r()*.09)+')';
  g.beginPath();g.arc(r()*w,r()*h,r()<.03?14+r()*42:1+r()*4,0,Math.PI*2);g.fill();
 }
 g.strokeStyle='rgba(88,96,104,.22)';g.lineWidth=2;
 for(let y=250;y<h-90;y+=88){g.beginPath();g.moveTo(54,y);g.lineTo(w-54,y);g.stroke();}
}
function scribble(g,x,y,width,r){
 g.save();g.strokeStyle='#1d1712';g.lineCap='round';
 for(let pass=0;pass<4;pass++){
  g.lineWidth=5+r()*5;g.beginPath();g.moveTo(x,y-18+r()*12);
  for(let px=x;px<x+width;px+=15)g.lineTo(px+8,y-32+r()*38);
  g.lineTo(x+width,y-16+r()*12);g.stroke();
 }
 g.restore();
}
function entryTexture(entry,i){
 return canvasTexture((g,w,h)=>{
  const r=seeded(311+i*97);
  paper(g,w,h,17+i);
  g.fillStyle='#4a2d1b';g.font='700 74px Georgia, serif';g.textBaseline='alphabetic';g.fillText(entry.day,70,150);
  g.fillRect(70,176,Math.min(w-140,g.measureText(entry.day).width),4);
  g.fillStyle='#241a12';g.font='600 62px '+HAND;
  let x=70,y=330;
  for(const word of entry.text.split(' ')){
   const censored=word.includes('▒'),tail=word.replace(/▒/g,'');
   const bars=censored?(word.length-tail.length)*42:0;
   const width=bars+g.measureText(censored?tail:word).width;
   if(x+width>w-64&&x>70){x=70;y+=88;}
   if(censored){scribble(g,x,y,bars,r);g.fillStyle='#241a12';g.fillText(tail,x+bars+4,y);}
   else g.fillText(word,x,y);
   x+=width+g.measureText(' ').width+4;
  }
  g.fillStyle='rgba(60,38,22,.55)';g.font='40px Georgia, serif';g.textAlign='center';g.fillText(String(i+1),w/2,h-48);
 });
}
function blankTexture(seed){
 return canvasTexture((g,w,h)=>{
  paper(g,w,h,seed);
  const r=seeded(seed*7+1);
  g.globalAlpha=.3;
  for(let i=0;i<3;i++)scribble(g,110+r()*220,330+i*176+r()*40,120+r()*240,r);
  g.globalAlpha=1;
 });
}
function coverTexture(){
 return canvasTexture((g,w,h)=>{
  const r=seeded(91);
  g.fillStyle='#4d3424';g.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){
   g.fillStyle=r()<.5?'rgba(20,10,4,.18)':'rgba(190,140,90,.1)';
   g.fillRect(r()*w,r()*h,2+r()*10,1+r()*3);
  }
  g.strokeStyle='#b58c4b';g.lineWidth=9;g.strokeRect(38,38,w-76,h-76);g.lineWidth=2;g.strokeRect(58,58,w-116,h-116);
  g.lineWidth=12;g.beginPath();g.arc(w/2,390,105,0,Math.PI*2);g.stroke();
  g.fillStyle='#b58c4b';g.fillRect(w/2-10,315,20,150);g.fillRect(w/2-55,390,110,18);
  g.fillStyle='#e2c184';g.textAlign='center';
  g.font='700 108px Georgia, serif';g.fillText('DIÁRIO',w/2,650);
  g.font='46px Georgia, serif';g.fillText('PROJETO ÉTER',w/2,740);
 });
}

// Folha presa na lombada (x = 0). t vai de 0 (direita) a 1 (esquerda).
function makeSheet(front,back){
 const geometry=new T.PlaneGeometry(W,H,SEGMENTS,1);
 const reverse=geometry.clone();reverse.setAttribute('position',geometry.getAttribute('position'));
 const uv=reverse.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
 const group=new T.Group();
 group.add(new T.Mesh(geometry,new T.MeshStandardMaterial({map:front,roughness:.95})),
  new T.Mesh(reverse,new T.MeshStandardMaterial({map:back,roughness:.95,side:T.BackSide})));
 for(const m of group.children)m.frustumCulled=false;
 function bend(t,zRight,zLeft){
  const position=geometry.getAttribute('position'),ds=W/SEGMENTS,z0=T.MathUtils.lerp(zRight,zLeft,t);
  let x=0,z=0;
  for(let i=0;i<=SEGMENTS;i++){
   if(i){
    // A base vai na frente e a ponta atrasa: a folha enrola durante a virada.
    const angle=Math.PI*t+1.5*Math.sin(Math.PI*t)*(.5-(i-.5)/SEGMENTS);
    x+=Math.cos(angle)*ds;z+=Math.sin(angle)*ds;
   }
   for(const row of [0,1]){const v=row*(SEGMENTS+1)+i;position.setXYZ(v,x,row?-H/2:H/2,z0+z);}
  }
  position.needsUpdate=true;geometry.computeVertexNormals();reverse.computeVertexNormals();
 }
 return {group,bend};
}

export function createDiaryBook(){
 const dialog=document.createElement('dialog');dialog.id='diaryDialog';
 dialog.setAttribute('aria-label',DIARY_TITLE);
 dialog.innerHTML=`
  <header><strong>${DIARY_TITLE}</strong><button type="button" data-close aria-label="Fechar diário">×</button></header>
  <div class="diaryStage"></div>
  <p class="diaryText" aria-live="polite"></p>
  <nav><button type="button" data-prev>‹ Anterior</button><span data-count></span><button type="button" data-next>Próxima ›</button></nav>`;
 document.body.append(dialog);
 const $=s=>dialog.querySelector(s),stage=$('.diaryStage');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let view=0,renderer=null,scene=null,camera=null,cover=null,sheets=[],progress=[],frame=0,last=0,observer=null;

 function build(){
  renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=T.SRGBColorSpace;
  stage.replaceChildren(renderer.domElement);
  scene=new T.Scene();camera=new T.PerspectiveCamera(35,1,.1,50);
  scene.add(new T.HemisphereLight(0xfff4dc,0x3a2c20,2.2));
  const lamp=new T.DirectionalLight(0xffe2ae,1.5);lamp.position.set(-1.5,1.5,3);scene.add(lamp);
  const book=new T.Group();book.rotation.x=-.1;scene.add(book);
  const leather=new T.MeshStandardMaterial({color:0x4d3424,roughness:.9});
  const edge=new T.MeshStandardMaterial({color:0xbba77c,roughness:1});
  const back=new T.Mesh(new T.BoxGeometry(W+.05,H+.08,.03),leather);back.position.set((W+.05)/2,0,-.052);book.add(back);
  const block=new T.Mesh(new T.BoxGeometry(W,H,.034),edge);block.position.set(W/2,0,-.02);book.add(block);
  const spine=new T.Mesh(new T.CylinderGeometry(.035,.035,H+.08,10),leather);spine.position.z=-.045;book.add(spine);
  const inside=blankTexture(5);
  // Faces da caixa: +x, -x, +y, -y, frente (capa) e verso (guarda).
  const board=new T.Mesh(new T.BoxGeometry(W+.05,H+.08,.03),[leather,leather,leather,leather,
   new T.MeshStandardMaterial({map:coverTexture(),roughness:.8}),new T.MeshStandardMaterial({map:inside,roughness:1})]);
  board.position.x=(W+.05)/2;cover=new T.Group();cover.add(board);book.add(cover);
  sheets=DIARY_PAGES.map((entry,i)=>{const s=makeSheet(entryTexture(entry,i),blankTexture(40+i));book.add(s.group);return s;});
  observer=new ResizeObserver(()=>draw());observer.observe(stage);
 }
 // progress[0] é a capa; progress[i+1] é a folha i.
 const targets=()=>[view>0?1:0,...DIARY_PAGES.map((_,i)=>i<view-1?1:0)];
 function draw(){
  if(!renderer)return;
  const width=stage.clientWidth,height=stage.clientHeight;if(!width||!height)return;
  renderer.setSize(width,height,false);
  const n=sheets.length;
  const c=ease(progress[0]);
  cover.rotation.y=-Math.PI*c;cover.position.z=T.MathUtils.lerp(n*GAP+.024,-.052,c);
  sheets.forEach((s,i)=>s.bend(ease(progress[i+1]),(n-i)*GAP,(i+1)*GAP));
  // Retrato enquadra a página da direita e abre o quadro durante a virada.
  const aspect=width/height,tan=Math.tan(T.MathUtils.degToRad(camera.fov)/2),wide=aspect>1.15;
  const moving=Math.max(...progress.map(p=>Math.sin(Math.PI*p)));
  let centre=.52,halfW=.6;
  if(wide){centre=.52*(1-c);halfW=.6+.55*c;}
  else{centre-=.4*moving;halfW+=.36*moving;}
  camera.aspect=aspect;camera.updateProjectionMatrix();
  camera.position.set(centre,0,Math.max(halfW/(tan*aspect),.82/tan));camera.lookAt(centre,0,0);
  renderer.render(scene,camera);
 }
 function tick(now){
  frame=0;
  const dt=Math.min((now-last)/1000,.05);last=now;
  const goal=targets(),seconds=reduced.matches?.01:.85;
  let pending=false;
  progress=progress.map((p,i)=>{
   const next=goal[i]>p?Math.min(goal[i],p+dt/seconds):Math.max(goal[i],p-dt/seconds);
   if(next!==goal[i])pending=true;
   return next;
  });
  draw();
  if(pending)frame=requestAnimationFrame(tick);
 }
 function show(next){
  view=Math.max(0,Math.min(DIARY_PAGES.length,next));
  const entry=DIARY_PAGES[view-1];
  $('.diaryText').textContent=entry?entry.day+'. '+entry.text.replace(/▒+/g,'[trecho rasurado]'):'Capa do diário.';
  $('[data-count]').textContent=view?view+' / '+DIARY_PAGES.length:'Capa';
  $('[data-prev]').disabled=view===0;$('[data-next]').disabled=view===DIARY_PAGES.length;
  $('[data-next]').textContent=view?'Próxima ›':'Abrir ›';
  if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}
 }
 function open(){
  if(dialog.open)return;
  dialog.showModal();
  build();view=0;progress=targets();show(0);
 }
 function dispose(){
  if(!renderer)return;
  cancelAnimationFrame(frame);frame=0;observer.disconnect();
  scene.traverse(o=>{
   o.geometry?.dispose();
   for(const m of o.material?[o.material].flat():[]){m.map?.dispose();m.dispose();}
  });
  renderer.dispose();renderer.forceContextLoss();renderer=null;stage.replaceChildren();sheets=[];
 }
 dialog.addEventListener('close',dispose);
 $('[data-close]').onclick=()=>dialog.close();
 $('[data-prev]').onclick=()=>show(view-1);
 $('[data-next]').onclick=()=>show(view+1);
 dialog.addEventListener('keydown',e=>{
  if(e.code==='ArrowRight'){e.preventDefault();show(view+1);}
  if(e.code==='ArrowLeft'){e.preventDefault();show(view-1);}
 });
 // Arrastar a página ou tocar no lado dela também vira.
 let press=null;
 stage.addEventListener('pointerdown',e=>{press={x:e.clientX,id:e.pointerId};});
 stage.addEventListener('pointerup',e=>{
  if(press?.id!==e.pointerId)return;
  const dx=e.clientX-press.x,r=stage.getBoundingClientRect();press=null;
  if(Math.abs(dx)>40)show(view+(dx<0?1:-1));
  else show(view+(e.clientX-r.left>r.width*.3?1:-1));
 });
 return {open,close:()=>dialog.close(),element:dialog,get isOpen(){return dialog.open;}};
}
