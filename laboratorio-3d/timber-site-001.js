import {TIMBER_LANES as TIMBER_PRODUCTION_LANES} from "./timber-intakes-001.js?v=001";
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
export const point=(p,x,z)=>({x:p.x+p.cos*x+p.sin*z,z:p.z-p.sin*x+p.cos*z});
export const local=(p,x,z)=>({x:(x-p.x)*p.cos-(z-p.z)*p.sin,z:(x-p.x)*p.sin+(z-p.z)*p.cos});
export function timberPorts(p){
 return TIMBER_PORTS.map(d=>({...d,cell:point(p,d.local.x,d.local.z),connect:point(p,d.external.x,d.external.z),dir:(d.dir-p.turn+4)%4}));
}
const axes=[[1,0],[0,1],[-1,0],[0,-1]];
export function timberPose(x,z,turn){
 turn=((turn%4)+4)%4;
 const [cos,sin]=axes[turn];
 return {x,z,turn,cos,sin};
}
export function findTimber(world,plan,linked=null){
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
    best={...p,anchor,owner,lot,ports,portCells:external,interaction:point(p,TIMBER_INTERACTION.x,TIMBER_INTERACTION.z),gate:point(p,TIMBER_GATE.x,TIMBER_GATE.z),approach,approachSet:apron,clear:new Set([...lot,...apron,...plants])};
   }
  }
  if(best){
   if(!linked)return best;
   const link=linked(best);
   if(link)return {...best,link};
  }
 }
 return null; // Dense legacy save: retain the old location, port behaviour and visual.
}

