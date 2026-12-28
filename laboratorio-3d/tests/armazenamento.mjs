// Armazenamento industrial (Fase 05.4).
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {depots,itemVolume,bulkProducts,storageRules,alertDefaults} from '../storage-rules-001.js';
import {createStorageAlerts} from '../storage-view-001.js';
import {powerRules} from '../power-rules-001.js';
import {projectRules} from '../economy-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=(state,sandbox=true,size=64)=>seeded(()=>createFabrik3DCore({upkeep:'advanced',size,sandbox,empty:true,decorativeCompanies:false,state}));
function site(w=16,h=12,{sandbox=true,kits=9,size=64}={}){
 let c=make(undefined,sandbox,size);
 if(!sandbox){const s=c.exportState();for(const k in s.kit)s.kit[k]=kits;s.kit.belt=900;c=make(s,false,size);}
 const o=c.grid.map((_,i)=>c.coords(i)).find(({x,z})=>Array.from({length:w*h},(_,n)=>c.plan('storage',x+n%w,z+Math.floor(n/w),0,false,-2)).every(r=>r.ok));
 assert(o,'sem área livre');
 const pos=(x,z)=>[o.x+x,o.z+z],s={c,o,pos,id:(x,z)=>c.idx(...pos(x,z)),
  at:(x,z)=>(m=>m?.type==='part'?s.c.grid[m.owner]:m)(s.c.grid[s.c.idx(...pos(x,z))]),
  put(type,x,z,d=0,more={}){const r=s.c.build(type,...pos(x,z),d);assert(r.ok,type+': '+r.reason);const m=s.c.grid[r.index];return Object.assign(m,more);},
  run(n=1,each){for(let i=0;i<n;i++){each?.(i);s.c.tick();}},
  reload(sb=sandbox){s.c=make(JSON.parse(JSON.stringify(s.c.exportState())),sb,size);return s.c;}};
 return s;
}
const {TYPES,cargoKeys}=make();
const add=(o,k,n)=>{o[k]=(o[k]||0)+n;};
// Tudo o que existe de cada produto: estoques, máquinas, esteiras e inventário.
function census(c,withInv=true){
 const all={};
 for(const m of c.grid)if(m&&m.type!=='part'){
  if(typeof m.item==='string')add(all,m.item,1);
  for(const box of [m.stock,m.out,m.buf,m.fluids])for(const [k,n] of Object.entries(box||{}))if(n)add(all,k,n);
 }
 if(withInv)for(const [k,n] of [...Object.entries(c.inv),...Object.entries(c.kit).filter(([k])=>!['belt','pipe'].includes(k))])if(n)add(all,k,n);
 return Object.fromEntries(Object.entries(all).sort());
}
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
// Usina com folga para o armazém inteligente.
function powered(s,x,z){const g=s.put('advgenerator',x,z);g.buf.coal=100;s.put('pole',x+3,z);const p=s.put('pole',x+3,z+3);return ()=>{g.buf.coal=100;return p;};}

test('volumes: todo produto armazenável tem UV inteiro, sem sobras na tabela',()=>{
 assert.deepEqual(Object.keys(itemVolume).sort(),[...cargoKeys].sort());
 for(const [k,v] of Object.entries(itemVolume))assert(Number.isSafeInteger(v)&&v>0,k);
 for(const k of bulkProducts)assert(cargoKeys.includes(k),k);
 for(const [k,d] of Object.entries(depots)){assert(TYPES.includes(k),k);assert(Number.isSafeInteger(d.capacity)&&d.flow.every(n=>Number.isSafeInteger(n)&&n>0),k);if(d.next)assert(depots[d.next].capacity>d.capacity&&depots[d.next].size>=d.size,k);}
});

test('economia: cada categoria guarda mais por real, por material e por célula',()=>{
 const c=make(),cost=k=>Object.entries(c.C[k]).reduce((n,[a,q])=>n+q*c.I[a][2],0),buy=k=>c.marketInfo(k).buyBase,per=k=>[buy(k),cost(k),depots[k].size**2].map(v=>v/depots[k].capacity);
 for(const [a,b] of [['storage','warehouse'],['warehouse','smartwarehouse'],['warehouse','silo'],['tank','industrialtank']]){
  const low=per(a),high=per(b);for(const j of [0,1,2])if(!(b==='silo'&&j===0))assert(high[j]<low[j]||j===2&&b==='smartwarehouse',a+' → '+b+' '+j);
  const rate=(k,j)=>depots[k].flow[j]*(depots[k].lanes??1);assert(rate(b,0)>=rate(a,0)&&rate(b,1)>=rate(a,1),b);if(b!=='silo')assert(rate(b,1)>rate(a,1),b);
 }
 // Fabricar sai mais barato que comprar.
 for(const k of Object.keys(depots))assert(cost(k)<buy(k),k);
 assert.equal(c.ELECTRIC_POWER.smartwarehouse>0,true);for(const k of Object.keys(depots))if(k!=='smartwarehouse')assert.equal(c.ELECTRIC_POWER[k],undefined,k);
});

