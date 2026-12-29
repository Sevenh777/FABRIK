// Capítulo C04: linha mineradora → fornalha → Expedição e plano B com depósito (Fase 06.5).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {trainingScript,forDevice} from '../training-script-001.js';
import {trainingTasks} from '../training-002.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../save-transfer-001.js';
import {createTraining} from '../training-engine-001.js';
import {createGuide,guidedPlan} from '../guide-positions-001.js';
import {createLines,follow,lineNeeds,lineTrouble} from '../training-lines-001.js';
import {guideLine,guidePhase} from '../training-belt-001.js';
import {lesson} from '../training-logistics-001.js';

const make=state=>createFabrik3DCore({empty:true,size:192,state,roadPlanner:createVillageRoads});
const copy=x=>JSON.parse(JSON.stringify(x));
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const steps=trainingScript.steps,by=id=>steps.find(s=>s.id===id);
const engine=(saved,n)=>createTraining({...trainingScript,saved,legacyIndex:n});
const said=(s,w)=>{const p=s.prompt(w);return forDevice(p,'touch');};
const ticks=(c,n,until=()=>false)=>{for(let i=0;i<n&&!until();i++)c.tick();};

// Partida no fim de C03: fornalha na marca. Procura um mapa com ou sem rota até a Expedição.
function ready(route=true){
 for(let n=0;n<400;n++){
  const c=make(),guide=createGuide(),plan=guide.get(c);if(!plan?.mine||!(plan.route?.length>=8))continue;
  c.kit.furnace=1;assert(c.build('furnace',plan.furnace.x,plan.furnace.z,plan.furnace.dir).ok);
  if(!route)wall(c);
  const s=screen(c,guide,plan);
  // A cerca pode sobrar aberta ou cobrir a jazida: procura outro mapa.
  if(route||!s.L().route&&s.L().spot&&s.L().place)return s;
 }
 throw Error('nenhum mapa');
}
// Cerca a Expedição com divisores para forçar o plano B em qualquer mapa.
function wall(c){
 const s=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===4),p=c.coords(s);
 c.kit.split=400;
 for(let z=-4;z<=8;z++)for(let x=-4;x<=8;x++)if(c.plan('split',p.x+x,p.z+z,0,false,-2).ok)assert(c.build('split',p.x+x,p.z+z,0).ok);
 c.kit.split=0;
}
function screen(c,guide=createGuide(),plan=guide.get(c)){
 const lines=createLines(guide),v={turn:0,selected:null,tool:'inspect',screen:null,visiting:false,near:false,mark:null,machine:null,stateRead:false,port:null,pending:null,start:null};
 const w={core:c,pan:true,zoom:true,get view(){const l=lines.get(c);return {...v,lines:l,spot:c.grid.some(m=>m?.type==='mine')?l.store?null:l.place:l.spot};}};
 const at=c.companySpot('ferrum');
 return {c,w,v,guide,plan,F:plan&&{x:plan.furnace.x,z:plan.furnace.z},L:()=>lines.get(c),shop:{x:at.x,z:at.z}};
}
const near=(c,p)=>{for(let z=-12;z<13;z++)for(let x=-12;x<13;x++){const q={x:Math.floor(p.x)+x,z:Math.floor(p.z)+z};if(c.companyTrade('ferrum',q)?.near)return q;}};
const start=(s,n=11)=>{const t=engine(undefined,n);t.update(s.w);return t;};
// Cada etapa espera o resultado e não avança sozinha.
const stepper=(t,w)=>(id,change)=>{t.update(w);assert.equal(t.id,id);t.update(w);assert.equal(t.id,id,'não avança sozinha');assert(said(t.step,w).length>3,id);change();};
const reload=(s,t)=>{
 const state={schema:1,savedAt:1,core:s.c.exportState(),trainingStep:t.legacy,trainingPan:true,trainingZoom:true,training:{...t.save(),plan:s.guide.save()},camera:{position:[110,20,110],target:[96,0,96]}};
 const r=parseSaveFile(serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.112'})),{trainingTaskCount:trainingTasks.length,createCore:createFabrik3DCore});
 assert(r.ok,r.error);
 const next=screen(make(copy(r.file.state.core)),createGuide(r.file.state.training.plan),s.plan);
 return [next,engine(r.file.state.training,r.file.state.trainingStep)];
};

test('C04 inteiro pela rota principal: compra, linha, diagnóstico e primeira venda automática',()=>{
 let s=ready(),t=start(s);let {c,w,v,F,L}=s,step=stepper(t,w);const shop=near(c,s.shop),price=c.companyPrice('ferrum','mine',1);
 step('C04-01',()=>{c.inv.iron=16;t.update(w);assert.equal(t.id,'C04-01','falta o carvão');assert.match(said(t.step,w),/carvão/);c.inv.coal=4;});
 step('C04-02',()=>{
  assert(c.feed(F.x,F.z,'iron',16));c.feed(F.x,F.z,'coal',4);
  ticks(c,400,()=>{if((c.grid[c.idx(F.x,F.z)].out.plate||0)>=4)c.collect(F.x,F.z);return (c.counters().produced.plate||0)>=16;});c.collect(F.x,F.z);
  assert.equal(c.inv.plate,16);
 });
 // Vender minério não conta: a etapa pede o ferro pronto.
 step('C04-03',()=>{c.inv.iron=2;assert(c.sellToCompany('ferrum','iron',2,shop).ok);ticks(c,2);t.update(w);assert.equal(t.id,'C04-03');assert(c.sellToCompany('ferrum','plate',10,shop).ok);ticks(c,2);});
 step('C04-04',()=>{
  assert.match(said(t.step,w),new RegExp('Faltam R\\$ '+(price-c.getCash())));
  for(let i=0;i<60&&c.getCash()<price;i++){c.inv.plate+=8;c.sellToCompany('ferrum','plate',8,shop);ticks(c,40);}
 });
 step('C04-05',()=>{const cash=c.getCash();assert(c.buyFromCompany('ferrum','mine',1,shop).ok);assert(c.getCash()<cash);});
 step('C04-06',()=>{
  const p=w.view.spot;assert.deepEqual([p.x,p.z,p.dir],[s.plan.mine.x,s.plan.mine.z,s.plan.mine.dir],'mantém a mineradora planejada em C03');
  v.tool='mine';assert.match(said(t.step,w),/posição marcada/);
  v.pending={type:'mine',x:p.x,z:p.z,dir:(p.dir+1)%4,reason:null};assert.match(said(t.step,w),/Girar/);v.pending.dir=p.dir;assert.match(said(t.step,w),/Construir/);
  assert(c.build('mine',p.x,p.z,p.dir).ok);v.pending=null;v.tool='inspect';
 });
 const M=c.coords(L().miner);
 step('C04-07',()=>{c.inv.coal=60;v.screen='machine';v.machine='mine';c.feed(M.x,M.z,'coal',10);t.update(w);assert.equal(t.id,'C04-07','painel aberto: ainda cabe o resto');c.feed(M.x,M.z,'coal',10);v.screen=null;});
 step('C04-08',()=>{c.inv.plate=0;c.inv.wood=0;v.tool='belt';t.update(w);assert.equal(t.id,'C04-08','sem material não há o que construir');assert.match(said(t.step,w),/Falta 3 × madeira e 3 × ferro/);assert.equal(t.step.target(w),'wood');c.inv.plate=c.inv.wood=3;});
 const link=guideLine(c,L().feed);assert.equal(link.path.length,5);
 step('C04-09',()=>{assert.equal(c.grid[c.idx(link.source.x,link.source.z)].type==='part'||c.idx(link.source.x,link.source.z)===L().miner,true);assert.match(guidePhase(c,link,[]).text,/1 na mineradora/);v.start='feed';});
 step('C04-10',()=>{assert.match(guidePhase(c,link,[link.source]).text,/2 na fornalha/);assert(guidePhase(c,link,link.path).confirm);assert(c.buildBeltPath(link.path,0).ok);v.start=null;v.tool='inspect';});
 // Recarregar no meio da linha não perde nem repete.
 [s,t]=reload(s,t);({c,w,v,F,L}=s);step=stepper(t,w);
 c.inv.coal=40;const f=()=>c.grid[c.idx(F.x,F.z)];
 step('C04-11',()=>{c.feed(F.x,F.z,'coal',20);});
 step('C04-12',()=>ticks(c,200,()=>c.tutorialStatus().ironDelivered));
 step('C04-13',()=>{
  assert.match(said(t.step,w),/Espere sem recolher/);ticks(c,400,()=>f().status==='Saída bloqueada');assert.equal(f().status,'Saída bloqueada');
  assert.match(said(t.step,w),/parou\. Toque duas vezes na fornalha/);v.screen='machine';v.machine='furnace';assert.match(said(t.step,w),/Estado/);v.stateRead=true;t.update(w);v.stateRead=false;v.screen=null;
 });
c.inv.plate=c.inv.wood=0;
 // Depósito na saída da fornalha: a marca, a madeira que falta e o lado virado.
 let D,q;const depot=()=>c.storageInfo(q.x,q.z);
 step('C04-22',()=>{
  const h=L().hub,out=c.coords(L().furnace);assert.equal(Math.abs(h.x-out.x)+Math.abs(h.z-out.z),1,'encostado na fornalha');
  assert.match(said(t.step,w),/madeira · 0\/4/);assert.equal(t.step.target(w),'wood');c.inv.wood=4;v.tool='storage';assert.match(said(t.step,w),/saída da fornalha|marca/);
  const back=dirs.findIndex(([x,z])=>h.x+x===out.x&&h.z+z===out.z);assert(c.build('storage',h.x,h.z,back).ok);t.update(w);assert.equal(t.id,'C04-22','virado para o lado errado não basta');v.tool='inspect';
  assert.match(said(t.step,w),/Girar/);assert(L().hub.turn);while(c.grid[c.idx(h.x,h.z)].dir!==h.dir)c.rotateAt(h.x,h.z);
  D=L().sale.depot;q=c.coords(D);assert.deepEqual([q.x,q.z],[h.x,h.z]);
 });
 const need=lineNeeds(c,L().sale);assert(need.cells>0&&need.plate===need.cells);assert.equal(t.status('C04-14'),'locked');
 step('C04-15',()=>{assert.equal(t.goal(w),need.wood);c.inv.wood=need.wood;});
 assert.equal(t.status('C04-14'),'off','com o depósito, ninguém recolhe na fornalha');
 step('C04-23',()=>{
  c.inv.plate=0;assert.equal(t.goal(w),need.plate);c.feed(F.x,F.z,'coal',20);const m=c.coords(L().miner);c.inv.coal=40;c.feed(m.x,m.z,'coal',20);
  if((depot().stock.plate||0)<Math.min(5,need.plate))assert.match(said(t.step,w),/Aguarde o ferro encher|Fornalha|Mineradora/);
  ticks(c,3000,()=>(depot().stock.plate||0)>=need.plate);assert.match(said(t.step,w),/depósito/);v.screen='machine';v.machine='storage';v.open=D;v.visiting=true;v.position=q;assert.match(said(t.step,w),/Retirar/);
  assert.equal(c.transferStorage(q.x,q.z,'plate',need.plate,true),need.plate);Object.assign(v,{screen:null,open:null,visiting:false,position:null});
 });
 // Em trechos: a linha continua de onde parou.
 step('C04-16',()=>{
  // Para num ponto sem curva, onde a última esteira já aponta para a seguinte.
  const all=L().sale.path,k=all.findIndex((p,i)=>i>1&&i<all.length-2&&p.x*2===all[i-1].x+all[i+1].x&&p.z*2===all[i-1].z+all[i+1].z);
  v.tool='belt';assert(k>1);assert(c.buildBeltPath(all.slice(0,k+1),0).ok);t.update(w);assert.equal(t.id,'C04-16','trecho incompleto não basta');
  const rest=L().sale;assert.equal(rest.path.length,all.length);assert.equal(lineNeeds(c,rest).cells,need.cells-k);
  assert.equal(guidePhase(c,guideLine(c,rest),[rest.path[k]]).label,'2 · Entrada','pode recomeçar da última esteira');
  assert(c.buildBeltPath(rest.path,0).ok);v.tool='inspect';
 });
 step('C04-24',()=>{
  Object.assign(v,{screen:'machine',machine:'storage',open:D,visiting:true,position:q});assert.match(said(t.step,w),/escolha 20/);assert.deepEqual(t.step.focus(w),['[data-keep="20"]']);
  assert(c.setStorageKeep(q.x,q.z,20));t.update(w);assert.equal(t.progress(w),1);assert.match(said(t.step,w),/Saída automática/);assert.deepEqual(t.step.focus(w),['[data-export]']);
  assert(c.setStorageExport(q.x,q.z,true));Object.assign(v,{screen:null,open:null,visiting:false,position:null});
 });
 t.update(w);assert.equal(t.id,'C04-17');if((depot().stock.plate||0)<20)assert.match(said(t.step,w),/guarda os primeiros 20|Aguarde/);
 const cash=c.getCash(),ship=()=>c.grid[L().ship];
 step('C04-17',()=>{ticks(c,2500,()=>c.counters().sold.auto.plate);assert(ship().revenue>0);assert.equal(c.getCash()-cash,ship().revenue,'o pagamento entrou no saldo');assert(depot().stock.plate>=20,'a reserva fica');});
 // Com carvão de sobra a etapa seria reconhecida direto.
 for(const k of ['miner','furnace'])c.grid[L()[k]].buf.coal=2;
 step('C04-18',()=>{c.inv.coal=60;const m=c.coords(L().miner);c.feed(m.x,m.z,'coal',20);t.update(w);if(t.id==='C04-18')c.feed(F.x,F.z,'coal',20);});
 t.update(w);assert.equal(t.id,'C05-01');
 for(const k of ['C04-19','C04-20','C04-21'])assert.equal(t.status(k),'off');
});

test('plano B: sem rota até a Expedição, depósito, retirada e venda',()=>{
 let s=ready(false),t=start(s,14);let {c,w,v,F,L}=s;const shop=near(c,s.shop);
 assert.equal(L().route,false);
 c.kit.mine=1;const p=w.view.spot;assert(c.build('mine',p.x,p.z,p.dir).ok);
 Object.assign(c.inv,{wood:40,plate:40,coal:80});c.feed(p.x,p.z,'coal',20);c.feed(F.x,F.z,'coal',20);
 assert(c.buildBeltPath(L().feed.path,0).ok);ticks(c,400,()=>c.grid[c.idx(F.x,F.z)].status==='Saída bloqueada');v.stateRead=true;
 t.update(w);v.stateRead=false;assert.equal(t.id,'C04-19');for(const k of ['C04-22','C04-14','C04-15','C04-23','C04-16','C04-24','C04-17'])assert.equal(t.status(k),'off');
 [s,t]=reload(s,t);({c,w,v,F,L}=s);const step=stepper(t,w);
 step('C04-19',()=>{
  c.inv.wood=0;assert.match(said(t.step,w),/madeira · 0\/4/);c.inv.wood=20;v.tool='storage';assert.match(said(t.step,w),/posição marcada/);
  const d=L().place;assert(d);assert(c.build('storage',d.x,d.z,d.dir).ok);v.tool='inspect';
 });
 step('C04-20',()=>{const l=L().store;assert(l.path&&!l.linked);assert(c.buildBeltPath(l.path,0).ok);t.update(w);assert.equal(t.id,'C04-20','espera o ferro chegar');assert.match(said(t.step,w),/a caminho/);
  ticks(c,300,()=>c.grid[L().store.target].stock.plate);});
 step('C04-21',()=>{
  const d=c.coords(L().store.target);
  c.inv.plate=0;ticks(c,200);assert.match(said(t.step,w),/duas vezes no depósito/);
  v.visiting=true;assert.match(said(t.step,w),/Interagir/);v.screen='machine';v.open=L().store.target;assert.match(said(t.step,w),/Retirar material/);
  const n=c.transferStorage(d.x,d.z,'plate',5,true,{position:d});assert(n>0);t.update(w);assert.equal(t.id,'C04-21','retirar não é vender');
  assert.match(said(t.step,w),/Retirar material/);v.taken=true;v.screen=null;assert.match(said(t.step,w),/FERRUM/,'com ferro retirado, a instrução passa à venda');
  v.visiting=v.near=true;v.screen='ferrum';assert.match(said(t.step,w),/Vender/);assert(c.sellToCompany('ferrum','plate',n,shop).ok);ticks(c,2);v.visiting=false;v.screen=null;
 });
 for(const k of ['miner','furnace'])c.grid[L()[k]].buf.coal=2;c.inv.coal=80;
 step('C04-18',()=>{const m=c.coords(L().miner);c.feed(m.x,m.z,'coal',20);c.feed(F.x,F.z,'coal',20);});
 t.update(w);assert.equal(t.id,'C05-01');
});

test('plano B começado continua valendo se o caminho abrir depois',()=>{
 const s=ready(false),{c,w}=s,t=start(s,18);assert.equal(t.id,'C04-19');
 c.grid.forEach((m,i)=>{if(m?.type==='split'){const p=c.coords(i);c.removeAt(p.x,p.z);}});
 assert(s.L().route);t.update(w);assert.equal(t.id,'C04-19');assert(s.L().place);
});

// Linha principal pronta, para quebrar de várias maneiras.
function running(){
 const s=ready(),{c,F,L}=s;Object.assign(c.inv,{wood:200,plate:200,coal:80});c.kit.mine=1;
 const p=L().spot;assert(c.build('mine',p.x,p.z,p.dir).ok);
 for(const k of ['feed','sale'])assert(c.buildBeltPath(L()[k].path,0).ok);
 return {...s,M:{x:p.x,z:p.z},F};
}
test('diagnóstico: cada causa de parada tem instrução e alvo próprios',()=>{
 const s=running(),{c,F,M,L}=s,why=(k='sale')=>lineTrouble(c,L(),k);
 assert.match(why().text,/Mineradora sem combustível/);assert.deepEqual(why().at,M);
 c.feed(M.x,M.z,'coal',20);assert.match(why().text,/Fornalha sem combustível/);assert.equal(why().machine,'furnace');
 c.feed(F.x,F.z,'coal',20);assert.equal(why(),null);
 const ship=c.coords(L().ship);assert(ship&&c.setSalesPaused(true,L().ship));assert.match(why().text,/Vendas pausadas/);c.setSalesPaused(false,L().ship);assert.equal(why(),null);
 // Esteira removida no meio: a linha volta a pedir só a célula que falta.
 const feed=L().feed.path,mid=feed[2];assert(c.removeAt(mid.x,mid.z).ok);
 assert.match(why('feed').text,/complete as esteiras/);assert.equal(lineNeeds(c,L().feed).cells,1);
 assert(c.buildBeltPath(L().feed.path,0).ok);assert.equal(why(),null);
 // Vários trechos soltos: aproveita o que já existe adiante.
 const sale=L().sale.path,gone=[sale[2],sale[3]].filter(p=>c.grid[c.idx(p.x,p.z)]?.type==='belt');for(const p of gone)c.removeAt(p.x,p.z);
 assert.equal(lineNeeds(c,L().sale).cells,gone.length);assert(c.buildBeltPath(L().sale.path,0).ok);assert(L().sale.linked);
 // Esteira virada ao contrário: aponta a célula errada.
 c.removeAt(mid.x,mid.z);const back=(L().feed&&c.grid[c.idx(feed[1].x,feed[1].z)].dir+2)%4;assert(c.build('belt',mid.x,mid.z,back).ok);
 assert(L().feed.bad&&!L().feed.linked);assert.match(why('feed').text,/virada/);
 // Máquina recolhida.
 c.removeAt(mid.x,mid.z);assert(c.removeAt(F.x,F.z).ok);assert.match(why().text,/Falta a fornalha/);assert(L().route,'sem fornalha o plano B não é decidido');
});

test('mineradora fora da marca ou removida: aceita o que alcança e recalcula o resto',()=>{
 const s=ready(),{c,w,F,L}=s,t=start(s,14);c.kit.mine=1;assert.equal(t.id,'C04-06');
 const first=L().spot;let other;
 for(let z=-4;z<5&&!other;z++)for(let x=-4;x<5&&!other;x++)for(let d=0;d<4&&!other;d++){
  if(x===0&&z===0&&d===first.dir)continue;const q=c.plan('mine',first.x+x,first.z+z,d,false,-2);
  if(!q.ok||c.deposits[q.depositId].k!=='iron')continue;
  assert(c.build('mine',first.x+x,first.z+z,d).ok);if(L().feed?.path)other=true;else {assert.match(said(by('C04-06'),w),/não alcança/);c.removeAt(first.x+x,first.z+z);}
 }
 assert(other);t.update(w);assert.equal(t.id,'C04-07');
 const m=c.coords(L().miner);assert(c.removeAt(m.x,m.z).ok);assert.equal(c.kit.mine,1);
 assert.deepEqual([L().spot.x,L().spot.z,L().spot.dir],[first.x,first.z,first.dir],'a posição planejada volta');
});

test('continuidade: quem já tem parte da linha não refaz',()=>{
 const s=running(),{c,w,F,M,L}=s;c.feed(M.x,M.z,'coal',20);c.feed(F.x,F.z,'coal',20);
 ticks(c,900,()=>c.counters().sold.auto.plate);assert(c.counters().sold.auto.plate);
 c.feed(M.x,M.z,'coal',20);c.feed(F.x,F.z,'coal',20);
 for(const n of [11,13,14,15,16,17,18]){const t=start(s,n);assert.equal(t.id,'C05-01','entrada '+n);for(const k of ['C04-02','C04-06','C04-12','C04-17'])assert(['known','off'].includes(t.status(k)));}
 // Desvio à mão com divisor ou outra direção também conta: vale o destino.
 assert.equal(follow(c,L().miner).end,L().furnace);assert.equal(follow(c,L().furnace).end,L().ship);
});

test('a etapa não dá dinheiro nem item, e as quantidades da lição cabem no jogo',()=>{
 const s=ready(),{c,w}=s,t=start(s);const cash=c.getCash(),inv=copy(c.inv),kit=copy(c.kit);
 while(t.step?.chapter===4){t.update(w);if(t.step?.chapter===4)t.skip(t.id);}
 assert.equal(c.getCash(),cash);assert.deepEqual(copy(c.inv),inv);assert.deepEqual(copy(c.kit),kit);
 assert(lesson.ore===lesson.iron*c.R.plate[0].iron);assert(lesson.coal*4>=lesson.ore);
});

test('textos: três dispositivos, curtos e sem gesto de toque no mouse ou no controle',()=>{
 const s=ready(),{w,v}=s;
 for(const step of steps.filter(x=>x.chapter===4))for(const tool of ['inspect','hand','belt','mine','storage'])for(const sc of [null,'machine','build','ferrum'])for(const vis of [false,true]){
  Object.assign(v,{tool,screen:sc,machine:sc==='machine'?'furnace':null,visiting:vis});
  for(const d of ['touch','mouse','pad']){const text=forDevice(step.prompt(w),d);assert(text&&!/undefined|NaN|\[object/.test(text),step.id+' '+text);assert(text.length<=95,step.id+' '+text.length+' '+text);if(d!=='touch')assert.doesNotMatch(text,/\b[Tt]oque\b/,step.id+' '+d+': '+text);}
  for(const k of ['target','focus','seller','panel','tool','build','goal'])if(typeof step[k]==='function')assert.doesNotThrow(()=>step[k](w));
 }
 Object.assign(v,{tool:'inspect',screen:null,visiting:false});
});

test('mapas gerados: a linha guiada funciona em cada um, por um caminho ou pelo outro',()=>{
 let sale=0,store=0;
 for(let n=0;n<12;n++){
  const c=make(),guide=createGuide(),plan=guidedPlan(c);c.kit.furnace=c.kit.mine=1;Object.assign(c.inv,{wood:300,plate:300,coal:80});
  assert(c.build('furnace',plan.furnace.x,plan.furnace.z,plan.furnace.dir).ok);
  const s=screen(c,guide,plan),{L}=s,m=L().spot;assert(m);assert(c.build('mine',m.x,m.z,m.dir).ok);
  assert(c.buildBeltPath(L().feed.path,0).ok);assert(L().feed.linked);
  const kind=L().route?'sale':'store';
  if(kind==='store'){const d=L().place;assert(d);assert(c.build('storage',d.x,d.z,d.dir).ok);}
  assert(c.buildBeltPath(L()[kind].path,0).ok);assert(L()[kind].linked);
  c.feed(m.x,m.z,'coal',20);c.feed(plan.furnace.x,plan.furnace.z,'coal',20);
  const got=()=>kind==='sale'?c.counters().sold.auto.plate:c.grid[L().store.target].stock.plate;
  ticks(c,900,got);assert(got(),kind);kind==='sale'?sale++:store++;
 }
 assert.equal(sale+store,12);
});
