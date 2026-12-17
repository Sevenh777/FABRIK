const siteFootprint=(x,z)=>x*x/81+z*z/81;

export function chooseEtherOfficeSite(core,math){
 const region=core.regions.find(r=>r.k==='wood');
 if(!region||core.regionSize!==64)return null;
 const sites=math.sitesFor(core),relic={x:region.x+14,z:region.z+32};
 const target={x:region.x+46,z:region.z+18};
 let best=null,score=Infinity;
 for(let z=region.z+10;z<=region.z+54;z++)for(let x=region.x+18;x<=region.x+54;x++){
  if((x-relic.x)**2+(z-relic.z)**2<24*24)continue;
  const habitat=math.habitat(x,z,sites);
  if(habitat.greenery<.12)continue;
  let clear=true;
  for(let dz=-9;dz<=9&&clear;dz++)for(let dx=-9;dx<=9;dx++){
   if(siteFootprint(dx,dz)>1)continue;
   const i=core.idx(x+dx,z+dz);
   if(i<0||core.waterAt(i)||core.land[i]!=null){clear=false;break;}
   const cell=core.grid[i],machine=cell?.type==='part'?core.grid[cell.owner]:cell;
   if(machine?.type==='shiplarge'){clear=false;break;}
  }
  if(!clear)continue;
  const d=(x-target.x)**2+(z-target.z)**2;
  const value=d*.25-60*habitat.greenery-35*habitat.forest+math.hash(x,z,874)*.5;
  if(value<score){score=value;best={x,z,y:math.elevation(x,z,core.W,core.H),rotation:(math.hash(x,z,875)-.5)*.24};}
 }
 return best;
}
