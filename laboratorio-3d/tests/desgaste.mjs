// Desgaste e eficiência das máquinas (Fase 05.2).
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {wearRules,wearTiers,wearTier,lifeTicks,efficiency,consumption,wearPerTick,effortOf,failChance} from '../wear-rules-001.js';
import {powerNodes,powerUse,powerRules} from '../power-rules-001.js';
import {createConditionAlerts,conditionSummary,percent} from '../condition-view-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=(state,sandbox=true)=>seeded(()=>createFabrik3DCore({size:64,sandbox,empty:true,decorativeCompanies:false,state}));
const near=(a,b,eps=1e-9,text='')=>assert(Math.abs(a-b)<=eps,`${text} ${a} ≠ ${b}`);
function site(w=12,h=6,{sandbox=true,cash=0}={}){
 let c=make(undefined,sandbox);
 if(!sandbox){const s=c.exportState();s.cash=cash;for(const k in s.kit)s.kit[k]=9;c=make(s,false);}
 const o=c.grid.map((_,i)=>c.coords(i)).find(({x,z})=>Array.from({length:w*h},(_,n)=>c.plan('storage',x+n%w,z+Math.floor(n/w),0)).every(r=>r.ok));
 assert(o,'sem área livre');
 const pos=(x,z)=>[o.x+x,o.z+z],at=(x,z,g=c)=>g.grid[g.idx(...pos(x,z))];
 return {c,o,at,pos,
  put(type,x,z,wear){const r=c.build(type,...pos(x,z),0);assert(r.ok,type+': '+r.reason);const m=at(x,z);if(wear!==undefined)m.wear=typeof wear==='number'?{h:wear}:wear;return m;},
  run(n=1,each){for(let i=0;i<n;i++){each?.(i);c.tick();}}};
}
const busy=m=>{m.buf.iron=20;m.out={};return m;};
const fuelled=(m,n=20)=>{m.buf.coal=n;return m;};
const h=m=>m.wear?.h??1;
const reload=(s,sandbox=true)=>make(JSON.parse(JSON.stringify(s.c.exportState())),sandbox);

test('parâmetros: perda e consumo crescem sem saltos, e a tecnologia avançada dura e rende mais',()=>{
 for(const type of ['furnace','electricfurnace','reactor']){
  let last=0;
  assert.equal(efficiency(type,1),1);assert.equal(consumption(type,1),1);
  for(let n=1;n<=100;n++){
   const a=1-(n-1)/100,b=1-n/100,loss=efficiency(type,a)-efficiency(type,b);
   assert(loss>=0&&loss<.02,'sem salto');assert(consumption(type,b)>=consumption(type,a));
   if(n%10===0){const ten=efficiency(type,b+.1)-efficiency(type,b);assert(ten>=last-1e-9,'cada vez mais intensa');last=ten;}
  }
 }
 const {conventional:c,electric:e,advanced:a}=wearTiers;
 assert(c.days<e.days&&e.days<a.days&&c.loss>e.loss&&e.loss>a.loss&&c.use>e.use&&e.use>a.use);
 assert.equal(failChance(.1),0);assert(failChance(.02)>failChance(.09)&&failChance(.09)>0);
 assert(effortOf(1)>effortOf(.8)&&effortOf(.5)===1);
});

test('todo tipo que produz, extrai ou gera desgasta; painéis, baterias e logística, não',()=>{
 const c=make(),wears=new Set(c.TYPES.filter(k=>{const s={type:k};return c.wearsType(s);}));
 for(const k of ['mine','forest','furnace','generator','advgenerator','pump','oilrig','refinery','reactor','electrolyzer','hydrogenfurnace','fabricator',...Object.keys(c.recipes).filter(k=>c.TYPES.includes(k)),...Object.values(c.ELECTRIC_UPGRADES)])assert(wears.has(k),k);
 for(const k of ['solar','battery','advbattery','pole','substation','belt','inserter','storage','smartwarehouse','laboratory','workshop'])assert(!wears.has(k),k);
});

