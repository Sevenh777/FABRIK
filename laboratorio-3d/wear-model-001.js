// Desgaste visível: ferrugem, chapas soltas, rasgos e parafusos caídos sobre os modelos existentes.
// Os modelos não são alterados. Os pontos são achados uma vez por modelo, por raios sobre as partes
// fixas, e cada tipo de detalhe usa uma só malha instanciada para a fábrica inteira.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Estágios pela integridade: novos detalhes se somam aos anteriores.
export const wearStages=Object.freeze([
 {below:.85,rust:3,plate:0,gash:0,debris:0,size:.75},
 {below:.65,rust:7,plate:0,gash:1,debris:0,size:.9},
 {below:.45,rust:11,plate:1,gash:3,debris:0,size:1},
 {below:.25,rust:15,plate:3,gash:4,debris:2,size:1.15},
 {below:.1,rust:20,plate:5,gash:7,debris:4,size:1.35},
].map(Object.freeze));
export const wearStage=h=>wearStages.findLastIndex(s=>h<s.below);
const NEAR=46,FAR=95,LIMIT={rust:14000,plate:3000,gash:4000,debris:2500};

function random(seed){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/2**32;};}
const hashText=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261);

// Pontos de fixação em uma superfície: posição, normal e o raio livre em volta.
export function findSpots(root,fixed,seed,count=26){
 root.updateMatrixWorld(true);
 const box=new THREE.Box3(),part=new THREE.Box3();
 for(const o of fixed){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box.union(part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));}
 if(box.isEmpty())return [];
 const rnd=random(seed),ray=new THREE.Raycaster(),spots=[],size=box.getSize(new THREE.Vector3());
 const from=new THREE.Vector3(),dir=new THREE.Vector3(),normal=new THREE.Vector3(),u=new THREE.Vector3(),v=new THREE.Vector3(),turn=new THREE.Matrix3();
 const hit=(x,y,z)=>{ray.set(from.set(x,y,z),dir);return ray.intersectObjects(fixed,false)[0];};
 for(let n=0;n<count*3&&spots.length<count;n++){
  const face=n%5,a=rnd(),b=rnd();let x,y,z; // quatro lados e o topo
  if(face===4){dir.set(0,-1,0);x=box.min.x+size.x*a;z=box.min.z+size.z*b;y=box.max.y+1;}
  else{
   dir.set([1,-1,0,0][face],0,[0,0,1,-1][face]);
   x=dir.x?(dir.x>0?box.min.x-1:box.max.x+1):box.min.x+size.x*a;z=dir.z?(dir.z>0?box.min.z-1:box.max.z+1):box.min.z+size.z*a;
   y=box.min.y+size.y*(.06+.9*b*b); // mais perto da base, onde a ferrugem começa
  }
  const h=hit(x,y,z);if(!h?.face||h.point.y<.07)continue;
  normal.copy(h.face.normal).applyMatrix3(turn.getNormalMatrix(h.object.matrixWorld)).normalize();if(normal.dot(dir)>0)normal.negate();
  if(-normal.dot(dir)<.8)continue;
  // Reduz o detalhe até caber: nada fica para fora da borda da peça.
  u.set(dir.y?1:Math.abs(dir.z),0,dir.y?0:Math.abs(dir.x));v.crossVectors(dir,u);
  const point=h.point.clone();let free=0;
  for(const r of [.17,.11,.065]){
   if([[1,1],[1,-1],[-1,1],[-1,-1]].every(([s,t])=>{
    const q=hit(x+(u.x*s+v.x*t)*r*.75,y+(u.y*s+v.y*t)*r*.75,z+(u.z*s+v.z*t)*r*.75);
    return q&&Math.abs(q.distance-h.distance)<r*.35;})){free=r;break;}
  }
  if(free)spots.push({p:point,n:normal.clone(),r:free,spin:rnd()*Math.PI*2});
 }
 return spots;
}
function rustTexture(){
 const size=64,data=new Uint8Array(size*size*4),rnd=random(41),lobes=Array.from({length:9},()=>[rnd()*6.28,.2+rnd()*.32,.1+rnd()*.22]);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size*2-1,v=(y+.5)/size*2-1,k=(y*size+x)*4;
  let d=1-Math.hypot(u,v)/.55;
  for(const [a,r,s] of lobes)d=Math.max(d,1-Math.hypot(u-Math.cos(a)*r*1.3,v-Math.sin(a)*r*1.3)/(s*1.6));
  const grain=rnd(),edge=Math.max(0,1-Math.hypot(u,v)**4),tone=.55+.45*grain;
  data[k]=205*tone;data[k+1]=(92+34*grain)*tone;data[k+2]=38*tone;
  data[k+3]=255*Math.min(1,Math.max(0,(d+grain*.35-.18)*2.4))*Math.min(1,edge*2.2);
 }
 const t=new THREE.DataTexture(data,size,size);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
