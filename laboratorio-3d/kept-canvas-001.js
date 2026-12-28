// Placas e letreiros pintados em canvas. Quando o aparelho reinicia a parte gráfica, a pintura do
// canvas se apaga e a textura volta vazia. Aqui cada pintura é copiada ao ser enviada para a tela
// e devolvida ao canvas depois da perda. Importar antes de qualquer módulo que crie texturas.
import {CanvasTexture} from 'three';

const kept=new WeakMap();
export function keepPaint(texture){
 const canvas=texture.image,ctx=canvas?.getContext?.('2d');
 if(!ctx||ctx.isContextLost?.())return;
 const old=kept.get(texture);
 // Reenvio da mesma pintura: depois de uma perda o canvas pode estar vazio.
 if(old?.version===texture.version)return;
 const paint={version:texture.version,data:ctx.getImageData(0,0,canvas.width,canvas.height)};
 kept.set(texture,paint);
 if(!old)canvas.addEventListener('contextrestored',()=>{
  ctx.putImageData(kept.get(texture).data,0,0);texture.needsUpdate=true;
 });
}
// O Three.js chama onUpdate logo depois de cada envio.
Object.defineProperty(CanvasTexture.prototype,'onUpdate',{configurable:true,get:()=>keepPaint,set(){}});
