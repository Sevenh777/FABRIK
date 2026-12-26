// Capítulo C09: gerador, braço, carvão automático, postes e apagão controlado (Fase 06, C09).
import test from 'node:test';
import assert from 'node:assert/strict';
import {make,factory,engine,playChapter,player,reload,chapter,by,said,copy,ticks,checkTexts} from './apoio/treinamento.mjs';

const start=s=>{const t=engine(s.c);for(const n of [5,6,7,8])t.skipChapter(n);assert.equal(t.id,'C09-01');return t;};

test('C09 inteiro, com e sem linha até a Expedição',()=>{
 for(const planB of [false,true]){
  const s=factory({planB}),t=start(s),seen=playChapter(s,t,9);
  // Ferro que já estava em mãos dispensa a coleta.
  assert(seen.length>=22,seen.join());assert(chapter(9).every(x=>['done','known'].includes(t.status(x.id))));
  const p=s.L().plant;assert(p.poles.linked&&s.c.grid[p.arm.arm].electricOn);assert(!s.c.getPowerStatus().overloads);
 }
});
test('sem lugar para a mineradora de carvão, o gerador é abastecido à mão',()=>{
 const s=factory(),{c}=s,p=player(s),t=start(s);
 // Ocupa o chão em volta das jazidas de carvão da região inicial.
 c.inv.wood=9999;c.inv.plate=9999;for(const d of c.deposits)if(d.k==='coal')for(const i of d.cells){const q=c.coords(i);for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)if((x+z)%2===0)c.build('storage',q.x+x,q.z+z,0);}
 c.inv.wood=c.inv.plate=0;assert(s.L().plant.power.byHand&&s.L().plant.power.place);
 while(t.id!=='C09-09')t.skip(t.id);c.kit.generator=1;t.update(s.w);p.build('generator',s.L().plant.power.place);t.update(s.w);
 assert.equal(t.status('C09-10'),'off');assert.equal(t.status('C09-11'),'off');assert.equal(t.id,'C09-12');assert.match(said(t.step,s.w),/carvão/i);
 const g=s.L().plant.power.generator;c.inv.coal=20;p.load(g,{coal:20});ticks(c,5);p.open(g);t.update(s.w);assert.equal(t.status('C09-12'),'done');
});
test('save em cada etapa retoma na mesma, com os mesmos lugares',()=>{
 const s=factory(),t=start(s);
 playChapter(s,t,9,(t,s)=>{const r=reload(s.c,t),c=make(r.core),u=engine(c,r.training,r.trainingStep);assert.equal(u.id,t.id);const L=s.guide&&s.L().plant;void L;assert.equal(c.counters().built.generator,s.c.counters().built.generator);});
});
test('erros: braço virado, depósito removido, poste errado, gerador sem carvão e apagão desfeito',()=>{
 const s=factory(),{c,w,v}=s,p=player(s),t=start(s),at=id=>{while(t.id!==id)t.skip(t.id);t.update(w);assert.equal(t.id,id);};
 at('C09-05');c.kit.inserter=c.kit.generator=c.kit.furnace=c.kit.mine=1;p.need('wood',4);p.build('storage',s.L().plant.arm.depotPlace);t.update(w);assert.equal(t.id,'C09-06');
 const a=s.L().plant.arm.armPlace,i=p.build('inserter',{...a,dir:(a.dir+1)%4});t.update(w);assert.equal(t.id,'C09-06');assert.match(said(t.step,w),/Girar/);
 assert(c.rotateAt(a.x,a.z)!==false);while(c.grid[i].dir!==a.dir)c.rotateAt(a.x,a.z);t.update(w);assert.equal(t.id,'C09-07');
 const q=c.coords(s.L().plant.arm.depot);assert(c.removeAt(q.x,q.z).ok);assert.match(said(t.step,w),/Falta o depósito/);p.need('wood',4);p.build('storage',s.L().plant.arm.depotPlace);
 at('C09-08');assert.match(said(t.step,w),/braço/);at('C09-09');p.build('generator',s.L().plant.power.place);t.update(w);assert.equal(t.id,'C09-10');
 at('C09-12');assert.match(said(t.step,w),/carvão|mineradora/i);
 at('C09-18');assert.match(said(t.step,w),/cobre|fio|fornalha/i);
 // Poste solto, longe: a rota continua a mesma até a rede fechar.
 c.inv.plate=c.inv.wire=60;let guard=0;while(!s.L().plant.poles.linked&&guard++<12)p.build('pole',s.L().plant.poles.list[0]);t.update(w);assert.equal(t.id,'C09-19');
 assert.match(said(t.step,w),/carvão|gerador|mineradora/i);const g=s.L().plant.power.generator,G=c.coords(g);p.need('coal',30);p.load(g,{coal:10});p.store(s.L().plant.arm.depot,'coal',10);s.back();for(let n=0;n<40&&t.id==='C09-19';n++){ticks(c,20);t.update(w);}assert.equal(t.id,'C09-20');
 at('C09-21');c.setGeneratorOn(G.x,G.z,false);ticks(c,2);t.update(w);assert.equal(t.id,'C09-22');c.setGeneratorOn(G.x,G.z,true);assert.match(said(t.step,w),/desligue de novo/);
 c.setGeneratorOn(G.x,G.z,false);ticks(c,2);v.screen='power';t.update(w);assert.equal(t.id,'C09-23');s.back();c.grid[g].buf={};c.grid[g].heat=0;c.setGeneratorOn(G.x,G.z,true);t.update(w);assert.equal(t.id,'C09-23');assert.match(said(t.step,w),/carvão|mineradora|gerador/i);
});
test('pular não dá nada e os textos cabem em qualquer situação',()=>{
 const s=factory(),t=start(s),before=[s.c.getCash(),copy(s.c.inv),copy(s.c.kit)];assert(t.skipChapter(9));assert.deepEqual([s.c.getCash(),copy(s.c.inv),copy(s.c.kit)],before);
 const types=['generator','inserter','furnace'];checkTexts(s,chapter(9),['power','infin'],types,[null,s.L().furnace]);
 const {c}=s,p=player(s);c.kit.inserter=c.kit.generator=c.kit.furnace=c.kit.mine=1;c.inv.wood=20;
 p.build('storage',s.L().plant.arm.depotPlace);p.build('inserter',s.L().plant.arm.armPlace);checkTexts(s,chapter(9),['power'],types,[null,s.L().plant.arm.arm]);
 p.build('generator',s.L().plant.power.place);checkTexts(s,chapter(9),['power'],types,[null,s.L().plant.power.generator]);p.build('furnace',s.L().plant.copper.place);p.recipe(s.L().plant.copper.index,'cuplate');
 Object.assign(c.inv,{copper:9,coal:30,plate:20,wire:20});checkTexts(s,chapter(9),['power'],types,[null,s.L().plant.copper.index]);assert(by('C09-23'));
});
