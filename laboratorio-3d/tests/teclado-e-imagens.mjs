// Teclado numérico do jogo; miniaturas e placas que se recuperam da perda do contexto gráfico.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {pressKey,finalValue,createNumberPad} from '../number-pad-001.js';

const html=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');

test('digitação: primeiro algarismo substitui, respeita o máximo e apaga',()=>{
 assert.equal(pressKey('10','2',{fresh:true}),'2');assert.equal(pressKey('2','5'),'25');
 assert.equal(pressKey('25','9',{max:40}),'40');assert.equal(pressKey('0','7'),'7');
 assert.equal(pressKey('25','back'),'2');assert.equal(pressKey('2','back'),'');
 assert.equal(pressKey('3','max',{max:40}),'40');assert.equal(pressKey('123456789','1').length,9);
 assert.equal(finalValue('',{min:1}),'1');assert.equal(finalValue('0',{min:0}),'0');
 assert.equal(finalValue('500',{min:1,max:40}),'40');assert.equal(finalValue('12'),'12');
});

function setup(markup){
 const {window}=new JSDOM('<body>'+markup+'</body>');
 Object.assign(globalThis,{window,document:window.document,HTMLInputElement:window.HTMLInputElement,Event:window.Event,innerWidth:900,innerHeight:400});
 window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 window.Element.prototype.scrollIntoView=()=>{};
 const pad=createNumberPad(),input=document.querySelector('input'),changes=[];
 input.addEventListener('change',()=>changes.push(input.value));
 const fire=(el,type,o={})=>{const e=new window.MouseEvent(type,{bubbles:true,cancelable:true,detail:1,...o});if(o.pointerType)Object.defineProperty(e,'pointerType',{value:o.pointerType});el.dispatchEvent(e);return e;};
 const tap=(pointerType='touch')=>{fire(input,'pointerdown',{pointerType});const down=fire(input,'mousedown');fire(input,'click');return down.defaultPrevented;};
 const key=k=>fire(pad.element.querySelector('[data-key="'+k+'"]'),'click');
 return {pad,input,changes,tap,key};
}

test('toque abre o teclado do jogo sem focar o campo; mouse digita normalmente',()=>{
 const s=setup('<div class="qtyRow"><input type="number" min="1" max="40" value="1" data-max=""></div>');
 assert.equal(s.tap('mouse'),false);assert.equal(s.pad.element.open,false);
 assert.equal(s.tap(),true);assert.equal(s.pad.element.open,true);assert.equal(s.input.inputMode,'none');
});

test('compra e venda: total acompanha, Cancelar devolve o valor anterior',()=>{
 const s=setup('<div class="qtyRow"><input type="number" min="1" max="40" value="3" data-max=""></div>');
 s.tap();s.key('2');s.key('5');assert.deepEqual(s.changes,['2','25']);
 s.key('cancel');assert.equal(s.input.value,'3');assert.equal(s.changes.at(-1),'3');assert.equal(s.pad.element.open,false);
 s.tap();s.key('back');s.key('ok');assert.equal(s.input.value,'1');
});

test('ajustes de máquina: só o OK altera, uma única vez',()=>{
 const s=setup('<input type="number" min="0" max="100" value="10">');
 s.tap();s.key('5');s.key('0');assert.equal(s.input.value,'10');assert.deepEqual(s.changes,[]);
 s.key('ok');assert.deepEqual(s.changes,['50']);
 s.tap();s.key('7');s.key('cancel');assert.deepEqual(s.changes,['50']);
});

test('página: miniatura vazia nunca é guardada',()=>{
 const snap=html.slice(html.indexOf('function snapThumb('),html.indexOf('function lateThumb('));
 assert(snap.includes('isContextLost()')&&snap.includes('readPixels'));
 assert(html.includes('if(!url)return lateThumb(k);\n  buildThumbCache.set(k,url);'));
 assert.equal(html.split('buildThumbCache.set(').length,2);
});

test('placas: a pintura volta ao canvas depois da perda e nunca é trocada pela versão vazia',async()=>{
 const T=await import('three');await import('../kept-canvas-001.js');
 const at=html.indexOf("import './kept-canvas-001.js");
 assert(at>0&&at<html.indexOf("import {bindHudVisibility}"),'antes dos demais módulos');
 let pixels='pintura',lost=false;const heard={};
 const ctx={isContextLost:()=>lost,getImageData:()=>pixels,putImageData:d=>{pixels=d;}};
 const map=new T.CanvasTexture({width:4,height:4,getContext:()=>ctx,addEventListener:(n,f)=>{(heard[n]??=[]).push(f);}});
 map.onUpdate(map);
 lost=true;pixels='vazio';map.onUpdate(map);lost=false;map.onUpdate(map); // reenvio antes de o canvas voltar
 const version=map.version;heard.contextrestored[0]();
 assert.equal(pixels,'pintura');assert.equal(map.version,version+1);map.onUpdate(map);
 // Letreiro redesenhado, como a cotação da Expedição: vale a pintura mais nova.
 pixels='nova';map.needsUpdate=true;map.onUpdate(map);pixels='vazio';heard.contextrestored[0]();
 assert.equal(pixels,'nova');assert.equal(heard.contextrestored.length,1);
 assert.equal(new T.Texture().onUpdate,null,'outras texturas não mudam');
});
