// Integração final da infraestrutura (Fase 05.6): energia, desgaste, manutenção, armazenamento e
// contratos ao mesmo tempo, em operação normal e em crise.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {serviceKits,fullKits,kitFor} from '../maintenance-rules-001.js';
import {powerUse,powerRules} from '../power-rules-001.js';
import {createConditionAlerts,conditionSummary} from '../condition-view-001.js';
import {createStorageAlerts} from '../storage-view-001.js';
import {createMaintenanceAlerts,orderText} from '../maintenance-view-001.js';
import {powerSummary} from '../power-view-001.js';
import {createFlow} from '../power-flow-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const copy=s=>JSON.parse(JSON.stringify(s)),KITS=Object.keys(serviceKits);
const small=(state,sandbox=false)=>seeded(()=>createFabrik3DCore({upkeep:'advanced',size:64,sandbox,empty:true,decorativeCompanies:false,state}));
const world=state=>seeded(()=>createFabrik3DCore({upkeep:'advanced',size:192,empty:true,state,roadPlanner:createVillageRoads}));
const machines=c=>c.grid.filter(m=>m&&m.type!=='part');
// Terreno livre num mapa pequeno, com coordenadas locais.
function site(w=26,h=16){
 const start=small().exportState();for(const k in start.kit)start.kit[k]=60;start.kit.belt=900;
 const c=small(start),o=c.grid.map((_,i)=>c.coords(i)).find(({x,z})=>Array.from({length:w*h},(_,n)=>c.plan('storage',x+n%w,z+Math.floor(n/w),0,false,-2)).every(r=>r.ok));
 assert(o,'sem área livre');
 const id=(x,z)=>c.idx(o.x+x,o.z+z),s={c,id,pos:(x,z)=>[o.x+x,o.z+z],
  put(type,x,z,dir=0,more={}){const r=c.build(type,o.x+x,o.z+z,dir);assert(r.ok,type+': '+r.reason);return Object.assign(c.grid[r.index],more);},
  run(n,each){for(let i=0;i<n;i++){each?.(i);c.tick();}}};
 return s;
}

// Fábrica completa: forno → armazém industrial (com reserva) → trefiladora → armazém inteligente →
// esteira → encomenda de fio da INFIN, com dois geradores e uma estação de manutenção.
const start=world().exportState();start.regions=start.regions.map(()=>true);
for(const k in start.kit)start.kit[k]=20;start.kit.belt=200;
Object.assign(start.villageRoads.sites.find(p=>p.id===5).company,{last:'wire',serial:1,completed:0,offer:null,contracts:undefined,
 active:{product:'wire',quantity:180,delivered:0,reward:4000,bonus:400,partial:true}});
const AT={furnace:[154,98],store:[154,100],drawing:[157,101],smart:[159,99],g1:[157,97],g2:[158,97],station:[155,98]};
function plant(state=start,build=true){
 const c=world(copy(state)),p={c,at:k=>c.grid[c.idx(...AT[k])]};
 if(build){
  const put=(type,x,z,dir=0)=>{const r=c.build(type,x,z,dir);assert(r.ok,type+': '+r.reason);};
  put('furnace',...AT.furnace,1);put('belt',154,99,1);put('warehouse',...AT.store);put('belt',156,101);put('electricdrawing',...AT.drawing);put('belt',158,101);
  put('smartwarehouse',...AT.smart,1);put('belt',160,103,1);put('belt',160,104,1);put('generator',...AT.g1);put('generator',...AT.g2);put('pole',157,99);put('maintenance1',...AT.station);
  assert(c.setRecipe(...AT.furnace,'cuplate')&&c.setRecipe(...AT.drawing,'wire'));
  Object.assign(p.at('furnace').buf,{copper:20,coal:12});p.at('store').stock={cuplate:300};
  assert(c.setStorageExport(...AT.store,true)&&c.setStorageRule(...AT.store,'cuplate',{min:80})&&c.setSmartOutput(...AT.smart,0,true,'wire')&&c.setStorageRule(...AT.smart,'wire',{min:10}));
  for(const k of ['g1','g2'])p.at(k).buf.coal=30;
 }
 p.order=()=>c.infinOrder();p.delivered=()=>{const o=p.order();return o?.accepted?o.delivered:180;};
 // Tudo convertido em fio: 1 cobre = 1 placa = 2 fios. Só muda se algo sumir ou se duplicar.
 p.matter=()=>{let n=2*(c.inv.copper+c.inv.cuplate)+c.inv.wire;const add=(k,q)=>{n+=k==='wire'?q:['copper','cuplate'].includes(k)?2*q:0;};
  for(const m of machines(c)){if(m.item)add(m.item,1);for(const b of [m.stock,m.buf,m.out])for(const [k,q] of Object.entries(b||{}))add(k,q);}
  return n+(c.marketSales().wire?.quantity||0)+c.exportState().market.pending.filter(o=>o.product==='wire').reduce((a,o)=>a+o.quantity,0)+(c.publicRoads.sites.find(q=>q.id===5).transit?.length||0);};
 p.run=(n,each)=>{for(let i=0;i<n;i++){each?.(i);c.tick();}};
 p.reload=()=>plant(c.exportState(),false);
 return p;
}
const DESIGN=['furnace','drawing','smart','g1','g2','station'];

