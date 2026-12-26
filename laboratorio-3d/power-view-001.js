// Apresentação da rede elétrica: unidades, visão da infraestrutura no mapa e painel central.
// Só lê o núcleo; nada aqui altera a simulação.
import * as THREE from 'three';
import {WORKSHOP_SIZE} from './workshop-data-003.js?v=058';

const decimal=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}),whole=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
export const formatPower=kw=>kw>=1000?decimal.format(kw/1000)+' MW':whole.format(kw)+' kW';
export const formatEnergy=kwh=>whole.format(Math.floor(kwh+1e-6))+' kWh';
// "750 / 900 kW": os dois valores na mesma unidade.
export function formatRatio(a,b){
 const mega=Math.max(a,b)>=1000,n=v=>mega?decimal.format(v/1000):whole.format(v);
 return n(a)+' / '+n(b)+(mega?' MW':' kW');
}
export const powerStates={
 normal:{label:'Normal',color:0x4fd873},
 warning:{label:'Próximo do limite',color:0xffcf3f},
 overload:{label:'Sobrecarga',color:0xff4b3e},
 off:{label:'Desconectado',color:0x9aa5ad},
};
const severity=['off','normal','warning','overload'];
export const stateCss=s=>'#'+powerStates[s].color.toString(16).padStart(6,'0');

export const footprint=(core,m)=>m.type==='workshop'?WORKSHOP_SIZE:m.type==='smartwarehouse'?4:core.isWide(m.type)?2:1;
// Células atendidas por um componente, com o alcance do próprio tipo.
export function nodeCells(core,type,x,z,visit){
 const r=core.powerNodes[type].coverage,n=core.isWide(type)?2:1;
 for(let v=Math.max(0,z-r);v<=Math.min(core.H-1,z+n-1+r);v++)for(let u=Math.max(0,x-r);u<=Math.min(core.W-1,x+n-1+r);u++)visit(v*core.W+u);
}
// Estado por célula coberta, componentes e máquinas. O pior estado vence na sobreposição.
export function readPowerView(core,source){
 const net=core.powerNetworks(),cells=new Map(),marks=[];
 for(const i of net.nodes){
  if(i===source)continue;
  const p=core.coords(i),{state}=core.powerNodeState(i),type=core.grid[i].type;
  nodeCells(core,type,p.x,p.z,c=>{if(!cells.has(c)||severity.indexOf(state)>severity.indexOf(cells.get(c)))cells.set(c,state);});
  marks.push({i,state,node:true});
 }
 for(const i of net.consumers)if(i!==source)marks.push({i,state:core.powerConsumerState(i).state,node:false});
 return {cells,marks,revision:net.revision};
}

const heights={pole:2.15,steelpole:3.1,substation:2.65,solar:1.2,battery:1.35,advbattery:1.85,generator:1.75,advgenerator:2.35};
export function createPowerOverlay(scene){
 const floor=new THREE.Group(),markers=new THREE.Group();
 floor.visible=markers.visible=false;scene.add(floor,markers);
 const tile=new THREE.BoxGeometry(.91,.012,.91),nodeMark=new THREE.OctahedronGeometry(.2),useMark=new THREE.SphereGeometry(.13,8,6);
 const tileMat=new THREE.MeshBasicMaterial({transparent:true,opacity:.34,depthWrite:false});
 // Visível através das máquinas: a leitura da rede não depende do ângulo da câmera.
 const markMat=new THREE.MeshBasicMaterial({depthTest:false,transparent:true});
 const matrix=new THREE.Matrix4(),color=new THREE.Color();
 let floorKey=null,markKey=null,lastClock=null,lastSource=null;
 function fill(group,geometry,material,list,place){
  if(!list.length)return;
  const mesh=new THREE.InstancedMesh(geometry,material,list.length);
  list.forEach((entry,n)=>{const [x,y,z,state]=place(entry);mesh.setMatrixAt(n,matrix.makeTranslation(x,y,z));mesh.setColorAt(n,color.setHex(powerStates[state].color));});
  mesh.frustumCulled=false;if(material===markMat)mesh.renderOrder=90;group.add(mesh);
 }
 const empty=group=>{for(const old of [...group.children]){group.remove(old);old.dispose();}};
 return {
  floor,
  invalidate(){lastClock=null;},
  // Chamado a cada quadro, mas só lê a rede quando um tick passou ou algo mudou.
  sync(core,{visible,detailed,source}){
   floor.visible=visible;markers.visible=visible&&detailed;
   if(!visible)return;
   const clock=core.getClock();
   if(clock===lastClock&&source===lastSource)return;
   lastClock=clock;lastSource=source;
   const view=readPowerView(core,source);
   const a=core.W+'|'+view.revision+'|'+source+'|'+view.marks.filter(m=>m.node).map(m=>m.state).join();
   if(a!==floorKey){floorKey=a;empty(floor);fill(floor,tile,tileMat,[...view.cells],([c,state])=>[c%core.W,.035,Math.floor(c/core.W),state]);}
   const b=core.W+'|'+view.marks.map(m=>m.i+m.state).join();
   if(b!==markKey){
    markKey=b;empty(markers);
    const place=({i,state})=>{const m=core.grid[i],p=core.coords(i),c=(footprint(core,m)-1)/2;return [p.x+c,heights[m.type]??1.6,p.z+c,state];};
    fill(markers,nodeMark,markMat,view.marks.filter(m=>m.node),place);
    fill(markers,useMark,markMat,view.marks.filter(m=>!m.node),place);
   }
  },
 };
}

