// Linhas dos capítulos C04 a C06: mineradora → fornalha → Expedição, ou → depósito no plano B. E o depósito de C05.
// Só lê o núcleo: segue as esteiras construídas, calcula o trecho que falta e diz por que parou.
import {introTimberLanes} from './training-timber-intro-001.js?v=004';
import {readPlant} from './training-plant-001.js?v=002';
import {beltPath,minePlace,storagePlace,positionRules} from './guide-positions-001.js?v=003';

const steps=[[1,0],[0,1],[-1,0],[0,-1]];
export const isFurnace=t=>t==='furnace'||t==='electricfurnace';
export const isMiner=(c,m)=>(m?.type==='mine'||m?.type==='electricmine')&&c.deposits[m.depositId]?.k==='iron';
const STORE_REACH=12; // depósito mais distante que ainda serve ao plano B, em células
const own=(c,test)=>{const list=[];c.grid.forEach((m,i)=>{if(m&&m.type!=='part'&&test(m,i)&&c.unlocked(i))list.push(i);});return list;};
const rootOf=(c,i)=>c.grid[i]?.type==='part'?c.grid[i].owner:i;
const bodyOf=(c,i)=>{const {x,z}=c.coords(i),list=[];for(let dz=0;dz<2;dz++)for(let dx=0;dx<3;dx++){const j=c.idx(x+dx,z+dz);if(j>=0&&rootOf(c,j)===i)list.push(j);}return list;};
const near=(c,i,d)=>{const {x,z}=c.coords(i);return c.idx(x+steps[d][0],z+steps[d][1]);};

// Segue a carga desde a saída de uma máquina.
// end: máquina que recebe. next: célula livre onde a linha termina. bad: esteira ou máquina que não aceita.
export function follow(c,source){
 let raw,d;
 for(const i of bodyOf(c,source))for(let k=0;k<4;k++)if(raw===undefined&&c.canConnectOutput(i,k)){raw=i;d=k;}
 return raw===undefined?null:trace(c,near(c,raw,d),d,[c.coords(raw)]);
}
// Percurso da carga que entra em j indo na direção d.
function trace(c,j,d,cells){
 const seen=new Set();
 for(;;){
  if(j<0)return {cells,bad:cells.at(-1)};
  const m=c.grid[j],at=c.coords(j);
  if(!m)return {cells,next:at,dir:d};
  if(seen.has(j)||!c.canConnectInput(j,d))return {cells,bad:at};
  seen.add(j);cells.push(at);
  if(m.type==='tunnel'){j=m.link;cells.push(c.coords(j));d=m.dir;j=near(c,j,d);continue;}
  if(!['belt','split','merge'].includes(m.type))return {cells,end:rootOf(c,j)};
  const root=rootOf(c,j);d=m.type==='belt'?m.dir:c.grid[root].dir;
  j=near(c,m.type==='belt'?j:bodyOf(c,root).find(k=>c.canConnectOutput(k,d))??j,d);
 }
}

// Esteiras soltas que já levam a um dos destinos: basta alcançar a primeira delas.
function tails(c,targets,used){
 const list=[];
 for(let i=0;i<c.grid.length;i++){
  const m=c.grid[i];if(m?.type!=='belt'||!c.unlocked(i))continue;
  const p=c.coords(i),[dx,dz]=steps[m.dir],from={x:p.x-dx,z:p.z-dz},j=c.idx(from.x,from.z);
  if(j<0||c.grid[j])continue;
  const rest=trace(c,i,m.dir,[]);
  if(targets.includes(rest.end)&&!rest.cells.some(q=>used.has(c.idx(q.x,q.z))))list.push({from,cells:rest.cells,end:rest.end});
 }
 return list;
}

