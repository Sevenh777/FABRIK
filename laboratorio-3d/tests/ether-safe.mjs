import test from 'node:test';
import assert from 'node:assert/strict';
import {createEtherSafe,dialNumber,DIAL_STEP,DIARY_PAGES,SAFE_CODE} from '../ether-safe-001.js';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';

test('cofre: só a senha 746 abre; diário só depois de aberto e uma única vez',()=>{
 const safe=createEtherSafe();
 assert.deepEqual([...SAFE_CODE],[7,4,6]);
 assert.equal(safe.collect(),false);
 for(const wrong of [[6,4,7],[7,4],[7,4,6,0],null,['7','4','6']])assert.equal(safe.open(wrong),false);
 assert.equal(safe.snapshot(),undefined);
 assert.equal(safe.open([7,4,6]),true);
 assert.equal(safe.open([7,4,6]),false);
 assert.equal(safe.collect(),true);
 assert.equal(safe.collect(),false);
 assert.deepEqual(safe.status(),{opened:true,diary:true});
});

test('disco: ângulo vira número de 0 a 9, inclusive com voltas negativas',()=>{
 assert.deepEqual([0,7,10,-3,-10,24].map(n=>dialNumber(n*DIAL_STEP)),[0,7,0,7,0,4]);
});

test('save: progresso persiste; saves antigos continuam iguais; estado inválido é recusado',()=>{
 const make=state=>createFabrik3DCore({empty:true,size:192,state});
 const fresh=make(),old=fresh.exportState();
 assert.equal('etherSafe' in old,false);
 assert.deepEqual(make(old).exportState(),old);
 fresh.openEtherSafe([7,4,6]);fresh.collectEtherDiary();
 const loaded=make(fresh.exportState());
 assert.deepEqual(loaded.etherSafeStatus(),{opened:true,diary:true});
 assert.throws(()=>make({...old,etherSafe:{version:1,opened:false,diary:true}}));
});

test('diário: as quatro anotações do roteiro',()=>{
 assert.deepEqual(DIARY_PAGES.map(p=>p.day),['Dia 12','Dia 140','Dia 203','Última página']);
});
