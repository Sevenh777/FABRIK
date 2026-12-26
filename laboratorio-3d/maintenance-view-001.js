// Interface da manutenção: ficha da máquina, painel da condição industrial, estação e avisos. Só DOM.
import {conditionLevels,conditionText,conditionSummary,percent,plural} from './condition-view-001.js?v=002';

const WHY={corrective:'Corretiva',preventive:'Preventiva',predictive:'Preditiva'},MODE={manual:'Manual',station:'Estação'};
const STATUS={service:'Em serviço',parts:'Aguardando peças',power:'Estação sem energia',off:'Estação desligada',worn:'Estação parada por desgaste',range:'Fora do alcance das estações',queue:'Na fila',
 walk:'Aguardando sua presença',slack:'Aguardando folga na rede elétrica'};
const PAUSED=['parts','power','off','worn','range','slack'];
const seconds=n=>n<90?n+' s':Math.round(n/60)+' min';
const kitName=(core,k,n)=>core.I[k][0].replace(/^Kit/,n===1?'kit':'kits').replace(/ (\S+)$/,(a,w)=>' '+(n===1?w:w+'s'));
export const kitCount=(core,k,n)=>n+' '+kitName(core,k,n);
const dayText=d=>d<1/24?'menos de 1 h':d<1?Math.round(d*24)+' h':d<10?d.toLocaleString('pt-BR',{maximumFractionDigits:1})+' dias':Math.round(d)+' dias';
export function forecastText(c){
 if(c.level==='stopped'||c.level==='critical')return 'Já está em condição crítica.';
 return c.forecast===null?c.integrity>=1?'Sem desgaste a prever.':'Previsão disponível após um período de operação.':'Condição crítica em cerca de '+dayText(c.forecast)+' de fábrica.';
}
export function orderText(o){
 const goal=o.goal>=1?'100%':percent(o.goal);
 return STATUS[o.status]+' · '+percent(o.integrity)+' → '+goal+(o.status==='service'?' · '+seconds(o.seconds):'');
}
const partsText=(core,needs)=>Object.entries(needs).map(([k,n])=>kitCount(core,k,n)).join(', ');
// Quantos kits as máquinas da categoria pedem de 0 a 100%.
export function fullText(core,kit){
 const all=Object.entries(core.maintenance.fullKits).filter(([k])=>core.maintenance.kits[core.maintenance.kitFor(k)]===kit).map(([,n])=>n);
 return 'Recuperação completa: de '+Math.min(...all)+' a '+Math.max(...all)+' unidades, conforme o porte da máquina.';
}
const tag=(e,name)=>{e.dataset.service=name;return e;};
function kitsFor(core,list,part){
 const out={};for(const c of list){const k=core.conditionAt(...Object.values(core.coords(c.index)));out[k.kit]=(out[k.kit]||0)+(part?Math.min(part,k.need):k.need);}
 return out;
}

// Ficha da máquina: integridade, previsão, ordem em andamento e pedidos de manutenção.
export function conditionCard(core,p,{element,button,act,openPanel}){
 if(!core.conditionAt(p.x,p.z))return null;
 const card=element('div','ui-card conditionCard'),title=element('strong'),bar=element('progress'),text=element('span','powerNote'),
  ahead=element('span','powerNote'),kits=element('span','powerNote'),order=element('strong','orderLine'),actions=element('div','conditionActions');
 // O treinamento pode trocar o campo por um botão: o texto vai para o que estiver no cartão.
 kits.dataset.field='kits';
 bar.max=1;bar.setAttribute('aria-label','Integridade');
 card.append(title,bar,text,ahead,kits,order,actions);let key=null;
 card.refresh=()=>{
  const c=core.conditionAt(p.x,p.z);if(!c)return;
  const generator=core.powerNodes[c.type]?.kind==='generator',o=c.order;
  card.style.setProperty('--state',conditionLevels[c.level].color);
  title.textContent='Integridade '+percent(c.integrity);bar.value=c.integrity;text.textContent=conditionText(c,generator);ahead.textContent=forecastText(c);
  order.hidden=!o;if(o)order.textContent=MODE[o.mode]+' · '+orderText(o);
  const need=kitCount(core,c.kit,c.need),field=card.querySelector('[data-field=kits]');field.hidden=c.integrity>=1;field.textContent='Para 100%: '+need+' · Você tem '+core.inv[c.kit];
  const next=JSON.stringify([o?.mode,c.integrity<1,need,c.reachable]);if(next===key)return;key=next;
  const run=(label,job)=>button(label,()=>{act(job());card.refresh();});
  actions.replaceChildren();
  if(c.integrity<1){
   if(o?.mode!=='manual')actions.append(tag(run('Manutenção manual · '+need,()=>core.maintenance.order([c.index],{mode:'manual'})),'manual'));
   if(c.need>1&&!o)actions.append(tag(run('Só 1 kit · +'+percent(1/core.maintenance.fullKits[c.type]),()=>core.maintenance.order([c.index],{mode:'manual',kits:1})),'single'));
   if(c.reachable&&o?.mode!=='station')actions.append(run('Enviar à estação',()=>core.maintenance.order([c.index],{mode:'station'})));
  }
  if(o)actions.append(run('Cancelar manutenção',()=>({ok:core.maintenance.cancel(c.index),text:'Manutenção cancelada. Os kits fechados voltaram.'})));
  actions.append(button('Condição industrial',openPanel));
 };
 card.refresh();return card;
}