// Linha de uma máquina até um dos destinos.
// linked: chega lá. path: percurso inteiro, com o que já existe. bad: trecho a corrigir.
// through: a linha pode atravessar depósitos (depot: o primeiro) e montadoras (via).
const isAssembler=m=>m?.type==='assembler'||m?.type==='electricassembler',isStore=m=>m?.type==='storage'||m?.type==='warehouse';
function lineTo(c,source,targets,through=false,seen=[]){
 const line=follow(c,source);if(!line)return null;
 if(targets.includes(line.end))return {source,target:line.end,linked:true,path:line.cells};
 // C08: a linha pode atravessar uma montadora. via: máquinas no meio do caminho, em ordem.
 if(through&&isAssembler(c.grid[line.end])&&!seen.includes(line.end)){
  const rest=lineTo(c,line.end,targets,true,[...seen,line.end]);
  if(rest)return {...rest,source,depot:undefined,path:rest.path&&[...line.cells,...rest.path.slice(1)],via:[line.end,...(rest.via||[])]};
 }
 // O depósito recebe por três lados e solta pela frente: sem caminho dali, falta girar ou corrigir.
 if(through&&isStore(c.grid[line.end])&&!seen.includes(line.end)){
  const rest=lineTo(c,line.end,targets,true,[...seen,line.end]);
  return {...rest,source,target:rest?.target,linked:!!rest?.linked,path:rest?.path?[...line.cells,...rest.path.slice(1)]:null,bad:rest?.bad??null,depot:line.end};
 }
 if(line.next){
  const nearest=targets.map(i=>{const p=c.coords(i);return {i,p,far:Math.abs(p.x-line.next.x)+Math.abs(p.z-line.next.z)};}).sort((a,b)=>a.far-b.far).slice(0,3);
  let best=null,cost=Infinity;
  const consider=(route,n)=>{if(route&&n<cost){best=route;cost=n;}};
  for(const {i,p} of nearest){const route=beltPath(c,line.next,p,{goal:i});consider(route,route?.length-1);}
  // Aproveitar um trecho pronto adiante sai mais barato do que contornar.
  const far=t=>Math.abs(t.from.x-line.next.x)+Math.abs(t.from.z-line.next.z);
  for(const t of tails(c,targets,new Set(line.cells.map(p=>c.idx(p.x,p.z)))).sort((a,b)=>far(a)-far(b)).slice(0,3)){
   if(far(t)+1>=cost)break;
   const gap=beltPath(c,line.next,t.from);consider(gap&&[...gap,...t.cells],gap?.length);
  }
  if(best)return {source,target:rootOf(c,c.idx(best.at(-1).x,best.at(-1).z)),linked:false,path:[...line.cells,...best]};
 }
 return {source,linked:false,path:null,bad:line.bad??(line.cells.length>1?line.cells.at(-1):null)};
}

// Sem caminho pela saída atual: existiria com a fornalha girada, ou sem as esteiras do jogador?
// clear só vale para quem já começou essa linha: aí basta refazer o trecho.
function wayOut(c,furnace,ship,begun){
 const {x,z}=c.coords(furnace),p=c.coords(ship),dir=c.grid[furnace].dir;
 for(const [clear,turn] of [[false,1],[false,3],[false,2],...(begun?[[true,0]]:[])]){
  const d=(dir+turn)%4,exit={x:x+steps[d][0],z:z+steps[d][1]},m=c.grid[c.idx(exit.x,exit.z)];
  if(m&&(m.type!=='belt'||m.dir===(d+2)%4))continue;
  const route=beltPath(c,exit,p,{goal:ship,clear});
  if(route)return clear?{clear:true}:{turn:d,path:[{x,z},...route]};
 }
 return null;
}

// Material que falta para as esteiras ainda não construídas do percurso.
export function lineNeeds(c,line){
 const n=line?.path&&!line.linked?line.path.filter(p=>!c.grid[c.idx(p.x,p.z)]).length:0,buy=Math.max(0,n-(c.kit.belt||0));
 return {cells:n,wood:buy*c.C.belt.wood,plate:buy*c.C.belt.plate};
}

