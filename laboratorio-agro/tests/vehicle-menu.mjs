import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {SET7_NAMES} from '../set7-identity-001.js';

const source=readFileSync(new URL('../agro.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function setup({fields=[],mill=null,depot=null,pose=null,plane=false}={}){
 const events=[];
 const element=()=>({children:[],append(...nodes){this.children.push(...nodes);}});
 const body=element(),panel={dataset:{}},fn=id=>(...args)=>events.push([id,...args]);
 const ctx={SET7_NAMES,isCampaign:false,isSandbox:false,garageSite:null,garageDestroyed:false,garageTransit:false,fleetDamage:null,campAux:{},document:{createElement:element},panel,panelBody:body,button:(title,onclick)=>({...element(),textContent:title,onclick}),
  showPanel:title=>{body.children=[];panel.title=title;},lines:()=>{},farm:{list:()=>fields,stage:p=>p.stage},
  startCompact:fn('compact'),startTractor:fn('tractor'),startDrive:fn('drive'),startHaul:fn('truck'),startPlane:fn('plane'),
  earth:null,mudPatches:[],raptorYard:null,raptorCircuit:null,compactYard:null,largeYard:null,haul:{pose},millTrial:{state:()=>({mill})},truckPickup:()=>mill??depot,planeMesh:plane,cropName:p=>p.crop,FIELD_LOOKUP:{raw:{label:'Solo neutro'},ripe:{label:'Pronto para colher'}}};
 const code=source.slice(source.indexOf('function vehicleCard('),source.indexOf('function bind(){'));
 runInNewContext(code+'\nshowVehicles();',ctx);
 const cards=()=>body.children.flatMap(n=>n.children).filter(n=>n.className==='vehicle-card');
 const groups=()=>body.children.filter(n=>n.className==='panel-group').map(n=>n.textContent);
 const by=name=>cards().find(x=>x.children[0].textContent===name);
 return {events,panel,body,cards,by,groups};
}
test('mapa aponta para uma tela dedicada, sem quatro atalhos de veículos nem referências antigas',()=>{
 const nav=html.match(/<nav[^>]*>([\s\S]*?)<\/nav>/)[1];
 assert.match(nav,/id="vehicles" aria-haspopup="dialog"/);
 assert.match(source,/el\('vehicles'\)\.onclick=.+showVehicles\(\)/);
 for(const id of ['compact','tractor','plane','truck']){
  assert(!nav.includes('id="'+id+'"'));
  assert(!source.includes("el('"+id+"')"));
 }
});
test('tela reúne cinco veículos e explica caminhão, avião e colheitadeira indisponíveis',()=>{
 const m=setup();assert.equal(m.panel.title,'Veículos');assert.equal(m.cards().length,5);
 assert.deepEqual(m.groups(),['Lavoura','Transporte e trilha']);
 assert.match(m.by(SET7_NAMES.truck).children[1].textContent,/instalar uma moenda ou montar um depósito/);
 assert(!setup({depot:{kind:'depot'}}).by(SET7_NAMES.truck).disabled,'um depósito também libera o caminhão');
 assert(m.by(SET7_NAMES.truck).disabled);assert(m.by(SET7_NAMES.plane).disabled);assert(m.by(SET7_NAMES.combine).disabled);
 m.by(SET7_NAMES.compact).onclick();m.by(SET7_NAMES.tractor).onclick();
 assert.deepEqual(m.events,[['compact'],['tractor']]);
});
test('caminhão e avião usam as entradas existentes; colheitadeira confirma o campo escolhido',()=>{
 const m=setup({pose:{},plane:true,fields:[{id:3,stage:'raw',crop:'Trigo'},{id:9,stage:'ripe',crop:'Milho'}]});
 m.by(SET7_NAMES.truck).onclick();m.by(SET7_NAMES.plane).onclick();m.by(SET7_NAMES.combine).onclick();
 assert.equal(m.panel.title,SET7_NAMES.combine);
 assert.equal(m.by('Campo 9').children[1].textContent,'Milho · Pronto para colher');
 m.by('Campo 9').onclick();assert.deepEqual(m.events,[['truck'],['plane'],['drive',9,'harvest']]);
 m.body.children.at(-1).onclick();assert.equal(m.panel.title,'Veículos');
 const only=setup({mill:{},fields:[{id:2}]});assert(!only.by(SET7_NAMES.truck).disabled);
 only.by(SET7_NAMES.combine).onclick();assert.deepEqual(only.events,[['drive',2,'harvest']]);
});

test('menu principal agrupa cada ação uma única vez e mantém as entradas da fazenda',()=>{
 const hud=html.slice(html.indexOf('<header id="hud">'),html.indexOf('</header>'));
 const groups=[...hud.matchAll(/<section class="menu-group" aria-label="([^"]+)">([\s\S]*?)<\/section>/g)]
  .map(([,name,body])=>[name,[...body.matchAll(/<button id="([^"]+)"/g)].map(m=>m[1])]);
 assert.deepEqual(groups,[
  ['Fazenda',['homePlot','mark','inventory','helpersMenu']],['Frota e comércio',['vehicles','companies']],
  ['Construir',['construction','earthMenu']],['Jogo',['save','gameMenu']]
 ]);
 for(const id of ['flourOrder','walk','quickMenu','linkFields','linkStock','linkFleet','linkTrade',...groups.flatMap(g=>g[1])])
  assert.equal(html.split('id="'+id+'"').length,2,id);
 for(const [,icon] of html.matchAll(/href="#(mi-[a-z]+)"/g))assert(html.includes('<symbol id="'+icon+'"'),icon);
});
