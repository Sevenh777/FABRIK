// Manutenção industrial (Fase 05.3).
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {maintenanceRules as rules,serviceKits,fullKits,repairShare,kitFor,stationRules,maintenanceCategory} from '../maintenance-rules-001.js';
import {serviceNeed} from '../maintenance-001.js';
import {powerUse,powerRules,dayRules} from '../power-rules-001.js';
import {projectRules,fabricatorRules} from '../economy-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {createMaintenanceAlerts,presenceText,forecastText} from '../maintenance-view-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=(state,sandbox=false,size=64)=>seeded(()=>createFabrik3DCore({upkeep:'advanced',size,sandbox,empty:true,decorativeCompanies:false,state}));
const near=(a,b,eps=1e-9,text='')=>assert(Math.abs(a-b)<=eps,`${text} ${a} ≠ ${b}`);
const KITS=Object.keys(serviceKits),ticks=(k,part=1)=>Math.ceil(serviceKits[k].fullSeconds*2.5*part/4-1e-9); // part: quartos da integridade
function site(w=16,h=10,{sandbox=false,stock=50}={}){
 const s=make(undefined,sandbox).exportState();for(const k in s.kit)s.kit[k]=30;for(const k of KITS)s.inv[k]=stock;
 const c=make(s,sandbox);
 const o=c.grid.map((_,i)=>c.coords(i)).find(({x,z})=>Array.from({length:w*h},(_,n)=>c.plan('storage',x+n%w,z+Math.floor(n/w),0)).every(r=>r.ok));
 assert(o,'sem área livre');
 const pos=(x,z)=>[o.x+x,o.z+z],id=(x,z)=>c.idx(...pos(x,z)),at=(x,z,g=c)=>g.grid[g.idx(...pos(x,z))];
 return {c,o,at,pos,id,
  put(type,x,z,wear,dir=0){const r=c.build(type,...pos(x,z),dir);assert(r.ok,type+': '+r.reason);const m=at(x,z);if(wear!==undefined)m.wear=typeof wear==='number'?{h:wear}:wear;return m;},
  go(x,z){c.maintenance.setWorker(x===null?null:{x:o.x+x,z:o.z+z});},
  run(n=1,each){for(let i=0;i<n;i++){each?.(i);c.tick();}}};
}
// Fábrica com energia sobrando: dois geradores e dois postes.
function powered(opts){
 const s=site(16,10,opts),feed=()=>{for(const z of [0,1])s.at(0,z).buf.coal=20;};
 s.put('generator',0,0);s.put('generator',0,1);s.put('pole',2,1);s.put('pole',8,1);
 const run=s.run;s.run=(n=1,each)=>run(n,i=>{feed();each?.(i);});s.cut=n=>{for(const z of [0,1]){s.at(0,z).buf={};s.at(0,z).heat=0;}run(n);};
 return s;
}
const h=m=>m.wear?.h??1;
const total=(c,k)=>c.inv[k]+c.grid.reduce((n,m)=>n+(m?.stock?.[k]||0)+(m?.service&&kitFor(m.type)===k?m.service.kits:0),0);
const order=(s,x,z,o)=>s.c.maintenance.order([s.id(x,z)],o);
const reload=(s,sandbox=false)=>make(JSON.parse(JSON.stringify(s.c.exportState())),sandbox);

test('parâmetros: um kit por categoria, estações cada vez melhores e nenhum lucro na emergência',()=>{
 const c=make();
 assert.deepEqual(['furnace','electricfurnace','reactor'].map(kitFor),KITS);
 for(const [k,{inputs,emergency,batch}] of Object.entries(serviceKits)){
  const cost=o=>Object.entries(o).reduce((n,[a,q])=>n+q*c.I[a][2],0);
  assert(c.recipes.assembler.includes(k)&&c.recipes.electricassembler.includes(k),k);assert.deepEqual(c.R[k],[inputs,batch]);
  assert(cost(emergency)>batch*c.I[k][2],k+': emergência não dá lucro');assert(cost(emergency)>cost(inputs),k);
 }
 const list=Object.values(stationRules);
 for(let i=1;i<list.length;i++)for(const k of ['reach','slots','speed','capacity','perItem'])assert(list[i][k]>list[i-1][k],k);
 for(const [k,r] of Object.entries(stationRules)){
  assert(c.TYPES.includes(k)&&c.wearsType({type:k})&&powerUse[k]>0,k);assert(projectRules[fabricatorRules.equipment[k]],k);assert(!r.next||stationRules[r.next],k);
  assert(!c.canHandBuild(k,false)&&!c.sellerOf(k),k);assert.match(c.build(k,30,30,0).reason,/fabricadora, com o projeto/);
 }
 assert.deepEqual(projectRules.maintenanceIndustrial.requires,['maintenanceAdvanced']);
 assert(companyCatalogs.ferrum.sells.includes('mechanicalKit'));for(const k of ['electricalKit','advancedKit'])assert(companyCatalogs.vertice.sells.includes(k));
 assert.deepEqual(['generator','electricmine','refinery','furnace','maintenance2'].map(maintenanceCategory),['energy','extraction','fluids','production','stations']);
 assert.deepEqual([serviceNeed('furnace',.99),serviceNeed('furnace',.5),serviceNeed('furnace',.4999),serviceNeed('furnace',0),serviceNeed('furnace',1),serviceNeed('generator',0)],[1,1,2,2,0,44]);
});

