// Sucata industrial: distribuição, coleta única, saves, venda na FERRUM.INC e limite de renda.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {environmentMath as math} from '../environment-037.js';
import {chooseLaunchStationSite,preferredLaunchStationSite,stationReservation} from '../launch-station-site-001.js';
import {forestSite} from '../forest-relic-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {legacyEterSignSite} from '../eter-sign-001.js';
import {chooseEterLabSite} from '../eter-lab-site-001.js';
import {createScrapView,planScrap,scrapRuins} from '../scrap-001.js';
import {regionPricing,scrapRules} from '../economy-001.js';

// Mesma montagem da página.
function make(state,seed=31){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  const index=(x,z)=>x<0||z<0||x>=192||z>=192?-1:z*192+x;
  const c=createFabrik3DCore({size:192,empty:true,state,sceneryReserved:state?undefined:stationReservation(preferredLaunchStationSite(192,192,64),index),
   roadPlanner:(world,saved)=>createVillageRoads(world,saved,[[forestSite(world),10],[chooseEtherOfficeSite(world,math),12],[legacyEterSignSite(world),5,'legacy-eter-sign'],
    [chooseEterLabSite(world,math),11],[chooseLaunchStationSite(world,math),26,'launch-station']].filter(([p])=>p).map(([p,r,kind])=>({...p,r,kind})))});
  const st=chooseLaunchStationSite(c,math);
  if(st)for(const i of stationReservation(st,c.idx))c.sceneryReserved.add(i);
  c.ruins=scrapRuins(c,math,st);
  if(!c.scrapCells())c.placeScrap(planScrap(c,math,c.ruins));
  return c;
 }finally{Math.random=random;}
}
const base=make().exportState();
const load=change=>{const s=structuredClone(base);change?.(s);return make(s);};
const at=(c,i)=>c.coords(i);
const ferrum=c=>{const {x,z}=c.publicRoads.sites.find(p=>p.id===2);return {x,z};};

test('distribuição: perto das ruínas e em todas as regiões, fora de estradas, lotes, água e pistas',()=>{
 for(const seed of [31,5,77]){
  const c=make(undefined,seed),points=c.scrapPoints();
  assert.equal(c.ruins.length,5);
  const near=points.filter(p=>c.ruins.some(r=>{const q=at(c,p.index);return Math.hypot(q.x-r.x,q.z-r.z)<=(r.r+8)*1.42;}));
  assert(near.length>=points.length*.4,near.length+' de '+points.length);
  for(const r of c.regions)assert(points.some(p=>c.regionAt(p.index).id===r.id),'região '+r.id);
  assert(points.length>=30&&points.length<=5*scrapRules.pointsPerRuin+9*scrapRules.pointsPerRegion);
  for(const {index:i,units} of points){
   const {x,z}=at(c,i);
   assert(units>=scrapRules.minUnits&&units<=scrapRules.maxUnits);
   assert(!c.grid[i]&&c.land[i]===null&&!c.waterAt(i)&&!c.sceneryReserved.has(i));
   assert(!c.publicRoads.mask[i]&&!c.publicRoads.clear[i]&&!c.publicRoads.buildings[i]);
   assert(c.ruins.every(r=>Math.max(Math.abs(x-r.x),Math.abs(z-r.z))>r.r),'dentro de uma ruína');
  }
  // Nada muda no mapa: só o campo novo.
  const {scrap,...rest}=c.exportState();assert.equal(scrap.length,points.length);
  const again=createFabrik3DCore({size:192,empty:true,state:rest,roadPlanner:createVillageRoads});
  assert.deepEqual(again.exportState(),rest);
 }
});

test('coleta: só de perto, uma vez, e não volta ao recarregar nem com o tempo',()=>{
 const c=load(),{index,units}=c.scrapPoints()[0],p=at(c,index),total=c.scrapPoints().length;
 for(const pos of [undefined,null,{x:p.x+scrapRules.reach+1,z:p.z}])assert.equal(c.collectScrap(p.x,p.z,pos).ok,false);
 assert.equal(c.inv.scrap,0);
 assert.deepEqual([c.collectScrap(p.x,p.z,p).units,c.inv.scrap],[units,units]);
 assert.equal(c.collectScrap(p.x,p.z,p).ok,false);assert.equal(c.inv.scrap,units);
 let again=c;
 for(let i=0;i<3;i++){
  for(let t=0;t<200;t++)again.tick();
  const s=again.exportState();again=make(s);assert.deepEqual(again.exportState(),s);
  assert.equal(again.scrapPoints().length,total-1);
  assert.equal(again.placeScrap([[index,9]]),false);
  assert.equal(again.collectScrap(p.x,p.z,p).ok,false);assert.equal(again.inv.scrap,units);
 }
 // Tudo coletado: continua vazio, não sorteia de novo.
 for(const {index:i} of again.scrapPoints()){const q=at(again,i);assert(again.collectScrap(q.x,q.z,q).ok);}
 assert.equal(make(again.exportState()).scrapPoints().length,0);
});

