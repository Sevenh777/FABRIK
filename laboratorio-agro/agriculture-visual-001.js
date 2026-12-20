import * as T from 'three';
import {wheatStage} from './agriculture-001.js?v=005';

// A single reusable tile contains three shallow furrows per cell. Grain and
// low-frequency mottling are periodic, so large plots do not show tile seams.
function makeSoil(furrows=true){
 const n=256,data=new Uint8Array(n*n*4),tau=2*Math.PI;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*tau,v=y/n*tau;
  const ridge=Math.cos(u*12+.13*Math.sin(v*3)+.09*Math.sin(v*7));
  let h=Math.imul(x+73,374761393)^Math.imul(y+19,668265263);
  h=Math.imul(h^(h>>>13),1274126177);const grit=((h^(h>>>16))>>>0)/4294967295-.5;
  const m=.09*Math.sin(u*3+v*2)+.05*Math.cos(u*5-v*3);
  const light=1+(furrows?.21*ridge+.05*Math.sin(u*24):0)+m+.22*grit;
  const i=(y*n+x)*4;data[i]=113*light;data[i+1]=78*light;data[i+2]=51*light;data[i+3]=255;
 }
 const t=new T.DataTexture(data,n,n);t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
 t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t;
}
export function createAgricultureVisual(scene){
 const root=new T.Group(),views=new Map();root.name='agricultura';scene.add(root);
 let driving=null,material=null,tilledMaterial=null,tile=null,wheatGeometry=null,green=null,gold=null,binGeometry=null,binMaterial=null,fillMaterial=null;
 const dummy=new T.Object3D();
 function stalkGeometry(){
  const g=new T.BufferGeometry(),points=[];
  for(const angle of [0,Math.PI/2]){
   const a=Math.cos(angle),b=Math.sin(angle),v=(x,y)=>[x*a,y,x*b];
   points.push(...v(-.017,0),...v(.015,0),...v(.009,.39),
    ...v(-.017,0),...v(.009,.39),...v(-.008,.34),
    ...v(-.028,.31),...v(.029,.34),...v(.013,.52),
    ...v(-.028,.31),...v(.013,.52),...v(-.021,.44),
    ...v(-.01,.1),...v(.073,.26),...v(.014,.16));
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();return g;
 }
 function till(view){
  if(view.cover===view.p.cover)return;
  if(view.till){view.till.removeFromParent();view.till.dispose();view.till=null;}
  const p=view.p,prepared=p.area-p.cover.split('0').length+1;
  if(prepared<=0)return;
  tilledMaterial??=new T.MeshStandardMaterial({map:makeSoil(true),color:0xbc9477,roughness:1});
  tile??=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const uv=tile.attributes.uv;
  if(!tile.userData.scaled){for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.25,uv.getY(i)*.25);tile.userData.scaled=true;}
  const m=new T.InstancedMesh(tile,tilledMaterial,prepared);
  let k=0;
  for(let i=0;i<p.area;i++){
   if(p.cover[i]==='0')continue;
   dummy.position.set(i%p.width-(p.width-1)/2,.006,Math.floor(i/p.width)-(p.depth-1)/2);
   dummy.rotation.set(0,p.axis==='x'?Math.PI/2:0,0);dummy.scale.set(.999,1,.999);
   dummy.updateMatrix();m.setMatrixAt(k++,dummy.matrix);
  }
  m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;
  view.mesh.add(m);view.till=m;
 }
 function crop(view,phase){
  if(phase===view.phase&&view.cover===view.p.cover)return;
  if(view.crop){view.crop.removeFromParent();view.crop.dispose();view.crop=null;}
  view.phase=phase;
  if(phase!=='green'&&phase!=='ripe')return;
  wheatGeometry??=stalkGeometry();
  green??=new T.MeshLambertMaterial({color:0x719052,side:T.DoubleSide});
  gold??=new T.MeshLambertMaterial({color:0xd8ad51,side:T.DoubleSide});
  const p=view.p,stride=Math.max(1,Math.ceil(p.area/640)),offsets=stride===1?[-.22,.22]:[0];
  const ids=[];for(let i=0;i<p.area;i+=stride)if(p.cover[i]==='2')ids.push(i);
  if(!ids.length)return;
  const m=new T.InstancedMesh(wheatGeometry,phase==='green'?green:gold,ids.length*offsets.length);
  let k=0;
  for(const i of ids)for(const shift of offsets){
   const j=((Math.imul(i+1,73856093)^Math.imul(k+1,19349663))>>>0)%997/997-.5;
   dummy.position.set(i%p.width-(p.width-1)/2+(p.axis==='x'?j*.28:shift),.006,Math.floor(i/p.width)-(p.depth-1)/2+(p.axis==='x'?shift:j*.28));
   dummy.rotation.y=j*5;dummy.scale.set(1+j*.35,(phase==='green'?.48:1)+j*.18,1+j*.35);
   dummy.updateMatrix();m.setMatrixAt(k++,dummy.matrix);
  }
  m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;
  view.mesh.add(m);view.crop=m;
 }
 function stock(view){
  if(view.bin){view.bin.children[1].visible=view.p.stock>0;view.bin.visible=driving!==view.p.id;return;}
  binGeometry??=new T.BoxGeometry(1,1,1);
  binMaterial??=new T.MeshStandardMaterial({color:0x72583b,roughness:1});
  fillMaterial??=new T.MeshStandardMaterial({color:0xd5a554,roughness:1});
  const bin=new T.Group(),crate=new T.Mesh(binGeometry,binMaterial),grain=new T.Mesh(binGeometry,fillMaterial);
  crate.scale.set(.54,.31,.46);crate.position.y=.155;
  grain.scale.set(.45,.067,.37);grain.position.y=.328;grain.visible=view.p.stock>0;
  bin.position.set((view.p.width-1)/2,0,(view.p.depth-1)/2);
  bin.add(crate,grain);view.mesh.add(bin);view.bin=bin;bin.visible=driving!==view.p.id;
 }
 function add(p){
  material??=new T.MeshStandardMaterial({map:makeSoil(false),roughness:1,metalness:0});
  const inset=.035,w=p.width-inset*2,d=p.depth-inset*2;
  const g=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const u=uv.getX(i),v=uv.getY(i);
   uv.setXY(i,...(p.axis==='z'?[u*w/4,v*d/4]:[v*d/4,u*w/4]));
  }
  const mesh=new T.Mesh(g,material);mesh.position.set(p.x+(p.width-1)/2,.026,p.z+(p.depth-1)/2);
  mesh.receiveShadow=true;root.add(mesh);views.set(p.id,{p,mesh,phase:null,crop:null,bin:null});
 }
 function remove(id){
  const view=views.get(id);if(!view)return;
  view.crop?.dispose();view.till?.dispose();
  view.mesh.removeFromParent();view.mesh.geometry.dispose();views.delete(id);
 }
 return {root,setDriving(id){driving=id;for(const v of views.values())if(v.bin)v.bin.visible=v.p.id!==driving;},sync(plots,clock=0){
  const next=new Map(plots.map(p=>[p.id,p]));
  for(const [id,{p}] of views){
   const n=next.get(id);
   if(!n||p.x!==n.x||p.z!==n.z||p.width!==n.width||p.depth!==n.depth||p.axis!==n.axis)remove(id);
  }
  for(const p of plots){
   if(!views.has(p.id))add(p);
   const view=views.get(p.id);view.p=p;till(view);crop(view,wheatStage(p,clock));view.cover=p.cover;stock(view);
  }
 },dispose(){
  for(const id of views.keys())remove(id);
  material?.map.dispose();material?.dispose();tilledMaterial?.map.dispose();tilledMaterial?.dispose();tile?.dispose();wheatGeometry?.dispose();green?.dispose();gold?.dispose();
  binGeometry?.dispose();binMaterial?.dispose();fillMaterial?.dispose();root.removeFromParent();
 }};
}
