// Os 29 microtutoriais: gatilho, cada etapa pelo estado real, adiar, crise, save e textos.
import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,createMicro,topicBy,inCrisis,placed} from '../training-micro-001.js';
import {lessons} from '../escola-industrial-001.js';
import {make,copy,ticks} from './apoio/treinamento.mjs';

const sandbox=()=>make(undefined,{sandbox:true});
const world=(c,view={})=>({core:c,view:{screen:null,machine:null,marked:0,copied:0,...view}});
// Coloca a estrutura no primeiro lugar livre da região Inicial, longe do que já existe.
function put(c,type,dir=0,gap=1){
 const old=c.grid.flatMap((m,i)=>m?[c.coords(i)]:[]);
 for(let z=66;z<126;z++)for(let x=66;x<126;x++){
  if(old.some(p=>Math.abs(p.x-x)<gap+3&&Math.abs(p.z-z)<gap+3))continue;
  if(c.build(type,x,z,dir).ok)return {x,z,i:c.idx(x,z),m:c.grid[c.idx(x,z)]};
 }
 throw Error('sem lugar para '+type);
}
const first=(c,...t)=>placed(c,...t)[0].m;
// Belt em cada boca livre da estrutura, na direção dela.
function pipeUp(c,type){
 const {i,m}=placed(c,type)[0],[dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][m.dir];
 for(const j of c.groupCells([i])){const p=c.coords(j);for(const s of [1,-1])c.build('belt',p.x+dx*s,p.z+dz*s,m.dir);}
}
const made=(c,k,n=1)=>{const s=c.exportState();s.produced??={};s.produced[k]=(s.produced[k]||0)+n;return s;};
const contract=(type,id=1)=>({id,product:'gear',quantity:20,reward:200,type,partial:type!=='special',delivered:0,at:0,...(type==='special'?{special:true}:{})});
// Núcleo com partes trocadas, para estados que levariam muito tempo de jogo.
const fake=(c,over)=>({...c,...over});
const company=(c,{offer=null,contracts=[],completed=0})=>fake(c,{verticeOrder:()=>({locked:false,offer,contracts,completed})});
const count=(c,over)=>fake(c,{counters:()=>({...c.counters(),...over})});
const produced=(c,...items)=>count(c,{produced:Object.fromEntries(items.map(k=>[k,3]))});

