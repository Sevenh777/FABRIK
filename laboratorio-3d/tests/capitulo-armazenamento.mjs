// Capítulo C05: depósito na faixa da TIMBER, acesso presencial e transferência manual (Fase 06.6).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {trainingScript,scriptFor,forDevice} from '../training-script-001.js';
import {trainingTasks} from '../training-002.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../save-transfer-001.js';
import {createTraining} from '../training-engine-001.js';
import {createGuide} from '../guide-positions-001.js';
import {createLines,follow} from '../training-lines-001.js';
import {introTimberLane,introTimberLanes} from '../training-timber-intro-001.js';

const make=state=>createFabrik3DCore({empty:true,size:192,state,roadPlanner:createVillageRoads});
const copy=x=>JSON.parse(JSON.stringify(x));
const steps=trainingScript.steps.filter(s=>s.chapter===5),by=id=>steps.find(s=>s.id===id);
const said=(s,w,d='touch')=>forDevice(s.prompt(w),d);
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const ticks=(c,n)=>{while(n--)c.tick();};

// Mundo com a visão que a interface entrega ao roteiro.
function world(c=make(),guide=createGuide()){
 const lines=createLines(guide);
 const v={tool:'inspect',screen:null,open:null,machine:null,visiting:false,position:null,mark:null,pending:null,selectedType:null,withdrawn:{},exportOff:null};
 const w={core:c,pan:true,zoom:true,get view(){const l=lines.get(c);return {...v,lines:l,spot:l.depot.place};}};
 return {c,w,v,D:()=>lines.get(c).depot,L:()=>lines.get(c)};
}
const engine=(c,saved,n=19)=>createTraining({...scriptFor(c),saved,legacyIndex:n});
const at=(c,i)=>c.coords(i);
function build(s,p=s.D().place){s.c.inv.wood+=4;assert(s.c.build('storage',p.x,p.z,p.dir).ok);return s.c.idx(p.x,p.z);}
const open=(s,i)=>Object.assign(s.v,{screen:'machine',machine:'storage',open:i});
const stand=(s,i)=>Object.assign(s.v,{visiting:true,position:at(s.c,i)});
const move=(s,i,k,n,out)=>{const p=at(s.c,i),m=s.c.transferStorage(p.x,p.z,k,n,out,{position:s.v.position});if(out)s.v.withdrawn[k]=(s.v.withdrawn[k]||0)+m;return m;};
const reload=(s,t)=>{
 const state={schema:1,savedAt:1,core:s.c.exportState(),trainingStep:t.legacy,trainingPan:true,trainingZoom:true,training:t.save(),camera:{position:[110,20,110],target:[96,0,96]}};
 const r=parseSaveFile(serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.112'})),{trainingTaskCount:trainingTasks.length,createCore:createFabrik3DCore});assert(r.ok,r.error);
 const next=world(make(copy(r.file.state.core)));return [next,engine(next.c,r.file.state.training,r.file.state.trainingStep)];
};
const stepper=(t,s)=>(id,change)=>{t.update(s.w);assert.equal(t.id,id);t.update(s.w);assert.equal(t.id,id,'não avança sozinha');assert(said(t.step,s.w).length>3,id);change();t.update(s.w);if(t.id!==id)s.v.withdrawn={};};

test('C05 inteiro, com save recarregado em cada etapa e materiais conservados',()=>{
 let s=world(),t=engine(s.c),i;
 const go=(id,change)=>{stepper(t,s)(id,change);const keep=s.v;[s,t]=reload(s,t);Object.assign(s.v,keep);};
 go('C05-01',()=>{s.c.inv.wood=3;s.c.inv.stone=5;t.update(s.w);assert.equal(t.id,'C05-01');assert.match(said(t.step,s.w),/madeira · 3\/4/);s.c.inv.wood=4;});
 go('C05-02',()=>{
  const p=s.D().place;assert(p);assert.match(said(t.step,s.w),/Construir → Logística → Depósito/);s.v.tool='storage';assert.match(said(t.step,s.w),/posição marcada/);
  s.v.pending={type:'storage',...p,dir:(p.dir+1)%4,reason:null};assert.match(said(t.step,s.w),/Girar/);s.v.pending.dir=p.dir;assert.match(said(t.step,s.w),/✓ Construir/);
  assert(s.c.build('storage',p.x,p.z,p.dir).ok);assert.equal(s.c.inv.wood,0,'o depósito custa as 4 madeiras');s.v.pending=null;s.v.tool='inspect';i=s.D().store;assert.equal(i,s.c.idx(p.x,p.z));
 });
 go('C05-03',()=>{assert.match(said(t.step,s.w),/duas vezes no depósito/);open(s,i+1);t.update(s.w);assert.equal(t.id,'C05-03','outro depósito não vale');assert.match(said(t.step,s.w),/outro depósito/);open(s,i);});
 go('C05-04',()=>{
  assert.match(said(t.step,s.w),/400 UV.*ocupa 4.*usam 20/);s.v.screen=null;assert.match(said(t.step,s.w),/Modo operacional/);
  const p=at(s.c,i);assert.equal(move(s,i,'stone',5,false),0,'pelo mapa, nada é transferido');
  Object.assign(s.v,{visiting:true,position:{x:p.x+8,z:p.z},mark:{distance:8,side:'atrás de você'}});t.update(s.w);assert.equal(t.id,'C05-04');assert.match(said(t.step,s.w),/8 m atrás/);
  assert.equal(move(s,i,'stone',5,false),0,'de longe também não');stand(s,i);
 });
 go('C05-05',()=>{assert.match(said(t.step,s.w),/Interagir/);open(s,i);});
 go('C05-06',()=>{assert.match(said(t.step,s.w),/Pedra → 5 → Guardar/);assert.equal(move(s,i,'stone',2,false),2);t.update(s.w);assert.equal(t.progress(s.w),2);assert.match(said(t.step,s.w),/Pedra → 3/);assert.equal(move(s,i,'stone',3,false),3);assert.equal(s.c.inv.stone,0);});
 go('C05-07',()=>{assert.match(said(t.step,s.w),/Pedra → 5 → Retirar/);assert.equal(move(s,i,'stone',5,true),5);assert.equal(s.c.inv.stone,5);});
 go('C05-08',()=>{
  const p=at(s.c,i);assert.match(said(t.step,s.w),/DESATIVADA: nada sai/);assert(s.c.setStorageExport(p.x,p.z,true));s.v.exportOff=null;t.update(s.w);assert.equal(t.id,'C05-08');
  assert.match(said(t.step,s.w),/ATIVADA: os itens saem/);assert(s.c.setStorageExport(p.x,p.z,false));s.v.exportOff=i;
 });
 stepper(t,s)('C05-09',()=>{assert.match(said(t.step,s.w),/× para continuar/);s.v.screen=null;assert.match(said(t.step,s.w),/Voltar ao mapa/);s.v.visiting=false;});
 assert.equal(t.id,'entrega-timber');assert(steps.every(x=>t.status(x.id)==='done'));
 assert.equal(s.c.inv.stone,5);assert.equal(s.c.getCash(),0);assert.equal(s.c.counters().sold.manual.stone||0,0);
 // A entrega em curso aproveita o depósito da lição.
 const lane=introTimberLane(s.c,s.c.firstTimberOrder());assert.equal(s.c.idx(lane.x,lane.z),i);assert(lane.store);
});

test('estruturas e materiais que já existem são reconhecidos',()=>{
 // Depósito em outro lugar, ligado à Expedição por esteiras.
 const s=world(),{c}=s,lane=introTimberLanes(c,c.firstTimberOrder())[0],[dx,dz]=dirs[lane.dir];
 const far={x:lane.x-dx,z:lane.z-dz,dir:lane.dir};
 assert(c.plan('storage',far.x,far.z,far.dir).ok||true);c.inv.wood=60;c.inv.plate=60;
 assert(c.build('storage',far.x,far.z,far.dir).ok);const i=c.idx(far.x,far.z);assert.equal(s.D().store,null);
 assert(c.buildBeltPath([{x:far.x,z:far.z},...lane.path],lane.dir).ok);assert.equal(follow(c,i).end,s.L().ship);assert.equal(s.D().store,i);
 c.inv.stone=30;c.inv.wood=0;stand(s,i);assert.equal(move(s,i,'stone',30,false),30);
 Object.assign(s.v,{visiting:false,position:null});
 const t=engine(c);t.update(s.w);assert.equal(t.id,'C05-03','madeira, pedra e depósito já contam');assert.equal(t.status('C05-01'),'known');assert.equal(t.status('C05-02'),'known');
 open(s,i);stand(s,i);t.update(s.w);t.update(s.w);assert.equal(t.id,'C05-07','as pedras guardadas também contam');
 s.v.withdrawn={};t.update(s.w);assert.equal(t.id,'C05-07','retirar é uma ação real');assert.equal(move(s,i,'stone',5,true),5);t.update(s.w);assert.equal(t.id,'C05-08');assert.equal(c.grid[i].stock.stone,25);
});

test('depósito que já recebe a produção não é usado na lição',()=>{
 const s=world(),{c}=s,p=s.D().place,[dx,dz]=dirs[p.dir];const i=build(s,p);assert.equal(s.D().store,i);
 c.inv.wood=9;c.inv.plate=9;assert(c.build('belt',p.x-dx,p.z-dz,p.dir).ok);
 assert.notEqual(s.D().store,i);
});

test('plano B: o depósito da fornalha fica de fora e o da TIMBER é pedido',()=>{
 for(let n=0;n<200;n++){
  const guide=createGuide(),c=make(),plan=guide.get(c);if(!plan?.mine||plan.route)continue;
  const s=world(c,guide);c.kit.furnace=c.kit.mine=1;Object.assign(c.inv,{wood:200,plate:200});
  assert(c.build('furnace',plan.furnace.x,plan.furnace.z,plan.furnace.dir).ok);const m=s.L().spot;assert(c.build('mine',m.x,m.z,m.dir).ok);assert(c.buildBeltPath(s.L().feed.path,0).ok);
  if(s.L().route)continue;
  const d=s.L().place;assert(c.build('storage',d.x,d.z,d.dir).ok);assert(c.buildBeltPath(s.L().store.path,0).ok);const iron=s.L().store.target;
  assert.equal(s.D().store,null);assert(s.D().place);const i=build(s);assert.equal(s.D().store,i);assert.equal(s.L().store.target,iron,'a linha do ferro continua');
  return;
 }
 assert.fail('nenhum mapa sem rota');
});

test('erros: girado, fora da marca, removido, sem pedra, saída ligada, filtro e cheio',()=>{
 const s=world(),{c,w,v}=s,p=s.D().place;c.inv.stone=5;c.inv.wood=4;
 assert(c.build('storage',p.x,p.z,(p.dir+1)%4).ok);const i=c.idx(p.x,p.z),t=engine(c);t.update(w);assert.equal(t.id,'C05-02');assert.match(said(t.step,w),/Girar/);
 while(c.grid[i].dir!==p.dir)c.rotateAt(p.x,p.z);
 t.update(w);assert.equal(t.id,'C05-03');open(s,i);t.update(w);stand(s,i);t.update(w);t.update(w);assert.equal(t.id,'C05-06');
 const text=()=>said(t.step,w);
 c.setStorageExport(p.x,p.z,true);assert.match(text(),/Desative a Saída/);assert.deepEqual(t.step.focus(w),['[data-export]']);c.setStorageExport(p.x,p.z,false);
 c.setStorageFilter(p.x,p.z,'iron');assert.match(text(),/Todos os materiais/);c.setStorageFilter(p.x,p.z,'all');
 c.grid[i].stock={wood:100};assert.match(text(),/cheio/);c.grid[i].stock={};
 c.inv.stone=0;assert.equal(t.step.target(w),'stone');assert.match(text(),/×/);v.screen=null;v.visiting=false;v.tool='hand';assert.match(text(),/pedra · 0\/5/);c.inv.stone=5;
 // Pedra perdida pela esteira depois de guardar: guarda de novo, sem travar.
 stand(s,i);open(s,i);move(s,i,'stone',5,false);t.update(w);assert.equal(t.id,'C05-07');c.grid[i].stock={};v.withdrawn={};
 assert.match(said(t.step,w),/×/);c.inv.stone=5;t.update(w);assert.equal(t.id,'C05-07');assert.match(said(t.step,w),/Guardar/);
 // Removido: volta a pedir a construção no mesmo lugar.
 v.visiting=false;v.screen=null;v.tool='inspect';assert(c.removeAt(p.x,p.z).ok);assert.deepEqual({...s.D().place},{...p});assert.match(said(t.step,w),/Construir → Logística/);
 assert.equal(t.step.target(w).x,p.x);assert.doesNotThrow(()=>t.update(w));assert.equal(t.id,'C05-07');
 // Fora da marca e sem madeira para outro: usar Mover.
 const q=[...Array(30).keys()].map(n=>({x:p.x+n%6-3,z:p.z+(n/6|0)-2})).find(q=>c.grid[c.idx(q.x,q.z)]===null&&(q.x!==p.x||q.z!==p.z)&&c.plan('storage',q.x,q.z,(p.dir+2)%4,false,-2).ok);
 c.kit.storage=1;assert(c.build('storage',q.x,q.z,(p.dir+2)%4).ok);c.inv.wood=0;
 if(s.D().store===null)assert.match(said(by('C05-02'),w),/Mover|Girar/);
});

test('pular e percorrer o capítulo não dá dinheiro nem item',()=>{
 const s=world(),{c,w}=s,t=engine(c),before=[c.getCash(),copy(c.inv),copy(c.kit)];
 while(t.step?.chapter===5){t.update(w);if(t.step?.chapter===5)t.skip(t.id);}
 assert.equal(t.id,'entrega-timber');assert.deepEqual([c.getCash(),copy(c.inv),copy(c.kit)],before);
});

test('pedido já aceito em save antigo segue a entrega; pedido aberto passa por C05',()=>{
 const c=make();assert.equal(engine(c).id,'C05-01');assert(c.acceptFirstTimberOrder());assert.equal(engine(c).id,'entrega-timber');
 // Quem aceita o pedido já dentro de C05 continua no capítulo.
 const t=engine(make());assert.equal(engine(c,t.save(),t.legacy).id,'C05-01');
});

test('textos curtos nos três dispositivos, em qualquer situação da tela',()=>{
 for(const place of [false,true]){
  const s=world(),{c,w,v}=s;const i=place?build(s):null;
  for(const step of steps)for(const tool of ['inspect','hand','belt','storage'])for(const sc of [null,'machine','build','training'])for(const vis of [false,true])for(const out of [false,true]){
   if(place){const p=at(c,i);c.setStorageExport(p.x,p.z,out);}
   Object.assign(v,{tool,screen:sc,machine:sc==='machine'?'storage':null,open:sc==='machine'?i:null,visiting:vis,position:vis?{x:1,z:1}:null,mark:vis?{distance:40,side:'atrás de você'}:null});
   for(const d of ['touch','mouse','pad']){const x=said(step,w,d);assert(x&&!/undefined|NaN|\[object/.test(x),step.id+' '+x);assert(x.length<=95,step.id+' '+x.length+' '+x);if(d!=='touch')assert.doesNotMatch(x,/\b[Tt]oque\b/,step.id+' '+d+': '+x);}
   for(const k of ['target','focus','build','goal','tool'])if(typeof step[k]==='function')assert.doesNotThrow(()=>step[k](w),step.id+' '+k);
  }
 }
});

test('mapas gerados: há lugar para o depósito, com ou sem a linha de C04 pronta',()=>{
 for(let n=0;n<15;n++){
  const guide=createGuide(),c=make(),plan=guide.get(c),s=world(c,guide);assert(s.D().place,'mapa vazio');if(!plan?.mine)continue;
  c.kit.furnace=c.kit.mine=1;Object.assign(c.inv,{wood:300,plate:300,stone:5});assert(c.build('furnace',plan.furnace.x,plan.furnace.z,plan.furnace.dir).ok);
  const m=s.L().spot;assert(c.build('mine',m.x,m.z,m.dir).ok);
  for(const k of ['feed','sale'])if(s.L()[k]?.path)assert(c.buildBeltPath(s.L()[k].path,0).ok);
  const i=build(s);assert.equal(s.D().store,i);stand(s,i);assert.equal(move(s,i,'stone',5,false),5);ticks(c,50);assert.equal(c.grid[i].stock.stone,5,'nada sai com a saída desligada');assert.equal(move(s,i,'stone',5,true),5);
 }
});
