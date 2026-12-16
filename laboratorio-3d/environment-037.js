import * as T from 'three';
// Environment only. Game coordinates, build plane, land, deposits and saves remain untouched.
const GROUND_Y=0, RES=512;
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
const palette=[[60,96,58],[106,129,68],[142,126,82]];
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
 return smooth(d/16)*(noise(x*.065,z*.065,62)*6-1.8+smooth((d-9)/34)*(3+24*(1-Math.abs(2*noise(x*.032,z*.032,64)-1))**2)+noise(x*.15,z*.15,63));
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
  return lerp(a,b,tz);
 };
}
function shoreHeight(v){return v<.52?-.18*smooth((v-.10)/.42):-.18-.18*smooth((v-.52)/.35);}
function nearWater(core,x,z,radius=2){
 for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++)
  if(core.waterAt?.(core.idx(Math.round(x)+dx,Math.round(z)+dz)))return true;
 return false;
}
export function createEnvironment(scene,floor,grid){
 const root=new T.Group();root.name='decorative_environment';scene.add(root);
 const terrainMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});floor.material=terrainMat;floor.visible=false;
 const level=(x,z)=>-.13-.09*(x+z)/(current.W+current.H);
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
  // Sample twice per axis and clip the triangles at the water contour.
  // Sector meshes share the exact same scalar field, avoiding seams.
  const step=.5,threshold=.605,value=waterField=shorelineField(core);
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
   for(const p of poly){color.copy(shallow).lerp(deep,smooth((p[2]-threshold)/.35));a.pos.push(p[0],level(p[0],p[1]),p[1]);a.col.push(color.r,color.g,color.b);a.depth.push(Math.max(0,p[2]-threshold));}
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
    for(let vz=0;vz<2;vz++)for(let vx=0;vx<2;vx++){
     const px=x-.5+vx*step,pz=z-.5+vz*step;
     const pt=(u,v)=>{
      const f=value(u,v)+.13*(noise(u*.37,v*.37,123)-.5);
      // Keep shared dry edges flush. Clip water and bed against the same contour.
      const edge=(Math.abs(u-x)===.5&&!core.waterAt(core.idx(x+Math.sign(u-x),z)))||
       (Math.abs(v-z)===.5&&!core.waterAt(core.idx(x,z+Math.sign(v-z))))||
       (Math.abs(u-x)===.5&&Math.abs(v-z)===.5&&!core.waterAt(core.idx(x+Math.sign(u-x),z+Math.sign(v-z))));
      return [u,v,edge?threshold+level(u,v):Math.max(f,.32)];
     };
     const A=pt(px,pz),B=pt(px+step,pz),C=pt(px,pz+step),D=pt(px+step,pz+step);
     addTriangle(a,[A,C,B]);addTriangle(a,[B,C,D]);
     // A separate tessellated riverbed replaces the terrain within wet cells.
     if(core.waterAt(j)){
      const base=a.bankPos.length/3;
      for(const p of [A,B,C,D]){
       const f=p[2],edge=1-smooth((f-.38)/.35),grain=noise(p[0]*2.6,p[1]*2.6,233);
       color.setHex(0x535c48).lerp(bankSand,edge*.85).multiplyScalar(.88+grain*.22);
       const height=Math.min(0,level(p[0],p[1])+threshold-f);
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
 // Shared forms. Bake bark and foliage together so each species costs one draw per sector.
 function treeShape(pine){
  const pos=[],colors=[],c=new T.Color();
  function part(g,tint){
   const a=g.index?g.toNonIndexed():g;
   c.setHex(tint);
   for(let i=0;i<a.attributes.position.count;i++){
    const p=a.attributes.position;pos.push(p.getX(i),p.getY(i),p.getZ(i));colors.push(c.r,c.g,c.b);
   }
   a.dispose();if(a!==g)g.dispose();
  }
  part(new T.CylinderGeometry(.058,.097,1.1,4,1,true).translate(0,.4,0),0x765031);
  if(pine){
   part(new T.ConeGeometry(.61,1.35,6).translate(0,1.18,0),0x285a43);
   part(new T.ConeGeometry(.46,1.29,5).translate(0,1.81,0),0x427955);
  }else{
   part(new T.IcosahedronGeometry(.66,0).scale(1,.98,.91).translate(0,1.29,0),0x598342);
   part(new T.OctahedronGeometry(.46).translate(.17,1.63,.06),0x79a04b);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
 }
 const tuft=new T.BufferGeometry();
 tuft.setAttribute('position',new T.Float32BufferAttribute([-.15,0,0,.04,0,0,-.23,.32,0,0,0,-.09,0,0,.1,.04,.48,0,.01,0,.06,.19,0,.06,.26,.29,.06],3));tuft.computeVertexNormals();
 const trees=windMaterial(new T.MeshStandardMaterial({vertexColors:true,flatShading:true}),'crown');
 const leaf=windMaterial(new T.MeshLambertMaterial({side:T.DoubleSide}),'grass');
 const rock=new T.MeshStandardMaterial({roughness:1,flatShading:true});
 const shapes=[treeShape(true),treeShape(false),new T.IcosahedronGeometry(1,0),tuft,new T.OctahedronGeometry(1)];
 const farLeaves=new T.MeshLambertMaterial({color:0x48743d});
 const distant=new T.OctahedronGeometry(.68).scale(1,1.58,1).translate(0,1.14,0);
 const ground=terrainDetailMaterial(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));
 const dummy=new T.Object3D(),shade=new T.Color(),chunks=[];
 let current,sites;
 function buildChunk(core,X,Z){
  const pos=[],colors=[],idx=[],rgb=new T.Color(),c=[0,0,0],groups=[[],[],[],[],[]];
  const w=core.W,h=core.H;
  const nx=X<0||X>=w?8:32,nz=Z<0||Z>=h?8:32;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const x=X+i*32/nx-.5,z=Z+j*32/nz-.5,y=elevation(x,z,w,h);
   pos.push(x,y,z);colorAt(x,z,sites,c);
   rgb.setRGB(clamp(c[0]/255),clamp(c[1]/255),clamp(c[2]/255),T.SRGBColorSpace);
   if(y>5)rgb.lerp(shade.setHex(0x77796c),smooth((y-5)/10));
   else if(nearWater(core,x,z,1))rgb.lerp(shade.setHex(0xab9468),.48);
   colors.push(rgb.r,rgb.g,rgb.b);
   if(i===nx||j===nz||core.waterAt(core.idx(x+.5,z+.5)))continue;
   const a=j*(nx+1)+i,b=a+1,l=a+nx+1;idx.push(a,l,b,b,l,l+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const group=new T.Group(),land=new T.Mesh(g,ground);land.name='continuous_terrain';land.receiveShadow=true;group.add(land);
  const bounds=new T.Box3().setFromBufferAttribute(g.attributes.position);bounds.expandByScalar(5);
  const chunk={group,land,bounds,batches:[],X,Z};chunks.push(chunk);
  if(outside(X+16,Z+16,w,h)>55)return;
  for(let j=Z;j<Z+32;j++)for(let i=X;i<X+32;i++){
   const id=core.idx(i,j);if(core.land[id]!=null)continue;
   const x=i+(hash(i,j,401)-.5)*.68,z=j+(hash(i,j,402)-.5)*.68;
   const edge=1-smooth(Math.min(i,j,w-i,h-j)/23),patch=noise(x*.102,z*.102,403);
   const u=hash(i,j,404),v=hash(i,j,405),s=.65+.75*hash(i,j,406);
   const wet=core.waterAt(id),bank=nearWater(core,i,j,1);
   let type,tint,sx=s,sy=s,sz=s,y=0;
   // Match the actual triangle plane on coarse mountain slopes.
   if(id<0){
    const u=(x-X+.5)*nx/32,v=(z-Z+.5)*nz/32,a=Math.floor(u),b=Math.floor(v);
    const f=u-a,t=v-b,k=3*(a+b*(nx+1))+1,l=k+3*(nx+1);
    y=f+t<=1?pos[k]*(1-f-t)+pos[k+3]*f+pos[l]*t:pos[l+3]*(f+t-1)+pos[l]*(1-f)+pos[k+3]*(1-t);
   }
   if(wet||bank&&u<.39){
    if(wet&&u>(waterField(x,z)>.8?.066:.31))continue;
    type=4;tint=v<.5?0x868675:0x736e60;sx*=.14+.21*v;sy*=.1+.22*v;sz*=.21;
    if(wet)y=waterField(x,z)<.59?-.07:level(x,z)-.06;
   }else if(!bank&&u<(.055+.27*edge+.42*smooth((patch-.37)/.48))*(id<0?.47:1)){
    type=v<.4?0:1;tint=v>.81?0xc9e9a8:0xffffff;
    sx*=1+.34*edge;sy*=1+.54*edge;
    if(v>.81){sx*=.54;sy*=1.52;}
    sz=sx;
   }else if(v<.18){type=2;tint=0x60833d;sx*=.39;sy*=.32;sz*=.34;y+=sy*.52;}
   else if(v<.59){type=3;tint=bank?0x97ae56:0x879945;sy*=bank?1.3:.7;}
   else continue;
   dummy.position.set(x,y,z);dummy.rotation.set(0,hash(i,j,407)*6.28,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
   shade.setHex(tint).multiplyScalar(.68+hash(i,j,408)*.54);
   groups[type].push({id,i,j,m:dummy.matrix.clone(),color:shade.clone()});
  }
  groups.forEach((items,k)=>{
   if(!items.length)return;
   const mesh=new T.InstancedMesh(shapes[k],rock,items.length);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   chunk.batches.push({mesh,items,k});
  });
 }
 function refresh(chunk,core){
  for(const {mesh,items,k} of chunk.batches){
   let n=0;
   next:for(const p of items){
    if(core.grid[p.id]||core.land[p.id]!=null)continue;
    if(k<2)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
     const i=core.idx(p.i+dx,p.j+dz);
     if(core.grid[i]||core.land[i]!=null)continue next;
    }
    mesh.setMatrixAt(n,p.m);mesh.setColorAt(n++,p.color);
   }
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
   mesh.boundingSphere=chunk.sphere;
  }
 }
 // CPU sector buffers feed a small set of reusable GPU batches.
 const pools=[];
 function pool(k,n){
  const old=pools[k];if(old&&old.instanceMatrix.count>=n)return old;
  if(old){old.removeFromParent();old.dispose();}
  const m=new T.InstancedMesh(k===5?distant:shapes[k],k===5?farLeaves:k<2?trees:k===4?rock:leaf,Math.max(64,2**Math.ceil(Math.log2(n))));
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,shade);m.instanceColor.setUsage(T.DynamicDrawUsage);
  m.frustumCulled=false;m.castShadow=k<2;m.count=0;root.add(m);return pools[k]=m;
 }
 const totals=new Uint32Array(6);
 let dirty=true;
 function upload(){
  totals.fill(0);
  for(const ch of chunks)if(ch.state)for(const b of ch.batches){
   if(ch.state>1&&b.k>=2)continue;
   totals[ch.state>1?5:b.k]+=b.mesh.count;
  }
  for(let k=0;k<6;k++){
   const m=pool(k,totals[k]);m.count=0;m.visible=totals[k]>0;
  }
  for(const ch of chunks)if(ch.state)for(const b of ch.batches){
   const src=b.mesh;if(!src.count||ch.state>1&&b.k>=2)continue;
   const m=pools[ch.state>1?5:b.k];
   m.instanceMatrix.array.set(src.instanceMatrix.array.subarray(0,src.count*16),m.count*16);
   m.instanceColor.array.set(src.instanceColor.array.subarray(0,src.count*3),m.count*3);
   m.count+=src.count;
  }
  for(const m of pools)if(m.count)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  dirty=false;
 }
 function sync(core){
  dirty=true;
  const changed=current!==core;
  if(changed){
   for(const ch of chunks){ch.group.removeFromParent();if(ch.water)for(const m of ch.group.children)if(m.name==="water_surface"||m.name==="river_bank")m.geometry.dispose();ch.land.geometry.dispose();for(const b of ch.batches)b.mesh.dispose();}
   chunks.length=0;current=core;sites=sitesFor(core);rebuildWater(core);
   for(let z=-96;z<core.H+96;z+=32)for(let x=-96;x<core.W+96;x+=32)buildChunk(core,x,z);
   for(const ch of chunks)ch.sphere=ch.bounds.getBoundingSphere(new T.Sphere());
   for(const m of [...waterRoot.children]){
    const p=m.geometry.boundingSphere.center;
    const ch=chunks.find(q=>q.X===32*Math.floor((p.x+.5)/32)&&q.Z===32*Math.floor((p.z+.5)/32));
    if(ch){ch.group.add(m);ch.water=true;}
   }
  }
  updateWear(core,changed);
  for(const ch of chunks)if(ch.batches.length){
   if(!changed&&outside(ch.X+16,ch.Z+16,core.W,core.H)>17)continue;
   ch.dirty=true;
  }
 }
 // Stream cached sectors into the scene. Reuse buffers across pans and rotations.
 function update(distance,tool,focus,frustum){
  waterTime.value=windTime.value;grid.visible=tool!=='inspect'&&tool!=='hand'&&distance<140;grid.material.opacity=.34;
  if(!focus||!frustum)return;
  for(let i=0;i<chunks.length;i++){
   const ch=chunks[i],d=ch.bounds.distanceToPoint(focus);
   const visible=d<=Math.max(85,distance*1.45)&&frustum.intersectsBox(ch.bounds);
   if(visible&&!ch.group.parent)root.add(ch.group);
   if(!visible&&ch.group.parent)root.remove(ch.group);
   const state=!visible||d>66||distance>210?0:d>17||distance>44?2:1;
   if(ch.state!==state){ch.state=state;dirty=true;}
   if(state&&ch.dirty){refresh(ch,current);ch.dirty=false;dirty=true;}
  }
  if(dirty)upload();
 }
 return {sync,update};
}
// Pure functions exported for deterministic geometry tests.
// Shared models for actual resource cells, kept distinct from ambient trees.
// Reuse geometry/material across map resets, and batch each part.
let woodAssets=null;
export function makeWoodDeposit(core,d,parent){
 if(!woodAssets)woodAssets={
  trunk:new T.CylinderGeometry(.65,1,1,7),crown:new T.IcosahedronGeometry(1,0),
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
