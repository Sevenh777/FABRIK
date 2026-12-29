// Conquistas com fases e selo na tela (LAB 0.3.141).
import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {achievements,createAchievements,levels} from '../achievements-001.js';
import {createSeals} from '../prize-seal-001.js';
import {stepsDone} from '../next-steps-001.js';
import {achievementRules,varietyRules} from '../economy-001.js';
import {make as raw,factory,ticks,copy} from './apoio/treinamento.mjs';

const make=s=>raw(s,{progression:true,upkeep:undefined});
const start=(change=()=>{})=>{const s=factory().c.exportState();s.tutorialSales.auto={plate:1};change(s);return make(s);};
const auto=o=>s=>Object.assign(s.tutorialSales.auto,o);
const find=(list,id)=>list.find(a=>a.id===id);

test('doze conquistas válidas, com metas crescentes e produtos que o jogador pode fabricar',()=>{
 const c=start();assert.equal(achievements.length,12);assert.equal(new Set(achievements.map(a=>a.id)).size,12);assert.equal(new Set(achievements.map(a=>a.name)).size,12);
 for(const a of achievements){assert(a.name&&/[.]$/.test(a.phrase),a.id);if(a.item)assert(c.R[a.item]&&c.I[a.item][2]>0,a.id);}
 for(const id of Object.keys(achievementRules.special))assert(find(achievements,id),id);
 for(const a of createAchievements().list(c)){assert.equal(a.goals.length,levels.length);assert(a.goals.every((n,i)=>!i||n>a.goals[i-1]));}
});
test('a 50ª engrenagem por esteira dá o bronze uma vez; venda à mão não conta',()=>{
 const c=start(s=>{auto({gear:49})(s);s.tutorialSales.manual.gear=500;}),book=createAchievements();
 assert.deepEqual(book.scan(c),[],'ao abrir, nada é novidade');assert.equal(find(book.list(c),'gear').count,49);
 const state=c.exportState();state.tutorialSales.auto.gear=50;const d=make(state);
 // Mesma partida, uma venda depois: o núcleo real conta a venda da Expedição.
 const live=start(s=>{auto({gear:49})(s);});book.scan(live);
 const ship=live.grid.findIndex((m,i)=>m?.type==='shiplarge'&&live.regionAt(i)?.id===4),line=live.grid.findIndex((m,i)=>m?.type==='belt'&&live.unlocked(i));
 assert(ship>=0&&line>=0);for(const m of live.grid)if(m?.type==='belt'&&m.item==='plate'){m.item='gear';break;}
 let won=[];for(let n=0;n<200&&!won.length;n++){ticks(live,1);const belt=live.grid.find(m=>m?.type==='belt'&&m.item==='plate');if(belt)belt.item='gear';won=book.scan(live).filter(a=>a.id==='gear');}
 assert.equal(won.length,1);assert.equal(won[0].name,'Engrenando');assert.equal(won[0].level,1);assert.equal(won[0].goal,250);
 assert.deepEqual(book.scan(live).filter(a=>a.id==='gear'&&a.level===1),[]);
 assert.deepEqual(createAchievements().scan(d),[],'recarregar não repete');
});
test('save com 300 abre em prata sem aviso; entregas de contrato por esteira somam; duas fases juntas valem a maior',()=>{
 let c=start(auto({gear:300}));const book=createAchievements();assert.deepEqual(book.scan(c),[]);assert.equal(find(book.list(c),'gear').level,2);
 const s=c.exportState();s.activity={collected:{},built:{},services:{},...s.activity,delivered:{manual:{gear:900},auto:{gear:700}}};c=make(s);
 assert.equal(find(book.list(c),'gear').count,1000);assert.equal(find(book.list(c),'gear').goal,null);
 const counts={gear:0},fake={...c,counters:()=>({sold:{auto:{...counts},manual:{}},delivered:{auto:{},manual:{}}})};book.scan(fake);counts.gear=260;
 const won=book.scan(fake);assert.deepEqual(won.map(a=>[a.id,a.level]),[['gear',2]]);
});
test('próxima é a mais perto; variedade conta só linhas reais e nada entra no save',()=>{
 const c=start(auto({plate:60,gear:40,wire:9,glass:10})),book=createAchievements();
 assert.equal(book.next(c).id,'gear');assert.equal(find(book.list(c),'variety').count,3,'plate, gear e glass têm '+varietyRules.lineUnits);
 const before=JSON.stringify(c.exportState());book.scan(c);book.list(c);assert.equal(JSON.stringify(c.exportState()),before);
 assert.equal(createAchievements().next(start(s=>{s.tutorialSales.auto={};})).id,'plate');
});
test('passos cumpridos continuam contados depois dos contratos; total de prêmios confere',()=>{
 const c=start(s=>{for(const k of ['plank','crate','wire'])s.tutorialSales.manual[k]=10;auto({plate:20,cuplate:12})(s);s.variety={paid:['plate','plank','crate','wire','cuplate']};});
 assert(c.varietyStatus().contracts);assert.deepEqual(stepsDone(c),['plank','crate','cuplate','wire']);
 assert.equal(c.varietyStatus().earned,['plate','plank','crate','wire','cuplate'].reduce((n,k)=>n+c.I[k][2]*10,0));
});
test('selo: fila, por cima do painel, toque fecha, botão age e pausa espera',()=>{
 const {window}=new JSDOM('<body><dialog id="d"></dialog></body>'),{document}=window,d=document.querySelector('#d');
 const timers=[],fake={setTimeout:(f,ms)=>timers.push({f,ms}),clearTimeout:n=>{if(n)timers[n-1].off=true;}};
 let open=false,paused=true;const shown=[],q=createSeals({document,window:fake,host:()=>open?d:document.body,paused:()=>paused,onShow:s=>shown.push(s.title)});
 q.push({caption:'A',title:'um',prize:'+R$ 30'});assert(q.box.hidden);assert.equal(q.waiting,1);
 paused=false;open=true;q.pump();assert(!q.box.hidden);assert.equal(q.box.parentNode,d);assert.match(q.box.textContent,/um\+R\$ 30/);
 q.push({caption:'B',title:'dois'});assert.deepEqual(shown,['um'],'um por vez');
 open=false;q.place();assert.equal(q.box.parentNode,document.body);
 q.box.click();assert.deepEqual(shown,['um','dois']);timers.filter(t=>!t.off).at(-1).f();assert(q.box.hidden);
 let ran=0;q.push({caption:'C',title:'três',big:true,action:['Ver',()=>ran++]});assert(q.box.classList.contains('big'));q.box.querySelector('button').click();assert.equal(ran,1);assert(q.box.hidden);
 q.push({caption:'D',title:'<b>x</b>'});assert.equal(q.box.querySelector('b'),null,'texto não vira HTML');q.push({title:'e',caption:''});q.clear();assert(q.box.hidden);assert.equal(q.waiting,0);
});