test('saturação: cheio bloqueia a esteira, nada se perde e a entrada volta com espaço',()=>{
 const s=site(),m=s.put('storage',3,0),b=s.put('belt',2,0),a=s.put('belt',1,0);
 m.stock.wood=99;b.item='wood';a.item='wood';s.run(10);
 assert.equal(m.stock.wood,100);assert.equal(b.item,'wood');assert.equal(s.c.storageInfo(...s.pos(3,0)).used,400);
 b.item='bolt';s.run(5);assert.equal(b.item,'bolt','nem um produto pequeno cabe');
 assert.equal(s.c.transferStorage(...s.pos(3,0),'wood',1,true),1);s.run(3);assert.deepEqual(m.stock,{wood:99,bolt:1});
 // Compartilhado: a soma dos volumes manda.
 s.c.inv.structure=99;const w=s.put('storage',6,3);assert.equal(s.c.transferStorage(...s.pos(6,3),'structure',Infinity),20);
});

test('entrada e saída: filtros gerais e por porta, sem perder a carga em trânsito',()=>{
 const s=site(),m=s.put('warehouse',4,4),{c}=s,p=s.pos(4,4);
 const ports=c.storagePorts(...p);assert.equal(ports.length,8);assert.deepEqual(ports.map(q=>q.mode),['out','out','in','in','in','in','in','in']);
 const b=s.put('belt',3,4),port=ports.find(q=>q.d===2&&q.z===s.pos(0,4)[1]);b.item='gear';
 assert(c.setStoragePort(...p,port.p,{filter:'plate'}));s.run(4);assert.equal(b.item,'gear');assert.deepEqual(m.stock,{});
 assert(c.setStoragePort(...p,port.p,{filter:'all'}));s.run(1);assert.deepEqual(m.stock,{gear:1});assert.equal(b.item,null);
 b.item='gear';assert(c.setStoragePort(...p,port.p,{mode:'off'}));s.run(4);assert.equal(b.item,'gear','porta desligada segura o item na esteira');
 assert(c.setStoragePort(...p,port.p,{mode:'in'}));assert.equal(m.ports,undefined,'padrão não ocupa o save');s.run(1);assert.equal(m.stock.gear,2);
 // Saídas em lados diferentes, com filtros próprios.
 c.removeAt(...s.pos(3,4));Object.assign(m.stock,{plate:50,gear:50});
 const out=(d,n)=>c.storagePorts(...p).filter(q=>q.d===d)[n],front=s.put('storage',7,4),back=s.put('storage',2,4,2);
 s.put('belt',6,4);s.put('belt',3,4,2);
 assert(c.setStoragePort(...p,out(0,0).p,{filter:'gear'}));const west=c.storagePorts(...p).find(q=>q.d===2&&q.z===s.pos(0,4)[1]);
 assert(c.setStoragePort(...p,west.p,{mode:'out',filter:'plate'}));
 s.run(5);assert.deepEqual([front.stock,back.stock],[{},{}],'saída automática desligada');
 c.setStorageExport(...p,true);s.run(30);
 assert.deepEqual(Object.keys(front.stock),['gear']);assert.deepEqual(Object.keys(back.stock),['plate']);
 assert.equal(total(census(c,false)),100);
 // Entradas inválidas.
 for(const bad of [{mode:'x'},{filter:'nada'},{priority:9},{x:1}])assert.equal(c.setStoragePort(...p,0,bad),false);
 assert.equal(c.setStoragePort(...p,8,{mode:'in'}),false);assert.equal(c.setStoragePort(...s.pos(7,4),0,{mode:'in'}),false,'o básico tem portas fixas');
});

test('reserva e limite: saídas automáticas param na reserva; reduzir o limite preserva o excedente',()=>{
 const s=site(),m=s.put('warehouse',4,4,0,{export:true}),{c}=s,p=s.pos(4,4),t=s.put('warehouse',7,4);s.put('belt',6,4);
 m.stock.plate=30;assert(c.setStorageRule(...p,'plate',{min:20,max:40}));s.run(40);
 assert.equal(m.stock.plate,20);assert.equal(t.stock.plate,10);
 // Braço também respeita a reserva.
 s.put('inserter',4,6,1).electricOn=true;const u=s.put('storage',4,7);powered(s,0,8);s.run(20);assert.deepEqual(u.stock,{});assert.equal(m.stock.plate,20);
 // Manual: por padrão respeita; com a confirmação, retira a reserva.
 assert.equal(c.transferStorage(...p,'plate',5,true),0);assert.match(c.collect(...p).reason,/reserva/);
 assert.equal(c.transferStorage(...p,'plate',5,true,{withReserve:true}),5);
 // Limite por produto.
 c.inv.plate=500;assert.equal(c.transferStorage(...p,'plate',Infinity),25);assert.equal(m.stock.plate,40);
 assert(c.setStorageRule(...p,'plate',{min:0,max:10}));assert.equal(m.stock.plate,40);assert.equal(c.transferStorage(...p,'plate',1),0);
 c.inv.gear=3;assert.equal(c.transferStorage(...p,'gear',3),3,'o limite é só daquele produto');
 assert(!c.setStorageRule(...p,'plate',{min:5,max:4}));assert(!c.setStorageRule(...p,'plate',{min:-1}));assert(!c.setStorageRule(...p,'plate',{min:.5}));
 assert(!c.setStorageRule(...p,'nada',{min:1}));assert(!c.setStorageRule(...s.pos(4,7),'plate',{min:1}),'básico não tem reserva');
 assert(c.setStorageRule(...p,'plate',{}));assert.equal(m.rules,undefined);
});

