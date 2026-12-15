import * as T from 'three';
// Flat one-segment chamfer, cached by dimensions. No per-frame geometry work.
const cache=new Map();
export function industrialBox(w,h,d){
 const bevel=Math.min(.018,w*.075,h*.075,d*.075);
 if(Math.min(w,h,d)<.075||bevel<.006)return null;
 const key=[w,h,d].map(v=>v.toPrecision(7)).join(':');
 if(cache.has(key))return cache.get(key);
 const x=w/2-bevel,z=d/2-bevel;
 const shape=new T.Shape();shape.moveTo(-x,-z);shape.lineTo(x,-z);shape.lineTo(x,z);shape.lineTo(-x,z);shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth:h-2*bevel,steps:1,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:1});
 g.translate(0,0,-(h-2*bevel)/2);g.rotateX(-Math.PI/2);
 // Retain normalized coordinates so existing mesh scale/animation contracts stay intact.
 g.scale(1/w,1/h,1/d);g.computeBoundingBox();g.computeBoundingSphere();
 if(cache.size<768)cache.set(key,g);else{g.dispose();return null;}
 return g;
}
