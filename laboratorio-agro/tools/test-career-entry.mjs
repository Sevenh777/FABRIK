import * as T from 'three';
import {sawContact} from '../meca-saw-001.js';
import {createFineEarth,FINE_PARCEL} from '../fine-earth-001.js';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs';
const dir=new URL('../',import.meta.url);
const file=n=>new URL(n,dir);
const src=readFileSync(file('agro.js'),'utf8');
const map=JSON.parse(readFileSync(file('mapa-fabrik.json'),'utf8'));
const els=new Map(),storage=new Map();let reloads=0,failActiveWrite=false;
const noop=()=>{};
const brush=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8Array(4)}),measureText:t=>({width:t.length*12})},{get:(t,key)=>t[key]??noop});
const doc={hidden:false,addEventListener:noop,removeEventListener:noop,getElementById:id=>els.get(id),createElement:tag=>element(tag),getRootNode:()=>doc};
function element(tag){return {tag,dataset:{},style:{setProperty:noop},hidden:false,open:false,clientWidth:390,clientHeight:720,width:390,height:720,listeners:{},captureListeners:{},
 classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>brush,getRootNode:()=>doc,focus:noop,setAttribute:noop,
 setPointerCapture:noop,hasPointerCapture:()=>false,releasePointerCapture:noop,children:[],append(...children){for(const child of children)child.parentNode=this;this.children.push(...children);},prepend(...children){for(const child of children)child.parentNode=this;this.children.unshift(...children);},before(...children){const p=this.parentNode;if(p){for(const child of children)child.parentNode=p;p.children.splice(p.children.indexOf(this),0,...children);}},after(...children){const p=this.parentNode;if(p){for(const child of children)child.parentNode=p;p.children.splice(p.children.indexOf(this)+1,0,...children);}},
 querySelector(){return element("span");},replaceChildren(...children){this.children=[];this.append(...children);}, addEventListener(n,fn,opt){(this.listeners[n]??=[]).push(fn);if(opt?.capture)(this.captureListeners[n]??=[]).push(fn);},removeEventListener:noop,
 getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:720,width:390,height:720}),showModal(){this.open=true;},close(){this.open=false;}};}
const html=readFileSync(file('index.html'),'utf8');
for(const [,id] of html.matchAll(/id="([^"]+)"/g))els.set(id,element(id));
for(const id of ['coopMode','campaignMode','coopInvite','coopLobby'])assert(!els.has(id),'controle legado presente: '+id);
doc.body=element('body');doc.documentElement=element('html');doc.defaultView=globalThis;
Object.assign(globalThis,{Path2D:class{},document:doc,window:globalThis,innerWidth:390,innerHeight:720,devicePixelRatio:1,addEventListener:noop,requestAnimationFrame:()=>1,cancelAnimationFrame:noop,localStorage:{getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k),setItem:(k,v)=>{if(failActiveWrite&&k==='fabrik.agro.lab.save.v1')throw Error('QuotaExceededError');storage.set(k,v);}},
 fetch:async()=>({ok:true,json:async()=>map}),location:{search:'',reload:()=>reloads++},matchMedia:()=>({matches:false,addEventListener:noop})});
class Renderer{domElement=element('canvas');count=0;ratio=1;setSize(){}setPixelRatio(n){this.ratio=n;}render(){this.count++;}}
globalThis.gameThree={...T,WebGLRenderer:Renderer};
const transformed=src.replace("import * as T from 'three';","const T=globalThis.gameThree;")
 .replace("boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});","await boot();");

const entry=file('.career-entry-'+process.pid+'.mjs');
writeFileSync(entry,transformed+'\nexport {preview,logistics,logisticsFree,buildType,gameMode,AGRO_SAVE_KEY,world,farm,starterId,campSites,campArrival,finishArrival,campHome,campKit,campHomeVisual,openHouseMural,campaignWalkStatus,careerAction,campaignMill,campaignMarket,campaignShop,campaignGuide,campaignCropMenu,campaignPoint,campWalker,walk,inspectAhead,earth,garage,sandboxTrees,demolition,irrigation,riverTrial,campAux,campaign,coopState,save,startAux,startTractor,tractor,tractorDrive,gradeTractor,renderer,camera,orbit,tractorCam,applyTractorCamera,viewAt,scene,excavatorClear,batGround,heavyGround,env,backhoeClear,backhoeSupport,backhoeTerrainPassable,mecaClear,mecaSurface,garageMove,gripFree,releaseGripYaw,canWalk,fleetTargets,holiday,holidayVisual,holidayBadge,snowView,snowActive,startWalk,mapTap,campaignField,campaignFields,compactHaul,compactDrive,walkingVehicles,pedestrianClear,moveWalk,mode,recoveryClear,perfMode,perfGate,showPerformance,settings};\nexport function frames(n){let t=last;for(let i=0;i<n;i++){t+=1000/60;loop(t);}}');

