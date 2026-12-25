// Infraestrutura energética (Fase 05.1): balanço global, setores, baterias, apagão e saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {powerNodes,powerRules,powerUse,TICKS_PER_HOUR,solarFactor,hourAt} from '../power-rules-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=state=>seeded(()=>createFabrik3DCore({size:64,sandbox:true,empty:true,decorativeCompanies:false,state}));
const near=(a,b,text)=>assert(Math.abs(a-b)<1e-6,`${text??''} ${a} ≠ ${b}`);
// Área livre de w × h; put e at usam posições relativas a ela.
function site(w,h,clock){
 let c=make();
 if(clock!==undefined){const s=c.exportState();s.clock=clock;c=make(s);}
 const o=c.grid.map((_,i)=>c.coords(i)).find(({x,z})=>Array.from({length:w*h},(_,n)=>c.plan('storage',x+n%w,z+Math.floor(n/w),0)).every(r=>r.ok));
 assert(o,'sem área livre');
 const at=(x,z,g=c)=>g.grid[g.idx(o.x+x,o.z+z)];
 return {c,o,at,
  put(type,x,z,dir=0){const r=c.build(type,o.x+x,o.z+z,dir);assert(r.ok,type+': '+r.reason);return at(x,z);},
  remove(x,z){assert(c.removeAt(o.x+x,o.z+z).ok);},
  run(n=1,each){for(let i=0;i<n;i++){c.tick();each?.(c.getPowerStatus());}},
  node:(x,z)=>c.powerNodeState(c.idx(o.x+x,o.z+z))};
}
const fuelled=(m,n=20)=>{m.buf.coal=n;return m;};
// Fornalha elétrica com material de sobra: consumo nominal constante.
const busy=m=>{m.buf.iron=20;m.out={};return m;};
const NIGHT=900; // 21h
const stored=c=>c.grid.reduce((n,m)=>n+(m?.charge||0),0);

test('parâmetros: todo consumidor e componente existe, tem vendedor e consumo',()=>{
 const c=make();
 for(const k of Object.keys(powerNodes)){assert(c.TYPES.includes(k),k);assert(c.isPowerNode(k));}
 assert.deepEqual(c.ELECTRIC_POWER,powerUse);
 for(const k of Object.values(c.ELECTRIC_UPGRADES))assert(powerUse[k]>0,k);
 const {generator:g,advgenerator:a}=powerNodes;
 assert(a.output>g.output&&a.output*a.burnTicks>g.output*g.burnTicks,'maior capacidade e mais energia por combustível');
 assert(powerNodes.pole.capacity<powerNodes.steelpole.capacity&&powerNodes.steelpole.capacity<powerNodes.substation.capacity);
});

// Fornalha elétrica pesada sempre com trabalho.
const load=m=>{Object.assign(m.buf,{crushed:20,limestone:20,coal:20});m.out={};return m;};
const grids=c=>c.getPowerStatus().grids;

test('conexão física: redes separadas não dividem geração nem baterias; o apagão fica na rede em déficit',()=>{
 const s=site(26,6,NIGHT);
 fuelled(s.put('generator',0,0));const ok=busy(s.put('electricfurnace',2,0));
 const b=s.put('battery',14,0),far=busy(s.put('electricfurnace',16,0)),alone=busy(s.put('electricfurnace',25,2));s.put('pole',25,0);
 s.run(3);
 assert(ok.electricOn);assert.equal(b.charge,0,'a sobra não atravessa o vão');
 assert.deepEqual([far.electricOn,far.status,alone.electricOn,alone.status],[false,'Sem energia',false,'Sem energia']);
 const e=s.c.getPowerStatus();assert.equal(e.networks,3);assert.equal(e.disconnected,1);assert.equal(e.blackout,true);
 assert.deepEqual(e.grids.map(g=>[g.blackout,g.supplied]),[[false,75],[true,0]]);near(e.deficit,75);
 assert.equal(s.node(25,0).state,'off');assert.equal(s.node(14,0).state,'overload');assert.equal(s.node(0,0).state,'normal');
 b.charge=50;s.run(1);assert(far.electricOn);near(b.charge,49);near(grids(s.c)[0].supplied,75);
});