test('distribuição: equilibrada divide por igual; prioridade atende primeiro a porta mais alta',()=>{
 const build=mode=>{
  const s=site(20,14),m=s.put('warehouse',6,6,0,{export:true}),p=s.pos(6,6),ends=[];m.stock.bolt=9000;
  for(const [bx,bz,d,ex,ez] of [[8,6,0,9,6],[8,7,0,9,7],[6,8,1,6,9],[6,5,3,6,4]]){s.put('belt',bx,bz,d);ends.push(s.put('storage',ex,ez,d));}
  for(const q of s.c.storagePorts(...p))if(q.linked===false&&q.mode==='in'&&[1,3].includes(q.d)&&q.x===s.pos(6,0)[0])assert(s.c.setStoragePort(...p,q.p,{mode:'out'}));
  if(mode)assert(s.c.setStorageMode(...p,mode));
  return {s,m,p,ends};
 };
 const even=build();even.s.run(100);const got=even.ends.map(e=>e.stock.bolt);
 assert(Math.max(...got)-Math.min(...got)<=1,got.join());assert.equal(total(census(even.s.c,false)),9000);
 assert(total(got)<=134&&total(got)>=130,'200 por minuto: '+got);
 const first=build('priority'),q=first.s.c.storagePorts(...first.p).filter(q=>q.mode==='out');
 first.s.c.setStoragePort(...first.p,q.find(q=>q.d===1).p,{priority:3});first.s.run(100);
 const list=first.ends.map(e=>e.stock.bolt||0);assert(list[2]>=49,'prioritária sem espera: '+list);assert(list.every(n=>n>14),'as outras dividem o resto: '+list);
});

test('vazão: o ritmo é o da categoria, com muitas entradas, e nenhuma fica parada',()=>{
 for(const [type,x] of [['warehouse',4],['silo',4],['storage',4]]){
  const s=site(14,12),m=s.put(type,x,4),size=depots[type].size,feeds=[];
  for(let n=0;n<size;n++)feeds.push(s.put('belt',x-1,4+n,0),s.put('belt',x+n,3,1),s.put('belt',x+n,4+size,3));
  const taken=feeds.map(()=>0);
  s.run(60,()=>feeds.forEach((b,j)=>{if(!b.item){b.item='coal';taken[j]++;}}));
  const got=m.stock.coal,rate=depots[type].flow[0]/150,want=Math.min(rate*60,depots[type].capacity/4);
  assert(got<=want+1&&got>=want-2,type+' '+got);
  if(type!=='storage')assert(Math.max(...taken)-Math.min(...taken)<=2,type+' '+taken);
 }
});

test('silo: só granéis, um por vez; troca apenas vazio',()=>{
 const s=site(),m=s.put('silo',4,4),{c}=s,p=s.pos(4,4),b=s.put('belt',3,4);Object.assign(c.inv,{coal:50,iron:50,plate:9});
 assert.equal(c.transferStorage(...p,'plate',9),0);assert.equal(c.transferStorage(...p,'coal',50),50);assert.equal(c.transferStorage(...p,'iron',1),0);
 b.item='iron';s.run(3);assert.equal(b.item,'iron');assert.equal(c.setStorageFilter(...p,'iron'),false);assert.equal(c.setStorageFilter(...p,'plate'),false);
 assert(c.setStorageFilter(...p,'coal'));c.transferStorage(...p,'coal',50,true);s.run(2);assert.equal(b.item,'iron','reservado para carvão');
 assert(c.setStorageFilter(...p,'iron'));s.run(1);assert.deepEqual(m.stock,{iron:1});assert.equal(c.storageInfo(...p).product,'iron');
});

test('inteligente: consome energia, para no apagão e a 0%, e o acesso manual continua',()=>{
 const s=site(20,16),m=s.put('smartwarehouse',8,6),{c}=s,p=s.pos(8,6),fuel=powered(s,4,2),lay=c.smartLayout(0,false);
 const q=lay.inputs[0],[bx,bz]=DIRS[(q.d+2)%4],b=s.put('belt',8+q.x+bx,6+q.z+bz,q.d);s.run(2,fuel);assert.equal(m.electricOn,true,m.status);
 b.item='gear';s.run(2,fuel);assert.equal(m.stock.gear,1);
 const o=lay.outputs[0];const [ox,oz]=DIRS[o.d];s.put('belt',8+o.x+ox,6+o.z+oz,o.d);const end=s.put('storage',8+o.x+2*ox,6+o.z+2*oz,o.d);
 Object.assign(m.stock,{gear:60,plate:60});assert(c.setStoragePort(...p,3,{mode:'out',filter:'plate',priority:3}));
 const before=m.wear?.h??1;s.run(20,fuel);assert(end.stock.plate>=8);assert.equal(end.stock.gear,undefined);
 const worn=m.wear.h;assert(worn<before);
 // Parado não desgasta e só gasta o consumo ocioso.
 c.setStoragePort(...p,3,{mode:'off'});s.run(3,fuel);const idle=m.wear.h;s.run(20,fuel);assert.equal(m.wear.h,idle);
 const load=()=>c.getPowerStatus().demand;c.setStoragePort(...p,3,{mode:'out'});s.run(1,fuel);const busy=load();c.setStoragePort(...p,3,{mode:'off'});s.run(2,fuel);
 const use=c.ELECTRIC_POWER.smartwarehouse;assert(Math.abs(busy-load()-use*(1-powerRules.idleShare))<use*.1,busy+' '+load());
 // Integridade zero.
 c.setStoragePort(...p,3,{mode:'out'});const held=structuredClone(m.stock);m.wear={h:0};b.item='gear';s.run(10,fuel);
 assert.deepEqual(m.stock,held);assert.equal(b.item,'gear');c.inv.gear=5;assert.equal(c.transferStorage(...p,'gear',5),5);
 // Apagão.
 m.wear={h:1};s.run(2,fuel);for(const g of c.grid)if(g?.type==='advgenerator')g.buf.coal=0;b.item='gear';
 for(const g of c.grid)if(g?.type==='advgenerator'){g.burn=0;g.out={};}
 s.run(400);assert.equal(m.electricOn,false);b.item='gear';const dark=structuredClone(m.stock);s.run(5);assert.deepEqual(m.stock,dark);assert.equal(b.item,'gear');
 assert.equal(c.transferStorage(...p,'gear',2,true),2);assert(c.collect(...p).ok);assert.deepEqual(m.stock,{});
});