test('operação completa: produção, reserva, armazém inteligente e contrato juntos, sem perder material',()=>{
 const p=plant(),before=p.matter();
 p.run(400,()=>{assert.equal(p.matter(),before);assert(!p.c.getPowerStatus().blackout);});
 assert(p.delivered()>40,'entregas pela esteira: '+p.delivered());assert.equal(p.at('store').stock.cuplate>=80,true,'reserva');
 assert(p.at('smart').stock.wire>=10);
 for(const k of ['drawing','smart','g1','g2'])assert(p.at(k).wear.h<1,k+' desgasta');assert.equal(p.at('store').wear,undefined);
 // Todos os painéis leem a mesma situação.
 const e=p.c.getPowerStatus(),list=p.c.machineConditions();
 assert.equal(powerSummary(p.c).state,'normal');assert.equal(e.unpowered,0);assert.equal(list.length,DESIGN.length);
 assert.equal(conditionSummary(list).machines,list.length);
 for(const d of p.c.storageOverview())assert.deepEqual(d,p.c.depotState(d.position.x,d.position.z));
});

test('desgaste: a mesma fábrica gasta mais energia e entrega menos',()=>{
 const measure=h=>{const p=plant();for(const k of ['drawing','smart'])p.at(k).wear={h};let kwh=0;p.run(300,()=>{kwh+=p.c.getPowerStatus().supplied;});return [p.delivered(),kwh/300,p.c.getPowerStatus().demand];};
 const fresh=measure(1),worn=measure(.12);
 assert(worn[0]<fresh[0]*.9,'entregas '+fresh[0]+' → '+worn[0]);assert(worn[1]>fresh[1],'consumo '+fresh[1]+' → '+worn[1]);
});

test('apagão: tudo o que depende de energia para e volta sozinho, com estoque, reserva, ordem e progresso',()=>{
 const p=plant();p.at('station').stock.electricalKit=9;p.at('drawing').wear={h:.4};
 p.run(60);assert(p.c.maintenance.order([p.c.idx(...AT.drawing)],{mode:'station'}).ok);p.run(10);assert.equal(p.at('drawing').status,'Em manutenção');
 const matter=p.matter();for(const k of ['g1','g2'])Object.assign(p.at(k),{buf:{},heat:0});
 p.run(2);assert(p.c.getPowerStatus().blackout);p.run(30); // a carga das esteiras termina de andar
 const still=()=>JSON.stringify([p.at('drawing').t,p.at('drawing').wear.h,p.at('drawing').service,p.at('smart').stock,p.at('station').stock,p.delivered()]),frozen=still();
 p.run(200,()=>assert.equal(p.matter(),matter));assert.equal(still(),frozen);
 assert.equal(p.at('smart').status,'Sem energia');assert.equal(p.c.maintenance.orders()[0].status,'power');
 // Retirada manual continua, inclusive da reserva, se for consciente.
 const here={x:158,z:100};assert.equal(p.c.transferStorage(...AT.smart,'wire',5,true,{withReserve:true,position:here}),5);assert.equal(p.matter(),matter);
 assert.equal(p.c.transferStorage(...AT.smart,'wire',5,false,{position:here}),5);
 const sent=p.delivered(),h=p.at('drawing').wear.h;
 for(const k of ['g1','g2'])p.at(k).buf.coal=60;
 p.run(powerRules.reconnectTicks+2);assert(!p.c.getPowerStatus().blackout,'religa sozinha');
 p.run(400,()=>assert.equal(p.matter(),matter));
 assert(p.at('drawing').wear.h>h&&!p.at('drawing').service,'o serviço terminou');assert(p.delivered()>sent+20,'o contrato voltou a receber');
});