test('trabalho desgasta devagar e na conta certa; ociosidade não desgasta',()=>{
 const s=site(),work=busy(s.put('furnace',0,0)),idle=s.put('furnace',2,0),blocked=busy(s.put('furnace',4,0));
 blocked.out.plate=6;work.heat=blocked.heat=1000;
 assert.equal(s.c.conditionAt(...s.pos(0,0)).integrity,1);assert(!('wear' in work),'nova: 100% sem gastar save');
 s.run(500,()=>{work.buf.iron=20;work.out={};});
 near(1-h(work),500*wearPerTick('furnace',1),1e-9);assert(1-h(work)<.005,'lento');
 assert.equal(idle.wear,undefined);assert.equal(blocked.wear,undefined);assert.equal(blocked.status,'Saída bloqueada');
 // Vida inteira na faixa pretendida.
 near(lifeTicks('furnace')/1800,wearTiers.conventional.days);
});

test('jogo fechado: abrir o save mais tarde não muda a integridade',()=>{
 const s=site(),m=busy(s.put('furnace',0,0));m.heat=99;s.run(40);
 const next=reload(s);assert.deepEqual(s.at(0,0,next).wear,m.wear);assert.equal(s.at(0,0,next).t,m.t);
});

test('eficiência: máquina gasta produz menos por tempo, com a mesma receita e qualidade',()=>{
 const made=wear=>{
  const s=site(),m=busy(s.put('furnace',0,0,wear));m.heat=1e6;let n=0,used=0;
  s.run(2400,()=>{used+=20-m.buf.iron;m.buf.iron=20;for(const k in m.out){assert.equal(k,'plate');n+=m.out[k];}m.out={};});
  return {n,used};
 };
 const fresh=made(undefined),old=made(.3),e=efficiency('furnace',.3);
 assert(old.n<fresh.n);near(old.n/fresh.n,e,.01,'ritmo');near(old.used/old.n,fresh.used/fresh.n,.02,'mesma matéria-prima por peça');
});

test('consumo: elétrica pede mais potência e convencional queima mais combustível',()=>{
 const s=site();fuelled(s.put('generator',0,0));const m=busy(s.put('electricfurnace',2,0,.4));
 s.run(3,()=>busy(m));near(s.c.getPowerStatus().demand,powerUse.electricfurnace*consumption('electricfurnace',.4),.1);
 m.out={plate:6};s.run(1);near(s.c.getPowerStatus().demand,powerUse.electricfurnace*powerRules.idleShare);
 const burned=wear=>{const s=site(),m=busy(s.put('furnace',0,0,wear));m.heat=100000;let made=0;s.run(4000,()=>{m.buf.iron=20;made+=m.out.plate||0;m.out={};});made+=m.out.plate||0;return (100000-m.heat)/made;};
 near(burned(.2)/burned(undefined),consumption('furnace',.2),.02);
});

test('gerador gasto: menos potência com o mesmo combustível',()=>{
 for(const type of ['generator','advgenerator']){
  const s=site(),a=fuelled(s.put(type,0,0)),b=fuelled(s.put(type,6,0,.3));
  s.run(100);
  const [g1,g2]=s.c.getPowerStatus().grids;near(g1.generation,powerNodes[type].output);near(g2.generation,powerNodes[type].output*efficiency(type,.3),.5);
  assert.deepEqual([a.buf.coal,a.heat],[b.buf.coal,b.heat],'mesma queima');
  assert.equal(a.wear,undefined,'ligado sem uso: ocioso');assert.equal(h(b),.3);
 }
});

test('gerador: desgaste segue a energia entregue, e a carga alta pesa mais',()=>{
 const wornAt=n=>{
  const s=site(),g=fuelled(s.put('generator',0,0)),list=[[2,0],[2,1],[2,2],[0,2]].slice(0,n).map(([x,z])=>s.put('electricfurnace',x,z));
  s.run(300,()=>{list.forEach(busy);g.buf.coal=20;});return 1-h(g);
 };
 const one=wornAt(1),four=wornAt(4),load=n=>n*75/360;
 near(one,300*wearPerTick('generator',load(1),1),1e-6);near(four,300*wearPerTick('generator',load(4),effortOf(load(4))),1e-6);
 assert(four>one*1.3);
});

