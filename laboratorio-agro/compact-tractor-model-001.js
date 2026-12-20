import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createCompactRig(scene){
 const root=new T.Group(),cart=new T.Group(),bed=new T.Group(),tools=new T.Group(),steer=new T.Group(),wheels=[],rollWheels=[];
 const draws=new Map();
 root.name='agro-trator-pequeno';cart.name='agro-carretinha';root.rotation.order='YXZ';scene.add(root,cart);
 const mats=[0xb95937,0x2e3836,0xc4b796,0x84998f,0x556d79,0xdebb72,0xebdba8,0x252c2d].map(color=>new T.MeshStandardMaterial({color,roughness:.83}));
 function add(p,k,g){
  if(g.index){const v=g.toNonIndexed();g.dispose();g=v;}
  if(!draws.has(p))draws.set(p,new Map());
  const m=draws.get(p);if(!m.has(k))m.set(k,[]);m.get(k).push(g);
 }
 const box=(p,k,x,y,z,w,h,d,az=0)=>add(p,k,new T.BoxGeometry(w,h,d).rotateX(az).translate(x,y,z));
 const tire=(p,k,x,r,len)=>add(p,k,new T.CylinderGeometry(r,r,len,12).rotateZ(Math.PI*.5).translate(x,0,0));
 const c=(p,k,x,y,z,r,len)=>add(p,k,new T.CylinderGeometry(r,r,len,8).translate(x,y,z));
 function wheel(p,x,z,r,w,front){
  const pivot=new T.Group(),spin=new T.Group();pivot.position.set(x,r,z);p.add(pivot);pivot.add(spin);
  tire(spin,1,0,r,w);tire(spin,2,Math.sign(x)*(w*.51),r*.49,.038);
  if(p===root)wheels.push({pivot,spin,front,r});else rollWheels.push({spin,r});
 }
 box(root,1,0,.30,0,.57,.19,1.38);
 box(root,0,0,.58,.38,.53,.34,.73);
 box(root,3,0,.772,.38,.475,.045,.69);
 box(root,7,0,.59,.766,.40,.274,.039);
 for(let j=0;j<5;j++)box(root,2,0,.479+j*.057,.793,.35,.016,.02);
 for(const x of [-.20,.20])box(root,6,x,.68,.796,.068,.068,.042);
 for(const x of [-.25,.25]){
  c(root,7,x,.83,.27,.036,.30);
  box(root,0,x*1.65,.67,-.31,.19,.08,.54,.13);
  box(root,1,x,.39,-.08,.085,.065,.29);
  box(root,3,x,.98,-.53,.053,1.04,.055);
  box(root,2,x,.50,-.68,.03,.115,.08);
 }
 box(root,3,0,1.49,-.53,.56,.052,.055);
 box(root,1,0,.64,-.30,.30,.08,.28);
 box(root,1,0,.78,-.46,.29,.25,.068,.10);
 box(root,1,0,.64,.06,.22,.35,.15,-.23);
 box(root,2,0,.36,-.737,.19,.08,.164);
 steer.position.set(0,.901,.063);steer.rotation.x=-.59;root.add(steer);
 add(steer,1,new T.TorusGeometry(.114,.013,5,12));box(steer,3,0,0,0,.167,.015,.02);
 for(const s of [-1,1]){
  wheel(root,s*.40,-.38,.381,.192,false);wheel(root,s*.365,.44,.222,.135,true);
 }
 // The light implements are narrower than the tractor's wheels.
 const plow=new T.Group(),seeder=new T.Group();
 tools.position.set(0,.42,-.62);root.add(tools);tools.add(plow,seeder);
 box(plow,2,0,-.14,-.26,.55,.071,.26);
 for(const x of [-.22,0,.22]){
  box(plow,3,x,-.245,-.27,.059,.22,.08,-.32);
  box(plow,1,x,-.35,-.25,.105,.048,.18,-.35);
 }
 box(seeder,4,0,-.22,-.22,.60,.16,.28);
 box(seeder,5,0,-.122,-.22,.56,.051,.24);
 for(const x of [-.24,0,.24])box(seeder,3,x,-.345,-.26,.044,.16,.07,-.30);
 // Trailer towbar stays on the chassis while the bed tips on the rear hinge.
 box(cart,1,0,.28,.059,.87,.13,1.18);
 box(cart,3,0,.310,.787,.10,.085,.43);
 c(cart,2,0,.314,1.016,.071,.05);
 for(const x of [-.48,.48])wheel(cart,x,0,.251,.134,false);
 bed.position.set(0,.38,-.61);cart.add(bed);
 box(bed,4,0,0,.55,.94,.11,1.22);
 for(const x of [-.46,.46])box(bed,4,x,.186,.55,.067,.37,1.20);
 box(bed,4,0,.185,1.125,.908,.37,.069);
 const tail=new T.Group();tail.position.set(0,.36,-.025);bed.add(tail);
 box(tail,4,0,-.168,0,.914,.34,.071);
 for(const x of [-.33,.33])box(tail,5,x,-.206,-.042,.12,.077,.048);
 const grain=new T.Group();bed.add(grain);
 box(grain,5,0,.143,.553,.85,.18,1.083);
 box(grain,6,.025,.224,.55,.775,.064,.99);
 for(const [p,by] of draws)for(const [k,gs] of by){
  const g=mergeGeometries(gs);gs.forEach(v=>v.dispose());if(g)p.add(new T.Mesh(g,mats[k]));
 }
 let spin=0,cartSpin=0,tip=0,toolY=0,sink=0,previous=null;
 const eye=new T.Vector3(0,1.255,-.20);
 return {root,cart,bed,eye:out=>root.localToWorld(out.copy(eye)),setInterior:()=>{},
  render(p,t,{travel=0,slip=0,stuck=false,dt=.04,cargo=0,tool=null,down=false,tipping=false}={}){
   sink+=((stuck?.064:0)-sink)*Math.min(1,dt*7);
   root.position.set(p.x,.026-sink,p.z);root.rotation.y=p.yaw;spin+=travel+slip;
   for(const w of wheels){w.pivot.rotation.y=w.front?p.steer??0:0;w.spin.rotation.x=spin/w.r;}
   steer.rotation.z=-(p.steer??0)*2.6;
   plow.visible=tool==='plow';seeder.visible=tool==='seed';
   toolY+=((down?0:-.28)-toolY)*Math.min(1,dt*9);tools.rotation.x=toolY;
   cart.visible=!!t;if(!t)return;
   cart.position.set(t.x,.026,t.z);cart.rotation.y=t.yaw;
   if(previous){const d=Math.hypot(t.x-previous.x,t.z-previous.z);if(d<1)cartSpin+=Math.sign(travel||1)*d;}
   previous={x:t.x,z:t.z};for(const w of rollWheels)w.spin.rotation.x=cartSpin/w.r;
   tip+=((tipping?-.62:0)-tip)*Math.min(1,dt*5);bed.rotation.x=tip;tail.rotation.x=tipping?-.68:0;
   grain.visible=cargo>0||tipping;grain.scale.y=tipping?.40:Math.min(1,.34+cargo/30);
  }
 };
}
