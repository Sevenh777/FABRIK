import test from 'node:test';
import assert from 'node:assert/strict';
import {touchPair,gestureKind,gestureDelta,bindMapTouch} from '../map-touch-001.js';
const pair=(ax,ay,bx,by)=>touchPair({x:ax,y:ay},{x:bx,y:by});
test('gesto vertical de dois dedos inclina sem girar, zoom ou pan',()=>{
 const a=pair(90,300,290,300),b=pair(90,340,290,340);
 assert.equal(gestureKind(a,b),'tilt');
 assert.deepEqual(gestureDelta(a,b,'tilt'),{phi:.2,theta:0,zoom:1});
 assert.equal(gestureDelta(b,a,'tilt').phi,-.2);
 assert.equal(gestureKind(a,pair(90,320,290,300)),null,'aguarda o segundo dedo');
});
test('pinça e torção simultânea são navegação, não inclinação',()=>{
 const a=pair(100,300,260,300),b=pair(80,280,285,320);
 assert.equal(gestureKind(a,b),'navigate');
 const d=gestureDelta(a,b,'navigate');
 assert(d.zoom<.8&&d.theta>.15);assert.equal(d.phi,0);
});
function fixture(){
 const listeners={},captured=new Set(),calls=[];let enabled=true,pending=null;
 const canvas={addEventListener(n,fn,opt){assert(opt.capture);listeners[n]=fn;},setPointerCapture:id=>captured.add(id),hasPointerCapture:id=>captured.has(id),releasePointerCapture:id=>captured.delete(id)};
 const api=bindMapTouch(canvas,{active:()=>enabled,pan:(a,b)=>calls.push(['pan',b.x-a.x,b.y-a.y]),transform:(a,b,k)=>calls.push([k,gestureDelta(a,b,k)]),tap:e=>calls.push(['tap',e.clientX,e.clientY]),schedule:fn=>{pending=fn;return 1;},cancel:()=>pending=null});
 function fire(n,id,x,y,type='touch'){
  let stopped=false;listeners[n]({pointerType:type,pointerId:id,clientX:x,clientY:y,preventDefault(){},stopImmediatePropagation(){stopped=true;}});
  return stopped;
 }
 return {calls,fire,frame(){const f=pending;pending=null;f?.();},off(){enabled=false;api.reset();},captured,api};
}
test('toque curto seleciona, arraste de um dedo move sem seleção',()=>{
 const f=fixture();f.fire('pointerdown',1,100,100);f.fire('pointerup',1,102,102);
 assert.deepEqual(f.calls,[['tap',102,102]]);
 f.fire('pointerdown',2,100,100);f.fire('pointermove',2,103,103);f.fire('pointermove',2,140,130);f.fire('pointerup',2,140,130);
 assert.deepEqual(f.calls[1],['pan',40,30]);assert.equal(f.calls.length,2);
 assert.equal(f.captured.size,0);
});
test('eventos alternados dos dois dedos inclinam e não deixam seleção ao soltar',()=>{
 const f=fixture();f.fire('pointerdown',1,100,300);f.fire('pointerdown',2,270,300);
 f.fire('pointermove',1,100,319);f.frame();assert.equal(f.calls.length,0);
 f.fire('pointermove',2,270,319);f.frame();assert.equal(f.calls[0][0],'tilt');
 f.fire('pointermove',1,100,350);f.fire('pointermove',2,270,350);f.frame();
 f.fire('pointerup',1,100,350);f.fire('pointerup',2,270,350);
 assert(f.calls.every(x=>x[0]==='tilt'));assert.equal(f.captured.size,0);
});
test('pinça, rotação, cancelamento e troca de modo não interferem na direção dos veículos',()=>{
 const f=fixture();
 assert(!f.fire('pointerdown',7,100,100,'mouse'));
 f.fire('pointerdown',1,100,300);f.fire('pointerdown',2,270,300);
 f.fire('pointermove',1,80,280);f.fire('pointermove',2,290,320);f.frame();
 assert.equal(f.calls[0][0],'navigate');
 f.fire('pointercancel',1,80,280);f.fire('pointerup',2,290,320);
 assert(!f.calls.some(x=>x[0]==='tap'));assert.equal(f.captured.size,0);
 f.fire('pointerdown',3,100,100);f.off();assert.equal(f.captured.size,0);
 assert(!f.fire('pointerdown',4,100,100),'modo operacional não é interceptado');
});
