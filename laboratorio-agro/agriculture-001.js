// Agricultural plots are independent of the industrial grid and save schema.
import {wheatStage,nextWheatChange,WHEAT_MATURE_TICKS,cropTicks,CROPS} from './crop-stages-001.js?v=003';
export {wheatStage,WHEAT_MATURE_TICKS};
export const AGRICULTURE_ENABLED=true;
const MAX_BAGGED=Number.MAX_SAFE_INTEGER;
// No gameplay limit in the Agro lab; only guard exact integer accounting.
export const MAX_FIELD_STOCK=Number.MAX_SAFE_INTEGER;
export const harvestTankCapacity=plot=>Math.min(plot.area,Math.max(24,Math.ceil(plot.area/3)));
export const plotRect=(a,b)=>({x:Math.min(a.x,b.x),z:Math.min(a.z,b.z),
 width:Math.abs(a.x-b.x)+1,depth:Math.abs(a.z-b.z)+1});
const no=reason=>({ok:false,reason});
export function createAgriculture(world,{protectedCell=()=>false,yieldQuarter=null,freeform=false}={}){
 const plots=new Map(),cells=new Uint32Array(world.W*world.H);
 const growing=new Map();
 let nextId=1,bagged=0,bags=Object.freeze({}),nextUpdate=Infinity;
 const addCount=(obj,crop,n)=>Object.freeze({...obj,[crop]:(obj[crop]??0)+n});
 const validCounts=(data,total)=>data&&typeof data==='object'&&!Array.isArray(data)&&Object.entries(data).every(([k,n])=>Object.hasOwn(CROPS,k)&&Number.isSafeInteger(n)&&n>=0)&&Object.values(data).reduce((a,n)=>a+n,0)===total;
 const now=()=>world.getClock?.()??0;
 function plan(p,t){
  const due=nextWheatChange(p,t);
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
   if(loading&&freeform&&r.free&&r.cover[(z-r.z)*r.width+x-r.x]==='.')continue;
   const i=world.idx(x,z);
   if(cells[i])return no('Já existe um terreno agrícola nessa área');
   if(!world.unlocked(i))return no('A região precisa estar desbloqueada');
   if(world.grid[i])return no('Há uma estrutura na área');
   if(world.waterAt(i)&&!(loading&&freeform))return no('A demarcação cruza um rio ou lago');
   if(!freeform&&world.land[i]!=null)return no('A demarcação cruza uma jazida');
   if(!freeform&&road?.mask[i])return no('A demarcação cruza uma estrada');
   if((!freeform&&(road?.buildings[i]||road?.timber?.clear.has(i)))||protectedCell(i,loading))return no('Área reservada do mapa');
   if(!loading&&world.fleet?.collision?.occupied(i))return no('Há um veículo na área');
  }
  return {ok:true};
 }
 function fill(r,id){
  for(let z=r.z;z<r.z+r.depth;z++){
   const i=world.idx(r.x,z);
   if(!r.free)cells.fill(id,i,i+r.width);
   else for(let x=0;x<r.width;x++)if(r.cover[(z-r.z)*r.width+x]!=='.')cells[i+x]=id;
  }
 }
 function record(r,id,axis,plantedAt=null,stock=0,cover='0'.repeat(r.width*r.depth),tank=0,crop='wheat',stockCrops=stock?{wheat:stock}:{},treated=null,fertilized=0,portionRemainder=0){
  const p=Object.freeze({id,x:r.x,z:r.z,width:r.width,depth:r.depth,area:r.free?cover.replaceAll('.','').length:r.width*r.depth,...(r.free?{free:true}:{}),state:'prepared',axis,plantedAt,stock,cover,tank,crop,stockCrops:Object.freeze({...stockCrops}),treated,fertilized,...(yieldQuarter?{portionRemainder}:{})});
  plots.set(id,p);fill(p,id);plan(p,now());return p;
 }
 function replace(p,changes){
  const next=Object.freeze({...p,...changes});
  plots.set(p.id,next);plan(next,now());return next;
 }
 const validAxis=axis=>axis==='x'||axis==='z';
 function work(id,tool,x,z,dx,dz,cut=null){
  const p=plots.get(id);if(!p)return no('Terreno não encontrado');
  if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(Math.hypot(dx,dz)-1)>1e-7||
   !Number.isFinite(dx)||!Number.isFinite(dz))return no('Percurso inválido');
  if(tool==='plow'&&p.plantedAt!==null)return no('Não é possível arar uma cultura em crescimento');
  if(tool==='seed'&&(p.plantedAt!==null||p.cover.includes('0')))return no('Are todo o terreno antes de semear');
  if(tool==='harvest'&&wheatStage(p,now())!=='ripe')return no('A cultura ainda não está madura');
  const parts={plow:['0','1'],seed:['1','2'],harvest:['2','0']}[tool];
  if(!Array.isArray(parts))return no('Implemento inválido');
  const [before,after]=parts,selected=new Set();
  // The cutter is in front of the combine. The plow and seeder trail the tractor.
  const hand=cut?.hand===true;
  const offset=hand?0:cut?.offset??(tool==='harvest'?.62:-.48);
  const width=cut?.halfWidth;
  const across=hand||cut?.single?[0]:width?[-width,-width*.5,0,width*.5,width]:[-.6,0,.6];
  for(const spread of across){
   const ix=Math.floor(x+dx*offset-dz*spread+.5)-p.x;
   const iz=Math.floor(z+dz*offset+dx*spread+.5)-p.z;
   if(ix<0||iz<0||ix>=p.width||iz>=p.depth)continue;
   const j=iz*p.width+ix;
   if(p.cover[j]===before)selected.add(j);
  }
  let capacity=hand?MAX_BAGGED-bagged:harvestTankCapacity(p)-p.tank,tank=p.tank,done=0,produced=0,
   remainder=p.portionRemainder??0,cover=p.cover,full=false;
  for(const j of selected){
   if(tool==='harvest'){
    const total=remainder+(yieldQuarter?yieldQuarter(p,j):4),qty=Math.floor(total/4);
    if(capacity<=0||qty>capacity){full=true;break;}
    remainder=total%4;produced+=qty;if(!hand)tank+=qty;capacity-=qty;
   }
   cover=cover.slice(0,j)+after+cover.slice(j+1);
   done++;
  }
  if(!done)return {ok:true,plot:p,changed:0,full:tool==='harvest'&&(full||capacity<=0)};
  if(hand&&tool==='harvest'&&produced){bags=addCount(bags,p.crop,produced);bagged+=produced;}

  let plantedAt=p.plantedAt;
  if(tool==='seed'&&!cover.includes('1'))plantedAt=now();
  const reset=tool==='harvest'&&!cover.includes('2');
  if(reset)plantedAt=null;
  const portion=yieldQuarter?{portionRemainder:reset?0:remainder}:{};
  return {ok:true,changed:done,plot:replace(p,reset?{cover,plantedAt,tank,treated:null,fertilized:0,...portion}:{cover,plantedAt,tank,...portion}),full:tool==='harvest'&&(full||capacity<=0)};
 }
 function manualWork(tool,x,z,dx,dz,cut=null){
  if(!freeform||![x,z,dx,dz].every(Number.isFinite)||Math.abs(Math.hypot(dx,dz)-1)>1e-7)return no('Percurso inválido');
  const hand=cut?.hand===true,offset=hand?0:cut?.offset??(tool==='harvest'?.62:-.48),w=hand?0:cut?.halfWidth??.6;
  const n=Math.max(1,Math.ceil(w/.30)),samples=new Map();
  for(let k=-n;k<=n;k++){
   const spread=w*k/n,a=Math.round(x+dx*offset-dz*spread),b=Math.round(z+dz*offset+dx*spread),i=world.idx(a,b);
   if(i>=0)samples.set(i,{x:a,z:b});
  }
  const touched=new Set(),created=[];
  let changed=0,reason='';
  if(tool==='plow')for(const [i,q] of samples){
   if(cells[i]){touched.add(cells[i]);continue;}
   const valid=check({...q,width:1,depth:1});
   if(!valid.ok){reason=valid.reason;continue;}
   // Extend a neighbouring free plot only before seeding starts; never
   // resize a live crop, consume stock or overwrite a legacy field.
   const neighbours=[];
   for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]){
    const p=plots.get(cells[world.idx(q.x+u,q.z+v)]);
    if(p?.free&&p.plantedAt===null&&!p.cover.includes('2')&&!p.tank)neighbours.push(p);
   }
   const p=neighbours.sort((a,b)=>a.id-b.id)[0];
   if(!p){
    if(nextId>=0xffffffff)continue;
    const r={...q,width:1,depth:1,free:true};
    const f=record(r,nextId++,Math.abs(dx)>Math.abs(dz)?'x':'z',null,0,'1');
    touched.add(f.id);
   }else{
    const X=Math.min(p.x,q.x),Z=Math.min(p.z,q.z),W=Math.max(p.x+p.width,q.x+1)-X,D=Math.max(p.z+p.depth,q.z+1)-Z;
    const cover=Array(W*D).fill('.');
    for(let j=0;j<p.cover.length;j++)if(p.cover[j]!=='.')cover[(p.z+Math.floor(j/p.width)-Z)*W+p.x+j%p.width-X]=p.cover[j];
    cover[(q.z-Z)*W+q.x-X]='1';
    replace(p,{x:X,z:Z,width:W,depth:D,cover:cover.join(''),area:p.area+1});
    cells[i]=p.id;touched.add(p.id);
   }
   created.push(q);changed++;
  }
  for(const i of samples.keys())if(cells[i])touched.add(cells[i]);
  // Existing fields retain their normal crop cycle, including old rectangles.
  for(const id of touched){
   let p=plots.get(id);if(!p)continue;
   // Work on the exact swept samples, including a wide blade's interior.
   for(const [i,q] of samples)if(cells[i]===id){
    const current=plots.get(id),j=(q.z-current.z)*current.width+q.x-current.x;
    if(current.cover[j]!==({plow:'0',seed:'1',harvest:'2'}[tool]))continue;
    const out=work(id,tool,q.x,q.z,dx,dz,{hand,single:true,offset:0});
    changed+=out.changed??0;if(!out.ok)reason=out.reason;
   }
  }
  return {ok:true,changed,created,reason};
 }
 return {check,at:(x,z)=>plots.get(cells[world.idx(x,z)])??null,contains:i=>!!cells[i],list:()=>[...plots.values()],
  get:id=>plots.get(id)??null,bagged:()=>bagged,baggedCrops:()=>bags,updateClock,stage:p=>wheatStage(p,now()),work,manualWork,
  coverage:p=>{let raw=0,tilled=0,seeded=0;for(const v of p.cover){if(v==='0')raw++;else if(v==='1')tilled++;else if(v==='2')seeded++;}return {raw,tilled,seeded};},
  secondsLeft:p=>p.plantedAt===null?0:Math.ceil(Math.max(0,p.plantedAt+cropTicks(p)-now())*2/5),
  add(r,axis='z'){
   if(r?.free)return no('Use ferramentas para criar um campo livre');
   const c=check(r);if(!c.ok)return c;
   if(!validAxis(axis)||nextId>=0xffffffff)return no('Dados de terreno inválidos');
   return {ok:true,plot:record(r,nextId++,axis)};
  },
  // A cut/fill physically destroys the crop at that cell. Storage and the
  // field's identity survive; a raw cell must be worked again before sowing.
  disturb(x,z){
   if(!freeform)return false;
   const p=plots.get(cells[world.idx(x,z)]);if(!p)return false;
   const j=(z-p.z)*p.width+x-p.x;
   if(p.cover[j]==='0'||p.cover[j]==='.')return false;
   const cover=p.cover.slice(0,j)+'0'+p.cover.slice(j+1);
   const plantedAt=cover.includes('2')?p.plantedAt:null;
   const treated=plantedAt===null?null:p.treated?p.treated.slice(0,j)+'0'+p.treated.slice(j+1):null;
   replace(p,{cover,plantedAt,treated,fertilized:treated?treated.replaceAll('0','').length:0});
   return true;
  },
  fertilize(points){
   const byPlot=new Map(),t=now();
   for(const {x,z} of points){
    const p=plots.get(cells[world.idx(x,z)]);
    if(!p||p.plantedAt===null||wheatStage(p,t)==='ripe')continue;
    const j=(z-p.z)*p.width+x-p.x;
    if(p.cover[j]!=='2'||p.treated?.[j]==='1')continue;
    if(!byPlot.has(p.id))byPlot.set(p.id,new Set());byPlot.get(p.id).add(j);
   }
   let changed=0;
   for(const [id,which] of byPlot){
    const p=plots.get(id),marks=(p.treated??'0'.repeat(p.cover.length)).split('');
    for(const j of which)marks[j]='1';
    replace(p,{treated:marks.join(''),fertilized:p.fertilized+which.size});changed+=which.size;
   }
   return changed;
  },
  setCrop(id,crop){
   const p=plots.get(id);
   if(!p||!Object.hasOwn(CROPS,crop))return false;
   if(p.crop===crop)return true;
   if(p.tank||p.plantedAt!==null||p.cover.includes('2'))return false;
   replace(p,{crop});return true;
  },
  unload(id){
   const p=plots.get(id);if(!p?.tank)return no('Tanque da colheitadeira vazio');
   const quantity=Math.min(p.tank,MAX_FIELD_STOCK-p.stock);
   if(!quantity)return no('Estoque cheio. Ensaque o trigo para liberar espaço.');
   return {ok:true,quantity,plot:replace(p,{tank:p.tank-quantity,stock:p.stock+quantity,stockCrops:addCount(p.stockCrops,p.crop,quantity)})};
  },
  withdrawWheatTank(id,capacity){
   const p=plots.get(id);
   if(p?.crop!=='wheat'||!p.tank||!Number.isSafeInteger(capacity)||capacity<=0)return 0;
   const n=Math.min(p.tank,capacity);
   replace(p,{tank:p.tank-n});return n;
  },
  receiveWheatAtMill(quantity){
   if(!Number.isSafeInteger(quantity)||quantity<=0||quantity>MAX_BAGGED-bagged)return false;
   bags=addCount(bags,'wheat',quantity);bagged+=quantity;return true;
  },
  returnBags(crop,quantity){
   if(!Object.hasOwn(CROPS,crop)||!Number.isSafeInteger(quantity)||quantity<=0||quantity>MAX_BAGGED-bagged)return false;
   bags=addCount(bags,crop,quantity);bagged+=quantity;return true;
  },
  takeBags(crop,quantity){
   if(!Object.hasOwn(CROPS,crop)||!Number.isSafeInteger(quantity)||quantity<=0||(bags[crop]??0)<quantity)return false;
   bags=addCount(bags,crop,-quantity);bagged-=quantity;return true;
  },
  collect(id){
   const p=plots.get(id);if(!p?.stock)return no('Estoque da borda vazio');
   if(p.stock>MAX_BAGGED-bagged)return no('Limite de trigo ensacado atingido');
   bagged+=p.stock;
   for(const [crop,n] of Object.entries(p.stockCrops))bags=addCount(bags,crop,n);
   return {ok:true,quantity:p.stock,plot:replace(p,{stock:0,stockCrops:Object.freeze({})})};
  },
  remove(id){const p=plots.get(id);if(!p||p.stock||p.tank)return null;plots.delete(id);growing.delete(id);fill(p,0);return p;},
  snapshot:()=>({version:freeform?6:5,nextId,bagged,baggedCrops:bags,plots:[...plots.values()]}),
  load(data){
   if(data===undefined)return;
   if(plots.size||!(freeform?[1,2,3,4,5,6]:[1,2,3,4,5]).includes(data?.version)||!Array.isArray(data.plots)||data.plots.length>cells.length||
    !Number.isSafeInteger(data.nextId)||data.nextId<1||data.nextId>0xffffffff||
    (data.version>=2&&(!Number.isSafeInteger(data.bagged)||data.bagged<0)))throw Error('Terrenos agrícolas inválidos');
   const legacy=data.version===1;
   if(data.version>=5&&!validCounts(data.baggedCrops,data.bagged))throw Error('Estoque ensacado inválido');
   try{
    for(const p of data.plots){
     if(!Number.isSafeInteger(p?.id)||p.id<1||p.id>=data.nextId||plots.has(p.id)||
      !validAxis(p.axis)||p.state!=='prepared'||
      (p.free?(!freeform||data.version!==6||typeof p.cover!=='string'||p.cover.length!==p.width*p.depth||p.area!==p.cover.replaceAll('.','').length||p.area<1):p.area!==p.width*p.depth)||!check(p,true).ok)throw Error('Terreno agrícola inválido ou sobreposto');
     const plantedAt=legacy?null:p.plantedAt,stock=legacy?0:p.stock;
     const tank=data.version<4?0:p.tank;
     const cover=data.version<3?(plantedAt===null?'1':'2').repeat(p.area):p.cover;
     if((plantedAt!==null&&(!Number.isSafeInteger(plantedAt)||plantedAt<0||plantedAt>now()))||
      !Number.isSafeInteger(stock)||stock<0||!Number.isSafeInteger(tank)||tank<0||tank>harvestTankCapacity(p)||typeof cover!=='string'||cover.length!==p.width*p.depth||
      (p.free?/[^012.]/:/[^012]/).test(cover)||(plantedAt!==null&&(!cover.includes('2')||cover.includes('1')))||
      (plantedAt===null&&cover.includes('2')&&cover.includes('0')))throw Error('Safra ou estoque inválido');
     const crop=data.version>=5?p.crop:'wheat',stockCrops=data.version>=5?p.stockCrops:stock?{wheat:stock}:{};
     if(!Object.hasOwn(CROPS,crop)||!validCounts(stockCrops,stock))throw Error('Cultura ou estoque inválido');
     const treated=data.version>=5?p.treated??null:null;
     if(treated!==null&&(plantedAt===null||typeof treated!=='string'||treated.length!==p.cover.length||/[^01]/.test(treated)))throw Error('Adubação inválida');
     const fertilized=treated===null?0:treated.replaceAll('0','').length;
     const rest=p.portionRemainder??0;
     if(yieldQuarter&&(!Number.isInteger(rest)||rest<0||rest>3))throw Error('Saldo da colheita inválido');
     record(p,p.id,p.axis,plantedAt,stock,cover,tank,crop,stockCrops,treated,fertilized,rest);
    }
    nextId=data.nextId;bagged=legacy?0:data.bagged;bags=Object.freeze(data.version>=5?{...data.baggedCrops}:bagged?{wheat:bagged}:{});
   }catch(e){plots.clear();growing.clear();nextUpdate=Infinity;cells.fill(0);throw e;}
  }
 };
}