test('apagão: nem as máquinas nem o gerador desgastam, e o progresso fica',()=>{
 const s=site(),g=fuelled(s.put('generator',0,0)),m=busy(s.put('electricfurnace',2,0));
 s.run(2,()=>busy(m));const t=m.t;
 const extra=[[2,1],[2,2],[2,3],[0,2],[1,3]].map(([x,z])=>s.put('electricfurnace',x,z));
 const all=[m,...extra];all.forEach(busy);
 s.run(1);assert(s.c.getPowerStatus().blackout);
 const before=[g,...all].map(h);s.run(200,()=>all.forEach(busy));
 assert(s.c.getPowerStatus().blackout);assert.deepEqual([g,...all].map(h),before);assert.equal(m.t,t);
});

test('integridade zero: para sem destruir, sem gastar energia, combustível ou material',()=>{
 const s=site(),g=fuelled(s.put('generator',0,0)),m=busy(s.put('electricfurnace',2,0,0)),f=busy(s.put('furnace',4,0,0)),dead=fuelled(s.put('generator',8,0,0));
 f.heat=5;m.t=1.5;s.run(50);
 for(const x of [m,f,dead])assert.equal(x.status,'Integridade esgotada');
 assert.deepEqual([m.t,m.buf.iron,f.heat,f.buf.iron,dead.buf.coal,dead.heat],[1.5,20,5,20,20,0]);
 assert.equal(s.c.getPowerStatus().demand,0);assert.equal(s.c.getPowerStatus().unpowered,0);assert.equal(g.wear,undefined);
 // Chega a zero trabalhando, sem ficar negativa.
 const s2=site(),w=busy(s2.put('furnace',0,0,1e-7));w.heat=50;s2.run(5);assert.equal(w.wear.h,0);assert(s2.at(0,0)===w);
});

test('falha temporária: só abaixo de 10%, volta sozinha e preserva materiais e progresso',()=>{
 const good=site(),ok=busy(good.put('furnace',0,0,.12));ok.heat=1e6;good.run(3000,()=>{busy(ok);assert(!ok.wear.fail);});
 const s=site(),m=busy(s.put('furnace',0,0,.05));m.heat=1e6;let fails=0,down=0,before=null;
 s.run(6000,()=>{
  m.wear.h=.05;
  if(m.wear.fail){
   if(!before){before=JSON.stringify([m.t,m.buf,m.out,m.heat]);fails++;}
   else assert.equal(JSON.stringify([m.t,m.buf,m.out,m.heat]),before);
   down++;
  }else{if(before)assert.equal(m.status,'Operando','recuperou');before=null;busy(m);}
 });
 assert(fails>=8&&fails<=40,'falhas: '+fails);near(down/fails,wearRules.failTicks,1);
 // Elétrica e gerador: em falha, só o residual e nenhum combustível.
 const e=site(),g=fuelled(e.put('generator',0,0)),x=busy(e.put('electricfurnace',2,0,{h:.05,fail:20})),y=fuelled(e.put('generator',8,0,{h:.05,fail:20}));
 e.run(10);assert.equal(x.status,'Falha temporária');near(e.c.getPowerStatus().demand,7.5);assert.deepEqual([y.status,y.buf.coal,y.heat],['Falha temporária',20,0]);
 e.run(15);assert.equal(x.status,'Operando');assert.equal(y.status,'Gerando energia');
});

test('recarregar o save não apaga a falha nem muda o próximo sorteio',()=>{
 const s=site(),m=busy(s.put('furnace',0,0,{h:.05,fail:30}));m.heat=1e4;m.t=2.25;
 const c=reload(s),n=s.at(0,0,c);assert.deepEqual(n.wear,{h:.05,fail:30});assert.equal(n.t,2.25);
 for(let i=0;i<1500;i++){busy(m);busy(n);s.c.tick();c.tick();}
 assert.deepEqual(n.wear,m.wear);assert.equal(n.t,m.t);
});

test('fluidos: desgaste e progresso fracionado sobrevivem ao save',()=>{
 const c=make();let placed;
 for(let i=0;i<c.grid.length&&!placed;i++){const p=c.coords(i);if(c.plan('refinery',p.x,p.z,0).ok)placed=c.build('refinery',p.x,p.z,0);}
 const m=c.grid[placed.index];m.wear={h:.42};m.t=9.4;m.fluids.oil=3;
 const n=make(JSON.parse(JSON.stringify(c.exportState()))).grid[placed.index];
 assert.deepEqual([n.t,n.wear,n.fluids.oil],[9.4,{h:.42},3]);
});