test('ligar e separar redes: a energia passa a fluir pelo cabo e deixa de fluir sem ele',()=>{
 const s=site(26,6,NIGHT);
 fuelled(s.put('advgenerator',0,0));s.put('pole',3,0);s.put('pole',15,0);
 const b=s.put('battery',17,0);b.charge=20;const near1=busy(s.put('electricfurnace',4,2)),far=busy(s.put('electricfurnace',16,2));
 const feed=()=>{busy(near1);busy(far);};
 s.run(8,feed);assert(near1.electricOn&&far.electricOn);near(b.charge,12);assert.equal(grids(s.c).length,2);
 s.put('pole',9,0);s.run(1,feed);
 assert.equal(grids(s.c).length,1);near(b.charge,12+powerNodes.battery.charge/TICKS_PER_HOUR);near(grids(s.c)[0].supplied,150);
 near(s.node(9,0).load,75+powerNodes.battery.charge,'o poste do meio conta o que passa por ele');
 s.remove(9,0);const at=b.charge;s.run(1,feed);assert.equal(grids(s.c).length,2);near(b.charge,at-1);assert(far.electricOn&&near1.electricOn);
 // Sem reserva, só o lado sem gerador apaga. Religado o cabo, volta sozinho após a estabilidade.
 b.charge=0;s.run(3,feed);assert(near1.electricOn&&!far.electricOn);
 const kept={t:far.t,out:{...far.out}};
 s.put('pole',9,0);s.run(powerRules.reconnectTicks-1,feed);assert(near1.electricOn&&!far.electricOn);assert.deepEqual({t:far.t,out:far.out},kept);
 s.run(1,feed);assert(far.electricOn);
});

test('déficit apaga a rede inteira, sem prioridade; progresso e materiais ficam; religa após estabilidade',()=>{
 const s=site(12,7,NIGHT);
 fuelled(s.put('generator',0,0));s.put('pole',2,0);s.put('pole',7,0);
 const a=busy(s.put('electricblast',3,2)),small=busy(s.put('electricfurnace',7,2));
 Object.assign(a.buf,{crushed:0});s.run(3);
 assert(a.electricOn&&small.electricOn);
 const before={t:small.t,buf:{...small.buf},out:{...small.out}};
 Object.assign(a.buf,{crushed:20,limestone:20,coal:20});
 s.run(40);const e=s.c.getPowerStatus();
 assert.equal(e.blackout,true);assert.equal(e.supplied,0);near(e.demand,powerUse.electricblast+powerUse.electricfurnace);
 near(e.deficit,e.demand-powerNodes.generator.output);
 assert.equal(a.electricOn,false);assert.equal(small.electricOn,false);assert.equal(small.status,'Sem energia');
 assert.deepEqual({t:small.t,buf:small.buf,out:small.out},before);assert.equal(a.t,0);
 assert.equal(s.node(2,0).state,'overload');
 fuelled(s.put('generator',0,1));
 s.run(powerRules.reconnectTicks-1,q=>assert(q.blackout));
 s.run(1);assert.equal(s.c.getPowerStatus().blackout,false);assert(a.electricOn&&small.electricOn);
 assert(small.t>before.t||small.out.plate>0,'retoma de onde parou');
});

test('sobrecarga desarma só o setor do poste, sem dano, e religa quando a carga cabe',()=>{
 const s=site(17,10,NIGHT),cap=powerNodes.pole.capacity;
 for(const z of [0,2,4])fuelled(s.put('advgenerator',0,z));
 s.put('pole',3,2);s.put('pole',9,2);s.put('pole',3,7);
 const heavy=[7,8,9,10,11].map(x=>load(s.put('electricblast',x,0))),other=busy(s.put('electricfurnace',3,9));s.run(3);
 assert(5*powerUse.electricblast>cap);
 assert(heavy.every(m=>!m.electricOn&&m.status==='Sobrecarga no poste'));assert(other.electricOn);
 assert.deepEqual([s.node(9,2).state,s.node(9,2).tripped,s.node(3,2).state,s.node(3,7).state],['overload',true,'normal','normal']);
 near(s.node(9,2).load,1875);
 assert.equal(s.c.getPowerStatus().overloads,1);assert.equal(s.c.getPowerStatus().blackout,false);near(s.c.getPowerStatus().demand,powerUse.electricfurnace);
 assert.deepEqual(heavy.map(m=>m.buf.crushed),[20,20,20,20,20]);
 // Um poste ao lado não basta: toda a potência ainda passa pelo primeiro.
 s.put('pole',9,3);s.run(12);assert(heavy.every(m=>!m.electricOn));
 // Com torres na linha inteira, cabe.
 for(const [x,z] of [[9,3],[9,2],[3,2]])s.remove(x,z);s.put('steelpole',3,2);s.put('steelpole',9,2);s.run(powerRules.reconnectTicks+1);
 assert(heavy.every(m=>m.electricOn));assert.equal(s.c.getPowerStatus().overloads,0);near(s.node(3,2).load,1875);
});

