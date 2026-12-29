// Apoio aos testes do treinamento: uma fábrica como a do fim de C05 e um jogador simulado.
// O jogador só usa ações reais do núcleo: coletar, vender, comprar, construir, abastecer e transferir.
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../../fabrik-regiao-043.js';
import {createVillageRoads} from '../../village-roads-001.js';
import {trainingScript,scriptFor,forDevice} from '../../training-script-001.js';
import {trainingTasks} from '../../training-002.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../../save-transfer-001.js';
import {createTraining} from '../../training-engine-001.js';
import {createGuide} from '../../guide-positions-001.js';
import {createAutonomy} from '../../training-autonomy-001.js';
import {createLines} from '../../training-lines-001.js';

// progression:false: contratos abertos desde o início. partida-integral.mjs joga com a regra real.
export const make=(state,extra={})=>createFabrik3DCore({progression:false,upkeep:'advanced',empty:true,size:192,state,roadPlanner:createVillageRoads,...extra});
export const copy=x=>JSON.parse(JSON.stringify(x));
export const by=id=>trainingScript.steps.find(s=>s.id===id);
export const chapter=n=>trainingScript.steps.filter(s=>s.chapter===n);
export const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
export const ticks=(c,n)=>{while(n--)c.tick();};
// Fabrica à mão n lotes e espera a bancada.
export const craft=(c,k,n=1)=>{const r=c.craftHand(k,n);assert(r.ok,k+': '+r.reason);for(let g=0;c.benchStatus();g++){assert(g<20000);c.tick();}};
export const engine=(c,saved,n=19)=>createTraining({...scriptFor(c),saved,legacyIndex:n});
export const said=(s,w,d='touch')=>forDevice(typeof s.prompt==='function'?s.prompt(w):s.quick,d);
const idle=()=>({tool:'inspect',screen:null,open:null,machine:null,visiting:false,position:null,mark:null,pending:null,selectedType:null,selected:null,withdrawn:{},exportOff:null,read:null,item:null,below:.9,company:null,stateRead:false,tab:'sell',saved:0,located:null});