test('falência, apagão e desgaste crítico juntos: volta com recursos coletados à mão e o contrato paga a retomada',()=>{
 let p=plant();p.run(60);
 for(const k of DESIGN)p.at(k).wear={h:0};for(const k of ['g1','g2'])Object.assign(p.at(k),{buf:{},heat:0});
 p.at('store').stock={cuplate:300};for(const k of KITS)p.c.inv[k]=0;p.run(20);
 assert.equal(p.c.getCash()<=p.order().paid,true);p=p.reload();let {c}=p;p.run(5);
 const cash=c.getCash();assert(DESIGN.every(k=>c.conditionAt(...AT[k]).level==='stopped')&&c.getPowerStatus().supplied===0);
 const loose=p.matter(),sent=p.delivered();p.run(100);assert.equal(p.matter(),loose);assert.equal(p.delivered(),sent);
 let clicks=0;
 const gather=(k,n)=>{while(c.inv[k]<n){const i=c.deposits.filter(d=>d.k===k&&d.n).flatMap(d=>d.cells).find(i=>!c.grid[i]),q=c.coords(i);assert(c.collect(q.x,q.z).ok,k);clicks++;}};
 const craft=k=>{for(const [a,n] of Object.entries(serviceKits[k].emergency))if(serviceKits[a])while(c.inv[a]<n)craft(a);else gather(a,n);const r=c.craftKit(k);assert(r.ok,r.reason);};
 // À mão, no escuro: um gerador, o armazém e a trefiladora. A estação cuida do resto.
 for(const [k,kits] of [['g1',10],['g2',10],['drawing',2],['smart',2],['station',4]]){
  const kit=kitFor(p.at(k).type);while(c.inv[kit]<kits)craft(kit);
  assert(c.maintenance.order([c.idx(...AT[k])],{mode:'manual',kits}).ok);c.maintenance.setWorker({x:AT[k][0],z:AT[k][1]});
  let t=0;while(p.at(k).service&&t++<900)c.tick();
  assert(p.at(k).wear.h>.1,k+' sai da condição crítica');
 }
 c.maintenance.setWorker(null);assert(clicks<700,clicks+' coletas');
 assert.equal(c.getCash(),cash,'nada disso custou dinheiro');
 gather('coal',40);for(const k of ['g1','g2'])assert(c.feed(...AT[k],'coal',20));
 // Daqui em diante, nenhuma ação do jogador.
 const matter=p.matter();p.run(700,()=>assert.equal(p.matter(),matter));
 assert(p.at('drawing').wear.h>0&&p.delivered()>sent+60,'entregas '+sent+' → '+p.delivered());
 assert(c.getCash()>=cash+500,'a entrega parcial devolve o dinheiro: '+c.getCash());
 console.log('recuperação total:',clicks,'coletas à mão; R$',c.getCash()-cash,'em 700 ciclos');
});

test('save em situação crítica: reabre igual e segue igual, sem ganho nem perda',()=>{
 const scenes={
  'em serviço':p=>{p.c.maintenance.order([p.c.idx(...AT.drawing),p.c.idx(...AT.furnace)],{mode:'station'});p.run(12);},
  'apagão com ordem aberta':p=>{p.c.maintenance.order([p.c.idx(...AT.furnace)],{mode:'station'});p.run(12);for(const k of ['g1','g2'])Object.assign(p.at(k),{buf:{},heat:0});p.run(30);},
  'desgaste zero':p=>{for(const k of ['drawing','smart','g1'])p.at(k).wear={h:0};p.run(7);},
  'falha temporária':p=>{p.at('smart').wear={h:.05,fail:40};p.at('station').wear={h:.05,fail:33};p.run(3);},
 };
 const clean=c=>{const s=copy(c.exportState());for(const m of s.grid)if(m&&m.type!=='part'){delete m.status;delete m.electricOn;delete m.outputState;}delete s.power;return s;};
 for(const [name,crisis] of Object.entries(scenes)){
  const p=plant();Object.assign(p.at('station').stock,{electricalKit:9,mechanicalKit:9});for(const k of ['drawing','furnace'])p.at(k).wear={h:.5};p.at('furnace').buf.copper=400;p.run(33);crisis(p);
  const q=p.reload(),r=q.reload().reload();
  assert.deepEqual(clean(q.c),clean(p.c),name+': reabre igual');assert.deepEqual(clean(r.c),clean(p.c));
  for(const o of p.c.maintenance.orders())assert.equal(q.c.maintenance.orders().find(v=>v.index===o.index).status,o.status,name);
  const matter=p.matter();for(let i=0;i<60;i++){p.c.tick();q.c.tick();assert.deepEqual([q.matter(),p.matter()],[matter,matter]);}
  assert.deepEqual(clean(q.c),clean(p.c),name+': segue igual');
 }
});

