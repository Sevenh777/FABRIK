// Coal conversions in local discharge coordinates. The existing chassis, moving
// tools, material ports and belts stay in place under the sprung drive.
import * as T from 'three';
import {coalParts,coalFinish} from './coal-miner-001.js?v=002';
import {chimney} from './coal-furnace-001.js?v=001';
const {add,bake,box,slab,cyl,pipe,rim}=coalParts;
const iron=0x484549,steel=0x98988f,soot=0x29272a,black=0x181719,
 paint=0xe8a02b,ochre=0xbf741b,rust=0x9e492b,brass=0xd08a43;
const cache=new Map(),finishes=new WeakMap(),cycles=new WeakMap();
const hot=new T.MeshBasicMaterial({vertexColors:true});
const heights={saw:1.31,rolling:1.54,forming:1.59,drawing:1.23,steelworks:1.93,blast:2.48,assembler:1.14,forest:1.96,furnace:chimney.y};
const painted=new Set([0xd5a43c,0x679654,0x3d5940]);
function patina(o){
 const mat=o.material;
 if(!o.isMesh||!mat?.isMeshStandardMaterial||mat.emissive.getHex()||mat.vertexColors||o.name.endsWith('_led')||o.name.startsWith('fx:'))return;
 if(!finishes.has(mat)){
  const m=mat.clone(),c=m.color.getHex();
  if(painted.has(c))m.color.setHex(paint);
  else if([0x35434a,0x58656b].includes(c))m.color.setHex(iron);
  else if(c===0x263239)m.color.setHex(soot);
  m.map=coalFinish.map;m.roughness=.73;m.metalness=.29;finishes.set(mat,m);
 }
 o.material=finishes.get(mat);
}
function model(type){
 const shell=[],detail=[],glow=[],wheel=[];
 const forest=type==='forest',furnace=type==='furnace',blast=type==='blast',mill=type==='steelworks',arm=type==='assembler';
 const x=forest?-.76:furnace?chimney.x:blast?-.32:arm?.31:mill?.34:.32;
 const z=forest?-.65:furnace?chimney.z:blast?-.25:arm||mill?-.29:-.28;
 const y=heights[type],r=forest?.167:arm?.093:blast?.129:.115;
 const exhaust={x,y,z,scale:forest||blast||furnace?1:arm?.68:.8};
 function cap(x,y,z,w,d,c=paint){
  slab(shell,c,x,y,z,w,.095,d,.019);
  for(const s of [-1,1])for(const k of [-1,1])cyl(detail,steel,x+s*(w/2-.034),y+.054,z+k*(d/2-.034),.016,.02,'y',6);
 }
 function guard(x,y,z,w,h){
  slab(shell,iron,x,y,z,w,h,.085,.014);
  box(shell,black,x,y,z+.044,w*.89,h*.71,.008);
  for(let i=-2;i<=2;i++)box(detail,paint,x+i*w*.15,y,z+.051,w*.075,h*.64,.01,-.4);
 }
 function fire(x,y,z,w){
  box(shell,black,x,y,z,w,.133,.027);
  for(let i=-2;i<=2;i++)box(glow,0xff822b,x+i*w*.16,y,z+.016,w*.065,.092,.009);
 }
 if(!furnace){
  const base=forest?.897:arm?.49:blast?1.82:.63,h=y-base;
  cyl(shell,iron,x,base+h*.45,z,r*.84,h*.91,'y',12,r*.67);
  for(const [v,k,c] of [[.055,1.06,soot],[.18,.95,rust],[.74,.83,steel],[.937,1,soot]])
   cyl(shell,c,x,base+h*v,z,r*k,.046,'y',12);
  cyl(shell,black,x,y-.029,z,r*.87,.05,'y',12);
  rim(shell,iron,x,y-.009,z,r*.93,.011);
  for(let j=0;j<6;j++){
   const q=j*Math.PI/3;cyl(detail,steel,x+Math.cos(q)*r*.93,base+h*.055+.026,z+Math.sin(q)*r*.93,.012,.019,'y',6);
  }
 }else{
  // Retain the refractory door and open chimney. Animate the bolted blower.
  cap(-.124,1.456,.118,.312,.181);
  rim(shell,ochre,x,1.545,z,.158,.018);
  pipe(detail,brass,.021,[[-.27,1.44,.119],[-.37,1.41,.09],[-.37,1.31,-.18],[-.32,1.32,-.25]]);
  fire(-.124,1.454,.219,.234);
 }
 let hub=null;
 if(forest){
  cap(-.56,.932,-.39,.708,.89);
  slab(shell,soot,-.54,1.174,-.261,.593,.412,.452,.043);
  cap(-.54,1.412,-.261,.61,.48);
  fire(-.54,1.23,-.022,.421);
  guard(.20,1.17,.203,.31,.116);
  pipe(detail,brass,.041,[[-.48,1.38,-.32],[-.39,1.54,-.32],[-.31,1.54,-.63],[-.32,.99,-.66]]);
  hub=[-.54,.72,.139,.255];
 }else if(arm){
  for(const s of [-1,1]){
   cyl(shell,ochre,s*.31,.412,s*.255,.122,.066);
   rim(detail,steel,s*.31,.447,s*.255,.108,.012);
   cap(s*.39,.363,-s*.405,.162,.144);
  }
  slab(shell,iron,.31,.589,-.29,.249,.218,.204,.023);
  fire(.31,.586,-.177,.18);
  guard(0,.137,.437,.432,.099);
  hub=[.312,.587,-.134,.091];
 }else if(blast||mill){
  if(blast){
   for(const [h,rad] of [[.58,.365],[.99,.366],[1.36,.28],[1.66,.28],[1.97,.186]]){
    rim(shell,h===.99?paint:rust,0,h,0,rad,.028);
    for(let j=0;j<8;j++)cyl(detail,steel,rad*Math.sin(j*.7854),h+.029,rad*Math.cos(j*.7854),.016,.025,'y',6);
   }
   pipe(shell,brass,.051,[[.34,.49,.19],[.39,1.38,.18],[.26,1.83,.12],[.14,1.85,.05]]);
   cyl(shell,black,0,2.058,0,.201,.057);
   cap(0,2.11,0,.27,.26);
   guard(0,.666,.363,.431,.148);
  }else{
   for(const s of [-1,1]){
    slab(shell,ochre,s*.385,.909,-.172,.14,.807,.217,.026);
    cyl(detail,steel,s*.385,.905,-.054,.054,.048,'z',8);
   }
   cap(0,1.436,-.17,.88,.211);
   rim(shell,soot,0,.793,0,.376,.034);
   rim(detail,brass,0,.652,0,.349,.022);
   guard(0,1.343,-.033,.45,.126);
  }
  fire(.335,.514,-.134,.202);
 }else if(!furnace){
  const top={saw:.81,rolling:1.082,forming:1.094,drawing:.791}[type];
  for(const s of [-1,1]){
   const x=s*.387;
   slab(shell,iron,x,(top+.291)/2,.085,.143,top-.29,.623,.028);
   cap(x,top,.071,.179,.731);
   slab(shell,ochre,x,top-.19,.384,.148,.29,.11,.018);
   for(let j=0;j<3;j++)box(detail,black,x,top-.119-j*.059,.443,.107,.022,.012);
   for(const h of [.378,top-.054])cyl(detail,steel,x,h,.447,.024,.023,'z',6);
  }
  guard(0,.133,.438,.46,.099);
  fire(-.387,.483,.455,.14);
  hub=[.378,top-.176,.457,.103];
  if(type==='forming'){
   cyl(shell,soot,0,1.168,0,.19,.199);
   for(let j=0;j<4;j++)cyl(detail,steel,0,1.119+j*.038,0,.205,.014);
   cap(0,1.311,0,.428,.414);guard(0,.993,.351,.51,.132);
  }else if(type==='rolling'){
   for(const s of [-1,1]){
    cyl(shell,black,s*.218,1.148,0,.08,.143);
    cyl(detail,brass,s*.218,1.241,0,.068,.055,'y',6);
   }
   cap(0,1.085,0,.642,.237);
  }else if(type==='drawing'){
   for(let j=-2;j<=2;j++)cyl(detail,brass,j*.036,.52,.31,.159,.025,'x');
   for(let j=0;j<3;j++)cap(0,.783,-.28+j*.2,.521,.137);
  }else{
   cap(0,.947,0,.221,.325);
   for(const s of [-1,1])cyl(detail,brass,.071*s,.57,0,.075,.05,'x');
  }
 }
 if(hub){
  const r=hub[3];cyl(wheel,black,0,0,0,r,.038,'z',16);
  rim(wheel,rust,0,0,.019,r*.89,.011,true);
  for(let j=0;j<3;j++)box(wheel,steel,0,0,.021,r*1.66,r*.135,.014,j*Math.PI/3);
  cyl(wheel,paint,0,0,.025,r*.266,.028,'z',8);
 }
 return {shell:bake(shell),detail:bake(detail),glow:bake(glow),wheel:hub?bake(wheel):null,hub,exhaust};
}
export function dressCoal(root,t,dir=1){
 if(!Object.hasOwn(heights,t))return;
 if(t!=='furnace')root.traverse(patina);
 if(!cache.has(t))cache.set(t,model(t));
 const g=cache.get(t),mount=new T.Group(),engine=new T.Group();
 mount.name='coal-drive';mount.rotation.y=[Math.PI/2,0,-Math.PI/2,Math.PI][dir];
 root.add(mount);mount.add(engine);
 engine.name='fx:coal-engine';
 engine.add(new T.Mesh(g.shell,coalFinish),new T.Mesh(g.detail,coalFinish),new T.Mesh(g.glow,hot));
 if(g.wheel){const w=new T.Mesh(g.wheel,coalFinish);w.position.set(...g.hub.slice(0,3));engine.add(w);}
}
export function bindCoal(a){
 const mount=a.root.getObjectByName('coal-drive');if(!mount)return;
 const engine=mount.children[0],exhaust=cache.get(a.machine.type).exhaust;
 const seed=(a.root.position.x*13+a.root.position.z*37)%103;
 a.combustion={root:{position:a.root.position,rotation:{y:a.root.rotation.y+mount.rotation.y}},engine,exhaust,seed,fxAge:0};
}
export function runCoal(a,dt,playing,camera,frustum,fx){
 const b=a.combustion,e=b.engine,[,detail,fire,wheel]=e.children;
 const d=camera.position.distanceToSquared(a.root.position),near=d<32*32;
 detail.visible=near;if(wheel)wheel.visible=near;
 const active=a.machine.status==='Operando';
 fire.visible=active&&near;
 if(!playing)return;
 let cycle=cycles.get(a.machine);
 if(!cycle){cycle={time:0,age:0};cycles.set(a.machine,cycle);}
 if(!active){cycle.age=b.fxAge=0;e.position.set(0,0,0);return;}
 cycle.time+=dt;cycle.age+=dt;b.fxAge=cycle.age;
 if(near){
  const phase=cycle.time*(38+b.seed%9)+b.seed;
  e.position.set(.004*Math.sin(phase),.006*Math.sin(phase*1.31),.003*Math.cos(phase*.86));
  if(wheel)wheel.rotation.z=-cycle.time*5.8;
 }else e.position.set(0,0,0);
 fx.drive(b,d,frustum);
}
