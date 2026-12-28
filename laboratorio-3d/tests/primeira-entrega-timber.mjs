import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {introTimberLane,introTimberLesson} from '../training-timber-intro-001.js';
import {tutorialPorts,guideTutorialPorts} from '../training-ports-001.js';
import {trainingTasks} from '../training-002.js';
const options={progression:false,empty:true,size:192,roadPlanner:(w,s)=>createVillageRoads(w,s)};
const tick=(c,n)=>{while(n--)c.tick();};
function harvest(c,k,n){
 const i=c.deposits.find(d=>d.k===k&&d.n&&d.cells.some(i=>c.unlocked(i)&&!c.grid[i])).cells.find(i=>c.unlocked(i)&&!c.grid[i]);
 const {x,z}=c.coords(i);for(let j=0;j<n;j++)assert(c.collect(x,z).ok);
}
test('primeira encomenda: 10 tábuas por esteira, terreno bloqueado, save parcial e pagamento único',()=>{
 let c=createFabrik3DCore(options);
 const normal=c.lumberOrder(),o=c.firstTimberOrder();
 assert.equal(o.quantity,10);
 assert.equal(c.getCash(),0);assert.equal(normal.locked,true);
 const accepted=c.getClock();assert(!c.acceptLumberOrder());assert(c.acceptFirstTimberOrder());assert(!c.acceptFirstTimberOrder());
 const {x,z,dir,path}=introTimberLane(c,o);
 harvest(c,'wood',15);harvest(c,'iron',8);harvest(c,'coal',4);harvest(c,'stone',5);
 for(let j=0;j<5;j++)assert(c.craftCatalog('plank'));
 c.kit.furnace=1;
 const f=c.grid.findIndex((_,i)=>{const q=c.coords(i);return !path.some(p=>p.x===q.x&&p.z===q.z)&&c.plan('furnace',q.x,q.z).ok;});
 const at=c.coords(f);assert(c.build('furnace',at.x,at.z).ok);assert(c.feed(at.x,at.z,'iron',4));assert(c.feed(at.x,at.z,'coal',2));tick(c,150);assert(c.collect(at.x,at.z).ok);
 assert.equal(introTimberLesson(c).build,'storage');
 assert(c.build('storage',x,z,dir).ok);assert.equal(introTimberLesson(c).build,'belt');
 assert.equal(c.buildBeltPath(path,dir).built,2);
 assert(c.setStorageExport(x,z,true));assert.equal(c.transferStorage(x,z,'plank',10),10);
 assert(c.setSalesPaused(true,o.index)); // This contract is independent of market sales.
 for(let i=0;i<150&&c.firstTimberOrder().delivered<4;i++)c.tick();
 assert.equal(c.firstTimberOrder().delivered,4);assert.equal(c.getCash(),0);assert.equal(c.contractHistory('timber').total,0);
 assert.equal(trainingTasks[19][2](c),0);
 c=createFabrik3DCore({...options,state:c.exportState()});
 assert.equal(c.firstTimberOrder().delivered,4);
 tick(c,160);assert.equal(c.getCash(),60);assert.equal(c.lumberOrder().locked,true);
 assert.equal(c.lumberOrder().rep,3);assert.equal(c.lumberOrder().serial,normal.serial);assert.equal(c.lumberOrder().completed,0);
 assert.equal(trainingTasks[19][2](c),1);
 assert.equal(c.inv.plank,0);assert(!c.acceptFirstTimberOrder());tick(c,100);assert.equal(c.getCash(),60);
 const a=createFabrik3DCore({...options,state:c.exportState()});assert.equal(a.firstTimberOrder().completed,true);
 const s=createFabrik3DCore({...options,state:c.exportState(),sandbox:true});
 assert.equal(s.firstTimberOrder(),null);assert(!s.acceptFirstTimberOrder());
 for(const change of [{delivered:11},{at:'x'},{end:-1}]){const bad=c.exportState();Object.assign(bad.timberIntro,change);assert.throws(()=>createFabrik3DCore({...options,state:bad}));}
 // Histórico: um registro só, que sobrevive ao save e não conta como encomenda da empresa.
 const h=a.contractHistory('timber'),[r]=h.records;
 assert.deepEqual([h.total,h.earlier,r.quantity,r.delivered,r.paid,r.rep,r.result,r.accepted],[1,0,10,10,60,3,'done',accepted]);
 assert(r.ended>accepted&&r.ended<=a.getClock());assert.equal(s.contractHistory('timber'),null);
 // Saves antigos: concluído sem datas. Fica depois dos registros da empresa.
 const old=c.exportState();old.timberIntro={delivered:10};
 const yard=old.grid.find(m=>m?.type==='lumberyard').company;yard.history=[{id:++yard.serial,product:'crate',quantity:20,reward:9,delivered:20,end:1,result:'done'}];
 const o2=createFabrik3DCore({...options,state:old});assert.deepEqual(o2.exportState().timberIntro,{delivered:10});
 assert.deepEqual(o2.contractHistory('timber').records.map(r=>[r.product,r.accepted,r.ended]),[['crate',null,1],['plank',null,null]]);
 assert.deepEqual(o2.contractHistory('timber').products,['plank','crate']);
});
test('indicadores usam a saída do depósito e o lado exato da entrada da expedição',()=>{
 const c=createFabrik3DCore({...options,sandbox:true}),o={index:c.grid.findIndex((q,i)=>q?.type==='shiplarge'&&c.regionAt(i)?.id===4),product:'plank'};
 const {x,z,dir,path}=introTimberLane(c,o);
 assert(c.build('storage',x,z,dir).ok);
 const [a,b]=guideTutorialPorts(c,path);
 assert.deepEqual(a,{x,z,d:dir,kind:'out'});
 const end=path.at(-1);
 assert.deepEqual(b,{...end,d:(dir+2)%4,kind:'in'});
 assert(tutorialPorts(c,{x,z}).some(q=>q.kind==='in'));
 assert(tutorialPorts(c,end).some(q=>q.kind==='in'));
 c.rotateAt(x,z);
 assert(!guideTutorialPorts(c,path).some(q=>q.kind==='out'));
});
