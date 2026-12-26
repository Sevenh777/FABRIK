// Abertura: duração, planos, mapa real, texto sem mistério e nenhum efeito na partida.
import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {introShots,introAt,introLength,introTexts,introPlaces,createIntro,FADE} from '../intro-cutscene-001.js';
import {make} from './apoio/treinamento.mjs';
const end={p:[105,17,107],t:[96,.4,96]};
test('dura de 25 a 35 s, em quatro planos, com texto curto e sem mistério',()=>{
 assert(introLength>=25&&introLength<=35);assert.equal(introTexts.length,4);
 for(const t of introTexts){assert(t.length<=60);assert(!/éter|catástrofe|senha|pista|diário|programador|laboratório/i.test(t));}
});
test('usa lugares reais, amanhece, desce até o começo de C01 e não muda a partida',()=>{
 for(let n=0;n<6;n++){
  const c=make(),before=JSON.stringify(c.exportState()),p=introPlaces(c),shots=introShots(c,end);
  assert.equal(shots.length,4);assert.equal(c.grid[c.idx(p.ship.x,p.ship.z)].type,'shiplarge');assert(c.deposits.some(d=>d.cells.includes(c.idx(p.ore.x,p.ore.z))));
  for(let t=0;t<introLength;t+=.25){const s=introAt(shots,t);assert([...s.p,...s.t].every(Number.isFinite));assert(s.p[1]>4);assert(s.hour>=5.5&&s.hour<=9);assert(s.dark>=0&&s.dark<=1);for(const i of [0,2])assert(s.p[i]>-30&&s.p[i]<222);}
  const last=introAt(shots,introLength-.001);last.p.forEach((v,i)=>assert(Math.abs(v-end.p[i])<.05));assert.equal(introAt(shots,introLength),null);
  assert.equal(JSON.stringify(c.exportState()),before);
 }
});
test('Ignorar aparece desde o começo e termina uma única vez; teclado também; movimento reduzido fica parado',()=>{
 const {window}=new JSDOM('<body></body>'),{document}=window,shots=introShots(make(),end),i=createIntro({document,window});let ends=0;
 i.start({shots,onEnd:()=>ends++});const skip=document.querySelector('#introSkip');assert(!document.querySelector('#intro').hidden);assert.equal(document.activeElement,skip);
 assert(i.frame(.1));skip.click();assert.equal(ends,1);assert(!i.active);assert(document.querySelector('#intro').hidden);assert.equal(i.frame(.1),null);skip.click();assert.equal(ends,1);
 i.start({shots,onEnd:()=>ends++});window.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(ends,2);
 i.start({shots,onEnd:()=>ends++});let frames=0;while(i.frame(.1))frames++;assert.equal(ends,3);assert(Math.abs(frames/10-introLength)<.3);
 assert.deepEqual(introAt(shots,1,true).p,introAt(shots,5,true).p);assert(FADE<1);
});
