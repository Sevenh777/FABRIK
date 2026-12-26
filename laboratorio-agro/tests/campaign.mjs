import test from 'node:test';
import assert from 'node:assert/strict';
import {createCampaign,handJob,campaignSites,campaignLesson,FIRST_TRACTOR_PRICE,FIRST_COMBINE_PRICE,CAMP_FLEET} from '../campaign-001.js';
import {createAgriculture} from '../agriculture-001.js';

test('manual harvest puts wheat in bags, never the combine tank; flour and money are conserved',()=>{
 let time=0;
 const w={W:10,H:10,idx:(x,z)=>z*10+x,unlocked:()=>true,grid:[],land:[],waterAt:()=>false,getClock:()=>time};
 const f=createAgriculture(w);
 const game=createCampaign();
 const {plot:{id}}=f.add({x:2,z:2,width:4,depth:6});
 for(let n=0;n<2;n++){
  for(const task of ['plow','seed','harvest']){
   if(task==='harvest'){assert.equal(handJob(f,f.get(id)),null);time+=150;}
   assert.equal(handJob(f,f.get(id)),task);
   for(let z=2;z<8;z++)for(let x=2;x<6;x++)assert.equal(f.work(id,task,x,z,0,1,{hand:true}).changed,1);
  }
  assert.equal(f.get(id).tank,0);
  for(let i=0;i<4;i++)assert.equal(game.grind(f),6);
  assert.equal(game.grind(f),0);assert.equal(game.sell(),192);assert.equal(game.sell(),0);
 }
 assert.equal(game.state().cash,384);
 assert.equal(game.buy(()=>false),false);
 assert.equal(game.state().cash,384);
 assert.equal(game.buy(()=>true),true);
 assert.equal(game.buy(()=>true),false);
 assert.equal(game.state().cash,384-FIRST_TRACTOR_PRICE);
 assert.deepEqual(createCampaign(game.state()).state(),game.state());
});
test('campaign counters choose reachable spots off the field',()=>{
 const p={x:10,z:6,width:4,depth:6};
 const out=campaignSites({x:10,z:14},p,x=>x>=4&&x<=30&&x!==18,(x,z)=>!(x>=10&&x<14&&z>=6&&z<12));
 assert(out?.mill.x<18&&out?.shop.x<18);
 assert(Math.hypot(out.shop.x-out.mill.x,out.shop.z-out.mill.z)>7);
});

test('optional first order unlocks after a sale, preserves surplus and pays the bonus only once',()=>{
 const original=createCampaign({flour:24});
 assert(!original.acceptOrder());assert.equal(original.deliverOrder(),0);
 assert.equal(original.sell(),192);
 const oldSave={cash:192,sold:24,flour:11};
 const g=createCampaign(oldSave);assert.equal(g.state().order,'available');
 assert(g.acceptOrder());assert(!g.acceptOrder());
 assert.equal(g.deliverOrder(),0);assert.equal(g.state().flour,11);
 const reload=createCampaign({...g.state(),flour:14});
 assert.equal(reload.deliverOrder(),144);
 assert.deepEqual(reload.state(),{cash:336,flour:2,sold:36,tractor:false,order:'complete',combine:false,goods:{cornmeal:0,oil:0},fleet:{}});
 assert.equal(createCampaign(reload.state()).deliverOrder(),0);
 assert.equal(reload.sell(),16);assert(reload.buy(()=>true));
 assert(!createCampaign({tractor:true,sold:24}).acceptOrder());
});
test('guide advances from actual field work, flour and sale rather than UI clicks',()=>{
 let time=0;
 const w={W:10,H:10,idx:(x,z)=>z*10+x,unlocked:()=>true,grid:[],land:[],waterAt:()=>false,getClock:()=>time};
 const f=createAgriculture(w),g=createCampaign();
 const {plot:{id}}=f.add({x:2,z:2,width:4,depth:6});
 const step=()=>campaignLesson(f,f.get(id),g.state());
 const work=job=>{for(let z=2;z<8;z++)for(let x=2;x<6;x++)f.work(id,job,x,z,0,1,{hand:true});};
 assert.equal(step(),'plow');work('plow');assert.equal(step(),'seed');
 work('seed');assert.equal(step(),'grow');time=150;assert.equal(step(),'harvest');
 work('harvest');assert.equal(step(),'mill');
 for(let i=0;i<4;i++)g.grind(f);
 assert.equal(step(),'sell');g.sell();assert.equal(step(),'offer');
 g.acceptOrder();assert.equal(step(),'plow');
});

