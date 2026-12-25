// Ajuda por inatividade em 8, 20 e 45 s, e registro local de dúvidas (P8, N12, N18).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHelp,createDoubtLog,isWaiting,helpTimes,LOG_LIMIT} from '../training-help-001.js';

const run=(h,s,key='a',paused=false)=>{const out=[];for(let i=0;i<s*2;i++){const e=h.tick(.5,key,paused);if(e)out.push([e,(i+1)/2]);}return out;};
test('8 s repete a indicação, 20 s mostra a ajuda, 45 s oferece ajuda extra',()=>{
 assert.deepEqual(helpTimes,{cue:8,text:20,offer:45});
 const h=createHelp();h.tick(0,'a');const e=run(h,50);
 assert.deepEqual(e[0],['cue',8]);assert.deepEqual(e.find(x=>x[0]==='text'),['text',20]);assert.deepEqual(e.find(x=>x[0]==='offer'),['offer',45]);assert.equal(h.level,3);
});
test('agir zera o tempo, mas a ajuda já mostrada fica até a etapa andar',()=>{
 const h=createHelp();h.tick(0,'a');run(h,7);h.act();assert.deepEqual(run(h,7),[]);run(h,14);assert.equal(h.level,2);h.act();run(h,3);assert.equal(h.level,2);h.tick(.5,'b');assert.equal(h.level,0);
});
test('painel de leitura, espera e aba parada não contam',()=>{
 const h=createHelp();h.tick(0,'a');assert.deepEqual(run(h,100,'a',true),[]);assert.equal(h.tick(3600,'a'),null);assert.equal(h.level,0);
 for(const x of ['Carvão a caminho · aguarde alguns segundos','Fundindo o cobre · aguarde','Faltam R$ 90 · a linha rende sozinha enquanto houver carvão','Tábuas a caminho da Expedição','Cobre refinado · 12/180 s sem parar'])assert(isWaiting(x),x);
 for(const x of ['Toque em Construir','Abra o depósito','Colete madeira'])assert(!isWaiting(x),x);
});
test('o registro fica no aparelho, tem limite e resume por etapa',()=>{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},a=createDoubtLog(store);
 a.add('C04-08','offer',12.34,'touch');a.add('C04-08','where',12.4,'touch');a.add('C02-01','skip',1,'touch');a.add('C02-01','xx',1,'touch');
 const b=createDoubtLog(store);assert.equal(b.size,3);assert.deepEqual(b.summary()[0],{step:'C04-08',total:2,offer:1,where:1});assert.equal(JSON.parse(b.export('x')).events.length,3);
 for(let i=0;i<LOG_LIMIT+50;i++)b.add('C01-01','text',1,'pad');assert.equal(b.size,LOG_LIMIT);b.clear();assert.equal(createDoubtLog(store).size,0);
 assert.equal(createDoubtLog({getItem:()=>'{'}).size,0);assert.equal(createDoubtLog({getItem(){throw 1;}}).size,0);
});
