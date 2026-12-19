// Grid-local contract shared by the model, build HUD and future commerce.
// Like TIMBER, a socket owns its physical cell plus the adjacent player cell.
// Unlike TIMBER, these doors are NOT live inputs yet.
export const VERTICE_ID=8,VERTICE_NAME='VÉRTICE',VERTICE_COMPANY='vertice';
export const VERTICE_SIZE=12;
export const VERTICE_GATES=Object.freeze({road:{x:7.5,z:12},office:{x:6.0,z:10.85},receive:{x:10,z:7.5}});
const ax=[[1,0],[0,1],[-1,0],[0,-1]];
export function verticePose(x,z,turn=0){
 turn=((turn%4)+4)%4;
 const [cos,sin]=ax[turn];
 return {x,z,turn,cos,sin};
}
export const verticeWorld=(p,x,z)=>({x:p.x+p.cos*x+p.sin*z,z:p.z-p.sin*x+p.cos*z});
export const verticeLocal=(p,x,z,out={})=>{const dx=x-p.x,dz=z-p.z;out.x=dx*p.cos-dz*p.sin;out.z=dx*p.sin+dz*p.cos;return out;};
export const VERTICE_PORTS=Object.freeze([6.5,7.5,8.5].map((z,i)=>Object.freeze({
 id:'vertice.material-in.'+(i+1),companyId:VERTICE_COMPANY,siteId:VERTICE_ID,type:'material-input',enabled:false,
 local:Object.freeze({x:11.5,z}),external:Object.freeze({x:12.5,z}),dir:2,height:.26
})));
export function verticePorts(p){
 return VERTICE_PORTS.map(d=>({...d,
  cell:verticeWorld(p,d.local.x,d.local.z),connect:verticeWorld(p,d.external.x,d.external.z),dir:(2-p.turn+4)%4
 }));
}
// Rectangles match solid scenery only; openings remain traversable.
export const VERTICE_SOLIDS=Object.freeze([
 [.10,.11,11.9,.18],[.11,.12,.18,11.89],[11.83,.12,11.90,5.93],[11.83,9.05,11.9,11.89],
 [.1,11.82,6.28,11.90],[8.73,11.82,11.9,11.90],
 [1.10,.93,7.49,1.08],[1.10,1.0,1.26,7.74],[7.36,1,7.53,3.50],[7.36,6.91,7.53,7.80],
 [1.13,7.63,2.18,7.83],[6.06,7.63,7.50,7.83],
 [4.98,1.53,5.80,9.19],[6.30,3.39,6.99,7.97],
 [8.07,.89,11.59,1.06],[8.00,1,8.16,4.77],[11.50,1,11.67,4.77],
 [8.30,1.71,9.66,3.22],[10.01,1.69,11.29,3.25],
 [8.13,4.65,8.40,4.82],[9.78,4.65,10.11,4.82],[11.28,4.65,11.60,4.82],
 [.42,5.86,1.04,8.12],[.50,9.46,2.83,10.39],[3.32,9.88,4.21,10.92],
 [5.29,10.52,6.21,11.76],[8.79,11.04,9.24,11.82],[10.09,9.60,11.68,11.40],
 [10.10,5.97,11.96,6.12],[10.10,8.88,11.96,9.03],
 ...VERTICE_PORTS.map(p=>[9.92,p.local.z-.345,11.99,p.local.z+.345])
]);
export const verticeHit=(x,z,r)=>VERTICE_SOLIDS.some(([a,b,c,d])=>
 Math.max(a-x,0,x-c)**2+Math.max(b-z,0,z-d)**2<=r*r);
