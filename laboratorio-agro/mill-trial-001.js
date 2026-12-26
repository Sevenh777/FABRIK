// Small, isolated Agro playtest. These values are not the industrial economy.
export const MILL_TRIAL=Object.freeze({
 startCash:700,startOre:6,orePerOrder:6,platesPerOrder:3,retail:600,commission:240,
 makeTicks:25,wheatPerBatch:8,flourPerBatch:8,grindTicks:15,wheatPrice:6,flourPrice:10,cornmealPrice:13,oilPrice:11
});
const n=x=>Number.isSafeInteger(x)&&x>=0;
const result=(ok,reason)=>({ok,reason});
const initial=()=>({version:1,cash:MILL_TRIAL.startCash,ore:MILL_TRIAL.startOre,plates:0,kit:false,orderAt:null,source:null,
 mill:null,grindAt:null,flour:0});
export function createMillTrial({clock,wheat,takeWheat},saved){
 const C=MILL_TRIAL;
 let s=initial(),goods={cornmeal:n(saved?.goods?.cornmeal)?saved.goods.cornmeal:0,oil:n(saved?.goods?.oil)?saved.goods.oil:0};
 if(saved?.version===1&&[saved.cash,saved.ore,saved.plates,saved.flour].every(n)&&typeof saved.kit==='boolean'&&
  (saved.orderAt===null||n(saved.orderAt))&&(saved.grindAt===null||n(saved.grindAt))&&
  (saved.source===null||['retail','commission'].includes(saved.source))&&
  (saved.mill===null||[saved.mill?.id,saved.mill?.x,saved.mill?.z].every(n))&&
  Number(saved.kit)+Number(!!saved.mill)+Number(saved.orderAt!==null)<=1&&
  !!saved.source===(saved.kit||!!saved.mill||saved.orderAt!==null)){
  s={version:1,cash:saved.cash,ore:saved.ore,plates:saved.plates,kit:saved.kit,orderAt:saved.orderAt,source:saved.source,
   mill:saved.mill?{id:saved.mill.id,x:saved.mill.x,z:saved.mill.z}:null,grindAt:saved.grindAt,flour:saved.flour};
 }
 const purchaseReady=()=>!s.kit&&!s.mill&&s.orderAt===null;
 function order(mode){
  if(!purchaseReady())return result(false,'Você já tem uma moenda ou um pedido em andamento.');
  if(mode!=='retail'&&mode!=='commission')return result(false,'Escolha uma forma de compra.');
  const custom=mode==='commission',price=custom?C.commission:C.retail;
  if(s.cash<price)return result(false,'Falta dinheiro.');
  if(custom&&s.plates<C.platesPerOrder)return result(false,'Faltam chapas de aço. Passe no Posto de materiais primeiro.');
  s.cash-=price;s.source=mode;
  if(custom){s.plates-=C.platesPerOrder;s.orderAt=clock()+C.makeTicks;}
  else s.kit=true;
  return result(true,custom?'Pedido feito. Volte para retirar a moenda quando estiver pronta.':'Moenda comprada. Leve para um campo.');
 }
 return {
  state:()=>({...s,goods:{...goods},mill:s.mill?{...s.mill}:null}),purchaseReady,
  spendCash(amount){
   if(!n(amount)||!amount||s.cash<amount)return false;
   s.cash-=amount;return true;
  },
  deliver(){
   if(s.ore<C.orePerOrder)return result(false,'Você precisa de 6 minérios de ferro.');
   s.ore-=C.orePerOrder;s.plates+=C.platesPerOrder;return result(true,'O Posto de materiais entregou 3 chapas de aço.');
  },
  order,
  pickup(){
   if(s.orderAt===null||s.orderAt>clock())return result(false,'A moenda ainda está em fabricação.');
   s.orderAt=null;s.kit=true;return result(true,'Moenda retirada. Leve para um campo.');
  },
  install(point,allowed){
   if(!s.kit||s.mill)return result(false,'Você precisa retirar a moenda na loja.');
   if(!point||![point.id,point.x,point.z].every(n)||!allowed(point))return result(false,'A moenda precisa de uma célula livre ao lado de um campo.');
   s.kit=false;s.mill={id:point.id,x:point.x,z:point.z};return result(true,'Moenda instalada.');
  },
  returnKit(){if(!s.mill)return false;s.mill=null;s.kit=true;return true;},
  startGrind(){
   if(!s.mill)return result(false,'Instale a moenda ao lado de um campo.');
   if(s.grindAt!==null)return result(false,'A moenda já está trabalhando.');
   if(s.flour>Number.MAX_SAFE_INTEGER-C.flourPerBatch)return result(false,'Estoque de farinha cheio.');
   if(wheat()<C.wheatPerBatch||!takeWheat(C.wheatPerBatch))return result(false,'Ensaque 8 trigos na doca do campo.');
   s.grindAt=clock()+C.grindTicks;return result(true,'Moendo o trigo…');
  },
  update(){
   if(s.grindAt===null||s.grindAt>clock())return false;
   if(s.flour<=Number.MAX_SAFE_INTEGER-C.flourPerBatch)s.flour+=C.flourPerBatch;
   s.grindAt=null;return true;
  },
  productStock:k=>k==='flour'?s.flour:goods[k]??0,
  takeProduct(k,quantity){
   if(!['flour','cornmeal','oil'].includes(k)||!n(quantity)||!quantity||quantity>(k==='flour'?s.flour:goods[k]))return false;
   if(k==='flour')s.flour-=quantity;else goods[k]-=quantity;return true;
  },
  receiveProduct(k,quantity){
   if(!['flour','cornmeal','oil'].includes(k)||!n(quantity)||!quantity||quantity>Number.MAX_SAFE_INTEGER-(k==='flour'?s.flour:goods[k]))return false;
   if(k==='flour'){// Reserve the capacity of any old manual grinding batch.
    if(s.grindAt!==null&&quantity>Number.MAX_SAFE_INTEGER-s.flour-C.flourPerBatch)return false;
    s.flour+=quantity;
   }else goods[k]+=quantity;
   return true;
  },
  flourStock:()=>s.flour,
  loadFlour(quantity){
   if(!n(quantity)||quantity<=0||quantity>s.flour)return false;
   s.flour-=quantity;return true;
  },
  receiveTruckFlour(quantity){
   if(!n(quantity)||quantity<=0)return 0;
   const value=quantity*C.flourPrice;
   if(!n(value)||s.cash>Number.MAX_SAFE_INTEGER-value)return 0;
   s.cash+=value;return value;
  },
  receiveBonus(value){
   if(!n(value)||!value||s.cash>Number.MAX_SAFE_INTEGER-value)return 0;
   s.cash+=value;return value;
  },
  receiveTruckGoods(k,quantity){
   if(k==='flour')return this.receiveTruckFlour(quantity);
   const price={cornmeal:C.cornmealPrice,oil:C.oilPrice}[k];
   if(!price||!n(quantity)||!quantity)return 0;
   const value=quantity*price;
   if(!n(value)||s.cash>Number.MAX_SAFE_INTEGER-value)return 0;
   s.cash+=value;return value;
  },
  sell(kind){
   if(kind!=='wheat')return result(false,'A farinha deve chegar no caminhão.');
   const quantity=C.wheatPerBatch,price=quantity*C.wheatPrice;
   if(s.cash>Number.MAX_SAFE_INTEGER-price)return result(false,'Saldo no limite.');
   if(wheat()<quantity||!takeWheat(quantity))return result(false,'Ensaque trigo antes de vender.');
   s.cash+=price;return result(true,'Venda concluída: +R$ '+price+'.');
  }
 };
}
export function chooseTrialStops(world,sites){
 const points=[];
 for(const [id,kind,title] of [[2,'ferrum','Posto de materiais'],[3,'shop','Loja agrícola']]){
  const site=sites.find(s=>s.id===id);if(!site)continue;
  const {x,z}=site,candidates=[];
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
   const px=x+dx,pz=z+dz,i=world.idx(px,pz);
   if(i<0||world.waterAt(i)||world.grid[i]||world.land[i]!=null||world.publicRoads.buildings[i]||world.protectedCells.has(i))continue;
   const adjacent=[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>world.publicRoads.mask[world.idx(px+a,pz+b)]);
   const road=world.publicRoads.mask[i];
   if(road||adjacent)candidates.push({id,kind,title,x:px,z:pz,score:Math.hypot(dx,dz)+(road?2.2:0)});
  }
  candidates.sort((a,b)=>a.score-b.score);if(candidates.length){const {score,...p}=candidates[0];points.push(p);}
 }
 return points;
}
export function findMillSpot(p,free){
 for(let r=1;r<=3;r++){
  const spots=[];
  for(let z=p.z-r;z<p.z+p.depth+r;z++)for(let x=p.x-r;x<p.x+p.width+r;x++){
   const d=Math.max(p.x-x,x-p.x-p.width+1,p.z-z,z-p.z-p.depth+1);
   if(d===r)spots.push({id:p.id,x,z});
  }
  spots.sort((a,b)=>Math.hypot(a.x-p.x-p.width,a.z-p.z-p.depth)-Math.hypot(b.x-p.x-p.width,b.z-p.z-p.depth));
  for(const q of spots)if(free(q))return q;
 }
 return null;
}
