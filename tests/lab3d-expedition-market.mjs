import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../laboratorio-3d/fabrik-regiao-043.js';
import {marketRows,createQuoteBoard} from '../laboratorio-3d/expedition-market-001.js';

function market(multipliers={}){
 const state=createFabrik3DCore({empty:true}).exportState();
 state.market.multipliers=multipliers;
 return createFabrik3DCore({empty:true,state});
}
function checkQuotes(core){
 const rows=marketRows(core);
 assert.equal(new Set(rows.map(r=>r.id)).size,3);
 for(const r of rows){
  const info=core.marketInfo(r.id);
  assert.equal(r.sell,info.sell);
  assert.equal(r.delta,info.sellDelta);
  assert.equal(r.name,core.I[r.id][0]);
 }
 return rows;
}

test('alta, preço-base e baixa no mesmo painel, sem alterar a partida',()=>{
 const c=market({compactEngine:1.4,plate:.5});
 const before=c.exportState(),rows=checkQuotes(c);
 assert.deepEqual(rows.map(r=>Math.sign(r.delta)),[1,0,-1]);
 assert.equal(rows[0].id,'compactEngine');assert.equal(rows[2].id,'plate');
 assert.deepEqual(c.exportState(),before);
});

test('mercado sem oscilação não inventa tendências e percorre o catálogo',()=>{
 const c=market(),shown=new Set();
 let tick=0;
 const stable={I:c.I,getClock:()=>tick,sellPrice:k=>c.I[k][2]};
 for(;tick<20*Math.ceil(Object.keys(c.I).length/3);tick+=20){
  const rows=marketRows(stable);
  assert.equal(new Set(rows.map(r=>r.id)).size,3);
  for(const r of rows){shown.add(r.id);assert.equal(r.delta,0);}
 }
 assert.deepEqual(shown,new Set(Object.keys(c.I)));
});

test('uma venda muda a cotação visível assim que o mercado liquida o pedido',()=>{
 const c=market();
 c.inv.motor=50;
 assert.ok(c.sell('motor',50));assert.ok(checkQuotes(c).every(r=>!r.delta));
 c.tick();
 const item=checkQuotes(c).find(r=>r.id==='motor');
 assert.ok(item.delta<0);
 for(let i=0;i<200;i++)c.tick();
 checkQuotes(c);
});

test('rotação em 20 ticks, inclusive quando os preços coincidem',()=>{
 const c=market({stone:1.6,wood:1.6,gear:.5,crate:.5});
 const first=checkQuotes(c);
 for(let j=0;j<20;j++)c.tick();
 const next=checkQuotes(c);
 assert.notEqual(first[0].id,next[0].id);
 assert.notEqual(first[2].id,next[2].id);
 assert.equal(first[0].sell,next[0].sell);
});

test('compartilha a textura e carrega os ícones uma vez, inclusive com o jogo pausado',()=>{
 const c=market({wire:1.2,gear:.8});
 const icons=new Map(),drawn=[],labels=[];
 const img=k=>{assert.ok(!icons.has(k));const v={tagName:'IMG',complete:false,naturalWidth:0};icons.set(k,v);return v;};
 let uploads=0;
 const map={set needsUpdate(v){if(v)uploads++;}};
 const ctx={fillRect(){},beginPath(){},moveTo(){},lineTo(){},fill(){},drawImage(v){drawn.push(v);},fillText(s){labels.push(s);}};
 const update=createQuoteBoard({ctx,mat:{map}});
 update(c);update(c,img);assert.equal(uploads,1);
 assert.equal(icons.size,3);
 for(const v of icons.values()){v.naturalWidth=128;v.onload();}
 for(let j=0;j<100;j++)update(c,img);
 assert.equal(uploads,2);assert.deepEqual(drawn,[...icons.values()]);
 assert.ok(labels.includes('Fio de cobre')&&labels.includes('R$ 8')&&labels.includes('+14,3%'));
 const other=market({plate:1.2,gear:.8});
 update(other,img);
 assert.ok(labels.includes('Ferro'));assert.equal(uploads,3);
});
