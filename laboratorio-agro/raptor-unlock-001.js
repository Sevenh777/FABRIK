export const RAPTOR_DEAL=Object.freeze({price:3000,flour:192,manualTrips:3,tripMinimum:24});
const natural=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function createRaptorDeal(saved){
 let flour=saved?.version===1?natural(saved.flour):0,manualTrips=saved?.version===1?natural(saved.manualTrips):0;
 let owned=saved?.version===1&&saved.owned===true;
 const snapshot=()=>({version:1,flour,manualTrips,owned});
 const eligible=(firstOrder,cash)=>firstOrder===true&&flour>=RAPTOR_DEAL.flour&&manualTrips>=RAPTOR_DEAL.manualTrips&&cash>=RAPTOR_DEAL.price;
 return {snapshot,eligible,get owned(){return owned;},
  record(quantity,manual){
   if(owned||!natural(quantity))return;
   flour=Math.min(RAPTOR_DEAL.flour,flour+quantity);
   if(manual===true&&quantity>=RAPTOR_DEAL.tripMinimum)manualTrips=Math.min(RAPTOR_DEAL.manualTrips,manualTrips+1);
  },
  purchase(firstOrder,cash,withdraw){
   if(owned||!eligible(firstOrder,cash)||!withdraw(RAPTOR_DEAL.price))return false;
   owned=true;return true;
  }
 };
}
export function raptorDisplaySpot(w,shop,available){
 if(!shop)return null;
 const choices=[];
 for(let z=-9;z<=9;z++)for(let x=-9;x<=9;x++){
  const d=Math.hypot(x,z);if(d<4||d>9)continue;
  const p={x:shop.x+x,z:shop.z+z,yaw:Math.atan2(-x,-z)}, ix=Math.round(p.x),iz=Math.round(p.z);
  let clean=true;
  for(let i=-2;i<=2&&clean;i++)for(let j=-2;j<=2;j++){
   const k=w.idx(ix+i,iz+j);
   if(k<0||w.waterAt(k)||w.land[k]!=null||w.grid[k]||w.protectedCells.has(k)||w.publicRoads.buildings[k]||w.publicRoads.mask[k]||!available(k,ix+i,iz+j)){clean=false;break;}
  }
  if(clean)choices.push({p,d});
 }
 choices.sort((a,b)=>a.d-b.d||a.p.z-b.p.z||a.p.x-b.p.x);
 return choices[0]?.p??null;
}
