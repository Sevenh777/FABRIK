import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createEnvironment,updateVegetationWind,makeWoodDeposit} from './environment-agro.js?v=002';
import {createAgriculture,plotRect,harvestTankCapacity} from './agriculture-001.js?v=009';
import {createAgricultureVisual} from './agriculture-visual-001.js?v=008';
import {chooseFarmDock} from './agriculture-drive-001.js?v=002';
import {createAgroCombine} from './combine-model-001.js?v=003';
import {unloadAvailability} from './combine-unload-001.js?v=003';
import {createCombineDrive,createFieldTractorDrive} from './combine-drive-001.js?v=006';
import {bindAgroFullscreen} from './fullscreen-001.js?v=001';
import {vehicleAxes,driverRightAngle,driverLookShift} from './vehicle-controls-001.js?v=002';
import {bindVehicleTouch} from './wheel-input-001.js?v=001';
import {FIELD_LOOKUP,SOIL_PHASES,WHEAT_PHASES,cropName,stockText} from './crop-stages-001.js?v=002';
import {canTractorOccupy} from './tractor-collision-001.js?v=001';
import {bindWalkStick,walkKeyAxes} from './walk-stick-001.js?v=001';
import {createAgroTractor} from './tractor-model-001.js?v=001';
import {createTractorDrive} from './tractor-drive-001.js?v=003';
import {createAgroWorld,companySites,AGRO_SAVE_KEY} from './agro-world.js?v=002';

import {createFarmHelpers,CROPS,MACHINES,HELPER_LABELS} from './farm-helpers-001.js?v=003';

const el=id=>document.getElementById(id),hint=el('hint'),panel=el('panel'),panelBody=el('panelBody');
const op=el('operate'),implement=el('implement'),unload=el('unload');
const walkingTouch=bindWalkStick(el('walkStick'),el('walkStickKnob'));
const drivingTouch=bindVehicleTouch({wheel:el('driveWheel'),pedal:el('drivePedal'),track:el('pedalTrack'),readout:el('pedalReadout')});
const uiText=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const button=(text,click)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;return b;};
const defaultHint='Quer cultivar sem dirigir? Abra Ajudantes. Toque no campo para ver mais opções.';
let scene,camera,renderer,orbit,env,visual,world,farm,map,starterId,preview,helpers,helperCombine=null,helperDock=null,helperDirty=false;
let combinePark=null;
let mode='map',walk=null,drive=null,tractor=null,tractorPose=null,tractorDrive=null,tractorCam=null,previousView=null,marking=false,corner=null,draft=null,inspectId=null;
let saveLocked=false,timeCarry=0,auto=0,last=0,lookDrag=null;
const keys=new Map(),frustum=new T.Frustum(),vp=new T.Matrix4();
const pointer=new T.Vector2(),groundPlane=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster(),hit=new T.Vector3();
const walkAim=new T.Vector3(),walkLook=new T.Vector3(),focus=new T.Vector3();
const tractorCamera=el('tractorCamera'),bucketButton=el('bucket'),eyes=new T.Vector3(),cameraTarget=new T.Vector3(),offset=new T.Vector3(),front=new T.Vector3(),worldUp=new T.Vector3(0,1,0);
const isFieldTractor=()=>!!drive&&drive.tool!=='harvest';
const isTractor=()=>mode==='tractor'||isFieldTractor();
const isCombine=()=>mode==='combine';
const hasVehicleView=()=>isTractor()||isCombine();
const woodGroups=[];
const settings={trees:1,grass:.62,reach:.84,water:true,contact:false,detail:1,particles:'off'};

