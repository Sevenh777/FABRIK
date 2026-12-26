// The starter order tracks physical manual deliveries, not stock or cash.
export const FLOUR_GOAL=8;
export function createFlourContract(saved){
 let accepted=saved?.version===1&&saved.accepted===true;
 let delivered=accepted&&Number.isInteger(saved.delivered)&&saved.delivered>=0?Math.min(FLOUR_GOAL,saved.delivered):0;
 const active=()=>accepted&&delivered<FLOUR_GOAL;
 return {
  accept(){if(accepted)return false;accepted=true;return true;},
  record(quantity,manual){
   if(!active()||manual!==true||!Number.isSafeInteger(quantity)||quantity<=0)return false;
   delivered+=Math.min(quantity,FLOUR_GOAL-delivered);return true;
  },
  snapshot:()=>({version:1,accepted,delivered}),
  get active(){return active();},get accepted(){return accepted;},get delivered(){return delivered;}
 };
}
export function flourNextStep(remaining,{mill,kit,orderAt,clock,grindAt,flour,cargo,wheat,cart}){
 if(cargo>=remaining)return 'deliver';
 if(flour+cargo>=remaining)return 'load';
 if(grindAt!==null)return 'grinding';
 if(!mill)return kit?'install':orderAt===null?'buy':orderAt<=clock?'pickup':'order';
 if(wheat>=FLOUR_GOAL)return 'grind';
 if(wheat+cart>=FLOUR_GOAL)return 'cart';
 return 'field';
}
