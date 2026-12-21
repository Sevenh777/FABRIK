// O guia usa as mesmas portas e o mesmo planejador da ferramenta Esteira.
import {planBeltRoute} from './belt-route-001.js?v=002';

export function guideConnection(core,sale=false,start=null){
 const sources=[],targets=[];
 for(let i=0;i<core.grid.length;i++){
  const m=core.grid[i];
  if(!m||!core.unlocked(i))continue;
  const furnace=['furnace','electricfurnace'].includes(m.type);
  const mine=['mine','electricmine'].includes(m.type)&&core.deposits[m.depositId]?.k==='iron';
  if(sale?furnace:mine){
   if(start&&core.inspectAt(start.x,start.z)?.index!==i)continue;
   const p=(mine?[i,i+1,i+core.W,i+core.W+1]:[i]).find(j=>core.canConnectOutput(j,m.dir));
   if(p!==undefined)sources.push(core.coords(p));
  }
  if(sale?m.type==='shiplarge'&&core.regionAt(i).id===4:furnace)targets.push(core.coords(i));
 }
 if(!sources.length||!targets.length)return {error:'Falta '+(!sources.length?(sale?'a fornalha':'a mineradora de ferro'):(sale?'a Expedição':'a fornalha'))+'.'};
 const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
 let pair;
 for(const a of sources)for(const b of targets){
  const d=distance(a,b);
  if(!pair||d<pair.d)pair={a,b,d};
 }
 const path=planBeltRoute(core,[start||pair.a],pair.b,true);
 return {source:pair.a,target:path.at(-1),path};
}

export function guidePhase(core,link,path){
 if(link.error)return {text:link.error};
 const owner=p=>core.inspectAt(p.x,p.z)?.index;
 const sale=core.inspectAt(link.target.x,link.target.z)?.type==='shiplarge';
 const storage=core.inspectAt(link.source.x,link.source.z)?.type==='storage';
 if(!path.length)return {point:link.source,label:'1 · Saída',text:storage?'Toque em 1 na saída do depósito.':sale?'Toque em 1 na fornalha.':'Toque em 1 na mineradora.'};
 if(owner(path[0])!==owner(link.source))return {text:'Começou fora da saída. Toque em ↶ para desfazer.'};
 if(path.length===1)return {point:link.target,label:'2 · Entrada',text:sale?'Toque em 2 na Expedição.':'Toque em 2 na fornalha.'};
 if(owner(path.at(-1))!==owner(link.target))return {text:'Complete a linha até a entrada.',point:link.target,label:'2 · Entrada'};
 const preview=core.previewBeltPath(path);
 if(!preview.ok){
  if(preview.reason.includes('Materiais insuficientes')){
   const n=Math.max(0,path.filter(p=>!core.grid[core.idx(p.x,p.z)]).length-(core.kit.belt||0));
   const missing=['wood','plate'].filter(k=>n>core.inv[k]).map(k=>(n-core.inv[k])+' × '+core.I[k][0]);
   return {text:missing.length?'Falta '+missing.join(' e ')+'. Use × e colete.':'Faltam materiais. Segure ✓ para consultar.'};
  }
  return {text:preview.reason+'. Use ↶ para refazer.'};
 }
 return {confirm:true,text:'Confira as setas e toque em ✓ para construir.'};
}