// Para cada tema: o que faz o gatilho valer e o que conclui cada etapa. Cada função recebe
// {c,view} e devolve um novo {c,view} ou nada.
const E={
 'MT-01':[s=>{put(s.c,'split',0,3);},s=>{pipeUp(s.c,'split');},s=>{first(s.c,'split').filters[0]='plate';}],
 'MT-02':[s=>{assert(s.c.buildTunnel({x:90,z:90},{x:94,z:90}).ok||tunnel(s.c));},s=>{const t=placed(s.c,'tunnel').map(x=>({...x,...s.c.coords(x.i)})),a=t.find(x=>x.m.role==='in'),b=t.find(x=>x.m.role==='out'),[dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][a.m.dir];s.c.build('belt',a.x-dx,a.z-dz,a.m.dir);s.c.build('belt',b.x+dx,b.z+dz,a.m.dir);},s=>{placed(s.c,'tunnel').find(x=>x.m.role==='in').m.item='plate';}],
 'MT-03':[s=>{put(s.c,'longinserter');},s=>{first(s.c,'longinserter').filter='coal';},s=>{first(s.c,'longinserter').electricOn=true;}],
 'MT-04':[s=>{put(s.c,'electricfurnace');},s=>{s.view.screen='power';},s=>{Object.assign(first(s.c,'electricfurnace'),{electricOn:true,status:'Operando'});}],
 'MT-05':[s=>{put(s.c,'battery');},s=>{first(s.c,'battery').charge=5;},s=>{const c=s.c;s.c=fake(c,{getPowerStatus:()=>({...c.getPowerStatus(),dischargePower:10})});}],
 'MT-06':[s=>{put(s.c,'solar');},s=>{first(s.c,'solar').status='Gerando energia';},s=>{const c=s.c,p=placed(c,'solar')[0],q=c.coords(p.i);let ok=false;for(let r=1;r<8&&!ok;r++)for(const [x,z] of [[r,0],[0,r],[-r,0],[0,-r]])if(!ok&&c.build('generator',q.x+x,q.z+z,0).ok)ok=true;
   for(let r=1;r<8;r++)for(const [x,z] of [[r,1],[1,r],[-r,1],[1,-r]])c.build('pole',q.x+x,q.z+z,0);ticks(c,2);}],
 'MT-07':[s=>{put(s.c,'steelpole');},s=>{s.view.screen='power';},null,s=>{first(s.c,'steelpole').status='Conectado';}],
 'MT-08':[s=>{put(s.c,'drawing');},s=>{s.c=produced(s.c,'wire');},s=>{s.c=produced(s.c,'wire','motor');}],
 'MT-09':[s=>{put(s.c,'blast');},s=>{s.c=produced(s.c,'pig');},s=>{s.c=produced(s.c,'pig','steel');},s=>{s.c=produced(s.c,'pig','steel','bar');}],
 'MT-10':[s=>{put(s.c,'forest');},s=>{s.c=produced(s.c,'plank');},s=>{s.view.machine='forest';}],
 'MT-11':[s=>{put(s.c,'warehouse');},s=>{const p=s.c.coords(placed(s.c,'warehouse')[0].i);assert(s.c.setStorageRule(p.x,p.z,'plate',{max:20}));},s=>{const p=s.c.coords(placed(s.c,'warehouse')[0].i);assert(s.c.setStorageAlert(p.x,p.z,{low:.1,high:.9})||s.c.setStorageAlert(p.x,p.z,{high:.9})||(first(s.c,'warehouse').alert={}));}],
 'MT-12':[s=>{put(s.c,'laboratory');},s=>{first(s.c,'laboratory').electricOn=true;},s=>{first(s.c,'laboratory').research={id:'fluids'};},s=>{const c=s.c;s.c=fake(c,{projects:{...c.projects,has:c.projects.has,list:()=>[...c.projects.list(),{id:'x',unlocked:true}]}});}],
 'MT-13':[s=>{put(s.c,'fabricator');},s=>{first(s.c,'fabricator').status='Operando';},s=>{s.c=produced(s.c,'furnace');}],
 'MT-14':[s=>{put(s.c,'pump');},s=>{const t=put(s.c,'tank'),c=s.c;s.c=fake(c,{getFluidInfo:i=>i===t.i?{fluid:'water'}:c.getFluidInfo(i)});},s=>{first(s.c,'tank').fluids.water=5;}],
 'MT-15':[s=>{put(s.c,'oilrig').m.status='Operando';},s=>{put(s.c,'refinery').m.status='Operando';},s=>{for(const k of ['diesel','naphtha','residue'])put(s.c,'tank').m.fluids[k]=2;}],
 'MT-16':[s=>{put(s.c,'reactor');},s=>{first(s.c,'reactor').status='Operando';},s=>{s.c=produced(s.c,'rubber');}],
 'MT-17':[s=>{put(s.c,'electrolyzer').m.status='Operando';},s=>{put(s.c,'tank').m.fluids.hydrogen=2;put(s.c,'vent');},s=>{s.c=produced(s.c,'dri');}],
 'MT-18':[s=>{s.c=company(s.c,{offer:contract('urgent')});},s=>{s.view.screen='vertice';},s=>{s.c=company(s.c,{contracts:[contract('urgent')]});}],
 'MT-19':[s=>{s.c=company(s.c,{contracts:[contract('common',1),contract('common',2)]});},s=>{s.view.screen='vertice';},s=>{s.c=count(s.c,{delivered:{manual:{},auto:{gear:2}}});}],
 'MT-20':[s=>{s.c=company(s.c,{offer:contract('common'),completed:1});},s=>{s.view.screen='vertice';},s=>{s.c=company(s.c,{});}],
 'MT-21':[s=>{put(s.c,'maintenance1');},s=>{first(s.c,'maintenance1').electricOn=true;},s=>{first(s.c,'maintenance1').stock.mechanicalKit=2;},s=>{s.c=count(s.c,{services:{mechanicalKit:1}});}],
 'MT-22':[s=>{put(s.c,'maintenance1').m.electricOn=true;},s=>{assert(s.c.maintenance.setAutomation({preventive:.5}));},s=>{assert(s.c.maintenance.setCategoryPriority('extraction',2)!==false);}],
 'MT-23':[s=>{const f=put(s.c,'furnace').m;f.wear={...f.wear,h:.05};},s=>{s.view.screen='condition';},s=>{first(s.c,'furnace').wear.h=1;}],
 'MT-24':[s=>{const c=s.c;s.v={fuel:3,distance:5};s.fleet={vehicles:[s.v],rider:null};s.c=fake(c,{fleet:s.fleet});},s=>{s.fleet.rider=s.v;},s=>{s.v.distance+=60;},s=>{s.v.fuel+=2;}],
 'MT-25':[s=>{put(s.c,'workshop');},s=>{s.view.machine='workshop';},s=>{first(s.c,'workshop').assembly={type:'trail',remaining:3};}],
 'MT-26':[s=>{put(s.c,'droneStation');},s=>{first(s.c,'droneStation').drone={id:1};},s=>{s.view.flying=true;}],
 'MT-27':[s=>{s.c.inv.scrap=8;},s=>{s.c=count(s.c,{sold:{manual:{scrap:8},auto:{}}});}],
 'MT-28':[s=>{const c=s.c;c.regions.find(r=>r.k==='iron').owned=true;},s=>{s.view.screen='regions';},s=>{const c=s.c,id=c.regions.find(r=>r.k==='iron').id;for(let i=0;i<c.grid.length;i++){if(c.regionAt(i)?.id!==id)continue;const p=c.coords(i);if(c.build('mine',p.x,p.z,0).ok)return;}throw Error('sem jazida');}],
 'MT-29':[s=>{s.view.marked=3;},s=>{s.view.copied=1;},s=>{s.view.screen='market';}],
};
function tunnel(c){for(let z=66;z<126;z++)for(let x=66;x<120;x++)if(c.buildTunnel({x,z},{x:x+3,z}).ok)return true;return false;}