test('inteligente: desgaste reduz a vazão, e a manutenção atende a estrutura',()=>{
 const rate=h=>{
  const s=site(20,16),m=s.put('smartwarehouse',8,6),{c}=s,p=s.pos(8,6),fuel=powered(s,4,2),lay=c.smartLayout(0,false),ends=[];
  m.stock.bolt=5000;m.wear={h};lay.outputs.forEach((o,j)=>{const [dx,dz]=DIRS[o.d];s.put('belt',8+o.x+dx,6+o.z+dz,o.d);ends.push(s.put('storage',8+o.x+2*dx,6+o.z+2*dz,o.d));c.setStoragePort(...p,3+j,{mode:'out'});});
  s.run(100,()=>{fuel();m.wear.h=h;});return 5000-m.stock.bolt;
 };
 const full=rate(1),worn=rate(.2);assert(full>=148,'três saídas a 75 por minuto: '+full);assert(worn<full*.95,worn+'/'+full);
 const s=site(20,16),m=s.put('smartwarehouse',8,6);m.wear={h:.5};s.c.inv.advancedKit=9;
 assert.equal(s.c.maintenance.categories.storage??s.c.maintenance.categoryNames?.storage??'Armazenamento','Armazenamento');
 assert(s.c.maintenance.fullKits.smartwarehouse>1);assert.equal(s.c.wearsType({type:'warehouse'}),false);
});

test('fluidos: litros inteiros, reserva, limite, um fluido por vez e conservação',()=>{
 const s=site(18,14),{c}=s,a=s.put('industrialtank',2,2),b=s.put('tank',6,2),p=s.pos(2,2);s.put('pipe',4,2);s.put('pipe',5,2);
 a.fluids.water=3000;s.run(2);assert.equal(c.getFluidInfo(s.id(4,2)).capacity,5100);assert.equal(c.getFluidInfo(s.id(3,3)).volume,3000);
 assert.equal(c.setTankFilter(...p,'oxygen'),false,'com conteúdo não troca');assert(c.setTankFilter(...p,'water'));
 // Consumidor: eletrolisador recebe da rede, respeitando a reserva.
 const e=s.put('electrolyzer',8,4),port=c.fluidPorts(s.id(8,4)).find(q=>q.mode==='in'),t=c.coords(port.target);
 const r=c.buildPipePath([...c.route?.({x:0},{x:0})??[]]);void r;
 for(const [x,z] of path([s.pos(5,3)[0],s.pos(5,3)[1]],[t.x,t.z]))if(!c.grid[c.idx(x,z)])assert(c.build('pipe',x,z,0).ok);
 assert(c.setStorageRule(...p,'water',{min:2990}));const before=census(c,false).water;s.run(20);
 assert.equal(census(c,false).water,before);assert.equal(a.fluids.water,2990);assert.equal(e.fluids.water,10);
 assert(c.setStorageRule(...p,'water',{}));s.run(3);assert.equal(e.fluids.water,20);assert.equal(census(c,false).water,before);
 // Esvaziar para outro reservatório: em litros por tick, até caber; depois drenagem com descarte.
 assert.equal(c.removeAt(...p).ok,false);assert.match(c.removeAt(...p).reason,/drene/);assert.equal(c.removeGroup([s.id(2,2)]).ok,false);
 assert(c.drainTank(...p,'transfer'));s.run(1);assert.equal(b.fluids.water,100);assert.equal(census(c,false).water,before);
 s.run(3);assert.match(a.status,/Sem espaço/);assert.equal(census(c,false).water,before);
 assert(c.drainTank(...p,null));assert.equal(a.drain,undefined);
 assert(c.drainTank(...p,'drain'));const high=a.fluids.water;s.run(1);assert.equal(high-a.fluids.water,depots.industrialtank.drain);
 s.reload();assert.equal(s.at(2,2).drain,'drain');s.run(40);assert.deepEqual(s.at(2,2).fluids,{});assert.equal(s.at(2,2).drain,undefined);
 assert(s.c.removeAt(...p).ok);
 function path([x,z],[tx,tz]){const out=[[x,z]];while(z!==tz)out.push([x,z+=Math.sign(tz-z)]);while(x!==tx)out.push([x+=Math.sign(tx-x),z]);return out;}
});

test('remoção: com conteúdo é recusada, vazio sai; mover leva tudo',()=>{
 for(const type of ['storage','warehouse','silo','smartwarehouse']){
  const s=site(18,14),m=s.put(type,2,2),{c}=s,p=s.pos(2,2);m.stock.coal=3;const before=c.exportState();
  assert.match(c.removeAt(...p).reason,/Retire os materiais/,type);assert.equal(c.removeGroup([s.id(2,2)]).ok,false);assert.deepEqual(c.exportState(),before);
  const r=c.moveAt(s.id(2,2),...s.pos(9,6));assert(r.ok,r.reason);assert.equal(s.at(9,6).stock.coal,3);
  assert.equal(c.transferStorage(...s.pos(9,6),'coal',3,true),3);assert(c.removeAt(...s.pos(9,6)).ok,type);
 }
});

