import * as T from 'three';
import {RAPTOR_WHEELS} from './ranger-raptor-001.js?v=003';
const clay=new T.Color(0x9e7250),dark=new T.Color(0x64462d),light=new T.Color(0xbfa584);
const MAX=84;
const rand=(seed)=>(((Math.imul(seed,1664525)+1013904223)>>>0)%65536)/65536;
export function createRaptorDirt(scene,ground){
 const material=new T.MeshBasicMaterial({color:0xffffff});
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,MAX);
 mesh.name='Terra lançada pelos pneus da Raptor';mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);
 let cursor=0,serial=1,carry=0,tireAngle=null;
 const s=Array.from({length:MAX},()=>({left:0})),o=new T.Object3D(),c=new T.Color();
 function launch(q,gear,slip,index,patch){
  const [u,v]=RAPTOR_WHEELS[index], a=Math.sin(q.yaw), b=Math.cos(q.yaw);
  const r=rand(serial++), j=rand(serial++),k=rand(serial++),cross=(j-.5)*1.72;
  const direction=Math.sign(q.speed||gear||1),v0=(.64+1.26*r)*(1+Math.min(.65,slip));
  const x=q.x+u*b+(v-.19*direction)*a,z=q.z-u*a+(v-.19*direction)*b;
  const f=s[cursor++%MAX];
  Object.assign(f,{x,z,y:patch.height+.063,vx:cross*b-direction*v0*a,vz:-cross*a-direction*v0*b,
   vy:.65+r*1.7,left:.34+.46*k,age:0,scale:.030+.069*j,grain:patch.mud>.27?1:patch.loose?0:2,j});
 }
 function emit(q,dt,throttle){
  if(!q){carry=0;tireAngle=null;return;}
  const wheels=q.wheelRoll??null;
  if(Math.abs(throttle)<.11){tireAngle=wheels?.slice()??null;carry=0;return;}
  const a=Math.sin(q.yaw),b=Math.cos(q.yaw),patch=ground.sample(q.x,q.z);
  const slow=Math.min(1,Math.abs(q.speed)/3.20);
  let slip=0;
  if(tireAngle&&wheels)for(let i=0;i<4;i++)slip=Math.max(slip,Math.abs(wheels[i]-tireAngle[i]));
  tireAngle=wheels?.slice()??null;
  if(patch.depth||patch.blocked||slow<.015&&slip<.08)return;
  carry+=Math.min(.09,dt)*Math.abs(throttle)*(9+14*slow+Math.min(17,slip*26))*(patch.loose?1:.43);
  while(carry>=1){
   carry-=1;
   const front=q.front>.10&&rand(serial++)<.43, index=(front?0:2)+Math.floor(rand(serial++)*2);
   const [u,v]=RAPTOR_WHEELS[index],wheelPatch=ground.sample(q.x+u*b+v*a,q.z-u*a+v*b);
   if(!wheelPatch.depth&&!wheelPatch.blocked)launch(q,throttle,slip,index,wheelPatch);
  }
 }
 function step(dt){
  const t=Math.min(.07,dt);let count=0;
  for(const f of s){
   if(f.left<=0)continue;
   f.left-=t;if(f.left<=0)continue;
   f.age+=t;f.x+=f.vx*t;f.z+=f.vz*t;f.vy-=4.9*t;f.y+=f.vy*t;
   if(f.y<-.01){f.left=0;continue;}
   o.position.set(f.x,f.y,f.z);o.rotation.set(f.age*4+f.j,f.age*3,0);o.scale.setScalar(f.scale*(.52+Math.min(1,f.left*4)));
   o.updateMatrix();mesh.setMatrixAt(count,o.matrix);
   c.copy(f.grain===1?dark:f.grain===2?light:clay).multiplyScalar(.73+f.j*.47);mesh.setColorAt(count++,c);
  }
  mesh.count=count;mesh.visible=count>0;
  if(count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
 }
 return {mesh,emit,step,inspect:()=>s.filter(p=>p.left>0).map(p=>({...p}))};
}