test('desmontar, reinstalar, mover, copiar e recarregar não recuperam a máquina',()=>{
 const s=site(12,6,{sandbox:false,cash:1000}),{c}=s;
 s.put('furnace',0,0,{h:.31,fail:12});s.put('furnace',2,0,.77);const kits=c.kit.furnace;
 assert(c.removeAt(...s.pos(0,0)).ok);assert(c.removeGroup([c.idx(...s.pos(2,0))]).ok);
 assert.equal(c.kit.furnace,kits+2);assert.deepEqual(c.usedKits('furnace'),[.31,.77]);
 const c2=reload(s,false);assert.deepEqual(c2.usedKits('furnace'),[.31,.77]);
 const put=(x,z)=>{assert(c2.build('furnace',...s.pos(x,z),0).ok);return s.at(x,z,c2);};
 assert.deepEqual(put(0,0).wear,{h:.77});assert.deepEqual(put(2,0).wear,{h:.31,fail:12});assert.equal(put(4,0).wear,undefined,'a próxima é nova');
 // Mover e girar mantêm o registro.
 assert(c2.moveAt(c2.idx(...s.pos(2,0)),...s.pos(2,2),0).ok);assert(c2.rotateAt(...s.pos(2,2)).ok);assert.equal(s.at(2,2,c2).wear.h,.31);
 // Copiar com unidades guardadas usa a gasta primeiro; a original não muda.
 assert(c2.removeAt(...s.pos(2,2)).ok);const r=c2.copyGroup([c2.idx(...s.pos(4,0))],0,2);assert(r.ok,r.reason);
 assert.equal(s.at(4,2,c2).wear.h,.31);assert.equal(s.at(4,0,c2).wear,undefined);
});

test('máquina usada não vira carga nova num armazém',()=>{
 const s=site(12,6,{sandbox:false}),{c}=s;
 s.put('warehouse',4,0);const k='electricfurnace';s.put(k,0,0,.2);assert(c.removeAt(...s.pos(0,0)).ok);
 const total=c.kit[k];assert.equal(c.transferStorage(...s.pos(4,0),k,Infinity),total-1);assert.equal(c.kit[k],1);
 assert.equal(c.transferStorage(...s.pos(4,0),k,1),0);assert.deepEqual(c.usedKits(k),[.2]);
});

test('conversão elétrica preserva a condição',()=>{
 const s=site(),m=s.put('furnace',0,0,.4);assert(s.c.upgradeAt(...s.pos(0,0)).ok);
 assert.equal(m.type,'electricfurnace');assert.equal(m.wear.h,.4);
});

test('reparo: cobra uma vez, na proporção do dano, e não cria nem perde nada',()=>{
 const s=site(12,6,{sandbox:false,cash:5000}),{c}=s,p=s.pos(0,0),m=s.put('electricfurnace',0,0,{h:.05,fail:9});
 Object.assign(m.buf,{iron:7});m.t=1.25;
 const cost=c.conditionAt(...p).repair,items=JSON.stringify([c.inv,c.kit,m.buf,m.out]);
 assert(cost>0);assert.deepEqual(c.repairAt(...p),{ok:true,total:cost});
 assert.equal(c.getCash(),5000-cost);assert.equal(c.conditionAt(...p).integrity,1);assert.equal(m.t,1.25);
 assert.equal(c.repairAt(...p).ok,false);assert.equal(c.getCash(),5000-cost,'segunda vez não cobra');
 assert.equal(JSON.stringify([c.inv,c.kit,m.buf,m.out]),items);
 m.wear={h:.5};assert(c.conditionAt(...p).repair<cost);
 const saved=reload(s,false);assert.equal(saved.getCash(),5000-cost);
 const poor=site(12,6,{sandbox:false,cash:0}),n=poor.put('electricfurnace',0,0,.5);
 assert.equal(poor.c.repairAt(...poor.pos(0,0)).ok,false);assert.deepEqual([n.wear.h,poor.c.getCash()],[.5,0]);
 assert.equal(c.repairAt(...s.pos(5,5)).ok,false);
});