test('estação sem folga: a ordem espera e a fábrica continua, em vez de a rede piscar',()=>{
 const s=site(),{c}=s,g=s.put('generator',0,0,0,{}),st=s.put('maintenance2',4,0),m=s.put('electricfurnace',3,2,0,{wear:{h:.3}}),w=s.put('electricassembler',2,3);
 s.put('pole',2,0);st.stock.electricalKit=40;const feed=()=>{g.buf.coal=50;for(const a of [m,w]){for(const k in c.R[a.recipe][0])a.buf[k]=20;a.out={};}};
 s.run(5,feed);assert(c.maintenance.order([s.id(3,2)],{mode:'station'}).ok);
 s.run(200,i=>{feed();if(i)assert(!c.getPowerStatus().blackout,'ciclo '+i);});
 assert.equal(c.maintenance.orders()[0].status,'slack');assert.match(orderText(c.maintenance.orders()[0]),/folga na rede/);
 assert.equal(st.stock.electricalKit,40,'nenhum kit fica preso à espera');assert(w.wear.h<1&&m.wear.h<.3,'as máquinas trabalham');
 // Com mais geração, começa sozinha.
 const g2=s.put('generator',0,1);s.run(400,()=>{feed();g2.buf.coal=50;assert(!c.getPowerStatus().blackout);});
 assert(!m.service&&m.wear.h>.98);
});

test('poste no limite e bateria no fim: o serviço pausa antes de derrubar o setor',()=>{
 // Poste comum: 1.500 kW. As máquinas usam cerca de 1.310; a estação MK2 pede 300.
 const s=site(),{c}=s,big=[[4,0],[4,1],[4,2]].map(([x,z])=>s.put('electricblast',x,z));big.push(s.put('electricsaw',5,3));
 for(let z=0;z<5;z++)s.put('generator',0,z);s.put('pole',2,2);const st=s.put('maintenance2',4,4),m=s.put('electricsaw',4,3,0,{wear:{h:.5}});st.stock.electricalKit=9;
 const feed=()=>{for(let z=0;z<5;z++)c.grid[s.id(0,z)].buf.coal=50;for(const a of [...big,m]){for(const k in c.R[a.recipe][0])a.buf[k]=20;a.out={};}};
 s.run(5,feed);const load=c.powerNodeState(s.id(2,2));assert(load.load+powerUse.maintenance2-75>load.capacity,'cenário no limite: '+load.load);
 c.maintenance.order([s.id(4,3)],{mode:'station'});s.run(150,()=>{feed();assert.equal(c.getPowerStatus().overloads,0);});assert.equal(c.maintenance.orders()[0].status,'slack');
 // Só bateria: a estação para com carga restante, e o resto da rede segue ligado.
 const t=site(),b=t.put('battery',0,0,0,{charge:60}),e=t.put('maintenance1',2,2),f=t.put('electricfurnace',4,0,0,{wear:{h:.2}});t.put('pole',2,0);e.stock.electricalKit=9;
 t.run(3);t.c.maintenance.order([t.id(4,0)],{mode:'station'});let paused=0;
 t.run(60,()=>{});assert(f.wear.h>.2,'usa a bateria enquanto há reserva');
 for(let i=0;i<4000&&!paused;i++){t.c.tick();if(t.c.maintenance.orders()[0]?.status==='slack')paused=b.charge;if(!t.c.maintenance.orders().length)break;}
 if(paused){assert(paused>0);assert(!t.c.getPowerStatus().blackout);}else assert(f.wear.h>.98);
});