try {
 storage.set('fabrik.agro.lab.save.v1.sandbox','sandbox-before');storage.set('fabrik.agro.lab.save.v1.campaign','old-before');
 location.search='?modo=carreira';
 const g=await import(entry.href);
 assert.equal(g.gameMode,'campanha');assert.equal(g.AGRO_SAVE_KEY,'fabrik.agro.lab.save.v1.career');
 assert.equal(g.campaign.state().cash,0);assert.equal(g.campaign.state().tractor,false);
 assert.deepEqual(g.campaign.state().fleet,{});
 assert(g.campHome);assert.equal(g.campArrival,'cinematic');
 assert(g.campSites.market&&g.campSites.shop&&g.campSites.mill);
 assert(Math.hypot(g.campSites.market.x-g.campSites.shop.x,g.campSites.market.z-g.campSites.shop.z)>5);
 assert.equal(els.get('labVersion').textContent,'LAB 0.1.126 · CARREIRA');
  assert.equal(g.world.publicRoads.sites.length,0);
  assert(g.world.publicRoads.buildings.every(v=>v===0)&&g.world.grid.every(v=>v===null));
  assert(!g.scene.getObjectByName('ferrum_inc')&&!g.scene.getObjectByName('timber'));
  assert(g.scene.getObjectByName('village_roads').children.every(m=>m.userData.terrain));
  assert(![...(g.demolition?.objects.keys()??[])].some(id=>id.startsWith('empresa:')));

 g.finishArrival();g.frames(4);
 assert.equal(g.campArrival,'house');
 console.log('Carreira: abertura, casa, três estabelecimentos, R$0 e frota vazia');
 const move=q=>Object.assign(g.walk,{x:q.x,z:q.z});
 const find=(root,rx)=>root.children.flatMap(c=>[c,...desc(c)]).find(c=>c.tag==='button'&&rx.test(c.textContent??''));
 function desc(node){return node.children.flatMap(c=>[c,...desc(c)]);}
 const click=rx=>{const b=find(els.get('panelBody'),rx);assert(b&&!b.disabled,'botão habilitado: '+rx);b.onclick();};
 const {localPoint}=await import('../campaign-arrival-001.js');
 els.get('quickMenu').onclick();assert(els.get('farmLinks').hidden,'gestão só depois da cabana');els.get('quickMenu').onclick();
 assert.equal(els.get('careerGuide').hidden,false);
 assert.match(els.get('careerStep').textContent,/Entre na cabana/);
 assert(els.get('careerAction').hidden);
 move(localPoint(g.campHome,.10,-.68));g.campaignWalkStatus();
 assert.equal(els.get('careerAction').textContent,'Pegar ferramentas');assert(!els.get('careerAction').hidden);
 els.get('careerAction').onclick();assert(g.campKit.tools);assert.equal(g.campArrival,'house');
 assert.equal(g.campHomeVisual.getObjectByName('Ferramentas no suporte').visible,false);
 move(localPoint(g.campHome,.54,.78));g.campaignWalkStatus();
 assert.equal(els.get('careerAction').textContent,'Abrir baú e pegar sementes');els.get('careerAction').onclick();
 assert(g.campKit.seeds);assert(g.campHomeVisual.getObjectByName('Tampa articulada').rotation.x< -1);
 assert.equal(g.campHomeVisual.getObjectByName('Sementes de trigo').visible,false);
 assert.equal(g.campArrival,'farm');
 g.campaignWalkStatus();assert.match(els.get('operationTitle').textContent,/Saia da cabana/,'o marcador leva à porta, não através da parede');
 const p=g.farm.get(g.starterId);
 move({x:p.x-1,z:p.z});g.campaignWalkStatus();assert.match(els.get('operationTitle').textContent,/Prepare a terra/);
 for(let n=0;n<2;n++){
  for(const task of ['plow','seed','harvest']){
   if(task==='harvest')for(let i=0;i<150;i++)g.world.advance();
   for(let z=p.z;z<p.z+p.depth;z++)for(let x=p.x;x<p.x+p.width;x++)assert.equal(g.farm.work(p.id,task,x,z,0,1,{hand:true}).changed,1);
  }
  move(g.campSites.mill);g.campaignMill();
  for(let i=0;i<4;i++){click(/Girar a manivela/);g.frames(80);}
  move(g.campSites.market);g.campaignMarket();click(/Vender farinha/);
 }
 assert.equal(g.campaign.state().cash,384);
 move(g.campSites.shop);g.campaignShop();click(/Comprar trator/);assert(g.campaign.state().tractor);
 // Real proximity button and collision at the purchased tractor's outline.
 els.get('panel').close();
 const v=g.walkingVehicles().find(v=>v.id==='compact'&&v.boardable);assert(v,'trator comprado está presente');
 const {findVehicleExit,vehicleCovers}=await import('../vehicle-exit-001.js');
 const near=findVehicleExit('compact',v.pose,g.pedestrianClear);assert(near);
 move(near);g.frames(8);assert.equal(els.get('boardVehicle').hidden,false);
 assert(!g.pedestrianClear(v.pose.x,v.pose.z));
 const yaw=Math.atan2(v.pose.x-near.x,-(v.pose.z-near.z));g.walk.yaw=yaw;
 for(let i=0;i<25;i++)g.moveWalk(.05,new Set(['up']));
 assert(!vehicleCovers('compact',v.pose,g.walk.x,g.walk.z,.17));assert(Math.hypot(g.walk.x-near.x,g.walk.z-near.z)>.05,'caminhada aproximou do veículo antes de bloquear');
 move(near);g.frames(8);els.get('boardVehicle').onclick();assert.equal(g.mode,'compact');assert(!els.get('boardVehicle').hidden);assert.equal(els.get('boardVehicleLabel').textContent,'Sair');
 g.frames(4);assert.match(els.get('careerStep').textContent,/1\/4 · Solte a carretinha/);assert.equal(els.get('careerAction').textContent,'Desengatar carretinha');
 assert(!doc.body.dataset.menuOpen);assert(g.compactHaul.attached);assert(!els.get('quickDetach').hidden);
 const trailerBefore={...g.compactHaul.trailer},cargoBefore=g.compactHaul.cargo;
 g.compactDrive.pose.speed=.8;els.get('quickDetach').onclick();assert(g.compactHaul.attached);assert(!els.get('vehicleQuickNotice').hidden);
 els.get('boardVehicle').onclick();assert.equal(g.mode,'compact','não sai em movimento');
 g.compactDrive.pose.speed=0;g.frames(4);els.get('quickDetach').onclick();assert(!g.compactHaul.attached);
 assert(els.get('quickDetach').hidden);g.frames(4);assert.match(els.get('careerStep').textContent,/2\/4 · Engate o arado/);assert(els.get('careerAction').hidden);assert.deepEqual(g.compactHaul.trailer,trailerBefore);assert.equal(g.compactHaul.cargo,cargoBefore);
 els.get('compactHitch').onclick();assert(g.compactHaul.attached,'engate antigo continua funcional');
 els.get('boardVehicle').onclick();assert.equal(g.mode,'walk');assert(!els.get('boardVehicle').hidden);assert.equal(els.get('boardVehicleLabel').textContent,'Entrar');assert(g.pedestrianClear(g.walk.x,g.walk.z));
 console.log('Porta entra e sai, movimento impede a saída, carretinha desengatada pelo atalho sem perder posição/carga e reengatada; desembarque seguro.');
 // Gestão a pé: estoque, veículos e comércio abrem sem interromper a caminhada.
 els.get('quickMenu').onclick();assert(!els.get('farmLinks').hidden);
 for(const [id,title] of [['linkFields','Meus campos'],['linkStock','Estoque'],['linkFleet','Veículos'],['linkTrade','Comércio']]){
  els.get(id).onclick();assert.equal(els.get('panelTitle').textContent,title);assert.equal(g.mode,'walk');els.get('close').onclick();
 }
 els.get('exit').onclick();assert.equal(g.mode,'map');
 // Localizar um lugar: o aviso aparece com o menu fechado e leva à caminhada.
 els.get('companies').onclick();click(/Mercado Agrícola/);
 assert(!doc.body.dataset.menuOpen&&!els.get('mapNotice').hidden);assert.match(els.get('mapNoticeText').textContent,/destino/);
 els.get('mapNoticeAction').onclick();assert.equal(g.mode,'walk');assert(els.get('mapNotice').hidden);els.get('exit').onclick();
 els.get('save').onclick();assert.match(els.get('mapNoticeText').textContent,/salva/);assert(els.get('mapNoticeAction').hidden);
 g.frames(500);assert(els.get('mapNotice').hidden,'aviso some sozinho');
 els.get('quickMenu').onclick();
 assert.equal(els.get('menuCash').textContent,'R$ 64');assert.equal(els.get('menuFields').textContent,'1');
 assert(els.get('orderInfo').textContent);
 els.get('quickMenu').onclick();els.get('walk').onclick();assert.equal(g.mode,'walk');
 g.campaignCropMenu();click(/Milho/);assert.equal(g.farm.get(p.id).crop,'corn');
 move(g.campSites.market);g.campaignMarket();click(/Aceitar Fubá/);
 assert.equal(g.campaign.state().contracts.corn1,'active');
 g.save();
 const saved=JSON.parse(storage.get(g.AGRO_SAVE_KEY));assert(saved.campaign.tractor&&saved.campaign.contracts.corn1==='active');
 assert.equal(storage.get('fabrik.agro.lab.save.v1.sandbox'),'sandbox-before');assert.equal(storage.get('fabrik.agro.lab.save.v1.campaign'),'old-before');
 const reload=await import(entry.href+'?reload');assert.equal(reload.mode,'walk','a Carreira volta a pé, com objetivo');reload.frames(8);assert(!els.get('careerGuide').hidden&&els.get('careerStep').textContent);els.get('exit').onclick();
 assert(reload.campaign.state().tractor);assert.equal(reload.campaign.state().cash,64);assert.equal(reload.farm.get(reload.starterId).crop,'corn');
 // Use the real two-corner map interaction to mark a second field.
 const oldSites=JSON.stringify(reload.campSites),oldHome=JSON.stringify(reload.campHome);
 const money=reload.campaign.state().cash,bags=reload.farm.bagged();
 let rect;for(let z=85;z<112&&!rect;z++)for(let x=85;x<112&&!rect;x++){
  const r={x,z,width:4,depth:4};if(reload.farm.check(r).ok)rect=r;
 }
 assert(rect,'área livre para novo campo');
 function mark(g,r){
  els.get('panel').close();g.viewAt(r.x+1.5,r.z+1.5,10);g.camera.updateMatrixWorld();els.get('mark').onclick();
  const clickCell=(x,z)=>{const v=new T.Vector3(x,0,z).project(g.camera);g.mapTap({clientX:(v.x+1)*195,clientY:(1-v.y)*360});};
  assert(!els.get('fieldMarkGuide').hidden);clickCell(r.x,r.z);assert.match(els.get('fieldMarkStep').textContent,/2\/2/);assert(g.preview.visible&&g.preview.position.x===r.x&&g.preview.position.z===r.z&&g.preview.scale.x===1,'primeiro canto marcado no terreno');clickCell(r.x+r.width-1,r.z+r.depth-1);
  assert(!els.get('confirm').disabled);assert(!els.get('draft').hidden&&!doc.body.dataset.menuOpen,'confirmar fica fora do menu');els.get('confirm').onclick();
 }
 mark(reload,rect);assert.equal(reload.farm.list().length,2);
 // Com safra plantada, o campo novo não rouba o objetivo; pisar no maduro oferece a troca.
 const newId=reload.starterId;
 {
  const g=reload,q=g.farm.get(newId);
  for(const job of ['plow','seed'])for(let z=q.z;z<q.z+q.depth;z++)for(let x=q.x;x<q.x+q.width;x++)g.farm.work(newId,job,x,z,0,1,{hand:true});
  let extra;for(let z=80;z<120&&!extra;z++)for(let x=80;x<120&&!extra;x++){const r={x,z,width:3,depth:3};if(g.farm.check(r).ok&&[0,1,2].every(d=>g.pedestrianClear(x+d,z+d)))extra=r;}
  assert(extra);mark(g,extra);assert.equal(g.starterId,newId,'objetivo continua na safra em andamento');
  const third=g.farm.list().find(f=>f.id!==newId&&f.id!==p.id).id;
  for(let i=0;i<250;i++)g.world.advance();
  els.get('panel').close();els.get('walk').onclick();
  const at=(x,z)=>{Object.assign(g.walk,{x,z});g.campaignWalkStatus();g.frames(1);};
  at(extra.x+1,extra.z+1);assert.equal(els.get('careerAction').textContent,'Cultivar este campo');els.get('careerAction').onclick();assert.equal(g.starterId,third);
  at(q.x+1,q.z+1);assert.match(els.get('careerStep').textContent,/pronto para colher/);els.get('careerAction').onclick();assert.equal(g.starterId,newId);
  g.frames(2);assert.match(els.get('careerAction').textContent,/^Colher/);
  // Mercado: entrega pronta aparece antes da venda avulsa; o que está zerado some.
  g.campaign.receiveProduct('cornmeal',30);Object.assign(g.walk,{x:g.campSites.market.x+1,z:g.campSites.market.z});g.campaignMarket();
  const names=desc(els.get('panelBody')).filter(c=>c.tag==='button').map(c=>c.textContent);
  assert(names.findIndex(n=>/^Entregar Fubá/.test(n))===0&&names.findIndex(n=>/^Vender fubá/.test(n))>0,names.join(' | '));
  assert(!names.some(n=>/^Vender .*R\$ 0$/.test(n)));
  assert(g.campaign.takeProduct('cornmeal',30));els.get('panel').close();els.get('exit').onclick();
  g.farm.remove(third);for(let z=q.z;z<q.z+q.depth;z++)for(let x=q.x;x<q.x+q.width;x++)g.farm.work(newId,'harvest',x,z,0,1,{hand:true});
  g.farm.takeBags('corn',g.farm.baggedCrops().corn??0);g.farm.takeBags('wheat',(g.farm.baggedCrops().wheat??0));
 }
 assert.notEqual(newId,p.id);assert.equal(reload.farm.get(newId).width,4);
 reload.campaignField(p.id);click(/^Desmarcar campo$/);click(/^Cancelar$/);assert(reload.farm.get(p.id));
 reload.campaignField(p.id);click(/^Desmarcar campo$/);click(/^Desmarcar$/);assert(!reload.farm.get(p.id));assert(!reload.farm.contains(reload.world.idx(p.x,p.z)));
 reload.campaignField(newId);click(/^Desmarcar campo$/);click(/^Desmarcar$/);assert.equal(reload.farm.list().length,0);assert.equal(reload.starterId,0);reload.save();
 const empty=await import(entry.href+'?empty');assert.equal(empty.mode,'walk');els.get('exit').onclick();assert.equal(empty.farm.list().length,0);assert.equal(empty.starterId,0);assert.equal(empty.campaign.state().cash,money);assert.equal(empty.farm.bagged(),bags);assert.equal(JSON.stringify(empty.campSites),oldSites);assert.equal(JSON.stringify(empty.campHome),oldHome);
 mark(empty,rect);assert.equal(empty.farm.list().length,1);assert(empty.starterId>newId);assert.equal(empty.campaign.state().cash,money);
 const planted=empty.farm.get(empty.starterId);
 for(const tool of ['plow','seed'])for(let z=planted.z;z<planted.z+planted.depth;z++)for(let x=planted.x;x<planted.x+planted.width;x++)empty.farm.work(planted.id,tool,x,z,0,1,{hand:true});
 for(let i=0;i<180;i++)empty.world.advance();assert(empty.farm.work(planted.id,'harvest',planted.x,planted.z,0,1,{single:true,offset:0}).changed);assert(empty.farm.unload(planted.id).ok);
 empty.campaignField(planted.id);click(/^Desmarcar campo$/);assert(!find(els.get('panelBody'),/^Desmarcar$/));assert(empty.farm.get(planted.id).stock>0);
 // Real construction UI, screen projection, all four catalogue types, cargo and save.
 els.get('panel').close();if(empty.mode==='walk')els.get('exit').onclick();assert.equal(empty.mode,'map');
 let area;
 for(let z=6;z<180&&!area;z++)for(let x=6;x<180&&!area;x++){
  if([0,1,2,3,4,5,8,9].every(dx=>empty.logisticsFree(empty.world.idx(x+dx,z)))&&[2,3,4].every(dx=>empty.logisticsFree(empty.world.idx(x+dx,z-1))))area={x,z};
 }
 assert(area,'faixa livre para construir logística');
 const {x,z}=area;
 empty.viewAt(x+4,z,15);empty.camera.updateMatrixWorld();
 const tap=(a,b)=>{const v=new T.Vector3(a,0,b).project(empty.camera);empty.mapTap({clientX:(v.x+1)*195,clientY:(1-v.y)*360});};
 const build=(rx,points)=>{els.get('construction').onclick();click(rx);for(const [a,b] of points)tap(a,b);assert(!els.get('logisticsConfirm').disabled,els.get('logisticsNote').textContent);els.get('logisticsConfirm').onclick();els.get('logisticsCancel').onclick();};
 // Sem dinheiro a obra é recusada; com dinheiro, cobra o preço exato.
 const had=empty.campaign.state().cash;if(had)assert(empty.campaign.spendCash(had));
 els.get('construction').onclick();click(/^Divisor · R\$ 20/);tap(x+2,z);assert(els.get('logisticsConfirm').disabled);assert.match(els.get('logisticsNote').textContent,/Faltam R\$ 20/);
 els.get('logisticsConfirm').onclick();assert.equal(empty.logistics.nodes.size,0);els.get('logisticsCancel').onclick();
 const funds=had+2000;empty.campaign.receiveBonus(funds);
 build(/^Esteira comum/,[[x,z],[x+1,z]]);build(/^Divisor/,[[x+2,z]]);
 build(/^Esteira comum/,[[x+3,z]]);build(/^Esteira comum/,[[x+3,z-1]]);
 build(/^Combinador/,[[x+4,z]]);build(/^Esteira subterrânea/,[[x+5,z],[x+8,z]]);
 build(/^Esteira comum/,[[x+9,z]]);
 assert.equal(empty.logistics.nodes.size,9);
 assert.equal(empty.campaign.state().cash,funds-90,'cinco esteiras, divisor, combinador e um par subterrâneo');
 assert(!empty.farm.check({x,z,width:1,depth:1}).ok);
 const harvested=empty.farm.collect(planted.id);assert(harvested.ok);
 const deliveredCrop=planted.crop,label=({wheat:'Trigo',corn:'Milho',canola:'Canola'})[deliveredCrop],stock=empty.farm.baggedCrops()[deliveredCrop]??0;assert(stock>0);
 tap(x,z);click(new RegExp('^Colocar 1 '+label));els.get('panel').close();assert.equal(empty.farm.baggedCrops()[deliveredCrop],stock-1);
 for(let t=0;t<30;t++)empty.logistics.step();
 assert.equal(empty.logistics.at(empty.world.idx(x+9,z)).item,deliveredCrop);
 empty.save();
 const withCargo=await import(entry.href+'?logistics');els.get('exit').onclick();
 assert.equal(withCargo.logistics.at(withCargo.world.idx(x+9,z)).item,deliveredCrop);
 assert.equal(withCargo.logistics.nodes.size,9);
 withCargo.viewAt(x+4,z,15);withCargo.camera.updateMatrixWorld();
 const v2=new T.Vector3(x+9,0,z).project(withCargo.camera);withCargo.mapTap({clientX:(v2.x+1)*195,clientY:(1-v2.y)*360});click(new RegExp('^Recolher '+label));
 assert.equal(withCargo.farm.baggedCrops()[deliveredCrop],stock);
 click(/^Remover a peça/);assert(!withCargo.logistics.at(withCargo.world.idx(x+9,z)));
 assert(!withCargo.world.agroSolids.has(withCargo.world.idx(x+9,z)));
 console.log('Logística: catálogo, prévia, construção das quatro peças, grão transportado e recuperado após reabrir, remoção libera célula.');
 // Automatic mill and press are placed through the same actual map UI.
 let pad;for(let b=6;b<180&&!pad;b++)for(let a=6;a<180&&!pad;a++)if([0,1,2,3,4].every(d=>withCargo.logisticsFree(withCargo.world.idx(a+d,b)))&&[0,1].every(d=>withCargo.logisticsFree(withCargo.world.idx(a+d,b+2))))pad={x:a,z:b};
 assert(pad);
 withCargo.viewAt(pad.x+2,pad.z+1,12);withCargo.camera.updateMatrixWorld();
 const point=(a,b)=>{const v=new T.Vector3(a,0,b).project(withCargo.camera);withCargo.mapTap({clientX:(v.x+1)*195,clientY:(1-v.y)*360});};
 const construct=(rx,points)=>{els.get('panel').close();els.get('construction').onclick();click(rx);for(const [a,b] of points)point(a,b);assert(!els.get('logisticsConfirm').disabled,els.get('logisticsNote').textContent);els.get('logisticsConfirm').onclick();els.get('logisticsCancel').onclick();};
 construct(/^Esteira comum/,[[pad.x,pad.z]]);
 construct(/^Moenda/,[[pad.x+1,pad.z]]);
 construct(/^Esteira comum/,[[pad.x+3,pad.z],[pad.x+4,pad.z]]);
 construct(/^Prensa/,[[pad.x,pad.z+2]]);
 const item=deliveredCrop==='wheat'?'flour':'cornmeal',itemName=deliveredCrop==='wheat'?'Farinha de trigo':'Fubá';
 if(deliveredCrop==='corn'){point(pad.x+1,pad.z);click(/^Produzir Fubá/);els.get('panel').close();}
 const initialProduct=withCargo.campaign.productStock(item);
 point(pad.x,pad.z);click(new RegExp('^Colocar 1 '+label));els.get('panel').close();
 for(let j=0;j<320;j++)withCargo.frames(1);
 const outputCell=withCargo.world.idx(pad.x+4,pad.z);
 assert.equal(withCargo.logistics.at(outputCell).item,item,'moenda devolveu produto pela esteira');
 withCargo.save();
 const processed=await import(entry.href+'?processed');els.get('exit').onclick();
 assert.equal(processed.logistics.at(outputCell).item,item);
 processed.viewAt(pad.x+2,pad.z+1,12);processed.camera.updateMatrixWorld();
 const v3=new T.Vector3(pad.x+4,0,pad.z).project(processed.camera);processed.mapTap({clientX:(v3.x+1)*195,clientY:(1-v3.y)*360});
 click(new RegExp('^Recolher '+itemName));
 assert.equal(processed.campaign.productStock(item),initialProduct+1);
 assert.equal(processed.logistics.at(outputCell).item,null);
 console.log('Moenda e prensa construídas no jogo; grão real entra pela esteira, farinha sai e persiste, recolhimento soma ao inventário comercial.');
 // Complete batch flow from the new silo through processing to storage.
 const current=processed.farm.get(processed.starterId);
 for(let b=current.z;b<current.z+current.depth;b++)for(let a=current.x;a<current.x+current.width;a++)processed.farm.work(current.id,'harvest',a,b,0,1,{hand:true});
 const grain=processed.farm.baggedCrops()[deliveredCrop]??0;assert(grain>1);
 let siloPad;
 for(let b=6;b<180&&!siloPad;b++)for(let a=6;a<180&&!siloPad;a++)if(Array.from({length:8},(_,d)=>d).every(d=>processed.logisticsFree(processed.world.idx(a+d,b)))&&[0,1].every(d=>processed.logisticsFree(processed.world.idx(a+d,b-1))))siloPad={x:a,z:b};
 assert(siloPad);processed.viewAt(siloPad.x+3.5,siloPad.z,16);processed.camera.updateMatrixWorld();
 const selectAt=(a,b)=>{const v=new T.Vector3(a,0,b).project(processed.camera);processed.mapTap({clientX:(v.x+1)*195,clientY:(1-v.y)*360});};
 const make=(rx,points)=>{els.get('panel').close();els.get('construction').onclick();click(rx);for(const [a,b] of points)selectAt(a,b);assert(!els.get('logisticsConfirm').disabled,els.get('logisticsNote').textContent);els.get('logisticsConfirm').onclick();els.get('logisticsCancel').onclick();};
 const sx=siloPad.x,sz=siloPad.z;
 make(/^Silo agrícola/,[[sx,sz]]);make(/^Esteira comum/,[[sx+2,sz]]);make(/^Moenda/,[[sx+3,sz]]);
 make(/^Esteira comum/,[[sx+5,sz]]);make(/^Depósito logístico/,[[sx+6,sz]]);
 if(deliveredCrop==='corn'){selectAt(sx+3,sz);click(/^Produzir Fubá/);els.get('panel').close();}
 const source=processed.world.idx(sx,sz),dest=processed.world.idx(sx+6,sz);
 selectAt(sx+6,sz);click(/^Pausar saída/);els.get('panel').close();
 selectAt(sx,sz);click(/^Pausar saída/);click(new RegExp('^Guardar '+grain+' '+label));
 assert.equal(processed.logistics.storageInfo(source).total,grain);
 for(let t=0;t<5;t++)processed.logistics.step();assert.equal(processed.logistics.storageInfo(source).total,grain);
 const filter=els.get('panelBody').children.flatMap(c=>[c,...desc(c)]).find(c=>c.tag==='select');assert(filter);
 filter.value=deliveredCrop;filter.onchange();click(/^Ativar saída/);els.get('panel').close();
 for(let t=0;t<300;t++)processed.logistics.step();
 assert.equal(processed.logistics.storageInfo(source).total,0);assert.equal(processed.logistics.storageInfo(dest).stock[item],grain);
 processed.save();
 const storageReopen=await import(entry.href+'?silo-depot');els.get('exit').onclick();assert.equal(storageReopen.logistics.storageInfo(dest).stock[item],grain);
 {
  // Mover e girar pelo painel, sobre vegetação que nasceu na célula vizinha, sem perder o estoque.
  const g=storageReopen,W=g.world,tap=(a,b)=>{g.viewAt(a,b,12);g.camera.updateMatrixWorld();const v=new T.Vector3(a,0,b).project(g.camera);g.mapTap({clientX:(v.x+1)*195,clientY:(1-v.y)*360});};
  let spot;
  for(let b=8;b<180&&!spot;b++)for(let a=8;a<180&&!spot;a++){
   if(![[0,0],[0,1]].every(([u,v])=>g.logisticsFree(W.idx(a+u,b+v))))continue;
   for(const [u,v] of [[-1,0],[-1,1],[1,0],[1,1]]){const q=g.env.groundCoverAt(W.idx(a+u,b+v));if(q?.visible&&Math.abs(q.x-a)<.72){spot={a,b,i:W.idx(a+u,b+v)};break;}}
  }
  assert(spot,'vegetação vizinha encostada na obra');
  const goTo=(from,to,turns)=>{
   els.get('panel').close();tap(...from);click(/^Mover ou girar$/);assert(els.get('logisticsConfirm').disabled,'sem mudança não há o que aplicar');
   for(let k=0;k<turns;k++)els.get('logisticsRotate').onclick();tap(...to);
   assert(!els.get('logisticsConfirm').disabled,els.get('logisticsNote').textContent);els.get('logisticsConfirm').onclick();els.get('logisticsCancel').onclick();
  };
  goTo([sx+6,sz],[spot.a,spot.b],1);
  assert.equal(g.logistics.storageInfo(W.idx(spot.a,spot.b+1)).stock[item],grain);assert(!g.logistics.exists(dest));
  assert(!g.env.groundCoverAt(spot.i).visible,'a planta encostada some sob a estrutura');
  goTo([spot.a,spot.b],[sx+6,sz],3);
  assert(g.env.groundCoverAt(spot.i).visible,'a planta volta quando a estrutura sai');assert.equal(g.logistics.storageInfo(dest).stock[item],grain);
  els.get('construction').onclick();click(/^Mover ou girar estrutura/);tap(sx+6,sz);assert.match(els.get('logisticsKind').textContent,/^Mover · Depósito/);els.get('logisticsCancel').onclick();
  console.log('Mover e girar: depósito leva o estoque, limpa a vegetação encostada e volta ao lugar.');
 }
 storageReopen.viewAt(sx+3.5,sz,16);storageReopen.camera.updateMatrixWorld();
 const v4=new T.Vector3(sx+6,0,sz).project(storageReopen.camera);
 storageReopen.mapTap({clientX:(v4.x+1)*195,clientY:(1-v4.y)*360});
 const beforeWithdrawal=storageReopen.campaign.productStock(item);click(new RegExp('^Retirar '+grain+' '+itemName));
 assert.equal(storageReopen.campaign.productStock(item),beforeWithdrawal+grain);assert.equal(storageReopen.logistics.storageInfo(dest).total,0);
 console.log('Silo recebe lote do inventário, pausa e filtro funcionam; moenda processa toda a carga, depósito recebe pela esteira e preserva estoque ao reabrir.');


 assert.equal(storage.get('fabrik.agro.lab.save.v1.sandbox'),'sandbox-before');
 console.log('Carreira: demarcar dois cantos, remover campo inicial e restante, reabrir sem campo, recriar e preservar dinheiro, inventário, cabana e comércio.');
 console.log('Carreira: duas safras, moagem, duas vendas presenciais, compra do trator, milho, missão e reabertura; saves antigos intactos.');
} finally {unlinkSync(entry);}
