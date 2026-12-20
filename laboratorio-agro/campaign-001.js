// The campaign owns its ledger, not a copy of the open lab's inventory or fleet.
export const FIRST_TRACTOR_PRICE=320, FIRST_COMBINE_PRICE=560, FLOUR_UNIT_PRICE=8, MILL_BATCH=6;
export const FIRST_ORDER_FLOUR=12, FIRST_ORDER_BONUS=48;
const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
export function createCampaign(old){
 let cash=count(old?.cash,1e12),flour=count(old?.flour,1e9),sold=count(old?.sold,1e9),owned=old?.tractor===true;
 let combine=owned&&old?.combine===true;
 let order=sold>0&&old?.order==='complete'?'complete':sold>0&&old?.order==='active'?'active':'available';
 return {
  state:()=>({cash,flour,sold,tractor:owned,order,combine}),
  acceptOrder(){
   if(!sold||owned||order!=='available')return false;
   order='active';return true;
  },
  deliverOrder(){
   const proceeds=FIRST_ORDER_FLOUR*FLOUR_UNIT_PRICE+FIRST_ORDER_BONUS;
   if(order!=='active'||flour<FIRST_ORDER_FLOUR||cash+proceeds>1e12||sold+FIRST_ORDER_FLOUR>1e9)return 0;
   flour-=FIRST_ORDER_FLOUR;sold+=FIRST_ORDER_FLOUR;cash+=proceeds;order='complete';
   return proceeds;
  },
  grind(farm){
   const n=Math.min(MILL_BATCH,farm.baggedCrops().wheat??0);
   if(!n||flour+n>1e9||!farm.takeBags('wheat',n))return 0;
   flour+=n;return n;
  },
  sell(){
   if(!flour||cash+FLOUR_UNIT_PRICE*flour>1e12||sold+flour>1e9)return 0;
   const proceeds=flour*FLOUR_UNIT_PRICE;
   sold+=flour;flour=0;cash+=proceeds;return proceeds;
  },
  buyCombine(park){
   if(!owned||combine||cash<FIRST_COMBINE_PRICE||!park())return false;
   cash-=FIRST_COMBINE_PRICE;combine=true;return true;
  },
  buy(park){
   if(owned||cash<FIRST_TRACTOR_PRICE||!park())return false;
   cash-=FIRST_TRACTOR_PRICE;owned=true;return true;
  }
 };
}
export function handJob(farm,p){
 if(!p)return null;
 if(p.plantedAt!==null)return farm.stage(p)==='ripe'?'harvest':null;
 return p.cover.includes('0')?'plow':'seed';
}
// Read the next real action from the save, not from a counter the player can skip.
export function campaignLesson(farm,p,state){
 const wheat=farm.baggedCrops().wheat??0,work=handJob(farm,p);
 if(state.order==='active'&&state.flour>=FIRST_ORDER_FLOUR)return 'deliver';
 if(!state.tractor&&state.cash>=FIRST_TRACTOR_PRICE)return 'buy';
 if(!state.tractor&&state.sold&&state.order==='available')return 'offer';
 if(state.tractor&&!state.combine&&state.cash>=FIRST_COMBINE_PRICE)return 'buyCombine';
 if(state.combine&&p.stock)return 'collect';
 if(state.combine&&p.tank)return 'driveCombine';
 if(work==='harvest'&&(!state.sold||state.order==='active'&&state.flour+wheat<FIRST_ORDER_FLOUR))return 'harvest';
 if(wheat)return 'mill';
 if(state.flour&&state.order!=='active')return 'sell';
 if(work)return work==='harvest'&&state.combine?'driveCombine':work;
 return 'grow';
}
// Locate a mill and cooperative desk off the field, on the same walkable patch.
export function campaignSites(spawn,field,walkable,clear){
 const key=(x,z)=>x+','+z,visit=new Set([key(spawn.x,spawn.z)]),queue=[spawn];
 for(let i=0;i<queue.length;i++){
  const q=queue[i];
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=q.x+dx,z=q.z+dz,k=key(x,z);
   if(Math.hypot(x-spawn.x,z-spawn.z)>24||visit.has(k)||!walkable(x,z))continue;
   visit.add(k);queue.push({x,z});
  }
 }
 const points=queue.filter(({x,z})=>clear(x,z)&&[
  [x-1,z],[x+1,z],[x,z-1],[x,z+1]
 ].every(([a,b])=>visit.has(key(a,b))));
 const south={x:field.x+(field.width-1)*.5,z:field.z+field.depth+1};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const mill=points.filter(p=>distance(p,south)>1.6).sort((a,b)=>distance(a,south)-distance(b,south))[0];
 const shop=mill&&points.filter(p=>distance(p,spawn)>7&&distance(p,mill)>7)
  .sort((a,b)=>Math.abs(distance(a,spawn)-10)-Math.abs(distance(b,spawn)-10))[0];
 return mill&&shop?{mill,shop}:null;
}
