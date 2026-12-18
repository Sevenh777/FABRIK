// Only the new territory is generated. The old grid is the source of truth.
import {LEGACY_SIZE as EDGE,TEST_SIZE as SIZE,dryRunExtraRegions} from './territory-layout-001.js';
const kinds=['wood','stone','oil','all','copper','iron','coal','limestone','all'];
export function expansionRegions(){
 return dryRunExtraRegions().map(({reserved,...r},i)=>{
  const k=kinds[i%kinds.length],col=r.x/64,row=r.z/64;
  return {...r,k,name:'Setor '+String.fromCharCode(65+col)+(1+row),price:1500+(col+row)*500};
 });
}
export const EXPANDED_DEPOSITS=105+expansionRegions().reduce((n,r)=>n+(r.k==='all'?7:13),0);
export function expansionRandom(id){
 let seed=(0x734ac51b^Math.imul(id,73856093))>>>0;
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
export function extendRivers(water){
 // Continue each contiguous outlet from the exact boundary cells. The channel
 // shifts by at most one tile per step, staying adjacent to the previous strip.
 for(const south of [false,true]){
  const cell=(along,cross)=>south?along*SIZE+cross:cross*SIZE+along;
  for(let a=0;a<EDGE;){
   if(water[cell(EDGE-1,a)]!==1){a++;continue;}
   const start=a;while(a<EDGE&&water[cell(EDGE-1,a)]===1)a++;
   const width=a-start;
   for(let t=0;t<SIZE-EDGE;t++){
    const delta=Math.round(10*Math.sin(t/22)*Math.min(1,t/18)+8*Math.sin(t/48)*Math.min(1,t/32));
    const first=Math.max(0,Math.min(EDGE-width,start+delta));
    for(let n=0;n<width;n++)water[cell(EDGE+t,first+n)]=1;
    // Keep even a one-cell outlet 4-connected at a bend.
    if(t>0&&width===1){
     const previous=Math.round(10*Math.sin((t-1)/22)*Math.min(1,(t-1)/18)+8*Math.sin((t-1)/48)*Math.min(1,(t-1)/32));
     water[cell(EDGE+t,Math.max(0,Math.min(EDGE-1,start+previous)))]=1;
    }
   }
  }
 }
}
export function addExpansionLakes(regions,idx,grid,land,water){
 for(const r of regions){
  const random=expansionRandom(r.id+300);
  for(let n=0;n<64;n++){
   const x=r.x+10+Math.floor(random()*44),z=r.z+10+Math.floor(random()*44),rx=4+random()*4,rz=3+random()*3;
   const cells=[];
   for(let j=-6;j<=6;j++)for(let i=-8;i<=8;i++)if((i/rx)**2+(j/rz)**2<.85+random()*.28)cells.push(idx(x+i,z+j));
   if(cells.some(i=>grid[i]||land[i]!==null||water[i]))continue;
   for(const i of cells)water[i]=2;
   break;
  }
 }
}
export function assertExpandedState(s){
 const a=s?.territory?.legacy,l=a?.landmarks;
 const anchor=(v,extra)=>v===null||v&&Number.isInteger(v.x)&&Number.isInteger(v.z)&&
  v.x>=0&&v.x<EDGE&&v.z>=0&&v.z<EDGE&&extra.every(k=>Number.isFinite(v[k]));
 if(s?.W!==SIZE||s.H!==SIZE||s.territory?.version!==1||s.territory.mode!=='expanded'||
    a?.x!==0||a.z!==0||a.size!==EDGE||a.visualRules!=='lab-0.3.39-192'||!l||
    !anchor(l.forestRelic,[])||!anchor(l.etherOffice,['y','rotation'])||!anchor(l.eterSign,['yaw'])||
    s.hydrologyVersion!==2||!Array.isArray(s.water)||s.water.length!==SIZE**2||
    !Array.isArray(s.regions)||s.regions.length!==36||
    !Array.isArray(s.deposits)||s.deposits.length!==EXPANDED_DEPOSITS||
    !Array.isArray(s.grid)||s.grid.length!==SIZE**2)throw Error('Save expandido inválido.');
 if(!Array.isArray(s.market?.pending)||s.market.pending.some(order=>{
  const i=order?.machine;
  return i!==-1&&(!Number.isInteger(i)||!['shiplarge','lumberyard'].includes(s.grid[i]?.type));
 }))throw Error('Venda pendente com destino inválido.');
}