test('manual: exige presença, para a máquina, preserva tudo e gasta só peças',()=>{
 const s=site(),{c}=s,m=s.put('furnace',0,0,.5);Object.assign(m.buf,{iron:10,coal:5});m.t=2;m.heat=3;
 const kits=c.inv.mechanicalKit,cash=c.getCash();
 assert(order(s,0,0).ok);s.go(null);s.run(5);
 assert.equal(c.maintenance.orders()[0].status,'walk');assert.equal(m.status,'Operando','longe, a máquina continua trabalhando');
 s.go(8,8);s.run(1);assert.equal(c.maintenance.hand(),null);
 s.go(1,1);s.run(1);assert.equal(m.status,'Em manutenção');
 const kept=JSON.stringify([m.buf,m.out,m.t,m.heat]),need=c.maintenance.orders()[0].need;
 s.run(20);assert.equal(JSON.stringify([m.buf,m.out,m.t,m.heat]),kept,'materiais e progresso preservados');
 s.go(12,8);s.run(1);assert.equal(m.status,'Operando','sair pausa o serviço');
 s.go(1,1);let guard=0;while(m.service&&guard++<200)s.run(1);
 assert(h(m)>.999);assert.equal(m.service,undefined);assert.equal(c.inv.mechanicalKit,kits-1-need,'um kit aberto e o que faltava');
 assert.equal(c.getCash(),cash);assert.equal(c.maintenance.size(),0);
 s.run(5);assert.equal(m.status,'Operando');
});

test('kits inteiros: recuperação parcial, completa e sem ganho por arredondamento',()=>{
 for(const [type,k,from] of [['furnace','mechanicalKit',.3],['electricfurnace','electricalKit',.2],['reactor','advancedKit',.2]]){
  const s=site(),{c}=s,m=s.put(type,0,0,from),before=c.inv[k],n=fullKits[type],one=from+1/n;s.go(0,0);
  assert(order(s,0,0,{kits:1}).ok);s.run(Math.ceil(ticks(k,4)/n-1e-9)-1);assert(h(m)<one-1e-6);s.run(1);near(h(m),one,1e-9,type);
  assert.equal(c.inv[k],before-1);assert.equal(m.service,undefined);
  assert(order(s,0,0).ok);const need=Math.ceil((1-one)*n-1e-9);s.run(ticks(k,4));assert.equal(h(m),1);assert.equal(c.inv[k],before-1-need,'só unidades inteiras');
 }
 const s=site(),m=s.put('furnace',0,0,.9999);s.go(0,0);order(s,0,0);s.run(2);assert.equal(h(m),1);assert.equal(s.c.inv.mechanicalKit,49);
 // Abrir e cancelar aos poucos nunca rende mais que o kit inteiro.
 const t=site(),n=t.put('furnace',0,0,.1);t.go(0,0);let guard=0;
 while(h(n)<.99&&guard++<200){order(t,0,0);t.run(3);t.c.maintenance.cancel(t.id(0,0));}
 assert(50-t.c.inv.mechanicalKit>=(h(n)-.1)*fullKits.furnace);
});

test('duração proporcional ao desgaste e à complexidade; ferramenta permanente',()=>{
 const time=(type,w)=>{const s=site(),m=s.put(type,0,0,w);s.go(0,0);order(s,0,0);let n=0;while(m.service&&n<2000){s.run(1);n++;}return n;};
 near(time('furnace',0),2*time('furnace',.5),2);assert(time('furnace',.5)<time('electricfurnace',.5)&&time('electricfurnace',.5)<time('reactor',.5));
 const c=make();assert(c.maintenance.hasTool('toolbox'));assert.deepEqual(c.exportState().maintenance,{tools:['toolbox']});
 const old=c.exportState();delete old.maintenance;for(const k of [...KITS,...Object.keys(stationRules)]){delete old.inv[k];delete old.kit[k];}
 const a=make(old);assert(a.maintenance.hasTool('toolbox'));const b=make(a.exportState());assert.deepEqual(b.exportState().maintenance.tools,['toolbox']);
 assert.deepEqual(KITS.map(k=>b.inv[k]),[0,0,0]);
 assert(!Object.hasOwn(c.I,'toolbox'),'não é carga: não se vende nem se perde');
});

test('fila presencial: um serviço por vez, por prioridade e ordem, em cada lugar visitado',()=>{
 const s=site(),{c}=s,a=s.put('furnace',0,0,.8),b=s.put('furnace',1,0,.8),d=s.put('furnace',12,6,.8);
 const r=c.maintenance.order([s.id(0,0),s.id(1,0),s.id(12,6),s.id(1,0)]);assert.deepEqual([r.ok,r.count],[true,3]);
 c.maintenance.setPriority(s.id(1,0),2);s.go(0,1);s.run(5);
 assert.equal(h(a),.8);assert(h(b)>.8,'a prioridade alta vem antes');assert.equal(h(d),.8);
 s.run(ticks('mechanicalKit',2));assert.equal(h(a),1);assert.equal(h(b),1);
 assert.equal(c.maintenance.size(),1);assert.match(presenceText(c,c.N),/1 manutenção manual · (Na fila|Falta)/);
 s.go(12,6);s.run(ticks('mechanicalKit'));assert.equal(h(d),1);
 assert.equal(c.maintenance.order([s.id(0,0)]).ok,false,'nada a recuperar');
});

