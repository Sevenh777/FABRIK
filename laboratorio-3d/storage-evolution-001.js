// Evolução de um depósito ou reservatório no lugar. A estrutura cresce em volta da área atual,
// absorve só trechos de esteira (ou tubo) ligados a ela e só é oferecida quando toda ligação que
// existia continua existindo, sem criar ligações novas. O conteúdo e os ajustes ficam na estrutura.
import {depots} from './storage-rules-001.js?v=001';
import {isTank,isPassive,portAt,portState} from './storage-001.js?v=001';

const key=(t,d)=>t*4+d,DIRS=[0,1,2,3];
// ctx: funções do núcleo. plan(type,x,z,dir,flip,ignore) valida a área; outputLinks(i) lista {target,d}.
export function createEvolution({grid,coords,idx,near,anchor,plan,outputLinks,canConnectInput,smartLayout,isArm,fluidLinks,fluidPorts,isFluidNode}){
 const areaOf=(x,z,s)=>Array.from({length:s*s},(_,n)=>idx(x+n%s,z+Math.floor(n/s)));
 // Faces externas da nova área: célula t, direção d para fora e vizinha c.
 function faces(cells,inside){
  const list=[];for(const t of cells)for(const d of DIRS){const c=near(t,d);if(!inside.has(c))list.push({t,d,c});}return list;
 }
 function solidLinks(i,old,cells,inside,absorbed){
  const m=grid[i],inbound=new Set(),outbound=new Set();
  // Trechos que chegam ao depósito.
  for(const b of absorbed){
   const path=[b];let j=near(b,grid[b].dir);
   while(absorbed.has(j)&&!path.includes(j)){path.push(j);j=near(j,grid[j].dir);}
   if(old.has(j)&&canConnectInput(j,grid[path.at(-1)].dir))for(const q of path)inbound.add(q);
  }
  // Trechos que saem dele.
  const fromUs=outputLinks(i),queue=fromUs.filter(l=>absorbed.has(l.target)&&canConnectInput(l.target,l.d)&&grid[l.target].dir!==(l.d+2)%4).map(l=>l.target);
  while(queue.length){const b=queue.pop();if(outbound.has(b))continue;outbound.add(b);const j=near(b,grid[b].dir);if(absorbed.has(j))queue.push(j);}
  for(const b of absorbed)if(inbound.has(b)===outbound.has(b))return null; // linha alheia ou circuito
  const wants=new Map(),filters=new Map();
  for(const {t,d,c} of faces(cells,inside)){
   if(c<0)continue;
   const e=anchor(c),other=grid[e],back=(d+2)%4,mine=old.has(t)||absorbed.has(t);
   if(!other)continue;
   if(isArm(other)){
    if(other.dir!==d&&other.dir!==back)continue;
    const drop=other.dir===back;let raw=c;for(let n=0;n<(other.type==='longinserter'?2:1);n++)raw=near(raw,back);
    if(!inside.has(raw))continue;
    if(!drop&&absorbed.has(raw))return null; // o braço passaria a tirar de todo o estoque
    wants.set(key(t,d),{t,d,arm:true,raw,mode:old.has(raw)||absorbed.has(raw)?drop?'in':'out':'none'});
    continue;
   }
   const feeds=outputLinks(e).some(l=>l.target===t&&l.d===back),takes=canConnectInput(c,d);
   if(feeds){
    const linked=mine&&canConnectInput(t,back);
    wants.set(key(t,d),{t,d,mode:linked?'in':'none'});
   }else if(takes){
    const linked=old.has(t)?fromUs.some(l=>l.target===c&&l.d===d):outbound.has(t)&&grid[t].dir===d;
    wants.set(key(t,d),{t,d,mode:linked?'out':'none'});
   }
  }
  // Braços longos a duas células da nova área.
  for(const {t,d,c} of faces(cells,inside)){
   const far=c<0?-1:near(c,d),arm=far<0?null:grid[far];
   if(arm?.type!=='longinserter'||arm.dir!==d&&arm.dir!==(d+2)%4)continue;
   const drop=arm.dir!==d,linked=old.has(t)||absorbed.has(t);
   if(!drop&&absorbed.has(t))return null;
   const now=wants.get(key(t,d));if(now&&now.mode!=='none')continue;
   wants.set(key(t,d),{t,d,arm:true,raw:t,mode:linked?drop?'in':'out':'none'});
  }
  // Ajustes por porta que a estrutura já tinha.
  if(isPassive(m)){
   const p=coords(i);
   for(const t of old)for(const d of DIRS){
    if(old.has(near(t,d)))continue;
    const q=coords(t),state=portState(m,portAt(m,q.x-p.x,q.z-p.z,d));
    // Segue o trecho absorvido até a face nova.
    let at=t,go=d;
    if(state.mode==='out'){let j=near(t,d);while(outbound.has(j)){go=grid[j].dir;at=j;j=near(j,go);}}
    else{let j=near(t,d);while(inbound.has(j)&&grid[j].dir===(go+2)%4){at=j;j=near(j,go);}}
    filters.set(key(at,go),state);
   }
  }
  return {wants,filters};
 }
 function passiveConfig(m,next,x,z,wants,filters){
  const shape={type:next,dir:m.dir},ports={};
  for(const {t,d,mode,arm} of wants.values()){
   const q=coords(t),p=portAt(shape,q.x-x,q.z-z,d),base=portState(shape,p);
   if(mode==='none'){ports[p]={mode:'off'};continue;}
   if(!arm&&base.mode!==mode)ports[p]={mode};
  }
  for(const [k,state] of filters){
   if(state.filter==='all'&&state.priority===2)continue;
   const q=coords(Math.floor(k/4)),p=portAt(shape,q.x-x,q.z-z,k%4);
   if((ports[p]?.mode??portState(shape,p).mode)===state.mode)ports[p]={mode:state.mode,...ports[p],filter:state.filter,priority:state.priority};
  }
  return Object.keys(ports).length?{ports}:{};
 }
 function smartConfig(m,x,z,wants,filters,dir,flip){
  const layout=smartLayout(dir,flip),slot=(list,out)=>list.map(q=>({t:idx(x+q.x,z+q.z),d:out?q.d:(q.d+2)%4}));
  const ins=slot(layout.inputs,false),outs=slot(layout.outputs,true);
  for(const w of wants.values()){
   if(w.mode==='none')continue;
   if(w.arm&&w.raw!==w.t)return null;
   if(!(w.mode==='in'?ins:outs).some(q=>q.t===w.t&&q.d===w.d))return null;
  }
  const at=q=>wants.get(key(q.t,q.d)),old=q=>filters.get(key(q.t,q.d));
  return {
   inputs:ins.map(q=>({enabled:at(q)?at(q).mode==='in':old(q)?.mode!=='off',filter:old(q)?.mode==='in'?old(q).filter:'all'})),
   outputs:outs.map(q=>{const w=at(q),o=old(q)?.mode==='out'?old(q):null;
    return {enabled:w?.mode==='out'&&(!!m.export||!!w.arm),filter:o?.filter??'all',...(o&&o.priority!==2?{priority:o.priority}:{})};}),
  };
 }
 function pipesFit(old,cells,inside,absorbed){
  for(const {t,d,c} of faces(cells,inside)){
   if(c<0)continue;
   const e=anchor(c),other=grid[e];if(!other)continue;
   const side=(d+2)%4,joins=isFluidNode(other)?other.type!=='underpipe'||side===(other.role==='in'?(other.dir+2)%4:other.dir):fluidPorts(e,other).some(p=>p.cell===c&&p.target===t);
   if(!joins)continue;
   // Só serve o que já estava na mesma tubulação: juntar redes poderia misturar fluidos.
   if(!(old.has(t)||absorbed.has(t))||!fluidLinks(t).includes(d))return false;
  }
  return true;
 }
 // Trechos absorvidos precisam estar ligados ao reservatório, direta ou indiretamente.
 function pipesReach(old,absorbed){
  const seen=new Set(),queue=[...old];
  while(queue.length){const t=queue.pop();for(const d of fluidLinks(t)){const j=near(t,d);if(absorbed.has(j)&&!seen.has(j)){seen.add(j);queue.push(j);}}}
  return seen.size===absorbed.size;
 }
 // Melhor posição para a próxima categoria: menos trechos absorvidos, mesma origem e mesma direção.
 return function planEvolution(i){
  const m=grid[i],next=depots[m?.type]?.next;
  if(!next)return {ok:false,reason:'Não há categoria superior'};
  const from=depots[m.type].size,s=depots[next].size,p=coords(i),old=new Set(areaOf(p.x,p.z,from)),line=isTank(m)?'pipe':'belt';
  let best=null,reason='Libere uma área de '+s+' × '+s+' em volta da estrutura';
  for(let dz=0;dz<=s-from;dz++)for(let dx=0;dx<=s-from;dx++){
   const x=p.x-dx,z=p.z-dz,cells=areaOf(x,z,s),inside=new Set(cells);if(cells.includes(-1))continue;
   const extra=cells.filter(c=>!old.has(c)),absorbed=new Set(extra.filter(c=>grid[c]?.type===line));
   if(extra.some(c=>grid[c]&&!absorbed.has(c)))continue;
   const ignore=new Set([i,...absorbed]);
   if(!plan(next,x,z,m.dir,false,ignore).ok)continue;
   const score=absorbed.size*20+(x===p.x&&z===p.z?0:4);
   if(best&&score>=best.score)continue;
   const found=(dir,flip,config)=>{const total=score+(dir===m.dir?0:2)+(flip?1:0);if(!best||total<best.score)best={score:total,x,z,dir,flip,absorbed:[...absorbed],config};};
   reason='As ligações atuais não cabem na nova estrutura. Reorganize as esteiras, os braços ou os tubos em volta';
   if(isTank(m)){if(pipesReach(old,absorbed)&&pipesFit(old,cells,inside,absorbed))found(m.dir,false,{});continue;}
   const links=solidLinks(i,old,cells,inside,absorbed);if(!links)continue;
   if(next!=='smartwarehouse'){found(m.dir,false,passiveConfig(m,next,x,z,links.wants,links.filters));continue;}
   for(const dir of DIRS)for(const flip of [false,true]){const config=smartConfig(m,x,z,links.wants,links.filters,dir,flip);if(config)found(dir,flip,config);}
  }
  return best?{ok:true,index:idx(best.x,best.z),type:next,...best}:{ok:false,reason};
 };
}
