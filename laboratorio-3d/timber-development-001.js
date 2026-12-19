import {TIMBER_GATE,TIMBER_REGION,point,timberPose} from './timber-site-001.js?v=004';
import {TIMBER_LANES} from './timber-intakes-001.js?v=001';
const steps=[[1,0],[-1,0],[0,1],[0,-1]];
const noise=(x,z)=>((Math.imul(x+117,374761393)^Math.imul(z+81,668265263))>>>0)%997/997;

// Plan the lot, the nine-plus matching build cells and the public street
// together. No work is committed until a single candidate passes every check.
export function planNewTimber(world,{spine,mask,buildings,protectedAreas}){
 const {W,H,grid,land,waterAt,idx,coords,regions}=world,r=regions[TIMBER_REGION];
 if(!r||!spine.length)return null;
 const N=W*H,span=world.regionSize??64,blocked=new Uint8Array(N);
 for(let i=0;i<N;i++)if(grid[i]||land[i]!=null||waterAt(i)||buildings[i])blocked[i]=1;
 for(const p of protectedAreas)for(let dz=-p.r;dz<=p.r;dz++)for(let dx=-p.r;dx<=p.r;dx++){
  const i=idx(Math.round(p.x)+dx,Math.round(p.z)+dz);if(i>=0)blocked[i]=1;
 }
 const clear=(x,z)=>{const i=idx(x,z);return i>=0&&!blocked[i];};
 const roadTile=(x,z)=>x>=2&&x<W-2&&z>=2&&z<H-2;
 const clearLane=new Uint8Array(N);
 for(let z=2;z<H-2;z++)for(let x=2;x<W-2;x++){
  let ok=true;
  for(let j=-1;j<=1&&ok;j++)for(let k=-1;k<=1;k++)if(!clear(x+k,z+j)){ok=false;break;}
  if(ok)clearLane[idx(x,z)]=1;
 }
 const starts=spine.filter(i=>clearLane[i]);
 const prev=new Int32Array(N).fill(-2),distance=new Int16Array(N).fill(-1),queue=[...starts];
 for(const k of starts){prev[k]=-1;distance[k]=0;}
 for(let at=0;at<queue.length;at++){
  const i=queue[at],{x,z}=coords(i);
  for(const [dx,dz] of steps){const j=idx(x+dx,z+dz);
   if(j<0||prev[j]!==-2||!clearLane[j])continue;
   prev[j]=i;distance[j]=distance[i]+1;queue.push(j);
  }
 }
 for(const n of [12,11,10,9,8,7,6,5]){
  const candidates=[];
  for(let z=r.z+2;z<r.z+span-8;z++)for(let x=r.x+2;x<r.x+span-6;x++){
   const apron=new Set();let room=true;
   // A 4-cell lead-in with one side cell for curves and clearance. Nothing
   // permanent is ever stamped over live ore/wood or over the paved road.
   for(let v=5;v<=8&&room;v++)for(let u=0;u<5;u++){
    const i=idx(x+u,z+v);
    if(i<0||blocked[i]||mask[i]){room=false;break;}
    apron.add(i);
   }
   if(!room||!TIMBER_LANES.every(d=>apron.has(idx(x+d.dx,z+d.dz+1))))continue;
   for(const mirror of [1,-1]){
    const p={...timberPose(x+(mirror>0?-.5:4.5),z+4.5,1),mirror};
    // Match the same unscaled receiver and scaled remainder used by findTimber.
    const bodyX=n===12?0:1.20,c=bodyX+(n-bodyX)*TIMBER_GATE.x/12;
    const q=point(p,c,n+1.5),gate={x:Math.round(q.x),z:Math.round(q.z)},end=idx(gate.x,gate.z);
    if(end<0||!roadTile(gate.x,gate.z)||distance[end]<0||distance[end]>80||
      gate.x<r.x+5||gate.x>r.x+58||gate.z<r.z+5||gate.z>r.z+55)continue;
    const plot=new Set();let ok=true;
    for(let m=0;m<n&&ok;m++)for(let j=0;j<n;j++){
     const t=point(p,m+.5,j+.5),i=idx(t.x,t.z);
     if(t.x<r.x||t.x>=r.x+span||t.z<r.z||t.z>=r.z+span||i<0||blocked[i]||mask[i]){ok=false;break;}
     plot.add(i);
    }
    if(!ok)continue;
    const route=[];
    for(let i=end;i>=0;i=prev[i]){
     const t=coords(i);
     for(let dz=-1;dz<=1&&ok;dz++)for(let dx=-1;dx<=1;dx++){
      const j=idx(t.x+dx,t.z+dz);if(plot.has(j)||apron.has(j)){ok=false;break;}
     }
     if(!ok)break;
     route.push(i);
    }
    if(ok&&route.length)candidates.push({x,z,mirror,n,gate,route,score:distance[end]+noise(x,z)*12});
   }
  }
  if(candidates.length){candidates.sort((a,b)=>a.score-b.score);return candidates[0];}
 }
 return null;
}
