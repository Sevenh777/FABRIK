// Capítulo C06: primeiro pedido da TIMBER, do aceite ao histórico (Fase 06, C06).
import test from 'node:test';
import assert from 'node:assert/strict';
import {make,world,factory,engine,playChapter,player,reload,chapter,by,said,copy,ticks,checkTexts,craft} from './apoio/treinamento.mjs';
import {trainingScript} from '../training-script-001.js';

const start=s=>{const t=engine(s.c);t.skipChapter(5);assert.equal(t.id,'C06-01');return t;};

test('C06 inteiro: aceite, tábuas, esteira, entrega de 10 e um único pagamento',()=>{
 const s=factory(),t=start(s);s.c.setSalesPaused(true,s.L().ship);ticks(s.c,60);const cash=s.c.getCash();
 const seen=playChapter(s,t,6);
 assert.deepEqual(seen,['C06-01','C06-02','C06-03','C06-04','C06-05','C06-06','C06-07','C06-08','C06-09','C06-10','C06-11']);
 assert.equal(t.status('C06-12'),'known','a venda automática já aconteceu em C04');assert.equal(s.c.getCash()-cash,60);assert.equal(s.c.lumberOrder().rep,3);
 ticks(s.c,200);assert.equal(s.c.getCash()-cash,60,'não paga de novo');assert.equal(s.c.contractHistory('timber').total,1);
});

test('plano B: C06-12 ensina a venda automática pelo depósito',()=>{
 const s=factory({planB:true}),t=start(s);
 // As etapas de C04 com rota não se aplicam neste mapa.
 const raw=t.save();raw.steps['C04-17']='off';const u=engine(s.c,raw,19);
 assert.equal(playChapter(s,u,6).at(-1),'C06-12');assert(s.c.counters().sold.auto.plate>0);
});

test('save em cada etapa retoma na mesma, sem repetir pagamento',()=>{
 const s=factory(),t=start(s);
 playChapter(s,t,6,(t,s)=>{const r=reload(s.c,t),c=make(r.core),u=engine(c,r.training,r.trainingStep);assert.equal(u.id,t.id);assert.equal(c.getCash(),s.c.getCash());});
});

test('migração do roteiro 5: entrega ativa, pulada, concluída e tutorial terminado',()=>{
 const ids=n=>trainingScript.steps.filter(x=>x.chapter<6&&!/^C04-2[234]$/.test(x.id)).map(x=>x.id),done=Object.fromEntries(ids().map(i=>[i,'done']));
 const old=(steps,active)=>({v:1,script:5,active,steps});
 const c=make();let t=engine(c,old(done,'entrega-timber'),19);assert.equal(t.id,'C06-01');assert.equal(t.status('C05-09'),'done');
 c.acceptFirstTimberOrder();t=engine(c,old(done,'entrega-timber'),19);t.update(world(c).w);assert.equal(t.status('C06-03'),'known');assert.equal(t.id,'C06-04');
 for(const last of ['done','skipped','known']){t=engine(c,old({...done,'entrega-timber':last},null),20);assert(t.finished,'terminado continua terminado');assert.equal(t.legacy,20);assert.equal(t.status('C06-01'),'off');}
 // Sem o campo novo, vale o número: 19 com pedido aberto volta a C05; aceito segue a entrega.
 assert.equal(engine(make(),undefined,19).id,'C05-01');assert.equal(engine(c,undefined,19).id,'C06-01');assert(engine(c,undefined,20).finished);
});

test('erros: tábuas usadas, esteira removida, saída desligada e depósito retirado têm saída',()=>{
 const s=factory(),{c,w,v}=s,p=player(s),t=start(s);
 for(const id of ['C06-01','C06-02','C06-03'])t.skip(id);assert(c.acceptFirstTimberOrder());t.skip('C06-04');
 p.need('wood',3);t.update(w);assert.equal(t.id,'C06-05');assert(c.craftHand('plank',3).ok);assert.match(said(t.step,w),/madeira/,'a bancada tem 6; faltam 4');c.cancelBench();craft(c,'plank');assert.equal(t.progress(w),2);assert.match(said(t.step,w),/Tábua/);
 v.screen='build';assert.match(said(t.step,w),/faltam 8 tábuas/);v.screen=null;
 while(t.id!=='C06-10')t.skip(t.id);t.update(w);
 assert.match(said(t.step,w),/linha não chega|Esteira/);
 p.plates(2);p.need('wood',2);assert(c.buildBeltPath(s.L().timber.path,0).ok);c.inv.wood=0;assert.match(said(t.step,w),/madeira/);
 p.need('wood',4);assert(c.craftHand('plank',4).ok);assert.match(said(t.step,w),/Aguarde a bancada/);while(c.benchStatus())c.tick();assert.match(said(t.step,w),/duas vezes no depósito|Guarde/);
 const i=s.D().store,q=c.coords(i);p.store(i,'plank',10);s.back();assert.match(said(t.step,w),/DESATIVADA/);
 c.setStorageExport(q.x,q.z,true);assert.match(said(t.step,w),/a caminho/);
 c.collect(q.x,q.z,{position:q});assert(c.removeAt(q.x,q.z).ok);assert.match(said(t.step,w),/depósito|Depósito/);assert.doesNotThrow(()=>t.update(w));
});

test('região da TIMBER já comprada: vale a encomenda regular, com valores reais',()=>{
 const s=factory(),{c}=s,state=c.exportState();state.regions[3]=true;state.cash=500;
 const d=make(state),x=world(d,s.guide),o=d.lumberOrder();assert.equal(d.firstTimberOrder(),null);assert.equal(o.locked,false);
 const t=engine(d);t.skipChapter(5);t.update(x.w);assert.equal(t.id,'C06-01');assert.equal(by('C06-06').applies(x.w),false);
 for(let g=0;!d.lumberOrder().offer&&g<4000;g++)d.tick();
 if(d.lumberOrder().offer){x.v.screen='yard';t.update(x.w);assert.equal(t.id,'C06-02');assert.match(said(t.step,x.w),new RegExp('R\\$ '+d.lumberOrder().offer.reward));assert(d.acceptLumberOrder(d.lumberOrder().offer.serial).ok??true);t.update(x.w);assert.notEqual(t.step.id,'C06-02');}
});

test('pular não dá nada e os textos cabem nos três dispositivos',()=>{
 const s=factory(),t=start(s),before=[s.c.getCash(),copy(s.c.inv),copy(s.c.kit)];assert(t.skipChapter(6));assert.deepEqual([s.c.getCash(),copy(s.c.inv),copy(s.c.kit)],before);
 for(const accepted of [false,true]){if(accepted)s.c.acceptFirstTimberOrder();checkTexts(s,chapter(6),['yard','contractHistory','market'],['storage'],[null,s.D().store]);}
 const e=world();checkTexts(e,chapter(6),['yard'],['storage']);
});
