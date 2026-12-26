import {SET7_NAMES} from './set7-identity-001.js?v=001';
// The campaign owns its ledger, not a copy of the open lab's inventory or fleet.
export const FIRST_TRACTOR_PRICE=320, FIRST_COMBINE_PRICE=540, FLOUR_UNIT_PRICE=8, MILL_BATCH=6;
export const FIRST_ORDER_FLOUR=12, FIRST_ORDER_BONUS=48;
export const CAMP_FLEET=Object.freeze({
 utv:{name:SET7_NAMES.utv,price:2400,help:'Quatro lugares · suspensão independente de longo curso e tração integral.'},
 bike:{name:SET7_NAMES.bike,price:420,help:'Leve e ágil para andar pela fazenda e trilhas.'},
 medium:{name:SET7_NAMES.medium,price:620,help:'Arado e semeadeira de 3 fileiras.',width:1.15,power:3.8,scale:1.03,paint:0xb56534},
 truck:{name:SET7_NAMES.truck,price:780,help:'Leva até 32 unidades de farinha, fubá ou óleo da moenda ou do depósito ao mercado.'},
 tractor:{name:SET7_NAMES.tractor,price:900,help:'Usa os implementos do pátio e a pá de terraplanagem.'},
 tracked:{name:SET7_NAMES.tracked,price:1250,help:'Esteiras de alta tração, arado e semeadeira de até 5 fileiras.',width:1.92,power:4.2,scale:1.24,paint:0xefb631},
 plane:{name:SET7_NAMES.plane,price:1500,help:'Decola da pista da fazenda e aplica adubo.'},
 raptor:{name:SET7_NAMES.raptor,price:4800,help:'Picape premium com tração 4×4, suspensão e faróis.'},
});
export const CAMP_CHAINS=Object.freeze({
 wheat:{crop:'Trigo',item:'flour',name:'Farinha de trigo',price:FLOUR_UNIT_PRICE,seconds:1.05},
 corn:{crop:'Milho',item:'cornmeal',name:'Fubá',price:13,seconds:1.25},
 canola:{crop:'Canola',item:'oil',name:'Óleo de canola',price:11,seconds:1.55},
});
export const RAW_PRICES=Object.freeze({wheat:4,corn:6,canola:5});
export const CAREER_ORDERS=Object.freeze([
 {id:'flour2',item:'flour',name:'Farinha para a vila',quantity:24,bonus:96},
 {id:'corn1',item:'cornmeal',name:'Fubá para o mercado',quantity:24,bonus:120},
 {id:'oil1',item:'oil',name:'Óleo para a cooperativa',quantity:24,bonus:110}
]);
export const campProcessable=(bags,state)=>Object.keys(CAMP_CHAINS).some(k=>(k==='wheat'||state.tractor)&&(bags[k]??0)>0);
export const campGoods=state=>state.flour+(state.goods?.cornmeal??0)+(state.goods?.oil??0);
const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
export function createCampaign(old){
 let cash=count(old?.cash,1e12),flour=count(old?.flour,1e9),sold=count(old?.sold,1e9),owned=old?.tractor===true;
 let cornmeal=count(old?.goods?.cornmeal,1e9),oil=count(old?.goods?.oil,1e9);
 const fleet=Object.fromEntries(Object.keys(CAMP_FLEET).filter(id=>owned&&old?.fleet?.[id]===true).map(id=>[id,true]));
 let combine=owned&&old?.combine===true;
 const contracts=Object.fromEntries(CAREER_ORDERS.filter(o=>['active','complete'].includes(old?.contracts?.[o.id])).map(o=>[o.id,old.contracts[o.id]]));
 let order=sold>0&&old?.order==='complete'?'complete':sold>0&&old?.order==='active'?'active':'available';
 return {
  state:()=>({cash,flour,sold,tractor:owned,order,combine,goods:{cornmeal,oil},fleet:{...fleet},...Object.keys(contracts).length?{contracts:{...contracts}}:{}}),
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
  process(farm,crop){
   if(!Object.hasOwn(CAMP_CHAINS,crop)||(crop!=='wheat'&&!owned))return 0;
   const n=Math.min(MILL_BATCH,farm.baggedCrops()[crop]??0),stock={wheat:flour,corn:cornmeal,canola:oil}[crop];
   if(!n||stock+n>1e9||!farm.takeBags(crop,n))return 0;
   if(crop==='wheat')flour+=n;else if(crop==='corn')cornmeal+=n;else oil+=n;
   return n;
  },
  grind(farm){return this.process(farm,'wheat');},
  sellProduct(item){
   const recipe=Object.values(CAMP_CHAINS).find(r=>r.item===item);
   if(!recipe)return 0;
   const n={flour,cornmeal,oil}[item],proceeds=n*recipe.price;
   if(!n||cash+proceeds>1e12||item==='flour'&&sold+n>1e9)return 0;
   if(item==='flour'){sold+=n;flour=0;}else if(item==='cornmeal')cornmeal=0;else oil=0;
   cash+=proceeds;
   return proceeds;
  },
  sell(){return this.sellProduct('flour');},
  sellRaw(farm,crop){
   if(!owned||!Object.hasOwn(RAW_PRICES,crop))return 0;
   const n=farm.baggedCrops()[crop]??0,paid=n*RAW_PRICES[crop];
   if(!Number.isSafeInteger(n)||n<=0||cash+paid>1e12||!farm.takeBags(crop,n))return 0;
   cash+=paid;return paid;
  },
  acceptContract(id){
   if(!owned||contracts[id]||!CAREER_ORDERS.some(o=>o.id===id))return false;
   contracts[id]='active';return true;
  },
  deliverContract(id){
   const o=CAREER_ORDERS.find(o=>o.id===id);
   if(!o||contracts[id]!=='active')return 0;
   const n={flour,cornmeal,oil}[o.item],paid=o.quantity*Object.values(CAMP_CHAINS).find(r=>r.item===o.item).price+o.bonus;
   if(n<o.quantity||cash+paid>1e12||o.item==='flour'&&sold+o.quantity>1e9)return 0;
   if(o.item==='flour'){flour-=o.quantity;sold+=o.quantity;}
   else if(o.item==='cornmeal')cornmeal-=o.quantity;else oil-=o.quantity;
   contracts[id]='complete';cash+=paid;return paid;
  },
  owns:id=>fleet[id]===true,
  buyVehicle(id,park){
   if(!Object.hasOwn(CAMP_FLEET,id)||!owned||fleet[id]||cash<CAMP_FLEET[id].price||!park())return false;
   cash-=CAMP_FLEET[id].price;fleet[id]=true;return true;
  },
  productStock:k=>({flour,cornmeal,oil})[k]??0,
  takeProduct(k,n){
   if(!Number.isSafeInteger(n)||n<=0||n>({flour,cornmeal,oil})[k]||!['flour','cornmeal','oil'].includes(k))return false;
   if(k==='flour')flour-=n;else if(k==='cornmeal')cornmeal-=n;else oil-=n;return true;
  },
  receiveProduct(k,n){
   if(!Number.isSafeInteger(n)||n<=0||!['flour','cornmeal','oil'].includes(k)||({flour,cornmeal,oil})[k]+n>1e9)return false;
   if(k==='flour')flour+=n;else if(k==='cornmeal')cornmeal+=n;else oil+=n;return true;
  },
  flourStock:()=>flour,
  loadFlour(n){
   if(!Number.isSafeInteger(n)||n<=0||n>flour)return false;
   flour-=n;return true;
  },
  receiveTruckFlour(n){
   if(!Number.isSafeInteger(n)||n<=0||cash+n*FLOUR_UNIT_PRICE>1e12||sold+n>1e9)return 0;
   sold+=n;cash+=n*FLOUR_UNIT_PRICE;return n*FLOUR_UNIT_PRICE;
  },
  spendCash(n){
   if(!Number.isSafeInteger(n)||n<=0||cash<n)return false;
   cash-=n;return true;
  },
  receiveBonus(n){
   if(!Number.isSafeInteger(n)||n<=0||cash+n>1e12)return 0;
   cash+=n;return n;
  },
  receiveTruckGoods(k,n){
   if(k==='flour')return this.receiveTruckFlour(n);
   const price=Object.values(CAMP_CHAINS).find(r=>r.item===k)?.price;
   if(!price||!Number.isSafeInteger(n)||n<=0||cash+n*price>1e12)return 0;
   cash+=n*price;return n*price;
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
// byHand: a ferramenta manual está em uso; a colheita começada vai até o fim.
export function campaignLesson(farm,p,state,{byHand=false}={}){
 const bags=farm.baggedCrops(),wheat=bags.wheat??0,work=handJob(farm,p);
 if(state.order==='active'&&state.flour>=FIRST_ORDER_FLOUR)return 'deliver';
 if(!state.tractor&&state.cash>=FIRST_TRACTOR_PRICE)return 'buy';
 if(!state.tractor&&state.sold&&state.order==='available')return 'offer';
 if(p&&state.tractor&&!state.combine&&state.cash>=FIRST_COMBINE_PRICE)return 'buyCombine';
 if(state.combine&&p?.stock)return 'collect';
 if(state.combine&&p?.tank)return 'driveCombine';
 if(work==='harvest'&&(byHand||!state.combine||!state.sold||state.order==='active'&&state.flour+wheat<FIRST_ORDER_FLOUR))return 'harvest';
 if(campProcessable(bags,state))return 'mill';
 if(campGoods(state)-(state.order==='active'?state.flour:0))return 'sell';
 if(work)return work==='harvest'&&state.combine?'driveCombine':work;
 return p?'grow':'createField';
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
 const market=shop&&points.filter(p=>distance(p,spawn)>4&&distance(p,mill)>4.5&&distance(p,shop)>5)
  .sort((a,b)=>Math.abs(distance(a,spawn)-7)-Math.abs(distance(b,spawn)-7))[0];
 return mill&&shop&&market?{mill,shop,market}:null;
}