test('são 29 temas, com IDs, textos curtos, aula válida e competência',()=>{
 assert.equal(topics.length,29);assert.deepEqual(topics.map(t=>t.id),Array.from({length:29},(_,n)=>'MT-'+String(n+1).padStart(2,'0')));
 for(const t of topics){
  assert(lessons[t.lesson],t.id);assert(t.steps.length>=2&&t.steps.length<=4);
  for(const s of t.steps){assert(s.text.length<=95,s.id+' '+s.text.length);assert(s.help.length<=140,s.id+' ajuda '+s.help.length);assert(!/éter|diário|senha|cofre|catástrofe|programador/i.test(s.text+s.help+t.name),s.id);assert(!s.text.endsWith('.'));}
 }
});
for(const t of topics)test(t.id+' '+t.name+': aparece no primeiro contato e cada etapa depende do estado real',()=>{
 const s={c:sandbox(),view:{screen:null,machine:null,marked:0,copied:0}},w=()=>world(s.c,s.view),m=createMicro();
 m.scan(w());assert.equal(m.list().find(x=>x.id===t.id).state,'locked');
 const acts=E[t.id];// a primeira ação dispara o tema
 acts[0](s);
 const scan=createMicro({v:1,state:{}});scan.scan(w());assert.equal(scan.list().find(x=>x.id===t.id).state,'new','gatilho');
 for(const x of topics)if(x.id!==t.id)scan.later(x.id);
 if(!inCrisis(s.c,t.id))assert.equal(scan.offer(s.c)?.id,t.id);
 assert(scan.start(t.id));scan.scan(w());
 let done=null;
 // Com o gatilho que já é uma etapa, ela entra como cumprida.
 for(let n=1;n<=acts.length&&!done;n++){
  done=scan.update(w());if(done)break;
  if(!acts[n])continue;
  const before=scan.step.id;assert.equal(scan.update(w()),null);assert.equal(scan.step.id,before,'não anda sozinha');
  acts[n](s);scan.scan(w());
  // A leitura seguinte já conta o resultado.
  const after=scan.update(w());if(after){done=after;break;}
  assert.notEqual(scan.step.id,before,before+' não andou');
 }
 assert.equal(done?.id,t.id);assert.equal(scan.list().find(x=>x.id===t.id).state,'done');assert.equal(scan.offer(s.c),null);
});
test('oferta única: depois não volta, e fica na Central',()=>{
 const c=sandbox(),m=createMicro({v:1,state:{}});put(c,'split');put(c,'pump');m.scan(world(c));
 const a=m.offer(c);assert(a);assert(m.later(a.id));const b=m.offer(c);assert(b&&b.id!==a.id,'uma por vez');m.later(b.id);assert.equal(m.offer(c),null);
 ticks(c,10);m.scan(world(c));assert.equal(m.offer(c),null);assert.equal(m.list().find(x=>x.id===a.id).state,'later');
 assert(m.start(a.id));assert(m.leave());assert.equal(m.list().find(x=>x.id===a.id).state,'paused');assert(m.start(a.id));assert(m.skip());assert.equal(m.list().find(x=>x.id===a.id).state,'skipped');
 assert(m.start(a.id),'pulado pode ser feito depois');assert(!m.start('MT-28'),'não encontrado não abre');
});
test('nada é oferecido durante uma crise nem com outro tema em curso',()=>{
 const c=sandbox(),m=createMicro({v:1,state:{}});put(c,'split');m.scan(world(c));
 const dark=fake(c,{getPowerStatus:()=>({blackout:true,overloads:0})});assert.equal(m.offer(dark),null);
 const over=fake(c,{getPowerStatus:()=>({blackout:false,overloads:1})});assert.equal(m.offer(over),null);assert(!inCrisis(over,'MT-07'));
 const f=put(c,'furnace').m;f.wear={...f.wear,h:0};assert.equal(m.offer(c),null);assert(!inCrisis(c,'MT-23'));f.wear.h=1;assert(m.offer(c));
 m.start('MT-01');assert.equal(m.offer(c),null);
});
test('save: volta no mesmo ponto; um save antigo não recebe uma fila de ofertas',()=>{
 const c=sandbox();put(c,'split');put(c,'pump');put(c,'laboratory');
 const old=createMicro(undefined);old.scan(world(c));assert.equal(old.offer(c),null);assert.equal(old.list().filter(t=>t.state==='later').length,3);
 put(c,'solar');ticks(c,5);old.scan(world(c));assert.equal(old.offer(c)?.id,'MT-06');
 old.start('MT-01');old.update(world(c));const at=old.step.id,back=createMicro(copy(old.save()));assert.equal(back.active,'MT-01');assert.equal(back.step.id,at);assert.deepEqual(back.save(),old.save());
 assert.deepEqual(createMicro({v:9,state:{'MT-01':'done'}}).save().state,{});assert.deepEqual(createMicro({v:1,state:{'MT-99':'done','MT-01':'x'},active:'MT-99'}).save(),{v:1,state:{}});
});
