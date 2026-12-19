// Station and installed unit are separate records. Inventory DR-01 items are fungible.
export const DOCK = Object.freeze({
 type:'droneStation',name:'Estação de Operação de Drones',size:2,deck:.18,power:1,initialCharge:100,
 cost:Object.freeze({structure:6,steelsheet:4,circuitBoard:2,controlModule:1,wire:4})
});
export const createDock=(dir,id)=>({type:DOCK.type,dir,id,drone:null,electricOn:false,status:'Sem conexão'});
export function installDockDrone(dock,inv,id){
 if(dock?.type!==DOCK.type||dock.drone||!(inv.dr01>0)||!Number.isSafeInteger(id))return false;
 inv.dr01--;
 dock.drone={id,model:'dr01',mode:'docked',charge:DOCK.initialCharge};
 return true;
}
export function removeDockDrone(dock,inv){
 if(dock?.type!==DOCK.type||!dock.drone||!Number.isSafeInteger(inv.dr01+1))return false;
 inv.dr01++;dock.drone=null;return true;
}
export function restoreDock(raw,next,ids,fail){
 const take=id=>{
  if(!Number.isSafeInteger(id)||id<1||id>=next||ids.has(id))fail();
  ids.add(id);return id;
 };
 const station=createDock(raw.dir,take(raw.id)),d=raw.drone;
 if(d!==null){
  if(!d||d.model!=='dr01'||d.mode!=='docked'||!Number.isFinite(d.charge)||d.charge<0||d.charge>100)fail();
  station.drone={id:take(d.id),model:d.model,mode:d.mode,charge:d.charge};
 }
 return station;
}
