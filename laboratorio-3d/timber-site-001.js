import {TIMBER_LANES} from './timber-intakes-001.js?v=001';
import {hits} from './timber-motion-001.js?v=001';
// Timber is the existing commercial lumberyard, not a new grid machine.
// The immutable local layout uses cell centres at n + 0.5 relative to the lot.
export const TIMBER_NAME='TIMBER',TIMBER_COMPANY='lumberyard',TIMBER_REGION=3,TIMBER_SIZE=12;
export const TIMBER_PORTS=Object.freeze([1.5,2.5,3.5].map((z,j)=>Object.freeze({
 id:'lumberyard.material-in.'+(j+1),companyId:TIMBER_COMPANY,type:'material-input',enabled:false,
 local:Object.freeze({x:.5,z}),external:Object.freeze({x:-.5,z}),dir:0,height:.26
})));
export const TIMBER_GATE=Object.freeze({x:7.5,z:11.5});
export const TIMBER_INTERACTION=Object.freeze({x:6.75,z:10.8,height:.73});
export const point=(p,x,z)=>({x:p.x+p.cos*x+p.sin*z*(p.mirror??1),z:p.z-p.sin*x+p.cos*z*(p.mirror??1)});
export const local=(p,x,z)=>({x:(x-p.x)*p.cos-(z-p.z)*p.sin,z:((x-p.x)*p.sin+(z-p.z)*p.cos)*(p.mirror??1)});
export function timberPorts(p){
 return TIMBER_PORTS.map(d=>({...d,cell:point(p,d.local.x,d.local.z),connect:point(p,d.external.x,d.external.z),dir:(d.dir-p.turn+4)%4}));
}
const axes=[[1,0],[0,1],[-1,0],[0,-1]];
export function timberPose(x,z,turn){
 turn=((turn%4)+4)%4;
 const [cos,sin]=axes[turn];
 return {x,z,turn,cos,sin};
}
// Only used to recover driving rights for saves parked in the 0.3.49 yard.
export function previousTimberFit(world,plan){
 const {grid,idx,coords,land,waterAt,regions}=world;
 const owner=grid.findIndex(m=>m?.type===TIMBER_COMPANY);
 if(owner<0)return null;
 const anchor=coords(owner),district=regions.find(r=>anchor.x>=r.x&&anchor.x<r.x+64&&anchor.z>=r.z&&anchor.z<r.z+64);
 const road=plan.sites.find(s=>s.id===TIMBER_REGION);
 if(!district||!road)return null;
 const baseRoad=(x,z)=>idx(x,z)>=0&&plan.mask[idx(x,z)]&&!waterAt(idx(x,z));
 const parked=world.fleet?.vehicles||[], protectedAreas=plan.protectedAreas||[];
 const bounds=(x,z)=>x>=district.x&&x<district.x+64&&z>=district.z&&z<district.z+64;
 const memo=new Map();
 function safe(x,z,allowConnector=false){
  const i=idx(x,z);if(i<0||!bounds(x,z))return false;
  if(allowConnector&&grid[i]?.type==='belt')return land[i]==null&&!waterAt(i)&&!plan.buildings[i]&&!protectedAreas.some(q=>Math.abs(q.x-x)<=q.r&&Math.abs(q.z-z)<=q.r);
  if(!memo.has(i))memo.set(i,!grid[i]&&land[i]==null&&!waterAt(i)&&!plan.buildings[i]&&
    !protectedAreas.some(q=>Math.abs(q.x-x)<=q.r&&Math.abs(q.z-z)<=q.r));
  return memo.get(i);
 }
 const candidates=[];
 for(let z=district.z;z<=district.z+52;z++)
 for(let x=district.x;x<=district.x+52;x++){
  const distance=Math.hypot(x+5.5-anchor.x-2,z+5.5-anchor.z-2);

  candidates.push({x,z,score:distance+Math.hypot(x+5.5-road.x,z+5.5-road.z)*.22});
 }
 candidates.sort((a,b)=>a.score-b.score);
 for(const {x:X,z:Z} of candidates){
  const lot=new Set();
  for(let i=0;i<144;i++){
   const x=X+i%12,z=Z+(i/12|0);
   if(!safe(x,z)||plan.mask[idx(x,z)])break;
   lot.add(idx(x,z));
  }
  if(lot.size!==144)continue;
  let best=null;
  for(let turn=0;turn<4;turn++){
   const [cos,sin]=axes[turn],p=timberPose(X+5.5-6*(cos+sin),Z+5.5-6*(cos-sin),turn);
   if(parked.some(q=>{
    const r=local(p,q.x,q.z),axisX=p.cos*Math.sin(q.yaw||0)-p.sin*Math.cos(q.yaw||0),axisZ=p.sin*Math.sin(q.yaw||0)+p.cos*Math.cos(q.yaw||0);
    return r.x>-1&&r.x<13&&r.z>-1&&r.z<13&&[-.55,0,.55].some(k=>hits(r.x+k*axisX,r.z+k*axisZ,.43));
   }))continue;
   const ports=timberPorts(p);
   if(!ports.every(d=>safe(d.connect.x,d.connect.z,true)&&!plan.mask[idx(d.connect.x,d.connect.z)]))continue;
   const e=point(p,TIMBER_GATE.x,12.5),j=idx(e.x,e.z),queue=[j],prev=new Map([[j,-1]]);
   const external=new Set(ports.map(d=>idx(d.connect.x,d.connect.z)));
   let end=-1;
   if(j<0||!safe(e.x,e.z)&&!baseRoad(e.x,e.z))continue;
   for(let q=0;q<queue.length&&q<440;q++){
    const k=queue[q],{x,z}=coords(k);
    if(baseRoad(x,z)){end=k;break;}
    for(const [dx,dz] of axes){
     const x1=x+dx,z1=z+dz,i=idx(x1,z1);
     if(i<0||prev.has(i)||lot.has(i)||external.has(i)||Math.abs(x1-e.x)+Math.abs(z1-e.z)>23)continue;
     if(!safe(x1,z1)&&!baseRoad(x1,z1))continue;
     prev.set(i,k);queue.push(i);
    }
   }
   if(end<0)continue;
   const approach=[];for(let k=end;k>=0;k=prev.get(k))approach.push(k);
   approach.reverse();
   if(!best||approach.length<best.approach.length){
    const apron=new Set(),plants=new Set(external);
    for(const k of approach){
     const q=coords(k);
     for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
      const x=q.x+dx,z=q.z+dz,i=idx(x,z);
      if(!external.has(i)&&!lot.has(i)&&!plan.mask[i]&&safe(x,z))apron.add(i);
     }
    }
    // The cleared margins only affect decorative vegetation. Player
    // structures, live resource models and narrative scenery are untouched.
    for(const d of ports)for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
     const q=point(p,d.external.x-j,d.external.z+k),i=idx(q.x,q.z);
     if(i>=0&&land[i]==null&&!plan.buildings[i]&&!protectedAreas.some(a=>Math.abs(q.x-a.x)<=a.r&&Math.abs(q.z-a.z)<=a.r))plants.add(i);
    }
    best={...p,anchor,owner,lot,ports,portCells:external,interaction:point(p,TIMBER_INTERACTION.x,TIMBER_INTERACTION.z),gate:point(p,TIMBER_GATE.x,TIMBER_GATE.z),approach,approachSet:new Set(),clear:new Set([...lot,...apron,...plants])};
   }
  }
  if(best)return best;
 }
 return null; // Dense legacy save: retain the old location, port behaviour and visual.
}


