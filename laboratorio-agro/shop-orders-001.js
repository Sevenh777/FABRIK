// Pedidos recorrentes da Loja agrícola e do Mercado: um por vez, entregues de
// caminhão. A carga é paga pelo preço normal; o bônus vem ao completar no prazo.
export const ORDER_GOODS=Object.freeze(['flour','cornmeal','oil']);
export const TICK_SECONDS=.4;
// Tamanhos em caçambas cheias (32) e prazo em segundos de jogo.
export const ORDER_SIZES=Object.freeze([
 Object.freeze({quantity:32,seconds:900,rate:.3}),
 Object.freeze({quantity:64,seconds:1500,rate:.4}),
 Object.freeze({quantity:96,seconds:2100,rate:.5})
]);
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const mix=n=>{n=Math.imul(n^(n>>>15),0x2c1b3c6d);n=Math.imul(n^(n>>>12),0x297a2d39);return (n^(n>>>15))>>>0;};
// Uma oferta por produto. A mesma rodada traz sempre as mesmas ofertas, então
// fechar o painel ou recarregar não sorteia de novo.
export function ordersFor(round,price){
 const shift=mix(round+1)%ORDER_SIZES.length;
 return ORDER_GOODS.map((item,i)=>{
  const s=ORDER_SIZES[(i+shift)%ORDER_SIZES.length];
  return {item,quantity:s.quantity,ticks:Math.round(s.seconds/TICK_SECONDS),bonus:Math.max(10,Math.round(s.quantity*price(item)*s.rate/10)*10)};
 });
}
export function createShopOrders({clock,price},saved){
 let round=0,completed=0,active=null;
 if(saved?.version===1){
  if(natural(saved.round))round=saved.round;
  if(natural(saved.completed))completed=saved.completed;
  const a=saved.active;
  if(a&&ORDER_GOODS.includes(a.item)&&ORDER_SIZES.some(s=>s.quantity===a.quantity)&&natural(a.delivered)&&a.delivered<a.quantity&&natural(a.bonus)&&natural(a.due)){
   // Prazo e bônus nunca passam do que a própria oferta daria.
   const offer=ordersFor(round,price).find(o=>o.item===a.item&&o.quantity===a.quantity);
   if(offer)active={item:a.item,quantity:a.quantity,delivered:a.delivered,bonus:Math.min(a.bonus,offer.bonus),due:Math.min(a.due,clock()+offer.ticks)};
  }
 }
 const left=()=>active?Math.max(0,active.due-clock()):0;
 return {
  offers:()=>ordersFor(round,price),
  accept(item){
   const o=!active&&ordersFor(round,price).find(o=>o.item===item);if(!o)return false;
   active={item:o.item,quantity:o.quantity,bonus:o.bonus,delivered:0,due:clock()+o.ticks};return true;
  },
  // Desistir não custa nada e mantém as mesmas ofertas.
  cancel(){if(!active)return false;active=null;return true;},
  // Devolve o pedido vencido, uma única vez.
  tick(){
   if(!active||left()>0)return null;
   const late=active;active=null;round++;return late;
  },
  // Chamado depois de cada venda: devolve o andamento e o bônus a pagar.
  record(item,quantity){
   if(!active||active.item!==item||!natural(quantity)||!quantity||left()<=0)return null;
   active.delivered=Math.min(active.quantity,active.delivered+quantity);
   const out={...active,done:active.delivered===active.quantity};
   if(out.done){active=null;round++;completed++;}
   return out;
  },
  snapshot:()=>({version:1,round,completed,active:active?{...active}:null}),
  get active(){return active?{...active}:null;},get completed(){return completed;},
  get secondsLeft(){return Math.ceil(left()*TICK_SECONDS);}
 };
}