// Situação geral em uma frase, com o estado que define a cor.
export function powerSummary(core,s=core.getPowerStatus()){
 const grids=s.grids??[],dark=grids.filter(g=>g.blackout).length,outage=grids.length>1?'Apagão em '+dark+' de '+grids.length+' redes':'Apagão geral';
 if(s.reconnectIn!==null)return {state:'overload',title:'Religando',text:'Energia estável. A rede religa em instantes.'};
 if(s.blackout&&!s.deficit&&s.demand>0)return {state:'overload',title:outage,text:'As baterias estão formando reserva para religar com segurança.'};
 if(s.blackout)return {state:'overload',title:outage,text:'Falta potência para a demanda conectada. O progresso das máquinas está preservado; amplie a geração ou reduza o consumo.'};
 if(s.overloads)return {state:'overload',title:'Setor em sobrecarga',text:'Só parou o que depende do poste no limite. Reforce esse trecho ou abra outro caminho.'};
 if(grids.some(g=>g.demand>0&&g.demand>=g.supply*core.powerRules.warnShare))return {state:'warning',title:'Próximo do limite',text:'Pouca margem para novas máquinas.'};
 if(!s.demand&&!s.supply)return {state:'off',title:'Sem rede em operação',text:'Instale um gerador e leve energia às máquinas com postes.'};
 return {state:'normal',title:'Rede estável',text:'Geração e baterias cobrem o consumo.'};
}
// Painel central. locate(i) leva a câmera ao componente; view/setView controlam a visão no mapa.
export function createPowerPanel(core,{element,button,names,locate,view,setView}){
 const root=element('div','powerPanel'),head=element('div','ui-card powerState'),title=element('strong'),text=element('span','powerNote');
 head.setAttribute('role','status');head.append(title,text);
 const tiles=element('div','powerTiles'),tile=label=>{const e=element('div','ui-card'),v=element('strong'),n=element('small','powerNote');e.append(element('span','ui-caption',label),v,n);tiles.append(e);return {e,v,n};};
 const generation=tile('Geração'),demand=tile('Consumo'),storage=tile('Armazenamento'),deficit=tile('Déficit');
 const bar=element('progress');storage.e.append(bar);
 const toggle=button('',()=>{setView(!view());refresh();});toggle.className='powerViewToggle';
 const legend=powerLegend(element),grids=element('div','ui-card powerList'),sources=element('div','ui-card powerList'),sectors=element('div','ui-card powerList');
 root.append(head,tiles,toggle,legend,grids,sources,sectors);
 const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
 let sectorKey=null,sourceKey=null,gridKey=null;
 function refresh(){
  const net=core.powerNetworks(),s=core.getPowerStatus(),now=powerSummary(core,s);
  head.style.setProperty('--state',stateCss(now.state));set(title,now.title);set(text,now.text);
  set(generation.v,formatPower(s.generation));
  set(generation.n,s.wasted>=1?formatPower(s.wasted)+' sem uso':s.supply-s.generation>=1?'Baterias podem somar '+formatPower(s.supply-s.generation):'Sem reserva em baterias');
  set(demand.v,formatPower(s.demand));
  set(demand.n,s.unpowered?s.unpowered+(s.unpowered===1?' máquina sem energia':' máquinas sem energia'):'Todas as máquinas atendidas');
  set(storage.v,formatEnergy(s.charge).replace(' kWh','')+' / '+formatEnergy(s.capacity));
  set(storage.n,s.chargePower>=1?'Carregando a '+formatPower(s.chargePower):s.dischargePower>=1?'Fornecendo '+formatPower(s.dischargePower):!s.capacity?'Nenhuma bateria':s.charge>=1?'Em espera':'Descarregado');
  bar.max=s.capacity||1;bar.value=s.charge;
  set(deficit.v,formatPower(s.deficit));deficit.e.dataset.alert=String(s.deficit>0);
  set(deficit.n,s.deficit>0?'Potência que falta':'Sem déficit');
  set(toggle,view()?'Ocultar rede no mapa':'Ver rede no mapa');toggle.setAttribute('aria-pressed',String(view()));
  // Redes sem ligação física não dividem energia: cada uma aparece com o próprio balanço.
  const redes=s.grids.map((g,n)=>({id:g.id,state:g.blackout||g.overloads?'overload':g.demand>0&&g.demand>=g.supply*core.powerRules.warnShare?'warning':'normal',
   text:'Rede '+(n+1)+' · '+(g.blackout?'apagada · faltam '+formatPower(g.deficit):formatRatio(g.supplied,g.supply)+(g.capacity?' · '+formatEnergy(g.charge):'')+(g.overloads?' · com sobrecarga':''))}));
  const w=JSON.stringify(redes);grids.hidden=redes.length<2;
  if(w!==gridKey){
   gridKey=w;grids.replaceChildren(element('span','ui-caption','Redes separadas · consumo / disponível'));
   for(const r of redes.slice(0,8)){const row=element('div','powerAlert');row.style.setProperty('--state',stateCss(r.state));row.append(element('span','',r.text),button('Ver',()=>locate(r.id)));grids.append(row);}
   if(redes.length>8)grids.append(element('span','ui-caption','Mais '+(redes.length-8)+' redes'));
  }
  const counts={};for(const i of net.nodes)if(core.powerNodes[core.grid[i].type].kind!=='pole')counts[core.grid[i].type]=(counts[core.grid[i].type]||0)+1;
  const rows=Object.entries(counts).map(([type,n])=>[n+' × '+(names[type]||type),s.sources[type]!==undefined?formatPower(s.sources[type]):'armazena '+formatEnergy(n*core.powerNodes[type].storage)]);
  const k=JSON.stringify(rows);
  if(k!==sourceKey){
   sourceKey=k;sources.replaceChildren(element('span','ui-caption','Fontes e baterias'));
   for(const [a,b] of rows){const row=element('div');row.append(element('span','',a),element('strong','',b));sources.append(row);}
   if(!rows.length)sources.append(element('span','','Nenhuma instalada.'));
  }
  // Os setores mais carregados primeiro; a lista é curta de propósito.
  const poles=net.kinds.pole.map(i=>({i,...core.powerNodeState(i)})),alerts=poles.filter(p=>p.tripped||p.load>=p.capacity*core.powerRules.warnShare).sort((a,b)=>b.tripped-a.tripped||b.load/b.capacity-a.load/a.capacity);
  const shown=alerts.slice(0,6),q=JSON.stringify([poles.length,alerts.length,s.disconnected,shown]);
  if(q===sectorKey)return;sectorKey=q;
  sectors.replaceChildren(element('span','ui-caption','Distribuição · '+poles.length+(poles.length===1?' poste ou subestação':' postes e subestações')));
  for(const p of shown){
   const row=element('div'),label=element('span','',(names[core.grid[p.i].type]||'')+' · '+formatRatio(p.load,p.capacity)+(p.tripped?' · desligado':''));
   row.append(label,button('Ver',()=>locate(p.i)));row.style.setProperty('--state',stateCss(p.tripped?'overload':'warning'));row.className='powerAlert';sectors.append(row);
  }
  if(alerts.length>shown.length)sectors.append(element('span','ui-caption','Mais '+(alerts.length-shown.length)+' no limite'));
  if(!shown.length)sectors.append(element('span','','Nenhum setor no limite.'));
  if(s.disconnected)sectors.append(element('span','',s.disconnected+(s.disconnected===1?' máquina fora do alcance de uma rede com energia.':' máquinas fora do alcance de uma rede com energia.')));
 }
 refresh();
 return {root,refresh};
}
export function powerLegend(element){
 const legend=element('div','powerLegend');
 for(const s of ['normal','warning','overload','off']){const e=element('span','',powerStates[s].label);e.style.setProperty('--state',stateCss(s));legend.append(e);}
 return legend;
}