test('sem peças: não para a máquina, avisa uma vez e retoma ao receber',()=>{
 const s=site(16,10,{stock:0}),{c}=s,m=s.put('furnace',0,0,.3),n=s.put('furnace',1,0,.3),alert=createMaintenanceAlerts();
 Object.assign(m.buf,{iron:20,coal:20});assert.equal(alert(c),null);
 c.maintenance.order([s.id(0,0),s.id(1,0)]);s.go(0,0);s.run(3);
 assert.equal(m.status,'Operando');assert.equal(c.maintenance.orders()[0].status,'parts');assert.deepEqual(c.maintenance.missing(),{mechanicalKit:2});
 assert.match(alert(c).text,/2 manutenções aguardam peças: kit mecânico/);assert.equal(alert(c),null);
 c.inv.mechanicalKit=1;s.run(ticks('mechanicalKit',2)+2);near(h(m),.8,.001);assert.equal(c.inv.mechanicalKit,0);
 assert(m.service,'a ordem continua até completar');c.inv.mechanicalKit=9;s.run(ticks('mechanicalKit',4)+4);assert(h(m)>.999);assert(h(n)>.999);
});

test('cancelar, remover, mover e converter: nenhum kit some nem se multiplica',()=>{
 const s=powered(),{c}=s,m=s.put('electricfurnace',4,0,.2),st=s.put('maintenance1',4,3);
 st.stock.electricalKit=10;const k='electricalKit',all=total(c,k);
 assert(order(s,4,0,{mode:'station'}).ok);s.run(12);assert.equal(m.status,'Em manutenção');
 assert.equal(total(c,k),all-1,'só o kit aberto foi gasto');assert.equal(m.service.kits,2);
 assert(c.maintenance.cancel(s.id(4,0)));assert.equal(st.stock[k],9,'voltam à estação');assert.equal(m.service,undefined);
 // Mover leva a ordem junto; fora do alcance, espera.
 order(s,4,0,{mode:'station'});s.run(10);const spent=total(c,k);
 assert(c.moveAt(s.id(4,0),...s.pos(7,0)).ok);s.run(1);assert.equal(s.at(7,0),m);assert.equal(total(c,k),spent);s.run(6);assert(m.service.by!==undefined);
 // Mover a estação também não perde a reserva.
 assert(c.moveAt(s.id(4,3),...s.pos(5,3)).ok);s.run(12);assert.equal(m.service.by,s.id(5,3));assert(total(c,k)>=spent-1);
 // Remover a máquina devolve o que está fechado; reinstalar traz a integridade parcial.
 const n=total(c,k),part=h(m);assert(c.removeAt(...s.pos(7,0)).ok);assert.equal(total(c,k),n);
 near(c.usedKits('electricfurnace')[0],part);const again=s.put('electricfurnace',7,0);near(h(again),part);assert.equal(again.service,undefined);
 // Remover a estação recolhe o estoque; a ordem conserva os kits já reservados.
 order(s,7,0,{mode:'station'});s.run(10);const held=again.service.kits,sum=total(c,k);assert(c.removeAt(...s.pos(5,3)).ok);s.run(6);
 assert.equal(again.service.kits,held);assert.equal(total(c,k),sum);assert.equal(c.maintenance.orders()[0].status,'range');
 assert.equal(c.maintenance.cancelAll(),1);assert.equal(c.inv[k],sum);
 // Conversão elétrica: o kit convencional reservado volta.
 const f=s.put('furnace',9,0,.2);s.go(9,0);order(s,9,0);s.run(5);assert.equal(f.service.kits,1);const mec=c.inv.mechanicalKit;
 c.projects.unlock('electrification');Object.assign(c.inv,{motor:9,wire:99,gear:9});assert(c.upgradeAt(...s.pos(9,0)).ok);assert.equal(c.inv.mechanicalKit,mec+1);assert.equal(f.service,undefined);
 // Em grupo.
 const g=s.put('furnace',10,0,.2);s.go(10,0);order(s,10,0);s.run(5);const w=total(c,'mechanicalKit');assert(c.removeGroup([s.id(10,0)]).ok);assert.equal(total(c,'mechanicalKit'),w);assert.equal(g.service,undefined);
});

