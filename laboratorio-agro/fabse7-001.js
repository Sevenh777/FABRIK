// O GLB usa +X como frente, +Y para cima e -Z como eixo das rodas.
// 1 mm do CAD ocupa 0,014 unidade local no Agro.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const STEER_LIMIT=25*Math.PI/180;
export const WHEELBASE=86*.014;

export async function loadFabse7(){
 const {scene}=await new GLTFLoader().loadAsync(new URL('./fabse7.glb?v=001',import.meta.url).href);
 return fabse7Rig(scene);
}

export function fabse7Rig(body){
 body.name='FABSE7';
 body.rotation.y=-Math.PI/2;
 body.scale.setScalar(.4);
 const glass=body.getObjectByName('Vidros');
 glass.material.transparent=true;
 glass.material.opacity=.32;
 glass.material.depthWrite=false;
 const wheels=['FE','FD','TE','TD'].map(tag=>{
  const front=tag[0]==='F',wheel=body.getObjectByName('Roda_'+tag);
  // A miniatura tem uma base plana. Compensar o corte para os pneus inteiros.
  wheel.parent.position.y+=(front?1.45:1.35)*.035;
  return {wheel,pivot:wheel.parent,front,radius:(front?24.4:31.3)*.014};
 });
 return {
  body,
  eye:new T.Vector3(0,82*.014,-32*.014),
  interior(value){glass.visible=!value;},
  update(steer,distance){
   const angle=T.MathUtils.clamp(steer,-STEER_LIMIT,STEER_LIMIT);
   for(const w of wheels){
    if(w.front)w.pivot.rotation.y=angle;
    w.wheel.rotation.z-=distance/w.radius;
   }
  },
  dispose(){
   body.removeFromParent();
   body.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  }
 };
}