// Mundo com a visão que a interface entrega ao roteiro.
export function world(c=make(),guide=createGuide()){
 const lines=createLines(guide),v=idle(),autonomy=createAutonomy();
 const w={core:c,pan:true,zoom:true,autonomy,get view(){const l=lines.get(c);return {...v,near:v.company==='ferrum',lines:l,spot:v.spot??null,get auto(){return autonomy.view(c);}};}};
 return {c,w,v,guide,L:()=>lines.get(c),D:()=>lines.get(c).depot,back(){Object.assign(v,idle());}};
}
// Fim de C05: linha de ferro ligada e depósito na faixa da TIMBER. Só o começo é dado; o resto é jogado.
export function factory({planB=false,tries=300,cash=0,shared=false}={}){
 for(let n=0;n<tries;n++){
  const guide=createGuide(),c=make(),plan=guide.get(c);if(!plan?.mine||!!plan.route===planB)continue;
  const s=world(c,guide);c.kit.furnace=c.kit.mine=1;Object.assign(c.inv,{wood:300,plate:300,coal:60});
  assert(c.build('furnace',plan.furnace.x,plan.furnace.z,plan.furnace.dir).ok);
  const m=s.L().spot;assert(c.build('mine',m.x,m.z,m.dir).ok);assert(c.buildBeltPath(s.L().feed.path,0).ok);
  if(!!s.L().route===planB)continue;
  if(planB){const d=s.L().place;assert(c.build('storage',d.x,d.z,d.dir).ok);assert(c.buildBeltPath(s.L().store.path,0).ok);}
  else assert(c.buildBeltPath(s.L().sale.path,0).ok);
  const p=s.D().place;if(!p)continue; // raro: Expedição sem faixa livre; em jogo vale qualquer lugar
  assert(c.build('storage',p.x,p.z,p.dir).ok);
  if(!s.L().plant.arm.depotPlace)continue; // raro: sem lado livre para o braço de C09
  if(s.L().timber?.linked)continue; // a faixa da TIMBER já aproveitaria a linha do ferro
  // Faixa que termina na última esteira do ferro: com as vendas pausadas pelo teste, o ferro parado seguraria as tábuas.
  if(!shared&&!planB&&s.L().timber?.path?.slice(1,-1).some(q=>s.L().sale.path.some(r=>r.x===q.x&&r.z===q.z)))continue;
  assert(c.feed(m.x,m.z,'coal',20));assert(c.feed(plan.furnace.x,plan.furnace.z,'coal',20));
  Object.assign(c.inv,{wood:0,plate:0,coal:0});if(cash)grant(c,cash);
  ticks(c,120);return s;
 }
 assert.fail('nenhum mapa '+(planB?'sem':'com')+' rota');
}
// Dinheiro de teste, por um save: o jogo não tem como conceder.
export function grant(c,cash){const s=c.exportState();s.cash+=cash;c.restoreState?.(s);if(!c.restoreState)throw Error('sem restore');}
export const reload=(c,t)=>{
 const state={schema:1,savedAt:1,camera:{position:[110,20,110],target:[96,0,96]},core:c.exportState(),trainingStep:t.legacy,trainingPan:true,trainingZoom:true,training:t.save()};
 const r=parseSaveFile(serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.122'})),{trainingTaskCount:trainingTasks.length,createCore:createFabrik3DCore});assert(r.ok,r.error);
 return state;
};
export function player(s){
 const {c,v}=s,at=i=>c.coords(i);
 const p={
  open:(i,type)=>Object.assign(v,{screen:'machine',machine:type??c.grid[i].type,open:i}),
  stand:i=>Object.assign(v,{visiting:true,position:at(i),company:null}),
  collect(k,n){for(let j=0;j<n;j++){const d=c.deposits.find(d=>d.k===k&&d.n&&d.cells.some(i=>c.unlocked(i)&&!c.grid[i]));assert(d,'jazida de '+k);const q=at(d.cells.find(i=>c.unlocked(i)&&!c.grid[i]));assert(c.collect(q.x,q.z).ok);if(j%4===3)c.tick();}},
  need(k,n){if((c.inv[k]||0)<n)p.collect(k,n-c.inv[k]);},
  // Reabastece tudo o que queima carvão e está ligado à linha.
  refuel(){for(const [i,m] of c.grid.entries())if(m&&['mine','furnace','assembler','forest','saw'].includes(m.type)&&c.unlocked(i)&&(m.buf?.coal||0)<8&&!m.idleTest){p.need('coal',12);const q=at(i);c.feed(q.x,q.z,'coal',12);}},
  wait(n){for(let i=0;i<n;i+=50){p.refuel();ticks(c,50);}},
  // Ferro da própria linha: da esteira, da saída da fornalha ou do depósito do plano B.
  plates(n){
   const l=s.L();
   for(let g=0;g<600&&c.inv.plate<n;g++){
    if(!(g%10))p.refuel();ticks(c,4);
    if(l.furnace!==null){const q=at(l.furnace);if(c.grid[l.furnace].out?.plate)c.collect(q.x,q.z);}
    for(const i of [l.store?.target].filter(i=>i!=null)){const q=at(i),n=c.grid[i]?.stock?.plate||0;if(n)c.transferStorage(q.x,q.z,'plate',n,true,{position:q});}
    for(const q of l.sale?.path?.slice(1,-1)||[]){if(c.inv.plate>=n)break;if(c.grid[c.idx(q.x,q.z)]?.item==='plate')c.collect(q.x,q.z);}
   }
   assert(c.inv.plate>=n,'ferro da linha: '+c.inv.plate+'/'+n);
  },
  door(key){const m=c.companySpot(key);if(c.companyTrade(key,m).near)return m;for(let z=Math.floor(m.z)-12;z<m.z+12;z++)for(let x=Math.floor(m.x)-12;x<m.x+12;x++)if(c.companyTrade(key,{x,z}).near)return {x,z};throw Error('sem acesso a '+key);},
  visit(key){Object.assign(v,{visiting:true,position:p.door(key),company:key,screen:key==='timber'?'yard':key,tab:'buy'});return v.position;},
  sell(key,k,n){const r=c.sellToCompany(key,k,n,p.visit(key));assert(r.ok,r.reason);},
  // Espera a renda da linha; no plano B, vende na FERRUM o que foi para o depósito.
  earn(goal){for(let g=0;c.getCash()<goal;g++){assert(g<400,'dinheiro parado em '+c.getCash()+' de '+goal);p.wait(150);const l=s.L();if(!l.sale?.linked&&l.store){p.plates(1);p.sell('ferrum','plate',c.inv.plate);}}s.back();},
  buy(key,k,n=1){p.earn(c.companyPrice(key,k,n));const r=c.buyFromCompany(key,k,n,p.visit(key));assert(r.ok,k+': '+r.reason);},
  store(i,k,n){const q=at(i);p.stand(i);return c.transferStorage(q.x,q.z,k,n,false,{position:q});},
  load(i,list){const q=at(i);for(const [k,n] of Object.entries(list)){p.need(k,0);assert(c.feed(q.x,q.z,k,n),'abastecer '+k);}},
  // Espera e recolhe da máquina até somar n produtos coletados (ou, com only, até ter um em mãos).
  gather(i,k,n,only){const q=at(i),got=()=>only?c.inv[k]||0:c.counters().collected[k]||0;for(let g=0;got()<n;g++){assert(g<300,'sem '+k+': '+c.grid[i].status);ticks(c,2);if(c.grid[i].out?.[k])c.collect(q.x,q.z);}},
  recipe(i,k){const q=at(i);assert(c.setRecipe(q.x,q.z,k));},
  build(type,q){const r=c.build(type,q.x,q.z,q.dir??0);assert(r.ok,type+': '+r.reason);return c.idx(q.x,q.z);},
 };
 return p;
}
// O que o jogador faz em cada etapa. A etapa tem de terminar só com isso.
export const actions={
 'C06-01':(s)=>{s.v.screen='yard';},
 'C06-02':(s)=>{s.v.read='reward';},
 'C06-03':({c})=>assert(c.acceptFirstTimberOrder()),
 'C06-04':(s,p)=>{s.back();p.need('wood',7);},
 'C06-05':({c})=>{craft(c,'plank',5);},
 'C06-06':({c,L},p)=>{p.plates(2);p.need('wood',2);assert(c.buildBeltPath(L().timber.path,0).ok);},
 'C06-07':(s,p)=>{p.stand(s.D().store);p.open(s.D().store);},
 'C06-08':(s,p)=>assert.equal(p.store(s.D().store,'plank',10),10),
 'C06-09':({c,D})=>{const q=c.coords(D().store);assert(c.setStorageExport(q.x,q.z,true));},
 'C06-10':(s,p)=>{s.back();p.wait(300);},
 'C06-11':(s)=>Object.assign(s.v,{screen:'contractHistory',item:'timber'}),
 'C06-12':(s,p)=>{s.back();p.plates(5);assert(p.store(s.D().store,'plate',5));p.wait(100);},
 'C07-01':(s)=>{s.v.screen='condition';},
 'C07-02':(s,p,t)=>{s.v.below=1;assert.match(said(t.step,s.w),/Ver/);s.back();p.open(s.L().furnace);},
 'C07-03':(s)=>{s.v.read='kits';},
 'C07-04':(s,p)=>{s.back();p.need('iron',12);p.need('wood',4);},
 'C07-05':({c})=>assert(c.craftKit('mechanicalKit').ok),
 'C07-06':(s,p)=>{p.open(s.L().furnace);assert(s.c.maintenance.order([s.L().furnace],{mode:'manual'}).ok);},
 'C07-08':(s)=>{s.c.maintenance.setWorker(true);for(let g=0;s.c.maintenance.orders().length;g++){assert(g<800);s.c.tick();}},
 'C07-09':(s,p)=>{p.open(s.L().furnace);},
 'C07-10':(s,p)=>{s.c.maintenance.setWorker(null);s.back();p.refuel();ticks(s.c,30);},
 'C08-01':({c},p)=>{p.plates(2);craft(c,'gear');},
 'C08-02':(s)=>Object.assign(s.v,{screen:'market',item:'gear'}),
 'C08-03':(s,p)=>{s.back();p.earn(s.c.companyPrice('vertice','assembler',1));},
 'C08-04':(s,p)=>p.buy('vertice','assembler'),
 'C08-05':(s,p)=>{s.back();p.build('assembler',s.L().plant.gear.place);},
 'C08-06':(s,p)=>{p.open(s.L().plant.gear.index);},
 'C08-07':(s,p)=>{s.back();p.plates(12);p.need('coal',3);p.load(s.L().plant.gear.index,{plate:12,coal:3});},
 'C08-08':(s,p)=>p.gather(s.L().plant.gear.index,'gear',6),
 'C08-09':(s,p)=>p.recipe(s.L().plant.gear.index,'mechanicalKit'),
 'C08-10':(s,p)=>{const i=s.L().plant.gear.index;p.plates(1);p.need('coal',1);p.load(i,{plate:1,gear:1,coal:1});p.gather(i,'mechanicalKit',10);},
 'C08-11':(s,p)=>p.recipe(s.L().plant.gear.index,'gear'),
 'C08-12':(s,p)=>{const {c}=s,l=s.L().plant.gear.line,i=s.L().plant.gear.index;assert.notEqual(l.belt,null);assert(c.removeAt(l.x,l.z).ok);assert.equal(s.L().plant.gear.line.belt,null);const r=c.moveAt?c.moveAt(i,l.x,l.z,l.dir,false):c.move(i,l.x,l.z,l.dir,false);assert(r.ok,r.reason);},
 'C08-13':(s,p)=>{const i=s.L().plant.gear.index;p.need('coal',20);p.load(i,{coal:20});},
 'C08-14':(s,p)=>{if(s.L().plant.gear.inLine){p.wait(300);return;}const i=s.L().plant.gear.index;s.back();p.plates(2);p.load(i,{plate:2});p.gather(i,'gear',1,true);if(!s.L().timber.linked){const path=s.L().timber.path;p.plates(path.length);p.need('wood',path.length);assert(s.c.buildBeltPath(path,0).ok);}assert(p.store(s.D().store,'gear',1));const q=s.c.coords(s.D().store);s.c.setStorageExport(q.x,q.z,true);ticks(s.c,80);},
 'C09-01':(s,p)=>p.earn(s.c.companyPrice('infin','generator',1)),
 'C09-02':(s,p)=>p.buy('infin','generator'),
 'C09-03':(s,p)=>p.buy('vertice','inserter'),
 'C09-04':(s,p)=>{if(!s.L().plant.power.byHand)p.buy('ferrum','mine');p.buy('ferrum','furnace');},
 'C09-05':(s,p)=>{s.back();p.need('wood',4);p.build('storage',s.L().plant.arm.depotPlace);},
 'C09-06':(s,p)=>p.build('inserter',s.L().plant.arm.armPlace),
 'C09-07':(s,p)=>{p.need('coal',40);assert.equal(p.store(s.L().plant.arm.depot,'coal',40),40);},
 'C09-08':(s,p)=>{s.back();const i=s.L().plant.arm.arm;assert.equal(s.c.grid[i].status,'Sem conexão');p.open(i);s.v.stateRead=true;},
 'C09-09':(s,p)=>{s.back();p.build('generator',s.L().plant.power.place);},
 'C09-10':(s,p)=>{const i=p.build('mine',s.L().plant.power.minePlace);p.need('coal',5);p.load(i,{coal:5});},
 'C09-11':(s,p)=>{const {c}=s,n=s.L().coal.path.filter(q=>!c.grid[c.idx(q.x,q.z)]).length;p.plates(n);p.need('wood',n);assert(c.buildBeltPath(s.L().coal.path,0).ok);},
 'C09-12':(s,p)=>{const P=s.L().plant.power;if(P.byHand){p.need('coal',20);p.load(P.generator,{coal:20});}p.wait(100);p.open(P.generator);},
 'C09-13':(s)=>{s.back();const q=s.L().plant.poles.list[0];s.v.pending={type:'pole',x:q.x,z:q.z,dir:0,reason:'Materiais insuficientes'};},
 'C09-14':(s,p)=>{s.back();const i=p.build('furnace',s.L().plant.copper.place);p.recipe(i,'cuplate');},
 'C09-15':(s,p)=>{const i=s.L().plant.copper.index,n=s.L().plant.poles.list.length;for(let done=0;done<n;done+=6){const k=Math.min(6,n-done);p.need('copper',k);p.need('coal',2);p.load(i,{copper:k,coal:2});p.gather(i,'cuplate',(s.c.counters().collected.cuplate||0)+k);}},
 'C09-16':(s)=>{craft(s.c,'wire',s.L().plant.poles.list.length);},
 'C09-17':(s,p)=>p.plates(2*s.L().plant.poles.list.length),
 'C09-18':(s,p)=>{for(let g=0;!s.L().plant.poles.linked;g++){assert(g<12);p.build('pole',s.L().plant.poles.list[0]);}},
 'C09-19':(s,p)=>{for(let g=0;!(s.c.grid[s.L().plant.arm.arm].transferTick>=0);g++){assert(g<40,s.c.grid[s.L().plant.arm.arm].status);const P=s.L().plant.power,m=s.c.grid[P.mine??P.generator];if(!m.buf.coal){p.need('coal',5);p.load(P.mine??P.generator,{coal:5});}ticks(s.c,30);}},
 'C09-20':(s)=>{s.v.screen='power';},
 'C09-21':(s)=>{s.back();const q=s.c.coords(s.L().plant.power.generator);assert(s.c.setGeneratorOn(q.x,q.z,false));ticks(s.c,3);},
 'C09-22':(s)=>{s.v.screen='power';},
 'C09-23':(s)=>{s.back();const q=s.c.coords(s.L().plant.power.generator);assert(s.c.setGeneratorOn(q.x,q.z,true));ticks(s.c,12);},
 'C10-01':(s)=>{s.back();s.v.screen='yard';},
 'C10-02':(s)=>{s.v.read='reputation';},
 'C10-03':(s,p)=>{p.visit('atlas');s.v.read='industrialStorage';},
 'C10-04':(s)=>s.back()||Object.assign(s.v,{screen:'guide',item:'laboratory'}),
 'C10-05':(s)=>Object.assign(s.v,{screen:'regions',item:'4'}),
 'C10-06':(s)=>{s.v.item='3';},
 'C10-07':(s,p)=>p.earn(s.c.regionPrice(3)),
 'C10-08':(s)=>assert(s.c.unlockRegion(3).ok),
 'C10-09':(s)=>{const {c}=s;for(let g=0;!c.lumberOrder().offer;g++){assert(g<3000);c.tick();}s.v.screen='yard';assert(c.acceptLumberOrder(c.lumberOrder().offer.serial));},
 'C10-10':(s,p,t)=>{s.back();const n=t.goal(s.w),k=s.c.lumberOrder().contracts[0].product,crate=k==='crate',lots=crate?n*2:Math.ceil(n/2);p.need('wood',lots);craft(s.c,'plank',lots);if(crate)craft(s.c,'crate',n);},
 'C10-11':(s,p)=>{const a=s.c.lumberOrder().contracts[0],cash=s.c.getCash();assert(s.c.deliverToCompany('timber',Math.min(s.c.inv[a.product],a.quantity-a.delivered),p.visit('timber')).ok);assert(s.c.getCash()>cash);},
 'C10-12':(s)=>{s.v.read='reward';},
 // C11: linha de cobre refinado, como na simulação econômica do documento 11.
 'C11-01':(s,p,t)=>{const {c}=s;p.buy('ferrum','mine');p.buy('ferrum','furnace');const n=secondLine(c);assert(n,'lugar para a segunda linha');s.second=n;
  p.need('wood',8);p.plates(4);const m=p.build('mine',n.mine),f=p.build('furnace',n.furnace);p.recipe(f,'cuplate');p.build('storage',n.store);
  assert(c.buildBeltPath(n.feed,0).ok);assert(c.buildBeltPath(n.sale,0).ok);p.need('coal',40);p.load(m,{coal:20});p.load(f,{coal:20});
  for(let g=0;!c.grid[c.idx(n.store.x,n.store.z)].stock.cuplate;g++){assert(g<300);ticks(c,2);s.w.autonomy.observe(c);}},
 'C11-02':(s,p)=>{for(let g=0;g<60&&s.w.view.auto.held<180;g++){if(g%10===0)p.refuel();ticks(s.c,10);s.w.autonomy.observe(s.c);}},
 'C11-03':(s,p)=>{const {c}=s,g=s.L().plant.power.generator,G=c.coords(g);p.buy('vertice','inserter');if((c.grid[g].buf.coal||0)<10){p.need('coal',15);p.load(g,{coal:15});}
  // Braço entre dois depósitos novos, na área que a rede já cobre.
  const n=armSpot(c);assert(n,'lugar para o braço');p.need('wood',8);const from=p.build('storage',n.from),i=p.build('inserter',n.arm);p.build('storage',n.to);
  p.need('coal',20);p.store(from,'coal',20);for(let g=0;!s.w.view.auto.power;g++){assert(g<100,c.grid[i].status);ticks(c,5);p.refuel();s.w.autonomy.observe(c);}},
 'C11-04':(s,p)=>{const {c}=s,i=c.idx(s.second.store.x,s.second.store.z);s.back();const n=c.transferStorage(s.second.store.x,s.second.store.z,'cuplate',c.grid[i].stock.cuplate,true,{position:s.second.store});assert(n);p.sell('ferrum','cuplate',n);ticks(c,10);},
 'C11-05':(s,p)=>{const {c}=s,f=c.idx(s.second.furnace.x,s.second.furnace.z);s.back();s.w.autonomy.observe(c,true);for(let g=0;c.grid[f].status!=='Sem combustível';g++){assert(g<800);ticks(c,5);s.w.autonomy.observe(c,true);if(c.grid[f].buf.coal)c.grid[f].buf.coal=0;}
  ticks(c,30);s.w.autonomy.observe(c,true);assert(s.w.view.auto.stopped);p.need('coal',10);p.load(f,{coal:10});ticks(c,10);s.w.autonomy.observe(c,true);},
 'C11-06':(s)=>{s.v.read='saved';},
 'C11-07':(s)=>{s.v.screen='center';},
};
// Mineradora, fornalha e depósito em linha reta sobre uma jazida de cobre.
export function secondLine(c,k='copper'){
 for(const d of c.deposits.filter(d=>d.k===k&&d.n&&d.cells.every(i=>c.unlocked(i))))for(const i of d.cells){const p=c.coords(i);for(const [ox,oz] of [[0,0],[-1,0],[0,-1],[-1,-1]])for(let dir=0;dir<4;dir++){
  const m={x:p.x+ox,z:p.z+oz,dir},pl=c.plan('mine',m.x,m.z,dir);if(!pl.ok||c.deposits[pl.depositId].k!==k)continue;
  const o=dir===0?{x:m.x+1,z:m.z}:dir===1?{x:m.x,z:m.z+1}:{x:m.x,z:m.z},g=n=>({x:o.x+dirs[dir][0]*n,z:o.z+dirs[dir][1]*n,dir});
  if(![1,2,4,5].every(n=>c.plan('belt',g(n).x,g(n).z,dir,false,-2).ok)||!c.plan('furnace',g(3).x,g(3).z,dir).ok||!c.plan('storage',g(6).x,g(6).z,dir,false,-2).ok)continue;
  return {mine:m,furnace:g(3),store:g(6),feed:[o,g(1),g(2),g(3)],sale:[g(3),g(4),g(5),g(6)]};}}
 return null;
}
// Três células livres em linha, com a do meio na área de um poste ou gerador.
export function armSpot(c){
 for(const [i,m] of c.grid.entries()){
  if(!['pole','generator'].includes(m?.type)||!c.unlocked(i))continue;const q=c.coords(i);
  for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++)for(let d=0;d<4;d++){
   const g=n=>({x:q.x+x+n*dirs[d][0],z:q.z+z+n*dirs[d][1],dir:d});
   if([-1,0,1].every(n=>c.plan('storage',g(n).x,g(n).z,d,false,-2).ok))return {from:g(-1),arm:g(0),to:g(1)};
  }
 }
 return null;
}
// Joga até sair do capítulo. each: conferência extra a cada etapa.
export function playChapter(s,t,n,each=()=>{}){
 const p=player(s),seen=[];
 if(n===11)s.w.autonomy.observe(s.c);t.update(s.w);
 for(let g=0;t.step?.chapter===n;g++){
  assert(g<60,'preso em '+t.id);const id=t.id;each(t,s);seen.push(id);
  assert(actions[id],'sem ação para '+id);actions[id](s,p,t);if(n===11)s.w.autonomy.observe(s.c,t.id==='C11-05');t.update(s.w);
  assert.notEqual(t.id,id,id+' não terminou · '+said(t.step??by(id),s.w));
  s.v.read=null;s.v.withdrawn={};s.v.stateRead=false;
 }
 return seen;
}
// Textos curtos e sem erro em qualquer combinação de tela.
export function checkTexts(s,steps,screens,types,indexes=[null]){
 const {w,v,c}=s,old={...v};let n=0;
 for(const step of steps)for(const tool of ['inspect','hand','belt','build'])for(const screen of [null,'machine','build','training',...screens])for(const visiting of [false,true])for(const i of indexes){
  Object.assign(v,{tool,screen,machine:screen==='machine'?i===null?types[0]:c.grid[i]?.type:null,open:screen==='machine'?i:null,visiting,position:visiting?i===null?{x:1,z:1}:c.coords(i):null,mark:visiting?{distance:140,side:'atrás de você'}:null});
  for(const d of ['touch','mouse','pad']){const x=said(step,w,d);n++;assert(typeof x==='string'&&x&&!/undefined|NaN|\[object/.test(x),step.id+' '+x);assert(x.length<=95,step.id+' '+x.length+' '+x);if(d!=='touch')assert.doesNotMatch(x,/\b[Tt]oque\b/,step.id+' '+d+': '+x);}
  for(const k of ['target','focus','build','goal','tool','seller','panel','buy','open'])if(typeof step[k]==='function')assert.doesNotThrow(()=>step[k](w),step.id+' '+k);
 }
 Object.assign(v,old);return n;
}
