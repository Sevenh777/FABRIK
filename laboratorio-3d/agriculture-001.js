// Agricultural plots are independent of the industrial grid and save schema.
export const AGRICULTURE_ENABLED=true;
export const WHEAT_MATURE_TICKS=150; // 60 seconds of game simulation
export const WHEAT_SPROUT_TICKS=50;
const MAX_BAGGED=Number.MAX_SAFE_INTEGER;
export function wheatStage(plot,clock){
 if(plot.plantedAt===null)return 'prepared';
 const age=clock-plot.plantedAt;
 return age>=WHEAT_MATURE_TICKS?'ripe':age>=WHEAT_SPROUT_TICKS?'green':'sown';
}
export const plotRect=(a,b)=>({x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),
 width:Math.abs(a.x-b.x)+1,depth:Math.abs(a.z-b.z)+1});
const no=reason=>({ok:false,reason});
export function createAgriculture(world,{protectedCell=()=>false}={}){
 const plots=new Map(),cells=new Uint32Array(world.W*world.H);
 const growing=new Map();
 let nextId=1,bagged=0,nextUpdate=Infinity;
 const now=()=>world.getClock?.()??0;
 function deadline(p,t){
  const phase=wheatStage(p,t);
  return phase==='sown'?p.plantedAt+WHEAT_SPROUT_TICKS:phase==='green'?p.plantedAt+WHEAT_MATURE_TICKS:Infinity;
 }
 function plan(p,t){
  const due=deadline(p,t);
  if(Number.isFinite(due)){growing.set(p.id,due);nextUpdate=Math.min(nextUpdate,due);}
  else growing.delete(p.id);
 }
 function updateClock(){
  const t=now();
  if(t<nextUpdate)return false;
  let changed=false;nextUpdate=Infinity;
  for(const [id,due] of growing){
   if(t>=due){plan(plots.get(id),t);changed=true;}
   else nextUpdate=Math.min(nextUpdate,due);
  }
  return changed;
 }
 function check(r,loading=false){
  if(!r||![r.x,r.z,r.width,r.depth].every(Number.isSafeInteger)||r.x<0||r.z<0||
   r.width<1||r.depth<1||r.width>world.W-r.x||r.depth>world.H-r.z)return no('Área fora do mapa');
  const road=world.publicRoads;
  // Vehicle and reservation checks share the same occupancy as ordinary construction.
  for(let z=r.z;z<r.z+r.depth;z++)for(let x=r.x;x<r.x+r.width;x++){
   const i=world.idx(x,z);
   if(cells[i])return no('Já existe um terreno agrícola nessa área');
   if(!world.unlocked(i))return no('A região precisa estar desbloqueada');
   if(world.grid[i])return no('Há uma estrutura na área');
   if(world.waterAt(i))return no('A demarcação cruza um rio ou lago');
   if(world.land[i]!=null)return no('A demarcação cruza uma jazida');
   if(road?.mask[i])return no('A demarcação cruza uma estrada');
   if(road?.buildings[i]||road?.timber?.clear.has(i)||protectedCell(i,loading))return no('Área reservada do mapa');
   if(!loading&&world.fleet?.collision?.occupied(i))return no('Há um veículo na área');
  }
  return {ok:true};
 }
 function fill(r,id){
  for(let z=r.z;z<r.z+r.depth;z++){const i=world.idx(r.x,z);cells.fill(id,i,i+r.width);}
 }
 function record(r,id,axis,plantedAt=null,stock=0){
  const p=Object.freeze({id,x:r.x,z:r.z,width:r.width,depth:r.depth,area:r.width*r.depth,state:'prepared',axis,plantedAt,stock});
  plots.set(id,p);fill(p,id);plan(p,now());return p;
 }
 function replace(p,changes){
  const next=Object.freeze({...p,...changes});
  plots.set(p.id,next);plan(next,now());return next;
 }
 const validAxis=axis=>axis==='x'||axis==='z';
 return {check,at:(x,z)=>plots.get(cells[world.idx(x,z)])??null,contains:i=>!!cells[i],list:()=>[...plots.values()],
  get:id=>plots.get(id)??null,bagged:()=>bagged,updateClock,stage:p=>wheatStage(p,now()),
  secondsLeft:p=>p.plantedAt===null?0:Math.ceil(Math.max(0,p.plantedAt+WHEAT_MATURE_TICKS-now())*2/5),
  add(r,axis='z'){
   const c=check(r);if(!c.ok)return c;
   if(!validAxis(axis)||nextId>=0xffffffff)return no('Dados de terreno inválidos');
   return {ok:true,plot:record(r,nextId++,axis)};
  },
  sow(id){
   const p=plots.get(id);if(!p)return no('Terreno não encontrado');
   if(p.plantedAt!==null)return no('Já existe trigo plantado');
   return {ok:true,plot:replace(p,{plantedAt:now()})};
  },
  harvest(id){
   const p=plots.get(id);if(!p)return no('Terreno não encontrado');
   if(wheatStage(p,now())!=='ripe')return no('O trigo ainda não está pronto');
   if(p.stock+p.area>2*p.area)return no('Estoque da borda cheio. Recolha o trigo antes de colher.');
   return {ok:true,quantity:p.area,plot:replace(p,{plantedAt:null,stock:p.stock+p.area})};
  },
  collect(id){
   const p=plots.get(id);if(!p?.stock)return no('Estoque da borda vazio');
   if(p.stock>MAX_BAGGED-bagged)return no('Limite de trigo ensacado atingido');
   bagged+=p.stock;
   return {ok:true,quantity:p.stock,plot:replace(p,{stock:0})};
  },
  remove(id){const p=plots.get(id);if(!p||p.stock)return null;plots.delete(id);growing.delete(id);fill(p,0);return p;},
  snapshot:()=>({version:2,nextId,bagged,plots:[...plots.values()]}),
  load(data){
   if(data===undefined)return;
   if(plots.size||![1,2].includes(data?.version)||!Array.isArray(data.plots)||data.plots.length>cells.length||
    !Number.isSafeInteger(data.nextId)||data.nextId<1||data.nextId>0xffffffff||
    (data.version===2&&(!Number.isSafeInteger(data.bagged)||data.bagged<0)))throw Error('Terrenos agrícolas inválidos');
   const legacy=data.version===1;
   try{
    for(const p of data.plots){
     if(!Number.isSafeInteger(p?.id)||p.id<1||p.id>=data.nextId||plots.has(p.id)||
      !validAxis(p.axis)||p.state!=='prepared'||p.area!==p.width*p.depth||!check(p,true).ok)throw Error('Terreno agrícola inválido ou sobreposto');
     const plantedAt=legacy?null:p.plantedAt,stock=legacy?0:p.stock;
     if((plantedAt!==null&&(!Number.isSafeInteger(plantedAt)||plantedAt<0||plantedAt>now()))||
      !Number.isSafeInteger(stock)||stock<0||stock>2*p.area||stock%p.area!==0)throw Error('Safra ou estoque inválido');
     record(p,p.id,p.axis,plantedAt,stock);
    }
    nextId=data.nextId;bagged=legacy?0:data.bagged;
   }catch(e){plots.clear();growing.clear();nextUpdate=Infinity;cells.fill(0);throw e;}
  }
 };
}