test('estação: esteira, filtro, limites, coleta e portas físicas',()=>{
 const s=powered(),{c}=s,st=s.put('maintenance1',6,3);s.run(3);
 for(const [x,z,d] of [[6,3,0],[6,4,0],[6,3,1],[7,3,1],[6,4,3],[7,4,3]])assert(c.canConnectInput(s.id(x,z),d,'mechanicalKit'),x+','+z+','+d);
 assert(!c.canConnectInput(s.id(7,3),2,'mechanicalKit'),'nunca pela frente');assert(!c.canConnectInput(s.id(6,3),0,'gear'));
 for(let x=3;x<6;x++)s.put('belt',x,3);s.at(3,3).item='electricalKit';s.at(5,3).item='gear';s.run(3);assert.equal(s.at(5,3).item,'gear','só kits');
 s.at(5,3).item=null;s.run(12);assert.equal(st.stock.electricalKit,1);
 assert.equal(c.transferStorage(...s.pos(6,3),'mechanicalKit',99),stationRules.maintenance1.perItem);assert.equal(c.transferStorage(...s.pos(6,3),'gear',1),0);
 assert(c.setStorageFilter(...s.pos(6,3),'advancedKit'));assert.equal(c.transferStorage(...s.pos(6,3),'electricalKit',1),0);assert(!c.setStorageFilter(...s.pos(6,3),'gear'));
 assert.equal(c.transferStorage(...s.pos(6,3),'mechanicalKit',99,true),20);
 // Sem energia, a esteira para; o braço não retira os kits da estação.
 c.setStorageFilter(...s.pos(6,3),'all');s.cut(5);s.at(5,3).item='electricalKit';s.cut(5);assert.equal(s.at(5,3).item,'electricalKit');
 const info=c.storageInfo(...s.pos(6,3));assert.deepEqual([info.capacity,info.perItem,info.next],[60,20,'maintenance2']);
});

test('estação: alcance limitado, energia plena só em serviço e desgaste próprio',()=>{
 const s=powered(),{c}=s,m=s.put('electricfurnace',5,0,.5),st=s.put('maintenance1',5,3);
 s.run(4);assert.equal(st.status,'Pronta');near(c.getPowerStatus().demand,(powerUse.maintenance1+powerUse.electricfurnace)*powerRules.idleShare);assert.equal(st.wear,undefined);
 st.stock.electricalKit=9;order(s,5,0,{mode:'station'});s.run(8);assert.equal(st.status,'Em serviço · 1 de 1');
 near(c.getPowerStatus().demand,powerUse.maintenance1+powerUse.electricfurnace*powerRules.idleShare,.5);assert(st.wear.h<1);
 s.run(ticks('electricalKit',2)+5);assert.equal(h(m),1);const own=h(st);s.run(50);assert.equal(h(st),own,'parada não desgasta');
 const reach=stationRules.maintenance1.reach,far=make(undefined,true),a=far.coords(far.grid.findIndex((_,i)=>{const p=far.coords(i);return far.plan('maintenance1',p.x,p.z,0).ok&&far.plan('furnace',p.x+1+reach,p.z,0).ok&&far.plan('furnace',p.x+2+reach,p.z,0).ok;}));
 far.build('maintenance1',a.x,a.z,0);for(const n of [1,2]){far.build('furnace',a.x+n+reach,a.z,0);far.grid[far.idx(a.x+n+reach,a.z)].wear={h:.5};}
 assert.deepEqual(far.maintenance.covered(far.idx(a.x,a.z)),[far.idx(a.x+1+reach,a.z)]);
 const r=far.maintenance.order([1,2].map(n=>far.idx(a.x+n+reach,a.z)),{mode:'station'});assert.deepEqual([r.count,r.far],[1,1]);
 assert.equal(far.maintenance.order([far.idx(a.x+2+reach,a.z)],{mode:'station'}).ok,false);
});

test('sobreposição: divide as ordens, nunca duas estações na mesma máquina, e respeita o limite',()=>{
 const s=powered(),{c}=s;c.projects.unlock('maintenance');
 for(let i=0;i<8;i++)s.put('furnace',4+i,0,.5);
 const A=s.put('maintenance1',4,3),B=s.put('maintenance2',8,3);A.stock.mechanicalKit=B.stock.mechanicalKit=20;
 assert.equal(c.maintenance.order(Array.from({length:8},(_,i)=>s.id(4+i,0)),{mode:'station'}).count,8);
 const all=total(c,'mechanicalKit');let most=0;
 s.run(ticks('mechanicalKit',8),()=>{
  const by=c.grid.filter(m=>m?.service?.by!==undefined).map(m=>m.service.by);most=Math.max(most,by.length);
  assert(by.filter(i=>i===s.id(4,3)).length<=1&&by.filter(i=>i===s.id(8,3)).length<=2);
 });
 assert.equal(most,3);assert.equal(c.maintenance.size(),0);for(let i=0;i<8;i++)assert.equal(h(s.at(4+i,0)),1);
 assert.equal(total(c,'mechanicalKit'),all-8,'um kit por máquina, sem atendimento duplicado');assert(A.wear.h<1&&B.wear.h<1);
});

test('prioridades: por ordem e por categoria',()=>{
 const s=powered(),{c}=s,a=s.put('furnace',5,0,.7),b=s.put('furnace',6,0,.7),st=s.put('maintenance1',5,3);st.stock.mechanicalKit=9;
 c.maintenance.order([s.id(5,0),s.id(6,0)],{mode:'station'});c.maintenance.setPriority(s.id(6,0),2);s.run(12);assert(h(b)>.7);assert.equal(h(a),.7);
 assert(c.maintenance.setCategoryPriority('production',0));assert.deepEqual(c.maintenance.orders().map(o=>o.priority),[0,0]);
 assert(!c.maintenance.setCategoryPriority('x',1)&&!c.maintenance.setPriority(s.id(5,0),7));
 c.maintenance.cancelAll();order(s,5,0,{mode:'station'});assert.equal(a.service.p,0);
});

