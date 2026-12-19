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
export function findTimber(world,plan){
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
  if(best)return best;
 }
 return null; // Dense legacy save: retain the old location, port behaviour and visual.
}