test('poste intermediário: conta o que transmite, desliga o que depende dele e volta após ampliar a linha',()=>{
 const s=site(24,6,NIGHT);
 fuelled(s.put('advgenerator',0,0));fuelled(s.put('advgenerator',0,2));
 for(const x of [3,9,15,21])s.put('pole',x,2);
 const first=busy(s.put('electricfurnace',4,4)),a=[13,14,15].map(x=>load(s.put('electricblast',x,0))),b=[20,21].map(x=>load(s.put('electricblast',x,0)));
 const all=[first,...a,...b],feed=()=>{busy(first);[...a,...b].forEach(load);};s.run(3,feed);
 // Nenhum setor passa do limite sozinho, mas 1.875 kW precisam cruzar 9 e 15.
 assert(first.electricOn);assert(a.concat(b).every(m=>!m.electricOn));
 const tripped=[3,9,15,21].filter(x=>s.node(x,2).tripped);assert.deepEqual(tripped,[15],'desliga o gargalo mais próximo da carga');
 assert.equal(s.node(21,2).state,'off');assert.equal(a[0].status,'Sobrecarga no poste');assert.equal(b[0].status,'Sobrecarga na linha');
 near(s.node(15,2).load,1875);assert.equal(s.node(9,2).state,'normal');
 // Trocar só o do fim transfere o gargalo para o seguinte.
 s.remove(15,2);s.put('steelpole',15,2);s.run(8,feed);assert(s.node(9,2).tripped&&!a[0].electricOn&&first.electricOn);
 s.remove(9,2);s.put('steelpole',9,2);s.remove(3,2);s.put('steelpole',3,2);
 s.run(powerRules.reconnectTicks+1,feed);
 assert(all.every(m=>m.electricOn));near(s.node(3,2).load,1950);near(s.node(9,2).load,1875);near(s.node(21,2).load,750);
});

test('postes seguidos não são pulados: a linha não ganha capacidade com postes próximos',()=>{
 const s=site(20,6,NIGHT);fuelled(s.put('advgenerator',0,0));fuelled(s.put('advgenerator',0,2));
 for(let x=5;x<=15;x+=2)s.put('pole',x,2);s.put('pole',3,2);
 const m=[13,14,15,16,17].map(x=>load(s.put('electricblast',x,0)));s.run(3,()=>m.forEach(load));
 const net=s.c.powerNetworks();assert.equal(net.links.length,6);
 assert(s.c.getPowerStatus().overloads>0&&m.every(q=>!q.electricOn));
});

test('caminhos redundantes e anel: a capacidade é a soma dos postes, e a energia nunca se multiplica',()=>{
 const s=site(18,14,NIGHT);
 for(const z of [4,6,8])fuelled(s.put('advgenerator',0,z));
 // Dois ramos de postes comuns entre a torre de saída e a da carga: 2 × 1.500 kW.
 s.put('steelpole',3,6);s.put('pole',5,3);s.put('pole',5,9);s.put('pole',11,3);s.put('pole',11,9);s.put('steelpole',14,6);
 const m=[13,14,15,16,17].map(x=>load(s.put('electricblast',x,5))).concat([16,17].map(x=>load(s.put('electricblast',x,7))));
 const feed=()=>{m.forEach(load);for(const z of [4,6,8])fuelled(s.at(0,z));};
 s.run(3,feed);
 const e=s.c.getPowerStatus();near(e.supplied,2625);near(e.generation,3600);near(e.wasted,975);assert(m.every(q=>q.electricOn));
 // Conservação em cada corte do anel: os dois ramos somam o que chega, sem contar duas vezes.
 near(s.node(5,3).load+s.node(5,9).load,2625);assert(s.node(5,3).load<=1500&&s.node(5,9).load<=1500);near(s.node(3,6).load,2625);
 // Ramo rompido: sobra um caminho de 1.500 kW, menos que a carga.
 s.remove(5,3);s.run(2,feed);assert(m.some(q=>!q.electricOn));assert(s.c.getPowerStatus().overloads>=1);assert.equal(s.c.getPowerStatus().blackout,false);
 s.put('pole',5,3);s.run(powerRules.reconnectTicks+1,feed);assert(m.every(q=>q.electricOn));near(s.c.getPowerStatus().supplied,2625);
});