test('apagão: serviço automático pausa sem perder nada; gerador se recupera à mão, no escuro',()=>{
 const s=powered(),{c}=s,m=s.put('electricfurnace',5,0,.2),st=s.put('maintenance1',5,3);st.stock.electricalKit=9;
 order(s,5,0,{mode:'station'});s.run(20);const g=s.at(0,0),g2=s.at(0,1);
 s.cut(2);const frozen=JSON.stringify([m.service,m.wear.h,st.stock]);s.cut(200);
 assert.equal(JSON.stringify([m.service,m.wear.h,st.stock]),frozen);assert.equal(c.maintenance.orders()[0].status,'power');
 g.wear={h:0};g2.wear={h:0};g.buf.coal=g2.buf.coal=20;
 s.run(5);assert.equal(g.status,'Integridade esgotada');
 c.maintenance.order([s.id(0,0)]);s.go(0,0);s.run(ticks('mechanicalKit',4)+4);assert(h(g)>.99);
 s.go(null);s.run(20);assert(st.electricOn);assert(m.service===undefined||h(m)>JSON.parse(frozen)[1],'o serviço continua de onde parou');
});

test('gerador na estação: só com folga na rede, um por vez, sem provocar apagão',()=>{
 const s=powered(),{c}=s,a=s.at(0,0),b=s.at(0,1),st=s.put('maintenance1',3,3);st.stock.mechanicalKit=20;a.wear={h:.3};b.wear={h:.3};
 s.put('electricfurnace',5,0);s.run(5);
 assert(c.maintenance.order([s.id(0,0),s.id(0,1)],{mode:'station'}).ok);
 s.run(ticks('mechanicalKit',7)+20,()=>{st.stock.mechanicalKit=20;assert(!c.getPowerStatus().blackout);assert(!(a.status==='Em manutenção'&&b.status==='Em manutenção'));});
 assert(h(a)>.95&&h(b)>.95);assert.equal(c.maintenance.size(),0);
 // Com um só gerador, a estação espera e a fábrica segue ligada.
 c.removeAt(...s.pos(0,1));a.wear.h=.3;order(s,0,0,{mode:'station'});
 for(let i=0;i<100;i++){a.buf.coal=20;c.tick();}
 assert.equal(c.maintenance.orders()[0].status,'slack');assert(st.electricOn);assert(h(a)<=.3);
});

test('automação: desativada por padrão; preventiva, corretiva e preditiva quando ligada',()=>{
 const s=powered(),{c}=s,a=s.put('furnace',5,0,.4),b=s.put('furnace',6,0,.05),d=s.put('furnace',7,0,.95),st=s.put('maintenance1',5,3);st.stock.mechanicalKit=20;
 assert.deepEqual([c.maintenance.settings().preventive,c.maintenance.settings().predictive],[null,null]);s.run(120);assert.equal(c.maintenance.size(),0);
 for(const bad of [{preventive:.05},{preventive:2},{predictive:0},{kits:9}])assert(!c.maintenance.setAutomation(bad));
 assert(c.maintenance.setAutomation({preventive:.5}));s.run(rules.scanTicks+1);
 assert.deepEqual(c.maintenance.orders().map(o=>[o.index,o.why]).sort(),[[s.id(5,0),'preventive'],[s.id(6,0),'corrective']].sort());
 s.run(ticks('mechanicalKit',8));assert(h(a)===1&&h(b)===1&&h(d)===.95);
 // Preditiva: usa o ritmo medido, não a integridade do momento.
 c.maintenance.setAutomation({preventive:null,predictive:5});const fast=(.95-.1)/(4*dayRules.ticks);
 d.wear.trend={at:c.getClock(),h:.95,r:fast/2};s.run(rules.scanTicks+1);assert.equal(d.service,undefined);
 d.wear.trend.r=fast;let why;s.run(rules.scanTicks+1,()=>why??=d.service?.why);assert.equal(why,'predictive');
 assert.deepEqual(reload(s).maintenance.settings(),{preventive:null,predictive:5,kits:null,priorities:{}});
 // Fora do alcance, a automação não cria nada.
 const far=site();far.put('furnace',0,0,.2);far.c.maintenance.setAutomation({preventive:.9});far.run(60);assert.equal(far.c.maintenance.size(),0);
});