test('painel de ordens: estação desligada, gasta ou sem energia têm o próprio aviso, e as alertas não se repetem',()=>{
 const s=site(),{c}=s,g=s.put('generator',0,0),st=s.put('maintenance1',4,0),m=s.put('furnace',4,2,0,{wear:{h:.5}});s.put('pole',2,0);st.stock.mechanicalKit=9;g.buf.coal=90;
 const status=()=>c.maintenance.orders()[0].status;
 s.run(3);c.maintenance.order([s.id(4,2)],{mode:'station'});s.run(3);assert.equal(status(),'service');assert.equal(m.status,'Em manutenção');
 c.setStationPower(...s.pos(4,0),false);s.run(6);assert.equal(status(),'off');assert.equal(st.status,'Desligada');assert.match(orderText(c.maintenance.orders()[0]),/Estação desligada/);
 c.setStationPower(...s.pos(4,0),true);s.run(8);assert.equal(status(),'service');
 st.wear={h:0};s.run(6);assert.equal(status(),'worn');assert.equal(st.status,'Integridade esgotada');delete st.wear;s.run(8);assert.equal(status(),'service');
 g.buf={};g.heat=0;for(let i=0;i<20;i++){c.tick();assert.equal(status()==='service',st.electricOn);}assert.equal(status(),'power');
 const alerts=[createConditionAlerts(),createStorageAlerts(),createMaintenanceAlerts()],read=()=>alerts.map(f=>f(c)).filter(Boolean).length;read();
 g.wear={h:0};assert.equal(read(),1);for(let i=0;i<30;i++){c.tick();assert.equal(read(),0);}
});

test('fábricas sorteadas em crise: a energia, os kits e os materiais fecham, e nada fica preso',()=>{
 let sd=77;const rnd=n=>{sd=(Math.imul(sd,1103515245)+12345)>>>0;return Math.floor(sd/65536)%n;},pick=a=>a[rnd(a.length)];
 const types=['electricfurnace','electricassembler','electricrolling','furnace','smartwarehouse','warehouse','storage','inserter','electricsaw','maintenance1','maintenance2','assembler','battery','solar','generator','belt'];
 let dark=0,served=0;
 for(let f=0;f<16;f++){
  const s=site(),{c}=s,tryPut=(...a)=>{const r=c.build(a[0],...s.pos(a[1],a[2]),a[3]??0);return r.ok?c.grid[r.index]:null;};
  for(const x of [0,5,11,17,23])for(const z of [2,7,12])tryPut('steelpole',x,z);
  for(const x of [1,12])if(rnd(2)){const g=tryPut('advgenerator',x,3);if(g)g.buf.coal=40;}
  for(let n=0;n<60;n++){
   const m=tryPut(pick(types),rnd(24),rnd(14),rnd(4));if(!m)continue;
   if(m.type.endsWith('generator'))m.buf.coal=rnd(9);else if(m.buf){for(const k of Object.keys(c.R[m.recipe]?.[0]||{}))m.buf[k]=5+rnd(15);if(!m.type.startsWith('electric'))m.buf.coal=(m.buf.coal||0)+rnd(6);}
   if(m.type.startsWith('maintenance'))for(const k of KITS)if(rnd(3))m.stock[k]=1+rnd(12);
   if(['warehouse','storage','smartwarehouse'].includes(m.type))for(const k of ['iron','plate','gear'])m.stock[k]=1+rnd(60);
   if(c.wearsType(m)&&rnd(3))m.wear={h:pick([0,.05,.09,.3,.6,.95])};
  }
  c.maintenance.order(c.machineConditions().filter(()=>rnd(2)).map(m=>m.index),{mode:'station'});
  for(const k of KITS)c.inv[k]=3;
  const kits=k=>machines(c).reduce((n,m)=>n+(m.stock?.[k]||0)+(m.service&&kitFor(m.type)===k?m.service.kits:0),c.inv[k]);
  let last=KITS.map(kits),charge=c.getPowerStatus().charge,starts=0,was=false;
  for(let t=0;t<180;t++){
   c.tick();const e=c.getPowerStatus(),now=KITS.map(kits);
   if(t)assert(Math.abs(e.generation-e.supplied-e.wasted-(e.charge-charge)*75)<1e-3,'balanço de energia');charge=e.charge;
   assert(now.every((n,i)=>n<=last[i]),'kits não surgem');last=now;
   for(const m of machines(c))for(const b of [m.stock,m.buf,m.out])for(const n of Object.values(b||{}))assert(Number.isInteger(n)&&n>=0);
   for(const o of c.maintenance.orders())if(o.status==='service'){served++;if(o.station!==null)assert(c.grid[o.station].electricOn);assert.equal(c.grid[o.index].status,'Em manutenção');}
   if(e.blackout&&!was)starts++;was=e.blackout;
  }
  if(starts)dark++;assert(starts<=6,'rede '+f+' caiu '+starts+' vezes');
  c.maintenance.cancelAll();assert(machines(c).every(m=>!m.service));assert.deepEqual(KITS.map(kits),last,'cancelar devolve os kits');
  assert.doesNotThrow(()=>small(copy(c.exportState())));
 }
 assert(served>500&&dark>0,'houve crise e serviço: '+served+' '+dark);
});