// Chapa empenada e meio solta, com dois parafusos. Normal em +Z.
function plateGeometry(){
 const sheet=new THREE.BoxGeometry(1.5,1.1,.07,3,2,1),p=sheet.attributes.position;
 for(let n=0;n<p.count;n++){const x=p.getX(n),y=p.getY(n);p.setZ(n,p.getZ(n)+.12+(x>.2?(x-.2)*.42:0)+(y>.2&&x>0?.12:0));}
 const bolts=[-.32,.32].map(y=>new THREE.CylinderGeometry(.09,.09,.12,6).rotateX(Math.PI/2).translate(-.58,y,.19));
 const g=mergeGeometries([sheet,...bolts].map(o=>o.toNonIndexed()));g.computeVertexNormals();return g;
}
// Rasgo: fenda escura entre dois lábios de metal dobrado.
function gashGeometry(){
 const slot=new THREE.BoxGeometry(1.5,.16,.03).translate(0,0,.02);
 const lips=[1,-1].map(s=>new THREE.BoxGeometry(1.3,.08,.05).rotateX(s*.7).translate(0,s*.13,.06));
 return mergeGeometries([slot,...lips].map(o=>o.toNonIndexed()));
}
function debrisGeometry(){
 const bolt=new THREE.CylinderGeometry(.05,.05,.3,6).rotateZ(Math.PI/2).translate(0,.05,0),head=new THREE.CylinderGeometry(.1,.1,.07,6).rotateZ(Math.PI/2).translate(.16,.1,0);
 const chip=new THREE.BoxGeometry(.34,.03,.2).rotateY(.6).translate(-.2,.03,.3);
 return mergeGeometries([bolt,head,chip].map(o=>o.toNonIndexed()));
}
// model(i): {root,fixed} do modelo da máquina, só chamado uma vez por variante.
export function createWearOverlay(scene,{model}){
 const group=new THREE.Group();group.name='machine-wear';scene.add(group);
 const kinds={
  rust:{geometry:new THREE.PlaneGeometry(2,2),material:new THREE.MeshStandardMaterial({map:rustTexture(),transparent:true,depthWrite:false,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})},
  plate:{geometry:plateGeometry(),material:new THREE.MeshStandardMaterial({color:0xa08c7a,roughness:.85,metalness:.35})},
  gash:{geometry:gashGeometry(),material:new THREE.MeshStandardMaterial({color:0x1d1512,roughness:.95,metalness:.2})},
  debris:{geometry:debrisGeometry(),material:new THREE.MeshStandardMaterial({color:0x7a5b45,roughness:.8,metalness:.4})},
 };
 for(const k of Object.values(kinds)){k.mesh=null;k.list=[];}
 const variants=new Map(),up=new THREE.Vector3(0,0,1),matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),spin=new THREE.Quaternion(),pos=new THREE.Vector3(),scale=new THREE.Vector3();
 let key='',world=null,scanned=-1,stages=[],stagesKey='',rebuilds=0,sampled=false,pending=false;
 function spotsOf(core,i,m){
  const id=m.type+':'+m.dir+':'+!!m.flip;let v=variants.get(id);
  if(!v){
   // Uma variante nova por quadro: abrir uma fábrica toda gasta não trava a tela.
   if(sampled){pending=true;return [];}
   sampled=true;const {root,fixed}=model(i);v=findSpots(root,fixed,hashText(id));for(const s of v)s.p.sub(root.userData.wearOrigin);variants.set(id,v);}
  return v;
 }
 function push(kind,p,x,z,rotation,size,lift){
  const k=kinds[kind];if(k.list.length>=LIMIT[kind])return;
  pos.set(p.x+x,p.y,p.z+z);if(lift)pos.addScaledVector(lift,.004);
  k.list.push(matrix.compose(pos,rotation,scale.setScalar(size)).clone());
 }
 function fill(core,reach,target){
  sampled=pending=false;
  for(const k of Object.values(kinds))k.list.length=0;
  for(const [i,stage] of stages){
   const c=core.coords(i),d=Math.max(Math.abs(c.x-target.x),Math.abs(c.z-target.z));if(d>reach.far)continue;
   const m=core.grid[i],spots=spotsOf(core,i,m);if(!spots.length)continue;
   const s=wearStages[stage],start=Math.imul(i,2654435761)>>>0,near=d<=reach.near;
   // Cada máquina percorre os pontos numa ordem própria: iguais não envelhecem iguais.
   const pick=n=>spots[(start+n*7)%spots.length],used=(n,offset)=>pick(n+offset);
   for(let n=0;n<Math.min(near?s.rust:Math.ceil(s.rust/2),spots.length);n++){const a=pick(n);push('rust',a.p,c.x,c.z,q.setFromUnitVectors(up,a.n).multiply(spin.setFromAxisAngle(up,a.spin+start%7)),a.r*s.size,a.n);}
   if(!near)continue;
   for(let n=0;n<s.gash;n++){const a=used(n,3);push('gash',a.p,c.x,c.z,q.setFromUnitVectors(up,a.n).multiply(spin.setFromAxisAngle(up,a.spin*2)),Math.max(.09,a.r*.85),a.n);}
   for(let n=0;n<s.plate;n++){const a=used(n,11);push('plate',a.p,c.x,c.z,q.setFromUnitVectors(up,a.n).multiply(spin.setFromAxisAngle(up,(n%3-1)*.35)),Math.max(.1,a.r*.95),a.n);}
   if(s.debris){
    const wide=core.isWide(m.type)?1:0,rnd=random(start);
    for(let n=0;n<s.debris;n++){const edge=n%2?-.43:.43+wide,along=-.38+(.76+wide)*rnd();pos.set(n%4<2?along:edge,.012,n%4<2?edge:along);push('debris',pos.clone(),c.x,c.z,spin.setFromEuler(new THREE.Euler(0,rnd()*6.28,0)),.5);}
   }
  }
  for(const [name,k] of Object.entries(kinds)){
   const n=k.list.length;
   if(n&&(!k.mesh||k.mesh.instanceMatrix.count<n)){
    if(k.mesh){group.remove(k.mesh);k.mesh.dispose();}
    k.mesh=new THREE.InstancedMesh(k.geometry,k.material,Math.min(LIMIT[name],Math.ceil(n*1.5)));k.mesh.frustumCulled=false;k.mesh.receiveShadow=true;k.mesh.raycast=()=>{};group.add(k.mesh);
   }
   if(!k.mesh)continue;
   k.mesh.count=n;k.mesh.visible=n>0;k.list.forEach((a,j)=>k.mesh.setMatrixAt(j,a));k.mesh.instanceMatrix.needsUpdate=true;k.list.length=0;
  }
  rebuilds++;
 }
 return {
  group,
  // A fábrica mudou de forma ou uma máquina foi reparada: relê no próximo quadro.
  invalidate(){scanned=-1;key='';},
  // Chamado por quadro, mas só relê a condição a cada 10 s de jogo e só refaz as malhas quando um
  // estágio muda ou a câmera anda o bastante. detail: alcance da qualidade gráfica escolhida.
  sync(core,{target,distance,detail=1}){
   const slot=Math.floor(core.getClock()/25);
   if(world!==core||slot!==scanned){
    if(world!==core)variants.clear();
    world=core;scanned=slot;stages=[];
    for(const c of core.machineConditions()){if(c.integrity>=wearStages[0].below)break;stages.push([c.index,wearStage(c.integrity)]);}
    stages.sort((a,b)=>a[0]-b[0]);stagesKey=stages.join(';');
   }
   // Longe, os detalhes teriam menos de um pixel.
   const zoom=distance>160*detail?0:distance>70*detail?1:2,step=8,x=Math.round(target.x/step)*step,z=Math.round(target.z/step)*step;
   const next=!zoom||!stages.length?'':zoom+':'+x+':'+z+':'+detail+'|'+stagesKey;
   group.visible=!!next;if(!next||next===key)return;
   fill(core,{near:zoom===2?NEAR*detail:0,far:FAR*Math.max(.6,detail)},{x,z});key=pending?'':next;
  },
  stats:()=>({rebuilds,variants:variants.size,instances:Object.fromEntries(Object.entries(kinds).map(([n,k])=>[n,k.mesh?.count||0]))}),
 };
}
