// Interface do armazenamento: configuração de cada estrutura, painel central e avisos. Só DOM.
import {plural} from './condition-view-001.js?v=002';

const LEVEL={ok:{label:'Normal',color:'#4fd873'},full:{label:'Cheio',color:'#ffcf3f'},low:{label:'Estoque baixo',color:'#ff8a3c'},critical:{label:'Estoque crítico',color:'#ff4b3e'}};
const KIND={general:'Sólidos',bulk:'Granel',fluid:'Fluidos'},MODES={in:'Entrada',out:'Saída',off:'Desligada'},SIDES=['Frente','Direita','Fundo','Esquerda'],ARROWS=['→','↓','←','↑'];
const number=new Intl.NumberFormat('pt-BR');
export const unitOf=type=>['tank','industrialtank'].includes(type)?'L':'UV';
export const shareText=d=>{const p=100*d.used/d.capacity;return (p>0&&p<1?'<1':Math.floor(p))+'%';};
const productName=(core,d,k)=>d.kind==='fluid'?core.FLUID_NAMES[k]:core.cargoName(k);
// Características de uma categoria, para o catálogo.
export function depotText(core,type){
 const d=core.depots[type],s=d.size,unit=unitOf(type);
 return s+' × '+s+' · '+number.format(d.capacity)+' '+unit+' · '+({general:'vários produtos',bulk:'um produto a granel por vez',fluid:'um fluido por vez'}[d.kind])+
  ' · '+(d.lanes?'cada porta move ':'recebe ')+number.format(d.flow[0])+(unit==='L'?' L':'')+(d.lanes?' por minuto.':' e entrega '+number.format(d.flow[1])+(unit==='L'?' L':'')+' por minuto.')+
  (type==='smartwarehouse'?' '+core.ELECTRIC_POWER[type]+' kW durante as transferências. Três entradas E1–E3 e três saídas S1–S3, cada uma com filtro. Sem energia, o estoque fica preservado e a retirada manual continua.':
   ' Não usa energia.'+(d.configurable?d.kind==='fluid'?' Aceita reserva mínima e limite.':' Portas, reservas e limites configuráveis.':''))+(d.next?' Pode evoluir no lugar.':'');
}

