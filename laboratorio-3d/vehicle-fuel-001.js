// One inventory unit is a sealed litre. Gasoline is sold by the existing
// market until a petrol stream is added to the refinery.
export function fillTank(v,spec,inv,sandbox){
 const {item,capacity}=spec.fuel;
 if(Math.abs(v.speed)>.01)return {ok:false,reason:'Pare para abastecer.'};
 if(capacity-v.fuel<.999999)return {ok:false,reason:'Não cabe mais 1 L no tanque.'};
 if(!sandbox&&!inv[item])return {ok:false,reason:'Compre gasolina em Loja › Automotivo.'};
 if(!sandbox)inv[item]--;
 v.fuel=Math.min(capacity,v.fuel+1);
 return {ok:true};
}
export function travel(v,spec,step){
 const distance=Math.abs(step);
 v.distance+=distance;
 v.fuel=Math.max(0,v.fuel-distance/spec.fuel.range);
 if(v.fuel<1e-9){v.speed=0;v.fuel=0;}
}
