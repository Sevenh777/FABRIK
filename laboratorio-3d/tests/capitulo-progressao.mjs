// Capítulo C10: reputação, projetos, pesquisa, regiões e contrato regular opcional (Fase 06, C10).
import test from 'node:test';
import assert from 'node:assert/strict';
import {factory,engine,playChapter,player,reload,chapter,said,copy,make,checkTexts} from './apoio/treinamento.mjs';

const start=s=>{const t=engine(s.c);for(const n of [5,6,7,8,9])t.skipChapter(n);assert.equal(t.id,'C10-01');return t;};

test('C10 inteiro, com a região paga pela própria linha e o contrato entregue em parte',()=>{
 const s=factory(),t=start(s),{c}=s;
 // Oferta que não se faz à mão dispensa preparar e entregar; a rodada procura uma que se faça.
 const seen=playChapter(s,t,10,(t)=>{if(t.id==='C10-09')for(let g=0;!['plank','crate'].includes(c.lumberOrder().offer?.product)||c.lumberOrder().offer.type==='urgent'||!c.lumberOrder().offer.partial||c.lumberOrder().offer.quantity<=20;g++){assert(g<40000);const o=c.lumberOrder().offer;if(o)c.refuseLumberOrder(o.serial);c.tick();}});
 assert(seen.length>=11,seen.join());assert(chapter(10).every(x=>['done','known'].includes(t.status(x.id))),t.steps.filter(x=>x.chapter===10).map(x=>t.status(x.id)).join());assert(c.regions[3].owned);
 const a=c.lumberOrder().contracts[0];if(a)assert(a.delivered>0&&a.paid>0);
});
test('consultar não cobra nada, e seguir sem a região não bloqueia',()=>{
 const s=factory(),{c,w,v}=s,t=start(s),cash=c.getCash();
 for(const x of [['yard'],['yard','reputation'],['atlas','industrialStorage'],['guide',null,'laboratory'],['regions',null,'4']]){Object.assign(v,{screen:x[0],read:x[1]??null,item:x[2]??null});t.update(w);}
 assert.equal(t.id,'C10-06');assert.equal(c.getCash(),cash);assert(t.step.optional);
 v.item='1';t.update(w);assert.equal(t.id,'C10-07');assert.match(said(t.step,w),/Faltam R\$ \d+/);
 const before=[c.getCash(),copy(c.inv)];assert(t.skipChapter(10));assert.deepEqual([c.getCash(),copy(c.inv)],before);assert(t.step?.chapter!==10);
});
test('outra região: a encomenda é da empresa dela; região sem empresa dispensa o contrato',()=>{
 for(const id of [1,5]){
  const s=factory(),{c,w,v}=s,t=start(s),state=c.exportState();state.cash=99999;
  const x=make(state);assert(x.unlockRegion(id).ok);const u=engine(x,t.save(),t.legacy),W={...w,core:x,get view(){return {...v,lines:s.L(),screen:null};}};
  while(u.id!=='C10-09'&&u.step?.chapter===10){if(['C10-01','C10-02','C10-03','C10-04','C10-05'].includes(u.id))u.skip(u.id);u.update(W);if(u.id==='C10-09'||u.step?.chapter!==10)break;}
  if(id===1)assert.notEqual(u.step?.chapter,10);else{assert.equal(u.id,'C10-09');assert.equal(u.step.open(W),'infin');}
 }
});
test('salvar e reabrir em cada etapa retoma na mesma',()=>{
 const s=factory(),t=start(s);playChapter(s,t,10,(t,s)=>{const r=reload(s.c,t),c=make(r.core);assert.equal(engine(c,r.training,r.trainingStep).id,t.id);});
});
test('textos em qualquer situação, antes e depois da região',()=>{
 const s=factory(),{c}=s,screens=['yard','atlas','guide','regions','infin'];start(s);checkTexts(s,chapter(10).slice(0,8),screens,['furnace']);
 const p=player(s);p.earn(c.regionPrice(3));assert(c.unlockRegion(3).ok);checkTexts(s,chapter(10).filter(x=>!x.applies||x.applies(s.w,()=>null)),screens,['furnace']);
 for(let g=0;!c.lumberOrder().offer;g++){assert(g<3000);c.tick();}c.acceptLumberOrder(c.lumberOrder().offer.serial);checkTexts(s,chapter(10).filter(x=>!x.applies||x.applies(s.w,()=>null)),screens,['furnace']);
});
test('encomenda de lote integral, de versões anteriores: não pede entrega em partes nem trava o capítulo',()=>{
 let c,s,t;
 for(let n=0;!c;n++){
  assert(n<60);s=factory();const state=s.c.exportState();state.regions[3]=true;const x=make(state);
  for(let g=0;g<4000&&!x.lumberOrder().offer;g++)x.tick();
  if(!x.lumberOrder().offer)continue;
  const old=x.exportState(),{offer}=old.grid.find(m=>m?.type==='lumberyard').company;delete offer.partial;delete offer.bonus;c=make(old);
 }
 t=engine(c);for(const n of [5,6,7,8,9])t.skipChapter(n);const W={...s.w,core:c,get view(){return {...s.v,lines:s.L(),screen:null};}};
 while(t.id!=='C10-09'){assert.equal(t.step?.chapter,10);t.skip(t.id);t.update(W);}
 assert(c.acceptLumberOrder(c.lumberOrder().offer.serial));t.update(W);assert.equal(t.id,'C10-12');
});
