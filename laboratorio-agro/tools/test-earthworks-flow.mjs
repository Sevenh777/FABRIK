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
doc.body=element('body');doc.documentElement=element('html');doc.defaultView=globalThis;
Object.assign(globalThis,{Path2D:class{},document:doc,window:globalThis,innerWidth:390,innerHeight:720,devicePixelRatio:1,addEventListener:noop,requestAnimationFrame:noop,localStorage:{getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k),setItem:(k,v)=>{if(failActiveWrite&&k==='fabrik.agro.lab.save.v1')throw Error('QuotaExceededError');storage.set(k,v);}},
 fetch:async()=>({ok:true,json:async()=>map}),location:{search:'',reload:()=>reloads++},matchMedia:()=>({matches:false,addEventListener:noop})});
class Renderer{domElement=element('canvas');setSize(){}setPixelRatio(){}}
globalThis.gameThree={...T,WebGLRenderer:Renderer};
const transformed=src.replace("import * as T from 'three';","const T=globalThis.gameThree;")
 .replace("boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});","await boot();");
const options=new URL('./.works-entry-'+process.pid+'.mjs',dir);
writeFileSync(options,transformed+`\nexport {earth,world,camera,orbit,viewAt,scene,tractor,gradeTractor,save as saveForTest};
export function placeTractor(p){Object.assign(tractorDrive.pose,p);tractor.render({...gradeTractor(p),dt:1});syncEarthHud();}
export function frame(n){for(let i=0;i<n;i++){moveTractor(1/60,new Set());earth.tick(1/60,tractor.bucketFrame);refreshEarth(1/60);}}`);
try{
 const base=await import(options.href+'?initial');
 assert(doc.body.dataset.ready);assert(base.earth.stand,'vaga não encontrada no mapa real');
 assert(!base.tractor.root.getObjectByName('Pá carregadeira removível'));
 els.get('earthMenu').onclick();
 assert.equal(els.get('panelTitle').textContent,'Terraplanagem livre');
 assert(!els.get('panelBody').children.some(b=>b.textContent.includes('Demarcar área')));
 els.get('panelBody').children.find(b=>b.textContent==='Entrar no trator grande').onclick();
 assert(els.get('earthJoystick').hidden);
 base.placeTractor({...base.earth.stand,speed:0});assert(!els.get('loaderHitch').disabled);
 els.get('loaderHitch').onclick();assert(base.earth.mounted&&!els.get('earthJoystick').hidden);
 const ground=[];
 for(let z=85;z<115;z++)for(let x=85;x<125;x++)if(base.earth.allowed(x,z))ground.push({x,z});
 const cut=ground[0],fill=ground.find(p=>p.x>cut.x+5&&base.earth.allowed(p.x,p.z+1)&&base.earth.allowed(p.x,p.z+2));
 assert(cut&&fill);
 const stick=els.get('loaderStick');
 function steer(id,x,y,n){
  const e={button:0,pointerId:id,clientX:195+x,clientY:360+y,preventDefault:noop};
  for(const f of stick.listeners.pointerdown)f(e);base.frame(n);for(const f of stick.listeners.pointerup)f(e);
 }
 base.placeTractor({...cut,z:cut.z-1.74,yaw:0,speed:0});
 steer(4,0,100,66);base.frame(22);
 els.get('scoop').onclick();assert.equal(base.earth.amount,10,els.get('operationInfo').textContent);
 assert(base.earth.height(cut.x,cut.z)<0);
 steer(5,0,-100,63);
 const pending=base.earth.amount;assert.equal(pending,10);
 base.placeTractor({...fill,z:fill.z-1.6,yaw:0,speed:0});
 // Full bucket and raised boom on an uphill stance: drive the actual touch control.
 for(let n=0;n<5;n++)base.earth.cut(ground[n+1].x,ground[n+1].z,14);
 assert.equal(base.earth.amount,72);
 const originalGrade=base.tractor.render;
 base.tractor.render=p=>originalGrade({...p,pitch:-.19});
 steer(6,100,0,100);base.frame(180);
 base.tractor.render=originalGrade;
 assert.equal(base.earth.amount,0);
 assert(base.earth.height(fill.x,fill.z)>0||base.earth.height(fill.x,fill.z+1)>0||base.earth.height(fill.x,fill.z+2)>0);
 els.get('exit').onclick();els.get('save').onclick();
 const reopened=await import(options.href+'?reopen');
 assert.deepEqual(reopened.earth.snapshot(),base.earth.snapshot());
 assert(reopened.tractor.root.getObjectByName('Pá carregadeira removível'));
 const active='fabrik.agro.lab.save.v1',backup=active+'.previous',old=storage.get(active);
 const menu=label=>els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.textContent===label);
 const openReset=()=>{els.get('gameMenu').onclick();menu('Começar do zero').onclick();};
 openReset();menu('Cancelar').onclick();assert.equal(reloads,0);assert.equal(storage.get(active),old);
 openReset();failActiveWrite=true;menu('Começar do zero').onclick();failActiveWrite=false;
 assert.equal(reloads,0);assert.equal(storage.get(active),old);assert(!storage.has(backup));
 assert(els.get('panelBody').children.some(n=>n.textContent?.includes('não conseguiu')));
 menu('Começar do zero').onclick();assert.equal(reloads,1);assert(JSON.parse(storage.get(active)).fresh);
 assert.deepEqual(JSON.parse(storage.get(backup)).earth,base.earth.snapshot());
 const fresh=await import(options.href+'?new-game');
 assert.equal(fresh.earth.revision,0);assert(!fresh.earth.mounted);assert.equal(fresh.world.getClock(),0);
 const current=storage.get(active);assert(!JSON.parse(current).fresh);
 // An old tab must not replace the fresh game during its next save.
 base.saveForTest();assert.equal(storage.get(active),current);
 els.get('gameMenu').onclick();menu('Recuperar partida anterior').onclick();menu('Recuperar partida').onclick();
 assert.equal(reloads,2);const restored=await import(options.href+'?restored');
 assert.deepEqual(restored.earth.snapshot(),base.earth.snapshot());
 assert.deepEqual(JSON.parse(storage.get(backup)).earth,fresh.earth.snapshot());
 console.log('Nova partida: cancelar, falha de armazenamento, reiniciar, proteger de outra aba e recuperar validados.');
 console.log('Mapa real: interface, engate, analógico da lança e da concha, corte, queda, aterro e reabertura validados.',cut,fill,base.earth.stand);
}finally{unlinkSync(options);}