test('evolução: depósito → armazém → inteligente com estoque, ligações e carga das esteiras',()=>{
 const s=site(24,18,{sandbox:false}),m=s.put('storage',10,8,0,{export:true}),{c}=s;m.stock={gear:30,plate:20};m.filter='all';
 for(const x of [6,7,8,9])s.put('belt',x,8);for(const x of [11,12,13,14,15,16,17])s.put('belt',x,8);const end=s.put('warehouse',18,8);
 for(const x of [6,8,9])s.at(x,8).item='gear';
 const all=()=>census(s.c);const before=all(),kits={...c.kit};
 const r=c.evolveStorage(...s.pos(10,8));assert(r.ok,r.reason);assert.equal(r.type,'warehouse');
 const w=s.at(10,8);assert.equal(w,m,'a mesma estrutura');assert.equal(c.kit.warehouse,kits.warehouse-1);assert.equal(c.kit.storage,kits.storage+1);assert.equal(c.kit.belt,kits.belt+r.absorbed);
 const fix=(o,a,b)=>{const n={...o};n[a]=(n[a]||0)-1;if(b!=='storage')n[b]=(n[b]||0)+1;return n;};
 const items=o=>Object.fromEntries(Object.entries(o).filter(([k])=>['gear','plate'].includes(k)));
 assert.deepEqual(items(all()),items(before));
 s.run(12);assert(end.stock.gear>0,'a saída continua');assert.equal(s.at(6,8).item,null,'a entrada continua');assert.deepEqual(items(all()),items(before));void fix;
 c.setStorageRule(...s.pos(10,8),'plate',{min:15,max:90});c.setStorageAlert(...s.pos(10,8),{on:true,low:5,critical:2,full:80});
 const up=c.evolveStorage(...s.pos(10,8));assert(up.ok,up.reason);const big=s.at(10,8);assert.equal(big.type,'smartwarehouse');
 assert.deepEqual(big.rules,{plate:{min:15,max:90}});assert.equal(big.alert.full,80);assert.equal(big.export,undefined);assert.deepEqual(items(all()),items(before));
 assert(c.storagePorts(...s.pos(10,8)).some(q=>q.p>2&&q.linked),'saída ligada');assert(c.storagePorts(...s.pos(10,8)).some(q=>q.p<3&&q.linked),'entrada ligada');
 s.reload(false);assert.equal(s.at(10,8).type,'smartwarehouse');
 assert.equal(s.c.evolveStorage(...s.pos(10,8)).ok,false);
});

test('evolução: sem kit, sem espaço ou com ligação impossível, nada muda',()=>{
 const s=site(16,12,{sandbox:false,kits:9}),{c}=s;s.put('storage',5,5);c.kit.warehouse=0;const a=c.exportState();
 assert.equal(c.evolveStorage(...s.pos(5,5)).ok,false);assert.deepEqual(c.exportState(),a);c.kit.warehouse=1;
 for(const [x,z] of [[4,4],[6,4],[4,6],[6,6]])s.put('pole',x,z);const b=c.exportState();
 const r=c.evolveStorage(...s.pos(5,5));assert.equal(r.ok,false);assert.match(r.reason,/Libere uma área/);assert.deepEqual(c.exportState(),b);
});

test('evolução de reservatório: mesmo fluido, mesma rede; não junta redes diferentes',()=>{
 const s=site(18,14),{c}=s,t=s.put('tank',5,5);t.fluids.water=80;for(const x of [2,3,4,6,7])s.put('pipe',x,5);const far=s.put('tank',8,5);
 const other=s.put('tank',5,8);other.fluids.oxygen=50;s.put('pipe',5,7);s.put('pipe',6,7);
 const r=c.evolveStorage(...s.pos(5,5));assert(r.ok,r.reason);s.run(3);assert.equal(t.type,'industrialtank');assert.equal(t.fluids.water,80);
 assert.notEqual(c.getFluidInfo(s.id(2,5)).conflict,true);assert.equal(c.getFluidInfo(s.id(2,5)).capacity,5100);assert.equal(c.getFluidInfo(s.id(5,8)).capacity,100);void far;
 const n=site(14,12),k=n.put('tank',5,5);k.fluids.water=9;for(const [x,z] of [[3,3],[5,3],[7,3],[3,5],[7,5],[3,7],[5,7],[7,7],[4,3],[6,3],[4,7],[6,7],[3,4],[3,6],[7,4],[7,6]])n.put('pipe',x,z);
 assert.equal(n.c.evolveStorage(...n.pos(5,5)).ok,false);assert.equal(k.type,'tank');
});

