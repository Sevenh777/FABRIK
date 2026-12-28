// Ofertas conforme produção, capacidade, tecnologia e reputação, sempre ao alcance do jogador.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {exclusiveEquipment,offerRules} from '../economy-001.js';

function make(state,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads,specialContracts:[]});
 }finally{Math.random=random;}
}
const start=make().exportState();start.regions=start.regions.map(()=>true);
const ids={vertice:8,nexus:7,infin:5,atlas:0},suffix={timber:'lumber'};
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):s.villageRoads.sites.find(p=>p.id===ids[key]);
const orderOf=(c,key)=>c[(suffix[key]??key)+'Order']();
function offers(key,company={},change,n=60){
 return Array.from({length:n},(_,i)=>{
  const s=structuredClone(start);change?.(s);Object.assign(holder(s,key).company,{offer:null,next:0,...company});
  return orderOf(make(s,i*7919+1),key).offer;
 });
}
const count=(list,k)=>list.filter(o=>o.product===k).length;
const kits=(...types)=>s=>{for(const t of types)s.kit[t]=1;};

test('sem nada fabricável, a oferta alternativa só pede o que se faz com máquinas já à venda',()=>{
 const c=make(structuredClone(start));
 const sources={naphtha:['refinery'],oil:['oilrig']};
 const reachable=k=>{
  if(sources[k])return sources[k].every(t=>c.sellerOf(t)&&!exclusiveEquipment[t]);
  if(!c.R[k])return true;
  return Object.keys(c.recipes).some(t=>c.recipes[t].includes(k)&&c.sellerOf(t)&&!exclusiveEquipment[t])&&Object.keys(c.R[k][0]).every(reachable);
 };
 for(const key of ['timber','vertice','infin','nexus','atlas']){
  const list=offers(key,{},null,12);assert(list.every(o=>o&&reachable(o.product)),key);
 }
});

test('cadeia de fluidos: o reator sozinho não basta; a cadeia completa libera',()=>{
 const last={last:'coil'},has=list=>list.some(o=>o.product==='circuitBoard'),wide={rep:100,completed:20,...last};
 assert(!has(offers('infin',wide,kits('reactor'))));
 assert(!has(offers('infin',wide,kits('reactor','refinery'))));
 assert(has(offers('infin',wide,kits('reactor','refinery','oilrig'))));
});

test('produção habitual: mais oferecida, mesmo fora da faixa de reputação, sem fechar outros caminhos',()=>{
 const n=200,list=offers('timber',{last:'plank'},s=>{s.produced.pallet=500;s.produced.plank=20;},n).filter(o=>o.type==='common');
 const pallet=count(list,'pallet')/list.length;
 assert(Math.abs(pallet-(1-offerRules.exploreChance))<.13,'pallet '+pallet);
 assert(list.some(o=>!['pallet','plank'].includes(o.product)));
 assert(offers('timber',{last:'plank'},s=>{s.produced.plank=20;}).every(o=>o.product!=='pallet'));
 // Só produtos já fabricados: vence a maior produção, sem excluir a menor.
 const all=offers('nexus',{last:null},s=>{s.produced.plastic=1000;s.produced.rubber=1;},n);
 assert(count(all,'plastic')>count(all,'rubber')*1.4);assert(count(all,'rubber')>n*.1);
});

test('capacidade: a máquina instalada pesa como produção habitual',()=>{
 const s=structuredClone(start),c=make(s),r=c.regions[3];let built=false;
 c.kit.assembler=1;
 for(let x=r.x+2;x<r.x+50&&!built;x++)for(let z=r.z+2;z<r.z+50&&!built;z++)if(c.build('assembler',x,z).ok){assert(c.setRecipe(x,z,'plywood')!==false);built=true;}
 assert(built);const list=offers('timber',{last:'plank'},t=>Object.assign(t,structuredClone(c.exportState())),100);
 assert(count(list,'plywood')>40);assert(count(list,'plywood')<85);
});

test('não repete o produto quando há alternativa; urgentes seguem o que já se fabrica',()=>{
 const change=s=>{s.produced.plank=100;s.produced.crate=100;};
 const list=offers('timber',{last:'plank'},change,150);assert.equal(count(list,'plank'),0);
 const urgent=list.filter(o=>o.type==='urgent');assert(urgent.length&&urgent.every(o=>o.product==='crate'));
});
