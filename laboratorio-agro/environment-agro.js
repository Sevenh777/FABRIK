import {riverLevel} from './river-trial-001.js?v=001';
import {refineEarthMesh,adaptiveEarthMesh} from './fine-earth-mesh-001.js?v=004';
import {deformEarthMesh} from './earthworks-001.js?v=001';
import {createVillageScenery} from '../laboratorio-3d/village-scenery-001.js?v=010';
import * as T from 'three';
import {createForestRelic} from '../laboratorio-3d/forest-relic-001.js?v=001';
import {createEtherOfficeRuins} from '../laboratorio-3d/ether-office-ruins-001.js?v=002';
import {createEterSign} from '../laboratorio-3d/eter-sign-001.js?v=003';
import {createEterLab} from '../laboratorio-3d/eter-lab-001.js?v=001';
// Environment only. Game coordinates, build plane, land, deposits and saves remain untouched.
const GROUND_Y=0, RES=512;
const FOREST_RADIUS=9.5;
const windTime={value:0},windTrees={value:0},windSmall={value:0},soilDetail={value:.65};
// Shared presentation-only uniform, no vertex/height buffer changes.
const snowCover={value:0};
export function setSeasonalSnowCover(value){snowCover.value=Math.max(0,Math.min(1,Number(value)||0));}
function snowTopMaterial(mat,amount,vegetation=false){
 const original=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 mat.onBeforeCompile=function(shader,...args){
  original.call(this,shader,...args);shader.uniforms.fabrikSnowCover=snowCover;
  shader.vertexShader='uniform float fabrikSnowCover;\nvarying float vFabrikSnowTop;\nvarying float vFabrikSnowPatch;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vFabrikSnowTop=max(0.0,normal.y);vFabrikSnowPatch=1.0;
  if(fabrikSnowCover>0.001){
   vec4 snowLocal=vec4(position,1.0);
#ifdef USE_INSTANCING
   snowLocal=instanceMatrix*snowLocal;
#endif
   vec2 snowXZ=(modelMatrix*snowLocal).xz;
   vFabrikSnowPatch=0.77+0.23*sin(snowXZ.x*0.91+sin(snowXZ.y*0.64)*1.7);
  }`);
  shader.fragmentShader='uniform float fabrikSnowCover;\nvarying float vFabrikSnowTop;\nvarying float vFabrikSnowPatch;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
  if(fabrikSnowCover>0.001){
   float snowMix=fabrikSnowCover*${amount.toFixed(3)}*smoothstep(0.03,0.72,vFabrikSnowTop)*(0.65+0.35*vFabrikSnowPatch);
   ${vegetation?'snowMix*=smoothstep(0.005,0.085,diffuseColor.g-diffuseColor.r);':''}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.83,0.89,0.95),clamp(snowMix,0.0,0.95));
  }
  #include <alphatest_fragment>`);
 };
 mat.customProgramCacheKey=()=>cache+'-fabrik-snow-'+amount+'-'+vegetation;
 return mat;
}
let soilMicroTexture=null;
function microTexture(){if(soilMicroTexture)return soilMicroTexture;const n=128,data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const grain=hash(x,y,172),patch=noise(x/8,y/8,173),v=Math.round(128+(grain-.5)*32+(patch-.5)*24),i=(y*n+x)*4;data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;}const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return soilMicroTexture=t;}
function terrainDetailMaterial(mat){mat.onBeforeCompile=shader=>{shader.uniforms.fabrikSoil={value:microTexture()};shader.uniforms.fabrikSoilDetail=soilDetail;shader.vertexShader='varying vec2 vSoilXZ;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSoilXZ=position.xz;');shader.fragmentShader='uniform sampler2D fabrikSoil;\nuniform float fabrikSoilDetail;\nvarying vec2 vSoilXZ;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float soilFade=1.0-smoothstep(12.0,65.0,length(vViewPosition));
if(fabrikSoilDetail>0.01&&soilFade>0.001){float moss=texture2D(fabrikSoil,vSoilXZ*.039).r;float fine=texture2D(fabrikSoil,vSoilXZ*.72).r;float coarse=texture2D(fabrikSoil,vSoilXZ*.16+vec2(.31,.73)).r;diffuseColor.rgb*=1.0+((fine-.5)*1.05+(coarse-.5)*.92+(moss-.5)*1.4)*soilFade*fabrikSoilDetail;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.103,.05),smoothstep(.517,.573,moss+.22*(coarse-.5))*soilFade*.62);}`);};mat.customProgramCacheKey=()=> 'fabrik-soil-detail-v1';return mat;}
export function updateVegetationWind(time,quality,terrain=quality){
 windTime.value=time;soilDetail.value=({basic:0,balanced:.7,high:1,ultra:1.25})[terrain]||0;
 windTrees.value=({basic:0,balanced:.055,high:.085,ultra:.12})[quality]||0;
 windSmall.value=({basic:0,balanced:0,high:.10,ultra:.16})[quality]||0;
}
function windMaterial(mat,kind){
 const tree=kind==='crown'||kind==='branch', strength=tree?windTrees:windSmall;
 const weight=kind==='branch'?'smoothstep(1.15,3.2,position.y)':tree?'smoothstep(-.3,.85,position.y)':'smoothstep(-0.5,0.5,position.y)';
 mat.onBeforeCompile=shader=>{
  shader.uniforms.fabrikWindTime=windTime;shader.uniforms.fabrikWindStrength=strength;
  shader.vertexShader='uniform float fabrikWindTime;\nuniform float fabrikWindStrength;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 if(fabrikWindStrength>0.0){
#ifdef USE_INSTANCING
 vec3 windOrigin=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;
#else
 vec3 windOrigin=(modelMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;
#endif
 vec3 windPosition=windOrigin+transformed;
 float windDistance=length(cameraPosition-windPosition);
 float windFade=1.0-smoothstep(22.0,65.0,windDistance);
 float windPhase=dot(windPosition.xz,vec2(0.37,0.23));
 float windWave=sin(fabrikWindTime*1.35+windPhase)*0.68+sin(fabrikWindTime*2.1-windPhase*0.7)*0.32;
 float windWeight=${weight};
 transformed.x+=windWave*windWeight*fabrikWindStrength*windFade;
 transformed.z+=sin(fabrikWindTime*1.1+windPhase)*windWeight*fabrikWindStrength*windFade*0.45;
 }`);
 };
 mat.customProgramCacheKey=()=> 'fabrik-wind-v2-'+kind;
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
export function createEnvironment(scene,floor,grid,{agricultureClears=()=>false,sandboxTrees=null,treeHeight=()=>0,coverCleared=()=>false,onTreesExpired=()=>{},sandboxRoadPaint=null,sandboxBed=null,demolition=null,fineTerrain=false,movedStones=[]}={}){
 const root=new T.Group();root.name='decorative_environment';scene.add(root);
 const village=createVillageScenery(scene);
 const terrainMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});floor.material=terrainMat;floor.visible=false;
 const level=(x,z)=>riverLevel(current,x,z);
 const relic=createForestRelic(root);
 const etherRuins=createEtherOfficeRuins(root,environmentMath,windMaterial);
 const eterSign=createEterSign(root);
 const eterLab=createEterLab(root,{math:environmentMath,windMaterial});
 // Logical obstacles use the same deterministic samples and clearance as
 // the scenery. Visibility, wind and distance bands never change collisions.
 const obstacles=new Map();
 const stoneRecords=new Map(),stoneMoves=new Map(),stoneMeshes=new Map(),stoneHeld=new Set();
 if(Array.isArray(movedStones))for(const row of movedStones.slice(0,4096))if(Array.isArray(row)&&Number.isInteger(row[0])&&[row[1],row[2]].every(Number.isFinite))stoneMoves.set(row[0],{x:row[1],z:row[2]});
 function suppressStone(id){return stoneHeld.has(id)||stoneMoves.has(id);}

 function naturallyCleared(core,p,tree){
  if(sandboxTrees&&p.resource)return false;
  if(agricultureClears(core,p.id)||village.clears(p.id)||core.publicRoads?.clear[p.id]||core.grid[p.id]||core.land[p.id]!=null||relic.clears(p.i,p.j,tree)||etherRuins.clears(p.i,p.j)||eterSign.clears(p.i,p.j,tree)||eterLab.clears(p.i,p.j,tree))return true;
  if(tree)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   const i=core.idx(p.i+dx,p.j+dz);
   if(core.grid[i]||core.land[i]!=null)return true;
  }
  return false;
 }
 function cleared(core,p,tree){return (tree&&sandboxTrees?.isFallen(p.id))||naturallyCleared(core,p,tree);}
 function treePresent(p){return !naturallyCleared(current,p,true);}
 function registerStructures(core){
  if(!demolition)return;
  const villages=scene.getObjectByName('village_roads'),generic=villages?.children.filter(m=>m.isInstancedMesh&&!m.userData.terrain)??[];
  const labels=villages?.children.filter(m=>m.isSprite)??[];
  const regular=core.publicRoads.sites.filter(p=>p.id!==2&&p.id!==3);
  for(const site of core.publicRoads.sites){
   const k=regular.indexOf(site),model=site.id===2?scene.getObjectByName('ferrum_inc'):site.id===3?scene.getObjectByName('timber'):generic[k];
   if(!model)continue;
   const nodes=[model,...(site.id===2?[scene.getObjectByName('ferrum_apron')]:site.id===3?[]:[labels[k]])].filter(Boolean);
   demolition.register({id:'empresa:'+site.id,nodes,onDestroy(o){
    const plan=core.publicRoads;
    if(site.id===3){
     for(let i=0;i<core.grid.length;i++)if(core.grid[i]?.type==='lumberyard'||core.grid[i]?.type==='part')core.grid[i]=null;
     plan.timber=null;
    }
    if(k>=0&&site.build)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
     const i=core.idx(site.x+dx,site.z+4+dz);if(i>=0){plan.buildings[i]=0;if(!plan.mask[i])plan.clear[i]=0;}
    }
   }});
  }
  for(const name of ['forest_relic','ether_project_office_ruins','eter_sign','eter_lab_entrance']){
   const model=root.getObjectByName(name);
   if(!model||!model.visible)continue;
   demolition.register({id:name,nodes:[model],onDestroy(){
    // Release only the reservation associated with this landmark, not an
    // unrelated resource/company/road collision mask.
    const areas=core.publicRoads.protectedAreas??[];
    const area=areas.find(q=>Math.hypot(q.x-model.position.x,q.z-model.position.z)<2.2);
    if(area)for(let z=Math.ceil(area.z-area.r);z<=Math.floor(area.z+area.r);z++)for(let x=Math.ceil(area.x-area.r);x<=Math.floor(area.x+area.r);x++){
     if(!areas.some(q=>q!==area&&Math.abs(x-q.x)<=q.r&&Math.abs(z-q.z)<=q.r))core.protectedCells.delete(core.idx(x,z));
    }
   }});
  }
 }
 function blocksVehicle(x,z,r){
  if(demolition?.blocks(x,z,r))return true;

  if(!demolition&&village.blocks(x,z,r))return true;
  if(!demolition&&(relic.blocks(x,z)||relic.blocks(x-r,z)||relic.blocks(x+r,z)||relic.blocks(x,z-r)||relic.blocks(x,z+r)))return true;
  if(!demolition&&(eterSign.blocks(x,z)||eterSign.blocks(x-r,z)||eterSign.blocks(x+r,z)||eterSign.blocks(x,z-r)||eterSign.blocks(x,z+r)))return true;
  if(!demolition&&(eterLab.blocks(x,z)||eterLab.blocks(x-r,z)||eterLab.blocks(x+r,z)||eterLab.blocks(x,z-r)||eterLab.blocks(x,z+r)))return true;
  for(let j=Math.round(z)-1;j<=Math.round(z)+1;j++)for(let i=Math.round(x)-1;i<=Math.round(x)+1;i++){
   const p=obstacles.get(current.idx(i,j));
   if(p&&!(p.tree===false&&suppressStone(p.id))&&(x-p.x)**2+(z-p.z)**2<(p.r+r)**2&&!cleared(current,p,p.tree))return true;
  }
  return false;
 }
 const waterRoot=new T.Group();waterRoot.name='hydrology';root.add(waterRoot);
 const waterTime={value:0},waterDetail={value:1};
 const waterMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.26,metalness:.06,vertexColors:true});
 const bankMat=snowTopMaterial(terrainDetailMaterial(new T.MeshStandardMaterial({color:0xffffff,roughness:1,vertexColors:true})),.78);
 let waterField=null;
 waterMat.onBeforeCompile=shader=>{
  shader.uniforms.waterTime=waterTime;
  shader.uniforms.waterDetail=waterDetail;
  shader.vertexShader='varying vec2 vWaterXZ; varying float vWaterDepth; attribute float waterDepth;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWaterXZ=position.xz; vWaterDepth=waterDepth;');
  shader.fragmentShader='uniform float waterTime; uniform float waterDetail; varying vec2 vWaterXZ; varying float vWaterDepth;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(waterDetail>0.0){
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
   }
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   if(waterDetail>0.0){
   float waterFade=1.0-smoothstep(20.0,100.0,length(vViewPosition));
   vec2 q=vWaterXZ;
   vec3 ripple=vec3(cos(dot(q,vec2(4.8,1.6))-waterTime*2.0),0.0,cos(dot(q,vec2(-2.1,6.3))-waterTime*1.35));
   normal=normalize(normal+mat3(viewMatrix)*ripple*.105*waterFade*min(1.0,waterDetail+.35));
   }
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
  if(sandboxBed)return; // The same terrain mesh now forms the riverbed.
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
 // Strip zero-area triangles at cone tips once, including in older Three builds.
 function trimmedCone(...args){
  const g=new T.ConeGeometry(...args),p=g.attributes.position,idx=g.index.array,keep=[];
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<idx.length;i+=3){
   a.fromBufferAttribute(p,idx[i]);b.fromBufferAttribute(p,idx[i+1]);c.fromBufferAttribute(p,idx[i+2]);
   if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-12)keep.push(idx[i],idx[i+1],idx[i+2]);
  }
  g.clearGroups();g.setIndex(keep);return g;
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
   part(trimmedCone(.61,1.35,6).translate(0,1.18,0),0x285a43);
   part(trimmedCone(.46,1.29,5).translate(0,1.81,0),0x427955);
  }else{
   part(new T.IcosahedronGeometry(.66,0).scale(1,.98,.91).translate(0,1.29,0),0x598342);
   part(new T.OctahedronGeometry(.46).translate(.17,1.63,.06),0x79a04b);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
 }
 // One reusable vertex-coloured mesh per near species. All dimensions in local units.
 function specimen(kind){
  const vertices=[],colors=[],color=new T.Color();
  function add(g,tint,variation=.1){
   const p=g.attributes.position,index=g.index;
   color.setHex(tint);
   for(let i=0;i<(index?index.count:p.count);i++){
    const k=index?index.getX(i):i,x=p.getX(k),y=p.getY(k),z=p.getZ(k);
    const bark=tint===0x66442d||tint===0x76543a;
    const tone=(bark?.94+.16*Math.sin(73*x+31*z):1)+variation*(Math.sin(4*x+6*y+2*z)*.42+Math.min(1,y*.75)-.55);
    vertices.push(x,y,z);colors.push(color.r*tone,color.g*tone,color.b*tone);
   }
   g.dispose();
  }
  function limb(a,b,r,t,tint){
   const p=new T.Vector3(...a),q=new T.Vector3(...b),axis=q.clone().sub(p);
   const g=new T.CylinderGeometry(t,r,axis.length(),r>.055?7:4,1,true);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
   add(g.translate(...p.lerp(q,.5).toArray()),tint,.35);
  }
  function clump(x,y,z,r,h,tint,seed){
   const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i),v=1+.17*Math.sin(a*7+b*4+c*3+seed);
    p.setXYZ(i,a*v,b*v,c*v);
   }
   add(g.rotateY(seed).scale(r,h,r*.89).translate(x,y,z),tint,.37);
  }
  if(kind<2){
   limb([0,-.1,0],[.025,.77,-.02],.103,.067,0x66442d);
   limb([.025,.74,-.02],[-.044,1.78,.05],.068,.022,0x76543a);
   for(let j=0;j<4;j++){
    const a=j*1.57+.37;
    limb([0,.21,0],[.25*Math.sin(a),-.03,.25*Math.cos(a)],.061,.024,0x573b27);
   }
  }
  if(kind===0){
   // Drooping, staggered boughs with a scalloped hem, narrowing towards the leader.
   for(let j=0;j<5;j++){
    const r=.62-j*.087,y=.86+j*.27,offset=j*2.4;
    const g=trimmedCone(r,.71-j*.036,10,1,false),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x);
     if(x*x+z*z<.001)continue;
     const f=.89+.17*Math.sin(a*5+1.3)+.09*Math.cos(a*3+j);
     p.setXYZ(i,x*f,p.getY(i)-.13*(f-.6)+.047*Math.sin(a*3+j),z*f);
    }
    add(g.rotateY(offset).translate(-j*.013,y+.28,j*.009),[0x214b3b,0x2b6048,0x346d4c,0x487c4e,0x679048][j],.24);
   }
   for(let j=0;j<6;j++){
    const a=j*2.4;
    limb([.02,.75+j*.072,0],[.39*Math.sin(a),.86+j*.076,.39*Math.cos(a)],.032,.012,0x58432e);
   }
   // Low hanging sprays break the otherwise straight silhouette of each skirt.
   for(let j=0;j<9;j++){
    const a=j*2.4,r=.46-.026*j;
    const sprig=trimmedCone(.19,.43,5,1,true).rotateZ(.46).translate(r,.93+j*.122,0).rotateY(a);
    add(sprig,[0x275741,0x316344,0x3c714b][j%3],.23);
   }
  }else if(kind===1){
   for(let j=0;j<6;j++){
    const a=j*2.4,x=Math.cos(a)*.34,z=Math.sin(a)*.34,y=1.26+.085*j;
    limb([.015,.77+j*.095,0],[x,y,z],.046,.015,0x71482d);
    clump(x,y+.075,z,.41-j*.018,.33+.04*(j%3),[0x3f6b36,0x507836,0x5d883e,0x709444,0x68923e,0x89a748][j],a);
   }
   clump(-.04,1.86,.05,.41,.37,0x84a84a,1);
  }else if(kind===2){
   for(let i=0;i<5;i++)clump(Math.cos(i*2.4)*.51,i*.14-.29,Math.sin(i*2.4)*.51,.68,.66,[0x718746,0xa8b662,0xcddc87,0xe1eb9c,0xedffb1][i],i);
  }else if(kind===3){
   for(let i=0;i<10;i++){
    const a=i*2.4,w=.026+.018*Math.cos(i),h=.21+.24*hash(i,0,9),x=Math.cos(a),z=Math.sin(a),r=.06+.12*hash(i,7,9);
    const blade=new T.BufferGeometry();
    blade.setAttribute('position',new T.Float32BufferAttribute([x*r-z*w,0,z*r+x*w,x*r+z*w,0,z*r-x*w,x*(r+.08),h*.68,z*(r+.08),x*(r+.23),h,z*(r+.23)],3));
    blade.setIndex([0,1,2,0,2,3]);add(blade,i%3?0xd5e48b:0xffefb5,.65);
   }
   for(let i=0;i<3;i++)add(new T.OctahedronGeometry(.075).scale(1,.075,.45).rotateY(i*1.2).translate(.24*Math.sin(i*4),.011,.21*Math.cos(i*4)),0xb48a56);
  }else {
   clump(0,0,0,1.09,.97,0xf1eee1,1.1);
   clump(.79,-.15,.37,.54,.56,0xb6b19f,2.7);
   clump(-.73,-.12,.45,.36,.41,0xe3daca,.19);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
 }
 const tuft=new T.BufferGeometry();
 tuft.setAttribute('position',new T.Float32BufferAttribute([-.15,0,0,.04,0,0,-.23,.32,0,0,0,-.09,0,0,.1,.04,.48,0,.01,0,.06,.19,0,.06,.26,.29,.06],3));tuft.computeVertexNormals();
 const trees=snowTopMaterial(windMaterial(new T.MeshStandardMaterial({vertexColors:true,flatShading:true}),'crown'),.85,true);
 const leaf=snowTopMaterial(windMaterial(new T.MeshLambertMaterial({side:T.DoubleSide}),'grass'),.32,true);
 const rock=new T.MeshStandardMaterial({roughness:1,flatShading:true});
 const shapes=[treeShape(true),treeShape(false),new T.IcosahedronGeometry(1,0),tuft,new T.OctahedronGeometry(1)];
 const farLeaves=snowTopMaterial(new T.MeshLambertMaterial({color:0x48743d}),.78,true);
 const distant=new T.OctahedronGeometry(.68).scale(1,1.58,1).translate(0,1.14,0);
 const skyline=trimmedCone(.70,2.06,5,1,true).translate(0,1.08,0);
 const ground=snowTopMaterial(terrainDetailMaterial(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1})),.98);
 const dummy=new T.Object3D(),shade=new T.Color(),chunks=[];
 let current,sites;
 function buildChunk(core,X,Z){
  const pos=[],colors=[],idx=[],rgb=new T.Color(),c=[0,0,0],groups=[[],[],[],[],[]];
  const w=core.W,h=core.H;
  const nx=X<0||X>=w?8:32,nz=Z<0||Z>=h?8:32;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const x=X+i*32/nx-.5,z=Z+j*32/nz-.5,y=elevation(x,z,w,h)+(sandboxBed?sandboxBed(x,z):0);
   pos.push(x,y,z);colorAt(x,z,sites,c);
   rgb.setRGB(clamp(c[0]/255),clamp(c[1]/255),clamp(c[2]/255),T.SRGBColorSpace);
   if(y>5)rgb.lerp(shade.setHex(0x77796c),smooth((y-5)/10));
   else if(nearWater(core,x,z,1))rgb.lerp(shade.setHex(0xab9468),.48);
   colors.push(rgb.r,rgb.g,rgb.b);
   if(i===nx||j===nz||(!sandboxBed&&core.waterAt(core.idx(x+.5,z+.5))))continue;
   const a=j*(nx+1)+i,b=a+1,l=a+nx+1;idx.push(a,l,b,b,l,l+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const group=new T.Group(),land=new T.Mesh(g,ground);land.name='continuous_terrain';land.receiveShadow=true;group.add(land);
  const bounds=new T.Box3().setFromBufferAttribute(g.attributes.position);bounds.expandByScalar(5);
  const chunk={group,land,bounds,batches:[],X,Z};chunks.push(chunk);
  if(outside(X+16,Z+16,w,h)>55)return;
  for(let j=Z;j<Z+32;j++)for(let i=X;i<X+32;i++){
   const id=core.idx(i,j);if(core.land[id]!=null){
    if(sandboxTrees&&core.deposits[core.land[id]]?.k==='wood'){
     const sx=1.14,sy=1.72,sz=1.14,x=i,z=j;
     dummy.position.set(x,0,z);dummy.rotation.set(0,hash(i,j,152)*6.28,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
     const color=new T.Color(0x526e51);
     groups[0].push({id,i,j,resource:true,m:dummy.matrix.clone(),color});
     sandboxTrees.register({id,i,j,resource:true,x,z,r:.16,sx,sy,sz,type:0,tint:color.getHex()});
    }
    continue;
   }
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
    if(wet&&!sandboxBed)y=waterField(x,z)<.59?-.07:level(x,z)-.06;
   }else if(!bank&&u<(.06+.24*edge+.42*smooth((patch-.37)/.48))*(id<0?.47:1)){
    type=v<.4?0:1;tint=v>.81?0xcae6a0:v<.22?0xabd3bd:v>.56?0xffedb7:0xffffff;
    sx*=1+.34*edge;sy*=1+.54*edge;
    if(v>.81){sx*=.54;sy*=1.52;}
    sz=sx;
   }else if(v<.18){type=2;tint=0x698d40;sx*=.39;sy*=.32;sz*=.34;y+=sy*.52;}
   else if(v<.73){type=3;tint=bank?0x97ae56:0x90a34c;sy*=bank?1.3:.7;}
   else continue;
   dummy.position.set(x,y,z);dummy.rotation.set(0,hash(i,j,407)*6.28,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
   shade.setHex(tint).multiplyScalar(.68+hash(i,j,408)*.54);
   if(id>=0&&(type<2||type===4&&sx>.24))obstacles.set(id,{id,i,j,x,z,tree:type<2,r:type<2?.095*sx:.45*sx});
   groups[type].push({id,i,j,m:dummy.matrix.clone(),color:shade.clone()});
   if(sandboxTrees&&id>=0&&type===4)stoneRecords.set(id,{id,i,j,x,z,y,sx,sy,sz,yaw:dummy.rotation.y,tint:shade.getHex()});
   if(id>=0&&type<2&&sandboxTrees)sandboxTrees.register({id,i,j,x,z,r:.095*sx,sx,sy,sz,type,tint:shade.getHex()});
  }
  groups.forEach((items,k)=>{
   if(!items.length)return;
   const mesh=new T.InstancedMesh(shapes[k],rock,items.length);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   chunk.batches.push({mesh,items,k,band:new Uint8Array(items.length)});
  });
 }
 function refresh(chunk,core){
  for(const {mesh,items,k} of chunk.batches){
   let n=0;
   for(const p of items){
    if(k===4&&suppressStone(p.id)||cleared(core,p,k<2)||(sandboxTrees&&(k===2||k===3)&&p.id>=0&&coverCleared(p.m.elements[12],p.m.elements[14])))continue;
    // Every surviving plant/rock follows the same surface, even on
    // fractional terrain changes. Cuts also remove the low cover.
    if(sandboxTrees&&p.id>=0){
     dummy.matrix.copy(p.m);dummy.matrix.elements[13]+=treeHeight(p.m.elements[12],p.m.elements[14]);
     mesh.setMatrixAt(n,dummy.matrix);
    }else mesh.setMatrixAt(n,p.m);
    mesh.setColorAt(n++,p.color);
   }
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
   mesh.boundingSphere=chunk.sphere;
  }
 }
 // Split each cached sector into distance bands only when the view crosses a
 // two-cell boundary or changes visible sectors. Keep per-frame traversal short.
 const pools=[],totals=new Uint32Array(12);
 const closeLeaf=snowTopMaterial(windMaterial(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'grass'),.32,true);
 const detailRock=new T.MeshStandardMaterial({roughness:1,flatShading:true,vertexColors:true});
 const looseStoneMaterial=new T.MeshStandardMaterial({flatShading:true,roughness:1});
 function stoneMesh(q){
  let m=stoneMeshes.get(q.id);if(!m){m=new T.Mesh(shapes[4],looseStoneMaterial.clone());m.material.color.setHex(q.tint);m.scale.set(q.sx,q.sy,q.sz);m.rotation.y=q.yaw;root.add(m);stoneMeshes.set(q.id,m);}return m;
 }
 function stonePose(q){const at=stoneMoves.get(q.id)??q;return {x:at.x,z:at.z,y:treeHeight(at.x,at.z)+(stoneMoves.has(q.id)?q.sy:q.y)};}
 let stoneRevision=0;
 function movedStoneObstacles(x,z,r){
  const out=[];for(const [id,p] of stoneMoves){if(stoneHeld.has(id))continue;
   const q=stoneRecords.get(id);if(!q||Math.hypot(x-p.x,z-p.z)>r+Math.max(q.sx,q.sz))continue;
   const a={x:p.x,y:treeHeight(p.x,p.z)+q.sy,z:p.z};out.push({id:'stone:'+id,a,b:a,radius:Math.max(q.sy,Math.min(q.sx,q.sz))});
  }return out;
 }
 function drawMovedStones(){for(const [id] of stoneMoves){const q=stoneRecords.get(id);if(!q||stoneHeld.has(id))continue;const m=stoneMesh(q),a=stonePose(q);m.position.set(a.x,a.y,a.z);}}
 function nearbyStones(x,z,r){
  const out=[],seen=new Set();
  function add(q){if(!q||seen.has(q.id)||stoneHeld.has(q.id)||!stoneMoves.has(q.id)&&naturallyCleared(current,q,false))return;seen.add(q.id);const p=stonePose(q);if(Math.hypot(p.x-x,p.z-z)<=r)out.push({...q,...p});}
  for(let j=Math.floor(z-r);j<=Math.ceil(z+r);j++)for(let i=Math.floor(x-r);i<=Math.ceil(x+r);i++)add(stoneRecords.get(current.idx(i,j)));
  for(const [id,p] of stoneMoves)if(Math.hypot(p.x-x,p.z-z)<=r)add(stoneRecords.get(id));
  return out;
 }
 function takeStone(id){const q=stoneRecords.get(id);if(!q||stoneHeld.has(id))return null;const m=stoneMesh(q),a=stonePose(q);m.position.set(a.x,a.y,a.z);stoneHeld.add(id);stoneRevision++;refreshAgricultureStone(q);return m;}
 function refreshAgricultureStone(q){for(const ch of chunks)if(ch.X<=q.i&&ch.X+32>q.i&&ch.Z<=q.j&&ch.Z+32>q.j){ch.dirty=true;dirty=true;}}
 function dropStone(id,x,z){const q=stoneRecords.get(id);if(!q||!stoneHeld.has(id)||current.idx(Math.round(x),Math.round(z))<0)return false;stoneMoves.set(id,{x,z});stoneHeld.delete(id);stoneRevision++;const m=stoneMesh(q),a=stonePose(q);m.position.set(a.x,a.y,a.z);return true;}
 function treeCarryModel(q,upright){const m=new T.InstancedMesh(models[q.type+6],fallMaterial,1);dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(q.sx,q.sy,q.sz);dummy.updateMatrix();m.setMatrixAt(0,dummy.matrix);m.setColorAt(0,shade.setHex(q.tint));const g=new T.Group();g.add(m);root.add(g);g.position.set(q.x,treeHeight(q.x,q.z)+(upright?0:.18*q.sx),q.z);g.rotation.set(upright?0:Math.PI/2,q.yaw,0,'YXZ');return g;}
 const contact=new T.MeshBasicMaterial({color:0x17251a,transparent:true,opacity:.61,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 contact.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 patchUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npatchUV=uv*2.0-1.0;');
  s.fragmentShader='varying vec2 patchUV;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat r2=dot(patchUV,patchUV);diffuseColor.a*=max(0.0,1.0-r2)/(1.0+6.0*r2);');
 };
 const contactPlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const models=[...shapes,distant,specimen(0),specimen(1),specimen(2),specimen(3),specimen(4),contactPlane];
 const finishes=[trees,trees,leaf,leaf,rock,farLeaves,trees,trees,closeLeaf,closeLeaf,detailRock,contact];
 function pool(k,n){
  const old=pools[k];if(old&&old.instanceMatrix.count>=n)return old;
  if(old){old.removeFromParent();old.dispose();}
  const m=new T.InstancedMesh(models[k],finishes[k],Math.max(64,2**Math.ceil(Math.log2(n))));
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if(k!==11){m.setColorAt(0,shade);m.instanceColor.setUsage(T.DynamicDrawUsage);}
  if([2,3,8,9].includes(k))m.userData.groundCover=true;
  m.frustumCulled=false;m.castShadow=k===6||k===7;m.receiveShadow=k!==11&&k!==5;
  m.count=0;root.add(m);return pools[k]=m;
 }
 let dirty=true,fx=Infinity,fz=Infinity,closeRange=0,midRange=0,farRange=0;
 let treesDensity=1,grassDensity=1,reach=1,contacts=true,groundView=false;
 function configure(options,hideVegetation=false){
  const t=hideVegetation?0:options.trees,g=hideVegetation?0:options.grass;
  waterDetail.value=options.water?1:0;
  if(t!==treesDensity||g!==grassDensity||reach!==options.reach||contacts!==options.contact){
   treesDensity=t;grassDensity=g;reach=options.reach;contacts=options.contact;dirty=true;
  }
 }
 const heading=new T.Vector3();
 let viewX=0,viewZ=0,cone=-1;
 let sight=null,sightKey='';
 function setVehicleSight(eye,target){
  const key=eye&&target?[eye.x,eye.y,eye.z,target.x,target.y,target.z].map(n=>Math.round(n*2)).join(':'):'';
  if(key===sightKey)return;
  sightKey=key;dirty=true;
  if(!key){sight=null;return;}
  const dx=target.x-eye.x,dz=target.z-eye.z;
  sight={x:eye.x,y:eye.y,z:eye.z,dx,dz,dy:target.y-eye.y,span:dx*dx+dz*dz};
 }
 function obscuresSight(a,i,k){
  if(!sight||sight.span<.01||k>2)return false;
  const x=a[i+12]-sight.x,z=a[i+14]-sight.z;
  if(Math.abs(x)>11||Math.abs(z)>11)return false;
  const t=clamp((x*sight.dx+z*sight.dz)/sight.span);
  const radius=Math.hypot(a[i],a[i+2])*(k<2?.79:1.15)+.23;
  const pointY=sight.y+sight.dy*t;
  const maxY=a[i+13]+Math.abs(a[i+5])*(k<2?2.45:1.32);
  return pointY<=maxY+.24&&(x-t*sight.dx)**2+(z-t*sight.dz)**2<radius*radius;
 }
 function upload(){
  totals.fill(0);
  for(const ch of chunks)if(ch.state)for(const b of ch.batches){
   const src=b.mesh,a=src.instanceMatrix.array,k=b.k;
   for(let i=0;i<src.count;i++){
    const dx=a[i*16+12]-fx,dz=a[i*16+14]-fz,d=dx*dx+dz*dz;
    // Stable sampling across camera movement and LOD changes. Scenery with
    // collision remains visible within riding/walking distance.
    const density=k<2?treesDensity:grassDensity;
    if(k<4&&density<1&&!(k<2&&groundView&&d<18**2)&&
       (density===0||hash(Math.round(a[i*16+12]),Math.round(a[i*16+14]),409)>=density)){
     b.band[i]=255;continue;
    }
    // Retain nearby shadow casters behind the viewer. Pad the cone for turns.
    const hidden=cone>=0&&d>100&&dx*viewX+dz*viewZ<Math.sqrt(d)*cone-4;
    const band=hidden||obscuresSight(a,i*16,k)?255:d<closeRange?k+6:d<midRange?k:d<farRange&&k<2?5:255;
    b.band[i]=band;
    if(band===255)continue;
    totals[band]++;
    if(contacts&&k<3&&d<midRange&&a[i*16+13]>=0&&ch.X>=0&&ch.Z>=0&&ch.X<current.W&&ch.Z<current.H)totals[11]++;
   }
  }
  for(let k=0;k<12;k++){
   const m=pool(k,totals[k]);m.count=0;m.visible=totals[k]>0;
  }
  for(const ch of chunks)if(ch.state)for(const b of ch.batches){
   const src=b.mesh,a=src.instanceMatrix.array,c=src.instanceColor?.array;
   for(let i=0;i<src.count;i++){
    const band=b.band[i];if(band===255)continue;
    const m=pools[band],to=m.count++,off=i*16,mat=m.instanceMatrix.array,tint=m.instanceColor.array;
    for(let j=0;j<16;j++)mat[to*16+j]=a[off+j];
    for(let j=0;j<3;j++)tint[to*3+j]=c[i*3+j];
    if(contacts&&b.k<3&&band!==5&&a[off+13]>=0&&ch.X>=0&&ch.Z>=0&&ch.X<current.W&&ch.Z<current.H){
     const r=Math.hypot(a[off],a[off+2])*(b.k===2?3.2:2.25),o=pools[11];
     dummy.position.set(a[off+12],.009,a[off+14]);dummy.rotation.set(0,0,0);dummy.scale.set(r,1,r);dummy.updateMatrix();
     o.setMatrixAt(o.count++,dummy.matrix);
    }
   }
  }
  for(const m of pools)if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
  dirty=false;
 }
 function sync(core){
  relic.sync(core);
  etherRuins.sync(core);
  eterSign.sync(core);
  eterLab.sync(core);
  village.sync(core);
  if(current!==core){
   registerStructures(core);
   // The Sandbox draws public roads as part of the editable terrain, not
   // overlapping fixed road meshes that would hang over excavations.
   if(sandboxTrees)for(const m of scene.getObjectByName('village_roads')?.children??[])if(m.userData.terrain)m.visible=false;
  }
  core.fleet?.collision.setScenery(blocksVehicle);
  dirty=true;
  const changed=current!==core;
  if(changed){
   for(const ch of chunks){ch.group.removeFromParent();if(ch.water)for(const m of ch.group.children)if(m.name==="water_surface"||m.name==="river_bank")m.geometry.dispose();ch.land.geometry.dispose();for(const b of ch.batches)b.mesh.dispose();}
   obstacles.clear();chunks.length=0;current=core;sites=sitesFor(core);rebuildWater(core);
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
 const fallenPools=[];let fallClock=0,fallCount=-1,fallX=Infinity,fallZ=Infinity,fallDensity=-1;
 const fallMaterial=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});
 const roadTone=new T.Color(0x9d8061);
 function recolorRoad(ch,plot){
  if(!sandboxRoadPaint||!ch.earthColors)return;
  const g=ch.land.geometry,pos=g.attributes.position,col=g.attributes.color;
  const base=ch.earthColors;
  function paint(i){
   const x=pos.getX(i),z=pos.getZ(i),h=pos.getY(i),off=i*3,f=.82+.18*hash(x,z,451),alpha=sandboxRoadPaint(x,z)*.95;
   const disturbed=ch.earthBaseHeights?clamp(Math.abs(h-ch.earthBaseHeights[i])/.13):+(h!==0);
   shade.setRGB(lerp(base[off],.31*f,disturbed),lerp(base[off+1],.16*f,disturbed),lerp(base[off+2],.072*f,disturbed));
   shade.lerp(roadTone,alpha);col.setXYZ(i,shade.r,shade.g,shade.b);
  }
  if(ch.adaptive)ch.adaptive.visit(plot,1,paint);
  else for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i);
   if(x<plot.x-1.5||x>plot.x+plot.width+.5||z<plot.z-1.5||z>plot.z+plot.depth+.5)continue;
   paint(i);
  }
  // Road colors on a fine chunk use the same local vertex span as geometry.
  if(ch.adaptive){let lo=Infinity,hi=-1;ch.adaptive.visit(plot,1,i=>{lo=Math.min(lo,i);hi=Math.max(hi,i);});if(hi>=lo)col.addUpdateRange?.(lo*3,(hi-lo+1)*3);}
  col.needsUpdate=true;
 }
 function paintSandboxRoads(plot){
  if(!sandboxRoadPaint||!current)return;
  for(const ch of chunks){
   if(ch.X<0||ch.Z<0||ch.X>=current.W||ch.Z>=current.H||ch.X-.5>plot.x+plot.width+1||ch.X+31.5<plot.x-1||ch.Z-.5>plot.z+plot.depth+1||ch.Z+31.5<plot.z-1)continue;
   ch.earthColors??=ch.land.geometry.attributes.color.array.slice();
   recolorRoad(ch,plot);
  }
 }
 function updateFallen(focus,dt){
  if(!sandboxTrees)return;
  const moving=sandboxTrees.active.size>0;const expired=sandboxTrees.tick(dt??0);if(expired.length)onTreesExpired(expired);
  fallClock+=dt??0;
  const x=Math.round(focus.x/2),z=Math.round(focus.z/2);
  if(!moving&&fallCount===sandboxTrees.revision&&x===fallX&&z===fallZ&&fallDensity===treesDensity&&fallClock<.5)return;
  fallClock=0;fallCount=sandboxTrees.revision;fallX=x;fallZ=z;fallDensity=treesDensity;
  // Query local map cells, not the entire forest or past destruction history.
  const lists=[[],[]],radius=36;
  for(const q of sandboxTrees.query(focus.x,focus.z,radius)){
   if(treesDensity>0&&(q.x-focus.x)**2+(q.z-focus.z)**2<radius*radius)lists[q.type].push(q);
  }
  for(let k=0;k<2;k++){
   let mesh=fallenPools[k],n=lists[k].length;
   if(!mesh||mesh.instanceMatrix.count<n){
    if(mesh){mesh.removeFromParent();mesh.dispose();}
    mesh=new T.InstancedMesh(models[k+6],fallMaterial,Math.max(16,2**Math.ceil(Math.log2(Math.max(1,n)))));
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;root.add(mesh);fallenPools[k]=mesh;
   }
   mesh.count=n;mesh.visible=n>0;
   for(let i=0;i<n;i++){
    const q=lists[k][i],a=Math.min(1,q.age/1.15)**2*Math.PI/2;
    const dx=Math.sin(q.yaw),dz=Math.cos(q.yaw),y=treeHeight(q.x,q.z);
    const end=treeHeight(q.x+dx*q.length,q.z+dz*q.length);
    const slope=Math.atan2(end-y,q.length);
    dummy.position.set(q.x,y+Math.sin(a)*(.18*q.sx),q.z);
    dummy.rotation.set(Math.min(Math.PI/2+.3,a-slope*Math.sin(a)),q.yaw,0,'YXZ');
    dummy.scale.set(q.sx,q.sy,q.sz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,shade.setHex(q.tint));
   }
   mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
 }
 function update(distance,tool,focus,frustum,camera,villageFrame){
  waterTime.value=windTime.value;grid.visible=tool!=='inspect'&&tool!=='hand'&&distance<140;grid.material.opacity=.34;
  if(!focus||!frustum)return;
  village.update(camera,frustum,villageFrame);
  if(camera){relic.update(camera,soilDetail.value,windTime.value);etherRuins.update(camera);eterSign.update(camera,soilDetail.value);eterLab.update(camera,soilDetail.value);}
  for(let i=0;i<chunks.length;i++){
   const ch=chunks[i],d=ch.bounds.distanceToPoint(focus);
   const visible=d<=Math.max(85,distance*1.45)&&(frustum.intersectsBox(ch.bounds)||d<14);
   if(visible&&!ch.group.parent)root.add(ch.group);
   if(!visible&&ch.group.parent)root.remove(ch.group);
   const state=visible&&d<=Math.max(66,distance)&&distance<=210?1:0;
   if(ch.state!==state){ch.state=state;dirty=true;}
   if(state&&ch.dirty){refresh(ch,current);ch.dirty=false;dirty=true;}
  }
  if(groundView!==(distance===0)){groundView=distance===0;dirty=true;}
  if(distance===0&&camera){
   camera.getWorldDirection(heading);
   const yaw=Math.atan2(heading.x,heading.z),q=Math.round(yaw*6)/6;
   const limit=Math.cos(Math.atan(camera.aspect*Math.tan(camera.fov*Math.PI/360))+.28);
   const next=limit<0||Math.abs(heading.y)>.42?-1:limit;
   if(viewX!==Math.sin(q)||viewZ!==Math.cos(q)||cone!==next){viewX=Math.sin(q);viewZ=Math.cos(q);cone=next;dirty=true;}
  }else if(cone!==-1){cone=-1;dirty=true;}
  const x=Math.round(focus.x/2)*2,z=Math.round(focus.z/2)*2;
  const close=distance>39?0:distance>18?64:soilDetail.value<.5?49:soilDetail.value<1?81:121;
  const mid=(distance>65?0:distance>39?27**2:22**2)*reach**2;
  const far=(distance>90?138**2:distance>45?88**2:67**2)*reach**2;
  if(x!==fx||z!==fz||closeRange!==close||midRange!==mid||farRange!==far){
   fx=x;fz=z;closeRange=close;midRange=mid;farRange=far;dirty=true;
  }
  if(dirty)upload();
  updateFallen(focus,villageFrame?.dt);drawMovedStones();
  pools[5].geometry=distance>82?skyline:distant;
 }
 return {sync,update,configure,setVehicleSight,treePresent,nearbyStones,takeStone,dropStone,treeCarryModel,movedStoneObstacles,get stoneRevision(){return stoneRevision;},stoneSnapshot:()=>[...stoneMoves].map(([id,p])=>[id,p.x,p.z]),groundCoverAt(i){
  if(!current||i<0)return null;const p=current.coords(i),ch=chunks.find(c=>c.X===32*Math.floor(p.x/32)&&c.Z===32*Math.floor(p.z/32));
  for(const b of ch?.batches??[])if(b.k===2||b.k===3){const item=b.items.find(t=>t.id===i);if(item)return {x:item.m.elements[12],z:item.m.elements[14],visible:!cleared(current,item,false)&&!(sandboxTrees&&coverCleared(item.m.elements[12],item.m.elements[14]))};}return null;
 },agricultureBlocked(i,x,z){
   return demolition?demolition.blocks(x,z,.71):village.clears(i)||village.blocks(x,z,.71)||relic.clears(x,z,true)||etherRuins.clears(x,z)||eterSign.clears(x,z,true)||eterLab.clears(x,z);
  },updateEarthworks(plot,height){
   if(!current||!plot)return;
   for(const ch of chunks){
    if(ch.X<0||ch.Z<0||ch.X>=current.W||ch.Z>=current.H||
        ch.X-.5>plot.x+plot.width-.5||ch.X+31.5<plot.x-.5||
        ch.Z-.5>plot.z+plot.depth-.5||ch.Z+31.5<plot.z-.5)continue;
    let g=ch.land.geometry,area=plot;
    if(fineTerrain&&!ch.fine){
     // Promote only once. Interpolation preserves every existing shared edge;
     // both neighboring chunks are updated for edits on a sector boundary.
     if(ch.earthColors)g.setAttribute('color',new T.BufferAttribute(ch.earthColors,3));
     const refined=refineEarthMesh(g);
     ch.land.geometry=refined;g.dispose();g=refined;ch.fine=true;
     ch.earthColors=g.attributes.color.array.slice();ch.earthBaseHeights=Float32Array.from({length:g.attributes.position.count},(_,i)=>g.attributes.position.getY(i));ch.adaptive=adaptiveEarthMesh(g);
     area={x:ch.X,z:ch.Z,width:32,depth:32};
    }
    ch.earthColors??=g.attributes.color.array.slice();
    if(ch.adaptive){
     const pos=g.attributes.position,col=g.attributes.color,base=ch.earthColors;
     let min=Infinity,max=-Infinity;
     const changed=ch.adaptive.update(area,height,base,()=>.5,(i,x,z,h)=>{
      min=Math.min(min,h);max=Math.max(max,h);
      const j=i*3,f=.82+.18*hash(x,z,451),disturbed=clamp(Math.abs(h-ch.earthBaseHeights[i])/.13);col.setXYZ(i,lerp(base[j],.31*f,disturbed),lerp(base[j+1],.16*f,disturbed),lerp(base[j+2],.072*f,disturbed));
     });
     if(changed){ch.bounds.min.y=Math.min(ch.bounds.min.y,min-5);ch.bounds.max.y=Math.max(ch.bounds.max.y,max+5);}
    }else{deformEarthMesh(g,area,height,ch.earthColors,(x,z)=>hash(x,z,451));ch.bounds.setFromBufferAttribute(g.attributes.position).expandByScalar(5);}
    recolorRoad(ch,area);
   }
  },updateRiverBanks(plot,height){
   if(!current||!plot)return;
   for(const ch of chunks){
    if(!ch.water||ch.X-.5>plot.x+plot.width-.5||ch.X+31.5<plot.x-.5||
       ch.Z-.5>plot.z+plot.depth-.5||ch.Z+31.5<plot.z-.5)continue;
    for(const mesh of ch.group.children){
     if(mesh.name!=='river_bank')continue;
     const g=mesh.geometry,p=g.attributes.position,base=mesh.userData.originalBankY??=
      Float32Array.from({length:p.count},(_,i)=>p.getY(i));
     let changed=false;
     for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      if(x<plot.x-.5||x>plot.x+plot.width-.5||z<plot.z-.5||z>plot.z+plot.depth-.5)continue;
      const y=base[i]+height(x,z);
      if(Math.abs(p.getY(i)-y)>1e-5){p.setY(i,y);changed=true;}
     }
     if(changed){p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();}
    }
   }
  },paintSandboxRoads,refreshAgriculture(plot){
   if(!current)return;
   for(const ch of chunks)if(ch.batches.length&&ch.X<plot.x+plot.width&&ch.X+32>plot.x&&ch.Z<plot.z+plot.depth&&ch.Z+32>plot.z){ch.dirty=true;dirty=true;}
  },blocksCamera:(x,z)=>demolition?demolition.blocks(x,z,.17):village.blocks(x,z,.17)||relic.blocks(x,z)||eterSign.blocks(x,z)||eterLab.blocks(x,z),walkableOutside:(x,z)=>eterLab.walkable(x,z),eterLab,waterMaterial:waterMat,
  setWearShadows(on){if(wearMesh)wearMesh.receiveShadow=on;}
 };
}
// Pure functions exported for deterministic geometry tests.
// Shared models for actual resource cells, kept distinct from ambient trees.
// Reuse geometry/material across map resets, and batch each part.
// Visual identity of a wood resource: tall dark pines that rise above the
// ambient trees. Same low-poly, flat-shaded detail as the other tree species. Visual only.
let woodAssets=null;
export function makeWoodDeposit(core,d,parent){
 if(!woodAssets)woodAssets={
  trunk:new T.CylinderGeometry(.09,.13,1,5),crown:new T.ConeGeometry(1,1,6),
  bark:new T.MeshStandardMaterial({color:0x3f2b1e,roughness:1}),
  leaves:windMaterial(new T.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true}),'crown')
 };
 const tiers=4,n=d.cells.length, trunks=new T.InstancedMesh(woodAssets.trunk,woodAssets.bark,n),
  crowns=new T.InstancedMesh(woodAssets.crown,woodAssets.leaves,n*tiers);
 const o=new T.Object3D(),c=new T.Color();
 const darks=[0x163426,0x1f4131,0x12291e,0x2a4d3a];
 // Tier bases and heights in units of the tree's height scale (bottom to top).
 const baseY=[.6,1.55,2.45,3.25],heightY=[2.0,1.7,1.4,1.12],radius=[.86,.68,.5,.32];
 function stamp(mesh,i,x,y,z,sx,sy,sz,a){
  o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(sx,sy,sz);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
 }
 d.cells.forEach((id,i)=>{
  const p=core.coords(id),v=Math.floor(hash(p.x,p.z,151)*3)%3,a=hash(p.x,p.z,152)*Math.PI*2;
  const tall=(v===0?1.1:v===1?.92:1.02)*(.94+hash(p.x,p.z,153)*.20),
   wide=v===1?1.05:v===0?.85:.95;
  const x=p.x+(hash(p.x,p.z,154)-.5)*.10,z=p.z+(hash(p.x,p.z,155)-.5)*.10;
  stamp(trunks,i,x,GROUND_Y+.9*tall,z,.9,1.8*tall,.9,a);
  for(let j=0;j<tiers;j++){
   // Cone is centred on its origin, so place its centre at base + half height.
   const h=heightY[j]*tall,r=radius[j]*wide;
   stamp(crowns,i*tiers+j,x,GROUND_Y+baseY[j]*tall+h/2,z,r,h,r,a+j*.5);
   c.setHex(darks[(j+v)%darks.length]);crowns.setColorAt(i*tiers+j,c);
  }
 });
 trunks.instanceMatrix.needsUpdate=true;crowns.instanceMatrix.needsUpdate=true;crowns.instanceColor.needsUpdate=true;
 trunks.receiveShadow=crowns.receiveShadow=trunks.castShadow=crowns.castShadow=true;trunks.computeBoundingSphere();crowns.computeBoundingSphere();parent.add(trunks,crowns);
}
export const environmentMath={hash,noise,colorAt,outside,elevation,sitesFor,habitat,pickDecor};