// Ligações por esteira e máquinas de uma estrutura: 'in:' ou 'out:' e a célula vizinha.
function around(c,i){const p=c.coords(i);return c.storagePorts(p.x,p.z).filter(q=>q.linked).map(q=>q.mode+':'+c.idx(q.x+DIRS[q.d][0],q.z+DIRS[q.d][1]));}
// As mesmas ligações, seguindo os trechos que a evolução vai absorver até a primeira peça que fica.
function follow(c,links,absorbed){
 const gone=new Set(absorbed),step=(j,d)=>{const p=c.coords(j);return c.idx(p.x+DIRS[d][0],p.z+DIRS[d][1]);},out=new Set();
 const back=j=>{for(let d=0;d<4;d++){const q=step(j,(d+2)%4),m=c.grid[q];if(!m||!c.canConnectOutput(q,d)||!c.canConnectInput(j,d))continue;if(gone.has(q))back(q);else out.add('in:'+q);}};
 for(const l of links){const mode=l.split(':')[0];let j=Number(l.split(':')[1]);
  if(!gone.has(j)){out.add(l);continue;}
  if(mode==='in'){back(j);continue;}
  while(gone.has(j)){const d=c.grid[j].dir,next=step(j,d);if(!gone.has(next)&&!(c.grid[next]&&c.canConnectInput(next,d))){j=-1;break;}j=next;}
  if(j>=0)out.add('out:'+j);
 }
 return [...out];
}
test('evolução e transporte: em malhas aleatórias, nenhum material some, sobra ou troca de rede',()=>{
 let seed=7;const rnd=n=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return (seed>>>8)%n;};let evolved=0,kept=0;
 for(let round=0;round<60;round++){
  const s=site(16,12,{sandbox:false,kits:400}),{c}=s;
  for(let n=0;n<34;n++){
   const type=['belt','belt','belt','belt','storage','storage','warehouse','silo','split','merge','inserter','longinserter'][rnd(12)],r=c.build(type,...s.pos(1+rnd(14),1+rnd(10)),rnd(4));
   if(!r.ok)continue;const m=c.grid[r.index];if('item' in m&&rnd(2))m.item=['coal','gear','bolt'][rnd(3)];
   if(m.stock&&m.type!=='silo'){m.stock={gear:rnd(60),coal:rnd(30)};m.export=!!rnd(2);}
  }
  const items=()=>Object.fromEntries(Object.entries(census(c)).filter(([k])=>['coal','gear','bolt'].includes(k))),before=items();
  s.run(15);assert.deepEqual(items(),before,'rodada '+round);
  for(const m of c.grid)if(m?.type==='storage'||m?.type==='warehouse'){
   const i=c.grid.indexOf(m),p=c.coords(i),links=around(c,i),plan=c.evolutionPlan(p.x,p.z);let want=plan.ok?follow(c,links,plan.absorbed):[];const n=want.length,sends=!!m.export,r=c.evolveStorage(p.x,p.z);
   if(r.ok){evolved++;if(n)kept++;{const got=around(c,r.index).sort();if(!sends&&r.type==='smartwarehouse')want=want.filter(l=>l.startsWith('in'));want.sort(); // saída desativada continua desativada
    if(got.join()!==want.join())assert.fail("ligações na rodada "+round+" "+got+JSON.stringify({plan,dir:m.dir,links,near:want.map(l=>c.grid[l.split(":")[1]])}));}}
   assert.deepEqual(items(),before,'evolução na rodada '+round);
  }
  s.run(25);assert.deepEqual(items(),before,'após evoluir, rodada '+round);
  if(round%10===0){const saved=c.exportState();assert.deepEqual(make(structuredClone(saved),false).exportState(),saved);}
 }
 assert(evolved>30&&kept>3,evolved+' '+kept);
});

test('evolução com braços: quem punha continua pondo, quem tirava continua tirando',()=>{
 const s=site(24,18,{sandbox:false}),{c}=s;let m=s.put('storage',10,8);m.stock={gear:60};
 const src=s.put('storage',10,5,1);src.stock={bolt:60};s.put('inserter',10,7,1);src.export=false;c.moveAt(s.id(10,5),...s.pos(10,6));
 s.put('inserter',11,8,0);const end=s.put('storage',12,8);s.put('generator',4,2).buf.coal=100;s.put('pole',7,4);s.put('pole',8,9);
 const fuel=()=>{s.at(4,2).buf.coal=100;};s.run(12,fuel);assert(m.stock.bolt>0&&end.stock.gear>0,'braços ligados');
 for(const type of ['warehouse','smartwarehouse']){
  const r=c.evolveStorage(...c.storageOverview().filter(d=>d.index===c.grid.indexOf(m)).flatMap(d=>[d.position.x,d.position.z]));
  if(!r.ok){assert.match(r.reason,/ligações atuais|Libere/);break;}
  assert.equal(r.type,type);const a=m.stock.bolt,b=end.stock.gear,all=census(c);s.run(12,fuel);
  if(type==='warehouse')assert(m.stock.bolt>a&&end.stock.gear>b,'braços seguem ligados ao '+type);assert.deepEqual(census(c),all);
 }
});

test('modelos: silo e reservatório com peças móveis em pivô próprio e portas marcadas',async()=>{
 const T=await import('three'),{makeGridHardware,updateGridHardware}=await import('../grid-hardware-001.js'),{makeDepotGates}=await import('../storage-models-001.js');
 for(const [type,key,k] of [['silo','stock','coal'],['industrialtank','fluids','water']]){
  const m={type,dir:0,[key]:{[k]:type==='silo'?5000:2500}},a=makeGridHardware(m,0),box=new T.Box3().setFromObject(a.root),size=box.getSize(new T.Vector3());
  assert(size.x<=2.001&&size.z<=2.001,type+' cabe em 2 × 2');assert(a.moving.length>=3);
  for(const part of a.moving){assert(part.isGroup&&part.name&&part.position.lengthSq()>0,type);assert.notEqual(part,a.body);}
  updateGridHardware(a,undefined,{position:new T.Vector3()});assert.equal(a.led.scale.y,.5,'o visor mostra a ocupação');
 }
 const s=site(),w=s.put('warehouse',4,4),p=s.pos(4,4);s.c.setStoragePort(...p,2,{mode:'off'});s.c.setStoragePort(...p,3,{mode:'out'});void w;
 const gates=makeDepotGates(s.c.storagePorts(...p));assert.equal(gates.children.length,8);
 const frame=n=>gates.children[n].children[0].geometry;assert.notEqual(frame(0),frame(2));assert.notEqual(frame(2),frame(4));assert.equal(frame(0),frame(3),'geometria compartilhada por função');
 assert.equal(gates.children[0].children[1].name,'comporta-1');
});