test('previsão: sai do histórico de operação de cada máquina',()=>{
 const s=site(),{c}=s,a=s.put('furnace',0,0,.6),b=s.put('furnace',1,0,.6);s.put('furnace',2,0);
 const work=()=>{a.buf={iron:20,coal:20};a.out={};};
 s.run(1,work);assert.equal(c.conditionAt(...s.pos(0,0)).forecast,null);
 s.run(rules.historyTicks*4,i=>{work();if(i%4<2){b.buf={iron:20,coal:20};b.out={};}else b.buf={};});
 const [x,y]=[a,b].map((m,i)=>c.conditionAt(...s.pos(i,0)).forecast);assert(x>0);
 const from=h(a),at=c.getClock();s.run(500,work);const real=(h(a)-.1)/((from-h(a))/(c.getClock()-at))/dayRules.ticks;near(x,real,real*.1,'ritmo medido');
 assert(y>x,'quem trabalha menos dura mais');assert.equal(c.conditionAt(...s.pos(2,0)).forecast,null);
 assert.match(forecastText(c.conditionAt(...s.pos(0,0))),/Condição crítica em cerca de/);
 // Manutenção reinicia a medida, mas conserva o ritmo já conhecido.
 const r=a.wear.trend.r;s.go(0,0);order(s,0,0);s.run(ticks('mechanicalKit',3));assert.equal(h(a)>.99,true);assert.equal(a.wear.trend.r,r);
});

test('estações: uma atende a outra, nunca a si mesma, e não há bloqueio mútuo',()=>{
 const s=powered(),{c}=s,A=s.put('maintenance1',3,3,.4),B=s.put('maintenance1',6,3,.4);A.stock.electricalKit=B.stock.electricalKit=9;
 assert(!c.maintenance.covered(s.id(3,3)).includes(s.id(3,3)));
 c.maintenance.order([s.id(3,3),s.id(6,3)],{mode:'station'});
 s.run(ticks('electricalKit',10),()=>assert(!(A.service?.by!==undefined&&B.service?.by!==undefined)));
 assert(h(A)>.95&&h(B)>.95);assert.equal(c.maintenance.size(),0);
 // Uma estação sozinha e esgotada volta à mão.
 const t=powered(),C=t.put('maintenance1',5,3,0);t.run(3);assert.equal(C.status,'Integridade esgotada');
 assert.equal(t.c.maintenance.order([t.id(5,3)],{mode:'station'}).ok,false);t.c.maintenance.order([t.id(6,4)]);t.go(6,5);t.run(ticks('electricalKit',4));assert.equal(h(C),1);t.run(4);assert.equal(C.status,'Pronta');
});

test('evolução da estação: usa o kit da versão seguinte e conserva estoque, ajustes e desgaste',()=>{
 const s=powered(),{c}=s,st=s.put('maintenance1',4,3,.6);st.stock.electricalKit=5;c.setStorageFilter(...s.pos(4,3),'electricalKit');
 const m=s.put('electricfurnace',4,0,.3);order(s,4,0,{mode:'station'});s.run(8);
 const kits=[c.kit.maintenance1,c.kit.maintenance2],k=total(c,'electricalKit');
 assert(c.upgradeStation(...s.pos(5,4)).ok);assert.equal(st.type,'maintenance2');assert.deepEqual([c.kit.maintenance1,c.kit.maintenance2],[kits[0]+1,kits[1]-1]);
 assert(c.usedKits('maintenance1')[0]<=.6);assert.equal(h(st),1);assert.equal(total(c,'electricalKit'),k);assert.equal(st.filter,'electricalKit');
 s.run(ticks('electricalKit',3));assert.equal(h(m),1);c.kit.maintenance3=0;assert.equal(c.upgradeStation(...s.pos(4,3)).ok,false);c.kit.maintenance3=1;assert(c.upgradeStation(...s.pos(4,3)).ok);assert.equal(c.upgradeStation(...s.pos(4,3)).ok,false);
 make(c.exportState());
});

test('emergência: fábrica toda parada, sem dinheiro nem kits, volta com recursos coletados à mão',()=>{
 const start=make().exportState();for(const k of ['furnace','electricassembler','reactor','fabricator','generator'])start.kit[k]=1;
 const c=make(start),types=['generator','furnace','electricassembler','reactor','fabricator'];assert.equal(c.getCash(),0);
 for(const type of types){const i=c.grid.findIndex((_,j)=>{const p=c.coords(j);return c.plan(type,p.x,p.z,0).ok;}),p=c.coords(i);assert(c.build(type,p.x,p.z,0).ok);c.grid[i].wear={h:0};}
 let clicks=0;
 const gather=(k,n)=>{while(c.inv[k]<n){const i=c.deposits.filter(d=>d.k===k&&d.n).flatMap(d=>d.cells).find(i=>!c.grid[i]),p=c.coords(i);assert(c.collect(p.x,p.z).ok,k);clicks++;}};
 function kit(k){for(const [a,n] of Object.entries(serviceKits[k].emergency)){if(c.I[a]&&serviceKits[a]){while(c.inv[a]<n)kit(a);}else gather(a,n);}assert(c.craftKit(k).ok,k);}
 for(const type of types){
  const i=c.grid.findIndex(m=>m?.type===type),p=c.coords(i);const k=kitFor(type),n=Math.min(serviceKits[k].batch,fullKits[type]);while(c.inv[k]<n)kit(k);
  assert(c.maintenance.order([i],{kits:n}).ok);c.maintenance.setWorker(p);for(let t=0;t<ticks(k,4)+1;t++)c.tick();
  assert(['good','worn'].includes(c.conditionAt(p.x,p.z).level),type+': sai da condição crítica');
 }
 assert(clicks<700,clicks+' coletas');console.log('coletas à mão para reativar as cinco máquinas:',clicks);
 assert.equal(c.craftKit('gear').ok,false);assert.match(c.craftKit('advancedKit').reason,/Faltam/);assert.equal(c.craftKit('mechanicalKit',0).ok,false);
});

