import * as T from 'three';
import {addConveyor,treadTexture} from '../laboratorio-3d/conveyors-001.js';
import {DIRECTIONS} from './agro-logistics-001.js?v=001';
const BELT_WIDTH=.72,BELT_TRACK=.60,BELT_SURFACE=.26,TUNNEL_DROP=.26,tunnelSlope=-Math.atan(TUNNEL_DROP);
export function createLogisticsVisual(scene,world,network,height){
 const root=new T.Group();root.name='Logística agrícola';scene.add(root);
 const staticRoot=new T.Group(),preview=new T.Group();root.add(staticRoot,preview);
 const material=(color,metalness=.4,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const logisticsFrame=material(0x35434a,.55,.65),logisticsSteel=material(0x88979e,.65,.48),logisticsGuard=material(0xd9a12c,.35,.55),pipeBlue=material(0x36a0cf,.35,.5);
 const tunnelEntry=material(0xe6a52e,.28,.58),tunnelExit=material(0x44c9c1,.28,.58),tunnelDark=material(0x142026,.2,.75);
 const texture=treadTexture(2),beltMat=new T.MeshStandardMaterial({map:texture,roughness:.9}),tunnelTexture=texture.clone();
 tunnelTexture.center.set(.5,.5);tunnelTexture.rotation=Math.PI/2;tunnelTexture.needsUpdate=true;
 const tunnelBeltMat=new T.MeshStandardMaterial({map:tunnelTexture,roughness:.9});
 const boxGeo=new Map();
 function box(w,h,d,x,y,z,mat,g){const k=[w,h,d].join(',');let geo=boxGeo.get(k);if(!geo){geo=new T.BoxGeometry(w,h,d);boxGeo.set(k,geo);}const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;}
 const conveyor=(x,z,dir,parent,curve=0)=>addConveyor(parent,x,z,dir,curve,beltMat);
 // These terminal and junction geometries are the same dimensions and
 // construction as the official FABRIK 3D inline model functions.
 function tunnelModel(role,parent){
  const g=new T.Group();parent.add(g);
  const entry=role==='in',accent=entry?tunnelEntry:tunnelExit,sign=entry?1:-1,length=Math.hypot(1,TUNNEL_DROP);
  box(.98,.075,.78,0,.04,0,logisticsFrame,g);
  const ramp=new T.Group();ramp.position.set(0,BELT_SURFACE-TUNNEL_DROP/2,0);ramp.rotation.z=sign*tunnelSlope;g.add(ramp);
  box(length,.06,BELT_WIDTH,0,-.05,0,logisticsFrame,ramp);
  box(length,.032,BELT_TRACK,0,-.016,0,tunnelBeltMat,ramp);
  for(const z of [-.33,.33])box(length,.08,.06,0,.025,z,accent,ramp);
  const portal=sign*.33;
  for(const z of [-.34,.34])box(.23,.43,.075,portal,.215,z,logisticsFrame,g);
  box(.23,.08,.755,portal,.47,0,logisticsFrame,g);
  box(.23,.035,.755,portal,.5275,0,accent,g);
  box(.04,.20,.59,sign*.49,.09,0,tunnelDark,g);
  g.add(new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-.27,.56,0),.54,entry?0xffc657:0x6effeb,.14,.12));return g;
 }
 function junctionModel(m,x,z,parent){
  const g=new T.Group();parent.add(g);
  const [sx,sz]=DIRECTIONS[(m.dir+(m.flip?1:3))%4],[dx,dz]=DIRECTIONS[m.dir];
  conveyor(x,z,m.dir,g);conveyor(x+sx,z+sz,m.dir,g);
  const cx=x+sx*.5,cz=z+sz*.5;
  box(Math.abs(sx)+.18,.18,Math.abs(sz)+.18,cx,.18,cz,logisticsFrame,g);
  box(Math.abs(sx)+.18,.06,Math.abs(sz)+.18,cx,.30,cz,logisticsSteel,g);
  box(Math.abs(sx)*.54+.20,.10,Math.abs(sz)*.54+.20,cx,.40,cz,m.type==='split'?logisticsGuard:logisticsSteel,g);
  box(.24,.08,.24,cx,.49,cz,logisticsFrame,g);
  box(.13,.025,.13,cx,.5425,cz,m.type==='split'?logisticsGuard:pipeBlue,g);
  if(m.type==='merge')box(Math.abs(dx)*.10+Math.abs(sx)*.67,.19,Math.abs(dz)*.10+Math.abs(sz)*.67,x+sx+dx*.45,.355,z+sz+dz*.45,logisticsGuard,g);
  return g;
 }
 const pose=new T.Object3D(),cargoGeo=new T.BoxGeometry(.38,.18,.36);
 const cargoMats={wheat:material(0xd8b16a,.0,.95),corn:material(0xf0c747,.0,.95),canola:material(0x6a8137,.0,.95)};
 const cargo={};
 function sync(){
  for(const m of staticRoot.children)if(m.isInstancedMesh)m.dispose();
  staticRoot.clear();const staged=new T.Group(),bins=new Map();
  for(const [i,m] of network.nodes){const p=world.coords(i);let g;
   if(m.type==='belt')g=conveyor(p.x,p.z,m.dir,staged,network.curve(i,m));
   else if(m.type==='tunnel'){g=tunnelModel(m.role,staged);g.position.set(p.x,0,p.z);g.rotation.y=-m.dir*Math.PI/2;}
   else g=junctionModel(m,p.x,p.z,staged);
   g.position.y=height(p.x,p.z);
  }
  staged.updateMatrixWorld(true);
  staged.traverse(o=>{if(!o.isMesh)return;const k=o.geometry.uuid+':'+o.material.uuid,bin=bins.get(k)||{geo:o.geometry,mat:o.material,matrices:[]};bin.matrices.push(o.matrixWorld.clone());bins.set(k,bin);});
  for(const {geo,mat,matrices} of bins.values()){
   const m=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();staticRoot.add(m);
  }
  for(const m of Object.values(cargo)){root.remove(m);m.dispose();}
  for(const [k,mat] of Object.entries(cargoMats)){const m=new T.InstancedMesh(cargoGeo,mat,Math.max(1,network.nodes.size));m.count=0;m.frustumCulled=false;cargo[k]=m;root.add(m);}
 }
 const ghostGeo=new T.BoxGeometry(.90,.055,.90),good=new T.MeshBasicMaterial({color:0x8ae5a0,transparent:true,opacity:.65,depthWrite:false}),bad=new T.MeshBasicMaterial({color:0xf36356,transparent:true,opacity:.65,depthWrite:false});
 function showPreview(entries,valid,points=[]){
  preview.clear();
  const spots=entries?.length?entries.map(([i,m])=>({i,m})):points.map(p=>({i:world.idx(p.x,p.z)}));
  for(const {i,m} of spots){if(i<0)continue;const p=world.coords(i),coords=[p];if(m&&(m.type==='split'||m.type==='merge')){const [dx,dz]=DIRECTIONS[(m.dir+(m.flip?1:3))%4];coords.push({x:p.x+dx,z:p.z+dz});}
   for(const q of coords){const h=height(q.x,q.z);const tile=new T.Mesh(ghostGeo,valid?good:bad);tile.position.set(q.x,h+.09,q.z);preview.add(tile);
    if(m){const [dx,dz]=DIRECTIONS[m.dir],arrow=new T.ArrowHelper(new T.Vector3(dx,0,dz),new T.Vector3(q.x-dx*.3,h+.16,q.z-dz*.3),.66,0xffe2a0,.18,.14);preview.add(arrow);}
   }
  }
 }
 function update(alpha,dt){
  texture.offset.y=(texture.offset.y+dt*2.5)%1;tunnelTexture.offset.x=(tunnelTexture.offset.x+dt*2.5)%1;
  const counts={wheat:0,corn:0,canola:0};
  for(const [i,m] of network.nodes){if(!m.item)continue;const end=world.coords(i),t=network.moves.get(i);let x=end.x,z=end.z,y=height(x,z)+.36;
   if(t&&t.underground){if(alpha<.72)continue;const [dx,dz]=DIRECTIONS[m.dir],a=(alpha-.72)/.28;x-=dx*.5*(1-a);z-=dz*.5*(1-a);y=height(x,z)+.12+.24*a;}
   else if(t){const start=world.coords(t.from),previous=network.nodes.get(t.from),raw=world.coords(t.raw);
    const route=[start];
    if(previous?.type==='split'&&t.lane===1)route.push(world.coords(network.side(t.from,previous)));
    route.push(raw);
    if(raw.x!==end.x||raw.z!==end.z)route.push(end);
    const part=Math.min(route.length-2,Math.floor(alpha*(route.length-1))),a=alpha*(route.length-1)-part,q=route[part],r=route[part+1];
    x=q.x+(r.x-q.x)*a;z=q.z+(r.z-q.z)*a;
    y=height(x,z)+.36;
   }
   pose.position.set(x,y,z);pose.rotation.set(0,-m.dir*Math.PI/2,0);pose.updateMatrix();cargo[m.item].setMatrixAt(counts[m.item]++,pose.matrix);
  }
  for(const [k,m] of Object.entries(cargo)){m.count=counts[k];m.instanceMatrix.needsUpdate=true;}
 }
 sync();return {root,sync,showPreview,clearPreview:()=>preview.clear(),update};
}
