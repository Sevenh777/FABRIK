import * as T from 'three';
import {wheatStage} from './crop-stages-001.js?v=003';

// Periodic textures are shared by all plots; soil states are grouped into
// two instance batches, not a mesh/material per cell.
function makeSoil(kind){
 const n=256,data=new Uint8Array(n*n*4),tau=2*Math.PI;
 const palette=kind==='raw'?[143,121,89]:kind==='tilled'?[90,58,39]:kind==='planted'?[95,70,47]:[120,80,50],grain=[221,177,108];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*tau,v=y/n*tau;
  let h=Math.imul(x+73,374761393)^Math.imul(y+19,668265263);
  h=Math.imul(h^(h>>>13),1274126177);const grit=((h^(h>>>16))>>>0)/4294967295-.5;
  const m=.10*Math.sin(u*3+v*2)+.06*Math.cos(u*5-v*3);
  let light=1+m+.19*grit,seedMark=0;
  if(kind==='tilled')light+=.29*Math.cos(u*12+.11*Math.sin(v*3))+.11*Math.sin(u*24)+.06*Math.sin(u*36+v*2);
  if(kind==='sown'||kind==='planted'){
   // Regular narrow seed lines laid by the drill, with small grains visible
   // at walking distance. Distinct texture even before the first sprout.
   const row=Math.cos(u*8+.045*Math.sin(v*2));
   light+=.21*row+.047*Math.cos(u*16);
   seedMark=kind==='sown'&&row>.77?Math.pow(Math.max(0,Math.cos(v*28+.38*Math.sin(u*9))),11)*.79:0;
  }
  const i=(y*n+x)*4;
  for(let k=0;k<3;k++)data[i+k]=Math.min(255,palette[k]*light*(1-seedMark)+grain[k]*seedMark);
  data[i+3]=255;
 }
 const t=new T.DataTexture(data,n,n);t.name='soil-'+kind;t.colorSpace=T.SRGBColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
 t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;
}
// Shared three-dimensional soil relief. Three rounded ridges per tile, with
// subtle clods along the rows. Periodic edges match neighbouring cells.
export function makeSoilRelief(kind){
 const tilled=kind==='tilled',rows=tilled?3:2,g=new T.PlaneGeometry(1,1,24,8).rotateX(-Math.PI/2);
 const pos=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const u=uv.getX(i),v=uv.getY(i),phase=2*Math.PI*(u*rows+.027*Math.sin(v*2*Math.PI));
  const ridge=Math.pow(.5+.5*Math.cos(phase),1.25);
  const clod=Math.sin(2*Math.PI*(u*7+v*3))*Math.sin(2*Math.PI*(u*5-v*4));
  pos.setY(i,.004+ridge*(tilled?.064:.030)+clod*(tilled?.006:.003)*ridge);
  uv.setXY(i,u*.25,v*.25);
 }
 pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();return g;
}
const CROP_STYLE={
 sprout:{height:.225,spread:.78,leaf:0x8abd4e,ear:0xb3df70,form:'leaf'},
 medium:{height:.59,spread:.97,leaf:0x55913e,ear:0x8fb955,form:'leaf'},
 full:{height:1,spread:1,leaf:0x538344,ear:0x87a84a,form:'ear'},
 ripening:{height:1.04,spread:1,leaf:0x929343,ear:0xc0a450,form:'ear'},
 ripe:{height:1.03,spread:1,leaf:0xb99248,ear:0xf1c672,form:'ear'}
};
export function createAgricultureVisual(scene,{height=()=>0}={}){
 const root=new T.Group(),views=new Map(),terrain=new Map(),forms=new Map();
 root.name='agricultura';scene.add(root);
 const soilTiles=new Map();
 let driving=null,tile=null,plantMaterial=null,binGeometry=null,binMaterial=null,fillMaterial=null;
 const normal=new T.Vector3(),up=new T.Vector3(0,1,0),yawQuat=new T.Quaternion();
 const dummy=new T.Object3D(),leafColor=new T.Color(),earColor=new T.Color();
 function material(kind){
  if(!terrain.has(kind))terrain.set(kind,new T.MeshStandardMaterial({map:makeSoil(kind),roughness:1,metalness:0}));
  return terrain.get(kind);
 }
 function plantForm(type,phase,species){
  const key=species+phase;if(forms.has(key))return forms.get(key);
  const {leaf,ear}=CROP_STYLE[phase];
  const g=new T.BufferGeometry(),points=[],rgb=[];
  leafColor.setHex(leaf);earColor.setHex(ear);
  if(species==='canola'&&type==='ear')earColor.setHex(phase==='full'?0xf4cd43:phase==='ripening'?0xe7cf64:0xbba344);
  if(species==='corn'&&type==='ear')earColor.setHex(phase==='full'?0x8fb74c:0xe3ae3b);
  function append(tri,c){points.push(...tri.flat());for(let i=0;i<3;i++)rgb.push(c.r,c.g,c.b);}
  for(const angle of [0,Math.PI*.5]){
   const a=Math.cos(angle),b=Math.sin(angle),v=(x,y)=>[x*a,y,x*b];
   append([v(-.022,0),v(.020,0),v(.014,.53)],leafColor);
   append([v(-.01,.045),v(.109,.255),v(.012,.139)],leafColor);
   append([v(.012,.121),v(-.107,.328),v(-.01,.211)],earColor);
   if(type==='leaf')append([v(-.012,.17),v(.055,.435),v(.011,.276)],leafColor);
   else if(species==='canola'){
    append([v(-.091,.52),v(.081,.51),v(.00,.659)],earColor);
    append([v(-.077,.58),v(.08,.59),v(.011,.49)],earColor);
   }else if(species==='corn'){
    append([v(-.03,.06),v(-.21,.49),v(.02,.28)],leafColor);
    append([v(-.008,.22),v(.2,.48),v(.025,.32)],leafColor);
    append([v(.022,.25),v(.092,.33),v(.022,.49)],earColor);
   }else {
    append([v(-.057,.365),v(.059,.375),v(.029,.625)],earColor);
    append([v(-.057,.365),v(.029,.625),v(-.044,.552)],earColor);
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();forms.set(key,g);return g;
 }
 function discard(mesh){if(mesh){mesh.removeFromParent();mesh.dispose();}}
 function overlay(view,kind,ids){
  let m=view.layers[kind];
  if(ids.length===0){if(m){m.count=0;m.visible=false;}return;}
  if(!m||m.instanceMatrix.count<ids.length){
   if(m)discard(m);
   if(!tile){
    tile=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    const uv=tile.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.25,uv.getY(i)*.25);
   }
   if(kind!=='raw'&&!soilTiles.has(kind))soilTiles.set(kind,makeSoilRelief(kind));
   m=new T.InstancedMesh(soilTiles.get(kind)??tile,material(kind),Math.min(view.p.area,2**Math.ceil(Math.log2(ids.length))));
   m.name='agro-soil-'+kind;m.receiveShadow=true;view.mesh.add(m);view.layers[kind]=m;
  }
  const p=view.p;m.count=ids.length;m.visible=true;
  for(let k=0;k<ids.length;k++){
   const i=ids[k],x=i%p.width,z=Math.floor(i/p.width);dummy.position.set(x-(p.width-1)/2,p.free?height(p.x+x,p.z+z)+.018:.006,z-(p.depth-1)/2);
   if(p.free){
    const wx=p.x+x,wz=p.z+z;
    normal.set(height(wx-.5,wz)-height(wx+.5,wz),1,height(wx,wz-.5)-height(wx,wz+.5)).normalize();
    dummy.quaternion.setFromUnitVectors(up,normal).multiply(yawQuat.setFromAxisAngle(up,p.axis==='x'?Math.PI/2:0));
   }else dummy.rotation.set(0,p.axis==='x'?Math.PI/2:0,0);
   dummy.scale.set(1,1,1);
   dummy.updateMatrix();m.setMatrixAt(k,dummy.matrix);
   const tone=.91+(((Math.imul(p.x+x+17,73856093)^Math.imul(p.z+z+11,19349663))>>>0)%97)/970;
   m.setColorAt(k,leafColor.setRGB(tone,tone,tone));
  }
  m.instanceColor.needsUpdate=true;
  m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();
 }
 function updateSoil(view){
  const tilled=[],sown=[],raw=[];
  for(let i=0;i<view.p.cover.length;i++){const c=view.p.cover[i];if(c==='1')tilled.push(i);else if(c==='2')sown.push(i);else if(c==='0'&&view.p.free)raw.push(i);}
  if(view.p.free)overlay(view,'raw',raw);overlay(view,'tilled',tilled);overlay(view,'sown',sown);view.sown=sown;
 }
 function crop(view,phase,changed){
  const species=view.p.crop??'wheat';
  if(!changed&&phase===view.phase&&species===view.species)return;
  view.phase=phase;view.species=species;
  const style=CROP_STYLE[phase],p=view.p;
  if(!style||!view.sown.length){if(view.crop){view.crop.visible=false;view.crop.count=0;}return;}
  plantMaterial??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const places=p.area<=144?[[-.31,-.24],[0,-.13],[.29,-.30],[-.30,.15],[.04,.26],[.32,.20]]:
   p.area<=576?[[-.26,-.18],[.24,.24]]:[[0,0]];
  const stride=Math.max(1,Math.ceil(p.area*places.length/1260));
  const ids=view.sown.filter(i=>(i+Math.floor(i/p.width))%stride===0);
  if(!ids.length)ids.push(view.sown[0]);
  ids.splice(Math.floor(1536/places.length));
  let m=view.crop;
  const count=ids.length*places.length,g=plantForm(style.form,phase,species);
  if(!m||m.instanceMatrix.count<count){
   if(m)discard(m);
   m=new T.InstancedMesh(g,plantMaterial,Math.min(1536,2**Math.ceil(Math.log2(count))));
   m.name='agro-wheat';m.receiveShadow=true;view.mesh.add(m);view.crop=m;
  }
  m.name='agro-'+species;m.geometry=g;m.visible=true;m.count=count;
  let k=0;
  for(const i of ids)for(let band=0;band<places.length;band++){
   const [shift,row]=places[band];
   const j=((Math.imul(i+1,73856093)^Math.imul(band+3,19349663))>>>0)%997/997-.5;
   const mix=phase==='ripening'?.75+(j+.5)*.43:.93+(j+.5)*.16;
   dummy.position.set(i%p.width-(p.width-1)/2+(p.axis==='x'?row+j*.16:shift),p.free?height(p.x+i%p.width,p.z+Math.floor(i/p.width))+.02:.011,Math.floor(i/p.width)-(p.depth-1)/2+(p.axis==='x'?shift:row+j*.16));
   dummy.rotation.set(0,j*5,0);
   dummy.scale.set(style.spread*(1+j*.34),style.height*(species==='corn'?1.72:species==='canola'?.83:1)*(1+j*.22),style.spread*(1+j*.34));
   dummy.updateMatrix();m.setMatrixAt(k,dummy.matrix);
   m.setColorAt(k++,leafColor.setRGB(mix,phase==='ripening'?(j<0?mix*1.27:mix*.88):mix,phase==='ripening'?(j<0?mix*.78:mix*.61):mix));
  }
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();
  m.userData.phase=phase;
 }
 function stock(view){
  if(view.bin){view.bin.children[1].visible=view.p.stock>0;view.bin.visible=driving!==view.p.id&&(!view.p.free||view.p.stock>0);return;}
  binGeometry??=new T.BoxGeometry(1,1,1);
  binMaterial??=new T.MeshStandardMaterial({color:0x72583b,roughness:1});
  fillMaterial??=new T.MeshStandardMaterial({color:0xd5a554,roughness:1});
  const bin=new T.Group(),crate=new T.Mesh(binGeometry,binMaterial),grain=new T.Mesh(binGeometry,fillMaterial);
  crate.scale.set(.54,.31,.46);crate.position.y=.155;
  grain.scale.set(.45,.067,.37);grain.position.y=.328;grain.visible=view.p.stock>0;
  const p=view.p,last=p.free?Math.max(p.cover.lastIndexOf('0'),p.cover.lastIndexOf('1'),p.cover.lastIndexOf('2')):p.area-1;
  bin.position.set(last%p.width-(p.width-1)/2,p.free?height(p.x+last%p.width,p.z+Math.floor(last/p.width)):0,Math.floor(last/p.width)-(p.depth-1)/2);
  bin.add(crate,grain);view.mesh.add(bin);view.bin=bin;bin.visible=driving!==view.p.id&&(!view.p.free||view.p.stock>0);
 }
 function add(p){
  if(p.free){
   const mesh=new T.Group();mesh.name='agro-soil-free';mesh.position.set(p.x+(p.width-1)/2,0,p.z+(p.depth-1)/2);
   root.add(mesh);views.set(p.id,{p,mesh,phase:null,crop:null,bin:null,layers:{},sown:[]});return;
  }
  const inset=.035,w=p.width-inset*2,d=p.depth-inset*2;
  const g=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/4,uv.getY(i)*d/4);
  const mesh=new T.Mesh(g,material('raw'));mesh.name='agro-soil-raw';mesh.position.set(p.x+(p.width-1)/2,.026,p.z+(p.depth-1)/2);
  mesh.receiveShadow=true;root.add(mesh);views.set(p.id,{p,mesh,phase:null,crop:null,bin:null,layers:{},sown:[]});
 }
 function remove(id){
  const view=views.get(id);if(!view)return;
  discard(view.crop);for(const m of Object.values(view.layers))discard(m);
  view.mesh.removeFromParent();view.mesh.geometry?.dispose();views.delete(id);
 }
 return {root,setDriving(id){driving=id;for(const v of views.values())if(v.bin)v.bin.visible=v.p.id!==driving&&(!v.p.free||v.p.stock>0);},sync(plots,clock=0){
  const next=new Map(plots.map(p=>[p.id,p]));
  for(const [id,{p}] of views){
   const n=next.get(id);
   if(!n||p.x!==n.x||p.z!==n.z||p.width!==n.width||p.depth!==n.depth||p.axis!==n.axis)remove(id);
  }
  for(const p of plots){
   if(!views.has(p.id))add(p);
   const view=views.get(p.id);view.p=p;
   const changed=view.cover!==p.cover;if(changed)updateSoil(view);
   const phase=wheatStage(p,clock);
   if(view.layers.sown?.visible)view.layers.sown.material=material(['medium','full','ripening','ripe'].includes(phase)?'planted':'sown');
   crop(view,phase,changed);view.cover=p.cover;stock(view);
  }
 },dispose(){
  for(const id of views.keys())remove(id);
  for(const m of terrain.values()){m.map.dispose();m.dispose();}
  for(const g of forms.values())g.dispose();tile?.dispose();for(const g of soilTiles.values())g.dispose();plantMaterial?.dispose();
  binGeometry?.dispose();binMaterial?.dispose();fillMaterial?.dispose();root.removeFromParent();
 }};
}
