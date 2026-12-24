import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindTrackSlider,trackSliderValue} from '../excavator-slider-001.js';
import {excavatorControlPrefs,excavatorLevers} from '../excavator-001.js';
function fake(){const events={},captures=new Set();return {style:{setProperty(){}},classList:{toggle(){}},setAttribute(){},getBoundingClientRect:()=>({top:100,height:150}),setPointerCapture:i=>captures.add(i),hasPointerCapture:i=>captures.has(i),releasePointerCapture:i=>captures.delete(i),addEventListener:(k,f)=>{(events[k]??=[]).push(f);},emit:(k,e={})=>{for(const f of events[k]??[])f({button:0,preventDefault(){},...e});}}}
test('alavancas graduais e independentes não roubam os ponteiros dos analógicos',()=>{
 const win=fake(),doc=fake(),left=fake(),right=fake(),l=bindTrackSlider(left,{win,doc}),r=bindTrackSlider(right,{win,doc});
 assert.equal(trackSliderValue(175,100,150),0);assert.equal(trackSliderValue(100,100,150),1);assert.equal(trackSliderValue(250,100,150),-1);
 left.emit('pointerdown',{pointerId:1,clientY:130});right.emit('pointerdown',{pointerId:2,clientY:250});
 assert(l.state.value>.6&&l.state.value<1);assert.equal(r.state.value,-1);
 right.emit('pointermove',{pointerId:1,clientY:100});assert.equal(r.state.value,-1);
 win.emit('pointerup',{pointerId:1});assert.equal(l.state.value,0);assert.equal(r.state.value,-1);
 right.emit('pointercancel',{pointerId:2});assert.equal(r.state.value,0);
 left.emit('pointerdown',{pointerId:3,clientY:100});win.emit('blur');assert(!l.state.held&&l.state.value===0);
 right.emit('pointerdown',{pointerId:4,clientY:250});doc.hidden=true;doc.emit('visibilitychange');assert(!r.state.held&&r.state.value===0);
});
test('inversão individual preserva ajustes antigos dos quatro eixos do braço',()=>{
 const raw=excavatorControlPrefs({swing:true,boom:true,travel:true});
 assert(raw.swing&&raw.boom&&raw.trackLeft&&raw.trackRight);
 const p=excavatorControlPrefs({...raw,trackLeft:false});
 assert.deepEqual(excavatorLevers({held:true,value:.5},{held:true,value:-.75},new Set(),p),{left:.5,right:.75});
 assert.deepEqual(excavatorLevers({}, {},new Set(['KeyT','KeyH']),excavatorControlPrefs(null)),{left:1,right:-1});
});
