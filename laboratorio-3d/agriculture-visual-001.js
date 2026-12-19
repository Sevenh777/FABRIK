import * as T from 'three';

// A single reusable tile contains three shallow furrows per cell. Grain and
// low-frequency mottling are periodic, so large plots do not show tile seams.
function makeSoil(){
 const n=256,data=new Uint8Array(n*n*4),tau=2*Math.PI;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*tau,v=y/n*tau;
  const ridge=Math.cos(u*12+.13*Math.sin(v*3)+.09*Math.sin(v*7));
  let h=Math.imul(x+73,374761393)^Math.imul(y+19,668265263);
  h=Math.imul(h^(h>>>13),1274126177);const grit=((h^(h>>>16))>>>0)/4294967295-.5;
  const m=.09*Math.sin(u*3+v*2)+.05*Math.cos(u*5-v*3);
  const light=1+.21*ridge+.05*Math.sin(u*24)+m+.22*grit;
  const i=(y*n+x)*4;data[i]=113*light;data[i+1]=78*light;data[i+2]=51*light;data[i+3]=255;
 }
 const t=new T.DataTexture(data,n,n);t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
 t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t;
}
export function createAgricultureVisual(scene){
 const root=new T.Group(),views=new Map();root.name='agricultura';scene.add(root);
 let material=null;
 function add(p){
  material??=new T.MeshStandardMaterial({map:makeSoil(),roughness:1,metalness:0});
  const inset=.035,w=p.width-inset*2,d=p.depth-inset*2;
  const g=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const u=uv.getX(i),v=uv.getY(i);
   uv.setXY(i,...(p.axis==='z'?[u*w/4,v*d/4]:[v*d/4,u*w/4]));
  }
  const mesh=new T.Mesh(g,material);mesh.position.set(p.x+(p.width-1)/2,.026,p.z+(p.depth-1)/2);
  mesh.receiveShadow=true;root.add(mesh);views.set(p.id,{p,mesh});
 }
 function remove(id){const m=views.get(id)?.mesh;if(!m)return;m.removeFromParent();m.geometry.dispose();views.delete(id);}
 return {root,sync(plots){
  const next=new Map(plots.map(p=>[p.id,p]));
  for(const [id,view] of views)if(next.get(id)!==view.p)remove(id);
  for(const p of plots)if(!views.has(p.id))add(p);
 },dispose(){for(const id of views.keys())remove(id);material?.map.dispose();material?.dispose();material=null;root.removeFromParent();}};
}
