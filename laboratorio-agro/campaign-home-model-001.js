import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {arrivalFrame,arrivalCamera,localPoint,doorstep,ARRIVAL_SECONDS,CABIN} from './campaign-arrival-001.js?v=005';
import {makeCabinShell,mergeInto,paint} from './campaign-cabin-shell-001.js?v=002';
import {createAgroTruck} from './agro-truck-model-001.js?v=007';

const colors=[0x926f4e,0xb19672,0x60452d,0xe9dfc7,0x64765f,0x8d7c69,0x77838a,0x363d3c,0x879575,0x806546,0xc2a47b,0xd8c6ac,0x593c25,0x8f988c];
function grain(kind){
 const w=128,h=64,pixels=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const v=Math.sin(x*12.9898+y*78.233)*43758.5453,noise=v-Math.floor(v);
  const stripes=kind==='cloth'?((x%4===0||y%4===0)?-13:0):
   13*Math.sin(y*1.9+Math.sin(x*.065)*2)+8*Math.sin(y*.63+Math.sin(x*.032)*4);
  const knot=kind==='wood'?30*Math.exp(-((x-36)**2/190+(y-33)**2/16)):0;
  const n=Math.max(100,Math.min(255,218+stripes+18*(noise-.5)-knot)),i=(y*w+x)*4;
  pixels[i]=pixels[i+1]=pixels[i+2]=n;pixels[i+3]=255;
 }
 const t=new T.DataTexture(pixels,w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}

