import {AURORA_ID,AURORA_NAME,findAurora} from './aurora-site-001.js?v=001';
import {ATLAS_ID,ATLAS_NAME,findAtlas} from './atlas-site-001.js?v=001';
// Deterministic public road layout. Roads and scenery never write to the industrial grid.
import {NEXUS_ID,NEXUS_NAME,findNexus} from './nexus-site-001.js?v=001';
import {INFIN_ID,INFIN_NAME,findInfin} from './infin-site-001.js?v=001';
import {VERTICE_ID,VERTICE_NAME,findVertice} from './vertice-site-001.js?v=001';
import {FERRUM_ID,FERRUM_NAME} from './ferrum-site-001.js?v=002';
import {findTimber,previousTimberParking,TIMBER_REGION,TIMBER_NAME} from './timber-site-001.js?v=004';
import {planNewTimber} from './timber-development-001.js?v=001';
export const companySites={
 [ATLAS_ID]:[ATLAS_NAME,'átlas'],[FERRUM_ID]:[FERRUM_NAME,'siderurgia'],
 [TIMBER_REGION]:[TIMBER_NAME,'madeira'],[INFIN_ID]:[INFIN_NAME,'energia'],[AURORA_ID]:[AURORA_NAME,'aurora'],
 [NEXUS_ID]:[NEXUS_NAME,'petróleo'],[VERTICE_ID]:[VERTICE_NAME,'robótica']
};
const SIDE=192,N=SIDE**2;
const valid=i=>Number.isInteger(i)&&i>=0&&i<N;
const hash=(x,z)=>((Math.imul(x+112,374761393)^Math.imul(z+45,668265263))>>>0)%997/997;
function heap(){
 const a=[];
 return {add(i,n){let j=a.length;while(j&&a[(j-1)>>1][1]>n){a[j]=a[(j-1)>>1];j=(j-1)>>1;}a[j]=[i,n];},take(){
  const first=a[0],last=a.pop();if(a.length){let j=0;while(j*2+1<a.length){let k=j*2+1;if(k+1<a.length&&a[k+1][1]<a[k][1])k++;if(a[k][1]>=last[1])break;a[j]=a[k];j=k;}a[j]=last;}return first;
 },get size(){return a.length;}};
}
export function createVillageRoads(world,saved=null,protectedAreas=[],verticePose,infinPose,nexusPose,atlasPose,auroraPose){
 const {idx,coords,grid,land,waterAt,regions,fleet}=world;
 const all=new Uint8Array(N),blocked=new Uint8Array(N),buildings=new Uint8Array(N),clear=new Uint8Array(N);
 const pad=(mask,x,z,r)=>{for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const j=idx(x+dx,z+dz);if(j>=0)mask[j]=1;}};
 for(let i=0;i<N;i++)if(grid[i]||land[i]!=null){const {x,z}=coords(i);pad(blocked,x,z,1);}
 for(const v of fleet?.vehicles??[]){if(!Number.isFinite(v?.x)||!Number.isFinite(v?.z))continue;pad(blocked,Math.round(v.x),Math.round(v.z),1);}
 for(const q of protectedAreas)if(q)pad(blocked,Math.round(q.x),Math.round(q.z),q.r);
 const starts=(r)=>({x:r.x+32,z:r.z+32});
 const pick=(r,center,build)=>{let best=null,score=Infinity;
  for(let z=r.z+5;z<=r.z+55;z++)for(let x=r.x+5;x<=r.x+58;x++){
   const v=(x-center.x)**2+(z-center.z)**2+hash(x,z)*2;
   if(v>=score)continue;
   let ok=true;for(let dz=-4;dz<=(build?8:4)&&ok;dz++)for(let dx=-4;dx<=4;dx++){
    const i=idx(x+dx,z+dz);if(blocked[i]||waterAt(i)){ok=false;break;}
   }
   if(ok){best={id:r.id,x,z,build};score=v;}
  }
  return best;
 };
 let hub,sites,spine;
 const validPoint=q=>q&&Number.isInteger(q.x)&&Number.isInteger(q.z)&&valid(idx(q.x,q.z));
 if(saved!==null){
  if(saved?.version!==1||!validPoint(saved.hub)||!Array.isArray(saved.sites)||saved.sites.length>8||!Array.isArray(saved.spine)||saved.spine.length>N||!saved.spine.every(valid))throw Error('Mapa de estradas inválido.');
  const network=new Set(saved.spine),center=idx(saved.hub.x,saved.hub.z);
  if(network.size!==saved.spine.length||(network.size&&!network.has(center))||(!network.size&&saved.sites.some(p=>!p?.standalone)))throw Error('Traçado inválido.');
  const reached=new Set(),pending=network.size?[center]:[];
  while(pending.length){
   const i=pending.pop();if(reached.has(i)||!network.has(i))continue;
   reached.add(i);const {x,z}=coords(i);
   if(x<2||x>189||z<2||z>189)throw Error('Estrada fora do território.');
   pending.push(idx(x-1,z),idx(x+1,z),idx(x,z-1),idx(x,z+1));
  }
  if(reached.size!==network.size)throw Error('Traçado desconectado.');
  const seen=new Set();
  for(const q of saved.sites){
   const r=regions[q?.id];
   if(!validPoint(q)||!(Object.hasOwn(companySites,q.id)||q.id===1)||seen.has(q.id)||typeof q.build!=='boolean')throw Error('Sede inválida.');
   if(q.standalone){
    if(!q.build||!(q.id===NEXUS_ID&&q.nexus||q.id===ATLAS_ID&&q.atlas||q.id===AURORA_ID&&q.aurora))throw Error('Sede independente inválida.');
   }else if(!reached.has(idx(q.x,q.z))||q.x<r.x+5||q.x>r.x+58||q.z<r.z+5||q.z>r.z+55)throw Error('Acesso inválido.');
   seen.add(q.id);
  }
  hub=saved.hub;sites=saved.sites.filter(p=>p.id!==1);spine=saved.spine;
 }else{
  hub=pick(regions[4],{x:86,z:96},false);
  const yard=grid.findIndex(m=>m?.type==='lumberyard'),possible=[];
  for(const r of regions){
   // O ramal da região 1 conserva o traçado original perto da Ferrum, sem criar uma sede.
   if((r.id!==1&&!Object.hasOwn(companySites,r.id))||r.id===TIMBER_REGION&&world.placeTimber)continue;
   const near=starts(r),y=yard<0?null:coords(yard);
   const p=pick(r,r.id===3&&y?{x:y.x+8,z:y.z+2}:near,true);if(p)possible.push(p);
  }
  // World obstacles/river use a 3×3 lane footprint. Buildings are offset from the depot apron.
  for(const p of possible)if(p.build)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
   const i=idx(p.x+dx,p.z+4+dz);if(i>=0)pad(blocked,p.x+dx,p.z+4+dz,1);
  }
  // Planned location moves no structure. If no connector fits, omit that scenery rather than carve the save.
  sites=[];spine=[];
  if(!hub)return createVillageRoads(world,{version:1,hub:{x:95,z:95},sites,spine},protectedAreas,verticePose,infinPose,nexusPose,atlasPose,auroraPose);
  const center=idx(hub.x,hub.z);all[center]=1;spine.push(center);
  const todo=possible.sort((a,b)=>((a.x-hub.x)**2+(a.z-hub.z)**2)-((b.x-hub.x)**2+(b.z-hub.z)**2)||a.id-b.id);
  const wet=new Float32Array(N);
  for(let i=0;i<N;i++)if(!blocked[i]){const {x,z}=coords(i);let n=0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(waterAt(idx(x+dx,z+dz)))n++;wet[i]=n;}
  for(const p of todo){
   const start=idx(p.x,p.z),dist=new Float32Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),q=heap();
   dist[start]=0;q.add(start,0);let reached=-1;
   while(q.size){
    const [i,d]=q.take();if(d!==dist[i])continue;if(all[i]){reached=i;break;}
    const {x,z}=coords(i);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const nx=x+dx,nz=z+dz,j=idx(nx,nz);
     if(j<0||nx<2||nz<2||nx>189||nz>189||blocked[j])continue;
     const c=Math.fround(d+1+wet[j]*2.4+hash(nx,nz)*.58);
     if(c<dist[j]){dist[j]=c;prev[j]=i;q.add(j,c);}
    }
   }
   if(reached<0)continue;
   for(let i=prev[reached];i>=0;i=prev[i]){if(!all[i])spine.push(i);all[i]=1;}
   if(Object.hasOwn(companySites,p.id))sites.push(p);
  }
 }
 const mask=new Uint8Array(N);
 for(const i of spine){const {x,z}=coords(i);pad(mask,x,z,1);}
 for(const p of sites)if(p.build&&p.id!==FERRUM_ID&&p.id!==TIMBER_REGION&&p.id!==VERTICE_ID&&p.id!==INFIN_ID&&p.id!==NEXUS_ID&&p.id!==ATLAS_ID&&p.id!==AURORA_ID){
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const j=idx(p.x+dx,p.z+4+dz);if(j>=0)buildings[j]=1;}
  pad(clear,p.x,p.z+4,3);
 }
 if(saved===null&&world.placeTimber){
  const site=planNewTimber(world,{spine,mask,buildings,protectedAreas});
  if(site&&world.placeTimber(site.x,site.z)){
   const prior=new Set(spine);
   for(const i of site.route)if(!prior.has(i)){prior.add(i);spine.push(i);}
   for(const i of site.route){const q=coords(i);pad(mask,q.x,q.z,1);}
   sites.push({id:TIMBER_REGION,...site.gate,build:true,timber:{x:site.x,z:site.z,mirror:site.mirror,size:site.n}});
  }
 }
 for(let i=0;i<N;i++)if(mask[i])clear[i]=1;
 const plan={sites,mask,buildings,protectedAreas};
 const robotics=sites.find(p=>p.id===VERTICE_ID);
 const vertice=findVertice(world,plan,robotics,verticePose);
 if(vertice){
  const {x,z,turn}=vertice;
  robotics.vertice={x,z,turn};
  for(const i of vertice.lot)clear[i]=1;
 }
 const energy=sites.find(p=>p.id===INFIN_ID);
 const infin=findInfin(world,plan,energy,infinPose);
 if(infin){
  const {x,z,turn}=infin;
  energy.infin={x,z,turn};
  for(const i of infin.lot){
   const cell=coords(i);
   pad(clear,cell.x,cell.z,1);
  }
 }
 // A estação pode impedir o antigo acesso viário da sede 7. Nesse caso,
 // usar a porta como referência, sem acrescentar uma estrada sobre o save.
 const existing=sites.find(p=>p.id===NEXUS_ID);
 const petro=existing??{id:NEXUS_ID,build:true,standalone:true,...starts(regions[NEXUS_ID])};
 const nexus=findNexus(world,plan,petro,nexusPose);
 if(nexus){
  const {x,z,turn}=nexus;
  if(petro.standalone){
   if(existing&&!nexusPose&&(petro.x!==nexus.door.x||petro.z!==nexus.door.z))throw Error('Acesso inválido da NEXUS');
   Object.assign(petro,nexus.door);
   if(!existing)sites.push(petro);
  }
  petro.nexus={x,z,turn};
  for(const i of nexus.lot){
   const cell=coords(i);
   pad(clear,cell.x,cell.z,1);
  }
 }
 const original=sites.find(s=>s.id===ATLAS_ID);
 const builder=original??{id:ATLAS_ID,build:true,standalone:true,...starts(regions[ATLAS_ID])};
 const atlas=findAtlas(world,plan,builder,atlasPose);
 if(atlas){
  const {x,z,turn}=atlas;
  if(builder.standalone){
   if(original&&!atlasPose&&(builder.x!==atlas.door.x||builder.z!==atlas.door.z))throw Error('Acesso inválido da Atlas');
   Object.assign(builder,atlas.door);
   if(!original)sites.push(builder);
  }
  builder.atlas={x,z,turn};
  // Evitar copas entre a câmera de localização e os pontos de conexão.
  for(const {connect} of atlas.ports)pad(clear,connect.x,connect.z,3);
  for(const i of atlas.lot){
   const cell=coords(i);
   pad(clear,cell.x,cell.z,1);
  }
 }
 const oldStation=sites.find(s=>s.id===AURORA_ID);
 const station=oldStation??{id:AURORA_ID,build:true,standalone:true,...starts(regions[AURORA_ID])};
 const aurora=findAurora(world,plan,station,auroraPose);
 if(aurora){
  const {x,z,turn,gate,gap}=aurora;
  station.aurora={x,z,turn,gate,gap};
  if(station.standalone){
   Object.assign(station,aurora.door);
   if(!oldStation)sites.push(station);
  }
  for(const i of aurora.lot){
   const p=coords(i);pad(clear,p.x,p.z,1);
  }
 }
 const timber=findTimber(world,plan),parking=previousTimberParking(world,plan,timber);
 function allows(i){return mask[i]===1||!!aurora?.lot.has(i)||!!timber&&(timber.lot.has(i)||timber.approachSet.has(i))||!!parking?.has(i);}
 function closest(x,z){let at=-1,d=Infinity;for(const i of spine){const q=coords(i),n=(q.x-x)**2+(q.z-z)**2;if(n<d){at=i;d=n;}}return at<0?null:coords(at);}
 const companyPorts=[...(vertice?.ports??[]),...(infin?.ports??[]),...(nexus?.ports??[]),...(atlas?.ports??[])];
 return {sites,hub,spine,mask,clear,buildings,protectedAreas,timber,vertice,infin,nexus,atlas,aurora,companyPorts,allows,closest,snapshot:()=>({version:1,hub,sites,spine})};
}