test('hand harvest keeps its goal until the field is empty, in any season',()=>{
 let time=0;
 const w={W:10,H:10,idx:(x,z)=>z*10+x,unlocked:()=>true,grid:[],land:[],waterAt:()=>false,getClock:()=>time};
 const f=createAgriculture(w),{plot:{id}}=f.add({x:2,z:2,width:4,depth:6});
 const cells=[];for(let z=2;z<8;z++)for(let x=2;x<6;x++)cells.push([x,z]);
 const work=(job,list=cells)=>{for(const [x,z] of list)f.work(id,job,x,z,0,1,{hand:true});};
 const late=createCampaign({cash:10,sold:48,tractor:true,order:'complete'}).state();
 work('plow');work('seed');time=150;
 for(const state of [late,createCampaign({sold:24,order:'active'}).state()]){
  assert.equal(campaignLesson(f,f.get(id),state),'harvest');
 }
 for(let i=0;i<23;i++){work('harvest',[cells[i]]);assert.equal(campaignLesson(f,f.get(id),late),'harvest','célula '+(i+1));}
 // Com a colheitadeira, só segue à mão quem está com a ferramenta em uso.
 const owner={...late,combine:true};
 assert.equal(campaignLesson(f,f.get(id),owner,{byHand:true}),'harvest');assert.notEqual(campaignLesson(f,f.get(id),owner),'harvest');
 work('harvest',[cells[23]]);assert.equal(campaignLesson(f,f.get(id),late),'mill');
});

test('combine is only sold after the tractor, with enough money and a safe delivery',()=>{
 const cash=FIRST_TRACTOR_PRICE+FIRST_COMBINE_PRICE;
 const g=createCampaign({cash,sold:100});
 assert(!g.buyCombine(()=>{throw Error('must own tractor');}));
 assert(g.buy(()=>true));assert(!g.buyCombine(()=>false));assert.equal(g.state().cash,FIRST_COMBINE_PRICE);
 assert(g.buyCombine(()=>true));assert(!g.buyCombine(()=>true));assert.equal(g.state().cash,0);
 assert(createCampaign(g.state()).state().combine);
 assert(!createCampaign({cash,tractor:false,combine:true}).state().combine);
 assert(!createCampaign({cash:1,tractor:true}).buyCombine(()=>true));
});

test('mill and press preserve inputs, sell individually and keep wheat contracts independent',()=>{
 const bags={wheat:7,corn:8,canola:7};
 const farm={baggedCrops:()=>bags,takeBags(key,n){
  if(!(n>0)||n>bags[key])return false;
  bags[key]-=n;return true;
 }};
 const locked=createCampaign({cash:500});
 assert.equal(locked.process(farm,'corn'),0);assert.equal(locked.process(farm,'canola'),0);assert.equal(bags.canola,7);
 const g=createCampaign({cash:16,sold:24,tractor:true});
 assert.equal(g.process(farm,'corn'),6);assert.equal(g.process(farm,'corn'),2);assert.equal(g.process(farm,'corn'),0);
 assert.equal(g.process(farm,'canola'),6);assert.equal(g.process(farm,'canola'),1);
 assert.equal(g.grind(farm),6);assert.equal(g.deliverOrder(),0);
 assert.equal(g.state().flour,6);assert.deepEqual(g.state().goods,{cornmeal:8,oil:7});
 const resume=createCampaign(g.state());
 assert.equal(resume.sellProduct('oil'),77);assert.equal(resume.sellProduct('oil'),0);
 assert.equal(resume.sellProduct('cornmeal'),104);assert.equal(resume.state().flour,6);
 assert.equal(resume.state().sold,24);assert.equal(resume.sell(),48);
});

test('vehicle catalogue charges once only after first tractor and successful delivery',()=>{
 const result=createCampaign({cash:20000,tractor:true});
 const old=createCampaign({cash:20000});
 assert(!old.buyVehicle('raptor',()=>true));
 assert(CAMP_FLEET.raptor.price>3*CAMP_FLEET.plane.price);
 let cash=20000;
 for(const [id,spec] of Object.entries(CAMP_FLEET)){
  assert(!result.buyVehicle(id,()=>false));assert.equal(result.state().cash,cash);
  assert(result.buyVehicle(id,()=>true));cash-=spec.price;
  assert(!result.buyVehicle(id,()=>true));assert.equal(result.state().cash,cash);
  assert(createCampaign(result.state()).owns(id));
 }
 assert(!result.buyVehicle('__proto__',()=>true));
});
test('campaign truck loads real flour and credits delivery once through the shared haul',()=>{
 const g=createCampaign({cash:100,flour:24,tractor:true});
 assert(g.loadFlour(20));assert(!g.loadFlour(6));assert.equal(g.state().flour,4);
 assert.equal(g.receiveTruckFlour(20),160);assert.equal(g.state().cash,260);
});
test('career market sells raw crops and optional contracts consume exact products only once',()=>{
 const bags={wheat:9,corn:30,canola:28},farm={baggedCrops:()=>bags,takeBags(k,n){if(n>bags[k])return false;bags[k]-=n;return true;}};
 const locked=createCampaign();assert.equal(locked.sellRaw(farm,'wheat'),0);assert(!locked.acceptContract('corn1'));
 const g=createCampaign({tractor:true,cash:20});
 assert.equal(g.sellRaw(farm,'wheat'),36);assert.equal(g.sellRaw(farm,'wheat'),0);
 assert(g.acceptContract('corn1'));assert(!g.acceptContract('corn1'));assert.equal(g.deliverContract('corn1'),0);
 for(let i=0;i<5;i++)g.process(farm,'corn');
 assert.equal(g.deliverContract('corn1'),432);assert.equal(g.state().goods.cornmeal,6);
 const r=createCampaign(g.state());assert.equal(r.deliverContract('corn1'),0);assert.equal(r.state().contracts.corn1,'complete');assert.equal(r.state().cash,488);
});
