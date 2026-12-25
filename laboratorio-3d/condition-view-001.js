// Condição das máquinas: textos, resumo e alertas agrupados. Os painéis ficam em maintenance-view-001.js.
export const conditionLevels={
 stopped:{label:'Paradas por desgaste',color:'#ff4b3e'},
 critical:{label:'Condição crítica',color:'#ff8a3c'},
 worn:{label:'Desgaste avançado',color:'#ffcf3f'},
 good:{label:'Boa condição',color:'#4fd873'},
};
const order=['good','worn','critical','stopped'];
export const plural=(n,one,many)=>n+' '+(n===1?one:many);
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
// para ela depois de uma manutenção. Ao abrir a partida, o estado atual é só registrado.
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