function loadProgress(){
 try{
  const raw=localStorage.getItem(AGRO_SAVE_KEY);if(!raw)return null;
  const s=JSON.parse(raw);if(s?.version!==1||s.seed!==map.seed||!Number.isSafeInteger(s.clock)||s.clock<0||
    !Number.isInteger(s.starterId)||s.starterId<1||!s.farm)throw Error('Save inválido');
  return s;
 }catch{saveLocked=true;return null;}
}
function save(manual=false){
 if(saveLocked){if(manual)uiText(hint,'O save antigo está protegido porque não foi possível carregá-lo.');return;}
 try{const p=tractorDrive?.pose??tractorPose;localStorage.setItem(AGRO_SAVE_KEY,JSON.stringify({version:1,seed:map.seed,clock:world.getClock(),starterId,farm:farm.snapshot(),helpers:helpers?.snapshot(),itinerary:helpers?.itinerary(),combinePark,tractorPose:p?{x:p.x,z:p.z,yaw:p.yaw}:null}));if(manual)uiText(hint,'Partida agrícola salva neste navegador.');}
 catch{if(manual)uiText(hint,'O navegador não conseguiu gravar a partida.');}
}
function viewAt(x,z,span=13){
 orbit.enabled=true;orbit.target.set(x,0,z);
 camera.position.set(x+span*.48,span,z+span*.63);camera.lookAt(orbit.target);orbit.update();
}
function goHome(){
 const p=farm.get(starterId)??farm.list()[0];
 if(p){const span=Math.max(9,Math.max(p.width,p.depth)/Math.min(1,camera.aspect))*1.25;viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,span);}
 else viewAt(map.starter.x+3.5,map.starter.z+3.5);
}
function mapPoint(x,y){
 pointer.set(x/innerWidth*2-1,1-y/innerHeight*2);camera.updateMatrixWorld();
 ray.setFromCamera(pointer,camera);
 if(!ray.ray.intersectPlane(groundPlane,hit))return null;
 const ix=Math.round(hit.x),iz=Math.round(hit.z);return world.idx(ix,iz)<0?null:{x:ix,z:iz};
}
function setMark(on){
 marking=on;corner=null;draft=null;preview.visible=false;el('draft').hidden=true;
 el('mark').setAttribute('aria-pressed',String(on));
 uiText(hint,on?'Toque em dois cantos para demarcar o terreno.':defaultHint);
}
function mapTap(e){
 const p=mapPoint(e.clientX,e.clientY);if(!p)return;
 if(!marking){const found=farm.at(p.x,p.z);if(found)inspect(found.id);return;}
 if(!corner){corner=p;uiText(hint,'Agora toque no canto oposto.');return;}
 draft=plotRect(corner,p);corner=null;
 const c=farm.check(draft);
 preview.visible=true;preview.position.set(draft.x+(draft.width-1)/2,.065,draft.z+(draft.depth-1)/2);
 preview.scale.set(draft.width,1,draft.depth);preview.material.color.setHex(c.ok?0x99d57f:0xf07a54);
 el('draft').hidden=false;el('confirm').disabled=!c.ok;
 uiText(el('draftText'),draft.width+' × '+draft.depth+' · '+(c.ok?'Terreno livre':c.reason));
}
function refresh(p=null){
 visual.sync(farm.list(),world.getClock());if(p)env.refreshAgriculture(p);
}
function showPanel(title){
 if(walk){walkingTouch.reset();keys.clear();lookDrag=null;}
 delete panel.dataset.field;delete panel.dataset.phase;delete panel.dataset.helpers;delete panel.dataset.itinerary;delete panel.dataset.itineraryWasRunning;
 uiText(el('panelTitle'),title);panelBody.replaceChildren();if(!panel.open)panel.showModal();
}
function lines(...strings){
 for(const text of strings){const p=document.createElement('p');p.textContent=text;panelBody.append(p);}
}
function closePanel(){inspectId=null;panel.close();}
function soilDot(color){
 const dot=document.createElement('span');dot.className='field-dot';dot.setAttribute('aria-hidden','true');dot.style.setProperty('--field-color',color);return dot;
}
function fieldLegend(id){
 showPanel('Estados do campo');
 const list=document.createElement('ol');list.className='field-guide';
 for(const info of [SOIL_PHASES.raw,SOIL_PHASES.prepared,...WHEAT_PHASES]){
  const row=document.createElement('li'),title=document.createElement('strong'),detail=document.createElement('small');
  title.textContent=info.label;detail.textContent=info.detail;row.append(soilDot(info.color),title,detail);list.append(row);
 }
 panelBody.append(list,button('Voltar ao campo',()=>inspect(id)));
}
function inspect(id){
 const p=farm.get(id);if(!p)return;
 inspectId=id;
 const phase=farm.stage(p),c=farm.coverage(p),seconds=farm.secondsLeft(p),info=FIELD_LOOKUP[phase];
 showPanel('Campo '+p.id+' · '+p.width+' × '+p.depth);
 panel.dataset.field=String(id);panel.dataset.phase=phase;
 const badge=document.createElement('div'),label=document.createElement('strong'),time=document.createElement('span');
 badge.className='field-state';label.textContent=info.label;time.className='field-time';time.textContent=seconds?seconds+' s até colher':'';
 badge.append(soilDot(info.color),label,time);panelBody.append(badge);
 if(phase==='raw'&&c.tilled)lines('Arado: '+c.tilled+'/'+p.area+' células');
 if(phase==='planting')lines('Semeado: '+c.seeded+'/'+p.area+' células');
 lines(cropName(p)+' · Tanque: '+p.tank+'/'+harvestTankCapacity(p),'Na doca: '+(stockText(p.stockCrops)||'vazia'),'Ensacado: '+(stockText(farm.baggedCrops())||'nenhum'));
 const rows=document.createElement('div');rows.className='rows';panelBody.append(rows);
 if(phase==='raw'&&!p.tank)rows.append(button('Trator · Arar',()=>startDrive(id,'plow')));
 if(phase==='prepared'||phase==='planting')rows.append(button('Trator · Semear',()=>startDrive(id,'seed')));
 rows.append(button(phase==='ripe'||p.tank?'Colheitadeira':'Colheitadeira · Treinar direção',()=>startDrive(id,'harvest')));
 const crew=button('Ajudantes · Cultivar automaticamente',()=>configureHelpers(id));
 crew.className='helper-primary helper-entry';rows.before(crew);
 if(helpers.get(id)){const state=document.createElement('p');state.className='helper-state';crew.after(state);syncHelperStatus(id);}
 rows.append(button('Legenda dos estágios',()=>fieldLegend(id)));
 if(p.stock)rows.append(button('Ensacar grãos',()=>{farm.collect(id);refresh();save();inspect(id);}));
 if(!p.stock&&!p.tank&&id!==starterId)rows.append(button('Remover demarcação',()=>{
  showPanel('Remover este campo?');lines(p.cover.includes('2')?'O cultivo que está no campo será perdido.':'O terreno volta ao estado original.');
  panelBody.append(button('Remover',()=>{const removed=farm.remove(id);if(removed){helpers.remove(id);closePanel();refresh(removed);save();}}),button('Cancelar',()=>inspect(id)));
 }));
}
const helperSteps=[
 ['Arar','O trator prepara a terra.'],['Semear','O trator planta o trigo.'],['Esperar','O trigo cresce sozinho.'],
 ['Colher','A colheitadeira recolhe o trigo maduro.'],['Descarregar','A colheitadeira leva o trigo para a doca.']
];
const helperStepFor={plow:0,seed:1,parkTractor:2,grow:2,harvest:3,deliver:4,unloading:4,parkCombine:4,full:4};
function syncHelperStatus(id){
 const plan=helpers.get(id),p=farm.get(id);
 if(!p)return;
 const kind=plan?.enabled?helpers.status(id):'paused';
 const status=panelBody.querySelector('.helper-state');
 if(status&&plan){
  const text=HELPER_LABELS[kind];
  uiText(status,text+' · Safras concluídas: '+plan.cycles);
 }
 const progress=panelBody.querySelector('.helper-progress');
 if(!progress)return;
 const index=plan?.enabled?helperStepFor[kind]:undefined;
 for(const [i,row] of [...panelBody.querySelectorAll('.helper-steps li')].entries()){
  if(i===index)row.setAttribute('aria-current','step');else row.removeAttribute('aria-current');
 }
 const total=p.area;
 let current=plan?.enabled?'As máquinas seguem para o próximo passo.':'';
 if(kind==='plow'&&plan?.enabled)current=total-farm.coverage(p).raw+' de '+total+' células aradas.';
 if(kind==='seed'&&plan?.enabled)current=farm.coverage(p).seeded+' de '+total+' células semeadas.';
 if(kind==='grow')current='Faltam '+farm.secondsLeft(p)+' s de jogo. A colheita começa sozinha.';
 if(kind==='harvest')current=farm.coverage(p).seeded+' células ainda por colher.';
 if(kind==='deliver'||kind==='unloading')current='Tanque: '+p.tank+' de '+harvestTankCapacity(p)+' unidades.';
 if(kind==='blocked')current='Pause os ajudantes para reposicionar a máquina e depois retome.';
 if(kind==='full')current='Ensaque o trigo para liberar espaço de contagem.';
 uiText(progress,current);progress.hidden=!current;
 const stock=panelBody.querySelector('.helper-stock');
 if(stock)uiText(stock,'Na doca: '+(stockText(p.stockCrops)||'vazia')+' · Sem limite neste teste');
 const bag=panelBody.querySelector('.helper-bag');
 if(bag){bag.disabled=p.stock===0;bag.hidden=p.stock===0;}
}
function configureHelpers(id){
 const p=farm.get(id);if(!p)return;
 const routeActive=helpers.itinerary()?.enabled;
 const plan=helpers.get(id),busy=helpers.activeId!==null&&helpers.activeId!==id;
 showPanel('Ajudantes · Campo '+id);panel.dataset.helpers=String(id);
 // This dialog stays open as stages change. Updating text in place preserves
 // keyboard focus and lets a beginner watch state without reopening the panel.
 const intro=document.createElement('p');intro.className='helper-intro';
 intro.textContent=plan?.enabled?'A safra recomeça sozinha depois da última descarga.':'O trator e a colheitadeira cuidam da safra. Você pode acompanhar ou pausar quando quiser.';
 panelBody.append(intro);
 const status=document.createElement('p');
 status.className='helper-state';status.setAttribute('role','status');
 status.hidden=!plan;panelBody.append(status);
 const progress=document.createElement('p');progress.className='helper-progress';panelBody.append(progress);
 const action=document.createElement('div');action.className='helper-actions';panelBody.append(action);
 const equip=document.createElement('details');equip.className='helper-options';
 const summary=document.createElement('summary');
 summary.textContent='Cultivo e máquinas · '+CROPS[plan?.crop??'wheat'];
 equip.append(summary);
 const form=document.createElement('div');form.className='helper-form';equip.append(form);
 function select(key,label,options,value){
  const line=document.createElement('div'),name=document.createElement('label'),control=document.createElement('select');
  control.id='helper-choice-'+key;name.htmlFor=control.id;name.textContent=label;
  line.append(name,control);form.append(line);
  for(const [key,name] of options){const item=document.createElement('option');item.value=key;item.textContent=name;control.append(item);}
  control.value=value;control.disabled=!!plan?.enabled;return control;
 }
 const crop=select('crop','Cultivo',Object.entries(CROPS),plan?.crop??'wheat');
 const tr=select('tractor','Arar e semear',[['tractor',MACHINES.tractor]],plan?.tractor??'tractor');
 const co=select('combine','Colher e descarregar',[['combine',MACHINES.combine]],plan?.combine??'combine');
 const watch=button('Acompanhar no mapa',()=>{
  if(mode!=='map')leave();
  setMark(false);closePanel();
  const span=Math.max(11,Math.max(p.width,p.depth)/Math.min(1,camera.aspect))*1.25;
  viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,span);
 });
 watch.className='helper-primary';
 if(plan?.enabled){
  action.append(watch,button('Pausar ajudantes',()=>{helpers.enable(id,false);clearHelperCombine();save();configureHelpers(id);}));
 }else if(routeActive){
  const occupied=document.createElement('p');occupied.textContent='As máquinas estão seguindo o roteiro de campos.';
  action.append(occupied,button('Ver roteiro em trabalho',()=>configureItinerary(id)));
 }else if(busy){
  const occupied=document.createElement('p');occupied.textContent='As máquinas estão no campo '+helpers.activeId+'. Pause aquele campo para usá-las aqui.';
  action.append(occupied,button('Ver campo em trabalho',()=>configureHelpers(helpers.activeId)));
 }else{
  const launch=button(plan?'Retomar safra':'Começar safra automática',()=>{
   if(helpers.itinerary()?.enabled||helpers.activeId!==null&&helpers.activeId!==id)return;
   if(!helpers.configure(id,{crop:crop.value,tractor:tr.value,combine:co.value}))return;
   if(helpers.enable(id,true)){save();configureHelpers(id);}
  });
  launch.className='helper-primary';action.append(launch);
 }
 const steps=document.createElement('ol');steps.className='helper-steps';steps.setAttribute('aria-label','Etapas da safra');
 for(const [label,help] of helperSteps){
  const li=document.createElement('li'),name=document.createElement('strong'),desc=document.createElement('small');
  name.textContent=label;desc.textContent=help.replace('o trigo','a cultura').replace('O trigo','A cultura');li.append(name,desc);steps.append(li);
 }
 const stock=document.createElement('small');stock.className='helper-stock';
 const bag=button('Ensacar grãos da doca',()=>{const result=farm.collect(id);if(result.ok){refresh();save();syncHelperStatus(id);}});
 bag.className='helper-bag';
 action.append(button('Roteiro de campos',()=>configureItinerary(id)));
 panelBody.append(steps,stock,bag,equip,button('Voltar ao campo',()=>inspect(id)));
 syncHelperStatus(id);
}

