// The editable patch shares the world's 1-cell terrain triangles and leaves its outer vertices fixed.
export const EARTH_CAPACITY=6;
const UNIT=.082, LIMIT=8, RISE=5;
const ok=(message,extra={})=>({ok:true,message,...extra});
const no=message=>({ok:false,message});
const integer=Number.isInteger;
export const inWorks=(r,x,z)=>!!r&&x>=r.x-.5&&z>=r.z-.5&&x<r.x+r.width-.5&&z<r.z+r.depth-.5;
export function inspectWorks(world,r,blocked=()=>null){
 if(!r||![r.x,r.z,r.width,r.depth].every(integer)||r.width<4||r.depth<4||r.width>24||r.depth>24)
  return no('Escolha uma área de 4 × 4 até 24 × 24.');
 for(let z=r.z-1;z<=r.z+r.depth;z++)for(let x=r.x-1;x<=r.x+r.width;x++){
  const i=world.idx(x,z);
  if(i<0||world.publicRoads?.mask[i]||world.waterAt(i)||world.protectedCells?.has(i)||world.grid?.[i]||world.land?.[i]!=null||world.publicRoads?.buildings?.[i])
   return no('Deixe um espaço entre a obra e estradas, água, jazidas ou estruturas.');
  const reason=blocked(i,x,z);if(reason)return no(reason);
 }
 return ok('Área livre para terraplanagem.');
}
export function bucketCell(pose){
 return {x:Math.round(pose.x+Math.sin(pose.yaw)*1.74),z:Math.round(pose.z+Math.cos(pose.yaw)*1.74)};
}
export function chooseLoaderStand(world,yard,clear){
 if(!yard)return null;
 // Clear an approach on the south side of the stand; the tractor drives straight in.
 for(let r=4;r<=14;r++)for(const [a,b] of [[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,r],[r,-r],[-r,-r]]){
  const x=Math.round(yard.x+a),z=Math.round(yard.z+b);
  let free=true;
  for(let j=-2;j<=4&&free;j++)for(let i=-1;i<=1;i++){
   const px=x+i,pz=z+j,index=world.idx(px,pz);
   if(index<0||world.publicRoads?.mask[index]||world.waterAt(index)||world.land?.[index]!=null||
      world.protectedCells?.has(index)||world.grid?.[index]||world.publicRoads?.buildings?.[index]||!clear(index,px,pz)){free=false;break;}
  }
  if(free)return {x,z,yaw:Math.PI};
 }
 return null;
}
export function loaderAtStand(stand,p){
 if(!stand||Math.abs(p.speed??0)>.24)return false;
 return Math.hypot(stand.x-p.x,stand.z-p.z)<.85&&Math.cos(p.yaw-stand.yaw)>.87;
}
export function createEarthworks(world,raw=null){
 let area=null,values=null,amount=0,mounted=false,stand=null,revision=0;
 if(raw?.version===1){
  const r=raw.area;
  if(r&&[r.x,r.z,r.width,r.depth].every(integer)&&r.width>=4&&r.depth>=4&&r.width<=24&&r.depth<=24&&
    world.idx(r.x,r.z)>=0&&world.idx(r.x+r.width-1,r.z+r.depth-1)>=0&&Array.isArray(raw.vertices)&&raw.vertices.length===(r.width+1)*(r.depth+1)){
   const valid=raw.vertices.every((v,k)=>{
    const i=k%(r.width+1),j=Math.floor(k/(r.width+1));
    return integer(v)&&Math.abs(v)<=LIMIT&&((i===0||j===0||i===r.width||j===r.depth)?v===0:true);
   });
   const balance=raw.vertices.reduce((a,b)=>a+b,0);
   const cargo=raw.amount;
   if(valid&&integer(cargo)&&cargo>=0&&cargo<=EARTH_CAPACITY&&balance===-4*cargo){
    area={x:r.x,z:r.z,width:r.width,depth:r.depth};values=Int8Array.from(raw.vertices);amount=cargo;
   }
  }
  const pos=raw.stand;
  if(pos&&integer(pos.x)&&integer(pos.z)&&Number.isFinite(pos.yaw)&&world.idx(pos.x,pos.z)>=0)stand={x:pos.x,z:pos.z,yaw:pos.yaw};
  mounted=!!stand&&(raw.mounted===true||amount>0);
 }
 const idx=(i,j)=>j*(area.width+1)+i;
 function height(x,z){
  if(!inWorks(area,x,z))return 0;
  const vx=x-area.x+.5,vz=z-area.z+.5,i=Math.floor(vx),j=Math.floor(vz),s=vx-i,t=vz-j,k=idx(i,j),n=area.width+1;
  return UNIT*(s+t<=1?values[k]*(1-s-t)+values[k+1]*s+values[k+n]*t:values[k+n+1]*(s+t-1)+values[k+1]*(1-t)+values[k+n]*(1-s));
 }
 function change(p,d){
  if(!mounted)return no('Engate a pá no pátio primeiro.');
  if(d<0&&amount===EARTH_CAPACITY)return no('Concha cheia. Levante e descarregue em outra parte da obra.');
  if(d>0&&!amount)return no('A concha está vazia.');
  const {x,z}=bucketCell(p);
  if(!inWorks(area,x,z))return no('Posicione a ponta da concha dentro da área de teste.');
  const i=x-area.x,j=z-area.z;
  if(i<1||j<1||i>=area.width-1||j>=area.depth-1)return no('Deixe uma célula livre na borda da obra.');
  const a=idx(i,j),b=a+1,c=idx(i,j+1),e=c+1,changes=[a,b,c,e],n=area.width+1;
  for(const k of changes){
   const next=values[k]+d;
   if(Math.abs(next)>LIMIT||[k-1,k+1,k-n,k+n].some(s=>!changes.includes(s)&&Math.abs(next-values[s])>RISE))
    return no(d<0?'Este trecho chegou ao limite de corte. Mova a pá um pouco.':'Este trecho chegou ao limite de aterro. Mude o ponto de descarga.');
  }
  for(const k of changes)values[k]+=d;
  amount-=d;revision++;
  return ok(d<0?'Terra recolhida.':'Terra descarregada.',{patch:{x,z,width:1,depth:1}});
 }
 return {
  get area(){return area;},get amount(){return amount;},get mounted(){return mounted;},get stand(){return stand;},get revision(){return revision;},
  height,
  setStand(s){if(!stand)stand=s;},
  define(r,blocked){
   if(area)return no('Já existe uma área de teste nesta partida.');
   const test=inspectWorks(world,r,blocked);if(!test.ok)return test;
   area={x:r.x,z:r.z,width:r.width,depth:r.depth};values=new Int8Array((r.width+1)*(r.depth+1));return ok('Área de teste demarcada.');
  },
  hitch(p){
   if(!loaderAtStand(stand,p))return no('Pare no pátio, de frente para o engate da pá.');
   if(mounted&&amount)return no('Esvazie a concha antes de desengatar.');
   mounted=!mounted;return ok(mounted?'Pá engatada.':'Pá deixada no pátio.');
  },
  scoop:p=>change(p,-1),dump:p=>change(p,1),
  snapshot:()=>({version:1,area:area?{...area}:null,vertices:values?Array.from(values):null,amount,mounted,stand:stand?{...stand}:null})
 };
}


// Only affected terrain chunks call this. Position, colors and normals stay in the same GPU buffers.
export function deformEarthMesh(g,plot,height,base,grain=()=>.5){
 const pos=g.attributes.position,col=g.attributes.color;
 let changed=false;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i);
  if(x<plot.x-.5||x>plot.x+plot.width-.5||z<plot.z-.5||z>plot.z+plot.depth-.5)continue;
  const h=height(x,z);if(Math.abs(h-pos.getY(i))<.00001)continue;
  changed=true;pos.setY(i,h);
  const j=i*3;
  if(h===0)col.setXYZ(i,base[j],base[j+1],base[j+2]);
  else {const f=.82+.18*grain(x,z);col.setXYZ(i,.31*f,.16*f,.072*f);}
 }
 if(changed){pos.needsUpdate=col.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();}
 return changed;
}
