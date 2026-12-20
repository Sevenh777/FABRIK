import test from 'node:test';
import assert from 'node:assert/strict';
import {bindVehicleTouch,makeWheelCursor,pedalAt,WHEEL_TRAVEL} from '../wheel-input-001.js';
import {vehicleAxes} from '../vehicle-controls-001.js';
import {createTractorDrive} from '../tractor-drive-001.js';
import {createCombineDrive} from '../combine-drive-001.js';

function fake(rect={left:0,top:0,width:100,height:100,bottom:100}){
 const callbacks={},properties={},captures=new Set();
 return {style:{setProperty:(k,v)=>properties[k]=v},classList:{toggle(){}},setAttribute(){},
  addEventListener:(k,f)=>{(callbacks[k]??=[]).push(f);},getBoundingClientRect:()=>rect,
  setPointerCapture:id=>captures.add(id),releasePointerCapture:id=>captures.delete(id),
  hasPointerCapture:id=>captures.has(id),emit:(kind,o={})=>{for(const f of callbacks[kind]??[])f({button:0,preventDefault(){},...o});}};
}
test('pedal tem neutro, força progressiva, limites e ré espelhada',()=>{
 assert.equal(pedalAt(50,0,100),0);assert.equal(pedalAt(52,0,100),0);assert.equal(pedalAt(-4,0,100),1);assert.equal(pedalAt(117,0,100),-1);
 assert(pedalAt(40,0,100)>0&&pedalAt(30,0,100)>pedalAt(40,0,100));assert.equal(pedalAt(70,0,100),-pedalAt(30,0,100));assert.equal(pedalAt(0,1,1),0);
});
test('volante gira no sentido do dedo, não pula ao cruzar o semieixo e pode deslizar no miolo',()=>{
 const box={left:0,top:0,width:100,height:100};
 const w=makeWheelCursor(50,12,box);assert(w.move(87,50)>0);assert(w.move(50,93)<=1);assert.equal(w.angle,WHEEL_TRAVEL);
 const center=makeWheelCursor(50,50,box);assert(center.move(26,52)<0);
 const cross=makeWheelCursor(9,47,box);assert(Math.abs(cross.move(9,54))<.15);
});
test('dois ponteiros mantêm comandos independentes e nada fica preso',()=>{
 const wheel=fake(),pedal=fake(),track=fake(),win=fake(),doc=fake(),readout={textContent:''};
 const input=bindVehicleTouch({wheel,pedal,track,readout,win,doc});
 wheel.emit('pointerdown',{pointerId:1,clientX:50,clientY:12});
 pedal.emit('pointerdown',{pointerId:2,clientX:50,clientY:28});
 wheel.emit('pointermove',{pointerId:1,clientX:86,clientY:49});
 const both=vehicleAxes(new Set(),input.state);assert(both.turn<-.6&&both.throttle>0&&both.throttle<.6);
 win.emit('pointerup',{pointerId:2});
 assert.equal(input.state.throttle,0);assert(input.state.steering>0);
 wheel.emit('lostpointercapture',{pointerId:1});assert.equal(input.state.steering,0);assert.equal(readout.textContent,'Neutro');
 pedal.emit('pointerdown',{pointerId:5,clientX:50,clientY:80});
 doc.hidden=true;doc.emit('visibilitychange');assert.equal(input.state.throttle,0);assert(!input.state.throttleHeld);
});
test('soltar a barra freia em menos de 0,35 s, mantendo direção do motorista',()=>{
 for(const v of [createTractorDrive({x:0,z:0,yaw:0},()=>true),createCombineDrive({x:0,z:0,yaw:0},()=>true,()=>({}),null)]){
  const pose=()=>v.pose??v;
  for(let i=0;i<60;i++)v.update(.05,1,0);
  const speed=pose().speed;assert(speed>2.8);
  for(let i=0;i<7;i++)v.update(.05,0,0);
  assert.equal(pose().speed,0);
  const x=pose().x;
  const a=vehicleAxes(new Set(),{steeringHeld:true,steering:1,throttleHeld:true,throttle:.5});
  for(let i=0;i<24;i++)v.update(.04,a.throttle,a.turn);
  assert(pose().x<x);
 }
});
