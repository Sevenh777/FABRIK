// Conquistas: selos com três fases pelo que a fábrica vende sozinha. Só lê os contadores que o
// núcleo já grava, por isso não usa campo próprio no save. Não paga dinheiro. Sem DOM.
import {achievementRules,varietyRules} from './economy-001.js?v=026';

export const levels=['Bronze','Prata','Ouro'];
// item: produto contado. Sem item, conta os produtos diferentes que já vendem por esteira.
export const achievements=[
 {id:'plate',item:'plate',name:'Primeira Fornada',phrase:'Toda grande indústria começou com uma fornalha acesa.'},
 {id:'cuplate',item:'cuplate',name:'Ouro Vermelho',phrase:'Quem tem duas rendas não depende de uma.'},
 {id:'gear',item:'gear',name:'Engrenando',phrase:'Quando uma peça gira, a fábrica inteira acorda.'},
 {id:'wire',item:'wire',name:'Fio da Meada',phrase:'Grandes conexões começam por um fio.'},
 {id:'glass',item:'glass',name:'Transparência',phrase:'De areia comum sai coisa rara.'},
 {id:'coil',item:'coil',name:'Alta Tensão',phrase:'Você transformou fio em força.'},
 {id:'sheet',item:'sheet',name:'Chapa Quente',phrase:'O metal cede. Você, não.'},
 {id:'plywood',item:'plywood',name:'Bem Embalado',phrase:'Camada por camada, tudo fica mais forte.'},
 {id:'steel',item:'steel',name:'Nervos de Aço',phrase:'Pressão e calor: é assim que se faz aço.'},
 {id:'controlModule',item:'controlModule',name:'Mente Industrial',phrase:'Agora a sua fábrica também pensa.'},
 {id:'dieselengine',item:'dieselengine',name:'Força Bruta',phrase:'Escute. É o som do que você construiu.'},
 {id:'variety',item:null,name:'Império Industrial',phrase:'Ninguém mais chama isto de oficina.'},
];
const goalsOf=a=>achievementRules.special[a.id]??achievementRules.goals;

export function createAchievements(){
 let core=null,seen=new Map();
 // Vendas na Expedição e entregas de contrato por esteira: o núcleo as conta em separado.
 function list(c){
  const {sold,delivered}=c.counters(),auto=k=>(sold.auto[k]||0)+(delivered.auto[k]||0);
  return achievements.map(a=>{
   const count=a.item?auto(a.item):Object.keys(c.R).filter(k=>c.I[k]?.[2]&&!c.maintenance.kits[k]&&auto(k)>=varietyRules.lineUnits).length;
   const goals=goalsOf(a),level=goals.filter(n=>count>=n).length;
   return {...a,count,goals,level,goal:goals[level]??null};
  });
 }
 return {
  list,
  // Selos ganhos desde a última consulta, só a maior fase de cada um. Ao abrir uma partida, o que
  // ela já tinha conta como visto.
  scan(c){
   const now=list(c),first=core!==c;core=c;
   const won=first?[]:now.filter(a=>a.level>(seen.get(a.id)??0));
   seen=new Map(now.map(a=>[a.id,a.level]));
   return won;
  },
  // A mais perto da próxima fase; em empate, a primeira da lista.
  next:c=>list(c).filter(a=>a.goal).sort((a,b)=>b.count/b.goal-a.count/a.goal)[0]??null,
 };
}