test('balanceamento: cada máquina na faixa de custo, e fabricar os kits compensa sempre',()=>{
 const c=seeded(()=>createFabrik3DCore({upkeep:'advanced',size:192,empty:true,roadPlanner:createVillageRoads})),[low,high]=repairShare;
 const cost=o=>Object.entries(o).reduce((n,[a,q])=>n+q*c.I[a][2],0),types=c.TYPES.filter(type=>c.wearsType({type}));
 assert.deepEqual(Object.keys(fullKits).sort(),[...types].sort(),'toda máquina que desgasta tem a sua quantidade');
 for(const type of types){
  const k=kitFor(type),{batch,inputs}=serviceKits[k],n=fullKits[type],bought=n*c.buyPrice(k,1),share=bought/c.buyPrice(type,1);
  assert(Number.isInteger(n)&&n>=2,type+': recuperação parcial possível');
  assert(share>=low&&share<=high,type+': '+share.toFixed(2));
  const own=n*cost(inputs)/batch,made=cost(c.C[type]);
  assert(own<bought*.25,type+': fabricar os kits custa bem menos que comprar');
  assert(own<made*.7,type+': com kits próprios, recuperar custa menos que fabricar outra '+own+'/'+made);
 }
 // Uma linha de máquinas só fica mais cara de recuperar à medida que ela própria vale mais.
 for(const k of KITS){const list=types.filter(t=>kitFor(t)===k).sort((a,b)=>c.buyPrice(a,1)-c.buyPrice(b,1));for(let i=1;i<list.length;i++)assert(fullKits[list[i]]>=fullKits[list[i-1]],list[i]);}
});

test('exploração: nenhum caminho entre comprar, fazer, usar e vender kits dá lucro indevido',()=>{
 const c=make(),cost=o=>Object.entries(o).reduce((n,[a,q])=>n+q*c.I[a][2],0);
 for(const [k,kit] of Object.entries(serviceKits)){
  assert(c.buyPrice(k,1)>c.sellPrice(k,1),k+': comprar para revender');
  assert(cost(kit.emergency)>=kit.batch*c.I[k][2],k+': fazer à mão para vender');
  // A margem da fabricação é a de qualquer componente, salvo o arredondamento do preço para cima.
  assert(kit.batch*c.I[k][2]<=cost(kit.inputs)*1.25+kit.batch,k+': fabricar para vender');
  assert(Object.values(companyCatalogs).every(s=>!s.buys.includes(k)),k+': nenhuma empresa compra');
 }
 for(const type of Object.keys(fullKits))assert(Object.values(companyCatalogs).every(s=>!s.buys.includes(type)),type+': recuperar para vender');
 // Pedir, cancelar e trocar de responsável, sem trabalho feito, não muda o estoque.
 const s=site(),m=s.put('generator',0,0,.5);s.go(null);
 for(let i=0;i<20;i++){order(s,0,0,{kits:1+i%3});s.run(1);s.c.maintenance.cancel(s.id(0,0));}
 assert.equal(s.c.inv.mechanicalKit,50);assert.equal(h(m),.5);
});

test('ordens salvas com a regra anterior: reservas e kit aberto continuam valendo',()=>{
 const s=site();s.put('generator',0,0,.3);s.put('furnace',4,0,.1);order(s,0,0);order(s,4,0);
 const raw=JSON.parse(JSON.stringify(s.c.exportState())),at=type=>raw.grid.find(m=>m?.type===type);
 Object.assign(at('generator').service,{kits:2,open:.2});Object.assign(at('furnace').service,{kits:3,open:.25});
 const c=make(raw),before=c.inv.mechanicalKit;assert.equal(c.maintenance.size(),2);
 const g=s.at(0,0,c),f=s.at(4,0,c),walk=(x,n)=>{c.maintenance.setWorker({x:s.o.x+x,z:s.o.z});for(let i=0;i<n;i++)c.tick();};
 walk(4,ticks('mechanicalKit',4));assert.equal(h(f),1);assert.equal(c.inv.mechanicalKit,before+1,'dos 3 reservados, 2 usados');
 walk(0,20);assert(h(g)>.42&&g.service.open>0,'o kit aberto rende o que ainda tinha');assert.equal(g.service.kits,2);
 walk(0,ticks('mechanicalKit',4));assert(h(g)>.999);assert.equal(before+1-c.inv.mechanicalKit,22-2,'0,5 do gerador são 22 kits, 2 já reservados');
});

test('compra: FERRUM vende o mecânico, VÉRTICE o elétrico e o avançado, com o dinheiro da partida',()=>{
 const base=seeded(()=>createFabrik3DCore({upkeep:'advanced',size:192,empty:true,roadPlanner:createVillageRoads})).exportState();base.cash=1e4;
 const c=seeded(()=>createFabrik3DCore({upkeep:'advanced',size:192,empty:true,state:base,roadPlanner:createVillageRoads}));
 for(const [k,key] of [['mechanicalKit','ferrum'],['electricalKit','vertice'],['advancedKit','vertice']]){
  assert.equal(c.sellerOf(k).key,key);assert.equal(c.buyFromCompany(key,k,2,null).ok,false);
  const cash=c.getCash(),r=c.buyFromCompany(key,k,2,c.companySpot(key));assert(r.ok,r.reason);assert.equal(c.inv[k],2);assert.equal(c.getCash(),cash-r.total);
 }
});