test('religamento: reabrir o save em qualquer ponto da contagem religa no mesmo ciclo',()=>{
 const lit=c=>!c.getPowerStatus().blackout&&c.getPowerStatus().supplied>0;
 for(let wait=0;wait<=powerRules.reconnectTicks+1;wait++){
  const s=site(),{c}=s,g=s.put('generator',0,0);s.put('pole',2,0);s.put('electricsaw',3,1);g.buf.coal=9;s.run(5);
  Object.assign(g,{buf:{},heat:0});s.run(4);assert(c.getPowerStatus().blackout);g.buf.coal=50;s.run(wait);
  const d=small(copy(c.exportState())),e=small(copy(d.exportState()));
  assert.deepEqual(d.exportState().power,c.exportState().power);
  for(let i=0;i<12;i++){for(const q of [c,d,e])q.tick();assert.deepEqual([lit(d),lit(e)],[lit(c),lit(c)],'salvo após '+wait+', ciclo '+i);assert.equal(d.getPowerStatus().reconnectIn,c.getPowerStatus().reconnectIn);}
  assert(lit(c));
 }
 // Rede que nunca ligou e só tem pouca bateria: continua formando reserva, em vez de ligar por carregar o save.
 const s=site(),{c}=s,b=s.put('battery',0,0);s.put('pole',2,0);const m=s.put('electricblast',3,0);b.charge=4;for(const k in c.R[m.recipe][0])m.buf[k]=20;s.run(3);
 const d=small(copy(c.exportState()));for(let i=0;i<20;i++){c.tick();d.tick();assert.equal(lit(d),lit(c),'ciclo '+i);}
 // Saves sem a contagem continuam válidos; contagens inválidas são recusadas.
 const old=copy(c.exportState());old.power={blackout:[]};assert.doesNotThrow(()=>small(copy(old)));
 for(const wait of [1,[1],[[1]],[[-1,0]],[[1,-1]],[[1e9,0]]])assert.throws(()=>small({...copy(old),power:{blackout:[],wait}}));
});

test('fluxo da rede: a conta por acréscimo, a refeita em etapas e a completa dão o mesmo resultado',()=>{
 let sd=5;const r=n=>{sd=(Math.imul(sd,1103515245)+12345)>>>0;return Math.floor(sd/65536)%n;};
 for(let t=0;t<4000;t++){
  const n=4+r(16),caps=Array.from({length:n},()=>r(5)?100*(1+r(15)):Infinity),cables=[];
  for(let i=1;i<n;i++)cables.push([r(i),i]);for(let i=r(8);i>0;i--){const a=r(n),b=r(n);if(a!==b)cables.push([a,b]);}
  const has=caps.map(c=>c===Infinity?r(6)*300:0),want=caps.map(c=>c===Infinity?0:r(8)*37.5);
  const make=(share,cap=1)=>{const f=createFlow(caps,cables);f.reset();caps.forEach((c,v)=>{f.setThrough(v,c===Infinity?c:c*cap);f.setSupply(v,has[v]);f.setDrain(v,want[v]*share);});return f;};
  const total=f=>want.reduce((s,_,v)=>s+f.drained(v),0),near=(a,b)=>assert(Math.abs(a-b)<1e-6,'rede '+t+': '+a+' / '+b);
  const whole=make(1);whole.run();
  const steps=make(.5,.7);steps.run();want.forEach((k,v)=>steps.setDrain(v,k));steps.run();caps.forEach((c,v)=>{if(c!==Infinity)steps.setThrough(v,c);});steps.run();near(total(steps),total(whole));
  const grow=make(0),v=r(n);grow.run();want.forEach((k,w)=>{if(w!==v)grow.raise(w,k);});
  const before=want.map((_,w)=>grow.drained(w));grow.begin();grow.raise(v,want[v]);near(total(grow),total(whole));
  grow.rollback();want.forEach((_,w)=>near(grow.drained(w),before[w]));grow.raise(v,want[v]);near(total(grow),total(whole));
  caps.forEach((c,w)=>assert(grow.throughput(w)<=c+1e-6&&grow.supplied(w)<=has[w]+1e-6));
 }
});
