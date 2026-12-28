// Cofre no Modo operacional: aproximação da câmera, disco de combinação,
// abertura da porta e coleta do diário. As regras ficam no núcleo.
import * as T from 'three';
import {DIAL_STEP,SAFE_DIGITS,dialNumber} from './ether-safe-001.js?v=002';
import {DOOR_OPEN_ANGLE} from './ether-office-ruins-001.js?v=003';

const REACH=3.2,FOV=45,TAN=Math.tan(T.MathUtils.degToRad(FOV)/2);
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;

// Estalos e rangido sintetizados: sem arquivos de áudio.
function makeSounds(){
 let ctx=null;
 function tone(freq,length,gain,type='square',to=freq,delay=0){
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state==='suspended')ctx.resume();
   const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
   o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+length);
   g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+length);
   o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+length);
  }catch{} // Sem áudio, o puzzle continua.
 }
 return {
  click:()=>{tone(1500,.025,.035);navigator.vibrate?.(8);},
  set:()=>{tone(420,.09,.09,'triangle',180);navigator.vibrate?.(25);},
  wrong:()=>{tone(150,.3,.11,'sawtooth',70);navigator.vibrate?.([40,50,40]);},
  unlock:()=>{for(let i=0;i<3;i++)tone(300-i*60,.11,.12,'triangle',110,i*.14);navigator.vibrate?.(90);},
  creak:()=>tone(95,1.3,.05,'sawtooth',48)
 };
}

