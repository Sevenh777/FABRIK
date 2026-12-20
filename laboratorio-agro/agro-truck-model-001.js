import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createAgroTruck(scene){
 const root=new T.Group(),sets=new Map(),wheels=[],materials=[];
 root.name='caminhao-agro';scene.add(root);
 const colors=[0x496b50,0x24312d,0xa8b1aa,0x778c82,0xe1d3a0,0xb94835,0xe9e4d6,0xb5d0d4];
 const mat=colors.map((color,i)=>new T.MeshStandardMaterial({color,roughness:.83,transparent:i===7,opacity:i===7?.31:1}));materials.push(...mat);
 function add(parent,key,g){
  if(g.index){const u=g.toNonIndexed();g.dispose();g=u;}
  if(!sets.has(parent))sets.set(parent,new Map());
  const by=sets.get(parent);if(!by.has(key))by.set(key,[]);by.get(key).push(g);
 }
 const box=(parent,k,x,y,z,w,h,d)=>add(parent,k,new T.BoxGeometry(w,h,d).translate(x,y,z));
 const tube=(parent,k,x,y,z,r,len)=>add(parent,k,new T.CylinderGeometry(r,r,len,12).rotateZ(Math.PI*.5).translate(x,y,z));
 box(root,1,0,.27,0,1.13,.23,2.74);
 box(root,0,0,.55,.78,1.16,.44,.99);
 box(root,0,0,1.30,.61,1.18,.10,.80);
 box(root,0,-.584,.96,.65,.065,.65,.82);box(root,0,.584,.96,.65,.065,.65,.82);
 box(root,1,0,.56,1.31,1.10,.29,.069);box(root,2,0,.42,1.39,1.19,.11,.15);
 for(const x of [-.43,.43])box(root,4,x,.67,1.364,.22,.13,.068);
 for(const x of [-.49,.49]){
  box(root,0,x,1.06,1.04,.10,.48,.11);
  box(root,7,x,1.067,.52,.028,.36,.62);
  box(root,1,x,.78,.42,.19,.26,.28);
  box(root,5,x,.485,-1.36,.15,.13,.048);
  box(root,2,x*1.34,1.105,.91,.15,.15,.045);
 }
 box(root,7,0,1.065,1.028,.93,.41,.02);
 box(root,7,0,1.065,.247,.93,.40,.028);
 box(root,1,0,.88,.92,1.02,.16,.17);
 const steering=new T.Group();steering.position.set(-.25,.96,.78);steering.rotation.x=-.58;root.add(steering);
 const rim=new T.TorusGeometry(.097,.012,5,11);add(steering,1,rim);
 box(steering,2,0,0,0,.143,.018,.018);
 box(root,2,0,.525,-.59,1.14,.10,1.38);
 for(const x of [-.55,.55])box(root,3,x,.72,-.58,.078,.33,1.41);
 box(root,3,0,.72,-1.25,1.10,.33,.073);
 box(root,3,0,.78,.085,1.12,.43,.073);
 for(const x of [-.58,.58])for(const z of [-.90,.95]){
  const pivot=new T.Group(),wheel=new T.Group();pivot.position.set(x,.266,z);pivot.add(wheel);root.add(pivot);
  tube(wheel,1,0,0,0,.265,.17);tube(wheel,2,x<0?-.092:.092,0,0,.12,.025);
  wheels.push({pivot,wheel,front:z>0});
 }
 for(const [p,by] of sets)for(const [k,gs] of by){
  const g=mergeGeometries(gs);gs.forEach(v=>v.dispose());if(g)p.add(new T.Mesh(g,mat[k]));
 }
 const cargoGeo=new T.BoxGeometry(.23,.135,.27,1,1,1),sacks=new T.InstancedMesh(cargoGeo,mat[6],16),tmp=new T.Object3D();
 sacks.count=0;root.add(sacks);
 for(let i=0;i<16;i++){
  tmp.position.set(-.37+(i%4)*.245,.66+(i>=12?.14:0),-.13-(Math.floor(i/4)%3)*.35);
  tmp.rotation.y=(i%3-1)*.045;tmp.updateMatrix();sacks.setMatrixAt(i,tmp.matrix);
 }
 sacks.instanceMatrix.needsUpdate=true;sacks.computeBoundingSphere();
 let roll=0,sink=0;
 const eye=new T.Vector3(-.25,1.139,.58);
 return {root,render(p,travel=0,cargo=0,slip=0,stuck=false,dt=.04){
  sink+=((stuck?.093:0)-sink)*Math.min(1,dt*7);
  root.position.set(p.x,.027-sink+(p.ground??0),p.z);root.rotation.set(p.pitch??0,p.yaw,p.roll??0,'YXZ');roll+=travel+slip;
  for(const {pivot,wheel,front} of wheels){pivot.rotation.y=front?(p.steer??0):0;wheel.rotation.x=roll/.265;}
  steering.rotation.z=-(p.steer??0)*2.6;
  sacks.count=Math.min(16,Math.ceil(cargo/2));sacks.visible=cargo>0;
 },setInterior:on=>{mat[7].opacity=on?.05:.31;},eye:out=>root.localToWorld(out.copy(eye)),
 stats:{batches:sets.size,instancedSacks:sacks.instanceMatrix.count}};
}