// The grid owner does not move. Grow the existing modular model from its
// real inlet edge, never the inverse. Roletes stay at cell scale even where
// the rest of the model must fit on less land.
export function findTimber(world,plan){
 const {grid,idx,coords,land,waterAt,regions}=world,owner=grid.findIndex(m=>m?.type===TIMBER_COMPANY);
 if(owner<0)return null;
 const anchor=coords(owner),district=regions.find(r=>anchor.x>=r.x&&anchor.x<r.x+64&&anchor.z>=r.z&&anchor.z<r.z+64);
 const old=new Set(Array.from({length:25},(_,i)=>idx(anchor.x+i%5,anchor.z+(i/5|0))));
 const ports=TIMBER_LANES.map(d=>({...d,enabled:true,
  cell:{x:anchor.x+d.dx,z:anchor.z+d.dz},connect:{x:anchor.x+d.dx,z:anchor.z+d.dz+1}
 }));
 const mouths=new Set(ports.map(p=>idx(p.connect.x,p.connect.z)));
 const parked=world.fleet?.vehicles||[],areas=plan.protectedAreas||[];
 const safe=(x,z,i=idx(x,z))=>i>=0&&(old.has(i)||!!district&&x>=district.x&&x<district.x+64&&z>=district.z&&z<district.z+64&&
  !grid[i]&&land[i]==null&&!waterAt(i)&&!plan.buildings[i]&&!areas.some(p=>Math.abs(p.x-x)<=p.r&&Math.abs(p.z-z)<=p.r));
 const road=i=>i>=0&&plan.mask[i]&&!waterAt(i)&&!grid[i]&&land[i]==null;
 function candidate(sizeX,sizeZ,mirror,offset){
  const p={...timberPose(anchor.x+(mirror>0?-.5-offset:4.5+offset),anchor.z+4.5,1),mirror,size:Math.max(sizeX,sizeZ),sizeX,sizeZ};
  const lot=new Set();
  for(let x=0;x<sizeX;x++)for(let z=0;z<sizeZ;z++){
   const q=point(p,x+.5,z+.5),i=idx(q.x,q.z);
   if(!safe(q.x,q.z,i)||!old.has(i)&&plan.mask[i]||mouths.has(i))return null;
   lot.add(i);
  }
  if((sizeX>5||sizeZ>5)&&parked.some(v=>{
   const q=local(p,v.x,v.z);return q.x>-.65&&q.x<sizeX+.65&&q.z>-.65&&q.z<sizeZ+.65;
  }))return null;
  p.bodyX=sizeX===12&&sizeZ===12&&offset===0?0:1.20;
  p.bodyScaleX=(sizeX-p.bodyX)/TIMBER_SIZE;p.bodyScaleZ=sizeZ/TIMBER_SIZE;
  p.intakeOffset=offset;p.intakeDepth=p.bodyX?1.05:2;
  const gate=point(p,p.bodyX+TIMBER_GATE.x*p.bodyScaleX,TIMBER_GATE.z*p.bodyScaleZ);
  const front=point(p,p.bodyX+TIMBER_GATE.x*p.bodyScaleX,sizeZ+.5);
  const first=idx(Math.round(front.x),Math.round(front.z)),prev=new Map([[first,-1]]),queue=[first];
  let end=-1;
  if(first>=0&&(road(first)||safe(Math.round(front.x),Math.round(front.z),first))){
   for(let j=0;j<queue.length&&j<225;j++){
    const i=queue[j],q=coords(i);if(road(i)){end=i;break;}
    for(const [dx,dz] of axes){
     const x=q.x+dx,z=q.z+dz,k=idx(x,z);
     if(k<0||prev.has(k)||lot.has(k)||mouths.has(k)||Math.abs(front.x-x)+Math.abs(front.z-z)>13||
      (!road(k)&&!safe(x,z,k)))continue;
     prev.set(k,i);queue.push(k);
    }
   }
  }
  const approach=[],clear=new Set(lot);
  for(let i=end;i>=0;i=prev.get(i))approach.push(i);
  approach.reverse();
  for(const inlet of ports)for(let j=0;j<2;j++){
   const x=inlet.connect.x,z=inlet.connect.z+j,i=idx(x,z);
   if(safe(x,z,i))clear.add(i);
  }
  return {...p,anchor,owner,gate,interaction:anchor,lot,clear,approach,approachSet:new Set(),
   ports:ports.map(d=>({...d,local:local(p,d.cell.x,d.cell.z),external:local(p,d.connect.x,d.connect.z)}))};
 }
 // The road planner pins the selected pose to its public gate marker. No
 // relocation is attempted when reading an earlier save with no marker.
 const preferred=plan.sites?.find(r=>r.id===TIMBER_REGION)?.timber;
 if(preferred?.x===anchor.x&&preferred?.z===anchor.z&&[1,-1].includes(preferred.mirror)&&
    Number.isInteger(preferred.size)&&preferred.size>=5&&preferred.size<=12){
  const result=candidate(preferred.size,preferred.size,preferred.mirror,0);
  if(result&&result.approach.length===1){
   for(let z=anchor.z+5;z<=anchor.z+8;z++)for(let x=anchor.x;x<=anchor.x+4;x++){
    const i=idx(x,z);if(safe(x,z,i)&&!plan.mask[i])result.clear.add(i);
   }
   return result;
  }
 }
 const dimensions=[];
 for(let x=5;x<=12;x++)for(let z=5;z<=12;z++)dimensions.push([x,z]);
 dimensions.sort((a,b)=>b[0]*b[1]-a[0]*a[1]||Math.abs(a[0]-a[1])-Math.abs(b[0]-b[1]));
 for(const [x,z] of dimensions){
  let chosen=null;
  for(let offset=0;offset<=z-5;offset++)for(const mirror of [1,-1]){
   const p=candidate(x,z,mirror,offset);
   if(p&&(!chosen||p.approach.length>0&&(!chosen.approach.length||p.approach.length<chosen.approach.length-2)))chosen=p;
  }
  if(chosen)return chosen;
 }
 return null;
}

export function previousTimberParking(world,plan,timber){
 const owned=(x,z)=>world.regions.find(r=>x>=r.x&&x<r.x+64&&z>=r.z&&z<r.z+64)?.owned;
 const needed=(world.fleet?.vehicles||[]).some(v=>{
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   const x=Math.round(v.x)+dx,z=Math.round(v.z)+dz,i=world.idx(x,z);
   if(i>=0&&!owned(x,z)&&!plan.mask[i]&&!timber?.lot.has(i)&&!timber?.approachSet.has(i))return true;
  }
  return false;
 });
 if(!needed)return null;
 const old=previousTimberFit(world,plan),beforeParking=previousTimberFit({...world,fleet:{vehicles:[]}},plan);
 return new Set([...(old?.lot||[]),...(old?.approachSet||[]),...(beforeParking?.lot||[]),...(beforeParking?.approachSet||[])]);
}
