// Capítulo C11 — Operação independente (documento 11). Sem posição guiada nem roteiro de botões.
// createAutonomy compara a fábrica com a do começo do capítulo. Só lê o núcleo; o registro fica
// no progresso do treinamento, fora de core.
import {view} from './training-chapters-001.js?v=005';
import {lab,any,byButton} from './training-logistics-001.js?v=003';

export const autonomyRules={
 hold:180, // segundos de jogo seguidos produzindo o produto novo
 gap:75, // ticks sem produzir que interrompem a contagem (30 s)
 stop:25, // ticks parada para valer como parada (10 s)
 tick:.4, // segundos por tick
};
const extractors=['mine','forest','oilrig','pump','electricmine','electricforest'];
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v),count=v=>Number.isFinite(v)&&v>=0;
const total=(built,types)=>types.reduce((n,k)=>n+(built[k]||0),0);
const consumer=(c,m)=>!!m&&!!c.ELECTRIC_POWER[m.type];
// Estados que pedem a mão do jogador. Entrada vazia e saída cheia passam sozinhas numa linha.
const halted=m=>/^(Sem (combustível|conexão|energia)|Aguardando energia|Desligad)|Integridade esgotada|sobrecarga/i.test(m?.status||'')||m?.wear?.h===0;
const working=m=>m?.status==='Operando';

function around(c){
 const items=new Set(Object.keys(c.counters().sold.auto)),power=[];
 for(let i=0;i<c.grid.length;i++){
  const m=c.grid[i];if(!m||m.type==='part')continue;
  if(m.type==='belt'&&m.item)items.add(m.item);
  if(c.isDepotType(m.type))for(const k in m.stock)if(m.stock[k]>0)items.add(k);
  if(consumer(c,m)&&c.unlocked(i))power.push(m);
 }
 return {items,power};
}
const valid=s=>plain(s)&&count(s.clock)&&count(s.ext)&&count(s.mac)&&count(s.power)&&Array.isArray(s.items)&&s.items.length<500&&s.items.every(k=>typeof k==='string')&&plain(s.made)&&Object.values(s.made).every(count)
 &&(s.run===undefined||plain(s.run)&&count(s.run.from)&&count(s.run.last)&&count(s.run.n));

export function createAutonomy(saved){
 let start=valid(saved?.start)?structuredClone(saved.start):null,solved=saved?.solved===true,watch=new Map(),memo=null;
 function begin(c){
  const {produced,built}=c.counters(),{items,power}=around(c);
  start={clock:c.getClock(),items:[...items],made:{...produced},ext:total(built,extractors),mac:total(built,Object.keys(c.recipes)),power:power.length};
  watch=new Map();memo=null;
 }
 // Produtos transformados por máquina desde o começo e que nenhuma linha entregava antes.
 const news=(c,produced)=>Object.keys(produced).filter(k=>c.I[k]&&c.R[k]&&produced[k]>(start.made[k]||0)&&!start.items.includes(k));
 return {
  // Chamada a cada verificação do treinamento, durante o capítulo.
  observe(c,diagnosis=false){
   const now=c.getClock();
   if(!start||now<start.clock){begin(c);return;}
   const {produced}=c.counters(),n=news(c,produced).reduce((n,k)=>n+produced[k]-(start.made[k]||0),0),r=start.run;
   if(!r||n<r.n||now-r.last>autonomyRules.gap)start.run=n>(r?.n??0)?{from:now,last:now,n}:{from:now,last:now,n:r?.n<=n?r.n:n};
   else if(n>r.n)Object.assign(r,{last:now,n});
   memo=null;
   if(!diagnosis){watch.clear();return;}
   for(let i=0;i<c.grid.length;i++){
    const m=c.grid[i];if(!m||!m.status||!c.unlocked(i))continue;
    const w=watch.get(i);
    if(working(m)){if(w?.stop!==undefined&&w.m===m&&now-w.stop>autonomyRules.stop)solved=true;watch.set(i,{m});}
    else if(w?.m===m&&halted(m))w.stop??=now;
   }
  },
  view(c){
   if(!start)begin(c);
   if(memo)return memo;
   const {produced,built,sold,delivered}=c.counters(),items=news(c,produced),{items:moving,power}=around(c);
   const r=start.run,live=power.filter(m=>m.electricOn&&(working(m)||m.transferTick>=0));
   return memo={items,extractor:total(built,extractors)>start.ext,machine:total(built,Object.keys(c.recipes))>start.mac,received:items.some(k=>moving.has(k)),
    held:items.length&&r?Math.min(autonomyRules.hold,Math.floor((r.last-r.from)*autonomyRules.tick)):0,
    power:live.length>start.power&&!c.getPowerStatus().overloads,overload:!!c.getPowerStatus().overloads,
    sold:items.reduce((n,k)=>n+(sold.manual[k]||0)+(sold.auto[k]||0)+(delivered.manual[k]||0)+(delivered.auto[k]||0),0),
    stopped:[...watch.values()].some(w=>w.stop!==undefined&&!working(w.m)),solved};
  },
  // CT-02 resolvido na Central vale como diagnóstico.
  solve(){solved=true;memo=null;},
  save:()=>start?{start:structuredClone(start),...(solved?{solved}:{})}:undefined,
 };
}

