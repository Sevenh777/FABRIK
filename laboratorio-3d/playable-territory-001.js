// Entry points for the Stage 04 laboratory only. No writes to storage here.
import {createFabrik3DCore} from './fabrik-regiao-043.js?v=048';
import {buildSaveFile,parseSaveFile} from './save-transfer-001.js';
import {migrateTerritoryCopy} from './territory-migration-001.js?v=002';
import {trainingTasks} from './training-002.js';
import {LEGACY_SIZE,TEST_SIZE} from './territory-layout-001.js';

export function openExperimentalCore({state,sandbox=false}={}){
 if(state?.W===TEST_SIZE)return createFabrik3DCore({state,sandbox,size:TEST_SIZE,territoryExpansion:true,empty:true});
 const materialized=state?.W===LEGACY_SIZE&&state.H===LEGACY_SIZE&&state.hydrologyVersion===2&&
  Array.isArray(state.water)&&state.water.length===LEGACY_SIZE**2&&state.deposits?.length===105&&state.regions?.length===9;
 const core=materialized?state:createFabrik3DCore({empty:true,size:LEGACY_SIZE,state,sandbox:!!state}).exportState();
 const shot={schema:1,core,trainingStep:0,trainingPan:false,trainingZoom:false,camera:{position:[100,18,110],target:[95.5,.4,95.5]}};
 return expand(shot,sandbox);
}
function expand(shot,sandbox=false){
 const migrated=migrateTerritoryCopy(JSON.stringify(buildSaveFile(shot)));
 if(!migrated.ok)throw Error(migrated.error);
 const options={territoryExpansion:true,size:TEST_SIZE,empty:true,sandbox};
 const generated=createFabrik3DCore({...options,state:migrated.file.state.core,generateExtension:true});
 return createFabrik3DCore({...options,state:generated.exportState()});
}
export function parseExperimentalImport(text){
 let prepared;
 const source=parseSaveFile(text,{trainingTaskCount:trainingTasks.length,createCore(options){
  prepared=openExperimentalCore({state:options.state});
 }});
 if(!source.ok)return source;
 const {file}=source;
 if(file.state.core.W===64)for(const v of [file.state.camera.position,file.state.camera.target]){v[0]+=64;v[2]+=64;}
 file.state.core=prepared.exportState();
 return source;
}