export function createSafeView({camera,getCore,getSafe,save,notice,read,changed}){
 const sounds=makeSounds(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const ui=document.createElement('section');
 ui.id='safeUI';ui.hidden=true;ui.setAttribute('aria-label','Cofre antigo');
 ui.innerHTML=`
  <header><strong>Cofre antigo</strong><button type="button" data-back>Voltar</button></header>
  <div class="safePanel" data-panel="dial">
   <div class="safeSlots" aria-label="Números marcados">${'<span></span>'.repeat(SAFE_DIGITS)}</div>
   <p data-message role="status">Gire o disco com o dedo. Pare no número e toque em Marcar.</p>
   <div class="safeControls">
    <button type="button" data-turn="-1" aria-label="Voltar um número">−</button>
    <button type="button" data-mark>Marcar <b data-number>0</b></button>
    <button type="button" data-turn="1" aria-label="Avançar um número">+</button>
   </div>
   <button type="button" data-clear>Apagar</button>
  </div>
  <div class="safePanel" data-panel="open" hidden>
   <p data-open-message role="status"></p>
   <button type="button" data-collect>Pegar diário</button>
   <button type="button" data-read>Ler diário</button>
  </div>`;
 document.body.append(ui);
 const $=s=>ui.querySelector(s);
 const slots=[...ui.querySelectorAll('.safeSlots span')];
 const probe=new T.PerspectiveCamera(),ray=new T.Raycaster(),uv=new T.Vector2();
 let active=false,phase='',parts=null,saved=null,tween=null,code=[],drag=null,pose=null,core=null;

 // Pontos definidos no espaço do próprio cofre.
 const world=(x,y,z)=>parts.group.localToWorld(new T.Vector3(x,y,z));
 function lookPose(target,direction,distance,lift=0){
  const t=world(...target),dir=new T.Vector3(...direction).normalize().transformDirection(parts.group.matrixWorld);
  const position=t.clone().addScaledVector(dir,distance);
  // lift desloca o alvo para cima na tela, deixando espaço para o painel.
  t.y-=lift*distance*TAN;
  probe.position.copy(position);probe.lookAt(t);
  return {position,quaternion:probe.quaternion.clone(),fov:FOV};
 }
 const fit=(halfW,halfH)=>Math.max(halfH/TAN,halfW/(TAN*camera.aspect));
 const poses={
  dial:()=>lookPose([.23,.57,.63],[0,.04,1],Math.max(1.5,fit(.29,.3)),.2),
  door:()=>lookPose([-.22,.52,.5],[.1,.22,1],fit(.82,.85),.08),
  inside:()=>lookPose([-.14,.5,.3],[.14,.3,1],Math.max(1.8,fit(.7,.65)),.1)
 };
 function apply(a,b,k){
  camera.position.lerpVectors(a.position,b.position,k);
  camera.quaternion.slerpQuaternions(a.quaternion,b.quaternion,k);
  camera.fov=T.MathUtils.lerp(a.fov,b.fov,k);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 const snapshot=()=>({position:camera.position.clone(),quaternion:camera.quaternion.clone(),fov:camera.fov});
 function run(seconds,step,done){tween={t:0,seconds:reduced.matches?Math.min(.12,seconds):seconds,step,done};}
 function fly(name,seconds,done){
  const from=snapshot();pose=name;
  run(seconds,k=>apply(from,poses[name](),k),done);
 }

 function refresh(){
  slots.forEach((s,i)=>{s.textContent=code[i]??'•';s.classList.toggle('set',i<code.length);});
  $('[data-number]').textContent=dialNumber(parts.dial.rotation.z);
  for(const b of ui.querySelectorAll('[data-panel="dial"] button'))b.disabled=phase!=='dial';
 }
 function panel(name){
  for(const p of ui.querySelectorAll('[data-panel]'))p.hidden=p.dataset.panel!==name;
 }
 function showOpen(justTaken=false){
  const {diary}=core.etherSafeStatus();
  phase='open';panel('open');
  $('[data-open-message]').textContent=!diary?'Há um diário sobre a prateleira.':
   justTaken?'Diário do programador guardado no Inventário.':'O cofre está vazio.';
  $('[data-collect]').hidden=diary;$('[data-read]').hidden=!diary;
  $('[data-read]').textContent=justTaken?'Ler agora':'Ler diário';
 }
 function start(){
  parts=getSafe()?.parts();core=getCore();if(!parts||active)return;
  active=true;saved=snapshot();code=[];drag=null;
  getSafe().hold(true);parts.group.updateWorldMatrix(true,true);
  document.body.classList.add('safeMode');ui.hidden=false;
  $('[data-message]').textContent='Gire o disco com o dedo. Pare no número e toque em Marcar.';
  if(core.etherSafeStatus().opened){showOpen();phase='enter';fly('inside',.9,()=>phase='open');}
  else{phase='enter';panel('dial');refresh();fly('dial',.9,()=>{phase='dial';refresh();});}
  changed();
  $('[data-back]').focus({preventScroll:true});
 }
 function back(){
  if(!active||phase==='exit')return;
  // Sair durante a abertura não deixa a porta pela metade: hold(false) aplica o estado salvo.
  phase='exit';drag=null;const from=snapshot();
  run(.5,k=>apply(from,saved,k),()=>{
   active=false;phase='';ui.hidden=true;document.body.classList.remove('safeMode');
   getSafe()?.hold(false);changed();
  });
 }
 function turnTo(angle){
  const before=dialNumber(parts.dial.rotation.z);
  parts.dial.rotation.z=angle;
  if(dialNumber(angle)!==before)sounds.click();
  refresh();changed();
 }
 function openDoor(){
  if(!core.openEtherSafe(code))return false;
  save();sounds.unlock();phase='unlock';refresh();
  $('[data-message]').textContent='Os pinos recuaram.';
  run(.7,k=>{parts.handle.rotation.z=-Math.PI/2*k;changed();},()=>{
   panel('');fly('door',1,()=>{
    sounds.creak();
    run(1.7,k=>{parts.door.rotation.y=DOOR_OPEN_ANGLE*k;changed();},()=>fly('inside',1,()=>showOpen()));
   });
  });
  return true;
 }
 function mark(){
  if(phase!=='dial')return;
  code.push(dialNumber(parts.dial.rotation.z));sounds.set();refresh();
  if(code.length<SAFE_DIGITS){$('[data-message]').textContent='Número preso. Gire até o próximo.';return;}
  if(openDoor())return;
  // Combinação errada: o disco treme e o mecanismo volta ao zero.
  phase='reset';sounds.wrong();$('[data-message]').textContent='Nada. O mecanismo voltou ao zero.';refresh();
  const from=parts.dial.rotation.z,zero=Math.round(from/(Math.PI*2))*Math.PI*2;
  run(.8,k=>{parts.dial.rotation.z=T.MathUtils.lerp(from,zero,k)+Math.sin(k*40)*.09*(1-k);changed();},()=>{
   parts.dial.rotation.z=0;code=[];phase='dial';refresh();
  });
 }
 function collect(){
  if(phase!=='open'||!core.collectEtherDiary())return;
  sounds.set();save();phase='take';
  const diary=parts.diary,start=diary.position.clone();
  run(.7,k=>{diary.position.set(start.x,start.y+.18*k,start.z+.7*k);changed();},()=>{
   diary.visible=false;diary.position.copy(start);showOpen(true);
  });
 }

 $('[data-back]').onclick=back;
 $('[data-mark]').onclick=mark;
 $('[data-clear]').onclick=()=>{if(phase!=='dial')return;code=[];$('[data-message]').textContent='Comece de novo pelo primeiro número.';refresh();};
 $('[data-collect]').onclick=collect;
 $('[data-read]').onclick=()=>read();
 for(const b of ui.querySelectorAll('[data-turn]'))b.onclick=()=>{
  if(phase==='dial')turnTo((Math.round(parts.dial.rotation.z/DIAL_STEP)+Number(b.dataset.turn))*DIAL_STEP);
 };

 // Arrastar em volta do disco gira; o ângulo segue o dedo.
 function dialAngle(e){
  const c=world(.23,.57,.63).project(camera);
  const x=e.clientX-(c.x+1)/2*innerWidth,y=e.clientY-(1-c.y)/2*innerHeight;
  return Math.hypot(x,y)<14?null:Math.atan2(-y,x);
 }
 ui.addEventListener('pointerdown',e=>{
  if(e.target!==ui)return;
  if(phase==='open'){
   ray.setFromCamera(uv.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
   if(parts.diary.visible&&ray.intersectObject(parts.diary,true).length)collect();
   return;
  }
  if(phase!=='dial'||drag)return;
  drag={id:e.pointerId,angle:dialAngle(e)};
  try{ui.setPointerCapture(e.pointerId);}catch{}
  e.preventDefault();
 });
 ui.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId||phase!=='dial')return;
  const angle=dialAngle(e);
  if(angle!==null&&drag.angle!==null)
   turnTo(parts.dial.rotation.z+Math.atan2(Math.sin(angle-drag.angle),Math.cos(angle-drag.angle)));
  drag.angle=angle;
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])ui.addEventListener(type,e=>{
  if(drag?.id!==e.pointerId)return;
  drag=null;
  if(phase==='dial')turnTo(Math.round(parts.dial.rotation.z/DIAL_STEP)*DIAL_STEP);
 });
 window.addEventListener('keydown',e=>{
  if(!active||ui.inert||e.defaultPrevented)return;
  if(document.querySelector('dialog[open]'))return;
  if(e.code==='Escape'){e.preventDefault();back();}
  else if(phase==='dial'&&(e.code==='ArrowRight'||e.code==='ArrowLeft')){
   e.preventDefault();turnTo((Math.round(parts.dial.rotation.z/DIAL_STEP)+(e.code==='ArrowRight'?1:-1))*DIAL_STEP);
  }
 });
 window.addEventListener('resize',()=>{if(active&&pose&&!tween&&phase!=='exit')fly(pose,.01);});

 // O que a mira do Modo operacional enxerga.
 function aim(caster){
  const p=getSafe()?.parts(),c=getCore();if(!p||!c.etherSafeStatus)return null;
  p.group.updateWorldMatrix(true,true);
  const center=p.group.localToWorld(new T.Vector3(0,.52,.45));
  if(camera.position.distanceTo(center)>REACH||p.group.worldToLocal(camera.position.clone()).z<.55)return null;
  const toward=center.sub(camera.position).normalize();
  if(caster.ray.direction.dot(toward)<.93&&!caster.intersectObject(p.group,true).length)return null;
  const {opened,diary}=c.etherSafeStatus();
  return {name:'Cofre antigo',status:!opened?'Trancado':diary?'Vazio':'Aberto',
   label:!opened?'Abrir':diary?'Olhar':'Pegar',act:start};
 }
 function hit(caster){
  const p=getSafe()?.parts();if(!p)return false;
  p.group.updateWorldMatrix(true,true);
  return caster.intersectObject(p.group,true).length>0;
 }
 function update(dt){
  if(!tween)return;
  const t=tween;t.t+=dt;
  const k=Math.min(1,t.t/t.seconds);t.step(ease(k));
  if(k===1&&tween===t){tween=null;t.done?.();}
 }
 return {aim,hit,start,back,update,get active(){return active;}};
}
