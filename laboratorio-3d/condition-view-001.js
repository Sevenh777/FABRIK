// Painel central da condição industrial, ficha da máquina e alertas agrupados. Só DOM.
export const conditionLevels={
 stopped:{label:'Paradas por desgaste',color:'#ff4b3e'},
 critical:{label:'Condição crítica',color:'#ff8a3c'},
 worn:{label:'Desgaste avançado',color:'#ffcf3f'},
 good:{label:'Boa condição',color:'#4fd873'},
};
const order=['good','worn','critical','stopped'],plural=(n,one,many)=>n+' '+(n===1?one:many);
// Nunca mostra 0% numa máquina que ainda opera, nem 100% numa já gasta.
export const percent=h=>(h<=0?0:h>=1?100:Math.max(1,Math.min(99,Math.round(h*100))))+'%';
const change=n=>Math.round(n*1000)/10;
const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
export function conditionText(c,generator){
 if(c.level==='stopped')return 'Operação interrompida. A máquina e os materiais estão preservados.';
 const loss=change(1-c.efficiency),extra=change(c.consumption-1);
 return (loss?(generator?'Potência':'Ritmo')+' −'+number.format(loss)+'%':(generator?'Potência':'Ritmo')+' normal')+
  (generator?'':' · '+(extra?'Consumo +'+number.format(extra)+'%':'Consumo normal'))+
  (c.failing?' · Falha temporária: volta em '+Math.ceil(c.failing*.4)+' s':'');
}
export function conditionSummary(list){
 const count={stopped:0,critical:0,worn:0,good:0};let total=0,failing=0;
 for(const c of list){count[c.level]++;total+=c.integrity;if(c.failing)failing++;}
 return {count,failing,machines:list.length,average:list.length?total/list.length:1};
}
// Avisa uma vez quando uma máquina piora de faixa, juntando todas numa só mensagem. Volta a valer
// para ela depois de um reparo. Ao abrir a partida, o estado atual é só registrado.
export function createConditionAlerts(){
 let known=null,world=null;
 return function check(core){
  const now=new Map(),fresh={stopped:0,critical:0};
  for(const {index,level} of core.machineConditions()){
   const m=core.grid[index],before=world===core?known.get(m)??'good':level;
   now.set(m,level);
   if(order.indexOf(level)>order.indexOf(before)&&level in fresh)fresh[level]++;
  }
  known=now;world=core;
  const parts=[fresh.stopped&&plural(fresh.stopped,'máquina parou','máquinas pararam')+' por desgaste',
   fresh.critical&&plural(fresh.critical,'máquina entrou','máquinas entraram')+' em condição crítica'].filter(Boolean);
  return parts.length?{text:parts.join(' · ')+'.',severe:fresh.stopped>0}:null;
 };
}
// Situação da máquina com o reparo. onRepair recebe o resultado do núcleo.
export function conditionCard(core,p,{element,button,money,onRepair,openPanel}){
 const c=core.conditionAt(p.x,p.z);if(!c)return null;
 const card=element('div','ui-card conditionCard'),bar=element('progress'),actions=element('div','conditionActions');
 bar.max=1;bar.value=c.integrity;bar.setAttribute('aria-label','Integridade');card.style.setProperty('--state',conditionLevels[c.level].color);
 const generator=core.powerNodes[c.type]?.kind==='generator';
 card.append(element('strong','','Integridade '+percent(c.integrity)),bar,element('span','powerNote',conditionText(c,generator)),actions);
 if(c.integrity<1)actions.append(button('Reparo provisório · '+(core.sandbox?'grátis':money(c.repair)),()=>onRepair(core.repairAt(p.x,p.z))));
 actions.append(button('Condição industrial',openPanel));
 return card;
}
const SHOWN=6;
export function createConditionPanel(core,{element,button,names,money,locate,onRepair}){
 const root=element('div','powerPanel conditionPanel'),head=element('div','ui-card powerState'),title=element('strong'),text=element('span','powerNote');
 head.setAttribute('role','status');head.append(title,text);
 const tiles=element('div','powerTiles'),values={};
 for(const level of ['stopped','critical','worn','good']){const e=element('div','ui-card');values[level]=element('strong');e.append(element('span','ui-caption',conditionLevels[level].label),values[level]);tiles.append(e);}
 const groups=element('div','conditionGroups'),note=element('span','powerNote','O reparo provisório devolve a máquina a 100%. Painéis solares e baterias não desgastam.');
 root.append(head,tiles,groups,note);
 let key=null;
 function refresh(){
  const list=core.machineConditions(),s=conditionSummary(list),worst=['stopped','critical','worn'].find(l=>s.count[l])??'good';
  const label=!s.machines?'Nenhuma máquina instalada':worst==='good'?'Fábrica em boa condição':worst==='worn'?'Desgaste avançado em parte da fábrica':'Atenção necessária';
  const detail=s.machines?'Integridade média de '+percent(s.average)+' em '+plural(s.machines,'máquina','máquinas')+(s.failing?' · '+plural(s.failing,'falha temporária','falhas temporárias')+' em recuperação':''):'Instale máquinas de produção, extração ou geração.';
  // Só refaz as linhas quando algo visível muda, para não atrapalhar o toque.
  const rows=['stopped','critical','worn'].map(level=>({level,items:list.filter(c=>c.level===level).slice(0,SHOWN).map(c=>{const p=core.coords(c.index);return {...c,p,failing:!!c.failing,integrity:percent(c.integrity),price:core.conditionAt(p.x,p.z).repair};})}));
  const next=JSON.stringify([label,detail,s.count,rows]);if(next===key)return;key=next;
  head.style.setProperty('--state',conditionLevels[worst].color);title.textContent=label;text.textContent=detail;
  for(const level in values)values[level].textContent=s.count[level];
  groups.replaceChildren();
  for(const {level,items} of rows){
   if(!items.length)continue;
   const box=element('div','ui-card powerList');box.append(element('span','ui-caption',conditionLevels[level].label));
   for(const c of items){
    const row=element('div','powerAlert'),actions=element('div','conditionActions');row.style.setProperty('--state',conditionLevels[level].color);
    actions.append(button('Ver',()=>locate(c.p)),button('Reparar · '+(core.sandbox?'grátis':money(c.price)),()=>{onRepair(core.repairAt(c.p.x,c.p.z));refresh();}));
    row.append(element('span','',(names[c.type]||c.type)+' · '+c.integrity+(c.failing?' · em falha':'')),actions);box.append(row);
   }
   if(s.count[level]>items.length)box.append(element('span','ui-caption','Mais '+(s.count[level]-items.length)));
   groups.append(box);
  }
 }
 refresh();
 return {root,refresh};
}