test('setor isolado por sobrecarga: geração local pequena não o segura, e a rede de origem segue ligada',()=>{
 const s=site(24,6,NIGHT);
 fuelled(s.put('advgenerator',0,0));fuelled(s.put('advgenerator',0,2));s.put('pole',3,2);s.put('pole',9,2);s.put('pole',15,2);
 const g=fuelled(s.put('generator',17,3)),b=s.put('battery',18,3),m=[13,14,15,16,17,18].map(x=>load(s.put('electricblast',x,0))),home=busy(s.put('electricfurnace',4,4));
 s.run(3,()=>{m.forEach(load);busy(home);});
 assert(home.electricOn&&m.every(q=>!q.electricOn));assert(b.charge>0,'a geração local ainda carrega a bateria do setor');
 assert.equal(g.status,'Gerando energia');assert.equal(s.c.getPowerStatus().blackout,false);
});

test('redes sorteadas: conservação e limites em cada trecho, com cabos, sobrecargas e saves',()=>{
 let seed=11,trips=0,dark=0,on=0;const rnd=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(let r=0;r<10;r++){
  const s=site(34,20,rnd(1800)),users=[];
  const types=r%2?['advgenerator','advgenerator','pole','pole','pole','electricblast','electricblast','electricblast','battery']:['generator','advgenerator','solar','battery','advbattery','pole','pole','steelpole','substation','electricblast','electricfurnace'];
  const add=()=>{const x=rnd(33),z=rnd(19),type=types[rnd(types.length)];if(s.c.build(type,s.o.x+x,s.o.z+z,0).ok&&powerUse[type])users.push(s.at(x,z));};
  for(let n=0;n<130;n++)add();
  for(let t=0;t<90;t++){
   if(t%15===7){add();for(const i of s.c.powerNetworks().nodes)if(!rnd(25)){const p=s.c.coords(i);s.c.removeAt(p.x,p.z);}}
   for(const i of s.c.powerNetworks().kinds.generator)if(!rnd(6))s.c.grid[i].buf=rnd(6)?{coal:3}:{};
   for(const m of users)if(!rnd(8)){m.buf=rnd(4)?{iron:20,crushed:20,limestone:20,coal:20}:{};m.out={};}
   const before=new Map(s.c.powerNetworks().kinds.battery.map(i=>[i,s.c.grid[i].charge]));
   s.c.tick();const net=s.c.powerNetworks(),e=s.c.getPowerStatus();
   for(const g of e.grids){
    const nodes=net.byNode.get(g.id).nodes,delta=nodes.reduce((n,i)=>n+(before.has(i)?s.c.grid[i].charge-before.get(i):0),0);
    near(g.generation,g.supplied+g.wasted+delta*TICKS_PER_HOUR,`rede ${r} tick ${t}`);
    if(g.blackout)dark++;else on++;trips+=g.overloads;
   }
   for(const i of net.kinds.pole){const q=s.c.powerNodeState(i);if(!q.tripped&&net.byNode.get(i).source)assert(q.load<=q.capacity+1e-3,'poste acima do limite');}
   for(const i of net.consumers){const m=s.c.grid[i],j=net.feeder.get(i);if(m.electricOn)assert(net.byNode.get(j).source&&!s.c.powerNodeState(j).tripped);}
  }
  const save=s.c.exportState();assert.deepEqual(make(structuredClone(save)).exportState().power,save.power);
 }
 assert(trips>20&&dark>50&&on>50,JSON.stringify({trips,dark,on}));
});

