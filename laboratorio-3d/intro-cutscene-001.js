// Cutscene de abertura (documento 11, seção 3): quatro planos sobre o mapa real da partida nova.
// Só move a câmera; não altera a partida. Não confundir com a cutscene final (documento 09).
export const INTRO_KEY='fabrik3d-abertura-vista';
export const introTexts=[
 'Um vale com minério, madeira e água.',
 'As empresas da região procuram fornecedores.',
 'As jazidas estão paradas. As Expedições, vazias.',
 'Comece pequeno. Construa a sua fábrica.',
];
const seconds=[8,8,7,7];
export const introLength=seconds.reduce((a,b)=>a+b,0);
export const FADE=.45; // segundos de escurecimento entre planos
const lerp=(a,b,t)=>a+(b-a)*t,point=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),ease=t=>t*t*(3-2*t);
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Lugares reais do mapa. end: onde a câmera deve parar, igual ao começo de C01.
export function introPlaces(core){
 const middle={x:(core.W-1)/2,z:(core.H-1)/2},near=list=>list.sort((a,b)=>far(a,middle)-far(b,middle))[0]??middle;
 const roads=core.publicRoads||{},companies=['timber','vertice','infin','nexus','atlas'].map(k=>roads[k]).filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z));
 const ships=[];core.grid.forEach((m,i)=>{if(m?.type==='shiplarge')ships.push(core.coords(i));});
 const ores=core.deposits.filter(d=>d.n&&['iron','coal','copper'].includes(d.k)).map(d=>core.coords(d.cells[0]));
 const ship=near(ships);
 return {middle,company:near(companies.map(p=>({x:p.x,z:p.z}))),ore:near(ores),ship};
}
// De cada plano: posição e alvo da câmera no começo e no fim, texto e hora do dia.
export function introShots(core,end){
 const {middle:m,company:c,ore,ship}=introPlaces(core),d={x:Math.sign(c.x-m.x)||1,z:Math.sign(c.z-m.z)||1};
 const at=(p,x,y,z)=>[p.x+x,y,p.z+z];
 return [
  {from:{p:at(m,-34,30,62),t:at(m,0,0,-10)},to:{p:at(m,-10,24,54),t:at(m,4,0,-12)},hours:[5.6,6.6]},
  {from:{p:at(c,-d.x*26,13,-d.z*8),t:at(c,-d.x*6,1,0)},to:{p:at(c,-d.x*15,8,-d.z*13),t:at(c,0,2,0)},hours:[6.6,7.4]},
  {from:{p:at(ore,7,9,10),t:at(ore,0,.4,0)},to:{p:at(ship,8,7,10),t:at(ship,0,.6,0)},hours:[7.4,8.2]},
  {from:{p:at(m,14,30,26),t:at(m,0,0,0)},to:{p:end.p,t:end.t},hours:[8.2,9]},
 ].map((s,n)=>({...s,seconds:seconds[n],text:introTexts[n]}));
}
// Estado num instante. still: sem movimento de câmera, para quem pede menos animação.
export function introAt(shots,time,still=false){
 let n=0,t=Math.max(0,time);while(n<shots.length&&t>=shots[n].seconds)t-=shots[n++].seconds;
 if(n>=shots.length)return null;
 const s=shots[n],k=still?1:ease(t/s.seconds),last=n===shots.length-1;
 const dark=Math.max(0,1-t/FADE,last?0:1-(s.seconds-t)/FADE);
 return {n,p:point(s.from.p,s.to.p,k),t:point(s.from.t,s.to.t,k),hour:lerp(...s.hours,t/s.seconds),text:s.text,dark:Math.min(1,dark)};
}

// Camada sobre a cena: texto, escurecimento e o botão Ignorar. onEnd é chamado uma vez.
export function createIntro({document,window,still=()=>false}){
 let play=null;
 const root=document.createElement('section');root.id='intro';root.hidden=true;root.setAttribute('aria-label','Abertura');
 root.innerHTML='<div class="introDark"></div><p aria-live="polite"></p><button id="introSkip" type="button">Ignorar</button>';
 document.body.append(root);
 const [dark,line,skip]=root.children;
 function finish(){if(!play)return;const {onEnd}=play;play=null;root.hidden=true;document.body.classList.remove('introPlaying');onEnd();}
 skip.onclick=finish;
 window.addEventListener('keydown',e=>{if(!play||['F5','F12'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&['Escape','Enter',' '].includes(e.key))finish();},true);
 return {
  get active(){return !!play;},
  start({shots,onEnd}){play={shots,onEnd,time:0,shown:-1};root.hidden=false;document.body.classList.add('introPlaying');skip.focus({preventScroll:true});},
  skip:finish,
  // Avança e devolve o quadro atual; null quando termina. Um quadro travado não salta um plano.
  frame(dt){
   if(!play)return null;
   const now=introAt(play.shots,play.time,still());play.time+=Math.min(dt,.25);
   if(!now){finish();return null;}
   if(play.shown!==now.n){play.shown=now.n;line.textContent=now.text;}
   dark.style.opacity=now.dark;line.style.opacity=1-now.dark;return now;
  },
 };
}
