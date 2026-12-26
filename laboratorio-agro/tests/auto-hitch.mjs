import test from 'node:test';import assert from 'node:assert/strict';
import {createAutoHitch,hitchMatch} from '../auto-hitch-001.js';
const q={x:4,z:4,yaw:0},c=(pin,opts={})=>({id:'arado',pin,socket:q,ready:true,attach:()=>true,...opts});
test('engate automático exige pinos próximos, alinhados e trator quase parado',()=>{
 const a=createAutoHitch();
 assert.equal(a.update([c({x:4,z:6,yaw:0})],0),null);
 assert.equal(a.update([c({x:4,z:4.01,yaw:.4})],0),null);
 assert.equal(a.update([c({x:4,z:4.01,yaw:0})],.5),null);
 assert.equal(a.update([c({x:4,z:4.2,yaw:0})],0),null);
 assert.equal(a.update([c({x:4,z:4.01,yaw:0},{ready:false})],0),null);
 assert.equal(a.update([c({x:4,z:4.01,yaw:0})],0),'arado');
});
test('desengate e reabertura do jogo não reengatam sem afastar e aproximar novamente',()=>{
 const a=createAutoHitch();
 assert.equal(a.update([c(q)],0),null); // parked next to released implement at session start
 a.update([c({x:4,z:5,yaw:0})],0);assert.equal(a.update([c(q)],0),'arado');
 a.hold('arado');assert.equal(a.update([c(q)],0),null);
 a.update([c({x:4,z:4.25,yaw:0})],0);assert.equal(a.update([c(q)],0),null);
 a.update([c({x:4,z:4.8,yaw:0})],0);assert.equal(a.update([c(q)],0),'arado');
 assert.equal(hitchMatch(q,{...q,yaw:Math.PI*2}).angle<1e-8,true);
});
