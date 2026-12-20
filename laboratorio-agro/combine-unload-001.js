// The chute can reach the grate from its shoulder. The vehicle center need
// not fit directly over it, which is often impossible next to scenery.
import {MAX_FIELD_STOCK} from './agriculture-001.js?v=011';

const MAX_APRON_GAP=1.35;
export const UNLOAD_SPEED=.12;

export function distanceFromGrate(d,x,z){
 if(!d||!Number.isFinite(x)||!Number.isFinite(z))return Infinity;
 const dx=Math.max(0,Math.abs(x-d.centerX)-(d.width*.5-.055));
 const dz=Math.max(0,Math.abs(z-d.centerZ)-(d.depth*.5-.055));
 return Math.hypot(dx,dz);
}
export const withinUnloadReach=(d,x,z)=>distanceFromGrate(d,x,z)<=MAX_APRON_GAP;

export function unloadAvailability(plot,driver,dock,unloading=0){
 if(unloading>0)return {ok:false,reason:'busy',label:'Descarregando…'};
 if(!plot?.tank)return {ok:false,reason:'empty',label:'Tanque vazio'};
 if(plot.stock>=MAX_FIELD_STOCK)return {ok:false,reason:'full',label:'Estoque cheio. Ensaque o trigo para liberar espaço.'};
 const gap=distanceFromGrate(dock,driver.x,driver.z);
 if(gap>MAX_APRON_GAP)return {ok:false,reason:'far',label:'Aproxime-se da grade amarela',gap};
 if(Math.abs(driver.speed??0)>UNLOAD_SPEED)return {ok:false,reason:'moving',label:'Grade ao alcance. Solte o acelerador para parar.'};
 return {ok:true,reason:'ready',label:'Grade ao alcance. Pronto para descarregar.'};
}