test('visualização: amarelo perto do limite, vermelho no desarme e cinza desconectado',()=>{
 const s=site(17,8,NIGHT);
 fuelled(s.put('advgenerator',0,0));fuelled(s.put('advgenerator',0,2));s.put('pole',4,2);s.put('pole',9,2);
 const list=[7,8,9,10].map(x=>s.put('electricblast',x,0));
 for(const m of list)Object.assign(m.buf,{crushed:20,limestone:20,coal:20});
 s.run(2);assert.equal(s.node(9,2).load,1500);assert.equal(s.node(9,2).state,'warning');
 assert.equal(s.c.powerConsumerState(s.c.idx(s.o.x+7,s.o.z)).state,'warning');
 list[0].buf={};s.run(1);assert.equal(s.node(9,2).state,'normal');
 s.remove(4,2);s.run(1);assert.equal(s.node(9,2).state,'off');assert.equal(s.c.powerConsumerState(s.c.idx(s.o.x+7,s.o.z)).state,'off');
});

test('ociosa gasta o residual; desligada, nada',()=>{
 const s=site(8,5,NIGHT);
 fuelled(s.put('generator',0,0));const m=s.put('electricfurnace',2,0);s.put('laboratory',2,2);
 s.run(1);near(s.c.getPowerStatus().demand,(powerUse.electricfurnace+powerUse.laboratory)*powerRules.idleShare);
 s.c.setLabPower(s.o.x+2,s.o.z+2,false);busy(m);s.run(1);near(s.c.getPowerStatus().demand,powerUse.electricfurnace);
});

test('geradores: combustível constante mesmo sem demanda, botão de desligar e avançado mais eficiente',()=>{
 for(const [type,ticks] of [['generator',16],['advgenerator',8]]){
  const s=site(4,4,NIGHT),g=fuelled(s.put(type,0,0),5);
  s.run(ticks*2);assert.equal(g.buf.coal,3);assert.equal(g.heat,0);assert.equal(s.c.getPowerStatus().demand,0);
  s.run(3);const heat=g.heat;
  assert(s.c.setGeneratorOn(s.o.x,s.o.z,false));s.run(30);
  assert.deepEqual([g.buf.coal,g.heat,g.status],[2,heat,'Desligado']);assert.equal(s.c.getPowerStatus().generation,0);
  assert.equal(make(s.c.exportState()).grid[s.c.idx(s.o.x,s.o.z)].on,false);
  assert(s.c.setGeneratorOn(s.o.x,s.o.z,true));assert(!('on' in g));s.run(1);assert.equal(s.c.getPowerStatus().generation,powerNodes[type].output);
  s.run(200);assert.equal(g.status,'Sem combustível');assert.equal(g.buf.coal,0);
 }
});

test('gerador avançado: abastecido por esteira em três lados, nunca pela frente',()=>{
 const s=site(8,8);s.put('advgenerator',3,3,0);
 const at=(x,z)=>s.c.idx(s.o.x+x,s.o.z+z),open=(x,z,d)=>s.c.canConnectInput(at(x,z),d,'coal');
 assert(open(3,3,0)&&open(3,4,0)&&open(3,3,1)&&open(4,4,3));assert(!open(4,3,2));
 assert.equal(s.c.canConnectInput(at(3,3),0,'iron'),false);
 const belt=s.put('belt',2,3,0);belt.item='coal';s.run(1);assert.equal(s.at(3,3).heat+s.at(3,3).buf.coal,1);
});

test('solar segue o horário',()=>{
 const noon=(12-9)*75,s=site(4,4,noon-1);s.put('solar',0,0);s.run(1);
 near(s.c.getPowerStatus().generation,powerNodes.solar.output);assert.equal(hourAt(noon),12);
 s.run(75*3);const afternoon=s.c.getPowerStatus().generation;
 near(afternoon,powerNodes.solar.output*Math.SQRT1_2);
 s.run(75*3);near(s.c.getPowerStatus().generation,0);assert.equal(s.at(0,0).status,'Sem luz solar');
 // Mesma energia diária do painel anterior: 150 kW constantes das 6h às 18h.
 let day=0;for(let t=0;t<1800;t++)day+=solarFactor(t)*powerNodes.solar.output/TICKS_PER_HOUR;
 assert(Math.abs(day-1800)<50,'kWh por dia: '+day);
});

