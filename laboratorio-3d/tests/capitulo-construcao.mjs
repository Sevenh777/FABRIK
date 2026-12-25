// Capítulo C03, posições guiadas e contadores de construção (Fase 06.4).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {trainingScript,forDevice} from '../training-script-001.js';
import {trainingTasks} from '../training-002.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../save-transfer-001.js';
import {createTraining} from '../training-engine-001.js';
import {portSide} from '../training-chapters-001.js';
import {guidedPlan,createGuide,positionRules} from '../guide-positions-001.js';

const make=state=>createFabrik3DCore({empty:true,size:192,state,roadPlanner:createVillageRoads});
const copy=x=>JSON.parse(JSON.stringify(x));
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const steps=trainingScript.steps;
const engine=(saved,n)=>createTraining({...trainingScript,saved,legacyIndex:n});
// Partida no fim de C02: fornalha comprada, 10 minérios, 8 carvões e 10 madeiras.
function ready(){const c=make();c.kit.furnace=1;c.inv.iron=10;c.inv.coal=8;c.inv.wood=10;return c;}
function screen(c){
 const guide=createGuide(),v={turn:0,selected:null,tool:'inspect',screen:null,visiting:false,near:false,mark:null,machine:null,stateRead:false,port:null,pending:null};
 const w={core:c,pan:true,zoom:true,get view(){return {...v,spot:c.grid.some(m=>m?.type==='furnace')?null:guide.get(c)?.furnace??null};}};
 return {w,v,guide};
}

test('C03 inteiro: cada etapa espera o resultado e termina com 6 ferros',()=>{
 let c=ready();let {w,v,guide}=screen(c);let t=engine(undefined,6);const spot=guide.get(c).furnace;
 const step=(id,change)=>{t.update(w);assert.equal(t.id,id);t.update(w);assert.equal(t.id,id,'não avança sozinha');change();};
 step('C03-01',()=>v.screen='build');
 step('C03-02',()=>{v.tool='furnace';v.screen=null;});
 step('C03-03',()=>{v.pending={type:'furnace',x:spot.x+1,z:spot.z,dir:(spot.dir+3)%4};t.update(w);assert.equal(t.id,'C03-03','fora da marca');v.pending.x=spot.x;});
 step('C03-04',()=>{v.port='in';t.update(w);assert.equal(t.id,'C03-04','a entrada não serve');assert.match(t.step.prompt(w).touch,/ENTRADA/);v.port='out';});
 step('C03-05',()=>v.pending.dir=spot.dir);
 step('C03-06',()=>{assert(c.build('furnace',spot.x,spot.z,spot.dir).ok);v.pending=null;});
 step('C03-07',()=>{assert.match(t.step.prompt(w),/Interagir|duas vezes/);v.screen='machine';v.machine='furnace';});
 step('C03-08',()=>{assert(c.feed(spot.x,spot.z,'iron',5));t.update(w);assert.equal(t.progress(w),5);assert.equal(t.id,'C03-08');c.feed(spot.x,spot.z,'iron',1);});
 // Sem carvão, a máquina parada mostra o motivo.
 for(let i=0;i<5;i++)c.tick();assert.equal(c.inspectAt(spot.x,spot.z).status,'Sem combustível');
 step('C03-09',()=>v.stateRead=true);
 step('C03-10',()=>{c.feed(spot.x,spot.z,'coal',1);c.tick();t.update(w);assert.equal(t.id,'C03-10','um carvão já queimando conta como um');c.feed(spot.x,spot.z,'coal',1);});
 // Recarregar no meio da espera não perde nem repete.
 c=make(copy(c.exportState()));w=Object.create(w,{core:{value:c}});t=engine(copy(t.save()),t.legacy);
 step('C03-11',()=>{for(let i=0;i<20&&!c.counters().produced.plate;i++)c.tick();});
 step('C03-12',()=>{v.screen=null;v.tool='hand';});
 step('C03-13',()=>{
  assert(c.collect(spot.x,spot.z).ok);const n=c.inv.plate;assert(n>0&&n<6);t.update(w);assert.equal(t.progress(w),n);
  c.inv.plate=0;t.update(w);assert.equal(t.progress(w),n,'gastar o ferro não volta a contagem');
  for(let i=0;i<60;i++)c.tick();assert(c.collect(spot.x,spot.z).ok);
 });
 t.update(w);assert.equal(t.id,'reservar-ferro');assert.equal(t.status('C03-13'),'done');
 assert.equal(c.counters().collected.plate,6);assert.equal(c.counters().built.furnace,1);
 assert.equal(c.inv.iron,4);assert.equal(c.inv.coal,6);assert.equal(c.getCash(),0,'nenhum dinheiro concedido');
});

