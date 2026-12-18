import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeLocalState,decodeLocalState,encodeLocalBackup,decodeLocalBackup,writeExperimentalBackup} from '../experimental-save-storage-001.js';

const n=384**2;
const state=(cash,beltCount=0)=>{
 const grid=Array(n).fill(null),water=Array(n).fill(0);
 for(let i=0;i<beltCount;i++)grid[130+i]={type:'belt',dir:i%4,item:'plank'};
 for(let i=35;i<1000;i+=11)water[i]=i%2?1:2;
 grid[n-1]={type:'part',owner:n-2};
 return {schema:1,trainingStep:5,core:{W:384,H:384,grid,water,cash}};
};
test('codec preserva cada célula e lê autosaves antigos sem regravá-los',()=>{
 const s=state(4321,1000),raw=JSON.stringify(s),packed=encodeLocalState(s);
 assert.deepEqual(decodeLocalState(raw),s);
 assert.deepEqual(decodeLocalState(packed),s);
 assert(packed.length<raw.length/10);
 const envelope={format:'fabrik-lab3d-save',formatVersion:1,state:s};
 assert.deepEqual(decodeLocalBackup(encodeLocalBackup(envelope)),envelope);
 const corrupted=JSON.parse(packed);corrupted.core.grid[0]=n+1;
 assert.throws(()=>decodeLocalState(JSON.stringify(corrupted)),/compactados inválidos/);
});
function quotaStorage(quota,initial){
 const data=new Map(initial);
 return {data,getItem:k=>data.get(k)??null,setItem(k,v){
  const copy=new Map(data);copy.set(k,v);
  if([...copy].reduce((n,[a,b])=>n+2*(a.length+b.length),0)>quota)throw new DOMException('storage quota','QuotaExceededError');
  data.set(k,v);
 }};
}
test('reproduz a quota de 5 MiB com dados antigos e importa sem apagar nenhuma etapa',async()=>{
 const a=state(123),b=state(4321,2000),old=JSON.stringify(a),held='a'.repeat(1450000);
 const storage=quotaStorage(5*1024*1024,[['etapas anteriores',held],['save',old]]);
 assert.throws(()=>storage.setItem('backup',old),{name:'QuotaExceededError'});
 const backup={format:'fabrik-lab3d-save',formatVersion:1,state:a};
 await writeExperimentalBackup(storage,'backup',encodeLocalBackup(backup));
 storage.setItem('save',encodeLocalState(b));
 assert.equal(storage.getItem('etapas anteriores'),held);
 assert.deepEqual(decodeLocalState(storage.getItem('save')),b);
 assert.deepEqual(decodeLocalBackup(storage.getItem('backup')),backup);
});
test('quota do backup usa outro armazenamento; falha sem backup não substitui a partida',async()=>{
 const a=state(123),packed=encodeLocalState(a);
 const storage=quotaStorage(2*(packed.length+20),[['save',packed]]),other=new Map();
 await assert.rejects(writeExperimentalBackup(storage,'backup',packed,async()=>{throw Error('sem backup');}),/sem backup/);
 assert.equal(storage.getItem('save'),packed);
 await writeExperimentalBackup(storage,'backup',packed,async(k,v)=>other.set(k,v));
 assert.deepEqual(decodeLocalState(other.get('backup')),a);
 assert.equal(storage.getItem('save'),packed);
});