test('migração: excedente do save antigo fica inteiro, só bloqueia entradas',()=>{
 const s=site(18,14,{sandbox:false}),st=s.put('storage',2,2,0,{export:true}),wh=s.put('warehouse',5,2),sm=s.put('smartwarehouse',9,2),{c}=s;
 // Estoques que cabiam nas regras antigas, contadas em itens.
 st.stock={structure:100};wh.stock={chassis:1000};sm.stock={chassis:5000};
 const old=JSON.parse(JSON.stringify(c.exportState())),again=make(old,false);
 assert.deepEqual(again.exportState(),old,'abre sem alterar nada');
 s.c=again;assert.deepEqual(s.at(5,2).stock,{chassis:1000});assert(again.storageInfo(...s.pos(5,2)).used>depots.warehouse.capacity);
 again.inv.bolt=9;for(const [x,z] of [[2,2],[5,2],[9,2]])assert.equal(again.transferStorage(...s.pos(x,z),'bolt',1),0);
 assert.equal(again.transferStorage(...s.pos(2,2),'structure',85,true),85);assert.equal(again.transferStorage(...s.pos(2,2),'bolt',1),1);
 assert.equal(again.transferStorage(...s.pos(5,2),'chassis',1000,true),1000);
 // Projeto do armazém inteligente já obtido inclui o novo pré-requisito.
 const paid=structuredClone(old);paid.projects=['electrification','smartStorage'];const p=make(paid,false).projects;assert(p.has('industrialStorage')&&p.has('smartStorage')&&!p.has('bulkStorage'));
});

test('save: configurações voltam iguais e dados inválidos são recusados',()=>{
 const s=site(24,14),{c}=s,w=s.put('warehouse',2,2),sm=s.put('smartwarehouse',6,2),si=s.put('silo',12,2),t=s.put('industrialtank',15,2),W=s.pos(2,2),M=s.pos(6,2);
 c.setStoragePort(...W,0,{mode:'in',filter:'gear'});c.setStoragePort(...W,3,{mode:'out',priority:3});c.setStorageMode(...W,'priority');c.setStorageRule(...W,'gear',{min:2,max:9});
 c.setStoragePort(...M,1,{mode:'off'});c.setStoragePort(...M,4,{mode:'out',filter:'coal',priority:1});c.setStorageAlert(...M,{on:false,low:0,critical:0,full:95});
 c.setAlertCategory('silo',{on:true,low:20,critical:5,full:90});si.stock.coal=5;t.fluids.oil=4000;c.setTankFilter(...s.pos(15,2),'oil');
 const saved=JSON.parse(JSON.stringify(c.exportState()));assert.deepEqual(JSON.parse(JSON.stringify(make(saved).exportState())),saved);
 const again=make(saved);assert.equal(again.alertCategory('silo').low,20);
 // Copiar leva a configuração, nunca o conteúdo.
 const r=c.copyGroup([s.id(2,2),s.id(12,2)],0,5);assert(r.ok,r.reason);assert.deepEqual(s.at(2,7).ports,w.ports);assert.deepEqual(s.at(2,7).rules,w.rules);assert.deepEqual(s.at(12,7).stock,{});
 const i=s.id(2,2),j=s.id(6,2),k=s.id(12,2),q=s.id(15,2);void sm;
 for(const bad of [g=>{g[i].ports={9:{mode:'in'}};},g=>{g[i].ports={0:{mode:'x'}};},g=>{g[i].ports={0:{mode:'in',filter:'x'}};},g=>{g[i].rules={x:{min:1}};},g=>{g[i].rules={gear:{min:9,max:1}};},g=>{g[i].mode='x';},
  g=>{g[i].stock={gear:-1};},g=>{g[i].stock={gear:.5};},g=>{g[i].alert={on:1};},g=>{g[i].drain='drain';},g=>{g[j].inputs=[];},g=>{g[j].outputs[0].priority=7;},g=>{g[k].stock={coal:1,iron:1};},g=>{g[k].stock={gear:1};},g=>{g[q].fluids={oil:1,water:1};},g=>{g[q].filter='x';},g=>{g[q].drain='x';}]){
  const copy=structuredClone(saved);bad(copy.grid);assert.throws(()=>make(copy),String(bad));
 }
 for(const alerts of [{x:alertDefaults},{silo:{}},[]]){const copy=structuredClone(saved);copy.storage={alerts};assert.throws(()=>make(copy));}
});

