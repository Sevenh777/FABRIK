import * as T from 'three';
import {wheatStage} from './agriculture-001.js?v=002';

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
 let material=null,wheatGeometry=null,green=null,gold=null,binGeometry=null,binMaterial=null,fillMaterial=null;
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
 function crop(view,phase){
  if(phase===view.phase)return;
  if(view.crop){view.crop.removeFromParent();view.crop.dispose();view.crop=null;}
  view.phase=phase;
  if(phase!=='green'&&phase!=='ripe')return;
  wheatGeometry??=stalkGeometry();
  green??=new T.MeshLambertMaterial({color:0x719052,side:T.DoubleSide});
  gold??=new T.MeshLambertMaterial({color:0xd8ad51,side:T.DoubleSide});
  const p=view.p,along=p.axis==='x'?p.width:p.depth,across=p.axis==='x'?p.depth:p.width;
  const rows=Math.min(40,across*3),columns=Math.min(32,along*2);
  const m=new T.InstancedMesh(wheatGeometry,phase==='green'?green:gold,rows*columns);
  let k=0;
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
   const j=((Math.imul(row+1,73856093)^Math.imul(col+1,19349663))>>>0)%997/997-.5;
   const a=(row+.5)*across/rows-across/2+.07*j,b=(col+.5)*along/columns-along/2+.22*j;
   dummy.position.set(p.axis==='x'?b:a,0,p.axis==='x'?a:b);
   dummy.rotation.y=j*5;
   dummy.scale.set(1+j*.35,(phase==='green'?.48:1)+j*.18,1+j*.35);
   dummy.updateMatrix();m.setMatrixAt(k++,dummy.matrix);
  }
  m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();m.receiveShadow=true;
  view.mesh.add(m);view.crop=m;
 }
 function stock(view){
  if(view.bin){view.bin.children[1].visible=view.p.stock>0;return;}
  binGeometry??=new T.BoxGeometry(1,1,1);
  binMaterial??=new T.MeshStandardMaterial({color:0x72583b,roughness:1});
  fillMaterial??=new T.MeshStandardMaterial({color:0xd5a554,roughness:1});
  const bin=new T.Group(),crate=new T.Mesh(binGeometry,binMaterial),grain=new T.Mesh(binGeometry,fillMaterial);
  crate.scale.set(.54,.31,.46);crate.position.y=.155;
  grain.scale.set(.45,.067,.37);grain.position.y=.328;grain.visible=view.p.stock>0;
  bin.position.set((view.p.width-1)/2,0,(view.p.depth-1)/2);
  bin.add(crate,grain);view.mesh.add(bin);view.bin=bin;
 }
 function add(p){
  material??=new T.MeshStandardMaterial({map:makeSoil(),roughness:1,metalness:0});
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
  view.crop?.dispose();
  view.mesh.removeFromParent();view.mesh.geometry.dispose();views.delete(id);
 }
 return {root,sync(plots,clock=0){
  const next=new Map(plots.map(p=>[p.id,p]));
  for(const [id,{p}] of views){
   const n=next.get(id);
   if(!n||p.x!==n.x||p.z!==n.z||p.width!==n.width||p.depth!==n.depth||p.axis!==n.axis)remove(id);
  }
  for(const p of plots){
   if(!views.has(p.id))add(p);
   const view=views.get(p.id);view.p=p;crop(view,wheatStage(p,clock));stock(view);
  }
 },dispose(){
  for(const id of views.keys())remove(id);
  material?.map.dispose();material?.dispose();wheatGeometry?.dispose();green?.dispose();gold?.dispose();
  binGeometry?.dispose();binMaterial?.dispose();fillMaterial?.dispose();root.removeFromParent();
 }};
}
