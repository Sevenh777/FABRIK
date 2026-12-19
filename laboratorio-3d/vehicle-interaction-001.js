import {createVehicleView} from './vehicle-view-001.js?v=004';
import {createDriveInput,engineSound} from './vehicle-controls-001.js?v=002';

export function createVehicleInteraction({scene,camera,orbit,getCore,visit,get,blocked,canInteract,save,notice,resetTools}){
 const view=createVehicleView(scene,camera),sound=engineSound(get('bikeSound'));
 const panel=get('bikeRide'),near=get('bikeNear'),gauge=get('bikeGauge'),title=get('bikeTitle');
 let fleet=null,closest=null,first=false,known=0;
 const active=()=>!!fleet?.rider;
 const available=()=>!!closest&&visit.active&&canInteract();
 const input=createDriveInput({get,active,available,blocked,mount,park,refuel,toggle});
 function bind(){
  if(fleet===getCore().fleet)return;
  fleet?.park();fleet?.setPedestrian(null);
  fleet=getCore().fleet;known=fleet.vehicles.length;
  fleet.setPedestrian((x,z)=>visit.active&&!active()&&Math.hypot(camera.position.x-x,camera.position.z-z)<.84);
  closest=null;near.hidden=true;panel.hidden=true;
  document.body.classList.remove('riding');input.clear();
 }
 function find(){
  if(!visit.active||!canInteract()||active()||blocked())return null;
  let best=null,range=1.55;
  const p=camera.position;
  for(const v of fleet.vehicles){
   const d=Math.hypot(p.x-v.x,p.z-v.z);
   if(d>=range)continue;
   let clear=true;
   for(let t=.2;t<1;t+=.2)if(fleet.collision.blocked(p.x+(v.x-p.x)*t,p.z+(v.z-p.z)*t,.06,v)){clear=false;break;}
   if(clear){best=v;range=d;}
  }
  return best;
 }
 function showGauge(){
  const v=fleet.rider;
  if(!v)return;
  const speed=Math.round(Math.abs(v.speed)*6.48);
  const text=(v.speed<0?'R ':'')+speed+' km/h',litres=v.fuel.toFixed(2).replace('.',',')+' L';
  if(get('bikeSpeed').textContent!==text)get('bikeSpeed').textContent=text;
  if(get('bikeLitres').textContent!==litres)get('bikeLitres').textContent=litres;
  gauge.classList.toggle('low',v.fuel<.4);
 }
 function mount(v=find()){
  if(!v||blocked()||!visit.active||!fleet.mount(v))return;
  resetTools();closest=null;near.hidden=true;panel.hidden=false;
  document.body.classList.add('riding');input.clear();view.reset();
  showGauge();view.follow(fleet,v,first,0);
  if(!v.fuel)notice('Tanque vazio · Abasteça com gasolina.');
 }
 function exit(){
  if(!active())return;
  fleet.park();input.clear();sound(null);view.reset();
  document.body.classList.remove('riding');panel.hidden=true;save();
 }
 function park(){
  const v=fleet.rider;if(!v)return;
  if(Math.abs(v.speed)>.45){notice('Freie antes de descer.');return;}
  const p=fleet.collision.beside(v);
  exit();
  if(p)visit.resumeAt(p.x,p.z,p.yaw);
  else{visit.stop();notice('Moto estacionada. Sem espaço para descer, você voltou ao mapa.');}
 }
 function toggle(){
  first=!first;get('bikeCamera').lastChild.textContent=first?'Ver em 3ª':'Ver em 1ª';
 }
 function refuel(){
  const v=fleet.rider||find();if(!v)return;
  const result=fleet.refuel(v);
  if(result.ok){save();showGauge();notice('Abastecida · '+v.fuel.toFixed(2)+' L');}
  else notice(result.reason,true);
 }
 function test(){
  bind();
  if(!getCore().sandbox||active())return;
  const p=orbit.target,heading=Math.atan2(camera.position.x-p.x,camera.position.z-p.z);
  visit.start();if(!visit.active)return;
  const start=getCore().publicRoads?.closest(p.x,p.z)??p;
  const v=fleet.spawnTest(start.x,start.z,heading);
  known=fleet.vehicles.length;
  if(v)mount(v);else notice('Procure uma área livre para a moto.',true);
 }
 function locate(v){
  bind();if(!fleet.vehicles.includes(v))return;
  if(visit.active)visit.stop();
  const delta=camera.position.clone().sub(orbit.target).setLength(6);
  orbit.target.set(v.x,0,v.z);camera.position.copy(orbit.target).add(delta);orbit.update();
  const p=fleet.collision.beside(v);
  if(p){visit.start();visit.resumeAt(p.x,p.z,p.yaw);}
 }
 function update(dt){
  bind();
  if(known!==fleet.vehicles.length){
   known=fleet.vehicles.length;save();notice('Moto pronta · Encontre em Veículos e abasteça com gasolina.');
  }
  if(active()&&!visit.active)exit();
  if(active()){
   if(blocked()){input.clear();sound(null);return;}
   const v=fleet.rider,old=v.fuel;
   fleet.update(input.sample(dt),dt);view.follow(fleet,v,first,dt);
   if(old&&!v.fuel)notice('Gasolina acabou. Pare e abasteça.');
   showGauge();sound(v);
  }else{
   closest=find();near.hidden=!closest;
   if(closest){
    const t='Trilha #'+closest.id+' · '+closest.fuel.toFixed(2)+' L';
    if(t!==title.textContent)title.textContent=t;
   }
  }
 }
 get('bikeMount').onclick=()=>mount();get('bikeLeave').onclick=park;
 get('bikeFill').onclick=get('bikeTopUp').onclick=refuel;get('bikeCamera').onclick=toggle;
 return {get active(){return active();},exit,locate,test,update,
  render(frustum,night,dt,quality,particles,contact){view.render(fleet,frustum,night,dt,quality,particles,contact);},
  pad(x,y,wheel){input.pad(x,y,wheel);},
  action(id){
   if(active()){
    if(id===1||id===8)park();
    if(id===3)toggle();
    if(id===2)refuel();
    return true;
   }
   if(available()&&id===0){mount();return true;}
   return false;
  }
 };
}
