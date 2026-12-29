// Capítulo C08: montadora, receitas, posição na linha e venda de engrenagens (Fase 06, C08).
import test from 'node:test';
import assert from 'node:assert/strict';
import {make,factory,engine,playChapter,player,reload,chapter,by,said,copy,ticks,checkTexts,craft} from './apoio/treinamento.mjs';
import {positionRules} from '../guide-positions-001.js';

const start=s=>{const t=engine(s.c);for(const n of [5,6,7])t.skipChapter(n);assert.equal(t.id,'C08-01');return t;};
// O depósito de C05 já existe e está ligado à Expedição, como no fim de C06.
const ready=s=>{const p=player(s),{c}=s;if(s.L().timber.path&&!s.L().timber.linked){p.plates(2);p.need('wood',2);assert(c.buildBeltPath(s.L().timber.path,0).ok);}return s;};

test('C08 com linha: do preço da montadora à venda automática de engrenagens',()=>{
 let s;do s=ready(factory());while(!s.L().plant.gear.line);
 const t=start(s),seen=playChapter(s,t,8);assert.equal(seen.length,14);assert(seen.every(id=>t.status(id)==='done'),seen.map(id=>id+t.status(id)).join());
 assert(s.L().plant.gear.inLine&&s.L().sale.linked);assert.deepEqual(s.L().sale.via,[s.L().plant.gear.index]);assert(s.c.counters().sold.auto.gear>0);
});
test('sem trecho reto e no plano B a montadora fica solta e a venda sai pelo depósito',()=>{
 for(const planB of [true,false]){
  // Linha curta demais só existe em partidas anteriores à 0.3.142: a posição sugerida agora deixa espaço.
  const {saleCells}=positionRules;let s;if(!planB)positionRules.saleCells=0;
  try{do s=ready(factory({planB}));while(!planB&&s.L().plant.gear.line);}finally{positionRules.saleCells=saleCells;}
  const t=start(s),seen=playChapter(s,t,8);assert(!seen.includes('C08-12'));assert.equal(t.status('C08-12'),'off');assert.equal(seen.length,13);assert(s.c.counters().sold.auto.gear>0);
 }
});
test('save em cada etapa retoma na mesma',()=>{
 const s=ready(factory()),t=start(s);
 playChapter(s,t,8,(t,s)=>{const r=reload(s.c,t),c=make(r.core),u=engine(c,r.training,r.trainingStep);assert.equal(u.id,t.id);});
});
test('erros: sem ferro, sem carvão, receita errada, montadora removida e linha parada',()=>{
 let s;do s=ready(factory());while(!s.L().plant.gear.line);
 const {c,w,v}=s,p=player(s),t=start(s),at=id=>{while(t.id!==id)t.skip(t.id);t.update(w);assert.equal(t.id,id);};
 assert.match(said(t.step,w),/ferro/);v.tool='hand';assert.match(said(t.step,w),/segure/);v.tool='inspect';
 at('C08-03');assert.match(said(t.step,w),/Faltam R\$/);const q=c.coords(s.L().miner);c.grid[s.L().miner].buf={};c.grid[s.L().miner].heat=0;c.grid[s.L().miner].out={};assert.match(said(t.step,w),/Mineradora sem combustível/);p.refuel();void q;
 at('C08-04');assert.match(said(t.step,w),/Faltam R\$/);p.earn(c.companyPrice('vertice','assembler',1));assert.match(said(t.step,w),/VÉRTICE/);p.buy('vertice','assembler');s.back();t.update(w);
 assert.equal(t.id,'C08-05');const i=p.build('assembler',s.L().plant.gear.place);t.update(w);assert.equal(t.id,'C08-06');
 p.recipe(i,'crate');p.open(i);t.update(w);assert.equal(t.id,'C08-06');assert.match(said(t.step,w),/Receita, escolha Engrenagem/);p.recipe(i,'gear');t.update(w);assert.equal(t.id,'C08-07');
 s.back();assert.match(said(t.step,w),/ferro/);p.plates(12);c.inv.coal=0;c.grid[i].buf={};assert.match(said(t.step,w),/carvão/);
 // Menos ferro que o pedido não conclui; completar conclui.
 p.need('coal',3);p.load(i,{plate:4,coal:3});t.update(w);assert.equal(t.id,'C08-07');p.load(i,{plate:8});t.update(w);assert.equal(t.id,'C08-08');
 const a=c.coords(i);c.collect(a.x,a.z);assert(c.removeAt(a.x,a.z).ok);assert.match(said(t.step,w),/Construir → Produção → Montadora/);c.kit.assembler=0;assert.match(said(t.step,w),/compre outra na VÉRTICE/);
 // Na linha: carvão da montadora e receita errada têm aviso próprio.
 c.kit.assembler=1;const l=s.L().plant.gear.line;c.removeAt(l.x,l.z);const j=p.build('assembler',s.L().plant.gear.line);at('C08-14');assert(s.L().plant.gear.inLine);
 assert.match(said(t.step,w),/Montadora sem combustível/);p.need('coal',5);p.load(j,{coal:5});p.recipe(j,'crate');assert.match(said(t.step,w),/combustível|receita Engrenagem/);
});
test('montadora solta com a faixa do depósito incompleta: pede a esteira, não espera em vão',()=>{
 const s=factory({planB:true}),t=start(s),p=player(s);while(t.id!=='C08-14')t.skip(t.id);t.update(s.w);s.c.kit.assembler=1;p.build('assembler',s.L().plant.gear.place);
 p.plates(2);craft(s.c,'gear');s.back();t.update(s.w);assert.match(said(t.step,s.w),/complete as esteiras/);assert.equal(t.step.build(s.w),'belt');
});
test('pular não dá nada e os textos cabem em qualquer situação',()=>{
 const s=ready(factory()),t=start(s),before=[s.c.getCash(),copy(s.c.inv),copy(s.c.kit)];assert(t.skipChapter(8));assert.deepEqual([s.c.getCash(),copy(s.c.inv),copy(s.c.kit)],before);
 checkTexts(s,chapter(8),['market','vertice'],['assembler'],[null,s.L().furnace]);
 s.c.kit.assembler=1;const i=player(s).build('assembler',s.L().plant.gear.place);checkTexts(s,chapter(8),['market','vertice'],['assembler'],[null,i,s.L().furnace]);
 s.c.inv.plate=30;s.c.inv.coal=30;s.c.inv.gear=3;checkTexts(s,chapter(8),['market'],['assembler'],[null,i,s.D().store]);
 checkTexts(factory({planB:true}),chapter(8),['ferrum'],['assembler']);assert(by('C08-12').move);
});
