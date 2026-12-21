import test from 'node:test';
import assert from 'node:assert/strict';
import {coopHarness as harness} from '../tools/coop-harness.mjs';
test('coop exige conta autenticada, convite privado, restringe a dupla, isola e expira salas',async()=>{
 const {invoke,advance,sqlite}=harness();
 try{
  assert.equal((await invoke(null,'create')).status,401);
  assert.equal((await invoke('a','create',{}, {origin:'https://other.example'})).status,403);
  const {code}=await invoke('a','create');
  assert.match(code,/^[a-f0-9]{32}$/);
  assert.equal((await invoke('b','sync',{code})).status,403);
  assert.equal((await invoke('a','join',{code})).slot,1);
  assert.equal((await invoke('b','join',{code})).slot,2);
  assert.equal((await invoke('b','join',{code})).slot,2);
  assert.equal((await invoke('c','join',{code})).status,409);
  const {code:other}=await invoke('c','create');assert.notEqual(other,code);
  assert.equal((await invoke('b','sync',{code:other})).status,403);
  advance(86400001);
  assert.equal((await invoke('b','join',{code})).status,404);
 }finally{sqlite.close();}
});

test('coop: dois jogadores trabalham no mesmo campo, sem duplicar grão e com retomada da sala',async()=>{
 const {invoke,advance,sqlite}=harness();
 try{
  const {code}=await invoke('host','create');
  await invoke('host','join',{code,pose:{x:99,z:95,yaw:0}});
  const joined=await invoke('guest','join',{code,pose:{x:100,z:95,yaw:0}});
  assert.equal(joined.peer.x,99);
  const command=(who,x,z)=>invoke(who,'work',{code,pose:{x,z,yaw:0},x,z});
  const blocked=await invoke('host','work',{code,pose:{x:120,z:130,yaw:0},x:99,z:95});
  assert.match(blocked.note,/Aproxime/);
  const cells=Array.from({length:24},(_,i)=>[99+i%4,95+Math.floor(i/4)]);
  // Parallel calls on different cells update against a serial revision, never replace the other's work.
  for(let i=0;i<cells.length;i+=2)await Promise.all([command('host',...cells[i]),command('guest',...cells[i+1])]);
  let s=await invoke('host','sync',{code});assert.equal(s.farm.plots[0].cover,'1'.repeat(24));assert.equal(s.revision,24);
  for(const [i,c] of cells.entries())await command(i%2?'host':'guest',...c);
  assert.match((await command('guest',99,95)).note,/crescendo/);
  advance(60000);
  await Promise.all([command('host',99,95),command('guest',99,95)]);
  s=await invoke('host','sync',{code});assert.equal(s.farm.bagged,1);
  for(const [i,c] of cells.slice(1).entries())await command(i%2?'host':'guest',...c);
  s=await invoke('guest','join',{code});assert.equal(s.farm.bagged,24);assert.equal(s.revision,72);
  assert.equal(s.farm.plots[0].cover,'0'.repeat(24));assert.equal(s.farm.plots[0].plantedAt,null);
  assert(s.peer);
  advance(6001);assert.equal((await invoke('guest','sync',{code})).peer,null);
 }finally{sqlite.close();}
});