function read(c,guide){
 const miners=own(c,m=>isMiner(c,m)),furnaces=own(c,m=>isFurnace(m.type)),ship=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===positionRules.region);
 let feed=null;
 for(const i of furnaces.length?miners:[]){const line=lineTo(c,i,furnaces);if(line&&(!feed||line.linked&&!feed.linked||!feed.path&&line.path))feed=line;if(feed?.linked)break;}
 // A fornalha da linha: a que recebe da mineradora ou, na falta dela, a que já envia adiante.
 const sales=ship<0?[]:furnaces.map(i=>lineTo(c,i,[ship],true));
 // A linha de cobre, de outra fornalha, não é a linha de ferro.
 const iron=l=>l?.linked&&[undefined,null,'plate'].includes(c.grid[l.source].recipe),mainLine=sales.find(iron)??sales.find(l=>l?.linked);
 const furnace=feed?.target??mainLine?.source??furnaces[0]??null,direct=sales.find(l=>l?.source===furnace);
 let sale=direct?.linked?direct:sales.find(iron)??direct??null;
 if(furnace!==null&&ship>=0&&!sale?.path){
  const way=wayOut(c,sale?.depot??furnace,ship,!!sale?.bad);
  if(way)sale={source:furnace,linked:false,path:null,bad:sale?.bad??null,depot:sale?.depot,...way,target:ship};
 }
 // Depósito na saída da fornalha: a linha a construir começa nele.
 if(sale?.depot!=null)sale={...sale,source:sale.depot,path:sale.path?.slice(Math.max(0,sale.path.findIndex(p=>c.idx(p.x,p.z)===sale.depot)))??null};
 // Sem fornalha ainda não dá para saber: o plano B só vale com a rota descartada de fato.
 const astray=furnace===null?null:turnedHub(c,furnace);
 const route=furnace===null||!!astray||!!sale&&(!!sale.path||!!sale.clear);
 // O depósito só é procurado quando alguém pergunta.
 let depot,timber,delivery,plant,hub;
 const plan=()=>depot??=storeLine(c,furnace);
 const spot=furnace!==null&&!miners.length?guide.mine(c,c.coords(furnace)):null;
 return {furnace,miner:feed?.source??miners[0]??null,ship,feed,sale,route,spot,get store(){return plan().store;},get place(){return plan().place;},
  // Um lugar recusado por um obstáculo de passagem é procurado de novo.
  get depot(){return timber=timber&&(timber.store!==null||timber.place)?timber:timberDepot(c,ship);},
  // C06: do depósito de C05 até a Expedição.
  get timber(){const i=this.depot.store;return i===null||ship<0?null:delivery??=lineTo(c,i,[ship]);},
  // C08 e C09: montadora, braço, gerador e postes. coal: da mineradora de carvão até o gerador.
  // Lugar do depósito, logo na saída da fornalha e virado para o percurso. null: já existe ou há esteiras ali.
  // turn: há um depósito ali, mas de costas ou de lado para a fornalha.
  get hub(){return hub??={at:astray??hubPlace(c,sale)},hub.at;},
  get storeTarget(){return sale?.depot??(this.route?null:plan().store?.target??null);},
  get plant(){return plant??=readPlant(c,this,{own,follow,lineTo});},
  get coal(){return this.plant.power.line;}};
}
function turnedHub(c,furnace){
 const line=follow(c,furnace);if(!line?.bad||line.cells.length!==1)return null;
 const from=line.cells[0],{x,z}=line.bad;if(c.grid[c.idx(x,z)]?.type!=='storage')return null;
 return {x,z,dir:steps.findIndex(([a,b])=>from.x+a===x&&from.z+b===z),turn:true};
}
function hubPlace(c,sale){
 const [,at,next]=sale?.path||[];
 if(!sale||sale.linked||sale.depot!=null||sale.turn!==undefined||sale.clear||!next||c.grid[c.idx(at.x,at.z)])return null;
 const dir=steps.findIndex(([x,z])=>at.x+x===next.x&&at.z+z===next.z);
 return dir>=0&&c.plan('storage',at.x,at.z,dir,false,-2).ok?{x:at.x,z:at.z,dir}:null;
}
// Depósito de C05, na faixa da TIMBER. Serve qualquer um cuja saída alcance a Expedição, menos o que já
// recebe a produção: desligar a saída desse pararia as vendas do jogador.
// store: o que vale. place: onde construir. turn: falta girar o depósito astray, que já está na faixa.
function timberDepot(c,ship){
 const lanes=ship<0?[]:introTimberLanes(c,{index:ship,product:'plank'});
 const free=own(c,m=>m.type==='storage'||m.type==='warehouse').filter(i=>!isFed(c,i));
 const inLane=lanes.map(l=>({...l,index:c.idx(l.x,l.z)})).filter(l=>l.store&&free.includes(l.index));
 const store=inLane.find(l=>l.dir===l.store.dir)?.index??free.find(i=>follow(c,i)?.end===ship);
 if(store!==undefined)return {store,place:null,astray:null};
 const wrong=inLane[0],lane=lanes.find(l=>!l.store),astray=wrong?.index??free[0]??null;
 if(wrong)return {store:null,place:null,astray,turn:wrong.dir};
 // Sem faixa livre, vale qualquer depósito: a lição de guardar e retirar é a mesma.
 return lane?{store:null,place:{x:lane.x,z:lane.z,dir:lane.dir},astray}:{store:astray,place:null,astray:null};
}
const isFed=(c,i)=>bodyOf(c,i).some(j=>steps.some((_,d)=>{const from=near(c,j,(d+2)%4);return from>=0&&rootOf(c,from)!==i&&!!c.grid[from]&&c.canConnectInput(j,d)&&c.canConnectOutput(from,d);}));
function storeLine(c,furnace){
 if(furnace===null)return {store:null,place:null};
 const depots=own(c,m=>m.type==='storage'),line=depots.length?lineTo(c,furnace,depots):null;
 return line?.path&&line.path.length<=STORE_REACH+2?{store:line,place:null}:{store:null,place:storagePlace(c,c.coords(furnace),c.grid[furnace].dir)};
}

