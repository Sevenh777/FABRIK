import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {arrivalFrame,arrivalCamera,localPoint,doorstep,ARRIVAL_SECONDS} from './campaign-arrival-001.js?v=002';
import {createAgroTruck} from './agro-truck-model-001.js?v=005';

const colors=[0x7f6046,0xa48c68,0x594334,0xded6ae,0x617163,0x84756c,0x5c6c75,0x3b403c,0x989255,0x736a41];
export function makeCampaignHome(scene,site){
 const root=new T.Group(),groups=colors.map(()=>[]);
 root.name='Casa da primeira safra';root.position.set(site.x,.025,site.z);root.rotation.y=site.yaw;scene.add(root);
 function box(k,x,y,z,w,h,d,a=0){
  const g=new T.BoxGeometry(w,h,d).rotateZ(a).translate(x,y,z);groups[k].push(g);
 }
 // Low threshold over an open doorway, with an accessible centre aisle.
 box(5,0,.008,0,3.86,.024,3.65);
 box(0,0,.035,2.07,2.6,.049,.74);
 for(let n=0;n<8;n++){
  const y=.17+n*.245, k=n%3===0?0:1;
  box(k,0,y,-1.77,3.78,.239,.13);
  for(const x of [-1.89,1.89])box(k,x,y,-.04,.13,.239,3.31);
  for(const x of [-1.19,1.19])box(k,x,y,1.7,1.40,.239,.13);
 }
 for(const x of [-1.86,-.51,.51,1.86])box(2,x,1,1.73,.091,1.98,.16);
 box(2,0,1.93,1.73,1.09,.15,.16);
 for(const x of [-1.29,1.29]){
  box(2,x,1.14,1.784,.69,.67,.033);
  box(6,x,1.14,1.807,.56,.51,.017);
  box(3,x,1.14,1.821,.043,.53,.019);box(3,x,1.14,1.821,.59,.041,.019);
  for(const d of [-.44,.44])box(4,x+d,1.14,1.809,.155,.57,.046);
 }
 for(const side of [-1,1]){
  box(7,side*1.04,2.31,-.01,2.46,.11,4.05,side*-.39);
  for(let i=0;i<8;i++)box(6,side*(.15+i*.28),2.792-i*.115,-.01,.027,.021,4.01,side*-.39);
  const g=new T.BufferGeometry().setFromPoints([new T.Vector3(-1.91,1.99,side*1.77),new T.Vector3(1.91,1.99,side*1.77),new T.Vector3(0,2.76,side*1.77)]);
  g.computeVertexNormals();const front=new T.Mesh(g,new T.MeshStandardMaterial({color:colors[0],side:T.DoubleSide}));root.add(front);
 }
 box(2,0,2.81,-.01,.18,.11,4.12);
 box(2,0,1.905,2.18,2.66,.07,1.06);
 for(const x of [-1.21,1.21])box(2,x,.95,2.52,.09,1.90,.10);
 // Bed and storage on the far sides; work table and mural stay off the doorway line.
 box(2,-1.28,.18,-.82,.82,.28,1.38);box(4,-1.28,.34,-.80,.80,.13,1.32);
 box(3,-1.28,.43,-1.22,.58,.09,.28);box(8,-1.28,.426,-.63,.76,.052,.78);
 box(2,1.22,.405,-1.25,1.23,.095,.53);
 for(const x of [.74,1.7])for(const z of [-1.46,-1.03])box(2,x,.213,z,.082,.38,.084);
 box(9,1.38,.51,-1.23,.31,.15,.28);box(3,1.38,.60,-1.23,.19,.035,.17);
 box(2,1.01,.475,-1.24,.57,.035,.045,-.03);box(6,.74,.487,-1.24,.15,.04,.19);
 box(2,.25,1.23,-1.679,1.28,.88,.068);
 box(3,.25,1.23,-1.632,1.09,.71,.035);
 for(let i=0;i<3;i++)box(4,.23-i*.075,1.39-i*.141,-1.609,.66-i*.13,.024,.010);
 box(0,.26,.734,-1.595,1.31,.115,.17);
 // Exterior planters and a gravel apron signal an inhabited work yard without road edits.
 for(const x of [-2.16,2.16]){
  box(5,x,.205,1.4,.31,.36,.37);box(4,x,.45,1.40,.26,.17,.26);
 }
 box(5,-2.65,.002,2.62,3.6,.024,1.63);
 for(const [i,gs] of groups.entries())if(gs.length){
  const g=mergeGeometries(gs);gs.forEach(a=>a.dispose());
  if(g)root.add(new T.Mesh(g,new T.MeshStandardMaterial({color:colors[i],roughness:.94})));
 }
 return root;
}
export function makeArrivalScene(scene,site){
 const truck=createAgroTruck(scene,{old:true});
 const actor=new T.Group();actor.name='Recém-chegado';scene.add(actor);
 const fabric=new T.MeshStandardMaterial({color:0x695642}),jeans=new T.MeshStandardMaterial({color:0x3c4e50}),
  boots=new T.MeshStandardMaterial({color:0x433627}),skin=new T.MeshStandardMaterial({color:0xc28f62});
 const block=(parent,mat,x,y,z,w,h,d)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m;
 };
 block(actor,fabric,0,.90,0,.35,.45,.22);
 block(actor,skin,0,1.217,0,.22,.23,.20);block(actor,boots,0,1.361,.02,.28,.074,.26);
 const seated=new T.Group();seated.name='Motorista';seated.position.set(-.27,0,.47);truck.root.add(seated);
 block(seated,fabric,0,1.001,0,.30,.28,.18);
 block(seated,skin,0,1.204,.028,.19,.19,.167);block(seated,boots,0,1.313,.048,.235,.055,.205);
 const legs=[],arms=[];
 for(const side of [-1,1]){
  const leg=new T.Group();actor.add(leg);leg.position.set(side*.088,.69,0);legs.push(leg);
  block(leg,jeans,0,-.31,0,.14,.62,.145);block(leg,boots,0,-.622,.04,.154,.108,.218);
  const arm=new T.Group();actor.add(arm);arm.position.set(side*.231,1.045,0);arms.push(arm);
  block(arm,fabric,0,-.166,0,.115,.33,.126);block(arm,skin,0,-.355,0,.094,.092,.101);
 }
 // A tiny fixed pool of faceted puffs. No per-frame creation or particle physics.
 const smokeSlots=12,smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshBasicMaterial({color:0x606764,transparent:true,opacity:.34,depthWrite:false}),smokeSlots);
 smoke.name='Fumaça do escapamento';smoke.frustumCulled=false;scene.add(smoke);
 const puff=new T.Object3D(),aim=new T.Vector3();
 let previous=null;
 function exhaust(t){
  let count=0;
  const interval=.32,latest=Math.floor(t/interval);
  for(let j=0;j<smokeSlots;j++){
   const birth=(latest-j)*interval,age=t-birth;
   if(birth<-.9||age>2.68)break; // Start with a little smoke already in the air.
   const e=arrivalFrame(Math.max(0,birth));if(e.motor<.06)continue;
   const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
   const q=localPoint(site,e.x-.47*c-1.38*s-.12*age,e.z+.47*s-1.38*c+.17*age);
   const hard=.7+.3*Math.sin((latest-j)*2.24),life=age/2.68;
   const size=(.09+.43*life)*hard*e.motor*(1-life**3);
   puff.position.set(q.x,.35+age*(.37+.14*hard)+.055*Math.sin(age*3.2),q.z);
   puff.rotation.set(age*.62,age*.25+j*.44,hard*.33);
   puff.scale.set(size*1.35,size*.88,size);puff.updateMatrix();
   smoke.setMatrixAt(count++,puff.matrix);
  }
  smoke.visible=count>0;smoke.count=count;
  if(count)smoke.instanceMatrix.needsUpdate=true;
 }
 return {truck,render(t,camera){
  const f=arrivalFrame(t),q=localPoint(site,f.x,f.z),a=localPoint(site,-2.17+1.65*f.step,3.07+.63*f.step);
  const travel=previous===null?0:Math.hypot(q.x-previous.x,q.z-previous.z);previous=q;
  truck.render({...q,yaw:site.yaw+f.yaw,roll:f.rattle,pitch:f.rattle*.37,ground:f.bob,steer:f.steer},travel,0);
  truck.setBreakdown(f);
  seated.visible=f.driver;
  actor.visible=f.person;
  actor.position.set(a.x,.029+.32*Math.max(0,1-f.step*2.65),a.z);
  actor.rotation.y=site.yaw+Math.PI*.38+f.lookBack*2.89;
  const gait=Math.sin(f.step*Math.PI*5.8)*.51*Math.min(1,(1-f.step)*4);
  for(let i=0;i<2;i++){legs[i].rotation.x=gait*(i?1:-1);arms[i].rotation.x=-gait*(i?1:-1);}
  exhaust(t);
  if(!camera)return;
  const frame=arrivalCamera(f,camera.aspect);
  const pos=localPoint(site,frame.x,frame.z),look=localPoint(site,frame.lookX,frame.lookZ);
  camera.position.set(pos.x,frame.y,pos.z);
  aim.set(look.x,frame.lookY,look.z);camera.lookAt(aim);
 },park(){this.render(ARRIVAL_SECONDS);},walkStart(){
  return {...localPoint(site,doorstep.x,doorstep.z),yaw:-site.yaw+.255,pitch:-.08};
 }};
}