test('fornalha em outro lugar vale; removê-la devolve o equipamento e a instrução',()=>{
 const c=ready(),{w,v,guide}=screen(c),t=engine(undefined,6),s=guide.get(c).furnace;
 let other;for(let r=2;r<9&&!other;r++)for(const [dx,dz] of dirs){const p={x:s.x+dx*r,z:s.z+dz*r};if(c.plan('furnace',p.x,p.z,0).ok){other=p;break;}}
 assert(c.build('furnace',other.x,other.z,0).ok);t.update(w);
 assert.equal(t.id,'C03-07');assert.equal(t.status('C03-03'),'known');
 assert(c.removeAt(other.x,other.z).ok);assert.equal(c.kit.furnace,1);
 assert.match(t.step.prompt(w).touch,/Produção → Fornalha/);
 assert.equal(c.counters().built.furnace,1,'remover não apaga o histórico');
 assert(v);
});

test('faltou material: a instrução diz o que falta e onde buscar',()=>{
 const c=ready(),{w,v,guide}=screen(c),s=guide.get(c).furnace;
 c.build('furnace',s.x,s.z,s.dir);c.inv.iron=0;c.inv.coal=0;Object.assign(v,{screen:'machine',machine:'furnace'});
 const by=id=>steps.find(s=>s.id===id);
 assert.equal(by('C03-08').prompt(w),'Falta minério de ferro · Feche e colete 6');assert.equal(by('C03-08').target(w),'iron');
 assert.match(by('C03-10').prompt(w),/Falta carvão/);assert.equal(by('C03-10').target(w),'coal');
 v.screen=null;v.tool='hand';
 assert.match(by('C03-11').prompt(w),/Falta minério: colete/);
 c.inv.iron=6;c.feed(s.x,s.z,'iron',6);assert.match(by('C03-13').prompt(w),/Falta combustível/);
 c.inv.coal=2;c.feed(s.x,s.z,'coal',2);c.tick();assert.equal(by('C03-13').prompt(w),'Aguarde mais ferro');
});

test('quem já fundiu e recolheu ferro passa direto por C03',()=>{
 const c=ready(),{w,guide}=screen(c),s=guide.get(c).furnace;
 c.build('furnace',s.x,s.z,s.dir);c.feed(s.x,s.z,'iron',10);c.feed(s.x,s.z,'coal',4);
 for(let i=0;i<150;i++){c.tick();c.collect(s.x,s.z);}
 const t=engine(undefined,6);t.update(w);assert.equal(t.id,'engrenagem');
});