const SHOWN=25,TABS=[['machines','Máquinas'],['orders','Ordens'],['auto','Automação'],['kits','Kits']];
let view={tab:'machines',below:.9,part:0,categories:new Set()};
export function createConditionPanel(core,{element,button,select,names,locate,act,sellerText}){
 const m=core.maintenance,root=element('div','powerPanel conditionPanel'),head=element('div','ui-card powerState'),title=element('strong'),text=element('span','powerNote');
 head.setAttribute('role','status');head.append(title,text);
 const tiles=element('div','powerTiles'),values={};
 for(const level of ['stopped','critical','worn','good']){const e=element('div','ui-card');values[level]=element('strong');e.append(element('span','ui-caption',conditionLevels[level].label),values[level]);tiles.append(e);}
 const tabs=element('div','toolChoices conditionTabs'),page=element('div','conditionGroups'),tabButtons=new Map();
 for(const [id,label] of TABS){const b=button(label,()=>show(id));b.dataset.condition=id;tabButtons.set(id,b);tabs.append(b);}
 root.append(head,tiles,tabs,page);
 let draw=()=>{};
 const nameOf=type=>names[type]||core.N[type]||type,field=(label,control)=>{const e=element('label','conditionField');e.append(element('span','ui-caption',label),control);return e;};
 const choice=(options,label,value,change)=>{const s=select(options,label);s.value=String(value);s.onchange=()=>change(s.value);return s;};
 const update=()=>{draw(true);refresh();};

 // Seleção por categoria e por máquina.
 function machines(){
  const picked=new Set(),chips=element('div','conditionChips'),summary=element('span','powerNote'),list=element('div','ui-card powerList'),actions=element('div','conditionActions');
  const matches=()=>core.machineConditions().filter(c=>c.integrity<1&&!c.ordered&&c.integrity<=view.below&&(!view.categories.size||view.categories.has(c.category)));
  for(const [id,label] of Object.entries(m.categories)){
   const b=button(label,()=>{view.categories.has(id)?view.categories.delete(id):view.categories.add(id);b.setAttribute('aria-pressed',String(view.categories.has(id)));picked.clear();draw(true);});
   b.setAttribute('aria-pressed',String(view.categories.has(id)));chips.append(b);
  }
  const below=choice([[1,'Qualquer desgaste'],[.9,'Até 90%'],[.75,'Até 75%'],[.5,'Até 50%'],[.1,'Condição crítica']],'Integridade',view.below,v=>{view.below=Number(v);picked.clear();draw(true);});below.dataset.below='';
  const part=choice([[0,'Completa'],[1,'1 kit por máquina'],[2,'2 kits por máquina'],[3,'3 kits por máquina']],'Recuperação',view.part,v=>{view.part=Number(v);draw(true);});
  const fields=element('div','conditionFields');fields.append(field('Integridade',below),field('Recuperação',part));
  const send=mode=>button(mode==='manual'?'Manutenção manual':'Enviar às estações',()=>{
   const all=matches(),chosen=picked.size?all.filter(c=>picked.has(c.index)):all;
   const r=m.order(chosen.map(c=>c.index),{mode,kits:view.part||null});
   act(r.ok?{ok:true,text:plural(r.count,'ordem criada','ordens criadas')+(r.far?' · '+plural(r.far,'máquina','máquinas')+' fora do alcance':'')+(mode==='manual'?'. Vá até as máquinas no Modo operacional.':'.')}:r);
   if(r.ok)picked.clear();update();
  });
  const manual=send('manual'),station=send('station');actions.append(manual,station);
  page.append(chips,fields,summary,actions,list);let key=null;
  return force=>{
   const all=matches(),rows=all.slice(0,SHOWN),chosen=picked.size?all.filter(c=>picked.has(c.index)):all;
   manual.disabled=station.disabled=!chosen.length;station.hidden=!core.grid.some(g=>m.stations[g?.type]);
   const next=JSON.stringify([rows.map(c=>[c.index,percent(c.integrity)]),chosen.length,view.part]);if(!force&&next===key)return;key=next;
   summary.textContent=!all.length?'Nenhuma máquina com esse desgaste sem ordem.':(picked.size?plural(chosen.length,'selecionada','selecionadas'):'Todas as '+plural(all.length,'máquina','máquinas'))+' · '+partsText(core,kitsFor(core,chosen,view.part));
   list.replaceChildren();list.hidden=!rows.length;
   for(const c of rows){
    const row=element('label','powerAlert conditionRow'),box=element('input');box.type='checkbox';box.checked=picked.has(c.index);
    box.onchange=()=>{box.checked?picked.add(c.index):picked.delete(c.index);draw(true);};
    row.style.setProperty('--state',conditionLevels[c.level].color);
    row.append(box,element('span','',nameOf(c.type)+' · '+percent(c.integrity)+(c.failing?' · em falha':'')+(c.forecast?' · crítica em '+dayText(c.forecast):'')),tag(button('Ver',()=>locate(core.coords(c.index))),c.index));list.append(row);
   }
   if(all.length>rows.length)list.append(element('span','ui-caption','Mais '+(all.length-rows.length)+'. Sem marcar nenhuma, a ordem vale para todas.'));
  };
 }
 function orders(){
  const summary=element('span','powerNote'),list=element('div','ui-card powerList'),actions=element('div','conditionActions');
  const clear=button('Cancelar todas',()=>{act({ok:true,text:plural(m.cancelAll(),'ordem cancelada','ordens canceladas')+'. Os kits fechados voltaram.'});update();});
  actions.append(clear);page.append(summary,actions,list);let key=null;
  return force=>{
   const all=m.orders().sort((a,b)=>(b.status==='service')-(a.status==='service')),rows=all.slice(0,SHOWN);
   const next=JSON.stringify([all.length,rows.map(o=>[o.index,o.mode,o.why,o.priority,orderText(o)])]);if(!force&&next===key)return;key=next;
   const busy=all.filter(o=>o.status==='service').length,stuck=all.filter(o=>PAUSED.includes(o.status)).length;
   summary.textContent=all.length?plural(all.length,'ordem','ordens')+' · '+busy+' em serviço'+(stuck?' · '+plural(stuck,'pausada','pausadas'):''):'Nenhuma ordem de manutenção.';
   // Não refaz a lista enquanto o jogador escolhe uma prioridade.
   if(!force&&list.contains(document.activeElement)&&document.activeElement.tagName==='SELECT')return;
   clear.hidden=list.hidden=!all.length;list.replaceChildren();
   for(const o of rows){
    const row=element('div','powerAlert conditionRow'),info=element('span'),tools=element('div','conditionActions');
    row.style.setProperty('--state',PAUSED.includes(o.status)?'#ff8a3c':o.status==='service'?'#4fd873':'#7f93a3');
    info.append(element('strong','',nameOf(o.type)),element('br'),orderText(o),element('br'),element('small','ui-caption',WHY[o.why]+' · '+MODE[o.mode]+' · '+kitCount(core,o.kit,o.need)));
    tools.append(choice(m.rules&&[[2,'Alta'],[1,'Normal'],[0,'Baixa']],'Prioridade de '+nameOf(o.type),o.priority,v=>{m.setPriority(o.index,Number(v));act({ok:true});update();}),
     button('Ver',()=>locate(core.coords(o.index))),button('Cancelar',()=>{m.cancel(o.index);act({ok:true,text:'Manutenção cancelada. Os kits fechados voltaram.'});update();}));
    row.append(info,tools);list.append(row);
   }
   if(all.length>rows.length)list.append(element('span','ui-caption','Mais '+(all.length-rows.length)));
  };
 }
 function automation(){
  const s=m.settings(),range=(a,b,step,unit)=>Array.from({length:Math.round((b-a)/step)+1},(_,i)=>{const v=Math.round((a+i*step)*100)/100;return [v,unit(v)];});
  const set=change=>{if(!m.setAutomation(change))act({ok:false,reason:'Valor inválido'});else act({ok:true});update();};
  const card=element('div','ui-card conditionFields');
  card.append(
   field('Preventiva: iniciar abaixo de',choice([['','Desativada'],...range(...m.rules.preventiveLimits,.1,v=>Math.round(v*100)+'%')],'Preventiva',s.preventive??'',v=>set({preventive:v===''?null:Number(v)}))),
   field('Preditiva: iniciar antes da condição crítica',choice([['','Desativada'],...[1,3,5,10,20,30].map(d=>[d,plural(d,'dia','dias')])],'Preditiva',s.predictive??'',v=>set({predictive:v===''?null:Number(v)}))),
   field('Recuperação automática',choice([['','Completa'],[1,'1 kit'],[2,'2 kits'],[3,'3 kits']],'Recuperação automática',s.kits??'',v=>set({kits:v===''?null:Number(v)}))));
  const order=element('div','ui-card conditionFields');order.append(element('strong','','Prioridade por categoria'));
  for(const [id,label] of Object.entries(m.categories))order.append(field(label,choice([[2,'Alta'],[1,'Normal'],[0,'Baixa']],'Prioridade: '+label,s.priorities[id]??1,v=>{m.setCategoryPriority(id,Number(v));act({ok:true});})));
  const note=element('span','powerNote');page.append(note,card,order);
  return ()=>{
   const n=core.grid.filter(g=>m.stations[g?.type]).length;
   note.textContent=(n?plural(n,'estação instalada','estações instaladas')+'. A automação vale para as máquinas ao alcance delas.':'A automação depende de Estações de Manutenção. Pesquise o projeto Manutenção automatizada no laboratório e faça a estação na Fabricadora.')+' Vem desativada.';
  };
 }
 function kits(){
  const card=element('div','ui-card powerList'),rows=[];
  card.append(element('strong','','Caixa de ferramentas'),element('span','powerNote','Permanente e reutilizável. Necessária na manutenção manual.'));page.append(card);
  for(const [k,kit] of Object.entries(m.kits)){
   const box=element('div','ui-card powerList'),stock=element('strong'),recipe=element('span','powerNote'),make=button('Fazer '+kit.batch+' à mão',()=>{const r=core.craftKit(k);act(r.ok?{ok:true,text:'+'+r.count+' '+core.I[k][0]}:r);refresh();});make.dataset.craft=k;
   const inputs=o=>Object.entries(o).map(([a,n])=>n+' '+core.I[a][0]).join(', ');
   box.append(stock,element('span','powerNote',{conventional:'Máquinas convencionais',electric:'Máquinas elétricas',advanced:'Máquinas avançadas'}[kit.tier]+'. '+fullText(core,kit)),
    element('span','powerNote','Na Montadora: '+inputs(kit.inputs)+', para '+kit.batch+' unidades. '+sellerText(k)),recipe,make);
   recipe.textContent='Emergência, sem máquinas: '+inputs(kit.emergency)+', para '+kit.batch+' unidades.';page.append(box);rows.push({k,kit,stock,make});
  }
  return ()=>{for(const {k,kit,stock,make} of rows){stock.textContent=core.I[k][0]+' · '+core.inv[k];make.disabled=Object.entries(kit.emergency).some(([a,n])=>core.inv[a]<n);}};
 }
 const pages={machines,orders,auto:automation,kits};
 function show(id){
  view.tab=id;for(const [k,b] of tabButtons){b.classList.toggle('active',k===id);b.setAttribute('aria-pressed',String(k===id));}
  page.replaceChildren();draw=pages[id]();draw(true);
 }
 function refresh(){
  const list=core.machineConditions(),s=conditionSummary(list),worst=['stopped','critical','worn'].find(l=>s.count[l])??'good';
  const label=!s.machines?'Nenhuma máquina instalada':worst==='good'?'Fábrica em boa condição':worst==='worn'?'Desgaste avançado em parte da fábrica':'Atenção necessária',lack=m.missing();
  title.textContent=label;head.style.setProperty('--state',conditionLevels[worst].color);
  text.textContent=(s.machines?'Integridade média de '+percent(s.average)+' em '+plural(s.machines,'máquina','máquinas')+(s.failing?' · '+plural(s.failing,'falha temporária','falhas temporárias')+' em recuperação':''):'Instale máquinas de produção, extração ou geração.')+
   (Object.keys(lack).length?' · Faltam peças para '+plural(Object.values(lack).reduce((a,b)=>a+b,0),'ordem','ordens')+'.':'');
  for(const level in values)values[level].textContent=s.count[level];
  tabButtons.get('orders').textContent='Ordens'+(m.size()?' · '+m.size():'');
  draw();
 }
 show(view.tab);refresh();
 return {root,refresh,show};
}