// Refaz a conta só quando alguma estrutura ou região muda.
export function createLines(guide){
 let core=null,key=NaN,value=null;
 return {get(c){
  let h=c.regions?.reduce((n,r)=>n*2+!!r.owned,1)||1;
  const g=c.grid;
  for(let i=0;i<g.length;i++){const m=g[i];if(m&&m.type!=='part')h=(Math.imul(h,31)+i*16+(m.dir||0)*4+m.type.length*1009+m.type.charCodeAt(0)+(m.flip?2:0))|0;}
  if(core!==c||h!==key){value=read(c,guide);core=c;key=h;}
  return value;
 }};
}

const FUELS=['coal','charcoal','wood'];
export const fuelOf=m=>!m?0:m.electricOn?20:FUELS.reduce((n,k)=>n+(m.buf?.[k]||0),0)+(m.heat>0?1:0);
// Primeira causa de parada da linha. null: está tudo certo. machine: a que precisa de atenção.
export function lineTrouble(c,lines,kind){
 const say=(text,at,machine=null)=>({text,at,machine}),place=i=>c.coords(i);
 if(kind==='timber'){
  const line=lines.timber;
  if(!line)return say('Falta o depósito perto da Expedição',null,'storage');
  return line.linked?null:say(line.bad?'Esteira virada ou solta: corrija o trecho marcado':'A linha não chega à Expedição: complete as esteiras',line.bad??place(line.source));
 }
 if(kind==='coal'){
  const line=lines.coal,p=lines.plant.power,m=c.grid[p.mine];
  if(p.generator===null)return say('Falta o gerador',null,'generator');
  if(p.byHand)return null;
  if(!m)return say('Falta a mineradora de carvão',null,'mine');
  if(!line?.linked)return say(line?.bad?'Esteira virada ou solta: corrija o trecho marcado':'A linha não chega ao gerador: complete as esteiras',line?.bad??place(p.mine));
  return fuelOf(m)||m.out?.coal?null:say('Mineradora de carvão sem combustível: coloque 5 carvões',place(p.mine),'mine');
 }
 const m=c.grid[lines.miner],f=c.grid[lines.furnace],line=lines[kind];
 if(!f)return say('Falta a fornalha: construa outra perto do ferro',null,'furnace');
 if(!m)return say('Falta a mineradora: construa outra na jazida',null,'mine');
 if(!lines.feed?.linked)return say(lines.feed?.bad?'Esteira virada ou solta: corrija o trecho marcado':'A linha não chega à fornalha: complete as esteiras',lines.feed?.bad??place(lines.miner));
 if(kind!=='feed'){
  if(!line?.linked)return say(line?.bad?'Esteira virada ou solta: corrija o trecho marcado':'A linha parou antes do destino: complete as esteiras',line?.bad??place(lines.furnace));
  if(kind==='sale'&&line.depot!=null){
   const p=place(line.depot),s=c.storageInfo(p.x,p.z);
   if(!s.export)return say('Depósito com a saída desligada: ligue a Saída automática',p,'storage');
   if(s.filter!=='all'&&s.filter!=='plate')return say('O depósito não recebe ferro: mude Receber para Todos os materiais',p,'storage');
  }
  if(kind==='sale'&&c.grid[lines.ship]?.salesPaused)return say('Vendas pausadas: abra a Expedição e ative as vendas automáticas',place(lines.ship));
  if(kind==='store'&&c.storageInfo){const p=place(line.target),s=c.storageInfo(p.x,p.z);
   if(s&&s.used>=s.capacity)return say('Depósito cheio: retire o ferro',p);
   if(s&&s.filter!=='all'&&s.filter!=='plate')return say('O depósito não recebe ferro: mude Receber para Todos os materiais',p);
  }
 }
 if(m.status==='Jazida esgotada')return say('Jazida esgotada: mova a mineradora para outra jazida de ferro',place(lines.miner),'mine');
 if(!fuelOf(m)&&!m.out?.iron)return say('Mineradora sem combustível: coloque carvão',place(lines.miner),'mine');
 if(!fuelOf(f)&&!f.out?.plate)return say('Fornalha sem combustível: coloque carvão',place(lines.furnace),'furnace');
 for(const i of kind==='sale'&&line.via||[]){
  const a=c.grid[i];
  if(!fuelOf(a)&&!Object.keys(a.out||{}).length)return say('Montadora sem combustível: coloque carvão',place(i),'assembler');
  if(a.recipe!=='gear')return say('Na montadora, escolha a receita Engrenagem',place(i),'assembler');
 }
 if(f.recipe!=='plate')return say('Na fornalha, escolha a receita Ferro',place(lines.furnace),'furnace');
 return null;
}