test('saves: os anteriores abrem com tudo em 100%, e registros impossíveis são recusados',()=>{
 const s=site(12,6,{sandbox:false});s.put('furnace',0,0);s.put('generator',2,0);
 const raw=JSON.stringify(s.c.exportState());assert(!/"wear"|usedKits/.test(raw),'fábrica nova não muda o save');
 const c=make(JSON.parse(raw),false);assert(c.machineConditions().every(m=>m.integrity===1));
 const bad=change=>{const v=JSON.parse(raw);change(v,v.grid.find(m=>m?.type==='furnace'));assert.throws(()=>make(v,false));};
 bad((v,m)=>m.wear={h:1.2});bad((v,m)=>m.wear={h:-.1});bad((v,m)=>m.wear={h:null});bad((v,m)=>m.wear={h:.5,fail:9999});bad((v,m)=>m.wear=[]);
 bad(v=>v.usedKits={furnace:Array(50).fill({h:.5})});bad(v=>v.usedKits={solar:[{h:.5}]});bad(v=>v.usedKits={furnace:[{h:2}]});bad(v=>v.usedKits=null);
});

test('alertas: uma mensagem por piora, agrupada, sem repetir',()=>{
 const s=site(),a=s.put('furnace',0,0,.2),b=s.put('furnace',2,0,.2),d=s.put('furnace',4,0,.05),check=createConditionAlerts();
 assert.equal(check(s.c),null,'ao abrir, só registra');
 a.wear.h=b.wear.h=.05;d.wear.h=0;const r=check(s.c);assert.match(r.text,/1 máquina parou.*2 máquinas entraram/);assert(r.severe);
 for(let i=0;i<5;i++)assert.equal(check(s.c),null);
 s.c.repairAt(...s.pos(0,0));assert.equal(check(s.c),null);a.wear={h:.05};assert.match(check(s.c).text,/1 máquina entrou/);
 const sum=conditionSummary(s.c.machineConditions());assert.deepEqual(sum.count,{stopped:1,critical:2,worn:0,good:0});
 assert.deepEqual([percent(.001),percent(.999),percent(0),percent(1)],['1%','99%','0%','100%']);
});

test('visual: acompanha o estágio, só refaz quando muda e some com o reparo',async()=>{
 const {createWearOverlay,wearStage,findSpots}=await import('../wear-model-001.js');
 assert.deepEqual([1,.8,.6,.4,.2,.05,0].map(wearStage),[-1,0,1,2,3,4,4]);
 const s=site(),m=s.put('furnace',0,0,.8),scene=new THREE.Scene();s.put('furnace',2,0,.8);let models=0;
 const view=createWearOverlay(scene,{model(i){
  models++;const p=s.c.coords(i),root=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(.9,1,.9),new THREE.MeshStandardMaterial());
  root.position.set(p.x,0,p.z);body.position.y=.5;root.add(body);root.userData.wearOrigin=new THREE.Vector3(p.x,0,p.z);return {root,fixed:[body]};
 }});
 const at={target:{x:s.o.x,z:s.o.z},distance:20},frame=()=>{for(let i=0;i<30;i++)view.sync(s.c,at);return view.stats();};
 const one=frame();assert.equal(one.rebuilds,1,'um só cálculo em 30 quadros');assert.equal(models,1,'um modelo por variante');assert(one.instances.rust>0&&one.instances.plate===0);
 m.wear.h=.05;s.run(25);const two=frame();assert.equal(two.rebuilds,2);assert(two.instances.rust>one.instances.rust&&two.instances.plate>0&&two.instances.gash>0&&two.instances.debris>0);
 s.c.repairAt(...s.pos(0,0));view.invalidate();assert(frame().instances.rust<two.instances.rust);
 view.sync(s.c,{...at,distance:500});assert.equal(view.group.visible,false);
 const box=new THREE.Mesh(new THREE.BoxGeometry(1,1,1));box.position.y=.5;
 for(const q of findSpots(box,[box],3)){const d=Math.max(Math.abs(q.p.x),Math.abs(q.p.z),Math.abs(q.p.y-.5));near(d,.5,1e-6,'na superfície');}
});