test('textos de C03: as instruções variáveis também respeitam o dispositivo',()=>{
 const c=ready(),{w,v,guide}=screen(c),s=guide.get(c).furnace,texts=new Set();
 const read=()=>{for(const x of steps.filter(x=>x.chapter===3&&x.prompt))for(const d of ['touch','mouse','pad']){const text=forDevice(x.prompt(w),d);assert(text,x.id);texts.add(d+'|'+text);}};
 read();v.screen='build';read();v.screen=null;v.tool='furnace';read();
 for(const pending of [{type:'furnace',x:s.x+2,z:s.z,dir:0},{type:'furnace',x:s.x,z:s.z,dir:0}])for(const port of [null,'in']){Object.assign(v,{pending,port});read();}
 c.build('furnace',s.x,s.z,s.dir);v.pending=null;
 for(const tool of ['furnace','inspect','hand'])for(const at of [null,'machine','inventory']){Object.assign(v,{tool,screen:at,machine:at==='machine'?'furnace':null});read();}
 for(const text of texts){
  if(!text.startsWith('touch'))assert.doesNotMatch(text,/\btoques?\b(?! uma)|\bdedos?\b/i,text);
  if(text.startsWith('pad'))assert.doesNotMatch(text,/clique/i,text);
 }
 assert(texts.size>25);
});

test('portas: apontar a frente é a saída, atrás é a entrada, em toda direção',()=>{
 for(let dir=0;dir<4;dir++){
  const [dx,dz]=dirs[dir],p={x:10,z:10,dir},at=n=>({x:10+dx*n,z:10+dz*n});
  assert.equal(portSide(p,at(1)),'out');assert.equal(portSide(p,at(2)),'out');assert.equal(portSide(p,at(-1)),'in');
  assert.equal(portSide(p,at(0)),null);assert.equal(portSide(p,at(5)),null);
  assert.equal(portSide(p,{x:10+dz,z:10+dx}),null,'de lado');
 }
});

test('contadores de construção: tipos, esteiras e cópias; mover não conta',()=>{
 const c=ready(),p=guidedPlan(c);
 assert.deepEqual(c.counters().built,{});assert.equal(c.exportState().activity,undefined);
 const f=p.furnace;c.build('furnace',f.x,f.z,f.dir);c.inv.wood=c.inv.plate=10;
 assert(c.build('belt',f.x+dirs[f.dir][0],f.z+dirs[f.dir][1],f.dir).ok);
 assert(!c.build('furnace',f.x,f.z,0).ok);
 assert.deepEqual(c.counters().built,{furnace:1,belt:1});
 c.removeAt(f.x+dirs[f.dir][0],f.z+dirs[f.dir][1]);
 assert(c.rotateAt(f.x,f.z).ok);assert.deepEqual(c.counters().built,{furnace:1,belt:1});
 // Cópia em grupo e subterrânea contam; a cópia recusada, não.
 c.kit.furnace=2;let copied;
 for(let r=2;r<12&&!copied;r++)for(const [dx,dz] of dirs){const x=f.x+dx*r,z=f.z+dz*r;if(c.plan('furnace',x,z,0).ok&&c.copyGroup([c.idx(f.x,f.z)],dx*r,dz*r).ok){copied=true;break;}}
 assert(copied);assert.equal(c.counters().built.furnace,2);
 assert(!c.copyGroup([c.idx(f.x,f.z)],0,0).ok);assert.equal(c.counters().built.furnace,2);
 for(const k of Object.keys(c.C.tunnel))c.inv[k]=50;let dug;
 for(let i=0;i<c.grid.length&&!dug;i++)if(c.unlocked(i)){const q=c.coords(i);dug=c.buildTunnel(q,{x:q.x+3,z:q.z}).ok;}
 assert(dug);assert.equal(c.counters().built.tunnel,2);
 const again=make(copy(c.exportState()));assert.deepEqual(again.counters(),c.counters());
});

