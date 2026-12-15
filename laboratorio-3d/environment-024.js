import * as T from 'three';
// Environment only. Game coordinates, build plane, land, deposits and saves remain untouched.
const GROUND_Y=-.21, BORDER=36, RES=512;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
function hash(x,z,seed=0){
 let n=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(seed|0,1597334677);
 n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;
}
function noise(x,z,s=0){
 const ix=Math.floor(x),iz=Math.floor(z),u=smooth(x-ix),v=smooth(z-iz);
 return lerp(lerp(hash(ix,iz,s),hash(ix+1,iz,s),u),lerp(hash(ix,iz+1,s),hash(ix+1,iz+1,s),u),v);
}
const biomeColors={wood:[69,94,53],coal:[67,70,65],iron:[116,101,81],stone:[112,111,97],copper:[129,101,77],limestone:[147,143,116],oil:[86,77,60]};
const palette=[[78,102,69],[111,116,78],[133,111,80]];
function sitesFor(core){return core.deposits.filter(d=>d.cells?.length).map(d=>{
 const pts=d.cells.map(i=>core.coords(i));return {k:d.k,x:pts.reduce((s,p)=>s+p.x,0)/pts.length,z:pts.reduce((s,p)=>s+p.z,0)/pts.length};
});}
function colorAt(x,z,sites,out){
 const n=noise(x*.105,z*.105,17),b=noise(x*.23,z*.23,28),detail=noise(x*1.5,z*1.5,39);
 const i=n<.58?0:1,t=n<.58?smooth(n/.58):smooth((n-.58)/.42);
 for(let c=0;c<3;c++)out[c]=lerp(palette[i][c],palette[i+1][c],t)+(b-.5)*12+(detail-.5)*7;
 let weight=0,br=0,bg=0,bb=0;
 for(const p of sites){
  const radius=p.k==='wood'?7.8:5.6,d=Math.hypot(x-p.x,z-p.z)+(noise(x*.32,z*.32,43)-.5)*3.2;
  const w=1-smooth((d-1.1)/radius),col=biomeColors[p.k];if(w<=0||!col)continue;
  weight+=w;br+=w*col[0];bg+=w*col[1];bb+=w*col[2];
 }
 if(weight>0){const a=clamp(weight*.86);out[0]=lerp(out[0],br/weight,a);out[1]=lerp(out[1],bg/weight,a);out[2]=lerp(out[2],bb/weight,a);}
 return out;
}
function outside(x,z,w,h){return Math.max(0,-.5-x,x-(w-.5),-.5-z,z-(h-.5))}
function elevation(x,z,w,h){
 const d=outside(x,z,w,h);if(!d)return GROUND_Y;
 return GROUND_Y+smooth(d/8)*(noise(x*.075,z*.075,62)*2.8+noise(x*.16,z*.16,63)*.7-.7);
}
function soilTexture(core,sites){
 const data=new Uint8Array(RES*RES*4),c=[0,0,0];
 for(let j=0;j<RES;j++)for(let i=0;i<RES;i++){
  const x=(i+.5)*core.W/RES-.5,z=core.H-.5-(j+.5)*core.H/RES;
  colorAt(x,z,sites,c);const n=(j*RES+i)*4,grain=(hash(i,j,78)-.5)*7;
  for(let k=0;k<3;k++)data[n+k]=Math.round(clamp(c[k]+grain,0,255));data[n+3]=255;
 }
 const tex=new T.DataTexture(data,RES,RES,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=2;tex.needsUpdate=true;return tex;
}
function borderMesh(core,sites){
 const w=core.W,h=core.H,step=2,nx=(w+2*BORDER)/step,nz=(h+2*BORDER)/step,pos=[],col=[],idx=[],c=[0,0,0],rgb=new T.Color();
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=-.5-BORDER+i*step,z=-.5-BORDER+j*step,d=outside(x,z,w,h);
  pos.push(x,elevation(x,z,w,h),z);colorAt(x,z,sites,c);
  const fade=smooth((d-16)/20)*.55;
  rgb.setRGB(lerp(clamp(c[0]/255),.52,fade),lerp(clamp(c[1]/255),.61,fade),lerp(clamp(c[2]/255),.64,fade),T.SRGBColorSpace);col.push(rgb.r,rgb.g,rgb.b);
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const x=-.5-BORDER+(i+.5)*step,z=-.5-BORDER+(j+.5)*step;if(!outside(x,z,w,h))continue;
  const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;idx.push(a,c,b,b,c,d);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});return new T.Mesh(g,mat);
}
export function createEnvironment(scene,floor,grid){
 const root=new T.Group();root.name='decorative_environment';scene.add(root);
 const terrainMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});floor.material=terrainMat;
 const near=new T.Group(),far=new T.Group();root.add(near,far);
 const defs={
  grass:[new T.ConeGeometry(1,1,3),0x748552],
  stone:[new T.DodecahedronGeometry(1,0),0x9e9b82],
  bush:[new T.IcosahedronGeometry(1,0),0x6b824b],
  trunk:[new T.CylinderGeometry(.6,1,1,5),0x76523a],
  crown:[new T.IcosahedronGeometry(1,0),0x527343]
 };
 const dummy=new T.Object3D(),shade=new T.Color(),batches={};
 for(const [group,tag,limit] of [[near,'near',900],[far,'far',1600]]){
  batches[tag]={};
  for(const [k,[geo,color]] of Object.entries(defs)){
   const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color,roughness:1,metalness:0}),limit);
   mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);batches[tag][k]=mesh;
  }
 }
 let current=null,sites=[],border=null,candidates=[];
 function reset(tag){for(const m of Object.values(batches[tag]))m.count=0}
 function put(tag,k,x,y,z,sx,sy,sz,angle,tint){
  const m=batches[tag][k],i=m.count;if(i>=m.instanceMatrix.count)return;
  dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
  m.setMatrixAt(i,dummy.matrix);shade.setRGB(tint,tint,tint);m.setColorAt(i,shade);m.count++;
 }
 function finish(tag){for(const m of Object.values(batches[tag])){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 function tree(tag,x,z,y,s,a,t){
  put(tag,'trunk',x,y+.34*s,z,.10*s,.68*s,.10*s,a,t);
  put(tag,'crown',x,y+.90*s,z,.43*s,.66*s,.41*s,a,t);
  put(tag,'crown',x+.17*s,y+.73*s,z-.11*s,.33*s,.43*s,.31*s,a+.6,t*.93);
 }
 function decor(tag,p,y){
  const {x,z,s,a,t,k}=p;
  if(k==='tree'){tree(tag,x,z,y,s,a,t);return}
  if(k==='grass'){for(let j=0;j<3;j++)put(tag,k,x+(j-1)*.075,y+.075*s,z+Math.sin(j*2)*.055,.042*s,.15*s*(1+j*.13),.045*s,a+j,t)}
  else if(k==='stone')put(tag,k,x,y+.065*s,z,.14*s,.075*s,.105*s,a,t);
  else put(tag,k,x,y+.10*s,z,.19*s,.14*s,.17*s,a,t);
 }
 function newMap(core){
  current=core;sites=sitesFor(core);
  const prev=terrainMat.map;terrainMat.map=soilTexture(core,sites);terrainMat.needsUpdate=true;if(prev)prev.dispose();
  if(border){root.remove(border);border.geometry.dispose();border.material.dispose()}border=borderMesh(core,sites);root.add(border);
  candidates=[];
  for(let i=0;i<core.grid.length;i++){
   const {x,z}=core.coords(i);if(core.land[i]!=null||hash(x,z,101)>.12)continue;
   const k=hash(x,z,102),kind=k<.55?'grass':k<.83?'stone':'bush';
   candidates.push({i,x:x+(hash(x,z,103)-.5)*.48,z:z+(hash(x,z,104)-.5)*.48,s:.7+hash(x,z,105)*.65,a:hash(x,z,106)*Math.PI*2,t:.76+hash(x,z,107)*.24,k:kind});
  }
  reset('far');
  for(let z=-BORDER+1;z<core.H+BORDER;z+=2)for(let x=-BORDER+1;x<core.W+BORDER;x+=2){
   const d=outside(x,z,core.W,core.H);if(d<2||d>BORDER-3)continue;
   const a=hash(x,z,111);if(a>.26)continue;
   const px=x+(hash(x,z,112)-.5)*1.4,pz=z+(hash(x,z,113)-.5)*1.4;
   const n=noise(x*.09,z*.09,17),k=a<.12&&n<.66?'tree':a<.18?'bush':'stone';
   decor('far',{x:px,z:pz,s:.8+hash(x,z,114)*(k==='tree'?1.25:1.1),a:hash(x,z,115)*6.28,t:.77+hash(x,z,116)*.23,k},elevation(px,pz,core.W,core.H));
  }
  finish('far');
 }
 function sync(core){
  if(current!==core)newMap(core);reset('near');
  for(const p of candidates){if(core.grid[p.i]||core.land[p.i]!=null)continue;decor('near',p,GROUND_Y)}
  finish('near');
 }
 function update(distance,tool){
  const active=!['inspect','hand'].includes(tool);
  grid.visible=distance<140;grid.material.opacity=active?.34:.075;
  near.visible=distance<60;
 }
 return {sync,update};
}
// Pure functions exported for deterministic geometry tests.
export const environmentMath={hash,noise,colorAt,outside,elevation,sitesFor};
