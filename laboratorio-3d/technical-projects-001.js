// Projetos técnicos: nomes, consulta e registro permanente do que a partida já desbloqueou.
// Custos, complexidade, pré-requisitos e venda ficam em projectRules, no economy-001.js. O que
// cada projeto libera fica em fabricatorRules.equipment, na mesma tabela da fabricadora.
// ATENÇÃO: os identificadores vão ao save. Retirar um faz saves que o têm serem recusados.
import {projectRules,laboratoryRules} from './economy-001.js?v=018';
const names={
 electrification:'Eletrificação',metallurgy:'Metalurgia elétrica',fluids:'Sistemas de fluidos',
 renewable:'Energia renovável',industrialStorage:'Armazenamento industrial',bulkStorage:'Armazenamento a granel',smartStorage:'Armazenamento inteligente',hydrogenReduction:'Redução por hidrogênio',
 maintenance:'Manutenção automatizada',maintenanceAdvanced:'Manutenção avançada',maintenanceIndustrial:'Manutenção industrial',
};
const TICKS_PER_SECOND=2.5;
export const technicalProjects=Object.freeze(Object.fromEntries(Object.entries(projectRules).map(([id,rule])=>
 [id,Object.freeze({...rule,name:names[id],ticks:Math.round(rule.complexity*laboratoryRules.secondsPerComplexity*TICKS_PER_SECOND)})])));

export function createProjects(saved=[],catalog=technicalProjects){
 const known=id=>typeof id==='string'&&Object.hasOwn(catalog,id);
 if(!Array.isArray(saved)||!saved.every(known)||new Set(saved).size!==saved.length)throw Error('Projetos técnicos inválidos');
 const unlocked=new Set(saved);
 // Saves anteriores à divisão dos projetos de armazenamento.
 if(unlocked.has('smartStorage')&&known('industrialStorage'))unlocked.add('industrialStorage');
 return {
  known,
  has:id=>unlocked.has(id),
  // Pré-requisitos que ainda faltam.
  missing:id=>(catalog[id].requires??[]).filter(k=>!unlocked.has(k)),
  // Permanente e sem limite de uso. Quem chama já verificou e cobrou o custo.
  unlock(id){if(!known(id)||unlocked.has(id))return false;unlocked.add(id);return true;},
  list:()=>Object.entries(catalog).map(([id,p])=>({id,...p,unlocked:unlocked.has(id)})),
  // undefined sem desbloqueios: saves sem projetos não ganham campo novo.
  snapshot:()=>unlocked.size?[...unlocked]:undefined,
 };
}
// Pesquisa em andamento: {id,t,left}. left são os componentes reservados ainda não consumidos.
export const newResearch=id=>({id,t:0,left:{...technicalProjects[id].cost}});
// Avança um tick, consumindo os componentes na proporção do progresso. true ao concluir.
export function advanceResearch(r){
 const {cost,ticks}=technicalProjects[r.id];r.t++;
 for(const k of Object.keys(r.left)){
  r.left[k]=Math.min(r.left[k],Math.max(0,Math.floor((cost[k]||0)*(ticks-r.t)/ticks)));
  if(!r.left[k])delete r.left[k];
 }
 return r.t>=ticks;
}
// equipment: lista da fabricadora. null é básico; um identificador exige o projeto.
export const equipmentReleased=(equipment,k,projects)=>
 Object.hasOwn(equipment,k)&&(equipment[k]===null||projects.has(equipment[k]));
