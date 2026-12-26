// Sucata industrial: escolha dos pontos e modelo. As regras de coleta ficam no núcleo.
// Os pontos não ocupam o grid: não impedem construções nem têm colisão.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {scrapRules} from './economy-001.js?v=005';
import {forestSite} from './forest-relic-001.js?v=002';
import {chooseEtherOfficeSite} from './ether-office-site-001.js';
import {eterSignSite} from './eter-sign-001.js?v=003';
import {chooseEterLabSite} from './eter-lab-site-001.js?v=001';

const RING=8,SPACING=4;

// Ruínas do mapa e o raio que cada uma ocupa, com folga para cenário e pistas.
export function scrapRuins(core,math,station){
 return [[forestSite(core),8],[chooseEtherOfficeSite(core,math),10],[eterSignSite(core),6],
  [chooseEterLabSite(core,math),11],[station,27]].filter(([p])=>p).map(([p,r])=>({x:p.x,z:p.z,r}));
}
// Determinístico para um mesmo mapa. O save guarda os pontos: a escolha só acontece uma vez.
export function planScrap(core,math,ruins){
 const points=[],places=[],inside=(x,z)=>ruins.some(p=>Math.max(Math.abs(x-p.x),Math.abs(z-p.z))<=p.r);
 function pick(x0,z0,x1,z1,limit,seed){
  const spots=[];
  for(let z=Math.ceil(z0);z<=z1;z++)for(let x=Math.ceil(x0);x<=x1;x++)
   if(!inside(x,z)&&core.scrapSpotFree(x,z))spots.push({x,z,order:math.hash(x,z,seed)});
  spots.sort((a,b)=>a.order-b.order||a.z-b.z||a.x-b.x);
  let left=limit;
  for(const {x,z} of spots){
   if(!left)return;
   if(places.some(p=>Math.hypot(p.x-x,p.z-z)<SPACING))continue;
   const {minUnits:a,maxUnits:b}=scrapRules;
   places.push({x,z});left--;
   points.push([core.idx(x,z),a+Math.min(b-a,Math.floor(math.hash(x,z,seed+1)*(b-a+1)))]);
  }
 }
 ruins.forEach(({x,z,r},i)=>pick(x-r-RING,z-r-RING,x+r+RING,z+r+RING,scrapRules.pointsPerRuin,910+2*i));
 const edge=4,size=core.regionSize;
 for(const r of core.regions)pick(r.x+edge,r.z+edge,r.x+size-1-edge,r.z+size-1-edge,scrapRules.pointsPerRegion,940+2*r.id);
 return points;
}

// Uma única malha low-poly: chapa dobrada, viga, tubo, engrenagem e retalhos.
function scrapGeometry(){
 const parts=[],color=new T.Color();
 function add(g,hex,x,y,z,rx=0,ry=0,rz=0){
  if(g.index){const flat=g.toNonIndexed();g.dispose();g=flat;}
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  color.setHex(hex);
  g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:g.attributes.position.count},()=>color.toArray()).flat(),3));
  g.deleteAttribute('uv');parts.push(g);
 }
 const box=(w,h,d,...a)=>add(new T.BoxGeometry(w,h,d),...a);
 box(.52,.03,.36,0x8a4a2c,-.06,.07,.02,.12,.3,.10);
 box(.34,.03,.30,0x6d7980,.10,.17,-.06,-.35,-.5,.22);
 box(.66,.07,.09,0x59646b,.04,.13,.12,0,.55,.16);
 box(.12,.10,.14,0x9a6b35,-.24,.09,-.16,.2,.8,.1);
 add(new T.CylinderGeometry(.045,.045,.55,6),0xa65a35,-.02,.20,-.02,1.35,-.7,0);
 add(new T.CylinderGeometry(.13,.13,.05,8),0x96a2a8,.22,.10,.16,.9,.4,0);
 add(new T.CylinderGeometry(.05,.05,.055,6),0x2b3236,.22,.10,.16,.9,.4,0);
 const g=mergeGeometries(parts);for(const p of parts)p.dispose();
 return g;
}
export function createScrapView(scene,math){
 const geometry=scrapGeometry(),material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.78,metalness:.25});
 const pose=new T.Object3D(),center=new T.Vector3(),sphere=new T.Sphere(center,.42),hit=new T.Vector3();
 let mesh=null,core=null,key='',cells=[];
 function sync(next){
  const open=next.scrapPoints().map(p=>p.index),k=open.join();
  if(core===next&&key===k)return false;
  core=next;key=k;cells=open;
  if(mesh){mesh.removeFromParent();mesh.dispose();mesh=null;}
  if(!cells.length)return true;
  mesh=new T.InstancedMesh(geometry,material,cells.length);mesh.name='industrial_scrap';
  mesh.castShadow=mesh.receiveShadow=true;
  cells.forEach((i,j)=>{
   const {x,z}=core.coords(i);
   pose.position.set(x,0,z);pose.rotation.y=math.hash(x,z,960)*6.28;pose.scale.setScalar(1.05+.35*math.hash(x,z,961));
   pose.updateMatrix();mesh.setMatrixAt(j,pose.matrix);
  });
  mesh.computeBoundingSphere();scene.add(mesh);return true;
 }
 // Ponto sob a mira do Modo operacional, ao alcance do jogador.
 function aim(ray,position){
  let best=null,near=Infinity;
  for(const i of cells){
   const {x,z}=core.coords(i);
   if(Math.hypot(x-position.x,z-position.z)>scrapRules.reach)continue;
   center.set(x,.16,z);
   if(!ray.ray.intersectSphere(sphere,hit))continue;
   const d=ray.ray.origin.distanceTo(center);if(d<near){near=d;best={x,z};}
  }
  return best;
 }
 return {sync,aim};
}
