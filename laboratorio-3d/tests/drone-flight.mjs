import assert from 'node:assert/strict';
import test from 'node:test';
import {createDroneFlight,startDroneFlight,homeRange,requestDroneLanding,stepDroneFlight} from '../drone-flight-001.js';
const advance=(s,n,u)=>{for(let i=0;i<n;i++)stepDroneFlight(s,.05,u);};
test('decolagem vertical e movimento manual; pouso bloqueado longe da base',()=>{
 const s=startDroneFlight(82.5,84.5,0,192,192);
 assert(!requestDroneLanding(s));advance(s,20,{forward:1});
 assert.equal(s.x,82.5);assert.equal(s.z,84.5);
 advance(s,21);assert.equal(s.phase,'manual');assert.equal(s.y,12);
 advance(s,20,{forward:1,lift:1});assert(s.z<76&&s.y>17);assert(!requestDroneLanding(s));
 advance(s,20,{forward:-1});assert(homeRange(s)<1e-8);
 assert(requestDroneLanding(s));advance(s,100,{right:1,lift:1});
 assert.equal(s.phase,'parked');assert.equal(s.y,.18);assert.equal(s.x,82.5);assert.equal(s.z,84.5);
});
test('altitude e bordas do jogo; olhar muda a direção do movimento',()=>{
 const s=startDroneFlight(4,4,0,192,192);advance(s,50);
 advance(s,120,{forward:1,lift:-1});assert.equal(s.z,.5);assert.equal(s.y,.02);
 advance(s,120,{right:1,lift:1});assert(s.x>56);assert.equal(s.y,28);
 const last=s.x;s.yaw=Math.PI/2;advance(s,20,{forward:1});assert(s.x<last-8);
});

test('desce rente à superfície local e continua pousando na estação',()=>{
 const s=startDroneFlight(8,8,0,192,192,{surfaceY:(x,z)=>z<6?.45:0,berth:.18});
 advance(s,50);
 advance(s,100,{lift:-1});assert(Math.abs(s.y-.20)<1e-9);
 advance(s,3,{forward:1,lift:-1});assert.equal(s.y,.02);
 advance(s,2,{forward:1,lift:-1});assert(Math.abs(s.y-.47)<1e-9);
 advance(s,2,{forward:-1,lift:-1});assert.equal(s.y,.02);
 assert(requestDroneLanding(s));advance(s,80);
 assert.equal(s.phase,'parked');assert.equal(s.y,.18);
 assert.equal(homeRange(s),0);
});

test('dois analógicos por toque: altitude, movimento e giro independentes, sem entrada presa',t=>{
 const element=()=>{
  const handlers=new Map(),captures=new Set(),attrs=new Map();
  return {style:{},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),
   toggleAttribute:(k,on)=>on?attrs.set(k,''):attrs.delete(k),hasAttribute:k=>attrs.has(k),addEventListener:(type,fn)=>handlers.set(type,fn),
   emit:(type,event={})=>handlers.get(type)?.({button:0,preventDefault(){},...event}),
   setPointerCapture:id=>captures.add(id),hasPointerCapture:id=>captures.has(id),
   releasePointerCapture:id=>captures.delete(id),
   getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};
 };
 const hud=element(),attitude=element(),movement=element(),look=element(),status=element(),land=element(),quit=element(),invert=element();
 attitude.querySelector=()=>element();movement.querySelector=()=>element();
 const map={'[data-stick=attitude]':attitude,'[data-stick=movement]':movement,'[data-look]':look,'[data-flight-status]':status,'[data-land]':land,'[data-quit]':quit,'[data-invert]':invert};
 hud.querySelector=s=>map[s];
 const oldWindow=globalThis.window,oldDocument=globalThis.document;
 const prefs=new Map();const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>prefs.get(k)??null,setItem:(k,v)=>prefs.set(k,v)}});
 const win=globalThis.window=element();
 globalThis.document=Object.assign(element(),{body:{classList:{add(){},remove(){}}}});
 t.after(()=>{globalThis.window=oldWindow;globalThis.document=oldDocument;if(storage)Object.defineProperty(globalThis,'localStorage',storage);else delete globalThis.localStorage;});
 const pose=()=>({set(x,y,z){Object.assign(this,{x,y,z});},clone(){return {...this};},copy(v){this.set(v.x,v.y,v.z);}});
 const camera={position:pose(),rotation:pose(),quaternion:pose(),updateMatrixWorld(){}};
 const orbit={target:pose(),enabled:true,update(){}};
 const preview=createDroneFlight({hud,camera,orbit,onFrame(){},onClose(){}});
 const tick=n=>{for(let i=0;i<n;i++)preview.update(.05);};
 assert(preview.start({x:80,z:80,yaw:0,width:192,height:192}));
 tick(42);
 attitude.emit('pointerdown',{pointerId:11,clientX:50,clientY:14});
 movement.emit('pointerdown',{pointerId:22,clientX:50,clientY:14});
 tick(10);assert(camera.position.y>15.4);assert(camera.position.z<76);assert.equal(camera.position.x,80);
 const z=camera.position.z,y=camera.position.y;
 movement.emit('pointercancel',{pointerId:22});
 tick(5);assert.equal(camera.position.z,z);assert(camera.position.y>y);
 attitude.emit('pointermove',{pointerId:11,clientX:86,clientY:50});
 tick(5);assert(camera.rotation.y<0);assert.equal(camera.position.z,z);
 look.emit('pointerdown',{pointerId:33,clientX:50,clientY:50});
 look.emit('pointermove',{pointerId:33,clientX:80,clientY:85});
 assert(attitude.hasPointerCapture(11));
 const pitch=camera.rotation.x;
 movement.emit('pointerdown',{pointerId:44,clientX:86,clientY:50});
 win.emit('blur');
 assert(!attitude.hasPointerCapture(11));assert(!movement.hasPointerCapture(44));assert(!look.hasPointerCapture(33));
 const yaw=camera.rotation.y,x=camera.position.x,alt=camera.position.y;
 tick(10);assert.equal(camera.rotation.y,yaw);assert(camera.rotation.x<pitch);
 assert.equal(camera.position.x,x);assert.equal(camera.position.y,alt);assert.equal(camera.position.z,z);
 assert(preview.active);
 attitude.emit('pointerdown',{pointerId:55,clientX:50,clientY:14});
 invert.onclick();
 assert(!attitude.hasPointerCapture(55));assert(hud.hasAttribute('data-inverted'));assert.equal(invert.getAttribute('aria-pressed'),'true');
 tick(1);assert.equal(camera.position.y,alt);
 quit.onclick();assert(!preview.active);
 const reopened=createDroneFlight({hud,camera,orbit,onFrame(){},onClose(){}});
 assert(reopened.start({x:80,z:80,yaw:0,width:192,height:192}));
 assert(hud.hasAttribute('data-inverted'));assert.equal(invert.getAttribute('aria-pressed'),'true');
 invert.onclick();assert(!hud.hasAttribute('data-inverted'));assert.equal(invert.getAttribute('aria-pressed'),'false');
 reopened.stop();
});