// Seções de configuração de uma estrutura. Tudo aqui vale à distância: nada move materiais.
export function depotSettingsPanel(core,p,{element,button,select,act,evolved}){
 const root=element('div','powerPanel conditionPanel depotSettings'),data=()=>core.depotState(p.x,p.z),first=data();
 if(!first)return root;
 const done=(ok,text)=>act(ok?{ok:true,text}:{ok:false,reason:'Valor inválido'});
 const field=(label,control)=>{const e=element('label','conditionField');e.append(element('span','ui-caption',label),control);return e;};
 const choice=(options,label,value,change)=>{const s=select(options,label);s.value=String(value);s.onchange=()=>change(s.value);return s;};
 const count=(label,value,max)=>{const i=element('input');i.type='number';i.inputMode='numeric';i.min='0';i.step='1';if(max)i.max=String(max);i.value=value;i.setAttribute('aria-label',label);return i;};
 const products=()=>first.kind==='fluid'?Object.entries(core.FLUID_NAMES):(first.kind==='bulk'?core.bulkProducts:core.cargoKeys).map(k=>[k,core.cargoName(k)]).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR'));
 // O conteúdo só é montado ao abrir: a lista de produtos é longa.
 const section=(title,draw)=>{
  const d=element('details','ui-card'),page=element('div','conditionGroups');d.append(element('summary','',title),page);
  const redraw=()=>{page.replaceChildren();draw(page,redraw);};
  d.addEventListener('toggle',()=>{if(d.open&&!page.childElementCount)redraw();});root.append(d);return d;
 };
 if(first.configurable&&first.kind!=='fluid')section('Portas e distribuição',(page,redraw)=>{
  const d=data(),smart=d.type==='smartwarehouse',options=products(),size=core.depots[d.type].size;
  page.append(field('Distribuição das saídas',choice([['balanced','Equilibrada'],['priority','Por prioridade']],'Distribuição das saídas',d.mode,v=>{done(core.setStorageMode(p.x,p.z,v),'Distribuição alterada.');redraw();})));
  for(const q of core.storagePorts(p.x,p.z)){
   if(smart&&q.p>2&&d.mode!=='priority')continue; // S1 a S3 têm controles próprios
   const name=smart?q.label:SIDES[Math.floor(q.p/size)]+' '+(q.p%size+1),row=element('div','ui-card portRow'),head=element('span','portName',name+' '+ARROWS[q.mode==='in'?(q.d+2)%4:q.d]);
   row.dataset.mode=q.mode;head.append(element('small','ui-caption',q.mode==='off'?'Fechada':q.linked?'Ligada':'Sem ligação'));
   const set=change=>{done(core.setStoragePort(p.x,p.z,q.p,change),name+' alterada.');redraw();},fields=element('div','conditionFields');
   if(!(smart&&q.p>2)){
    fields.append(field('Função',choice(q.modes.map(m=>[m,MODES[m]]),'Função: '+name,q.mode,v=>set({mode:v}))));
    if(q.mode!=='off')fields.append(field('Produto',choice([['all','Todos'],...options],'Produto: '+name,q.filter,v=>set({filter:v}))));
   }
   if(q.mode==='out'&&d.mode==='priority')fields.append(field('Prioridade',choice([[3,'Alta'],[2,'Normal'],[1,'Baixa']],'Prioridade: '+name,q.priority,v=>set({priority:Number(v)}))));
   row.append(head,fields);page.append(row);
  }
  page.append(element('span','ui-caption','Mudar uma porta não mexe no que já está nas esteiras.'));
 });
 if(first.configurable)section('Reserva mínima e limite',(page,redraw)=>{
  const d=data(),held=Object.keys(d.stock).filter(k=>d.stock[k]>0),all=products(),unit=first.kind==='fluid'?' (L)':'';
  page.append(element('span','powerNote','A reserva não sai pelas portas nem pelos braços. O limite só bloqueia novas entradas.'));
  const product=choice(all,'Produto da regra',d.product??held[0]??all[0][0],()=>fill()),min=count('Reserva mínima',''),max=count('Limite máximo',''),fields=element('div','conditionFields');
  const fill=()=>{const r=data().rules[product.value]??{};min.value=r.min??0;max.value=r.max??'';max.placeholder='Sem limite';};
  fields.append(field('Produto',product),field('Reserva mínima'+unit,min),field('Limite máximo'+unit,max));fill();
  page.append(fields,button('Aplicar regra',()=>{const ok=core.setStorageRule(p.x,p.z,product.value,{min:Number(min.value||0),max:max.value===''?null:Number(max.value)});done(ok,'Regra aplicada.');if(ok)redraw();}));
  for(const [k,r] of Object.entries(d.rules)){
   const row=element('div','powerAlert conditionRow');row.style.setProperty('--state','#7f93a3');
   row.append(element('span','',productName(core,first,k)+(r.min?' · reserva '+number.format(r.min):'')+(r.max!==undefined?' · limite '+number.format(r.max):'')),
    button('Excluir',()=>{done(core.setStorageRule(p.x,p.z,k,{}),'Regra excluída.');redraw();}));page.append(row);
  }
 });
 section('Alertas',(page,redraw)=>{
  const d=data();
  page.append(field('Esta estrutura',choice([['category','Seguir a categoria'],['own','Limites próprios'],['off','Sem alertas']],'Alertas desta estrutura',!d.ownAlert?'category':d.alert.on?'own':'off',v=>{
   done(core.setStorageAlert(p.x,p.z,v==='category'?null:{...core.alertCategory(d.type),on:v==='own'}),'Alertas alterados.');redraw();})));
  if(d.ownAlert&&d.alert.on)page.append(limitFields(d.alert,{element,field,count,button},l=>{const ok=core.setStorageAlert(p.x,p.z,l);done(ok,'Alertas alterados.');if(ok)redraw();}));
 });
 if(first.next){
  const card=element('div','ui-card conditionGroups'),actions=element('div','conditionActions'),next=core.depots[first.next],name=core.N[first.next];
  card.append(element('strong','','Evolução'),element('span','powerNote',name+': '+number.format(next.capacity)+' '+unitOf(first.next)+', '+next.size+' × '+next.size+'. O conteúdo e os ajustes ficam. Usa 1 kit e devolve o atual.'));
  const plan=core.evolutionPlan(p.x,p.z),b=button('Evoluir',()=>{const r=core.evolveStorage(p.x,p.z);if(r.ok)evolved(r);else act(r);});
  b.disabled=!plan.ok;actions.append(b);if(!plan.ok)actions.append(element('span','ui-caption',plan.reason+'.'));
  card.append(actions);root.append(card);
 }
 return root;
}
function limitFields(limits,{element,field,count,button},apply){
 const box=element('div','conditionGroups'),fields=element('div','conditionFields'),low=count('Baixo até, em %',limits.low,100),critical=count('Crítico até, em %',limits.critical,100),full=count('Cheio a partir de, em %',limits.full,100);
 fields.append(field('Baixo até (%)',low),field('Crítico até (%)',critical),field('Cheio a partir de (%)',full));
 box.append(fields,button('Aplicar limites',()=>apply({on:true,low:Number(low.value),critical:Number(critical.value),full:Number(full.value)})),element('span','ui-caption','Zero desliga o aviso. Um produto abaixo da reserva mínima também avisa.'));
 return box;
}

