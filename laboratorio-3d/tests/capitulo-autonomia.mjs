// Capítulo C11: segunda linha escolhida pelo jogador e cenários de diagnóstico (Fase 06, C11).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createAutonomy} from '../training-autonomy-001.js';
import {startDrill,drillDone,drillHint} from '../training-drills-001.js';
import {factory,engine,playChapter,player,reload,chapter,said,copy,make,checkTexts,ticks,secondLine} from './apoio/treinamento.mjs';

const start=s=>{const t=engine(s.c);for(const n of [5,6,7,8])t.skipChapter(n);playChapter(s,t,9);t.skipChapter(10);assert.equal(t.id,'C11-01');return t;};

test('C11 inteiro, pago pela própria fábrica, com e sem linha até a Expedição',()=>{
 for(const planB of [false,true]){
  const s=factory({planB}),t=start(s),seen=playChapter(s,t,11);
  assert.equal(seen.length,7,seen.join());assert(t.finished);assert(chapter(11).every(x=>t.status(x.id)==='done'));assert(s.c.getCash()>=0);
 }
});
test('a fábrica antiga não conta: só extratora, máquina e produto novos',()=>{
 const s=factory(),{c,w}=s,a=w.autonomy;a.observe(c);for(let n=0;n<20;n++){ticks(c,20);a.observe(c);}
 let v=a.view(c);assert.deepEqual([v.items,v.extractor,v.machine,v.received,v.held],[[],false,false,false,0]);
 // Ferro que a linha já vendia continua sendo produto antigo, mesmo com máquina nova.
 c.kit.furnace=c.kit.mine=1;const p=player(s),n=secondLine(c);const f=p.build('furnace',n.furnace);p.need('iron',8);p.need('coal',4);p.load(f,{iron:8,coal:4});ticks(c,60);a.observe(c);v=a.view(c);
 assert(v.machine&&!v.items.length&&!v.extractor);
 // Produto feito à mão não vale: precisa sair de uma máquina.
 p.need('wood',1);assert(c.craftCatalog('plank'));a.observe(c);assert.deepEqual(a.view(c).items,[]);
});
test('a contagem de 3 minutos recomeça depois de uma parada e sobrevive ao save',()=>{
 const s=factory(),{c}=s,a=createAutonomy(),p=player(s);a.observe(c);c.kit.furnace=c.kit.mine=1;const f=p.build('furnace',secondLine(c).furnace);p.recipe(f,'cuplate');
 const run=n=>{for(let i=0;i<n;i++){if(!(i%20)){p.need('copper',6);p.need('coal',4);p.load(f,{copper:6,coal:4});for(const k in c.grid[f].out)c.grid[f].out[k]=0;}ticks(c,2);a.observe(c);}};
 run(60);const before=a.view(c).held;assert(before>20,String(before));
 const b=createAutonomy(copy(a.save()));b.observe(c);assert.equal(b.view(c).held,before);assert.equal(createAutonomy({start:{clock:'x'}}).save(),undefined);
 c.grid[f].buf={};ticks(c,120);a.observe(c);run(10);assert(a.view(c).held<before);
});
test('salvar e reabrir em cada etapa retoma na mesma, sem perder o que era novo',()=>{
 const s=factory(),t=start(s);
 playChapter(s,t,11,(t,s)=>{const r=reload(s.c,t),c=make(r.core),u=engine(c,r.training,r.trainingStep);assert.equal(u.id,t.id);const a=createAutonomy(copy(s.w.autonomy.save()));assert.deepEqual(a.view(c).items,s.w.view.auto.items);});
});
test('CT-01 e CT-02: defeito só na cópia, com pistas em ordem e solução possível',()=>{
 for(let n=0;n<14;n++){
  const s=factory({planB:n%5===4}),kind=n%2?'CT-02':'CT-01';
  const before=JSON.stringify(s.c.exportState()),c=make(s.c.exportState(),{sandbox:true}),d=startDrill(c,kind);assert(d,kind);
  assert.equal(JSON.stringify(s.c.exportState()),before);ticks(c,5);assert(!drillDone(c,d),d.fault);assert.doesNotMatch(drillHint(d,0),/carvão|gerador|esteira/i);assert(drillHint(d,2).includes(d.fix));
  const q=c.coords(d.index);
  if(d.fault==='worn'){assert(c.maintenance.order([d.index],{mode:'manual'}).ok);c.maintenance.setWorker({x:q.x+1,z:q.z+1});for(let g=0;!drillDone(c,d);g++){assert(g<900);c.tick();}}
  if(d.fault==='fuel')assert(c.feed(q.x,q.z,'coal',5));
  if(d.fault==='power')assert(c.setGeneratorOn(q.x,q.z,true));
  if(d.fault==='belt'){const m=s.c.grid[s.c.idx(d.cell.x,d.cell.z)];assert(c.build('belt',d.cell.x,d.cell.z,m.dir).ok);}
  assert(drillDone(c,d),d.fault);
 }
 // Fábrica elétrica: o apagão também entra no sorteio.
 const s=factory();start(s);const seen=new Set();for(let n=0;n<30;n++){const c=make(s.c.exportState(),{sandbox:true}),d=startDrill(c,'CT-02');seen.add(d.fault);}assert.deepEqual([...seen].sort(),['belt','fuel','power']);
 // Partida sem fábrica: o exercício monta a própria máquina.
 const c=make(undefined,{sandbox:true});assert(startDrill(c,'CT-01'));
});
test('pular C11-01 dispensa o que depende dela, e os textos cabem',()=>{
 const s=factory(),t=start(s),before=[s.c.getCash(),copy(s.c.inv)];s.w.autonomy.observe(s.c);
 checkTexts(s,chapter(11),['center'],['furnace']);t.skip('C11-01');t.update(s.w);assert.equal(t.id,'C11-03');assert.equal(t.status('C11-02'),'off');t.skip('C11-03');t.update(s.w);assert.equal(t.id,'C11-05');
 s.w.autonomy.solve();t.update(s.w);assert.equal(t.id,'C11-06');assert.match(said(t.step,s.w,'pad'),/Start/);assert.deepEqual([s.c.getCash(),copy(s.c.inv)],before);
});