test('baterias: potência de carga e descarga limitada, carga automática e capacidade máxima',()=>{
 for(const type of ['battery','advbattery']){
  const rule=powerNodes[type],s=site(12,6,NIGHT),g=fuelled(s.put('advgenerator',0,0));
  const b=s.put(type,3,0);s.run(1);
  near(b.charge,rule.charge/TICKS_PER_HOUR,type);near(s.c.getPowerStatus().chargePower,rule.charge);
  s.run(120);fuelled(g);s.run(60);near(b.charge,rule.storage);assert.equal(b.status,'Carga completa');
  s.remove(0,0);const m=busy(s.put('electricfurnace',6,0));s.run(1);
  assert(m.electricOn);near(b.charge,rule.storage-powerUse.electricfurnace/TICKS_PER_HOUR);assert.equal(b.status,'Fornecendo energia');
 }
 // Acima da potência de descarga, a carga cheia não evita o apagão.
 const s=site(12,6,NIGHT),b=s.put('battery',0,0);b.charge=100;
 for(const x of [1,2]){const m=s.put('electricblast',x,0);Object.assign(m.buf,{crushed:20,limestone:20,coal:20});}
 s.run(5);assert(s.c.getPowerStatus().blackout);assert.equal(b.charge,100);
});

test('conservação: gerado = consumido + variação das baterias + sobra, em operação e em apagões',()=>{
 const s=site(16,9,600);
 const g=[fuelled(s.put('generator',0,0)),fuelled(s.put('advgenerator',0,2))];s.put('solar',0,5);s.put('solar',2,5);s.put('battery',3,0);s.put('advbattery',3,2);
 s.put('pole',6,2);s.put('pole',11,2);
 const users=[7,8,9,10,11,12].map(x=>s.put('electricfurnace',x,4)).concat([6,8,10,12].map(x=>s.put('electricblast',x,0)));
 let seed=5,blackouts=0,on=0;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
 let last=stored(s.c),balance=0;
 for(let t=0;t<3000;t++){
  if(rnd()<.05)fuelled(g[0],Math.floor(rnd()*3));if(rnd()<.05)fuelled(g[1],Math.floor(rnd()*3));
  for(const m of users){m.out={};if(rnd()<.1)Object.assign(m.buf,rnd()<.5?{iron:0,crushed:0}:{iron:20,crushed:20,limestone:20,coal:20});}
  s.c.tick();const e=s.c.getPowerStatus(),now=stored(s.c);
  near(e.generation/TICKS_PER_HOUR,(e.supplied+e.wasted)/TICKS_PER_HOUR+now-last,'tick '+t);
  assert(e.supplied===0||e.supplied<=e.supply+1e-6);assert(now>=0&&now<=e.capacity+1e-6);
  if(e.blackout){blackouts++;assert(users.every(m=>!m.electricOn));}else on++;
  balance+=e.generation;last=now;
 }
 assert(blackouts>100&&on>100,`${blackouts} ticks apagados, ${on} ligados`);assert(balance>0);
});

test('bateria descarregada não religa antes de ter reserva: sem piscar',()=>{
 const s=site(12,6,NIGHT);
 fuelled(s.put('generator',0,0));s.put('battery',2,0);s.put('battery',2,1);s.put('pole',4,0);
 for(const x of [5,6]){const m=s.put('electricblast',x,2);Object.assign(m.buf,{crushed:20,limestone:20,coal:20});}
 let flips=0,before=null;
 s.run(400,e=>{fuelled(s.at(0,0));for(const x of [5,6]){const m=s.at(x,2);Object.assign(m.buf,{crushed:20,limestone:20,coal:20});m.out={};}
  if(before!==null&&e.blackout!==before)flips++;before=e.blackout;});
 assert(flips>0&&flips<=400/powerRules.reserveTicks+1,flips+' trocas');
});

test('braços e fluidos: sem energia nada se move nem some; com energia o total se conserva',()=>{
 const s=site(12,8,NIGHT);
 const g=s.put('generator',0,0);s.put('pole',2,0);
 const from=s.put('storage',2,2),arm=s.put('inserter',3,2),to=s.put('storage',4,2);from.stock.gear=30;
 const pump=s.put('pump',5,1,0);s.put('pipe',6,1);s.put('tank',7,1);
 s.run(10);assert.deepEqual([from.stock.gear,to.stock.gear||0,pump.t],[30,0,0]);assert.equal(arm.status,'Sem energia');
 fuelled(g);s.run(12);assert(to.stock.gear>=10);assert.equal(from.stock.gear+to.stock.gear,30);
 const e=s.c.getPowerStatus();assert(e.demand>=powerUse.inserter&&!e.blackout);
});

