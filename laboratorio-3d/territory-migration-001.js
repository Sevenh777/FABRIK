// Internal Stage 03 migration rehearsal. Not loaded by the game or its save UI.
import {parseSaveFile,SAVE_FILE_MAX_BYTES} from './save-transfer-001.js';
import {createFabrik3DCore} from './fabrik-regiao-043.js';
import {trainingTasks} from './training-002.js';
import {forestSite} from './forest-relic-001.js';
import {eterSignSite} from './eter-sign-001.js';
import {chooseEtherOfficeSite} from './ether-office-site-001.js';
import {environmentMath} from './environment-037.js';
import {LEGACY_SIZE,TEST_SIZE,TERRITORY_VERSION,assertMaterializedLegacy,remapLegacyCell} from './territory-layout-001.js';

export const TERRITORY_TEST_FORMAT='fabrik-lab3d-territory-dry-run';
export function openTerritoryDryRun(file){
 const s=file?.state,vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 if(file?.format!==TERRITORY_TEST_FORMAT||file.formatVersion!==TERRITORY_VERSION||s?.schema!==1||!s.core||
  !Number.isInteger(s.trainingStep)||s.trainingStep<0||s.trainingStep>trainingTasks.length||
  typeof s.trainingPan!=='boolean'||typeof s.trainingZoom!=='boolean'||
  !vec(s.camera?.position)||!vec(s.camera?.target)||[s.camera.target[0],s.camera.target[2]].some(n=>n<0||n>LEGACY_SIZE-1)||
  Math.hypot(...s.camera.position.map((v,i)=>v-s.camera.target[i]))<.1)
  throw Error('Cópia de migração inválida.');
 return createFabrik3DCore({empty:true,size:TEST_SIZE,territoryDryRun:true,state:file.state.core});
}
// Never writes storage or overwrites the original. The normal import validates
// the source; the real simulation validates the completed destination.
export function migrateTerritoryCopy(text,{signal}={}){
 const abort=()=>{if(signal?.aborted)throw Error('Migração interrompida; o save original não foi alterado.');};
 try{
  abort();
  let legacy,sourceError;
  const parsed=parseSaveFile(text,{trainingTaskCount:trainingTasks.length,createCore(opts){
   try{assertMaterializedLegacy(opts.state);legacy=createFabrik3DCore({...opts,decorativeCompanies:false});return legacy;}
   catch(e){sourceError=e.message;throw e;}
  }});
  if(!parsed.ok){
   if(typeof text==='string'&&text.length<=SAVE_FILE_MAX_BYTES&&text.includes(TERRITORY_TEST_FORMAT)){
    let repeat;try{repeat=JSON.parse(text)?.format===TERRITORY_TEST_FORMAT;}catch{}
    if(repeat)return {ok:false,error:'Esta cópia já foi migrada.'};
   }
   return {ok:false,error:sourceError||parsed.error};
  }
  abort();
  const src=parsed.file.state,core=structuredClone(src.core);
  const grid=Array(TEST_SIZE**2).fill(null),water=Array(TEST_SIZE**2).fill(0);
  const remap=remapLegacyCell;
  for(let i=0;i<core.grid.length;i++){
   if((i&2047)===0)abort();
   const at=remap(i),m=core.grid[i];
   water[at]=core.water[i];
   if(!m)continue;
   if(m.type==='part')m.owner=remap(m.owner);
   if(m.type==='tunnel'||m.type==='underpipe')m.link=remap(m.link);
   grid[at]=m;
  }
  for(const d of core.deposits)d.cells=d.cells.map(remap);
  for(const order of core.market.pending)if(order.machine!==-1)order.machine=remap(order.machine);
  core.W=core.H=TEST_SIZE;core.grid=grid;core.water=water;
  core.regions.push(...Array(27).fill(false));
  core.territory={version:TERRITORY_VERSION,mode:'dry-run',legacy:{
   x:0,z:0,size:LEGACY_SIZE,visualRules:'lab-0.3.39-192',
   landmarks:{forestRelic:forestSite(legacy),etherOffice:chooseEtherOfficeSite(legacy,environmentMath),eterSign:eterSignSite(legacy)}
  }};
  const file={format:TERRITORY_TEST_FORMAT,formatVersion:TERRITORY_VERSION,sourceLabVersion:parsed.file.labVersion??'',
    state:{...structuredClone(Object.fromEntries(Object.entries(src).filter(([k])=>k!=='core'))),core}};
  abort();
  openTerritoryDryRun(file);
  abort();
  return {ok:true,file};
 }catch(e){return {ok:false,error:e.message};}
}
