import * as T from 'three';
// Environment only. Game coordinates, build plane, land, deposits and saves remain untouched.
const GROUND_Y=0, BORDER=36, HORIZON=320, RES=512;
const FOREST_RADIUS=9.5;
const windTime={value:0},windTrees={value:0},windSmall={value:0},soilDetail={value:.65};
let soilMicroTexture=null;
function microTexture(){if(soilMicroTexture)return soilMicroTexture;const n=128,data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const grain=hash(x,y,172),patch=noise(x/8,y/8,173),v=Math.round(128+(grain-.5)*32+(patch-.5)*24),i=(y*n+x)*4;data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;}const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return soilMicroTexture=t;}
function terrainDetailMaterial(mat){mat.onBeforeCompile=shader=>{shader.uniforms.fabrikSoil={value:microTexture()};shader.uniforms.fabrikSoilDetail=soilDetail;shader.vertexShader='varying vec2 vSoilXZ;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSoilXZ=position.xz;');shader.fragmentShader='uniform sampler2D fabrikSoil;\nuniform float fabrikSoilDetail;\nvarying vec2 vSoilXZ;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float soilFade=1.0-smoothstep(12.0,65.0,length(vViewPosition));
if(fabrikSoilDetail>0.01&&soilFade>0.001){float fine=texture2D(fabrikSoil,vSoilXZ*.72).r;float coarse=texture2D(fabrikSoil,vSoilXZ*.16+vec2(.31,.73)).r;diffuseColor.rgb*=1.0+((fine-.5)*.70+(coarse-.5)*.40)*soilFade*fabrikSoilDetail;}`);};mat.customProgramCacheKey=()=> 'fabrik-soil-detail-v1';return mat;}
export function updateVegetationWind(time,quality){
 windTime.value=time;soilDetail.value=({basic:0,balanced:.7,high:1,ultra:1.25})[quality]||0;
 windTrees.value=({basic:0,balanced:.055,high:.085,ultra:.12})[quality]||0;
 windSmall.value=({basic:0,balanced:0,high:.10,ultra:.16})[quality]||0;
}
function windMaterial(mat,kind){
 const tree=kind==='crown', strength=tree?windTrees:windSmall;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.fabrikWindTime=windTime;shader.uniforms.fabrikWindStrength=strength;
  shader.vertexShader='uniform float fabrikWindTime;\nuniform float fabrikWindStrength;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 vec3 windOrigin=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;
 float windDistance=length(cameraPosition-windOrigin);
 float windFade=1.0-smoothstep(22.0,65.0,windDistance);
 float windPhase=dot(windOrigin.xz,vec2(0.37,0.23));
 float windWave=sin(fabrikWindTime*1.35+windPhase)*0.68+sin(fabrikWindTime*2.1-windPhase*0.7)*0.32;
 float windWeight=${tree?'smoothstep(-1.0,0.9,position.y)':'smoothstep(-0.5,0.5,position.y)'};
 transformed.x+=windWave*windWeight*fabrikWindStrength*windFade;
 transformed.z+=sin(fabrikWindTime*1.1+windPhase)*windWeight*fabrikWindStrength*windFade*0.45;
#endif`);
 };
 mat.customProgramCacheKey=()=> 'fabrik-wind-v1-'+kind;
 return mat;
}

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
const rockTypes=new Set(['coal','iron','stone','copper','limestone']);
function sitesFor(core){const sites=core.deposits.filter(d=>d.cells?.length).map(d=>{
 const pts=d.cells.map(i=>core.coords(i));return {k:d.k,x:pts.reduce((s,p)=>s+p.x,0)/pts.length,z:pts.reduce((s,p)=>s+p.z,0)/pts.length};
});if(core.W>64){const bins=new Map();for(const p of sites){const bx=Math.floor(p.x/16),bz=Math.floor(p.z/16);for(let z=bz-1;z<=bz+1;z++)for(let x=bx-1;x<=bx+1;x++){const key=x+':'+z,a=bins.get(key)||[];a.push(p);bins.set(key,a);}}sites.bins=bins;}return sites;}
const nearbySites=(x,z,sites)=>sites.bins?(sites.bins.get(Math.floor(x/16)+':'+Math.floor(z/16))||[]):sites;
// Broad patches, not independent random objects in every cell.
function habitat(x,z,sites){
 let forest=0,rock=0,oil=0,mineral=null;
 const patch=noise(x*.12,z*.12,81),edge=noise(x*.31,z*.31,82);
 for(const p of nearbySites(x,z,sites)){
  const d=Math.hypot(x-p.x,z-p.z)+(edge-.5)*2.5;
  if(p.k==='wood')forest=Math.max(forest,1-smooth((d-1.5)/FOREST_RADIUS));
  else if(p.k==='oil')oil=Math.max(oil,1-smooth((d-1)/7));
  else if(rockTypes.has(p.k)){const v=1-smooth((d-1)/6);if(v>rock){rock=v;mineral=p.k}}
 }
 const wild=smooth((patch-.40)/.36);
 const greenery=Math.max(forest,wild*.65)*(1-.88*Math.max(rock,oil));
 return {forest,rock,oil,patch,edge,greenery,mineral};
}
function pickDecor(x,z,sites,external=false){
 const b=habitat(x,z,sites),roll=hash(x,z,101),choice=hash(x,z,102);
 const density=clamp(.035+b.greenery*(external?.55:.43)+b.forest*.25+b.rock*.32+b.oil*.08+smooth((b.edge-.6)/.4)*.09,0,.76);
 if(roll>density)return null;
 let k;
 if(b.oil>.45)k=choice<.56?'drygrass':'stone';
 else if(b.rock>.42)k=choice<.77?'gravel':'stone';
 else if(b.forest>.34)k=choice<.48?'forestTree':choice<.53?'stump':choice<.61?'log':choice<.76?'bush':choice<.90?'leaf':'grass';
 else if(external&&b.greenery>.38)k=choice<.49?'tree':choice<.7?'bush':'grass';
 else k=choice<.48?'grass':choice<.65?'bush':choice<.79?'flower':'stone';
 const s=(.7+hash(x,z,105)*.65)*(k==='forestTree'?(1.05+b.forest*.32):k==='tree'?(external?1.6:.72):1);
 return {k,s,a:hash(x,z,106)*Math.PI*2,t:.76+hash(x,z,107)*.24,mineral:b.mineral};
}
function colorAt(x,z,sites,out){
 const n=noise(x*.105,z*.105,17),b=noise(x*.23,z*.23,28),detail=noise(x*1.5,z*1.5,39);
 const i=n<.58?0:1,t=n<.58?smooth(n/.58):smooth((n-.58)/.42);
 for(let c=0;c<3;c++)out[c]=lerp(palette[i][c],palette[i+1][c],t)+(b-.5)*12+(detail-.5)*7;
 let weight=0,br=0,bg=0,bb=0;
 for(const p of nearbySites(x,z,sites)){
  const radius=p.k==='wood'?9.5:5.6,d=Math.hypot(x-p.x,z-p.z)+(noise(x*.32,z*.32,43)-.5)*3.2;
  const w=1-smooth((d-1.1)/radius),col=biomeColors[p.k];if(w<=0||!col)continue;
  weight+=w;br+=w*col[0];bg+=w*col[1];bb+=w*col[2];
 }
 if(weight>0){const a=clamp(weight*.86);out[0]=lerp(out[0],br/weight,a);out[1]=lerp(out[1],bg/weight,a);out[2]=lerp(out[2],bb/weight,a);}
 const b2=habitat(x,z,sites),leaf=noise(x*.67,z*.67,83),speck=noise(x*2.2,z*2.2,84);
 if(b2.forest>.12){const f=b2.forest*(.16+.28*leaf);out[0]=lerp(out[0],83,f);out[1]=lerp(out[1],76,f);out[2]=lerp(out[2],43,f);}
 if(b2.rock>.12){const f=b2.rock*(.12+.22*speck);out[0]=lerp(out[0],125,f);out[1]=lerp(out[1],119,f);out[2]=lerp(out[2],105,f);}
 if(b2.oil>.12){const f=b2.oil*(.22+.25*leaf);out[0]=lerp(out[0],63,f);out[1]=lerp(out[1],58,f);out[2]=lerp(out[2],45,f);}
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
// Shared continuous water field. All relief stays inside the logical wet
// footprint, so every dry build cell retains the original elevation.
function shorelineField(core){
 const field=new Float32Array(core.W*core.H);
 for(let z=0;z<core.H;z++)for(let x=0;x<core.W;x++){
  let v=0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)
   v+=(core.waterAt(core.idx(x+dx,z+dz))?1:0)*(dx===0?2:1)*(dz===0?2:1);
  field[core.idx(x,z)]=v/16;
 }
 const sample=(x,z)=>field[core.idx(Math.max(0,Math.min(core.W-1,x)),Math.max(0,Math.min(core.H-1,z)))];
 return (x,z)=>{
  const ix=Math.floor(x),iz=Math.floor(z),tx=x-ix,tz=z-iz;
  const a=lerp(sample(ix,iz),sample(ix+1,iz),tx),b=lerp(sample(ix,iz+1),sample(ix+1,iz+1),tx);
  return lerp(a,b,tz)*.87+(core.waterAt(core.idx(Math.round(x),Math.round(z)))?1:0)*.13;
 };
}
function shoreHeight(v){return v<.52?-.18*smooth((v-.10)/.42):-.18-.18*smooth((v-.52)/.35);}
function nearWater(core,x,z,radius=2){
 for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++)
  if(core.waterAt?.(core.idx(Math.round(x)+dx,Math.round(z)+dz)))return true;
 return false;
}
function borderMesh(core,sites){
 const w=core.W,h=core.H,pos=[],col=[],idx=[],c=[0,0,0],rgb=new T.Color();
 function axis(size){
  // Continue the scenery far beyond the camera's far clip plane. Coarse rings
  // outside the original horizon keep the extra triangle count bounded.
  const rings=[];
  for(let d=4;d<=HORIZON;d+=4)rings.push(d);
  rings.push(384,512,768,1024,1536,2048,3072,4096);
  return [...rings.slice().reverse().map(d=>-d-.5),...Array.from({length:size+1},(_,i)=>i-.5),...rings.map(d=>size+d-.5)];
 }
 const xs=axis(w),zs=axis(h),nx=xs.length,nz=zs.length;
 for(const z of zs)for(const x of xs){
  pos.push(x,elevation(x,z,w,h),z);colorAt(x,z,sites,c);
  if(core.water?.some&&x>=-.5&&z>=-.5&&x<w-.5&&z<h-.5){let wet=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){if(core.waterAt(core.idx(Math.round(x)+dx,Math.round(z)+dz)))wet=Math.max(wet,1-Math.hypot(dx,dz)/3);}const a=wet*(.27+.22*noise(x*.7,z*.7,243));for(let k=0;k<3;k++)c[k]=lerp(c[k],[157,136,101][k],a);}
  rgb.setRGB(clamp(c[0]/255),clamp(c[1]/255),clamp(c[2]/255),T.SRGBColorSpace);col.push(rgb.r,rgb.g,rgb.b);
 }
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=(xs[i]+xs[i+1])*.5,z=(zs[j]+zs[j+1])*.5;if(core.waterAt?.(core.idx(x,z)))continue;const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const mat=terrainDetailMaterial(new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}));const mesh=new T.Mesh(g,mat);mesh.name='continuous_terrain';return mesh;
}
export function createEnvironment(scene,floor,grid){
 const root=new T.Group();root.name='decorative_environment';scene.add(root);
 const terrainMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});floor.material=terrainMat;floor.visible=false;
 const near=new T.Group(),mid=new T.Group(),far=new T.Group();root.add(near,mid,far);
 const waterRoot=new T.Group();waterRoot.name='hydrology';root.add(waterRoot);
 const waterTime={value:0};
 const waterMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.26,metalness:.06,vertexColors:true});
 const bankMat=terrainDetailMaterial(new T.MeshStandardMaterial({color:0xffffff,roughness:1,vertexColors:true}));
 let waterField=null;
 waterMat.onBeforeCompile=shader=>{
  shader.uniforms.waterTime=waterTime;
  shader.uniforms.waterDetail=soilDetail;
  shader.vertexShader='varying vec2 vWaterXZ; varying float vWaterDepth; attribute float waterDepth;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWaterXZ=position.xz; vWaterDepth=waterDepth;');
  shader.fragmentShader='uniform float waterTime; uniform float waterDetail; varying vec2 vWaterXZ; varying float vWaterDepth;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fade=1.0-smoothstep(20.0,100.0,length(vViewPosition));
   vec2 p=vWaterXZ;
   float w1=sin(dot(p,vec2(4.8,1.6))-waterTime*2.0);
   float w2=sin(dot(p,vec2(-2.1,6.3))-waterTime*1.35);
   float w3=sin(dot(p,vec2(9.1,-4.2))+waterTime*1.8);
   float crest=pow(max(0.0,w1*.50+w2*.32+w3*.18),3.0);
   float shore=1.0-smoothstep(.035,.17,vWaterDepth);
   float lace=smoothstep(.15,.8,sin(p.x*9.0+p.y*7.0+waterTime*1.6)*.5+.5);
   diffuseColor.rgb*=1.0+(w1*.07+w2*.05+w3*.025)*fade;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.63,.65),crest*.23*fade);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.69,.65),shore*lace*.19*fade);
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float waterFade=1.0-smoothstep(20.0,100.0,length(vViewPosition));
   vec2 q=vWaterXZ;
   vec3 ripple=vec3(cos(dot(q,vec2(4.8,1.6))-waterTime*2.0),0.0,cos(dot(q,vec2(-2.1,6.3))-waterTime*1.35));
   normal=normalize(normal+mat3(viewMatrix)*ripple*.105*waterFade*min(1.0,waterDetail+.35));
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`float waterFresnel=pow(1.0-clamp(dot(normalize(vViewPosition),normal),0.0,1.0),3.0);
   outgoingLight=mix(outgoingLight,vec3(.24,.40,.46)*(.35+.65*clamp(length(outgoingLight),0.0,1.0)),waterFresnel*.30);
   #include <opaque_fragment>`);
 };
 waterMat.customProgramCacheKey=()=> 'fabrik-water-v2';
 function rebuildWater(core){
  for(const m of [...waterRoot.children]){waterRoot.remove(m);m.geometry.dispose();}
  waterField=null;if(!core.water?.some(Boolean))return;
  // Reconstruct a continuous shoreline from a smoothed occupancy field.
  // Sample four times per cell and clip the triangles at the water contour.
  // Sector meshes share the exact same scalar field, avoiding seams.
  const step=.25,threshold=.52,value=waterField=shorelineField(core);
  const sectors=new Map(),shallow=new T.Color(0x83b8a6),deep=new T.Color(0x28647d),color=new T.Color(),bankSand=new T.Color(0xb3a07b);
  const processed=new Set();
  function addTriangle(a,verts){
   const poly=[];
   for(let j=0;j<3;j++){const p=verts[j],q=verts[(j+1)%3],inside=p[2]>=threshold,next=q[2]>=threshold;
    if(inside)poly.push(p);
    if(inside!==next){const t=(threshold-p[2])/(q[2]-p[2]);poly.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,threshold]);}
   }
   if(poly.length<3)return;
   const base=a.pos.length/3;
   for(const p of poly){color.copy(shallow).lerp(deep,smooth((p[2]-threshold)/.35));a.pos.push(p[0],-.18,p[1]);a.col.push(color.r,color.g,color.b);a.depth.push(Math.max(0,p[2]-threshold));}
   for(let j=1;j<poly.length-1;j++)a.idx.push(base,base+j,base+j+1);
  }
  // Process only cells near water, and deduplicate their neighborhoods.
  for(let i=0;i<core.water.length;i++){
   if(!core.waterAt(i))continue;const p=core.coords(i);
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
    const j=core.idx(p.x+dx,p.z+dz);if(j<0||processed.has(j))continue;processed.add(j);
    if(!core.waterAt(j))continue;
    const {x,z}=core.coords(j),key=Math.floor(x/32)+':'+Math.floor(z/32);
    let a=sectors.get(key);if(!a){a={pos:[],col:[],idx:[],depth:[],bankPos:[],bankCol:[],bankIdx:[]};sectors.set(key,a);}
    for(let vz=0;vz<4;vz++)for(let vx=0;vx<4;vx++){
     const px=x-.5+vx*step,pz=z-.5+vz*step;
     const pt=(u,v)=>[u,v,value(u,v)];
     const A=pt(px,pz),B=pt(px+step,pz),C=pt(px,pz+step),D=pt(px+step,pz+step);
     addTriangle(a,[A,C,B]);addTriangle(a,[B,C,D]);
     // A separate tessellated riverbed replaces the terrain within wet cells.
     if(core.waterAt(j)){
      const base=a.bankPos.length/3;
      for(const p of [A,B,C,D]){
       const f=p[2],edge=1-smooth((f-.38)/.35),grain=noise(p[0]*2.6,p[1]*2.6,233);
       color.setHex(0x535c48).lerp(bankSand,edge*.85).multiplyScalar(.88+grain*.22);
       // Preserve a flush seam to adjacent dry cells.
       const bx=p[0]-x,bz=p[1]-z;
       const seam=(Math.abs(bx)>.499&&!core.waterAt(core.idx(x+Math.sign(bx),z)))||(Math.abs(bz)>.499&&!core.waterAt(core.idx(x,z+Math.sign(bz))))||(Math.abs(bx)>.499&&Math.abs(bz)>.499&&!core.waterAt(core.idx(x+Math.sign(bx),z+Math.sign(bz))));
       const height=seam?0:shoreHeight(f);
       a.bankPos.push(p[0],height,p[1]);a.bankCol.push(color.r,color.g,color.b);
      }
      a.bankIdx.push(base,base+2,base+1,base+1,base+2,base+3);
     }
    }
   }
  }
  for(const a of sectors.values()){
   if(a.bankIdx.length){
    const bank=new T.BufferGeometry();bank.setAttribute('position',new T.Float32BufferAttribute(a.bankPos,3));bank.setAttribute('color',new T.Float32BufferAttribute(a.bankCol,3));bank.setIndex(a.bankIdx);bank.computeVertexNormals();bank.computeBoundingSphere();
    const bed=new T.Mesh(bank,bankMat);bed.name='river_bank';bed.receiveShadow=true;waterRoot.add(bed);
   }
   if(!a.idx.length)continue;
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a.pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(a.col,3));geo.setAttribute('waterDepth',new T.Float32BufferAttribute(a.depth,1));geo.setIndex(a.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,waterMat);mesh.name='water_surface';mesh.receiveShadow=true;waterRoot.add(mesh);
  }
 }
 // One blended ground layer; does not affect picking or the logical grid.
 const wearMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,transparent:true,depthWrite:false,opacity:.86,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 let wearMesh=null,wearTexture=null,wearPixels=null,wearMask=null,wearSignature='';
 const WEAR_RES=512;
 function updateWear(core,force=false){
  const occupied=core.grid.map(v=>v?1:0),signature=occupied.join('');
  if(!force&&signature===wearSignature)return;wearSignature=signature;
  if(!wearMesh||force){
   if(wearMesh){root.remove(wearMesh);wearMesh.geometry.dispose();wearTexture.dispose();}
   wearPixels=new Uint8Array(WEAR_RES*WEAR_RES*4);wearMask=new Uint8Array(WEAR_RES*WEAR_RES);
   wearTexture=new T.DataTexture(wearPixels,WEAR_RES,WEAR_RES,T.RGBAFormat);wearTexture.colorSpace=T.SRGBColorSpace;
   wearTexture.magFilter=T.LinearFilter;wearTexture.minFilter=T.LinearFilter;wearTexture.needsUpdate=true;wearMat.map=wearTexture;wearMat.needsUpdate=true;
   wearMesh=new T.Mesh(new T.PlaneGeometry(core.W,core.H),wearMat);wearMesh.rotation.x=-Math.PI/2;wearMesh.position.set((core.W-1)/2,GROUND_Y+.013,(core.H-1)/2);root.add(wearMesh);
  }
  wearMask.fill(0);
  const sx=WEAR_RES/core.W,sz=WEAR_RES/core.H;
  for(let i=0;i<occupied.length;i++)if(occupied[i]){
   const p=core.coords(i),cx=(p.x+.5)*sx,cy=(core.H-.5-p.z)*sz;
   const rx=sx*1.55,ry=sz*1.55;
   for(let y=Math.max(0,Math.floor(cy-ry));y<Math.min(WEAR_RES,Math.ceil(cy+ry));y++)
    for(let x=Math.max(0,Math.floor(cx-rx));x<Math.min(WEAR_RES,Math.ceil(cx+rx));x++){
     const d=Math.hypot((x+.5-cx)/sx,(y+.5-cy)/sz);
     const irregular=(noise((x+.5)/sx*3,(y+.5)/sz*3,191)-.5)*.28;
     const a=Math.round(205*(1-smooth((d+irregular-.45)/.94)));
     const j=y*WEAR_RES+x;if(a>wearMask[j])wearMask[j]=a;
    }
  }
  for(let j=0;j<wearMask.length;j++){
   const x=j%WEAR_RES,y=Math.floor(j/WEAR_RES),g=(hash(x,y,126)-.5)*19,i=j*4;
   const gravel=smooth((noise(x*.39,y*.39,192)-.48)/.36),patch=noise(x*.035,y*.035,193);
   wearPixels[i]=Math.round(111+gravel*30+patch*9+g);wearPixels[i+1]=Math.round(97+gravel*35+patch*8+g);wearPixels[i+2]=Math.round(76+gravel*42+patch*7+g);const wx=(x+.5)*core.W/WEAR_RES-.5,wz=core.H-.5-(y+.5)*core.H/WEAR_RES;wearPixels[i+3]=core.waterAt?.(core.idx(Math.round(wx),Math.round(wz)))?0:wearMask[j];
  }
  wearTexture.needsUpdate=true;
 }
 const defs={
  grass:[new T.ConeGeometry(1,1,3),0x748552],
  stone:[new T.DodecahedronGeometry(1,0),0x9e9b82],
  bush:[new T.IcosahedronGeometry(1,0),0x6b824b],
  trunk:[new T.CylinderGeometry(.6,1,1,5),0x76523a],
  crown:[new T.IcosahedronGeometry(1,0),0x527343],
  drygrass:[new T.ConeGeometry(1,1,3),0xb8a16a],
  gravel:[new T.DodecahedronGeometry(1,0),0xaca08a],
  leaf:[new T.DodecahedronGeometry(1,0),0x867544],
  log:[new T.BoxGeometry(1,1,1),0x795638],
  flower:[new T.IcosahedronGeometry(1,0),0xd8c884],
  stump:[new T.CylinderGeometry(.82,1,1,7),0x98714c]
 };
 const dummy=new T.Object3D(),shade=new T.Color(),batches={};
 for(const [group,tag,limit] of [[near,'near',1100],[mid,'mid',1100],[far,'far',1600]]){
  batches[tag]={};
  for(const [k,[geo,color]] of Object.entries(defs)){
   const mat=new T.MeshStandardMaterial({color,roughness:1,metalness:0});if(['crown','grass','drygrass','bush','flower'].includes(k))windMaterial(mat,k);const mesh=new T.InstancedMesh(geo,mat,limit);
   mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);batches[tag][k]=mesh;
  }
 }
 let current=null,sites=[],border=null,candidates=[],decorKey='',focusX=0,focusZ=0;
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
 function forestTree(tag,x,z,y,s,a,t){
  // Larger layered canopy, still using shared instanced meshes.
  const variant=Math.floor(hash(Math.round(x),Math.round(z),143)*3)%3;
  const tall=variant===0?1.18:variant===1?.91:1.04,wide=variant===1?1.16:.91;
  put(tag,'trunk',x,y+.55*s*tall,z,.12*s,1.1*s*tall,.12*s,a,t);
  for(let j=0;j<4;j++){
   const ang=a+j*2.4,rad=j===0?0:.23*s*wide;
   put(tag,'crown',x+Math.cos(ang)*rad,y+(1.15+j*.13)*s*tall,z+Math.sin(ang)*rad,.43*s*wide,.40*s*tall,.42*s*wide,ang,t*(.87+j*.04));
  }
 }
 function decor(tag,p,y){
  const {x,z,s,a,t,k}=p;
  if(k==='tree'){tree(tag,x,z,y,s,a,t);return}
  if(k==='forestTree'){forestTree(tag,x,z,y,s,a,t);return}
  if(k==='stump'){put(tag,'stump',x,y+.09*s,z,.12*s,.18*s,.12*s,a,t);return}
  if(k==='grass'||k==='drygrass'){for(let j=0;j<3;j++)put(tag,k,x+(j-1)*.075,y+.075*s,z+Math.sin(j*2)*.055,.042*s,.15*s*(1+j*.13),.045*s,a+j,t)}
  else if(k==='stone')put(tag,k,x,y+.065*s,z,.14*s,.075*s,.105*s,a,t);
  else if(k==='gravel'){for(let j=0;j<4;j++)put(tag,k,x+Math.cos(a+j*1.9)*.14*s,y+.028*s,z+Math.sin(a+j*1.9)*.14*s,.052*s,.037*s,.065*s,a+j,t)}
  else if(k==='leaf'){for(let j=0;j<3;j++)put(tag,k,x+Math.cos(a+j*2)*.12*s,y+.012,z+Math.sin(a+j*2)*.12*s,.075*s,.012,.045*s,a+j,t)}
  else if(k==='log')put(tag,k,x,y+.043*s,z,.38*s,.085*s,.09*s,a,t);
  else if(k==='flower'){put(tag,'grass',x,y+.07*s,z,.036*s,.14*s,.036*s,a,t);put(tag,k,x,y+.16*s,z,.048*s,.032*s,.048*s,a,t)}
  else put(tag,k,x,y+.10*s,z,.19*s,.14*s,.17*s,a,t);
 }
 function newMap(core){
  current=core;sites=sitesFor(core);focusX=focusZ=(core.W-1)/2;decorKey='';rebuildWater(core);
  // One continuous terrain mesh replaces the separate playable ground and border.
  if(border){root.remove(border);border.geometry.dispose();border.material.dispose()}border=borderMesh(core,sites);root.add(border);
  candidates=[];
  for(let i=0;i<core.grid.length;i++){
   const {x,z}=core.coords(i);if(core.land[i]!=null||core.waterAt?.(i))continue;
   let p=pickDecor(x,z,sites);if(nearWater(core,x,z,1)&&hash(x,z,251)<.36){const t=hash(x,z,252);p={k:t<.68?'grass':'stone',s:.65+hash(x,z,253)*.70,a:hash(x,z,254)*Math.PI*2,t:.79+hash(x,z,255)*.21};}if(!p)continue;
   candidates.push({...p,i,x:x+(hash(x,z,103)-.5)*.38,z:z+(hash(x,z,104)-.5)*.38});
  }
  reset('far');
  for(let z=-BORDER+1;z<core.H+BORDER;z+=2)for(let x=-BORDER+1;x<core.W+BORDER;x+=2){
   const d=outside(x,z,core.W,core.H);if(d<2||d>BORDER-3)continue;
   const p=pickDecor(x,z,sites,true);if(!p)continue;
   const px=x+(hash(x,z,112)-.5)*1.4,pz=z+(hash(x,z,113)-.5)*1.4;
   decor('far',{...p,x:px,z:pz},elevation(px,pz,core.W,core.H));
  }
  finish('far');
 }
 function sync(core){
  const changed=current!==core;if(changed)newMap(core);updateWear(core,changed);refreshDecor(core);}
 function refreshDecor(core){reset('near');reset('mid');
  const local=core.W>64?candidates.filter(p=>Math.abs(p.x-focusX)<33&&Math.abs(p.z-focusZ)<33).sort((a,b)=>(a.x-focusX)**2+(a.z-focusZ)**2-((b.x-focusX)**2+(b.z-focusZ)**2)):candidates;
  for(const p of local){
   if(core.grid[p.i]||core.land[p.i]!=null||core.waterAt?.(p.i))continue;
   const cell=core.coords(p.i);
   // Clear taller vegetation around adjacent structures as well.
   if(p.k==='tree'||p.k==='forestTree'||p.k==='bush'){
    let blocked=false;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const i=core.idx(cell.x+dx,cell.z+dz);if(i>=0&&core.grid[i])blocked=true;}
    if(blocked)continue;
   }
   decor(p.k==='tree'||p.k==='forestTree'?'mid':'near',p,GROUND_Y);
  }
  finish('near');finish('mid');
 }
 function update(distance,tool,focus){
  waterTime.value=windTime.value;
  if(current?.W>64&&focus){const x=Math.floor(focus.x/16)*16+8,z=Math.floor(focus.z/16)*16+8,key=x+':'+z;if(key!==decorKey&&distance<120){decorKey=key;focusX=x;focusZ=z;refreshDecor(current);}}
  const active=!['inspect','hand'].includes(tool);
  grid.visible=active&&distance<140;grid.material.opacity=.34;
  near.visible=distance<60;mid.visible=distance<120;
 }
 return {sync,update};
}
// Pure functions exported for deterministic geometry tests.
// Shared models for actual resource cells, kept distinct from ambient trees.
// Reuse geometry/material across map resets, and batch each part.
let woodAssets=null;
export function makeWoodDeposit(core,d,parent){
 if(!woodAssets)woodAssets={
  trunk:new T.CylinderGeometry(.65,1,1,7),crown:new T.IcosahedronGeometry(1,1),
  bark:new T.MeshStandardMaterial({color:0x785036,roughness:1}),
  leaves:windMaterial(new T.MeshStandardMaterial({color:0xffffff,roughness:1}),'crown')
 };
 const n=d.cells.length, trunks=new T.InstancedMesh(woodAssets.trunk,woodAssets.bark,n),
  crowns=new T.InstancedMesh(woodAssets.crown,woodAssets.leaves,n*5);
 const o=new T.Object3D(),c=new T.Color();
 const greens=[0x385e35,0x4d783e,0x60894a,0x456b39,0x729451];
 function stamp(mesh,i,x,y,z,sx,sy,sz,a){
  o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(sx,sy,sz);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
 }
 d.cells.forEach((id,i)=>{
  const p=core.coords(id),v=Math.floor(hash(p.x,p.z,151)*3)%3,a=hash(p.x,p.z,152)*Math.PI*2;
  const tall=(v===0?1.18:v===1?.94:1.05)*(.94+hash(p.x,p.z,153)*.20),
   wide=v===1?1.12:v===0?.84:1;
  const x=p.x+(hash(p.x,p.z,154)-.5)*.10,z=p.z+(hash(p.x,p.z,155)-.5)*.10;
  stamp(trunks,i,x,GROUND_Y+.63*tall,z,.13,1.26*tall,.13,a);
  for(let j=0;j<5;j++){
   const ang=a+j*2.4,rad=j===0?0:.25*wide;
   stamp(crowns,i*5+j,x+Math.cos(ang)*rad,GROUND_Y+(1.25+j*.15)*tall,z+Math.sin(ang)*rad,.43*wide,.40*tall,.42*wide,ang);
   c.setHex(greens[(j+v)%greens.length]);crowns.setColorAt(i*5+j,c);
  }
 });
 trunks.instanceMatrix.needsUpdate=true;crowns.instanceMatrix.needsUpdate=true;crowns.instanceColor.needsUpdate=true;
 trunks.computeBoundingSphere();crowns.computeBoundingSphere();parent.add(trunks,crowns);
}
export const environmentMath={hash,noise,colorAt,outside,elevation,sitesFor,habitat,pickDecor};