test('topologia: refeita só quando a infraestrutura muda, e não a cada tick',()=>{
 const s=site(14,8,NIGHT);
 fuelled(s.put('generator',0,0));s.put('pole',2,0);const m=s.put('furnace',4,0);s.put('electricsaw',4,2);s.run(1);
 const net=s.c.powerNetworks();s.run(50);
 s.put('belt',8,0);s.put('storage',9,0);s.remove(8,0);assert.equal(s.c.powerNetworks(),net,'esteiras e depósitos não interferem');
 assert(s.c.upgradeAt(s.o.x+4,s.o.z).ok);s.run(1);assert.notEqual(s.c.powerNetworks(),net);assert(m.electricOn);
 const n2=s.c.powerNetworks();s.put('substation',5,4);assert.notEqual(s.c.powerNetworks(),n2);
 assert(s.c.moveAt(s.c.idx(s.o.x+2,s.o.z),s.o.x+12,s.o.z+7).ok);s.run(1);assert.equal(s.node(12,7).state,'off');
});

test('torre alcança 10 células; subestação ocupa 2 × 2, alimenta 6 em volta e liga postes',()=>{
 const s=site(26,9,NIGHT);
 fuelled(s.put('generator',0,0));s.put('steelpole',2,0);s.put('steelpole',12,0);s.put('substation',20,0);
 const m=busy(s.put('electricfurnace',20,8-1));s.run(1);
 assert.equal(s.c.powerNetworks().groups.length,1);assert(m.electricOn);assert.equal(s.at(21,1).type,'part');
 assert.equal(s.c.powerConsumerState(s.c.idx(s.o.x+20,s.o.z+7)).feeder,s.c.idx(s.o.x+20,s.o.z));
});

test('saves: anterior sem campos novos, componentes novos, apagão gravado e estados inválidos',()=>{
 const s=site(14,8,NIGHT);
 fuelled(s.put('generator',0,0)).heat=16;s.put('battery',2,0).charge=73;s.put('solar',2,2);s.put('pole',4,0);busy(s.put('electricfurnace',5,1));
 // Idêntico ao gravado pela 0.3.101: mesma carga, calor e campos.
 s.at(5,1).electricOn=false;const old=s.c.exportState();assert(!('power' in old));
 const c=make(old),i=c.idx(s.o.x+2,s.o.z);assert.equal(c.grid[i].charge,73);
 assert.deepEqual(c.exportState(),old);c.tick();assert(s.at(5,1,c).electricOn);
 s.put('advgenerator',8,0);s.put('advbattery',10,0);s.put('steelpole',12,0);s.put('substation',8,4);s.at(10,0).charge=599.5;
 for(const n of [6,7]){const m=s.put('electricblast',n,3);Object.assign(m.buf,{crushed:20,limestone:20,coal:20});}
 s.run(1);s.remove(0,0);s.remove(2,0);s.remove(10,0);s.run(2);assert(s.c.getPowerStatus().blackout);
 const dark=s.c.exportState();assert(dark.power.blackout.length===1&&s.c.isPowerNode(dark.grid[dark.power.blackout[0]].type));
 const d=make(structuredClone(dark));assert.deepEqual(d.exportState().power,dark.power);
 // Primeira forma do campo, sem separar as redes.
 const first=make({...structuredClone(dark),power:{blackout:true}});fuelled(s.at(8,0,first));first.tick();assert(first.getPowerStatus().blackout);fuelled(s.at(8,0,d));
 for(let n=1;n<powerRules.reconnectTicks;n++){d.tick();assert(d.getPowerStatus().blackout);}
 d.tick();assert.equal(d.getPowerStatus().blackout,false);assert(!('power' in d.exportState()));
 // Continuar e recarregar dá o mesmo resultado.
 const e=make(d.exportState());for(let n=0;n<60;n++){d.tick();e.tick();}assert.deepEqual(e.exportState(),d.exportState());
 const bad=change=>{const q=structuredClone(old);change(q,(x,z)=>q.grid[c.idx(s.o.x+x,s.o.z+z)]);assert.throws(()=>make(q),/Save da região inválido/);};
 bad((q,at)=>{at(2,0).charge=101;});bad((q,at)=>{at(0,0).heat=17;});bad((q,at)=>{at(0,0).on='sim';});
 bad((q,at)=>{at(0,0).buf.iron=1;});bad(q=>{q.power={blackout:1};});bad(q=>{q.power=null;});bad(q=>{q.power={blackout:[-1]};});bad(q=>{q.power={blackout:[1e9]};});
});

