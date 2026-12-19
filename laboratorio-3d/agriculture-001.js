// Agricultural plots are independent of the industrial grid and save schema.
export const AGRICULTURE_ENABLED=true;
export const plotRect=(a,b)=>({x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),
 width:Math.abs(a.x-b.x)+1,depth:Math.abs(a.z-b.z)+1});
const no=reason=>({ok:false,reason});
export function createAgriculture(world,{protectedCell=()=>false}={}){
 const plots=new Map(),cells=new Uint32Array(world.W*world.H);
 let nextId=1;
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
 function record(r,id,axis){
  const p=Object.freeze({id,x:r.x,z:r.z,width:r.width,depth:r.depth,area:r.width*r.depth,state:'prepared',axis});
  plots.set(id,p);fill(p,id);return p;
 }
 const validAxis=axis=>axis==='x'||axis==='z';
 return {check,at:(x,z)=>plots.get(cells[world.idx(x,z)])??null,contains:i=>!!cells[i],list:()=>[...plots.values()],
  add(r,axis='z'){
   const c=check(r);if(!c.ok)return c;
   if(!validAxis(axis)||nextId>=0xffffffff)return no('Dados de terreno inválidos');
   return {ok:true,plot:record(r,nextId++,axis)};
  },
  remove(id){const p=plots.get(id);if(!p)return null;plots.delete(id);fill(p,0);return p;},
  snapshot:()=>({version:1,nextId,plots:[...plots.values()]}),
  load(data){
   if(data===undefined)return;
   if(plots.size||data?.version!==1||!Array.isArray(data.plots)||data.plots.length>cells.length||
    !Number.isSafeInteger(data.nextId)||data.nextId<1||data.nextId>0xffffffff)throw Error('Terrenos agrícolas inválidos');
   try{
    for(const p of data.plots){
     if(!Number.isSafeInteger(p?.id)||p.id<1||p.id>=data.nextId||plots.has(p.id)||
      !validAxis(p.axis)||p.state!=='prepared'||p.area!==p.width*p.depth||!check(p,true).ok)throw Error('Terreno agrícola inválido ou sobreposto');
     record(p,p.id,p.axis);
    }
    nextId=data.nextId;
   }catch(e){plots.clear();cells.fill(0);throw e;}
  }
 };
}
