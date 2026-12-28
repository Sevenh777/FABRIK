// Valores de referência da economia, gerados pelo código anterior à centralização
// dos parâmetros (commit 370dc2a). Ao rebalancear de propósito, atualize a tabela.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {itemPrices,machinePrices,marketRules} from '../economy-001.js';
import {createVillageRoads} from '../village-roads-001.js';

// produto, preço-base, preço de compra sem pressão
const REFERENCE=`
gasoline 6 24, wood 2 5, stone 2 5, coal 3 8, charcoal 4 16, copper 4 10, iron 3 8, plate 7 28,
cuplate 11 44, brick 6 24, gear 22 44, wire 7 28, plank 3 12, crate 14 56, gravel 3 12, sheet 13 52,
limestone 2 5, crushed 7 28, pig 29 116, steel 46 276, bar 36 216, steelwire 29 174, bolt 12 72, slag 2 8,
cusheet 15 60, steelsheet 36 216, housing 28 168, motor 125 750, dri 28 168, limepowder 2 8, quicklime 7 28,
sand 5 20, glass 20 80, beam 85 510, nail 5 20, staple 6 24, rivet 8 32, nut 12 48, washer 6 24,
spring 20 80, steelpipe 85 510, copperpipe 21 126, terminal 5 20, bearing 90 540, coil 35 210,
pallet 60 240, reinforcedcrate 62 372, structure 250 1500, woodbeam 7 28, plywood 16 64, woodpanel 27 108,
woodspool 35 140, industrialcrate 52 208, shaft 85 510, piston 85 510, industrialvalve 190 1140,
chassis 950 5700, dieselengine 1800 10800, truckcab 1200 7200, oil 8 32, rubber 45 180, plastic 45 180, scrap 6 24,
motoFrame 728 4368, compactEngine 538 3228, tire 169 1014, wheel 203 1218, suspension 263 1578,
gearbox 285 1710, fuelTank 242 1452, compactBattery 129 774, wiringKit 197 1182, dronePropeller 113 678,
droneMotor 245 1470, droneFrame 303 1818, circuitBoard 130 780, controlModule 343 2058,
cameraModule 244 1464, mechanicalKit 4 24, electricalKit 46 460, advancedKit 80 800, dr01 3064 18384, droneStation 2800 16800, mine 45 270, forest 45 270, belt 10 60,
split 35 210, merge 35 210, furnace 15 90, assembler 95 570, workshop 4800 28800, storage 10 60, saw 45 270,
crusher 50 300, blast 240 1440, steelworks 260 1560, rolling 180 1080, drawing 150 900, forming 150 900,
warehouse 300 1800, silo 500 3000, smartwarehouse 1400 8400, inserter 30 180, longinserter 55 330, generator 350 2100,
pole 35 210, battery 300 3000, solar 400 4000, steelpole 420 2520,
substation 1100 11000, advgenerator 1700 17000, advbattery 1500 15000, tunnel 20 120, pump 220 2200, pipe 12 72, tank 100 600, industrialtank 600 3600,
oilrig 1800 10800, refinery 4500 27000, reactor 1200 7200, underpipe 24 144, electrolyzer 650 6500,
hydrogenfurnace 850 8500, vent 65 390, fabricator 300 3000, laboratory 900 9000,
maintenance1 1200 12000, maintenance2 3600 36000, maintenance3 5000 50000, electricfurnace 260 2600, electricblast 380 3800,
electricsteelworks 400 4000, electricrolling 320 3200, electricdrawing 290 2900, electricforming 290 2900,
electricassembler 235 2350, electricsaw 185 1850, electriccrusher 190 1900, electricmine 185 1850,
electricforest 185 1850`.trim().split(/,\s+/).map(row=>{const [k,base,buy]=row.split(' ');return [k,+base,+buy];});
const world=state=>createFabrik3DCore({progression:false,size:192,empty:true,state});

test('todos os preços-base e de compra são os de referência',()=>{
 const c=createFabrik3DCore({progression:false,empty:true});
 const now=[...new Set([...Object.keys(c.I),...c.TYPES])].map(k=>{const m=c.marketInfo(k);return [k,m.base,m.buyBase];});
 assert.deepEqual(now,REFERENCE);
});

test('o módulo não tem preços ou capacidades de produtos inexistentes',()=>{
 const c=createFabrik3DCore({progression:false,empty:true});
 for(const k of [...Object.keys(itemPrices),...Object.keys(marketRules.capacities)])assert(c.I[k],k);
 for(const k of Object.keys(machinePrices))assert(c.C[k],k);
});

test('preço das regiões por distância e quantidade comprada',()=>{
 const prices=[1,2,4,8].map(n=>{
  const s=world().exportState();
  s.regions=s.regions.map((_,i)=>[4,1,3,5,7,0,2,6].slice(0,n).includes(i));
  const c=world(s);return [0,1,2,8].map(c.regionPrice);
 });
 assert.deepEqual(prices,[[1500,2000,2500,3500],[2300,3000,3800,5300],[5100,6800,8400,11800],[25600,34200,42700,59800]]);
});

function scenario(){
 const m=createFabrik3DCore({progression:false,empty:true}),out=[];
 Object.assign(m.inv,{wood:500,plate:900,beam:300,motor:60,crate:200});
 for(const [k,n] of [['wood',500],['plate',900],['beam',300],['motor',60],['crate',200]])m.sell(k,n);
 m.tick();out.push(m.getCash());
 for(const [k,n] of [['wood',40],['belt',30],['furnace',5],['gear',10],['motor',1]]){out.push(m.buyPrice(k,n));assert(m.buy(k,n),k);}
 for(const until of [100,1500,9500]){while(m.getClock()<until)m.tick();
  for(const k of ['wood','plate','beam','motor','crate'])out.push(m.sellPrice(k));out.push(m.buyPrice('belt',30));}
 return out;
}
test('venda, pressão de compra e recuperação do mercado',()=>{
 assert.deepEqual(scenario(),[35904,248,2334,541,484,750,1,4,69,100,13,2988,2,7,100,121,13,2334,2,8,120,110,16,2334]);
});

test('recompensa de encomendas novas e do primeiro pedido',()=>{
 const base=Object.fromEntries(REFERENCE);
 const c=createFabrik3DCore({specialContracts:[],progression:false,size:192,empty:true,roadPlanner:createVillageRoads});
 const o=c.lumberOrder();
 assert.equal(o.reward,Math.ceil(base[o.product]*o.quantity*1.8));
 const p=createFabrik3DCore({progression:false,size:192,roadPlanner:createVillageRoads}).firstTimberOrder();
 assert.deepEqual([p.product,p.quantity,p.reward,p.gain],['plank',10,60,3]);
});

test('limites do mercado aceitos no save continuam os mesmos',()=>{
 const load=change=>{const s=createFabrik3DCore({progression:false,empty:true}).exportState();change(s.market);return createFabrik3DCore({empty:true,state:s}).exportState().market;};
 for(const v of [.25,1.6])assert.equal(load(m=>{m.multipliers.wood=v;}).multipliers.wood,v);
 assert.equal(load(m=>{m.retail.wood=2;}).retail.wood,2);
 for(const v of [.249,1.601])assert.throws(()=>load(m=>{m.multipliers.wood=v;}),/inválid/i);
 assert.throws(()=>load(m=>{m.retail.wood=2.001;}),/inválida/i);
});