export function makeCampaignHome(scene,site){
 const root=new T.Group(),inside=new T.Group(),groups=colors.map(()=>[]);
 const wood=grain('wood'),cloth=grain('cloth'),mats=colors.map((color,i)=>new T.MeshStandardMaterial({color,
  roughness:[6,7,13].includes(i)?.58: .95,metalness:[6,13].includes(i)?.28:0,
  map:[0,1,2,9,10,12].includes(i)?wood:[3,4,8,11].includes(i)?cloth:null}));
 const detail=(parent,geo,k,x,y,z)=>{const m=new T.Mesh(geo,mats[k]);m.position.set(x,y,z);parent.add(m);return m;};
 const solid=(parent,k,x,y,z,w,h,d)=>detail(parent,new T.BoxGeometry(w,h,d),k,x,y,z);
 const cylinder=(parent,k,x,y,z,r1,r2,h,n=9)=>detail(parent,new T.CylinderGeometry(r1,r2,h,n),k,x,y,z);

 // A casca fica na raiz; os móveis mantêm as medidas de sempre, só que sobre o piso elevado.
 root.name='Casa da primeira safra';root.position.set(site.x,.025,site.z);root.rotation.y=site.yaw;scene.add(root);
 inside.name='Interior da cabana';inside.position.y=CABIN.floor-.038;root.add(inside);
 const finish=(o={})=>new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.93,...o});
 const surface={wood:finish({map:wood}),cloth:finish({map:cloth}),plain:finish({metalness:.06}),tin:finish({roughness:.72,metalness:.18,side:T.DoubleSide})};
 const kind=i=>[0,1,2,9,10,12].includes(i)?'wood':[3,4,8,11].includes(i)?'cloth':'plain';
 // Junta as peças soltas de um grupo em até três malhas, sem tocar nos grupos móveis.
 function bake(group,moving=[]){
  const parts={wood:[],cloth:[],plain:[]},old=[];group.updateMatrixWorld(true);const inverse=new T.Matrix4().copy(group.matrixWorld).invert();
  const visit=o=>{if(moving.includes(o))return;if(o.isMesh&&mats.includes(o.material)){const k=mats.indexOf(o.material);
   parts[kind(k)].push(paint(o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)),colors[k]));old.push(o);}o.children.forEach(visit);};
  group.children.forEach(visit);for(const o of old){o.removeFromParent();o.geometry.dispose();}
  for(const [k,list] of Object.entries(parts))mergeInto(group,list,surface[k],group.name);
 }
 function box(k,x,y,z,w,h,d,a=0){
  const g=new T.BoxGeometry(w,h,d).rotateZ(a).translate(x,y,z);groups[k].push(g);
 }
 // Individual floorboards and subtle seams; no shiny plastic floor.
 for(let j=0;j<12;j++)for(let i=0;i<2;i++){
  const z=-1.63+j*.296,split=j%2===0?.33:-.38;
  const a=i===0?-1.78:split,b=i===0?split:1.78;
  box((j+i)%3===0?0:10,(a+b)/2,.027,z,b-a-.011,.022,.285);
 }
 // Raised timber bed with rails, linen cushion, fabric blanket and stitched edge.
 for(const x of [-1.66,-.90])for(const z of [-1.46,-.17])box(2,x,.155,z,.075,.27,.075);
 for(const x of [-1.65,-.91])box(12,x,.255,-.81,.074,.16,1.39);
 box(2,-1.28,.26,-.81,.78,.062,1.33);
 box(10,-1.28,.46,-1.48,.85,.49,.084);
 for(const x of [-1.60,-1.30,-1.00])box(12,x,.48,-1.42,.075,.36,.05);
 box(11,-1.28,.34,-.80,.78,.15,1.26);
 const pillow=detail(inside,new T.SphereGeometry(1,14,8),3,-1.28,.432,-1.23);pillow.scale.set(.30,.07,.19);
 box(8,-1.28,.441,-.54,.79,.044,.83);box(8,-.884,.393,-.54,.042,.115,.83);
 for(let i=0;i<4;i++)box(4,-1.28,.467,-.89+i*.22,.78,.009,.016);
 // Small writing desk with visible rails, a drawer, wood planks and chair.
 for(const x of [.75,1.67])for(const z of [-1.48,-1.02])box(2,x,.223,z,.073,.39,.075);
 for(const x of [.75,1.67])box(12,x,.14,-1.25,.04,.041,.45);
 for(let i=0;i<3;i++)box(10,1.22,.427,-1.445+i*.18,1.11,.065,.173);
 box(2,1.22,.347,-.983,.98,.10,.046);box(0,1.32,.338,-.948,.40,.075,.036);
 box(13,1.32,.34,-.924,.10,.019,.023);
 const cup=cylinder(inside,6,1.53,.51,-1.34,.052,.041,.105);
 const handle=detail(inside,new T.TorusGeometry(.034,.012,5,12),6,1.59,.51,-1.34);handle.rotation.y=Math.PI/2;
 box(4,.94,.476,-1.28,.24,.035,.32);box(3,.94,.496,-1.28,.22,.008,.30);
 for(const x of [1.15,1.52])for(const z of [-.80,-.40])box(2,x,.16,z,.054,.29,.054);
 box(0,1.335,.30,-.60,.46,.065,.48);
 for(const x of [1.15,1.52])box(2,x,.49,-.40,.062,.42,.062);
 for(const y of [.48,.64])box(10,1.335,y,-.40,.42,.10,.043);
 // Back-wall rack, physically attached hooks and identifiable tools.
 box(12,.08,1.09,-1.62,1.29,.18,.06);
 for(const x of [-.48,.03,.54]){box(13,x,1.10,-1.563,.048,.06,.065);box(6,x,1.15,-1.53,.037,.12,.04);}
 const tools=new T.Group();tools.name='Ferramentas no suporte';inside.add(tools);
 function shaft(x,y,z,len,angle=0){
  const a=cylinder(tools,10,x,y,z,.022,.026,len);a.rotation.z=angle;return a;
 }
 shaft(-.48,.84,-1.465,.75,-.10);
 solid(tools,6,-.52,.46,-1.44,.27,.056,.095).rotation.z=-.10;
 shaft(.00,.87,-1.465,.72,.08);
 const sickle=detail(tools,new T.TorusGeometry(.122,.021,5,15,2.55),6,.04,.51,-1.43);sickle.rotation.z=-.6;
 shaft(.53,.82,-1.465,.70,-.09);
 solid(tools,6,.50,.46,-1.43,.23,.17,.032).rotation.z=-.09;
 for(const x of [.43,.5,.57])solid(tools,13,x,.38,-1.43,.029,.08,.031);
 // Storage chest (real hinged lid; seed sacks sit inside).
 const chest=new T.Group();chest.name='Baú de sementes';chest.position.set(1.30,0,.88);chest.rotation.y=-Math.PI/2;inside.add(chest);
 solid(chest,12,0,.11,0,.65,.13,.49);
 for(const x of [-.29,.29])solid(chest,10,x,.26,0,.065,.27,.48);
 for(const z of [-.21,.21])solid(chest,10,0,.26,z,.58,.27,.063);
 for(const x of [-.24,.24])for(const z of [-.225,.225])solid(chest,7,x,.26,z,.065,.30,.021);
 const lid=new T.Group();lid.name='Tampa articulada';lid.position.set(0,.407,-.235);chest.add(lid);
 solid(lid,2,0,.02,.235,.67,.067,.50);
 for(let i=0;i<3;i++)solid(lid,10,0,.063,.083+i*.15,.66,.028,.14);
 for(const x of [-.24,.24])solid(lid,7,x,.078,.235,.056,.020,.49);
 solid(lid,13,0,.015,.49,.11,.075,.019);
 solid(chest,7,0,.36,.252,.09,.10,.024);
 const bags=new T.Group();bags.name='Sementes de trigo';chest.add(bags);
 for(const x of [-.14,.14]){
  const sack=detail(bags,new T.SphereGeometry(1,10,6),11,x,.24,0);sack.scale.set(.13,.12,.16);
  cylinder(bags,9,x,.355,0,.035,.046,.035);
 }
 // Woven doormat near the entrance, centre aisle stays clear.
 box(9,0,.047,1.20,.73,.014,.45);
 for(let i=0;i<6;i++)box(8,0,.057,.999+i*.071,.70,.009,.025);
 root.userData.setKit=kit=>{tools.visible=!kit.tools;lid.rotation.x=kit.seeds?-1.38:0;bags.visible=!kit.seeds;};
 // Lampião pendurado num braço preso à parede.
 box(2,1.29,1.925,-1.52,.06,.055,.27);
 const lantern=new T.Group();lantern.position.set(1.29,1.67,-1.42);inside.add(lantern);
 const glass=new T.MeshStandardMaterial({color:0xf1d49b,emissive:0xb38742,emissiveIntensity:.22,roughness:.69});
 solid(lantern,7,0,-.10,0,.20,.036,.18);solid(lantern,7,0,.11,0,.19,.038,.18);
 const shade=new T.Mesh(new T.CylinderGeometry(.073,.085,.19,8),glass);shade.position.y=0;lantern.add(shade);
 for(const x of [-.075,.075])for(const z of [-.063,.063])solid(lantern,7,x,0,z,.018,.22,.018);
 const ring=detail(lantern,new T.TorusGeometry(.044,.012,5,12),7,0,.17,0);
 solid(lantern,6,0,.21,-.035,.028,.057,.10);
 // Cascalho sob o caminhão, preso ao nível do terreno.
 solid(root,5,-2.65,.002,2.62,3.6,.024,1.63);
 for(const [i,gs] of groups.entries())if(gs.length){
  const g=mergeGeometries(gs);gs.forEach(a=>a.dispose());if(g)inside.add(new T.Mesh(g,mats[i]));
 }
 bake(tools);bake(bags);bake(lid);bake(chest,[lid,bags]);bake(lantern);bake(inside,[tools,chest,lantern]);
 bake(root,[inside]);makeCabinShell(root,surface);mats.forEach(m=>m.dispose());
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