// Conteúdo próprio da estação: situação, serviços, alcance e evolução.
export function stationCard(core,p,{element,button,names,act,locate}){
 const card=element('div','ui-card powerList'),range=element('span','powerNote'),jobs=element('div','powerList'),up=element('div','conditionActions');
 card.append(element('strong','','Atendimento'),range,jobs,up);let key=null;
 card.refresh=()=>{
  const d=core.storageInfo(p.x,p.z);if(!d?.rule)return;
  range.textContent='Alcance de '+d.rule.reach+' células · '+plural(d.covered,'máquina','máquinas')+' · '+d.services.length+' de '+plural(d.rule.slots,'atendimento','atendimentos')+' · Ritmo '+d.rule.speed.toLocaleString('pt-BR')+'×';
  const next=JSON.stringify([d.services.map(o=>[o.index,orderText(o)]),d.next,core.kit[d.next]>0]);if(next===key)return;key=next;
  jobs.replaceChildren(...d.services.map(o=>{const row=element('div','powerAlert conditionRow');row.style.setProperty('--state','#4fd873');row.append(element('span','',(names[o.type]||core.N[o.type])+' · '+orderText(o)),button('Ver',()=>locate(core.coords(o.index))));return row;}));
  up.replaceChildren();
  if(d.next){
   const project=core.projectOf(d.next),b=button('Evoluir para '+core.N[d.next].replace(/^.* /,''),()=>act(core.upgradeStation(p.x,p.z),true));
   b.disabled=!core.sandbox&&!core.kit[d.next];
   up.append(b);if(b.disabled)up.append(element('span','ui-caption','Requer 1 kit da '+core.N[d.next]+', feito na Fabricadora'+(core.fabricationUnlocked(d.next)?'.':' com o projeto '+project.name+'.')));
  }
 };
 card.refresh();return card;
}
// Um aviso por mudança: quando passam a faltar peças de um kit, com o total de ordens paradas.
export function createMaintenanceAlerts(){
 let known=new Set(),world=null;
 return core=>{
  const lack=core.maintenance.missing(),keys=Object.keys(lack),fresh=world===core&&keys.some(k=>!known.has(k));
  known=new Set(keys);world=core;
  return fresh?{text:plural(Object.values(lack).reduce((a,b)=>a+b,0),'manutenção aguarda','manutenções aguardam')+' peças: '+keys.map(k=>core.I[k][0].toLowerCase()).join(', ')+'.',severe:false}:null;
 };
}
// Faixa do Modo operacional: o serviço em andamento ou o próximo da fila presencial.
export function presenceText(core,names,position){
 const m=core.maintenance;if(!position||!m.size())return '';
 const now=m.hand();if(now)return (names[now.type]||core.N[now.type])+' · '+orderText(now);
 const list=m.orders().filter(o=>o.mode==='manual');if(!list.length)return '';
 let best=null;
 for(const o of list){const p=core.coords(o.index),d=Math.hypot(p.x-position.x,p.z-position.z);if(!best||d<best.d)best={o,d};}
 return plural(list.length,'manutenção manual','manutenções manuais')+' · '+(best.o.status==='parts'?'Falta '+core.I[best.o.kit][0].toLowerCase():(names[best.o.type]||core.N[best.o.type])+' a '+Math.round(best.d)+' m');
}
