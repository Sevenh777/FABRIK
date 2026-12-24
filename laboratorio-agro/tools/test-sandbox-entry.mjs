import * as T from 'three';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs';
const dir=new URL('../',import.meta.url);
const file=n=>new URL(n,dir);
const src=readFileSync(file('agro.js'),'utf8');
const map=JSON.parse(readFileSync(file('mapa-fabrik.json'),'utf8'));
const els=new Map(),storage=new Map();let reloads=0,failActiveWrite=false;
const noop=()=>{};
const brush=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8Array(4)}),measureText:t=>({width:t.length*12})},{get:(t,key)=>t[key]??noop});
const doc={hidden:false,addEventListener:noop,removeEventListener:noop,getElementById:id=>els.get(id),createElement:tag=>element(tag),getRootNode:()=>doc};
function element(tag){return {tag,dataset:{},style:{setProperty:noop},hidden:false,open:false,clientWidth:390,clientHeight:720,width:390,height:720,listeners:{},
 classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>brush,getRootNode:()=>doc,focus:noop,setAttribute:noop,
 setPointerCapture:noop,hasPointerCapture:()=>false,releasePointerCapture:noop,children:[],append(...children){this.children.push(...children);},
 querySelector(){return element("span");},replaceChildren(...children){this.children=children;}, addEventListener(n,fn){(this.listeners[n]??=[]).push(fn);},removeEventListener:noop,
 getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:720,width:390,height:720}),showModal(){this.open=true;},close(){this.open=false;}};}
const html=readFileSync(file('index.html'),'utf8');
for(const [,id] of html.matchAll(/id="([^"]+)"/g))els.set(id,element(id));
for(const id of ['coopMode','campaignMode','coopInvite','coopLobby'])assert(!els.has(id),'controle legado presente: '+id);
doc.body=element('body');doc.documentElement=element('html');doc.defaultView=globalThis;
Object.assign(globalThis,{Path2D:class{},document:doc,window:globalThis,innerWidth:390,innerHeight:720,devicePixelRatio:1,addEventListener:noop,requestAnimationFrame:noop,localStorage:{getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k),setItem:(k,v)=>{if(failActiveWrite&&k==='fabrik.agro.lab.save.v1')throw Error('QuotaExceededError');storage.set(k,v);}},
 fetch:async()=>({ok:true,json:async()=>map}),location:{search:'',reload:()=>reloads++},matchMedia:()=>({matches:false,addEventListener:noop})});
class Renderer{domElement=element('canvas');setSize(){}setPixelRatio(){}render(){}}
globalThis.gameThree={...T,WebGLRenderer:Renderer};
const transformed=src.replace("import * as T from 'three';","const T=globalThis.gameThree;")
 .replace("boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});","await boot();");

const entry=file('.sandbox-entry-'+process.pid+'.mjs');
writeFileSync(entry,transformed+'\nexport {gameMode,AGRO_SAVE_KEY,world,farm,earth,garage,sandboxTrees,demolition,irrigation,riverTrial,campAux,campaign,coopState,save,startAux,startTractor,tractor,tractorDrive,gradeTractor};\nexport function frames(n){let t=last;for(let i=0;i<n;i++){t+=1000/60;loop(t);}}');
const key='fabrik.agro.lab.save.v1.sandbox';
const legacy=['fabrik.agro.lab.save.v1','fabrik.agro.lab.save.v1.campaign','fabrik.agro.lab.save.v1.rios','fabrik.agro.lab.save.v1.previous','fabrik.agro.lab.save.v1.campaign.previous','fabrik.agro.lab.save.v1.rios.previous'];
legacy.forEach((k,i)=>storage.set(k,JSON.stringify({preserved:i})));
const savedLegacy=new Map(storage);
try{
 let run;
 for(const [i,query] of ['', '?modo=campanha','?modo=rios','?modo=coop','?modo=sandbox&v=0179'].entries()){
  location.search=query;location.hash=query.includes('coop')?'#old-room':'';
  const g=await import(entry.href+'?test='+i);
  assert.equal(g.gameMode,'sandbox');assert.equal(g.AGRO_SAVE_KEY,key);
  assert(g.sandboxTrees&&g.demolition&&g.irrigation&&g.riverTrial.editableBed&&g.garage);
  assert(g.campAux.utv&&g.campAux.excavator&&g.campAux.tracked);
  assert(!g.campaign&&!g.coopState);assert.equal(els.get('labVersion').textContent,'LAB 0.1.81 · SANDBOX');
  if(i===0){
   await g.startAux('excavator');const v=g.campAux.excavator;els.get('implement').onclick();
   els.get('auxTool').onclick();g.frames(110);
   const right=els.get('excRight');
   right.listeners.pointerdown[0]({pointerId:71,clientX:195,clientY:240,button:0,preventDefault:noop});
   g.frames(16);right.listeners.pointerup[0]({pointerId:71});
   assert(g.earth.excavator.length>0,'Sandbox publicado: BAT escava ao baixar');
   const revision=g.earth.revision;g.frames(25);
   assert.equal(g.earth.revision,revision,'sem comando não há corte');
   els.get('exit').onclick();els.get('exit').onclick();
   assert(g.earth.stand);g.startTractor();
   Object.assign(g.tractorDrive.pose,g.earth.stand,{speed:0});g.tractor.render(g.gradeTractor(g.tractorDrive.pose));
   els.get('loaderHitch').onclick();assert(g.earth.mounted);
   let loc;
   for(let z=86;z<110&&!loc;z++)for(let x=86;x<124&&!loc;x++){
    if(g.earth.allowed(x,z)&&g.earth.allowed(x-1,z)&&g.earth.allowed(x+1,z)&&g.earth.allowed(x,z-2))loc={x,z};
   }
   assert(loc);
   Object.assign(g.tractorDrive.pose,{x:loc.x,z:loc.z-1.74,yaw:0,speed:0});g.tractor.render(g.gradeTractor(g.tractorDrive.pose));
   const stick=els.get('loaderStick');stick.listeners.pointerdown[0]({pointerId:72,clientX:195,clientY:460,button:0,preventDefault:noop});
   g.frames(70);stick.listeners.pointerup[0]({pointerId:72});
   assert(g.earth.held.length>0,'Sandbox publicado: pá recolhe sem botão');
   els.get('exit').onclick();els.get('exit').onclick();g.save();
   console.log('Sandbox publicado: BAT e pá recolhem via analógico sem comando manual.');
  }
  const state=JSON.parse(storage.get(key));if(i===0)run=state.run;else assert.deepEqual(state.run,run);
  for(const k of legacy)assert.equal(storage.get(k),savedLegacy.get(k));
  for(const id of ['gameMenu','earthMenu']){
   els.get(id).onclick();
   const gather=e=>[e.textContent??'',...e.children.flatMap(gather)];
   assert(!gather(els.get('panelBody')).some(s=>/Voltar ao laboratório|Abrir Sandbox|Abrir Rios|Cooperativo/.test(s)));
   els.get('close').onclick();
  }
  console.log(query||'entrada padrão','→ Sandbox, mesmo save, modos arquivados intactos');
 }
 console.log('5 entradas reais da página, sem substituição do seletor de modo; renderizador simulado.');
}finally{unlinkSync(entry);}
