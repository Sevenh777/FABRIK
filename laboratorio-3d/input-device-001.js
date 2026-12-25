// Dispositivo em uso: 'touch', 'mouse' (com teclado) ou 'pad'. Vale sempre o último usado.
export function createInputDevice({target,coarse=false,onChange=()=>{}}){
 let kind=coarse?'touch':'mouse';
 function use(next){if(next===kind)return;kind=next;onChange(kind);}
 const pointer=e=>{if(e.isTrusted!==false)use(e.pointerType==='touch'||e.pointerType==='pen'?'touch':'mouse');};
 target.addEventListener('pointerdown',pointer,true);
 target.addEventListener('wheel',e=>{if(e.isTrusted!==false)use('mouse');},{capture:true,passive:true});
 // Digitar num campo pode ser o teclado virtual do celular.
 target.addEventListener('keydown',e=>{if(e.isTrusted!==false&&!e.target?.closest?.('input,textarea,select'))use('mouse');},true);
 return {get kind(){return kind;},use};
}