// Cada mapa é sorteado: a linha inteira é construída no núcleo e precisa vender ferro sozinha.
test('posições: em mapas novos, a linha sugerida funciona de ponta a ponta',()=>{
 let withRoute=0;
 for(let n=0;n<12;n++){
  const c=ready(),before=JSON.stringify(c.exportState()),p=guidedPlan(c);
  assert(p?.furnace,'sempre há lugar para a fornalha');
  assert.equal(JSON.stringify(c.exportState()),before,'calcular não altera a partida');
  c.kit.mine=1;c.inv.wood=c.inv.plate=300;c.inv.coal=100;
  const put=(type,q,dir)=>{const r=c.build(type,q.x,q.z,dir);assert(r.ok,type+': '+r.reason);};
  put('furnace',p.furnace,p.furnace.dir);
  if(!p.mine)continue;
  put('mine',p.mine,p.mine.dir);for(const q of p.feed)put('belt',q,p.mine.dir);
  assert(c.deposits.filter(d=>d.k==='iron').every(d=>d.cells.filter(i=>!c.grid[i]).length>=positionRules.freeOre||!d.cells.some(i=>c.grid[i])),'sobra jazida para coletar à mão');
  c.feed(p.mine.x,p.mine.z,'coal',20);c.feed(p.furnace.x,p.furnace.z,'coal',20);
  if(p.route){
   withRoute++;
   p.route.forEach((q,i)=>{
    const to=p.route[i+1];
    put('belt',q,dirs.findIndex(([dx,dz],d)=>to?q.x+dx===to.x&&q.z+dz===to.z:c.inspectAt(q.x+dx,q.z+dz)?.type==='shiplarge'&&c.canConnectInput(c.idx(q.x+dx,q.z+dz),d)));
   });
  }
  for(let i=0;i<600&&!(p.route?c.counters().sold.auto.plate:c.counters().produced.plate);i++)c.tick();
  assert(p.route?c.counters().sold.auto.plate:c.counters().produced.plate,'a linha produz');
 }
 assert(withRoute>=6);
});

test('posição fica fixa, é gravada e só muda se o lugar for ocupado',()=>{
 const c=ready(),g=createGuide(),a=g.get(c);
 for(let i=0;i<30;i++)c.tick();assert.equal(g.get(c),a);
 const loaded=createGuide(copy(g.save()));assert.deepEqual(loaded.get(make(copy(c.exportState()))),a);
 for(const bad of [7,{},[],{furnace:{x:'1',z:2,dir:0}},{...copy(a),feed:null},{...copy(a),furnace:{x:9999,z:0,dir:0}},{...copy(a),mine:{x:1}}])assert(createGuide(bad).get(c)?.furnace,JSON.stringify(bad).slice(0,40));
 c.inv.wood=20;assert(c.build('storage',a.furnace.x,a.furnace.z,0).ok);
 const b=g.get(c);assert(b.furnace.x!==a.furnace.x||b.furnace.z!==a.furnace.z);assert.equal(g.get(c),b);
 g.reset();assert.equal(g.save(),undefined);
});

test('arquivo de save: a posição escolhida e os contadores sobrevivem à exportação',()=>{
 const c=ready(),g=createGuide(),a=g.get(c),t=engine(undefined,6);c.build('furnace',a.furnace.x,a.furnace.z,a.furnace.dir);
 const state={schema:1,savedAt:1,core:c.exportState(),trainingStep:t.legacy,training:{...t.save(),plan:g.save()},trainingPan:true,trainingZoom:true,camera:{position:[110,20,110],target:[96,0,96]}};
 const r=parseSaveFile(serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.110'})),{trainingTaskCount:trainingTasks.length,createCore:createFabrik3DCore});
 assert(r.ok,r.error);assert.deepEqual(r.file.state.training,state.training);assert.deepEqual(make(r.file.state.core).counters().built,{furnace:1});
 assert.equal(engine(r.file.state.training,6).id,t.id,'o campo extra não invalida o progresso');
});

test('mineradora já construída: a fornalha é alinhada a ela',()=>{
 const c=ready(),a=guidedPlan(c);if(!a.mine)return;
 c.kit.mine=1;assert(c.build('mine',a.mine.x,a.mine.z,a.mine.dir).ok);
 const b=guidedPlan(c);assert.equal(b.mine.x,a.mine.x);assert.equal(b.mine.z,a.mine.z);assert.deepEqual(b.furnace,a.furnace);
});
