import * as T from 'three';
import {addConveyor,treadTexture} from '../laboratorio-3d/conveyors-001.js';
import {DIRECTIONS,isProcessor,isStorage,isLongMachine,LOGISTICS_ITEMS} from './agro-logistics-001.js?v=003';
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
 // SET7 agricultural equipment: the rear receiving mouth and forward
 // discharge both line up with the standard belt at y=.26.
 const green=material(0x31563e,.27,.68),cast=material(0xa7ada6,.62,.49),cream=material(0xd7c9a9,.18,.72),rubber=material(0x282c29,.04,.88);
 const portIn=material(0x3f9cdb,.22,.44),portOut=material(0xe6a32d,.25,.5);
 const cylinders=new Map();
 function cylinder(rt,rb,h,x,y,z,mat,g,axis='y',segments=12){
  const k=[rt,rb,h,axis,segments].join(',');let geo=cylinders.get(k);
  if(!geo){geo=new T.CylinderGeometry(rt,rb,h,segments);if(axis==='x')geo.rotateZ(Math.PI/2);if(axis==='z')geo.rotateX(Math.PI/2);cylinders.set(k,geo);}
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;
 }
 const moving=new Map();
 function processorModel(i,m,p,parent){
  const g=new T.Group();parent.add(g);g.position.set(p.x,0,p.z);g.rotation.y=-m.dir*Math.PI/2;
  // Two connected belt segments through the exact footprint, exposed at the ends.
  conveyor(0,0,0,g);conveyor(1,0,0,g);
  box(1.82,.10,.88,.50,.05,0,logisticsFrame,g);
  for(const x of [.05,.96])for(const z of [-.35,.35])box(.12,.43,.10,x,.31,z,green,g);
  box(.99,.18,.76,.5,.50,0,green,g);
  if(m.type==='mill'){
   // Funnel into a cylindrical grinding chamber and external ribbed motor.
   cylinder(.31,.125,.31,.24,1.05,0,cast,g,'y',8);
   cylinder(.29,.29,.46,.49,.77,0,green,g,'z');
   cylinder(.26,.26,.055,.49,.77,.255,cast,g,'z');
   cylinder(.13,.13,.25,.73,.69,.39,logisticsFrame,g,'x');
   for(let j=0;j<5;j++)cylinder(.145,.145,.025,.63+j*.04,.69,.39,cast,g,'x');
   box(.38,.18,.40,.90,.44,0,cast,g);
   box(.33,.06,.34,1.01,.33,0,cream,g);
  }else{
   // Screw press with enclosed ribbed body, hopper and a capped oil outlet.
   cylinder(.26,.10,.30,.23,1.03,0,cast,g,'y',8);
   cylinder(.20,.20,.74,.56,.72,0,green,g,'x');
   for(let j=0;j<6;j++)cylinder(.215,.215,.035,.27+j*.11,.72,0,cast,g,'x');
   cylinder(.13,.13,.21,.99,.72,0,logisticsFrame,g,'x');
   cylinder(.075,.075,.30,.92,.51,0,cast,g);
   box(.30,.10,.30,1.06,.33,0,cream,g);
  }
  // Fixed blue intake and orange discharge collars, with arrows above them.
  for(const [x,mat,color] of [[-.44,portIn,0x53c5ff],[1.44,portOut,0xffb83d]]){
   for(const z of [-.35,.35])box(.11,.25,.10,x,.40,z,mat,g);
   box(.11,.07,.80,x,.56,0,mat,g);
   g.add(new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(x-.22,.66,0),.44,color,.15,.13));
  }
  const wheel=new T.Group();wheel.position.set(.48,.76,.265);wheel.rotation.x=Math.PI/2;g.add(wheel);
  cylinder(.105,.105,.05,0,0,0,logisticsFrame,wheel);
  for(let j=0;j<3;j++){const f=box(.20,.04,.027,0,.035,0,cream,wheel);f.rotation.y=j*Math.PI/3;}
  // The rotating hub must remain independent of the static instance batches.
  wheel.userData.processorMoving=true;moving.set(i,{wheel,g});return g;
 }
 // Tall grain bin with corrugated galvanized walls, conical roof, ladder,
 // safe ground-level dumping grate and transfer chute aligned to the belt.
 const galvanized=material(0xb1b9b7,.65,.48),rib=material(0x697675,.58,.61),concrete=material(0x9c9b8d,.0,.92);
 function storageModel(i,m,p,parent){
  const g=new T.Group();parent.add(g);g.position.set(p.x,0,p.z);g.rotation.y=-m.dir*Math.PI/2;
  conveyor(0,0,0,g);conveyor(1,0,0,g);
  box(1.95,.095,.95,.5,.045,0,concrete,g);
  // Inlet is a reinforced receiving pit and can be approached by a trailer.
  for(let x=-.30;x<=.30;x+=.12)box(.05,.025,.57,x,.274,0,rib,g);
  for(const z of [-.36,.36])box(.88,.045,.055,0,.31,z,portIn,g);
  if(m.type==='silo'){
   const z=(m.flip?1:-1)*.81;
   box(1.72,.12,1.18,.5,.06,z,concrete,g);
   for(const x of [.02,.98])for(const dz of [-.40,.40])box(.085,.71,.085,x,.42,z+dz,green,g);
   cylinder(.64,.17,.42,.50,.83,z,galvanized,g,'y',16);
   cylinder(.64,.64,1.70,.50,1.89,z,galvanized,g,'y',20);
   for(let j=0;j<13;j++)cylinder(.649,.649,.035,.50,1.10+j*.13,z,rib,g,'y',20);
   cylinder(.075,.70,.36,.50,2.92,z,galvanized,g,'y',20);
   cylinder(.088,.088,.15,.50,3.13,z,rib,g,'y',10);
   // Vertical service ladder, clear of the receiving and discharge belts.
   const lx=1.16;for(const dz of [-.15,.15])box(.035,2.33,.035,lx,1.42,z+dz,rib,g);
   for(let k=0;k<12;k++)box(.045,.025,.34,lx,.34+k*.18,z,cast,g);
   box(.25,.08,.42,1.07,2.66,z,cast,g);
   for(const zz of [z-.20,z+.20])box(.24,.04,.035,1.07,2.85,zz,rib,g);
   // Auger enclosure links the bottom cone to the covered discharge side.
   box(.40,.22,.55,.89,.55,z*.5,green,g);
   cylinder(.13,.13,.55,1.03,.55,z*.33,cast,g,'z');
   box(.28,.16,.32,1.10,.44,0,cast,g);
   box(.24,.06,.31,1.18,.33,0,green,g);
  }else{
   // Compact agricultural warehouse for packaged products.
   box(1.16,.68,.70,.62,.73,0,green,g);
   for(let j=0;j<6;j++)box(.025,.58,.025,.12+j*.20,.73,-.36,cast,g);
   box(1.22,.07,.76,.62,1.12,0,galvanized,g);
   for(const x of [.16,1.07])for(const z of [-.32,.32])box(.065,.37,.065,x,.35,z,cast,g);
   box(.29,.18,.41,1.05,.44,0,cast,g);
  }
  for(const [x,mat,color] of [[-.44,portIn,0x53c5ff],[1.44,portOut,0xffb83d]]){
   for(const z of [-.35,.35])box(.11,.22,.10,x,.39,z,mat,g);
   box(.11,.07,.80,x,.55,0,mat,g);
   g.add(new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(x-.22,.67,0),.44,color,.15,.13));
  }
  return g;
 }
 const pose=new T.Object3D(),cargoGeo=new T.BoxGeometry(.38,.18,.36),sackGeo=new T.CapsuleGeometry(.145,.14,3,6).rotateZ(Math.PI/2),oilGeo=new T.CylinderGeometry(.115,.115,.25,8);
 const cargoMats={wheat:material(0xd8b16a,.0,.95),corn:material(0xf0c747,.0,.95),canola:material(0x6a8137,.0,.95),flour:material(0xece6cf,.0,.92),cornmeal:material(0xe8bc62,.0,.91),oil:material(0xe8a226,.15,.48)};
 const cargo={};
 function sync(){
  for(const m of staticRoot.children)if(m.isInstancedMesh)m.dispose();
  staticRoot.clear();moving.clear();const staged=new T.Group(),bins=new Map();
  for(const [i,m] of network.nodes){const p=world.coords(i);let g;
   if(m.type==='belt')g=conveyor(p.x,p.z,m.dir,staged,network.curve(i,m));
   else if(m.type==='tunnel'){g=tunnelModel(m.role,staged);g.position.set(p.x,0,p.z);g.rotation.y=-m.dir*Math.PI/2;}
   else if(isProcessor(m.type))g=processorModel(i,m,p,staged);
   else if(isStorage(m.type))g=storageModel(i,m,p,staged);
   else g=junctionModel(m,p.x,p.z,staged);
   g.position.y=height(p.x,p.z);
  }
  staged.updateMatrixWorld(true);
  staged.traverse(o=>{if(!o.isMesh||o.parent?.userData.processorMoving)return;const k=o.geometry.uuid+':'+o.material.uuid,bin=bins.get(k)||{geo:o.geometry,mat:o.material,matrices:[]};bin.matrices.push(o.matrixWorld.clone());bins.set(k,bin);});
  for(const {geo,mat,matrices} of bins.values()){
   const m=new T.InstancedMesh(geo,mat,matrices.length);matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();staticRoot.add(m);
  }
  for(const {wheel} of moving.values()){wheel.matrixWorld.decompose(wheel.position,wheel.quaternion,wheel.scale);staticRoot.add(wheel);}
  for(const m of Object.values(cargo)){root.remove(m);m.dispose();}
  for(const [k,mat] of Object.entries(cargoMats)){const m=new T.InstancedMesh(k==='oil'?oilGeo:k==='flour'||k==='cornmeal'?sackGeo:cargoGeo,mat,Math.max(1,network.nodes.size));m.count=0;m.frustumCulled=false;cargo[k]=m;root.add(m);}
 }
 const ghostGeo=new T.BoxGeometry(.90,.055,.90),good=new T.MeshBasicMaterial({color:0x8ae5a0,transparent:true,opacity:.65,depthWrite:false}),bad=new T.MeshBasicMaterial({color:0xf36356,transparent:true,opacity:.65,depthWrite:false});
 function showPreview(entries,valid,points=[]){
  preview.clear();
  const spots=entries?.length?entries.map(([i,m])=>({i,m})):points.map(p=>({i:world.idx(p.x,p.z)}));
  for(const {i,m} of spots){if(i<0)continue;const p=world.coords(i),coords=[p];if(m&&(m.type==='split'||m.type==='merge')){const [dx,dz]=DIRECTIONS[(m.dir+(m.flip?1:3))%4];coords.push({x:p.x+dx,z:p.z+dz});}else if(m&&isLongMachine(m.type)){const [dx,dz]=DIRECTIONS[m.dir];coords.push({x:p.x+dx,z:p.z+dz});if(m.type==='silo'){const [sx,sz]=DIRECTIONS[(m.dir+(m.flip?1:3))%4];coords.push({x:p.x+sx,z:p.z+sz},{x:p.x+dx+sx,z:p.z+dz+sz});}}
   for(const q of coords){const h=height(q.x,q.z);const tile=new T.Mesh(ghostGeo,valid?good:bad);tile.position.set(q.x,h+.09,q.z);preview.add(tile);
    if(m){const [dx,dz]=DIRECTIONS[m.dir],arrow=new T.ArrowHelper(new T.Vector3(dx,0,dz),new T.Vector3(q.x-dx*.3,h+.16,q.z-dz*.3),.66,0xffe2a0,.18,.14);preview.add(arrow);}
   }
  }
 }
 function update(alpha,dt){
  texture.offset.y=(texture.offset.y+dt*2.5)%1;tunnelTexture.offset.x=(tunnelTexture.offset.x+dt*2.5)%1;
  const counts=Object.fromEntries(Object.keys(LOGISTICS_ITEMS).map(k=>[k,0]));
  for(const [i,{wheel}] of moving){const m=network.nodes.get(i);if(m?.input&&!m.item)wheel.rotateY(dt*12);}
  for(const [i,m] of network.nodes){if(!m.item)continue;const end=world.coords(network.outputCell(i,m)),t=network.moves.get(i);let x=end.x,z=end.z,y=height(x,z)+(m.item==='oil'?.395:.36);
   if(t&&t.underground){if(alpha<.72)continue;const [dx,dz]=DIRECTIONS[m.dir],a=(alpha-.72)/.28;x-=dx*.5*(1-a);z-=dz*.5*(1-a);y=height(x,z)+.12+.24*a;}
   else if(t){const start=world.coords(t.fromRaw??t.from),previous=network.nodes.get(t.from),raw=world.coords(t.raw);
    const route=[start];
    if(previous?.type==='split'&&t.lane===1)route.push(world.coords(network.side(t.from,previous)));
    route.push(raw);
    if(raw.x!==end.x||raw.z!==end.z)route.push(end);
    const part=Math.min(route.length-2,Math.floor(alpha*(route.length-1))),a=alpha*(route.length-1)-part,q=route[part],r=route[part+1];
    x=q.x+(r.x-q.x)*a;z=q.z+(r.z-q.z)*a;
    y=height(x,z)+(m.item==='oil'?.395:.36);
   }
   pose.position.set(x,y,z);pose.rotation.set(0,-m.dir*Math.PI/2,0);pose.updateMatrix();cargo[m.item].setMatrixAt(counts[m.item]++,pose.matrix);
  }
  for(const [k,m] of Object.entries(cargo)){m.count=counts[k];m.instanceMatrix.needsUpdate=true;}
 }
 sync();return {root,sync,showPreview,clearPreview:()=>preview.clear(),update};
}
