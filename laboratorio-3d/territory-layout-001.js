// Stage 03 compatibility layout. No generation, persistence, browser globals or rendering.
export const LEGACY_SIZE=192, TEST_SIZE=384, REGION_EDGE=64, TERRITORY_VERSION=1;
const legacyCells=LEGACY_SIZE**2, testCells=TEST_SIZE**2;
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const cell=(i,size)=>Number.isSafeInteger(i)&&i>=0&&i<size*size;
const inLegacy=(i,size)=>cell(i,size)&&i%size<LEGACY_SIZE&&Math.floor(i/size)<LEGACY_SIZE;
const check=(p,message)=>{if(!p)throw Error(message);};
export function remapLegacyCell(i){
 check(cell(i,LEGACY_SIZE),'Referência fora do território original.');
 return Math.floor(i/LEGACY_SIZE)*TEST_SIZE+i%LEGACY_SIZE;
}
export function dryRunExtraRegions(){
 const list=[];
 for(let row=0;row<TEST_SIZE/REGION_EDGE;row++)for(let col=0;col<TEST_SIZE/REGION_EDGE;col++){
  if(row<LEGACY_SIZE/REGION_EDGE&&col<LEGACY_SIZE/REGION_EDGE)continue;
  list.push({id:9+list.length,k:'all',name:'Reservada',x:col*REGION_EDGE,z:row*REGION_EDGE,owned:false,price:0,reserved:true});
 }
 return list;
}
function checkOrders(s,size){
 check(Array.isArray(s.market?.pending),'Fila de vendas ausente.');
 for(const order of s.market.pending){
  const i=order?.machine;
  check(i===-1||inLegacy(i,size)&&['shiplarge','lumberyard'].includes(s.grid[i]?.type),'Venda pendente com referência inválida.');
 }
}
export function assertMaterializedLegacy(s){
 check(object(s)&&s.schema===1,'Save da fábrica inválido.');
 check(!Object.hasOwn(s,'territory'),'Este estado já possui uma migração territorial.');
 check(s.W===LEGACY_SIZE&&s.H===LEGACY_SIZE,'A migração requer um save materializado de 192 × 192. Abra e salve no LAB atual antes de migrar.');
 check(Array.isArray(s.grid)&&s.grid.length===legacyCells,'Grade original incompleta.');
 check(s.hydrologyVersion===2&&Array.isArray(s.water)&&s.water.length===legacyCells&&
  Array.isArray(s.deposits)&&s.deposits.length===105&&Array.isArray(s.regions)&&s.regions.length===9,
 'Território original incompleto. Abra e salve no LAB atual antes de migrar.');
 checkOrders(s,LEGACY_SIZE);
}
export function assertDryRunCore(s){
 const t=s?.territory,b=t?.legacy;
 check(s?.W===TEST_SIZE&&s.H===TEST_SIZE&&t?.version===TERRITORY_VERSION&&t.mode==='dry-run'&&
  b?.size===LEGACY_SIZE&&b.x===0&&b.z===0&&b.visualRules==='lab-0.3.39-192',
 'Mapa sintético inválido ou sem marcador territorial.');
 check(Array.isArray(s.grid)&&s.grid.length===testCells&&s.hydrologyVersion===2&&
  Array.isArray(s.water)&&s.water.length===testCells&&Array.isArray(s.regions)&&s.regions.length===36&&
  s.regions.slice(9).every(x=>x===false)&&Array.isArray(s.deposits)&&s.deposits.length===105,
 'Estado sintético incompleto ou com regiões reservadas desbloqueadas.');
 for(let i=0;i<testCells;i++){
  if(!inLegacy(i,TEST_SIZE))check(s.grid[i]===null&&s.water[i]===0,'A extensão sintética deve permanecer vazia.');
 }
 for(const d of s.deposits)check(Array.isArray(d?.cells)&&d.cells.every(i=>inLegacy(i,TEST_SIZE)),'Jazida fora do território original.');
 checkOrders(s,TEST_SIZE);
 if(s.vehicles!==undefined){
  check(Array.isArray(s.vehicles),'Veículos inválidos.');
  for(const v of s.vehicles)check(v&&[v.x,v.z].every(n=>Number.isFinite(n)&&Math.round(n)>=0&&Math.round(n)<LEGACY_SIZE),'Veículo fora do território original.');
 }
}