test('save: fila, prioridade, reservas, progresso e ajustes voltam iguais e continuam iguais',()=>{
 const s=powered(),{c}=s,st=s.put('maintenance1',5,3);st.stock.electricalKit=20;st.stock.mechanicalKit=5;
 for(let i=0;i<4;i++)s.put('electricfurnace',5+i,0,.3+i/10);s.put('furnace',10,0,.4);
 c.maintenance.order([5,6,7,8].map(x=>s.id(x,0)),{mode:'station'});order(s,10,0,{kits:2,priority:2});c.maintenance.setAutomation({preventive:.6,kits:2});c.maintenance.setCategoryPriority('energy',2);
 s.go(10,0);s.run(33);s.go(null);s.run(20);
 const again=reload(s),strip=x=>JSON.stringify(x.exportState(),(k,v)=>['electricOn','status'].includes(k)?undefined:v);
 assert.equal(strip(again),strip(c));assert.equal(again.maintenance.size(),5);
 for(let i=0;i<400;i++){for(const g of [c,again])for(const z of [0,1])s.at(0,z,g).buf.coal=20;c.tick();again.tick();}
 assert.equal(strip(again),strip(c),'mesma evolução depois de reabrir');
  const busy=site();busy.put('furnace',0,0,.5);busy.go(0,0);order(busy,0,0);busy.run(3);const saved=JSON.stringify(busy.c.exportState());
 const bad=change=>{const v=JSON.parse(saved),m=v.grid.find(m=>m?.service);change(m.service,v,m);assert.throws(()=>make(v));};
 make(JSON.parse(saved));
 bad(o=>o.kits=99);bad(o=>o.kits=-1);bad(o=>o.open=.9);bad(o=>o.p=5);bad(o=>o.mode='x');bad(o=>o.why='x');bad(o=>o.q=0);bad(o=>o.by=3);bad(o=>o.n=50);
 bad((o,v)=>{v.grid[v.grid.indexOf(null)]={type:'belt',dir:0,item:null,service:{...o}};});
 bad((o,v)=>v.maintenance={tools:['toolbox','toolbox']});bad((o,v)=>v.maintenance={tools:[]});bad((o,v)=>v.maintenance.settings={preventive:5});bad((o,v)=>v.maintenance.settings={priorities:{x:1}});
 bad((o,v,m)=>m.wear.trend={at:-1,h:.5});
});

test('jogo fechado: nada avança sem ticks, e sem reparo pago',()=>{
 const s=site(),m=s.put('furnace',0,0,.5);order(s,0,0);s.go(0,0);s.run(5);const v=h(m),c=reload(s);
 assert.equal(h(s.at(0,0,c)),v);assert.equal(c.maintenance.hand(),null,'a presença não vai ao save');
 for(const k of ['repairAt','repairCost'])assert(!(k in c));assert(!('repair' in c.conditionAt(...s.pos(0,0))));
});

test('modo teste: manutenção manual sem peças, e o cancelamento não cria kits',()=>{
 const s=site(16,10,{sandbox:true,stock:0}),m=s.put('electricfurnace',0,0,.5);s.go(0,0);order(s,0,0);s.run(5);s.c.maintenance.cancel(s.id(0,0));assert.equal(s.c.inv.electricalKit,0);
 order(s,0,0);s.run(ticks('electricalKit',2));assert.equal(h(m),1);
});

test('modelos: três estações com peças móveis encadeadas e pivôs, sem animação',async()=>{
 const T=await import('three'),{makeGridHardware}=await import('../grid-hardware-001.js');const sizes=[];
 for(const type of Object.keys(stationRules)){
  const a=makeGridHardware({type,dir:0},0,false);assert(a.moving.length>=5,type);
  const names=a.moving.map(g=>g.name);assert.equal(new Set(names).size,names.length);
  const arm=a.moving.find(g=>g.name.startsWith('garra'));let depth=0;for(let p=arm;p!==a.root;p=p.parent)depth++;assert(depth>=4,'garra → antebraço → braço → coluna');
  const claw=()=>{a.root.updateMatrixWorld(true);return new T.Box3().setFromObject(arm).getCenter(new T.Vector3());},before=claw();
  let column=arm;while(!column.name.startsWith('coluna'))column=column.parent;column.rotation.y+=1;assert(claw().distanceTo(before)>.02,'girar a coluna leva a garra');column.rotation.y-=1;
  a.root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(a.root);sizes.push(b.max.y);
  assert(b.min.x>=-.501&&b.max.x<=1.501&&b.min.z>=-.501&&b.max.z<=1.501,type+' cabe em 2 × 2 '+JSON.stringify(b));
  let tri=0;a.root.traverse(o=>{if(o.isMesh)tri+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});assert(tri<12000,type+' '+tri);
 }
 assert(sizes[2]>sizes[0]);
});
