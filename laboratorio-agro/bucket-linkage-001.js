// Geometry of a conventional excavator four-bar linkage in the dipper's
// local Y/Z plane. The bucket lug rotates about its hinge and the rocker
// and connecting link retain their own physical lengths.
export function solveBucketLinkage(curl,{stick,drop,pivotY,pivotZ,lugY,lugZ,rocker,link}){
 const cy=Math.cos(curl),sy=Math.sin(curl);
 const a={y:pivotY,z:pivotZ};
 const c={y:(lugY-drop)*cy-lugZ*sy,z:stick-(lugY-drop)*sy-lugZ*cy};
 const dy=c.y-a.y,dz=c.z-a.z,d=Math.hypot(dy,dz),along=(rocker*rocker-link*link+d*d)/(2*d);
 const rise=Math.sqrt(Math.max(0,rocker*rocker-along*along)),uy=dy/d,uz=dz/d;
 return {a,b:{y:a.y+along*uy+rise*uz,z:a.z+along*uz-rise*uy},c};
}
