// A recompensa gravada numa encomenda é um compromisso: carregar e pagar não
// pode depender dos preços atuais.
import assert from 'node:assert/strict';
import test from 'node:test';
import {cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {buildSaveFile,parseSaveFile,serializeSaveFile} from '../save-transfer-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
const factory=create=>state=>seeded(()=>create({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads}));
const make=factory(createFabrik3DCore);
const site=(s,id)=>s.villageRoads.sites.find(p=>p.id===id);
const lumber=s=>s.grid.find(m=>m?.type==='lumberyard');

// Onde cada empresa guarda a encomenda no save e como o núcleo a apresenta.
const companies=[
 {name:'TIMBER',order:'lumberOrder',accept:'acceptLumberOrder',holder:lumber},
 {name:'VÉRTICE',order:'verticeOrder',accept:'acceptVerticeOrder',holder:s=>site(s,8)},
 {name:'NEXUS',order:'nexusOrder',accept:'acceptNexusOrder',holder:s=>site(s,7),docks:true},
 {name:'INFIN ENERGY',order:'infinOrder',accept:'acceptInfinOrder',holder:s=>site(s,5),docks:true},
 {name:'ATLAS',order:'atlasOrder',accept:'acceptAtlasOrder',holder:s=>site(s,0),docks:true},
];

function world(){
 const s=make().exportState();
 s.regions=s.regions.map(()=>true);s.kit.belt=100;
 return make(s).exportState();
}
function withOrder(company,product,extra){
 const s=world(),c=company.holder(s).company;
 Object.assign(c,{last:product,serial:1,completed:0,offer:null,contracts:undefined,active:null},extra);
 return s;
}
// A TIMBER compra mais produtos do que encomenda (buys); encomendas usam tábua.
const productOf=company=>company.name==='TIMBER'?'plank':make(world())[company.order]().buys[0];
const envelope=core=>({schema:1,savedAt:0,core,trainingStep:3,trainingPan:true,trainingZoom:true,
 camera:{position:[45,28,41],target:[96,0,96]}});

// Entrega a última unidade pelo mesmo caminho físico usado no jogo.
function deliverLast(core,company,product){
 const ports={TIMBER:()=>core.publicRoads.timber.ports,'VÉRTICE':()=>core.publicRoads.vertice.ports}[company.name];
 if(ports){
  const p=ports()[0],{x,z}=p.connect,i=core.idx(x,z);
  assert(core.build('belt',x,z,p.dir).ok,company.name+': esteira de entrada');
  core.grid[i].item=product;
 }
 for(let n=0;n<30&&core[company.order]().completed===0;n++)core.tick();
}

for(const company of companies){
 test(company.name+': recompensa diferente da fórmula atual é preservada e paga',()=>{
  const product=productOf(company);
  for(const reward of [1,987654]){
   const quantity=20;
   const offered=withOrder(company,product,{offer:{product,quantity,reward,end:null}});
   const offer=make(offered);
   assert.equal(offer[company.order]().reward,reward);
   assert(offer[company.accept](1));
   assert.equal(offer[company.order]().reward,reward);

   const state=withOrder(company,product,{contracts:undefined,active:{product,quantity,reward,delivered:quantity-1}});
   // Nas docas, a última unidade já está a caminho.
   if(company.docks)company.holder(state).transit=[1];
   const file=serializeSaveFile(buildSaveFile(envelope(state),{labVersion:'0.3.83',now:new Date(0)}));
   const parsed=parseSaveFile(file,{trainingTaskCount:20,createCore:o=>make(o.state)});
   assert(parsed.ok,parsed.error);
   const core=make(parsed.file.state.core),cash=core.getCash();
   assert.equal(core[company.order]().reward,reward);
   deliverLast(core,company,product);
   assert.equal(core[company.order]().completed,1,'entrega concluída');
   assert.equal(core.getCash(),cash+reward);
  }
 });

 test(company.name+': recompensa inválida continua rejeitada',()=>{
  const product=productOf(company);
  // Controle: o mesmo save com valor válido carrega; a recusa abaixo é da recompensa.
  make(withOrder(company,product,{offer:{product,quantity:20,reward:10,end:null}}));
  for(const reward of [0,-5,1.5,'100',null,undefined,2**53,NaN,Infinity]){
   for(const extra of [{offer:{product,quantity:20,reward,end:null}},
                       {contracts:undefined,active:{product,quantity:20,reward,delivered:0}}]){
    assert.throws(()=>make(withOrder(company,product,extra)),/inválid/i,String(reward));
   }
  }
 });
}

test('mudança real de preço-base e multiplicador não altera encomendas salvas',async t=>{
 // Cópia temporária do jogo com os preços alterados.
 const dir=mkdtempSync(join(tmpdir(),'fabrik-precos-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 cpSync(fileURLToPath(new URL('..',import.meta.url)),dir,{recursive:true});
 writeFileSync(join(dir,'package.json'),'{"type":"module"}');
 const path=join(dir,'economy-001.js');
 let source=readFileSync(path,'utf8');
 for(const [from,to] of [[' plank: 3,',' plank: 10,'],[' crate: 14,',' crate: 30,'],['rewardMultiplier: 1.8','rewardMultiplier: 3.1']]){
  assert.equal(source.split(from).length,2,'parâmetro mudou: atualize este teste');
  source=source.replace(from,to);
 }
 writeFileSync(path,source);
 const changed=factory((await import(pathToFileURL(join(dir,'fabrik-regiao-043.js')).href)).createFabrik3DCore);

 const timber=companies[0],before=make(world());
 const offered=before.lumberOrder();
 const {reward,bonus}=offered;
 const offerState=before.exportState();
 assert(before.acceptLumberOrder(offered.serial));
 const activeState=before.exportState();

 for(const state of [offerState,activeState])assert.equal(changed(state).lumberOrder().reward,reward);
 assert.deepEqual(changed(activeState).exportState(),activeState,'save regravado sem alterações');

 const s=structuredClone(activeState);
 timber.holder(s).company.contracts[0].delivered=offered.quantity-1;
 // Do que já estava entregue, a parte dela foi paga; falta o restante e o bônus.
 const core=changed(s),cash=core.getCash(),{paid}=core.lumberOrder();
 deliverLast(core,timber,offered.product);
 assert.equal(core.getCash(),cash+reward+bonus-paid);

 // Encomenda nova, criada depois da mudança, usa a fórmula em vigor.
 const next=structuredClone(activeState);
 Object.assign(timber.holder(next).company,{offer:null,contracts:undefined,active:null,next:0});
 const fresh=changed(next).lumberOrder();
 const price={plank:10,crate:30}[fresh.product];
 assert(price,fresh.product);
 assert.equal(fresh.reward,Math.ceil(price*fresh.quantity*3.1),'nova recompensa segue o preço novo');
});