export function fitVertice(world,plan,site){
 if(!site||site.id!==VERTICE_ID)return null;
 const {idx,coords,grid,land,waterAt,regions}=world,r=regions[site.id],n=world.regionSize??64;
 if(!r||!plan.spine.length)return null;
 const bounds=(x,z)=>x>=r.x&&x<r.x+n&&z>=r.z&&z<r.z+n;
 const masks=new Map(),inFormerShed=(x,z)=>site.build&&Math.abs(x-site.x)<=2&&Math.abs(z-site.z-4)<=2;
 const areas=plan.protectedAreas||[];
 function free(x,z,i=idx(x,z)){
  if(i<0||!bounds(x,z))return false;
  if(!masks.has(i))masks.set(i,!grid[i]&&land[i]==null&&!waterAt(i)&&
   (!plan.buildings[i]||inFormerShed(x,z))&&!areas.some(a=>Math.abs(a.x-x)<=a.r&&Math.abs(a.z-z)<=a.r));
  return masks.get(i);
 }
 function inletClear(x,z,i){
  if(i<0||!bounds(x,z)||land[i]!=null||waterAt(i)||plan.mask[i]||plan.buildings[i]&&!inFormerShed(x,z)||
    areas.some(a=>Math.abs(a.x-x)<=a.r&&Math.abs(a.z-z)<=a.r))return false;
  // Belts can already occupy today's sockets when a test save is reopened.
  return !grid[i]||['belt','tunnel'].includes(grid[i].type);
 }
 const road=i=>i>=0&&plan.mask[i]&&!waterAt(i)&&!grid[i]&&land[i]==null&&(!plan.buildings[i]||inFormerShed(coords(i).x,coords(i).z));
 const candidates=[];
 for(let z=r.z;z<=r.z+n-12;z++)for(let x=r.x;x<=r.x+n-12;x++){
  const d=Math.hypot(x+5.5-site.x,z+5.5-site.z);if(d<31)candidates.push({x,z,d});
 }
 candidates.sort((a,b)=>a.d-b.d);
 let winner=null;
 for(const {x:X,z:Z,d} of candidates){
  if(winner&&d>winner.score)break;
  const lot=new Set();
  for(let j=0;j<144;j++){
   const x=X+j%12,z=Z+(j/12|0),i=idx(x,z);
   if(!free(x,z,i)||plan.mask[i])break;
   lot.add(i);
  }
  if(lot.size!==144)continue;
  for(let turn=0;turn<4;turn++){
   const [c,s]=ax[turn],p=verticePose(X+5.5-6*(c+s),Z+5.5-6*(c-s),turn);
   let parked=false;
   for(const v of world.fleet?.vehicles||[]){
    const q=verticeLocal(p,v.x,v.z);
    if(q.x>-.7&&q.x<12.7&&q.z>-.7&&q.z<12.7){
     const dx=p.cos*Math.sin(v.yaw)-p.sin*Math.cos(v.yaw),dz=p.sin*Math.sin(v.yaw)+p.cos*Math.cos(v.yaw);
     if([-.39,0,.39].some(a=>verticeHit(q.x+a*dx,q.z+a*dz,.21))){parked=true;break;}
    }
   }
   if(parked)continue;
   const ports=verticePorts(p),apron=new Set();let ok=true;
   for(let x=12.5;x<=15.5&&ok;x++)for(let z=5.5;z<=9.5;z++){
    const p1=verticeWorld(p,x,z),i=idx(p1.x,p1.z);
    if(!inletClear(p1.x,p1.z,i)){ok=false;break;}
    apron.add(i);
   }
   if(!ok)continue;
   const gate=verticeWorld(p,VERTICE_GATES.road.x,12.5),first=idx(gate.x,gate.z),queue=[first],prev=new Map([[first,-1]]);
   if(first<0||!free(gate.x,gate.z,first)&&!road(first))continue;
   let end=-1;
   for(let j=0;j<queue.length&&j<280;j++){
    const i=queue[j];if(road(i)){end=i;break;}
    const {x,z}=coords(i);
    for(const [dx,dz] of ax){
     const X=x+dx,Z=z+dz,k=idx(X,Z);
     if(k<0||prev.has(k)||lot.has(k)||apron.has(k)||Math.abs(X-gate.x)+Math.abs(Z-gate.z)>19||!free(X,Z,k)&&!road(k))continue;
     prev.set(k,i);queue.push(k);
    }
   }
   if(end<0)continue;
   const connector=[];for(let k=end;k>=0;k=prev.get(k))connector.push(k);
   connector.reverse();
   const access=new Set();
   for(const i of connector){
    const {x,z}=coords(i);
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
     const X=x+dx,Z=z+dz,k=idx(X,Z);
     if(free(X,Z,k)&&!lot.has(k)&&!apron.has(k)&&!plan.mask[k])access.add(k);
    }
   }
   const score=d+connector.length*1.6;
   if(!winner||score<winner.score)winner={...p,id:VERTICE_ID,companyId:VERTICE_COMPANY,score,lot,ports,gate,connector,access,
    approach:apron,clear:new Set([...lot,...apron,...access]),interactions:Object.fromEntries(Object.entries(VERTICE_GATES).map(([k,q])=>[k,verticeWorld(p,q.x,q.z)]))};
  }
 }
 return winner;
}