function configureItinerary(origin,draft=null,repeatChoice=null,warning=''){
 const plan=helpers.itinerary(),plots=farm.list(),running=!!plan?.enabled;
 if(!draft){
  draft=plan?.stops.map(s=>({...s}))??[{id:origin,crop:farm.get(origin)?.crop??'wheat',sow:true,hold:false}];
  const extra=plots.find(p=>!draft.some(s=>s.id===p.id));
  if(draft.length===1&&extra)draft.push({id:extra.id,crop:extra.crop,sow:true,hold:false});
 }
 const repeat=repeatChoice??plan?.repeat??false;
 showPanel('Roteiro de campos');panel.dataset.itinerary=String(origin);panel.dataset.itineraryWasRunning=String(running);
 lines('O trator e a colheitadeira seguem esta ordem separadamente. Elas dirigem até cada campo. A colheitadeira espera a cultura amadurecer e descarrega antes de seguir.');
 const live=document.createElement('div');live.className='itinerary-status';
 for(const kind of ['tractor','combine']){
  const line=document.createElement('p');line.dataset.worker=kind;live.append(line);
 }
 if(plan)panelBody.append(live);
 if(warning){const text=document.createElement('p');text.role='alert';text.textContent=warning;panelBody.append(text);}
 const list=document.createElement('ol');list.className='itinerary-stops';panelBody.append(list);
 const re=(message='')=>configureItinerary(origin,draft,toggle.checked,message);
 function select(target,label,values,selected,change){
  const name=document.createElement('label'),s=document.createElement('select');
  s.id='order-choice-'+list.children.length+'-'+target.children.length;
  name.htmlFor=s.id;name.textContent=label;
  for(const [value,caption] of values){const o=document.createElement('option');o.value=value;o.textContent=caption;s.append(o);}
  s.value=String(selected);s.disabled=running;s.onchange=()=>change(s.value);
  target.append(name,s);return s;
 }
 for(const [i,order] of draft.entries()){
  const li=document.createElement('li'),form=document.createElement('div');form.className='itinerary-form';list.append(li);li.append(form);
  select(form,'Parada '+(i+1),plots.filter(p=>p.id===order.id||!draft.some(s=>s.id===p.id)).map(p=>[p.id,'Campo '+p.id]),order.id,value=>{
   order.id=Number(value);order.crop=farm.get(order.id).crop;re();
  });
  select(form,'Cultivo',Object.entries(CROPS),order.crop,value=>{order.crop=value;}).disabled=running||!order.sow;
  select(form,'Tarefa', [['full','Arar, semear e colher'],['hold','Cultivar e aguardar a colheita'],['plow','Somente arar']],order.sow?(order.hold?'hold':'full'):'plow',value=>{order.sow=value!=='plow';order.hold=value==='hold';re();});
  if(!running){
   const buttons=document.createElement('div');buttons.className='itinerary-small';
   const up=button('Subir parada '+(i+1),()=>{[draft[i-1],draft[i]]=[draft[i],draft[i-1]];re();});
   up.disabled=i===0;buttons.append(up);
   if(draft.length>1)buttons.append(button('Remover parada '+(i+1),()=>{draft.splice(i,1);re();}));
   li.append(buttons);
  }
 }
 const label=document.createElement('label'),toggle=document.createElement('input');
 toggle.type='checkbox';toggle.checked=repeat;toggle.disabled=running;
 label.className='itinerary-repeat';label.append(toggle,' Repetir roteiro ao terminar');panelBody.append(label);
 const commands=document.createElement('div');commands.className='helper-actions';panelBody.append(commands);
 if(running){
  const watch=button('Acompanhar máquinas',()=>{
   const s=helpers.itineraryStatus('tractor'),p=farm.get(s?.id??origin)??farm.get(origin);
   if(!p)return;
   if(mode!=='map')leave();closePanel();viewAt(p.x+(p.width-1)/2,p.z+(p.depth-1)/2,15);
  });
  watch.className='helper-primary';
  commands.append(watch,button('Pausar roteiro',()=>{helpers.enableSequence(false);save();configureItinerary(origin);}));
 }else{
  const available=plots.find(p=>!draft.some(s=>s.id===p.id));
  if(available&&draft.length<12)commands.append(button('Adicionar campo',()=>{draft.push({id:available.id,crop:available.crop,sow:true,hold:false});re();}));
  if(plots.length<2)lines('Demarque mais um campo para criar um roteiro.');
  if(helpers.activeId!==null)lines('Iniciar o roteiro pausa o trabalho avulso do campo '+helpers.activeId+'.');
  const launch=button(plan?'Executar roteiro':'Iniciar roteiro',()=>{
   const same=plan&&plan.repeat===toggle.checked&&JSON.stringify(plan.stops)===JSON.stringify(draft);
   if(!same&&!helpers.setSequence(draft,toggle.checked)){re('Use campos diferentes. Para trocar a cultura de um campo com plantação, colha o que já está crescendo primeiro.');return;}
   if(helpers.enableSequence(true)){save();configureItinerary(origin);}
  });
  launch.className='helper-primary';launch.disabled=draft.length<2;commands.append(launch);
 }
 panelBody.append(button('Voltar aos ajudantes',()=>configureHelpers(origin)));
 syncItinerary();
}
function syncItinerary(){
 if(panel.dataset.itineraryWasRunning==='true'&&!helpers.itineraryRunning){configureItinerary(Number(panel.dataset.itinerary));return;}
 for(const line of panelBody.querySelectorAll('[data-worker]')){
  const key=line.dataset.worker,status=helpers.itineraryStatus(key);
  if(!status)continue;
  const who=key==='tractor'?'Trator':'Colheitadeira';
  uiText(line,who+' · '+(status.id?'Campo '+status.id+' · ':'')+HELPER_LABELS[status.kind]);
 }
}
function pauseHelpers(){
 if(helpers.itinerary()?.enabled){helpers.enableSequence(false);clearHelperCombine();save();return;}
 const id=helpers.activeId;if(id===null)return;
 helpers.enable(id,false);clearHelperCombine();save();
}
function syncFieldStatus(){
 if(!panel.open)return;
 if(panel.dataset.itinerary){syncItinerary();return;}
 const helperId=Number(panel.dataset.helpers);if(helperId){syncHelperStatus(helperId);return;}
 const id=Number(panel.dataset.field);if(!id)return;
 syncHelperStatus(id);
 const p=farm.get(id);if(!p)return;
 const phase=farm.stage(p);
 if(phase!==panel.dataset.phase){inspect(id);return;}
 const node=panelBody.querySelector('.field-time'),seconds=farm.secondsLeft(p);
 if(node)uiText(node,seconds?seconds+' s até colher':'');
}
function storeView(){previousView={pos:camera.position.clone(),target:orbit.target.clone()};}
function enter(name,title){
 mode=name;op.dataset.mode=name;orbit.enabled=false;drivingTouch.reset();
 el('walkStick').hidden=name!=='walk';el('driveTouch').hidden=name==='walk';el('hud').hidden=true;hint.hidden=true;op.hidden=false;
 uiText(el('operationTitle'),title);el('inspectWalk').hidden=name!=='walk';implement.hidden=name!=='drive'&&name!=='combine';unload.hidden=true;tractorCamera.hidden=true;bucketButton.hidden=true;
 walkingTouch.reset();keys.clear();
}
function leave(reopen=false){
 const id=drive?.id;
 if(tractorDrive){const {x,z,yaw}=tractorDrive.pose;tractorPose={x,z,yaw};tractorDrive=null;save();}
 if(drive){const dock=drive.dock;drive.visual?.dispose();drive=null;visual.setDriving(null);if(dock?.external)env.refreshAgriculture(dock);refresh();save();}
 tractorCam=null;applyVehicleSight(null,null);camera.fov=47;camera.updateProjectionMatrix();tractor.setInterior(false);tractor.root.visible=true;tractor.render(tractorPose);
 walk=null;lookDrag=null;mode='map';drivingTouch.reset();walkingTouch.reset();keys.clear();
 el('hud').hidden=false;hint.hidden=false;op.hidden=true;orbit.enabled=true;
 if(previousView){camera.position.copy(previousView.pos);orbit.target.copy(previousView.target);orbit.update();}
 previousView=null;
 if(reopen&&id)inspect(id);
}
function startWalk(){
 setMark(false);closePanel();storeView();
 const x=orbit.target.x,z=orbit.target.z,loc=canWalk(x,z)?{x,z}:map.spawn;
 walk={x:loc.x,z:loc.z,yaw:0,pitch:-.17};
 enter('walk','Exploração a pé');uiText(el('operationInfo'),'Analógico para andar · Arraste a visão para olhar');applyWalkCamera();
}
function canWalk(x,z){
 const i=world.idx(Math.round(x),Math.round(z));
 if(i<0||world.grid[i]||world.publicRoads.buildings[i]||env.blocksCamera(x,z))return false;
 return !world.waterAt(i)||!!world.publicRoads.mask[i];
}
function applyWalkCamera(){
 const {x,z,yaw,pitch}=walk;
 camera.position.set(x,.92,z);
 walkLook.set(x+Math.sin(yaw)*Math.cos(pitch),.92+Math.sin(pitch),z-Math.cos(yaw)*Math.cos(pitch));camera.lookAt(walkLook);
}
function moveWalk(dt,dirs){
 const {x:a,forward:b}=walkingTouch.state.held?walkingTouch.state:walkKeyAxes(dirs);
 if(a||b){
  const s=Math.sin(walk.yaw),c=Math.cos(walk.yaw),v=dt*3.1;
  const x=walk.x+(a*c+b*s)*v,z=walk.z+(a*s-b*c)*v;
  if(canWalk(x,walk.z))walk.x=x;if(canWalk(walk.x,z))walk.z=z;
 }
 applyWalkCamera();
}
function inspectAhead(){
 camera.getWorldDirection(walkAim);
 for(const d of [1.7,.7,0,2.7,3.5]){
  const p=farm.at(Math.round(walk.x+walkAim.x*d),Math.round(walk.z+walkAim.z*d));if(p){inspect(p.id);return;}
 }
 uiText(el('operationInfo'),'Chegue perto de um campo e olhe para ele.');
}
function canTractor(x,z,yaw){
 return canTractorOccupy(world,x,z,yaw,world.agroBlockAt);
}
function tractorState(){
 if(isCombine())return drive.d;
 return tractorDrive?.pose??(isFieldTractor()?{x:drive.d.x,z:drive.d.z,yaw:drive.d.yaw,steer:drive.d.steer,tool:drive.tool,down:drive.d.down}:tractorPose);
}
function applyVehicleSight(eye,target){
 env.setVehicleSight(eye,target);
 for(const {branch,cells} of woodGroups){
  if(!eye){branch.visible=true;continue;}
  const dx=target.x-eye.x,dz=target.z-eye.z,dy=target.y-eye.y,n=dx*dx+dz*dz;
  branch.visible=!cells.some(c=>{
   const x=c.x-eye.x,z=c.z-eye.z;
   const t=n<.001?0:Math.min(1,Math.max(0,(x*dx+z*dz)/n));
   return eye.y+dy*t<5.35&&(x-t*dx)**2+(z-t*dz)**2<1.42**2;
  });
 }
}
function applyTractorCamera(dt,instant=false){
 if(!tractorCam)return;
 const p=tractorState(),yaw=p.yaw+tractorCam.look;
 const first=tractorCam.first,followYaw=p.yaw+tractorCam.orbit,combine=isCombine();
 const model=combine?drive.visual:tractor;
 const portrait=camera.aspect<.93,fov=first?(portrait?72:62):(portrait?53:47);
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
 model.setInterior(first);
 if(first){
  model.eye(eyes);camera.position.copy(eyes);
  front.set(Math.sin(yaw)*Math.cos(tractorCam.pitch),Math.sin(tractorCam.pitch),Math.cos(yaw)*Math.cos(tractorCam.pitch));
  camera.lookAt(cameraTarget.copy(eyes).add(front));applyVehicleSight(null,null);
 }else{
  offset.set(combine?1.12:.85,combine?(portrait?3.1:2.7):(portrait?2.56:2.04),combine?(portrait?-6.05:-4.63):(portrait?-5.14:-3.52)).applyAxisAngle(worldUp,followYaw);
  eyes.set(p.x,.31,p.z).add(offset);
  if(!canWalk(eyes.x,eyes.z))eyes.y+=.8;
  camera.position.lerp(eyes,instant?1:Math.min(1,dt*7));
  cameraTarget.set(p.x+Math.sin(p.yaw)*.28,.68,p.z+Math.cos(p.yaw)*.28);camera.lookAt(cameraTarget);
  applyVehicleSight(combine?camera.position:null,combine?cameraTarget:null);
 }
}
function beginTractorView(){
 tractorCam={first:false,look:0,pitch:-.37,orbit:0};
 uiText(tractorCamera,'Câmera: 3ª pessoa');tractorCamera.hidden=false;tractorCamera.setAttribute('aria-pressed','false');
 applyTractorCamera(.016,true);
}
function toggleTractorCamera(){
 if(!hasVehicleView()||!tractorCam)return;
 tractorCam.first=!tractorCam.first;
 tractorCamera.setAttribute('aria-pressed',String(tractorCam.first));
 uiText(tractorCamera,tractorCam.first?'Câmera: 1ª pessoa':'Câmera: 3ª pessoa');
 applyTractorCamera(.016,true);
}
function startTractor(){
 pauseHelpers();
 setMark(false);closePanel();storeView();
 tractorDrive=createTractorDrive(tractorPose,canTractor);
 enter('tractor','Trator · Direção livre');bucketButton.hidden=false;tractor.root.visible=true;
 tractor.render(tractorDrive.pose);beginTractorView();
 uiText(el('operationInfo'),'Volante para virar · Barra para frente ou ré · Solte para parar');
}
function moveTractor(dt,dirs){
 const {throttle,turn}=vehicleAxes(dirs,drivingTouch.state);
 const travel=tractorDrive.update(dt,throttle,turn),p=tractorDrive.pose;
 tractor.render({...p,travel,dt});applyTractorCamera(dt);
}
function combineFieldSpace(plot,x,z,yaw,helper=false){
 // Tight working area plus headlands, only where the base map is safe.
 if(!helper&&(x<plot.x-2.4||z<plot.z-2.4||x>plot.x+plot.width+1.4||z>plot.z+plot.depth+1.4))return false;
 const s=Math.sin(yaw),c=Math.cos(yaw);
 for(const [u,v] of [[0,0],[-.63,-.88],[.63,-.88],[-.69,.58],[.69,.58],[-1.04,1.38],[1.04,1.38],[0,1.38]]){
  const a=x+u*c+v*s,b=z-u*s+v*c,i=world.idx(Math.round(a),Math.round(b));
  if(i<0||world.grid[i]||world.publicRoads.buildings[i]||world.land[i]!=null||
   world.waterAt(i)&&!world.publicRoads.mask[i]||world.agroBlockAt(i)||(!helper&&env.blocksCamera(a,b)))return false;
 }
 return true;
}
function fieldTractorSpace(plot,x,z,yaw){
 return x>=plot.x-2.45&&z>=plot.z-2.45&&x<=plot.x+plot.width+1.45&&z<=plot.z+plot.depth+1.45&&canTractor(x,z,yaw);
}
function fieldVehiclePose(p,combine){
 const choices=[
  {x:p.x+.42,z:p.z-1.45,yaw:0},{x:p.x+.42,z:p.z+p.depth+.23,yaw:Math.PI},
  {x:p.x-1.42,z:p.z+.42,yaw:Math.PI*.5},{x:p.x+p.width+.3,z:p.z+.42,yaw:-Math.PI*.5}
 ];
 for(let z=0;z<p.depth;z++)for(let x=0;x<p.width;x++)if(x<3||z<3)choices.push({x:p.x+x,z:p.z+z,yaw:0});
 const safe=combine?combineFieldSpace:fieldTractorSpace;
 return choices.find(q=>safe(p,q.x,q.z,q.yaw))??null;
}
function startDrive(id,tool){
 const p=farm.get(id);if(!p)return;
 pauseHelpers();
 const combine=tool==='harvest',pose=fieldVehiclePose(p,combine);
 if(!pose){const message=document.createElement('p');message.textContent='Não há entrada segura para esta máquina neste campo.';panelBody.prepend(message);return;}
 if(mode!=='map')leave();
 setMark(false);closePanel();storeView();
 const dock=combine?chooseFarmDock(p,r=>farm.check(r).ok):null;
 const work=(...args)=>farm.work(id,tool,...args);
 const d=combine?createCombineDrive(pose,(x,z,yaw)=>combineFieldSpace(p,x,z,yaw),work,dock):createFieldTractorDrive(pose,(x,z,yaw)=>fieldTractorSpace(p,x,z,yaw),work);
 drive={id,tool,d,dock,visual:combine?createAgroCombine(scene,dock):null,pulse:0,unloading:0,amount:0,dirty:false};
 const title={plow:'Trator · Arado',seed:'Trator · Semeadeira',harvest:'Colheitadeira · '+cropName(p)}[tool];
 enter(combine?'combine':'drive',title);
 implement.setAttribute('aria-pressed','false');uiText(implement,combine?'Baixar plataforma':'Baixar implemento');
 if(dock?.external)env.refreshAgriculture(dock);
 visual.setDriving(id);
 tractor.root.visible=!combine;syncDrive(p,0);
 if(!combine)tractor.render(tractorState());
 beginTractorView();

}
function syncDrive(p,travel=0){
 const g=drive,c=farm.coverage(p),cap=harvestTankCapacity(p);
 if(g.visual)g.visual.render({x:g.d.x,z:g.d.z,yaw:g.d.yaw,steer:g.d.steer,down:g.d.down,travel,dt:0,load:p.tank/cap,unloading:g.unloading>0});
 let status;
 if(g.tool==='plow')status='Arado: '+(p.area-c.raw)+'/'+p.area;
 else if(g.tool==='seed')status='Semeado: '+c.seeded+'/'+p.area;
 else status='Tanque: '+p.tank+'/'+cap+' · Estoque: '+p.stock+' un. · Cultura em pé: '+c.seeded;
 let canUnload=false;
 if(g.tool==='harvest'){
  const result=unloadAvailability(p,g.d,g.dock,g.unloading);
  canUnload=result.ok;
  if(result.reason==='busy')status+=' · Descarregando '+g.amount;
  else if(result.reason==='far'){
   const dx=g.dock.centerX-g.d.x,dz=g.dock.centerZ-g.d.z,heading=driverRightAngle(g.d.yaw,Math.atan2(dx,dz));
   const arrows=['↑','↗','→','↘','↓','↙','←','↖'],index=(Math.round(heading/(Math.PI/4))+8)%8;
   status+=' · Grade '+arrows[index]+' '+Math.max(1,Math.ceil(result.gap))+' células';
  }else if(result.reason==='empty'&&!g.d.down)status+=' · Plataforma levantada';
  else if(result.reason==='empty'&&farm.stage(p)!=='ripe')status+=' · Sem cultura madura nesta faixa';
  else status+=' · '+result.label;
  unload.title=result.label;
  g.visual.setDockReady(result.ok);
 }else if(!g.d.down)status+=' · Implemento levantado';
 uiText(el('operationInfo'),status);
 unload.hidden=g.tool!=='harvest';unload.disabled=!canUnload;
}
function toggle(){
 if(!drive||drive.unloading>0)return;
 const down=drive.d.toggle(),noun=isCombine()?'plataforma':'implemento';implement.setAttribute('aria-pressed',String(down));uiText(implement,(down?'Levantar ':'Baixar ')+noun);syncDrive(farm.get(drive.id));
}
function emptyTank(){
 if(!drive||drive.tool!=='harvest'||!unloadAvailability(farm.get(drive.id),drive.d,drive.dock,drive.unloading).ok)return;
 const r=farm.unload(drive.id);if(!r.ok)return;
 drive.unloading=.85;drive.amount=r.quantity;keys.clear();drivingTouch.reset();refresh();save();syncDrive(r.plot);
}
function moveDrive(dt,all=[]){
 const g=drive;g.unloading=Math.max(0,g.unloading-dt);
 const combine=isCombine(),active=new Set(g.unloading?[]:all);
 const {throttle,turn}=vehicleAxes(active,g.unloading?null:drivingTouch.state);
 const m=g.d.update(dt,throttle,turn);
 if(m.changed)g.dirty=true;
 g.pulse-=dt;
 if(g.pulse<=0){if(g.dirty){refresh();g.dirty=false;}g.pulse=.10;syncDrive(farm.get(g.id));}
 if(combine){
  const p=farm.get(g.id),cap=harvestTankCapacity(p);
  g.visual.render({x:g.d.x,z:g.d.z,yaw:g.d.yaw,steer:g.d.steer,down:g.d.down,travel:m.travel,dt,
   working:g.d.down&&g.d.speed>0&&p.tank<cap&&g.unloading===0,load:p.tank/cap,unloading:g.unloading>0});
  applyTractorCamera(dt);
 }else{
  tractor.render({...tractorState(),travel:m.travel,dt});applyTractorCamera(dt);
 }
}
function clearHelperCombine(){
 if(!helperCombine)return;
 helperCombine.dispose();helperCombine=null;
 const old=helperDock;helperDock=null;if(old?.external)env.refreshAgriculture(old);
}
function stepHelpers(dt){
 const result=helpers.frame(dt),views=result.views??(result.view?[result.view]:[]);
 helperDirty||=result.changed;
 let shownCombine=false;
 for(const v of views){
  if(v.machine==='combine'&&v.motion){
   shownCombine=true;
   if(!helperCombine)helperCombine=createAgroCombine(scene);
   if(helperDock!==v.dock){
    const old=helperDock;helperDock=v.dock;helperCombine.setDock(helperDock);
    if(old?.external)env.refreshAgriculture(old);
    if(helperDock?.external)env.refreshAgriculture(helperDock);
   }
   const p=farm.get(v.id);
   helperCombine.render({...v.motion,dt,working:v.kind==='harvest'&&v.motion.down&&v.motion.speed>0,load:p.tank/harvestTankCapacity(p),unloading:v.unloading});
   helperCombine.setDockReady(v.unloading);
  }else if(v.machine==='tractor'&&v.motion)tractor.render({...v.motion,dt,tool:v.kind==='seed'?'seed':v.kind==='plow'?'plow':undefined});
 }
 if(!shownCombine&&helperCombine&&combinePark){
  const p=farm.get(combinePark.id);
  helperCombine.render({...combinePark,dt,load:p?p.tank/harvestTankCapacity(p):0});helperCombine.setDockReady(false);
 }
 if(!views.length){if(result.views&&!helpers.itineraryRunning&&mode==='map')uiText(hint,'Roteiro concluído. Os grãos ficaram nas docas dos campos.');return;}
 if(mode==='map'&&!marking&&!panel.open){
  if(result.views){
   const jobs=['tractor','combine'].map((key,i)=>{const st=helpers.itineraryStatus(key);return (i?'Colheitadeira':'Trator')+': '+(st?.id?'campo '+st.id+' · ':'')+(HELPER_LABELS[st?.kind]??'');});
   uiText(hint,jobs.join(' | '));
  }else{
   const v=views[0],p=farm.get(v.id),left=farm.secondsLeft(p),plan=helpers.get(p.id);
   uiText(hint,'Campo '+p.id+' · '+HELPER_LABELS[v.kind]+(v.kind==='grow'?' · '+left+' s':'')+' · Ciclos: '+plan.cycles);
  }
 }
}
const keyDir={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
function bind(){
 const canvas=renderer.domElement,taps=new Map();
 canvas.addEventListener('pointerdown',e=>{
  if(panel.open||e.button!==0)return;
  if(mode==='walk'||hasVehicleView()){if(mode==='walk'&&lookDrag)return;lookDrag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);return;}
  if(mode!=='map')return;
  taps.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:taps.size>0});
  if(taps.size>1)for(const p of taps.values())p.moved=true;
 });
 canvas.addEventListener('pointermove',e=>{
  if(lookDrag?.id===e.pointerId&&(mode==='walk'||hasVehicleView())){
   const dx=(e.clientX-lookDrag.x)*.008,dy=(e.clientY-lookDrag.y)*.008;
   if(walk){walk.yaw+=dx;walk.pitch=Math.max(-1.24,Math.min(1.24,walk.pitch-dy));}
   else if(tractorCam?.first){tractorCam.look=Math.max(-1.16,Math.min(1.16,tractorCam.look+driverLookShift(dx)));tractorCam.pitch=Math.max(-.68,Math.min(.45,tractorCam.pitch-dy));}
   else if(tractorCam)tractorCam.orbit-=dx;
   lookDrag.x=e.clientX;lookDrag.y=e.clientY;return;
  }
  const p=taps.get(e.pointerId);if(p&&Math.hypot(p.x-e.clientX,p.y-e.clientY)>7)p.moved=true;
 });
 canvas.addEventListener('pointerup',e=>{
  if(lookDrag?.id===e.pointerId)lookDrag=null;
  const p=taps.get(e.pointerId);taps.delete(e.pointerId);if(p&&!p.moved&&mode==='map')mapTap(e);
 });
 canvas.addEventListener('pointercancel',e=>{taps.delete(e.pointerId);if(lookDrag?.id===e.pointerId)lookDrag=null;});
 window.addEventListener('keydown',e=>{
  if(mode==='map'||panel.open)return;
  if(Object.hasOwn(keyDir,e.code)){e.preventDefault();if(!e.repeat)keys.set(e.code,keyDir[e.code]);}
  if(e.repeat)return;
  if(e.code==='Escape')leave(mode==='drive'||mode==='combine');if(e.code==='KeyC')toggleTractorCamera();if(e.code==='Space'){if(tractorDrive)bucketButton.click();else toggle();}if(e.code==='KeyE'){if(walk)inspectAhead();else emptyTank();}
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{walkingTouch.reset();keys.clear();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){walkingTouch.reset();keys.clear();lookDrag=null;save();}});
 el('save').onclick=()=>save(true);el('walk').onclick=startWalk;el('inspectWalk').onclick=inspectAhead;
 el('tractor').onclick=startTractor;tractorCamera.onclick=toggleTractorCamera;bucketButton.onclick=()=>uiText(bucketButton,tractor.toggleBucket()?'Baixar caçamba':'Levantar caçamba');
 el('helpersMenu').onclick=()=>{
  const p=farm.get(helpers.activeId??starterId)??farm.list()[0];
  if(!p){uiText(hint,'Demarque um campo antes de chamar ajudantes.');return;}
  setMark(false);if(helpers.itineraryRunning)configureItinerary(p.id);else configureHelpers(p.id);
 };
 el('homePlot').onclick=()=>{setMark(false);goHome();};el('mark').onclick=()=>setMark(!marking);
 el('close').onclick=closePanel;panel.addEventListener('close',()=>{inspectId=null;});
 el('exit').onclick=()=>leave(mode==='drive'||mode==='combine');implement.onclick=toggle;unload.onclick=emptyTank;
 el('cancel').onclick=()=>setMark(false);
 el('confirm').onclick=()=>{
  const r=farm.add(draft);if(!r.ok)return;
  setMark(false);refresh(r.plot);save();inspect(r.plot.id);
 };
 el('companies').onclick=()=>{
  setMark(false);inspectId=null;showPanel('Empresas do mapa');
  lines('Pontos de referência do FABRIK, ligados pelas estradas. Comércio agrícola ainda não faz parte deste laboratório.');
  const rows=document.createElement('div');rows.className='rows';panelBody.append(rows);
  for(const p of [...world.publicRoads.sites].sort((a,b)=>a.id-b.id))rows.append(button(companySites[p.id][0],()=>{closePanel();viewAt(p.x,p.z,12);uiText(hint,companySites[p.id][0]+' · referência no mapa');}));
 };
 window.addEventListener('resize',()=>{
  walkingTouch.reset();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
  if(tractorCam)applyTractorCamera(.016,true);
 });
}
function loop(now){
 const dt=Math.min(.055,last?(now-last)*.001:0);last=now;
 const dirs=new Set(keys.values());
 if(!panel.open){if(walk)moveWalk(dt,dirs);else if(tractorDrive)moveTractor(dt,dirs);else if(drive)moveDrive(dt,dirs);else orbit.update();}
 if((helpers.activeId!==null||helpers.itineraryRunning)&&!drive&&!tractorDrive)stepHelpers(dt);
 timeCarry+=dt;auto+=dt;
 if(timeCarry>=.4){
  timeCarry-=.4;world.advance();if(farm.updateClock()||helperDirty){refresh();helperDirty=false;}syncFieldStatus();
 }
 if(auto>=8){auto=0;save();}
 updateVegetationWind(now*.001,true,1);
 camera.updateMatrixWorld();vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
 if(walk||tractorCam?.first)focus.copy(camera.position);else if(tractorCam){const p=tractorState();focus.set(p.x,0,p.z);}else focus.copy(orbit.target);
 env.update(walk||tractorCam?.first?0:camera.position.distanceTo(focus),marking?'farm':'inspect',focus,frustum,camera,{dt,night:0,settings,pixels:innerHeight});
 renderer.render(scene,camera);requestAnimationFrame(loop);
}
async function boot(){
 const response=await fetch('./mapa-fabrik.json?v=001');if(!response.ok)throw Error('Mapa indisponível.');
 map=await response.json();const saveData=loadProgress();world=createAgroWorld(map,saveData?.clock??0);
 scene=new T.Scene();scene.background=new T.Color(0xa5bfcc);scene.fog=new T.FogExp2(0xa5bfcc,.0065);
 camera=new T.PerspectiveCamera(47,innerWidth/innerHeight,.05,650);
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;
 el('view').append(renderer.domElement);orbit=new OrbitControls(camera,renderer.domElement);
 orbit.minPolarAngle=.09;orbit.maxPolarAngle=1.33;orbit.minDistance=3;orbit.maxDistance=190;orbit.enableDamping=false;
 orbit.touches.ONE=T.TOUCH.PAN;orbit.touches.TWO=T.TOUCH.DOLLY_PAN;orbit.mouseButtons.LEFT=T.MOUSE.PAN;
 scene.add(new T.HemisphereLight(0xf7f6e2,0x6d7758,2.5));
 const sun=new T.DirectionalLight(0xffead1,2.3);sun.position.set(-66,108,-24);scene.add(sun);
 const floor=new T.Mesh(new T.PlaneGeometry(192,192),new T.MeshBasicMaterial()),grid=new T.GridHelper(192,192);
 floor.rotation.x=-Math.PI/2;grid.position.set(95.5,.014,95.5);scene.add(floor,grid);
 preview=new T.Mesh(new T.BoxGeometry(1,.014,1),new T.MeshBasicMaterial({transparent:true,opacity:.35,color:0x99d57f}));scene.add(preview);preview.visible=false;
 env=createEnvironment(scene,floor,grid,{agricultureClears:(w,i)=>{
  if(farm?.contains(i))return true;
  const d=drive?.dock??helperDock;if(!d?.external)return false;
  const {x,z}=w.coords(i);return x>=d.x&&x<d.x+d.width&&z>=d.z&&z<d.z+d.depth;
 }});
 env.configure(settings);env.sync(world);
 farm=createAgriculture(world,{protectedCell:(i,loading)=>{const {x,z}=world.coords(i);return world.protectedCells.has(i)||(!loading&&env.agricultureBlocked(i,x,z));}});
 if(saveData)try{farm.load(saveData.farm);starterId=saveData.starterId;}
 catch{saveLocked=true;}
 if(!starterId){
  const made=farm.add(map.starter);if(!made.ok)throw Error('Área inicial indisponível: '+made.reason);
  starterId=made.plot.id;env.refreshAgriculture(made.plot);
 }
 visual=createAgricultureVisual(scene);refresh();
 tractor=createAgroTractor(scene);
 const parked=saveData?.tractorPose;
 tractorPose=parked&&[parked.x,parked.z,parked.yaw].every(Number.isFinite)&&canTractor(parked.x,parked.z,parked.yaw)?parked:{...map.spawn,yaw:0};
 if(!canTractor(tractorPose.x,tractorPose.z,tractorPose.yaw)){
  for(const i of world.publicRoads.spine){
   const q=world.coords(i);if(Math.hypot(q.x-map.spawn.x,q.z-map.spawn.z)>8)continue;
   if(canTractor(q.x,q.z,0)){tractorPose={...q,yaw:0};break;}
  }
 }
 const old=saveData?.combinePark;
 if(old&&farm.get(old.id)&&[old.x,old.z,old.yaw].every(Number.isFinite)&&combineFieldSpace(farm.get(old.id),old.x,old.z,old.yaw,true))combinePark=old;
 helpers=createFarmHelpers(farm,{
  worldWidth:world.W,worldDepth:world.H,
  getDock:p=>chooseFarmDock(p,r=>farm.check(r).ok),
  canDrive:(kind,p,x,z,yaw)=>{
   // Do not drive a machine through the chassis of the one standing by.
   const other=kind==='tractor'?(helperCombine&&combinePark?combinePark:null):tractorPose;
   if(other&&Math.hypot(x-other.x,z-other.z)<1.77)return false;
   return kind==='tractor'?canTractor(x,z,yaw):combineFieldSpace(p,x,z,yaw,true);
  },
  parkCandidates:(kind,p,d)=>{
   const xs=[p.x-4,p.x+p.width+3],zs=[p.z-4,p.z+p.depth+3];
   const sites=xs.flatMap(x=>zs.map(z=>({x,z})));
   const score=q=>Math.hypot(q.x-d.centerX,q.z-d.centerZ);
   sites.sort((a,b)=>kind==='tractor'?score(b)-score(a):score(a)-score(b));
   return sites.flatMap(q=>[0,Math.PI*.5,Math.PI,-Math.PI*.5].map(yaw=>({...q,yaw})));
  },
  getPose:(kind,p,itinerary)=>{
   if(kind==='tractor')return tractorPose;
   if(combinePark&&(itinerary||combinePark.id===p.id))return combinePark;
   const init=fieldVehiclePose(p,true);
   if(init&&Math.hypot(init.x-tractorPose.x,init.z-tractorPose.z)>=1.77)return init;
   for(const [x,z] of [[p.x,p.z],[p.x+p.width-1,p.z],[p.x,p.z+p.depth-1]]){
    if(Math.hypot(x-tractorPose.x,z-tractorPose.z)<1.77)continue;
    for(const yaw of [0,Math.PI*.5,Math.PI,-Math.PI*.5])if(combineFieldSpace(p,x,z,yaw,true))return {x,z,yaw};
   }
   return init??{x:p.x,z:p.z,yaw:0};
  },
  setPose:(kind,{x,z,yaw},plot)=>{
   if(kind==='tractor')tractorPose={x,z,yaw};
   else combinePark={id:plot??helpers.activeId,x,z,yaw};
  }
 });
 if(!saveLocked){helpers.load(saveData?.helpers);helpers.loadSequence(saveData?.itinerary);}
 if(combinePark&&helpers.itinerary()){
  helperCombine=createAgroCombine(scene);
  const p=farm.get(combinePark.id);
  helperCombine.render({...combinePark,load:p?p.tank/harvestTankCapacity(p):0});
 }
 tractor.render(tractorPose);
 const natural=new T.Group();natural.name='jazidas cenográficas';scene.add(natural);
 for(const d of world.deposits)if(d.k==='wood'){
  const branch=new T.Group();natural.add(branch);makeWoodDeposit(world,d,branch);
  woodGroups.push({branch,cells:d.cells.map(world.coords)});
 }
 goHome();bind();save();
 uiText(hint,saveLocked?'Save anterior protegido. Esta sessão não substituirá os dados.':defaultHint);
 document.body.dataset.ready='true';requestAnimationFrame(loop);
}
bindAgroFullscreen(document,el('fullscreen'));
boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});
