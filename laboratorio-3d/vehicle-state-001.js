import {workshopCatalog,workshopPoint} from './workshop-data-003.js?v=056';
import {createCollision} from './vehicle-collision-001.js?v=002';
import {drive,stop} from './vehicle-drive-001.js?v=001';
import {fillTank} from './vehicle-fuel-001.js?v=001';

// Attachment sockets and articulated parts belong to each type, never to
// the saved mesh. Range is in map cells per litre.
export const types=Object.freeze({
 trail:{axle:.39,radius:.2,wheelRadius:.19,maxSpeed:12,
  fuel:{item:'gasoline',capacity:8,range:300},cargo:null,hitch:null,joints:['fork','rearArm']}
});
const recipes=new Map(workshopCatalog.flatMap(c=>c.models.map(m=>[m.id,m])));
const ticks=model=>Math.round(model.seconds/.4);
export function restoreAssembly(job,fail){
 const model=recipes.get(job?.type);
 if(!model?.enabled||!Number.isInteger(job.remaining)||job.remaining<0||job.remaining>ticks(model))fail();
 return {type:job.type,remaining:job.remaining};
}
function vehicle(id,type,x,z,yaw,fuel,distance=0){
 const v={id,type,x,z,yaw,fuel,distance,roll:distance/types[type].wheelRadius%(Math.PI*2)};
 stop(v);return v;
}
// Runtime controls are deliberately transient. A loaded vehicle always
// starts parked at the last safe pose, including saves made while driving.
function decode(rows,world,fail){
 if(!Array.isArray(rows))fail();
 const ids=new Set();
 return rows.map(row=>{
  const {id,type,x,z,yaw,fuel,distance}=row||{};
  if(!Number.isSafeInteger(id)||id<1||ids.has(id)||!Object.hasOwn(types,type)||
   ![x,z,yaw,fuel,distance].every(Number.isFinite)||distance<0||fuel<0||fuel>types[type].fuel.capacity||
   world.idx(Math.round(x),Math.round(z))<0)fail();
  ids.add(id);return vehicle(id,type,x,z,yaw,fuel,distance);
 });
}
export function createFleet(world){
 const vehicles=[],collision=createCollision(world,vehicles,types);
 let next=1,rider=null,pedestrian=null;
 function add(type,x,z,yaw,fuel,extra=0){
  const v=vehicle(next,type,x,z,yaw,fuel);
  if(!collision.fits(v,x,z,yaw,extra)||pedestrian?.(x,z))return null;
  vehicles.push(v);next++;return v;
 }
 function spawnTest(x,z,yaw){
  if(!world.sandbox)return null;
  for(let r=0;r<=12;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;
   const v=add('trail',Math.round(x)+i,Math.round(z)+j,yaw,types.trail.fuel.capacity,.45);
   if(v)return v;
  }
  return null;
 }
 function availability(i,type){
  const m=world.grid[i],model=recipes.get(type);
  if(m?.type!=='workshop'||!model?.enabled||(!model.product&&!types[type]))return 'Modelo indisponível';
  if(m.assembly)return m.assembly.remaining?'Montagem em andamento':recipes.get(m.assembly.type)?.product?'Libere espaço no estoque':'Libere a saída';
  if(!m.lights||!m.electricOn)return 'Ligue a oficina e forneça energia';
  if(Object.entries(model.inputs).some(([k,n])=>!(m.stock[k]>=n)))return 'Faltam componentes';
  return '';
 }
 function start(i,type){
  if(availability(i,type))return false;
  const model=recipes.get(type),m=world.grid[i];
  for(const [k,n] of Object.entries(model.inputs)){
   m.stock[k]-=n;if(!m.stock[k])delete m.stock[k];
  }
  m.assembly={type,remaining:ticks(model)};
  return true;
 }
 function advance(i,m){
  const job=m.assembly;if(!job)return;
  if(job.remaining&&m.electricOn)job.remaining--;
  if(job.remaining)return;
  const product=recipes.get(job.type)?.product;
  if(product){
   if(!world.storeWorkshopProduct(m,product)){m.status='Estoque cheio';return;}
   delete m.assembly;
   return;
  }
  // The completed assembly stays in the bay until the whole apron is clear.
  const {x,z}=workshopPoint({...world.coords(i),dir:m.dir},'exit');
  if(add(job.type,x,z,[-Math.PI/2,Math.PI,Math.PI/2,0][m.dir],0,.6))delete m.assembly;
 }
 function park(){if(rider)stop(rider);rider=null;}
 return {vehicles,types,collision,spawnTest,availability,start,advance,
  setPedestrian(fn){pedestrian=fn;},
  mount(v){if(rider||!vehicles.includes(v))return false;rider=v;return true;},
  get rider(){return rider;},park,
  refuel(v){return vehicles.includes(v)?fillTank(v,types[v.type],world.inv,world.sandbox):{ok:false};},
  update(input,dt){if(rider&&dt>0)drive(rider,types[rider.type],input,Math.min(.1,dt),collision);},
  snapshot(){return vehicles.map(({id,type,x,z,yaw,fuel,distance})=>({id,type,x,z,yaw,fuel,distance}));},
  restore(data,fail){
   for(const v of decode(data,world,fail)){
    if(!collision.fits(v))fail();
    vehicles.push(v);next=Math.max(next,v.id+1);
   }
  }
 };
}
