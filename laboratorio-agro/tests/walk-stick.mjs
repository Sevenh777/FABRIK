import test from 'node:test';
import assert from 'node:assert/strict';
import {walkStickAxes,walkKeyAxes,bindWalkStick} from '../walk-stick-001.js';

test('analógico circular é progressivo, dá movimento diagonal e preserva direita de quem caminha',()=>{
 const front=walkStickAxes(0,-100,40),side=walkStickAxes(100,0,40),diag=walkStickAxes(100,-100,40);
 assert.equal(front.forward,1);assert.equal(side.x,1);
 assert(Math.abs(Math.hypot(diag.x,diag.forward)-1)<1e-8&&diag.x>0&&diag.forward>0);
 assert.equal(walkStickAxes(2,-2,40).forward,0);
 assert(walkStickAxes(0,-18,40).forward<walkStickAxes(0,-29,40).forward);
 assert(walkStickAxes(0,32,40).forward<0);
 assert.deepEqual(walkStickAxes(0,0,0),{x:0,forward:0,sx:0,sy:0});
 assert(Math.abs(Math.hypot(...Object.values(walkKeyAxes(new Set(['up','left']))))-1)<1e-9);
 assert.deepEqual(walkKeyAxes(new Set(['left','right'])),{x:0,forward:0});
});
function fake(){
 const events={},captures=new Set();
 return {style:{setProperty(){}},classList:{toggle(){}},getBoundingClientRect(){return {left:0,top:0,width:120,height:120};},
  setPointerCapture:i=>captures.add(i),releasePointerCapture:i=>captures.delete(i),hasPointerCapture:i=>captures.has(i),
  addEventListener:(k,f)=>{(events[k]??=[]).push(f);},emit:(k,o={})=>{for(const f of events[k]??[])f({button:0,preventDefault(){},...o});}};
}
test('segundo dedo não muda nem solta o analógico; cancelar, perder foco e soltar zeram a entrada',()=>{
 const base=fake(),knob=fake(),win=fake(),doc=fake();
 const a=bindWalkStick(base,knob,{win,doc});
 base.emit('pointerdown',{pointerId:1,clientX:60,clientY:60});
 base.emit('pointermove',{pointerId:1,clientX:96,clientY:28});
 assert(a.state.held&&a.state.x>.6&&a.state.forward>.6);
 base.emit('pointerdown',{pointerId:2,clientX:60,clientY:60});
 win.emit('pointerup',{pointerId:2});assert(a.state.held);
 base.emit('lostpointercapture',{pointerId:1});assert.deepEqual(a.state,{x:0,forward:0,held:false});
 base.emit('pointerdown',{pointerId:3,clientX:10,clientY:80});assert(a.state.x<0);
 win.emit('blur');assert.equal(a.state.x,0);assert(!a.state.held);
 base.emit('pointerdown',{pointerId:4,clientX:60,clientY:16});assert.equal(a.state.forward,1);
 doc.hidden=true;doc.emit('visibilitychange');assert(!a.state.held);
});