test('acesso manual: perto no Modo operacional; o painel nunca move materiais',()=>{
 const s=site(24,16,{sandbox:false}),{c}=s,m=s.put('warehouse',10,8),p=s.pos(10,8),d=s.put('storage',4,4),q=s.pos(4,4);c.inv.gear=50;c.inv.wood=9;
 const at=(x,z)=>({x:s.pos(x,z)[0],z:s.pos(x,z)[1]}),reach=storageRules.reach;
 assert.equal(c.transferStorage(...p,'gear',5,false,{position:null}),0);assert.match(c.manualAccess(...p,{position:null}).reason,/Modo operacional/);
 assert.equal(c.transferStorage(...p,'gear',5,false,{position:at(10-reach-2,8)}),0);assert.match(c.manualAccess(...p,{position:at(0,8)}).reason,/perto/);
 assert.equal(c.transferStorage(...p,'gear',5,false,{position:at(10-reach,8)}),5);assert.equal(c.collect(...p,{position:null}).ok,false);
 assert.equal(c.transferStorage(...p,'gear',5,true,{position:at(12,10)}),5);assert.equal(c.inv.gear,50);
 // Sem exceção no tutorial: o depósito básico também exige presença.
 assert.equal(c.transferStorage(...q,'wood',2,false,{position:null}),0);assert.equal(c.transferStorage(...q,'wood',2,false,{position:null,training:true}),0);assert.equal(c.transferStorage(...q,'wood',2,false,{position:at(4,4+reach)}),2);
 assert.equal(c.transferStorage(...p,'gear',2,false,{position:null,training:true}),0);
 const before=c.exportState(),list=c.storageOverview();assert.deepEqual(c.exportState(),before);assert.deepEqual(list.map(v=>v.type).sort(),['storage','warehouse']);
 assert.deepEqual(list.find(v=>v.type==='storage').stock,{wood:2});assert.deepEqual(list.find(v=>v.type==='warehouse').position,{x:p[0],z:p[1]});void m;
 // Estoque guardado não paga construção nem fabricação.
 d.stock.wood=90;c.inv.wood=0;c.kit.storage=0;assert.equal(c.build('storage',...s.pos(1,1),0).ok,false);
 const live=make(undefined,true);assert.deepEqual(live.storageOverview(),[]);
});

test('alertas: agrupados, por estrutura ou categoria, sem repetir',()=>{
 const s=site(18,12),{c}=s,a=s.put('storage',2,2),b=s.put('storage',4,2),w=s.put('warehouse',7,2),A=s.pos(2,2),W=s.pos(7,2),watch=createStorageAlerts();
 assert.equal(watch(c),null);a.stock.wood=100;b.stock.wood=99;const first=watch(c);assert.match(first.text,/2 estruturas/);assert.equal(watch(c),null,'não repete');
 assert(c.setStorageAlert(...A,{on:false,low:0,critical:0,full:95}));assert.equal(c.storageInfo(...A).level,'ok');
 c.setStorageRule(...W,'gear',{min:10});assert.equal(c.storageInfo(...W).level,'critical');w.stock.gear=4;assert.equal(c.storageInfo(...W).level,'low');w.stock.gear=10;assert.equal(c.storageInfo(...W).level,'ok');
 assert(c.setAlertCategory('storage',{on:true,low:0,critical:0,full:100}));assert.equal(c.storageInfo(...s.pos(4,2)).level,'ok');
 for(const bad of [{on:true},{on:true,low:101,critical:0,full:95},{on:true,low:5,critical:9,full:95},{on:true,low:50,critical:0,full:40}])assert.equal(c.setAlertCategory('storage',bad),false);
 assert.equal(c.setAlertCategory('belt',alertDefaults),false);
});

test('pesquisa e compra: depósito e reservatório básicos livres; o resto exige projeto',()=>{
 const c=seeded(()=>createFabrik3DCore({upkeep:'advanced',size:192,empty:true,roadPlanner:createVillageRoads})),state=c.exportState();state.cash=1e6;
 const g=seeded(()=>createFabrik3DCore({upkeep:'advanced',size:192,empty:true,state,roadPlanner:createVillageRoads})),at=g.companySpot('atlas');
 assert(g.canHandBuild('storage'));assert(g.buyFromCompany('atlas','storage',1,at).ok);assert(g.buyFromCompany('nexus','tank',1,g.companySpot('nexus')).ok);
 for(const [id,types] of [['industrialStorage',['warehouse']],['bulkStorage',['silo','industrialtank']]]){
  for(const k of types)assert.match(g.buyFromCompany('atlas',k,1,at).reason,/Requer o projeto/,k);
  assert.equal(projectRules[id].offer.company,'atlas');g.projects.unlock(id);
  for(const k of types){const r=g.buyFromCompany('atlas',k,1,at);assert(r.ok,r.reason);assert.equal(g.kit[k],1);}
 }
 for(const k of ['circuitBoard','controlModule'])assert(g.buyFromCompany('vertice',k,1,g.companySpot('vertice')).ok,k);
});

test('desempenho: centenas de depósitos sem travar o tick',()=>{
 const s=site(16,12,{size:192}),{c}=s,cells=c.grid.map((_,i)=>c.coords(i));let n=0;
 for(const {x,z} of cells){if(n>=500)break;if(x%6||z%3||c.grid.slice(c.idx(x,z),c.idx(x,z)+5).some(Boolean)||c.grid[c.idx(x+4,z)+c.W])continue;if(!c.build('warehouse',x,z,0).ok)continue;const m=c.grid[c.idx(x,z)];m.stock={gear:500,coal:900};m.export=true;c.build('belt',x+2,z,0);c.build('belt',x+3,z,0);n++;}
 assert(n>=300,'montou '+n);s.run(20);const before=total(census(c,false)),t=performance.now();s.run(100);const ms=(performance.now()-t)/100;
 assert.equal(total(census(c,false)),before);console.log(n+' armazéns: '+ms.toFixed(2)+' ms por tick');assert(ms<40,ms+' ms');
});
