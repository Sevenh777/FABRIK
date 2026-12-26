// Build-time only. Generates a fresh FABRIK world, then exports only its geography.
// Run with Three.js 0.160.1 available as the package "three" in a dev environment.
import {writeFile} from 'node:fs/promises';
import {createFabrik3DCore} from '../../laboratorio-3d/fabrik-regiao-043.js';
import {createVillageRoads} from '../../laboratorio-3d/village-roads-001.js';
import {forestSite} from '../../laboratorio-3d/forest-relic-001.js';
import {chooseEtherOfficeSite} from '../../laboratorio-3d/ether-office-site-001.js';
import {legacyEterSignSite} from '../../laboratorio-3d/eter-sign-001.js';
import {chooseEterLabSite} from '../../laboratorio-3d/eter-lab-site-001.js';
import {environmentMath} from '../../laboratorio-3d/environment-037.js';
import {selectFerrumFit} from '../../laboratorio-3d/ferrum-site-001.js';
const originalRandom=Math.random;
let found;
for(let seed=2306;seed<2340&&!found;seed++){
 let n=seed;
 Math.random=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/2**32;};
 try{
  const w=createFabrik3DCore({empty:true,size:192,roadPlanner:(world,saved)=>{
   const areas=[[forestSite(world),10],[chooseEtherOfficeSite(world,environmentMath),12],[legacyEterSignSite(world),5,'legacy-eter-sign'],[chooseEterLabSite(world,environmentMath),11]]
    .filter(([p])=>p).map(([p,r,kind])=>({...p,r,kind}));
   return createVillageRoads(world,saved,areas);
  }});
  const road=w.publicRoads;
  if(road.sites.length!==8||!road.timber||!selectFerrumFit(w,road.sites.find(q=>q.id===2),road))continue;
  const n=8,free=(x,z)=>{const i=w.idx(x,z);return i>=0&&!w.grid[i]&&w.land[i]===null&&!w.waterAt(i)&&!road.mask[i]&&!road.buildings[i]&&
    !road.timber.clear.has(i)&&!road.protectedAreas.some(p=>Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r);};
  let starter,score=Infinity;
  for(let z=70;z<119;z++)for(let x=70;x<119;x++){
   const cx=x+3.5,cz=z+3.5,p=road.closest(cx,cz);
   const v=Math.hypot(p.x-cx,p.z-cz)+Math.hypot(96-cx,96-cz)*.15;
   if(v>=score)continue;
   let ok=true;for(let j=z-1;j<=z+9&&ok;j++)for(let i=x-1;i<=x+9;i++)if(!free(i,j)){ok=false;break;}
   if(ok){starter={x,z,width:n,depth:n};score=v;}
  }
  if(!starter)continue;
  const timberIndex=w.grid.findIndex(m=>m?.type==='lumberyard');
  const water=[];
  for(let i=0;i<w.water.length;){const v=w.water[i],a=i++;if(!v)continue;while(w.water[i]===v)i++;water.push([a,i-a,v]);}
  found={version:1,seed,width:w.W,height:w.H,regions:w.regions.map(({id,k,name,x,z})=>({id,k,name,x,z})),
   deposits:w.deposits.map(({k,n,max,cells})=>({k,n,max,cells})),water,
   timberIndex,roads:road.snapshot(),protected:road.protectedAreas,
   starter,spawn:road.closest(starter.x,starter.z)};
 }finally{Math.random=originalRandom;}
}
if(!found)throw Error('Nenhum mapa com oito empresas e área inicial livre');
await writeFile(new URL('../mapa-fabrik.json',import.meta.url),JSON.stringify(found)+'\n');console.log('Mapa',found.seed,found.roads.sites.length,'empresas',found.starter,'início',found.spawn);