const auto=w=>view(w).auto??{items:[],held:0,sold:0};
const mark=(ok,text)=>(ok?'✓ ':'')+text;
const names=w=>auto(w).items.slice(0,2).map(k=>w.core.I[k][0]).join(' e ')||'produto novo';
const lined=(w,status)=>['done','known'].includes(status('C11-01'));
const c11=s=>({chapter:11,lesson:5,legacy:19,skill:'Autonomia',fresh:true,guided:true,tool:null,panel:any,find:[],...s});

export const autonomySteps=[
 c11({id:'C11-01',skill:'Autonomia: construção',lessons:[7,10],title:'Abra uma segunda linha',action:'Extraia, transforme e transporte um produto que a fábrica ainda não entrega.',item:'mine',goal:4,quick:'Abra uma segunda linha com um produto novo',
  help:'Você escolhe o produto e o lugar. Precisa de uma extratora nova, uma máquina nova e uma esteira ou depósito que receba o produto. Cobre refinado é um caminho curto. A linha antiga continua rendendo.',
  prompt:w=>{const a=auto(w);return 'Linha nova: '+[mark(a.extractor,'extratora'),mark(a.machine,'máquina'),mark(a.items.length,a.items.length?w.core.I[a.items[0]][0]:'produto novo'),mark(a.received,'chegando por esteira')].join(' · ');},
  read:w=>{const a=auto(w);return +!!a.extractor+ +!!a.machine+ +!!a.items.length+ +!!a.received;}}),
 c11({id:'C11-02',skill:'Autonomia: produção',lessons:[7],title:'Mantenha a linha por 3 minutos',action:'Mantenha o produto novo saindo por 3 minutos seguidos.',item:'furnace',goal:autonomyRules.hold,applies:lined,quick:'Mantenha a linha nova por 3 minutos',
  help:'Se a linha parar, a contagem recomeça e nada se perde. Olhe carvão, entrada e saída de cada máquina dela.',
  prompt:w=>names(w)+' · '+auto(w).held+'/'+autonomyRules.hold+' s sem parar',read:w=>auto(w).held}),
 c11({id:'C11-03',lesson:8,skill:'Autonomia: energia',lessons:[7],title:'Ligue outro consumidor elétrico',action:'Ponha mais uma máquina elétrica para trabalhar, sem sobrecarregar a rede.',item:'inserter',quick:'Ligue mais um consumidor elétrico',
  help:'O braço mecânico é o consumidor mais barato. Se a rede cair, desconecte o que ligou por último.',
  prompt:w=>{const s=w.core.getPowerStatus();return auto(w).overload?'Rede em sobrecarga: desligue o consumidor novo':'Mais um consumidor trabalhando · em uso '+Math.round(s.demand)+' de '+Math.round(s.generation)+' kW';},read:w=>+!!auto(w).power}),
 c11({id:'C11-04',lesson:12,skill:'Autonomia: comércio',lessons:[13],title:'Venda o produto novo',action:'Venda o produto novo à mão, por esteira ou em contrato.',item:'plate',since:true,applies:lined,quick:'Venda o produto novo',
  help:'A Expedição compra qualquer produto vendável. As empresas compram o que usam: veja em Vender, no balcão.',prompt:w=>'Venda '+names(w)+' numa empresa ou pela Expedição',read:w=>auto(w).sold}),
 c11({id:'C11-05',skill:'Autonomia: diagnóstico',lessons:[8,10],lesson:15,title:'Resolva uma parada',action:'Encontre uma máquina parada e faça voltar a funcionar.',open:'fault',quick:'Resolva uma parada',
  help:'Nada parou? Treinar falha abre uma cópia da fábrica com um defeito sorteado. A sua fábrica não muda.',
  prompt:w=>auto(w).stopped?'Uma máquina parou: descubra a causa e resolva':view(w).screen?lab:byButton('Treinar falha',w),read:w=>+!!auto(w).solved}),
 c11({id:'C11-06',lesson:16,skill:'Persistência',title:'Salve a partida',action:'Na engrenagem, escolha Salvar partida.',help:'O jogo também salva sozinho. Exportar save, na engrenagem, guarda uma cópia fora do navegador. Se falhar, mantenha o jogo aberto e exporte.',open:'save',focus:['#saveGame','#close'],quick:'Engrenagem → Salvar partida',
  prompt:()=>({touch:'Engrenagem → Salvar partida',mouse:'Engrenagem → Salvar partida',pad:'Pressione Start e escolha Salvar partida'}),read:w=>+(view(w).read==='saved')}),
 c11({id:'C11-07',lesson:16,skill:'Revisão',title:'Conheça a Central de treinamento',action:'Na engrenagem, abra a Central de treinamento.',help:'Lá você refaz qualquer lição, treina falhas e vê o que ficou para depois.',open:'center',focus:['#schoolOpen','#close'],quick:'Engrenagem → Central de treinamento',
  prompt:()=>({touch:'Engrenagem → Central de treinamento',mouse:'Engrenagem → Central de treinamento',pad:'Pressione Start e escolha Central de treinamento'}),read:w=>+(view(w).screen==='center')}),
];