// Painel central: consulta, localização e configuração. Não transfere materiais.
const SHOWN=40,TABS=[['places','Estruturas'],['stock','Produtos'],['alerts','Alertas']];
let view={tab:'places',type:'all',product:null};
export function createStoragePanel(core,{element,button,select,names,locate,configure,act,icon}){
 const root=element('div','powerPanel conditionPanel storagePanel'),head=element('div','ui-card powerState'),title=element('strong'),text=element('span','powerNote');
 head.setAttribute('role','status');head.append(title,text);
 const tabs=element('div','toolChoices conditionTabs storageTabs'),page=element('div','conditionGroups'),tabButtons=new Map();let draw=()=>{};
 for(const [id,label] of TABS){const b=button(label,()=>show(id));tabButtons.set(id,b);tabs.append(b);}
 root.append(head,tabs,page);
 const nameOf=type=>names[type]||core.N[type]||type,types=Object.keys(core.depots);
 const place=d=>nameOf(d.type)+' ('+d.position.x+', '+d.position.z+')';
 function row(d,detail,color=LEVEL[d.level].color){
  const e=element('div','powerAlert conditionRow'),info=element('span'),tools=element('div','conditionActions'),bar=element('progress');
  e.style.setProperty('--state',color);bar.max=d.capacity;bar.value=Math.min(d.used,d.capacity);bar.setAttribute('aria-label','Ocupação');
  info.append(element('strong','',place(d)),element('br'),detail,bar);tools.append(button('Ver',()=>locate(d.position)),button('Configurar',()=>configure(d.position)));e.append(info,tools);return e;
 }
 // Armazém Inteligente parado: o motivo já está no estado da máquina.
 const stopped=d=>{const m=core.grid[d.index];return m?.type==='smartwarehouse'&&(!m.electricOn||m.status==='Em manutenção')?m.status:null;};
 const contentsText=d=>{const list=Object.entries(d.stock).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);return list.length?list.slice(0,3).map(([k,n])=>productName(core,d,k)+' '+number.format(n)+(d.kind==='fluid'?' L':'')).join(', ')+(list.length>3?' e mais '+(list.length-3):''):'Vazio';};
 // Não refaz a página enquanto o jogador usa um campo.
 const editing=()=>page.contains(document.activeElement)&&['SELECT','INPUT'].includes(document.activeElement.tagName);
 function places(){
  const filter=select([['all','Todas as categorias'],...types.map(t=>[t,nameOf(t)])],'Categoria'),list=element('div','ui-card powerList');filter.value=view.type;let key=null;
  filter.onchange=()=>{view.type=filter.value;key=null;refresh();};page.append(filter,list);
  return all=>{
   const rows=all.filter(d=>view.type==='all'||d.type===view.type).sort((a,b)=>Object.keys(LEVEL).indexOf(b.level)-Object.keys(LEVEL).indexOf(a.level)||b.used/b.capacity-a.used/a.capacity),shown=rows.slice(0,SHOWN);
   const next=JSON.stringify([rows.length,shown.map(d=>[d.index,d.level,stopped(d),d.stock])]);if(next===key)return;key=next;
   list.replaceChildren(...shown.map(d=>row(d,shareText(d)+' · '+number.format(d.used)+' / '+number.format(d.capacity)+' '+unitOf(d.type)+(d.level==='ok'?'':' · '+LEVEL[d.level].label)+(stopped(d)?' · Parado: '+stopped(d).toLowerCase():'')+' · '+contentsText(d),d.level==='ok'&&stopped(d)?LEVEL.low.color:undefined)));
   if(!rows.length)list.append(element('span','ui-caption','Nenhuma estrutura nesta categoria.'));
   if(rows.length>SHOWN)list.append(element('span','ui-caption','Mais '+(rows.length-SHOWN)+'. Filtre por categoria.'));
  };
 }
 function stock(){
  const list=element('div','ui-card powerList');page.append(list);let key=null;
  return all=>{
   const total=new Map();
   for(const d of all)for(const [k,n] of Object.entries(d.stock))if(n>0){const id=(d.kind==='fluid'?'f:':'s:')+k,t=total.get(id)??{k,d,n:0,at:[]};t.n+=n;t.at.push([d,n]);total.set(id,t);}
   const next=JSON.stringify([view.product,[...total].map(([id,t])=>[id,t.n,t.at.length])]);if(next===key)return;key=next;list.replaceChildren();
   for(const [id,t] of [...total].sort((a,b)=>productName(core,a[1].d,a[1].k).localeCompare(productName(core,b[1].d,b[1].k),'pt-BR'))){
    const b=button('',()=>{view.product=view.product===id?null:id;refresh();});b.className='productRow';b.setAttribute('aria-expanded',String(view.product===id));
    b.append(t.d.kind==='fluid'?element('span','',''):icon(t.k),element('span','',productName(core,t.d,t.k)),element('strong','',number.format(t.n)+(t.d.kind==='fluid'?' L':'')),element('small','ui-caption',plural(t.at.length,'estrutura','estruturas')));list.append(b);
    if(view.product===id)for(const [d,n] of t.at.slice(0,SHOWN))list.append(row(d,number.format(n)+(d.kind==='fluid'?' L':' unidades')+' · ocupação '+shareText(d)));
   }
   if(!total.size)list.append(element('span','ui-caption','Nenhum material armazenado.'));
  };
 }
 function alerts(){
  const field=(label,control)=>{const e=element('label','conditionField');e.append(element('span','ui-caption',label),control);return e;};
  const count=(label,value,max)=>{const i=element('input');i.type='number';i.inputMode='numeric';i.min='0';i.max=String(max);i.step='1';i.value=value;i.setAttribute('aria-label',label);return i;};
  const render=()=>{
   page.replaceChildren(element('span','powerNote','Limites por categoria. Cada estrutura pode ter os próprios, em Configurar.'));
   for(const type of types){
    const now=core.alertCategory(type),card=element('div','ui-card conditionGroups'),on=select([['1','Avisar'],['0','Não avisar']],'Alertas: '+nameOf(type));on.value=now.on?'1':'0';
    const save=l=>{const ok=core.setAlertCategory(type,l);act(ok?{ok:true,text:'Alertas alterados.'}:{ok:false,reason:'Valor inválido'});if(ok){render();refresh();}};
    on.onchange=()=>save({...now,on:on.value==='1'});card.append(field(nameOf(type)+' · '+KIND[core.depots[type].kind],on));
    if(now.on)card.append(limitFields(now,{element,field,count,button},save));page.append(card);
   }
  };
  render();return ()=>{};
 }
 const pages={places,stock,alerts};
 function show(id){
  view.tab=id;for(const [k,b] of tabButtons){b.classList.toggle('active',k===id);b.setAttribute('aria-pressed',String(k===id));}
  page.replaceChildren();draw=pages[id]();refresh();
 }
 function refresh(){
  const all=core.storageOverview(),count={full:0,low:0,critical:0},worst=['critical','low','full'].find(l=>all.some(d=>d.level===l))??'ok',idle=all.filter(stopped).length;
  for(const d of all)if(d.level in count)count[d.level]++;
  head.style.setProperty('--state',LEVEL[worst==='ok'&&idle?'low':worst].color);
  title.textContent=!all.length?'Nenhuma estrutura de armazenamento':worst==='ok'?'Estoques em ordem':[count.critical&&count.critical+' em nível crítico',count.low&&count.low+' com estoque baixo',count.full&&plural(count.full,'cheia','cheias')].filter(Boolean).join(' · ');
  if(idle)title.textContent+=' · '+plural(idle,'armazém parado','armazéns parados');
  const part=(list,unit)=>{const used=list.reduce((n,d)=>n+d.used,0),cap=list.reduce((n,d)=>n+d.capacity,0);return list.length?number.format(used)+' / '+number.format(cap)+' '+unit:null;};
  text.textContent=all.length?[plural(all.length,'estrutura','estruturas'),part(all.filter(d=>d.kind!=='fluid'),'UV'),part(all.filter(d=>d.kind==='fluid'),'L')].filter(Boolean).join(' · ')+'. Materiais só se movem por esteiras, braços, tubos ou à mão.':'Construa um Depósito para guardar materiais.';
  if(!editing())draw(all);
 }
 show(view.tab);
 return {root,refresh,show};
}

// Avisa uma vez quando uma estrutura muda de nível, juntando todas numa mensagem. O mesmo nível só
// volta a avisar depois de três verificações seguidas fora dele.
const CALM=3;
export function createStorageAlerts(){
 let known=new Map(),world=null;
 return core=>{
  const first=world!==core,now=new Map(),fresh={critical:0,low:0,full:0};
  for(const {index,level} of core.storageOverview()){
   const m=core.grid[index],before=first?null:known.get(m),state=new Map();
   for(const [l,calm] of before??[])if(l===level)state.set(l,0);else if(calm+1<CALM)state.set(l,calm+1);
   if(level!=='ok'&&!state.has(level)){state.set(level,0);if(!first)fresh[level]++;}
   now.set(m,state);
  }
  known=now;world=core;
  const parts=[fresh.critical&&plural(fresh.critical,'estrutura com estoque crítico','estruturas com estoque crítico'),fresh.low&&plural(fresh.low,'estrutura com estoque baixo','estruturas com estoque baixo'),fresh.full&&plural(fresh.full,'estrutura cheia','estruturas cheias')].filter(Boolean);
  return parts.length?{text:parts.join(' · ')+'.',severe:fresh.critical>0}:null;
 };
}
