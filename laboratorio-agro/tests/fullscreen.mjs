import test from 'node:test';
import assert from 'node:assert/strict';
import {bindAgroFullscreen} from '../fullscreen-001.js';

function fake({installed=false,denied=false,supported=true}={}){
 const listeners={},b={hidden:true,addEventListener:(k,f)=>{b.click=f;}};
 let requested=0;
 const d={visibilityState:'visible',fullscreenEnabled:supported,fullscreenElement:null,
  defaultView:{navigator:{userActivation:{isActive:true}},matchMedia:()=>({matches:installed})},
  addEventListener(k,f){listeners[k]=f;}};
 d.documentElement={requestFullscreen(){requested++;if(denied)return Promise.reject(new Error('denied'));d.fullscreenElement=d.documentElement;return Promise.resolve();}};
 bindAgroFullscreen(d,b);
 return {d,b,count:()=>requested,event:(k,o={})=>listeners[k]?.({type:k,isTrusted:true,...o})};
}
const settle=()=>new Promise(resolve=>setTimeout(resolve,0));
test('primeiro gesto real pede tela cheia, não consome o evento e não prende após sair',async()=>{
 const w=fake();assert.equal(w.count(),0);assert(w.b.hidden);
 w.event('click',{isTrusted:false});w.event('keydown',{key:'Escape'});assert.equal(w.count(),0);
 w.event('pointerup',{preventDefault:()=>assert.fail('não cancelar toque')});w.event('click');await settle();
 assert.equal(w.count(),1);assert(w.b.hidden);
 w.d.fullscreenElement=null;w.event('fullscreenchange');assert(!w.b.hidden);
 w.event('click');assert.equal(w.count(),1);
 w.b.click();await settle();assert.equal(w.count(),2);
});
test('degrada sem bloquear o jogo e não pede tela cheia no app já instalado',async()=>{
 const denied=fake({denied:true});denied.event('pointerup');await settle();assert.equal(denied.count(),1);assert(!denied.b.hidden);
 const installed=fake({installed:true}),unsupported=fake({supported:false});
 for(const w of [installed,unsupported]){w.event('pointerup');assert.equal(w.count(),0);assert(w.b.hidden);}
});
