// Capítulo C07: inspeção, kits à mão e serviço manual (Fase 06, C07).
import test from 'node:test';
import assert from 'node:assert/strict';
import {make,factory,engine,playChapter,player,reload,chapter,by,said,copy,ticks,checkTexts} from './apoio/treinamento.mjs';

// Com pouco desgaste, o serviço acaba no mesmo instante. Aqui a fornalha já trabalhou bastante.
const worn=s=>{s.c.grid[s.L().furnace].wear.h=.8;return s;};
const start=s=>{const t=engine(s.c);t.skipChapter(5);t.skipChapter(6);assert.equal(t.id,'C07-01');return t;};

test('C07 inteiro: kits de emergência, ordem, presença e integridade maior',()=>{
 for(const planB of [false,true]){
  const s=worn(factory({planB})),{c}=s,t=start(s),q=c.coords(s.L().furnace),before=c.conditionAt(q.x,q.z).integrity;assert(before<1);
  const seen=playChapter(s,t,7);assert.equal(seen.length,10);assert(seen.every(id=>t.status(id)==='done'));
  assert.equal(c.counters().services.manual,1);assert.equal(c.inv.iron+c.inv.wood,0);assert(c.inv.mechanicalKit>=8);
 }
});
test('contador de serviços: gravado, validado e ausente em partida nova',()=>{
 const s=factory(),{c}=s,p=player(s),i=s.L().furnace,q=c.coords(i);
 assert.deepEqual(c.counters().services,{});p.need('iron',12);p.need('wood',4);c.craftKit('mechanicalKit');
 assert(c.maintenance.order([i],{mode:'manual'}).ok);assert(c.maintenance.cancel(i));assert.deepEqual(c.counters().services,{},'cancelar não conta');
 c.maintenance.order([i],{mode:'manual'});c.maintenance.setWorker(q);ticks(c,400);assert.equal(c.counters().services.manual,1);
 const state=copy(c.exportState());assert.equal(make(copy(state)).counters().services.manual,1);
 delete state.activity.services;assert.deepEqual(make(copy(state)).counters().services,{},'save anterior');
 for(const bad of [null,{outro:1},{manual:-1},{manual:'1'}]){state.activity.services=bad;assert.throws(()=>make(copy(state)));}
 assert.equal(make().exportState().activity,undefined);
});
test('save em cada etapa retoma na mesma, com a ordem e o serviço em curso',()=>{
 const s=worn(factory()),t=start(s);
 playChapter(s,t,7,(t,s)=>{const r=reload(s.c,t),c=make(r.core),u=engine(c,r.training,r.trainingStep);assert.equal(u.id,t.id);assert.equal(c.maintenance.orders().length,s.c.maintenance.orders().length);});
});
test('erros: cancelar, sem kit, longe, máquina removida e carvão no fim',()=>{
 const s=worn(factory()),{c,w,v}=s,p=player(s),t=start(s),i=s.L().furnace,q=c.coords(i);
 while(t.id!=='C07-06')t.skip(t.id);t.update(w);p.open(i);assert.match(said(t.step,w),/Falta kit/);
 p.need('iron',12);p.need('wood',4);c.craftKit('mechanicalKit');assert.match(said(t.step,w),/Manutenção manual|Só 1 kit/);
 c.maintenance.order([i],{mode:'manual'});t.update(w);assert.equal(t.id,'C07-07');
 c.maintenance.cancel(i);assert.match(said(t.step,w),/Manutenção manual|Só 1 kit/,'cancelada: pede de novo');c.maintenance.order([i],{mode:'manual'});
 s.back();v.visiting=true;v.mark={distance:30,side:'à esquerda'};assert.match(said(t.step,w),/30 m/);
 s.back();assert.match(said(t.step,w),/Modo operacional/);
 c.maintenance.setWorker(q);c.tick();t.update(w);assert.equal(t.id,'C07-08');c.maintenance.setWorker(null);c.tick();v.visiting=true;v.mark={distance:20,side:''};assert.match(said(t.step,w),/Ande até/);
 c.maintenance.setWorker(q);ticks(c,400);t.update(w);assert.equal(t.id,'C07-09');s.back();p.open(i);t.update(w);assert.equal(t.id,'C07-10');s.back();
 c.grid[i].buf.coal=0;c.grid[i].heat=0;c.grid[i].out={};c.inv.coal=0;assert.match(said(t.step,w),/carvão/);assert.equal(t.step.target(w),'coal');
 // Fornalha removida: outra máquina serve à lição.
 const d=factory(),u=start(d),f=d.c.coords(d.L().furnace);d.c.collect(f.x,f.z);assert(d.c.removeAt(f.x,f.z).ok);
 for(const x of chapter(7))for(const k of ['prompt','read','target','focus','open','tool'])if(typeof x[k]==='function')assert.doesNotThrow(()=>x[k](d.w),x.id+' '+k);void u;
});
test('pular não dá nada e os textos cabem',()=>{
 const s=factory(),t=start(s),before=[s.c.getCash(),copy(s.c.inv),copy(s.c.kit)];assert(t.skipChapter(7));assert.deepEqual([s.c.getCash(),copy(s.c.inv),copy(s.c.kit)],before);
 for(const order of [false,true]){if(order){s.c.inv.mechanicalKit=10;s.c.maintenance.order([s.L().furnace],{mode:'manual'});}checkTexts(s,chapter(7),['condition'],['furnace'],[null,s.L().furnace,s.L().miner]);}
 assert(by('C07-05'));
});