test('estruturas têm prioridade: o ponto fica escondido e reaparece intacto',()=>{
 const c=load(s=>{s.kit.belt=1;}),point=c.scrapPoints().find(p=>c.unlocked(p.index)),p=at(c,point.index);
 assert(c.build('belt',p.x,p.z,0).ok);
 assert(!c.scrapPoints().some(q=>q.index===point.index));assert.equal(c.collectScrap(p.x,p.z,p).ok,false);
 const later=make(c.exportState());later.removeAt(p.x,p.z);
 assert.deepEqual(later.scrapPoints().find(q=>q.index===point.index),point);
});

test('saves: antigos recebem os pontos uma vez, construções são respeitadas, dados inválidos são recusados',()=>{
 const old=structuredClone(base);delete old.scrap;delete old.inv.scrap;
 const c=make(old);assert(c.scrapPoints().length>=30);assert.equal(c.inv.scrap,0);
 const {scrap,inv,...rest}=c.exportState(),{inv:oldInv,...oldRest}=old;
 assert.deepEqual(rest,oldRest);assert.deepEqual({...oldInv,scrap:0},inv);
 // Construir antes de receber a sucata tira aquela célula do sorteio.
 const spot=c.scrapPoints().find(p=>c.unlocked(p.index)).index;
 old.grid[spot]={type:'belt',dir:0,item:null};
 assert(!make(old).scrapCells().has(spot));
 for(const bad of [{},[[1]],[[-1,3]],[[1,-3]],[[1,1.5]],[[1,3],[1,3]],[[1,5000]],[[192*192,1]],null])
  assert.throws(()=>load(s=>{s.scrap=bad;}),/inválido/,JSON.stringify(bad));
});

test('venda: só na FERRUM.INC, no local, mesmo com a região bloqueada; renda abaixo de uma região',()=>{
 const c=load(s=>{s.cash=0;});
 for(const {index:i} of c.scrapPoints()){const q=at(c,i);c.collectScrap(q.x,q.z,q);}
 const n=c.inv.scrap;assert(n>100);
 const position={...ferrum(c)},far=at(c,c.scrapPoints()[0]?.index??0);
 assert.equal(c.sellToCompany('ferrum','scrap',1,far).ok,false);
 for(const key of ['timber','vertice','infin','nexus','atlas','aurora']){
  const lot=c.publicRoads[key].lot;assert.equal(c.sellToCompany(key,'scrap',1,at(c,[...lot][0])).ok,false,key);
 }
 // Melhor caso: vende aos poucos, sem derrubar o preço.
 let left=n;
 while(left){const k=Math.min(5,left);assert(c.sellToCompany('ferrum','scrap',k,position).ok);left-=k;for(let t=0;t<150;t++)c.tick();}
 assert.equal(c.inv.scrap,0);
 const total=c.getCash();console.log('Toda a sucata do mapa:',n,'unidades, R$',total);
 assert(total>300&&total<regionPricing.base,String(total));
 // Não vira insumo nem produto: sem reciclagem.
 assert(!c.R.scrap&&!Object.values(c.R).some(([inputs])=>'scrap' in inputs));
});

test('visual: uma malha leve, atualizada na coleta; mira só ao alcance',()=>{
 const c=load(),scene=new T.Scene(),view=createScrapView(scene,math);
 assert.equal(view.sync(c),true);assert.equal(view.sync(c),false);
 const mesh=()=>scene.getObjectByName('industrial_scrap'),{index}=c.scrapPoints()[0],p=at(c,index),n=mesh().count;
 assert.equal(n,c.scrapPoints().length);assert(mesh().geometry.attributes.position.count/3<200);
 const ray=new T.Raycaster(),look=(x,z)=>{const eye=new T.Vector3(x,.92,z);ray.set(eye,new T.Vector3(p.x,.16,p.z).sub(eye).normalize());return view.aim(ray,eye);};
 assert.deepEqual(look(p.x+1.5,p.z),{x:p.x,z:p.z});assert.equal(look(p.x+5,p.z),null);
 c.collectScrap(p.x,p.z,p);assert.equal(view.sync(c),true);assert.equal(mesh().count,n-1);
 assert.equal(look(p.x+1.5,p.z),null);
});
