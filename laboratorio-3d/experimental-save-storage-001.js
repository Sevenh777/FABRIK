// Local cache only. JSON import/export keeps the original FABRIK save format.
const CODEC='fabrik-expansao04-rle-v1';
const DB_NAME='fabrik.lab3d.experimental.expansao04.backup-store.v1';
const limit=384*384;
function encode(values,skip,planes=false){
 const out=[];
 for(let i=0;i<values.length;){
  const value=values[i];let end=i+1;
  if(planes||value===skip){while(end<values.length&&values[end]===value)end++;
   if(planes)out.push(end-i,value);else out.push(end-i);
  }else out.push(value);
  i=end;
 }
 return out;
}
function decode(grid,water,count){
 const valid=Array.isArray(grid)&&Array.isArray(water)&&water.length%2===0;
 if(!valid)throw Error('Dados compactados inválidos.');
 const a=new Array(count),b=new Array(count);
 const run=(n,i)=>{if(!Number.isSafeInteger(n)||n<1||i+n>count)throw Error('Dados compactados inválidos.');return i+n;};
 let i=0;
 for(const token of grid){
  if(typeof token==='number'){const end=run(token,i);a.fill(null,i,end);i=end;}
  else{run(1,i);if(!token||typeof token!=='object'||Array.isArray(token))throw Error('Grade compactada inválida.');a[i++]=token;}
 }
 if(i!==count)throw Error('Grade compactada incompleta.');
 i=0;
 for(let j=0;j<water.length;j+=2){
  const end=run(water[j],i),value=water[j+1];
  if(value!==0&&value!==1&&value!==2)throw Error('Água compactada inválida.');
  b.fill(value,i,end);i=end;
 }
 if(i!==count)throw Error('Água compactada incompleta.');
 return {grid:a,water:b};
}
export function encodeLocalState(state){
 const core=state?.core,{W,H,grid,water}=core||{};
 if(W!==384||H!==384||grid?.length!==limit||water?.length!==limit)return JSON.stringify(state);
 return JSON.stringify({...state,storageCodec:CODEC,core:{...core,grid:encode(grid,null),water:encode(water,0,true)}});
}
export function decodeLocalState(raw){
 const {storageCodec,...state}=JSON.parse(raw);
 if(storageCodec===undefined)return state;
 if(storageCodec!==CODEC||state.core?.W!==384||state.core.H!==384)throw Error('Formato de armazenamento não reconhecido.');
 state.core={...state.core,...decode(state.core.grid,state.core.water,limit)};
 return state;
}
export function encodeLocalBackup(file){
 const {state,...header}=file;
 return JSON.stringify({...header,state:JSON.parse(encodeLocalState(state))});
}
export function decodeLocalBackup(raw){
 const {state,...header}=JSON.parse(raw);
 return {...header,state:decodeLocalState(JSON.stringify(state))};
}
export const storageFull=e=>e?.name==='QuotaExceededError'||e?.name==='NS_ERROR_DOM_QUOTA_REACHED';
function storeBackupIndexed(key,value){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,1);
  let abandoned=false;
  request.onupgradeneeded=()=>request.result.createObjectStore('backups');
  request.onblocked=()=>{abandoned=true;reject(Error('O backup está bloqueado por outra aba do LAB.'));};
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result;
   if(abandoned){db.close();return;}
   try{
    const tx=db.transaction('backups','readwrite'),bucket=tx.objectStore('backups');
    tx.oncomplete=()=>{db.close();resolve();};
    tx.onabort=()=>{db.close();reject(tx.error||Error('Backup interrompido.'));};
    bucket.put(value,key);
    const read=bucket.get(key);
    read.onsuccess=()=>{if(read.result!==value)tx.abort();};
   }catch(e){db.close();reject(e);}
  };
 });
}
export async function writeExperimentalBackup(storage,key,value,overflow=storeBackupIndexed){
 try{
  storage.setItem(key,value);
  if(storage.getItem(key)!==value)throw Error('O backup não pôde ser confirmado.');
 }catch(e){
  if(!storageFull(e))throw e;
  await overflow(key,value);
 }
}