// Only the layout anchored to the original logical ports may appear in the
// game. The old free placement above is retained for parked-vehicle recovery.
export function timberPortPose({x,z},mirror=1){
 return {...timberPose(x+(mirror>0?-.5:4.5),z+4.5,1),mirror};
}
export function anchoredPoint(p,x,z){return point(p,x,z*(p.mirror??1));}
export function anchoredLocal(p,x,z){const v=local(p,x,z);v.z*=p.mirror??1;return v;}
export function activeTimberPorts(p,anchor){
 return TIMBER_PRODUCTION_LANES.map(lane=>{
  const cell={x:anchor.x+lane.dx,z:anchor.z+lane.dz},connect={x:cell.x,z:cell.z+1};
  return {...lane,enabled:true,cell,connect,local:anchoredLocal(p,cell.x,cell.z),external:anchoredLocal(p,connect.x,connect.z)};
 });
}
export function findAnchoredTimber(world,plan){
 const {grid,idx,coords,land,waterAt,regions}=world,owner=grid.findIndex(m=>m?.type===TIMBER_COMPANY);
 if(owner<0)return null;
 const anchor=coords(owner),district=regions.find(r=>anchor.x>=r.x&&anchor.x<r.x+64&&anchor.z>=r.z&&anchor.z<r.z+64);
 const base=timberPortPose(anchor),ports=activeTimberPorts(base,anchor);
 const legacy=new Set(Array.from({length:25},(_,i)=>idx(anchor.x+i%5,anchor.z+(i/5|0))));
 const portCells=new Set(ports.map(d=>idx(d.connect.x,d.connect.z)).filter(i=>i>=0));
 const compact={...base,anchor,owner,ports,portCells,lot:legacy,approachSet:new Set(),approach:[],
  interaction:anchor,gate:null,clear:new Set(legacy),size:5,compact:true};
 if(!district)return compact;
 const safe=(x,z,i=idx(x,z))=>i>=0&&x>=district.x&&x<district.x+64&&z>=district.z&&z<district.z+64&&
  (legacy.has(i)||!grid[i])&&land[i]==null&&!waterAt(i)&&!plan.buildings[i]&&
  (legacy.has(i)||!(plan.protectedAreas||[]).some(a=>Math.abs(x-a.x)<=a.r&&Math.abs(z-a.z)<=a.r));
 const isRoad=i=>i>=0&&plan.mask[i]&&!waterAt(i)&&!plan.buildings[i]&&!grid[i]&&land[i]==null;
 let best=null;
 for(const mirror of [1,-1]){
  const p=timberPortPose(anchor,mirror),lot=new Set();
  for(let j=0;j<12;j++){
   for(let k=0;k<12;k++){
    const {x,z}=anchoredPoint(p,k+.5,j+.5),i=idx(x,z);
    if(!safe(x,z,i)||plan.mask[i])break;
    lot.add(i);
   }
   if(lot.size!==(j+1)*12)break;
  }
  if(lot.size!==144)continue;
  // Do not build new scenery around a parked player vehicle.
  if((world.fleet?.vehicles||[]).some(q=>{
   const v=anchoredLocal(p,q.x,q.z);
   return v.x>-.73&&v.x<12.73&&v.z>-.73&&v.z<12.73;
  }))continue;
  const endOutside=anchoredPoint(p,TIMBER_GATE.x,12.5),first=idx(endOutside.x,endOutside.z);
  if(!isRoad(first)&&!safe(endOutside.x,endOutside.z,first))continue;
  const seen=new Map([[first,-1]]),queue=[first];
  let end=-1;
  for(let j=0;j<queue.length&&j<550;j++){
   const i=queue[j];if(isRoad(i)){end=i;break;}
   const {x,z}=coords(i);
   for(const [dx,dz] of axes){
    const X=x+dx,Z=z+dz,k=idx(X,Z);
    if(k<0||seen.has(k)||lot.has(k)||portCells.has(k)||
     Math.abs(X-endOutside.x)+Math.abs(Z-endOutside.z)>23||!isRoad(k)&&!safe(X,Z,k))continue;
    seen.set(k,i);queue.push(k);
   }
  }
  // The old destination remains safe even if the public road is not close.
  // In that case keep the complex intact, but don't invent a public corridor.
  const approach=[],apron=new Set(),plants=new Set();
  for(let i=end;i>=0;i=seen.get(i))approach.push(i);
  approach.reverse();
  for(const i of approach){
   const {x,z}=coords(i);
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
    const X=x+dx,Z=z+dz,k=idx(X,Z);
    if(!lot.has(k)&&!portCells.has(k)&&!plan.mask[k]&&safe(X,Z,k))apron.add(k);
   }
  }
  // Clear only removable vegetation in front of the exact three ports.
  for(const d of ports)for(let k=0;k<3;k++){
   const i=idx(d.connect.x,d.connect.z+k);
   if(i>=0&&!grid[i]&&land[i]==null&&!plan.buildings[i]&&!waterAt(i)&&
    !(plan.protectedAreas||[]).some(a=>Math.abs(coords(i).x-a.x)<=a.r&&Math.abs(coords(i).z-a.z)<=a.r))plants.add(i);
  }
  const score=end>=0?approach.length:1000;
  if(!best||score<best.score)best={...p,owner,anchor,ports:activeTimberPorts(p,anchor),portCells,lot,size:12,
   approach,approachSet:apron,clear:new Set([...lot,...apron,...plants]),gate:anchoredPoint(p,TIMBER_GATE.x,TIMBER_GATE.z),
   interaction:anchor,compact:false,score};
 }
 if(best&&best.score<1000)return best;
 // Occupied or irregular maps can retain the full plant by connecting its
 // internal yard to the old footprint. Only the old lanes remain exposed.
 const annex=findTimber(world,plan,site=>{
  if(ports.some(d=>[0,1].some(n=>site.lot.has(idx(d.connect.x,d.connect.z+n))||site.approachSet.has(idx(d.connect.x,d.connect.z+n)))))return null;
  const parked=world.fleet?.vehicles||[];
  const past=new Set(site.approachSet),target=point(site,.5,2.5),dest=idx(target.x,target.z);
  const start=idx(anchor.x+2,anchor.z),origin=coords(start);
  const prev=new Map([[start,-1]]),queue=[start];
  for(let j=0;j<queue.length&&j<1700;j++){
   const i=queue[j];
   if(i===dest){
    const path=[];for(let k=i;k>=0;k=prev.get(k))path.push(k);path.reverse();
    return path.length<=42?path:null;
   }
   const {x,z}=coords(i);
   for(const [dx,dz] of axes){
    const X=x+dx,Z=z+dz,k=idx(X,Z);
    if(k<0||prev.has(k)||Math.abs(X-origin.x)+Math.abs(Z-origin.z)>40||
       portCells.has(k)||past.has(k))continue;
    // Start on the north side of the active hall. Use either flank if the
    // direct exit is blocked, but never cross the apron in front of the lanes.
    if(Z>anchor.z+4&&X>=anchor.x-1&&X<=anchor.x+5)continue;
    if(legacy.has(k)&&(!legacy.has(i)||Z>anchor.z+1))continue;
    if(k!==dest&&(!safe(X,Z,k)||site.lot.has(k)||
       parked.some(v=>Math.abs(v.x-X)<.9&&Math.abs(v.z-Z)<.9)))continue;
    prev.set(k,i);queue.push(k);
   }
  }
  return null;
 });
 if(!annex)return best||compact;
 const cells=annex.link.slice(1,-1),reserved=new Set(cells.filter(i=>!plan.mask[i]&&!legacy.has(i)));
 return {...annex,size:12,owner,anchor,interaction:anchor,ports,portCells,compact:false,linked:true,
  campus:new Set([...legacy,...annex.lot,...reserved]),linkCells:reserved,
  lot:new Set([...legacy,...annex.lot]),clear:new Set([...legacy,...annex.clear,...reserved]),
  gate:point(annex,TIMBER_GATE.x,TIMBER_GATE.z)};
}

export function previousTimberVehicleAccess(world,plan,timber){
 const parked=world.fleet?.vehicles||[];
 const owned=(x,z)=>world.regions.find(r=>x>=r.x&&x<r.x+64&&z>=r.z&&z<r.z+64)?.owned;
 const mayNeed=parked.some(v=>{
  const x=Math.round(v.x),z=Math.round(v.z),i=world.idx(x,z);
  return i>=0&&!owned(x,z)&&!plan.mask[i]&&(!timber||!timber.lot.has(i));
 });
 if(!mayNeed)return null;
 // Only restore driving rights on the exact old, already public dry corridor.
 // No saved coordinates, resources or nearby structures need to be changed.
 const old=findTimber(world,plan);
 const beforeParking=findTimber({...world,fleet:{vehicles:[]}},plan);
 return new Set([...(old?.lot||[]),...(old?.approachSet||[]),
  ...(beforeParking?.lot||[]),...(beforeParking?.approachSet||[])]);
}
