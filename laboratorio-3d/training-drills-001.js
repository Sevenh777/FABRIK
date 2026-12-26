// Cenários de diagnóstico da Central (documento 11, seção 7). Só rodam na cópia do Modo Teste.
// CT-01: máquina quebrada por desgaste. CT-02: uma falha sorteada numa máquina que funcionava.
import {follow} from './training-lines-001.js?v=003';

const FUELS=['coal','charcoal','wood'];
const names=c=>t=>c.N[t]||t;
const runs=m=>m?.status==='Operando';
export const drillNames={'CT-01':'Máquina quebrada','CT-02':'Falha surpresa'};

// Cópia sem fábrica: uma fornalha abastecida serve de equipamento do exercício.
function rig(c){
 const from=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===4),o=from<0?{x:Math.floor(c.W/2),z:Math.floor(c.H/2)}:c.coords(from);
 for(let r=4;r<40;r++)for(let z=o.z-r;z<=o.z+r;z++)for(let x=o.x-r;x<=o.x+r;x++){
  if(Math.max(Math.abs(x-o.x),Math.abs(z-o.z))!==r||c.idx(x,z)<0||!c.plan('furnace',x,z,0).ok||!c.build('furnace',x,z,0).ok)continue;
  c.setRecipe(x,z,'plate');return c.idx(x,z);
 }
 return -1;
}
function fill(c,i){
 const m=c.grid[i],p=c.coords(i);
 if(m.type==='furnace'||m.type==='assembler')for(const [k,n] of Object.entries(c.R[m.recipe]?.[0]||{}))c.feed(p.x,p.z,k,n*20);
 if(!c.ELECTRIC_POWER[m.type])c.feed(p.x,p.z,'coal',10);
 for(const k in m.out||{})m.out[k]=0;
}
const machines=c=>c.grid.flatMap((m,i)=>m&&c.unlocked(i)&&['mine','furnace','assembler','electricfurnace','electricmine','electricassembler'].includes(m.type)?[i]:[]);

export function startDrill(c,kind,random=Math.random){
 const pick=list=>list[Math.floor(random()*list.length)];
 for(const i of machines(c))fill(c,i);
 for(let n=0;n<40;n++)c.tick();
 let ready=machines(c).filter(i=>runs(c.grid[i])||c.grid[i].t>0);
 if(!ready.length){const i=rig(c);if(i<0)return null;fill(c,i);for(let n=0;n<4;n++)c.tick();ready=[i];}
 if(kind==='CT-01'){
  const i=pick(ready),m=c.grid[i];m.wear={...m.wear,h:0};c.tick();
  return {kind,index:i,fault:'worn',where:c.coords(i),cause:names(c)(m.type)+' chegou a 0% de integridade e parou.',fix:'Abra a máquina, peça a Manutenção manual e chegue perto dela no Modo operacional. Nesta cópia os kits são de graça.'};
 }
 const faults=[];
 for(const i of ready)if(!c.ELECTRIC_POWER[c.grid[i].type]&&!(c.grid[i].type==='mine'&&c.deposits[c.grid[i].depositId]?.k==='coal'))faults.push({fault:'fuel',index:i});
 for(const [i,m] of c.grid.entries())if(m&&['generator','advgenerator'].includes(m.type)&&m.on!==false&&c.unlocked(i)&&c.grid.some(q=>q?.electricOn))faults.push({fault:'power',index:i});
 for(const i of ready){const l=follow(c,i);if(l?.end===undefined||l.cells.length<4)continue;const cells=l.cells.slice(1,-1).filter(p=>c.grid[c.idx(p.x,p.z)]?.type==='belt');if(cells.length)faults.push({fault:'belt',index:i,end:l.end,cell:pick(cells)});}
 if(!faults.length)return null;
 // Sorteia o tipo primeiro: há mais máquinas a combustível do que geradores.
 const type=pick([...new Set(faults.map(f=>f.fault))]),f=pick(faults.filter(f=>f.fault===type)),m=c.grid[f.index],p=c.coords(f.index);
 if(type==='fuel'){for(const k of FUELS)if(m.buf?.[k])m.buf[k]=0;m.heat=0;Object.assign(f,{where:p,cause:names(c)(m.type)+' ficou sem combustível.',fix:'Abra a máquina e coloque carvão.'});}
 if(type==='power'){c.setGeneratorOn(p.x,p.z,false);Object.assign(f,{where:p,cause:'O gerador foi desligado e a rede apagou.',fix:'Abra o gerador e escolha Ligar.'});}
 if(type==='belt'){c.removeAt(f.cell.x,f.cell.z);Object.assign(f,{where:f.cell,cause:'Falta uma esteira no caminho.',fix:'Complete a linha com Esteira, seguindo as setas.'});}
 for(let n=0;n<3;n++)c.tick();
 return {kind,...f};
}
// O jogador resolveu quando a máquina volta a trabalhar, não quando abre o painel certo.
export function drillDone(c,d){
 const m=c.grid[d.index];if(!m)return false;
 if(d.fault==='worn')return m.wear?.h>0&&!m.service;
 if(d.fault==='fuel')return m.heat>0||FUELS.some(k=>m.buf?.[k]>0);
 if(d.fault==='power')return m.on!==false;
 return follow(c,d.index)?.end===d.end;
}
// Pistas em ordem: nada, o lugar, a causa e a solução.
export const drillHint=(d,n)=>n<1?(d.kind==='CT-01'?'Uma máquina quebrou por desgaste. Encontre e conserte.':'Algo parou nesta cópia da fábrica. Encontre a causa e resolva.'):n<2?'A falha está no lugar marcado. Descubra a causa.':d.cause+' '+d.fix;
