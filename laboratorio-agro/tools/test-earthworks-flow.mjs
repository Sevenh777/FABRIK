import * as T from 'three';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs';
const dir=new URL('../',import.meta.url);
const file=n=>new URL(n,dir);
const src=readFileSync(file('agro.js'),'utf8');
const map=JSON.parse(readFileSync(file('mapa-fabrik.json'),'utf8'));
const els=new Map(),storage=new Map();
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
Object.assign(globalThis,{Path2D:class{},document:doc,window:globalThis,innerWidth:390,innerHeight:720,devicePixelRatio:1,addEventListener:noop,requestAnimationFrame:noop,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
 fetch:async()=>({ok:true,json:async()=>map}),location:{search:''},matchMedia:()=>({matches:false,addEventListener:noop})});
class Renderer{domElement=element('canvas');setSize(){}setPixelRatio(){}}
globalThis.gameThree={...T,WebGLRenderer:Renderer};
const transformed=src.replace("import * as T from 'three';","const T=globalThis.gameThree;")
 .replace("boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});","await boot();");
const options=new URL('./.works-entry-'+process.pid+'.mjs',dir);
writeFileSync(options,transformed+`\nexport {earth,worksBlocked,world,camera,orbit,viewAt,scene,tractor,gradeTractor};
export function placeTractor(p){Object.assign(tractorDrive.pose,p);tractor.render({...gradeTractor(p),dt:1});syncEarthHud();}`);
try{
 const base=await import(options.href+'?initial');
 assert(doc.body.dataset.ready);assert(base.earth.stand,'vaga não encontrada no mapa real');
 assert(!base.tractor.root.getObjectByName('Pá carregadeira removível'));
 els.get('earthMenu').onclick();
 assert.equal(els.get('panelTitle').textContent,'Terraplanagem · Área de teste');
 els.get('panelBody').children.find(b=>b.textContent==='Demarcar área de teste').onclick();
 const {world,worksBlocked,camera,viewAt}=base;
 let area=null;
 for(let z=86;z<122&&!area;z++)for(let x=86;x<130&&!area;x++){
  let free=true;
  for(let j=z-1;free&&j<=z+6;j++)for(let i=x-1;i<=x+6;i++){
   const n=world.idx(i,j);
   if(world.waterAt(n)||world.grid[n]||world.land[n]!=null||world.publicRoads.mask[n]||world.publicRoads.buildings[n]||world.protectedCells.has(n)||worksBlocked(n,i,j)) {free=false;break;}
  }
  if(free)area={x,z,width:6,depth:6};
 }
 assert(area,'nenhuma área de teste válida perto da fazenda');
 viewAt(area.x+2.5,area.z+2.5,9);
 camera.updateMatrixWorld();
 const canvas=els.get('view').children.at(-1);
 for(const [x,z] of [[area.x,area.z],[area.x+5,area.z+5]]){
  const pt=new T.Vector3(x,0,z).project(camera);
  const evt={button:0,pointerId:1,clientX:(pt.x+1)*195,clientY:(1-pt.y)*360};
  for(const f of canvas.listeners.pointerdown)f(evt);for(const f of canvas.listeners.pointerup)f(evt);
 }
 assert(!els.get('confirm').disabled,els.get('draftText').textContent);els.get('confirm').onclick();assert.deepEqual(base.earth.area,area);
 els.get('earthMenu').onclick();els.get('panelBody').children.find(b=>b.textContent==='Entrar no trator grande').onclick();
 base.placeTractor({...base.earth.stand,speed:0});assert(!els.get('loaderHitch').disabled);
 els.get('loaderHitch').onclick();assert(base.earth.mounted);
 els.get('bucket').onclick();
 base.placeTractor({x:area.x+2,z:area.z+.3,yaw:0,speed:0});
 els.get('scoop').onclick();assert.equal(base.earth.amount,1,els.get('operationInfo').textContent);
 els.get('bucket').onclick();
 base.placeTractor({x:area.x+4,z:area.z+.3,yaw:0,speed:0});
 els.get('dumpEarth').onclick();assert.equal(base.earth.amount,0);
 assert(base.earth.height(area.x+2,area.z+2)<0);assert(base.earth.height(area.x+4,area.z+2)>0);
 els.get('exit').onclick();els.get('save').onclick();
 const reopened=await import(options.href+'?reopen');
 assert.deepEqual(reopened.earth.snapshot(),base.earth.snapshot());
 assert(reopened.tractor.root.getObjectByName('Pá carregadeira removível'));
 console.log('Boot, demarcação pelo mapa, engate, corte, aterro e reabertura validados no mapa real: ',area,base.earth.stand);
}finally{unlinkSync(options);}