test('cópia e remoção não duplicam carga nem combustível',()=>{
 const s=site(14,8,NIGHT);
 fuelled(s.put('advgenerator',0,0),7);s.put('battery',2,0).charge=50;s.put('substation',0,3);
 const roots=[[0,0],[2,0],[0,3]].map(([x,z])=>s.c.idx(s.o.x+x,s.o.z+z));
 assert(s.c.copyGroup(roots,6,0).ok);
 assert.equal(s.at(8,0).charge,0);assert.deepEqual(s.at(6,0).buf,{});assert.equal(stored(s.c),50);
 const coal=s.c.inv.coal,kits=s.c.kit.advgenerator;s.remove(0,0);assert.equal(s.c.inv.coal,coal+7);assert.equal(s.c.kit.advgenerator,kits+1);
 assert.equal(s.at(1,1),null);
});

test('modelos novos têm peças móveis independentes, com pivô próprio',async()=>{
 // Textura do acabamento: basta um canvas de mentira.
 globalThis.document??={createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}})})};
 const T=await import('three'),{makeGridHardware}=await import('../grid-hardware-001.js');
 for(const type of ['steelpole','substation','advgenerator','advbattery']){
  const a=makeGridHardware({type,dir:1,charge:10,status:''},0),b=makeGridHardware({type,dir:1,charge:10,status:''},1);
  assert(a.moving.length>0,type);
  assert.equal(new Set(a.moving.map(g=>g.name)).size,a.moving.length,'nomes únicos');
  a.root.updateMatrixWorld(true);
  const wide=type!=='steelpole',box=new T.Box3().setFromObject(a.root);
  assert(box.min.x>=-.56&&box.min.z>=-.56&&box.max.x<=(wide?1.56:.56)&&box.max.z<=(wide?1.56:.56),type+' fora da área '+JSON.stringify(box));
  const still=a.body.matrixWorld.clone();
  for(const [n,g] of a.moving.entries()){
   assert.notEqual(g.children[0],a.body);
   const part=new T.Box3().setFromObject(g),pivot=g.getWorldPosition(new T.Vector3());
   assert(part.expandByScalar(.02).containsPoint(pivot),type+'/'+g.name+': pivô longe da peça');
   g.rotation.x+=.5;a.root.updateMatrixWorld(true);
   assert(a.body.matrixWorld.equals(still),'o corpo não acompanha a peça');
   assert.notEqual(b.moving[n].rotation.x,g.rotation.x,'cada máquina tem os próprios pivôs');
  }
 }
});

test('unidades e visão do mapa: kW, MW, kWh e um estado por componente',async()=>{
 const {formatPower,formatRatio,formatEnergy,readPowerView,powerSummary}=await import('../power-view-001.js');
 assert.equal(formatPower(360),'360 kW');assert.equal(formatPower(1200),'1,2 MW');
 assert.equal(formatRatio(750,900),'750 / 900 kW');assert.equal(formatRatio(0,1950),'0 / 1,95 MW');assert.equal(formatEnergy(420.7),'420 kWh');
 const s=site(16,3);
 s.put('generator',0,0);s.put('pole',3,0);busy(s.put('electricfurnace',4,0));s.put('pole',15,2);
 const mark=()=>Object.fromEntries(readPowerView(s.c).marks.map(m=>[s.c.coords(m.i).x-s.o.x,m.state]));
 fuelled(s.at(0,0));s.run();
 assert.deepEqual(mark(),{0:'normal',3:'normal',4:'normal',15:'off'});assert.equal(powerSummary(s.c).state,'normal');
 s.at(0,0).buf={};s.at(0,0).heat=0;s.run();
 assert.equal(mark()[4],'overload');assert.equal(mark()[15],'off');assert.equal(powerSummary(s.c).title,'Apagão geral');
});
