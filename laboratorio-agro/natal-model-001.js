import * as T from 'three';
import {holidayDirection} from './natal-001.js?v=001';
const palette={red:0xb63436,green:0x224f37,wood:0x61472e,gold:0xe9ba57,steel:0x536065,cream:0xf4dfad,dark:0x26312e,white:0xe4e8d7};
const mats=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='gold'?.55:.82,metalness:k==='steel'?.24:.04})]));
const glow=new T.MeshStandardMaterial({color:0xffdb82,emissive:0xffa850,emissiveIntensity:.75,roughness:.55});
const box=new T.BoxGeometry(1,1,1),cone=new T.ConeGeometry(1,1,9),cyl=new T.CylinderGeometry(.5,.5,1,9),sphere=new T.IcosahedronGeometry(1,0);
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
function mesh(parent,geo,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
function cube(p,k,x,y,z,w,h,d){return mesh(p,box,mats[k],x,y,z,w,h,d);}
function starGeo(){const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI*.5+i*Math.PI/5,r=i%2?.44:1,x=Math.cos(a)*r,y=Math.sin(a)*r;i?s.lineTo(x,y):s.moveTo(x,y);}s.closePath();return new T.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:1});}
const star=starGeo();
function starAt(p,x,y,z,s,mat=glow){return mesh(p,star,mat,x,y,z,s,s,s);}
function parcel(p,x,y,z,w,h){cube(p,'red',x,y+h/2,z,w,h,w);cube(p,'gold',x,y+h*.50,z,w*.17,h+.018,w+.02);cube(p,'gold',x,y+h*.50,z,w+.018,h+.02,w*.17);cube(p,'gold',x,y+h+.035,z,w*.42,.07,w*.12);}
function marker(scene,p,next,i){
 const root=group(scene,p.x,0,p.z);root.name='Marco de inverno '+(i+1);
 // A small wooden roadside post, gold star and three-dimensional arrow.
 cube(root,'wood',0,.54,0,.13,1.08,.13);cube(root,'green',0,1.02,0,.63,.54,.15);
 cube(root,'red',0,1.02,.085,.56,.46,.035);starAt(root,0,1.09,.115,.19);
 starAt(root,0,1.09,-.116,.19).rotation.y=Math.PI;
 for(let n=0;n<=i;n++)cube(root,'gold',(n-i/2)*.085,.83,.113,.05,.05,.025);
 const arrow=group(root,0,1.41,0);arrow.rotation.y=holidayDirection(p,next).angle;
 cube(arrow,'gold',0,0,.15,.095,.055,.6);
 const a=cube(arrow,'gold',-.105,0,.39,.09,.055,.26);a.rotation.y=-.8;
 const b=cube(arrow,'gold',.105,0,.39,.09,.055,.26);b.rotation.y=.8;
 return root;
}
export function createHolidayVisual(scene,event,height){
 const posts=event.sites.slice(0,3).map((p,i)=>marker(scene,p,event.sites[i+1],i));
 const site=event.sites[3],root=group(scene,site.x,0,site.z);root.name='Remessa 25';
 const closed=group(root),celebration=group(root);celebration.visible=false;
 // Unassuming shipment case. The reward is not revealed until opened.
 cube(closed,'dark',0,.25,0,1.05,.50,.81);cube(closed,'steel',0,.55,0,1.10,.13,.86);
 for(const x of [-.41,.41])cube(closed,'gold',x,.32,0,.095,.65,.86);
 starAt(closed,0,.40,.43,.17,mats.gold);
 const tree=group(celebration,0,0,0);
 mesh(tree,cyl,mats.wood,0,.45,0,.28,.90,.28);
 for(const [y,w,h] of [[.95,1.10,1.12],[1.58,.89,1.12],[2.20,.60,1.0]])mesh(tree,cone,mats.green,0,y,0,w,h,w);
 const topper=starAt(tree,0,2.96,0,.32),ornaments=new T.InstancedMesh(sphere,new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:.15,emissive:0x40200c,emissiveIntensity:.23}),28);
 const obj=new T.Object3D();for(let i=0;i<28;i++){const t=i/27,a=i*2.399963,r=1.02*(1-t*.76);obj.position.set(Math.sin(a)*r,.83+t*1.82,Math.cos(a)*r);obj.scale.setScalar(i%4===0?.083:.065);obj.updateMatrix();ornaments.setMatrixAt(i,obj.matrix);ornaments.setColorAt(i,new T.Color([0xf4be4e,0xcf4542,0x78d8bb,0xf1e4ca][i%4]));}tree.add(ornaments);
 parcel(celebration,-.73,0,.75,.42,.37);parcel(celebration,.56,0,1.03,.50,.35);parcel(celebration,.82,0,-.24,.33,.27);
 // Tiny industrial courier in a Santa cap, carrying its own little crate.
 const courier=group(celebration,1.5,0,0),body=group(courier);
 cube(body,'steel',0,.22,0,.57,.18,.68);cube(body,'gold',0,.49,0,.48,.42,.49);
 cube(body,'dark',0,.73,.08,.42,.23,.29);
 for(const x of [-.10,.10])mesh(body,sphere,glow,x,.76,.24,.06,.06,.06);
 for(const x of [-.33,.33])for(const z of [-.21,.21]){const w=mesh(body,cyl,mats.dark,x,.15,z,.27,.15,.27);w.rotation.z=Math.PI/2;}
 const hat=group(body,0,.91,.08);mesh(hat,cone,mats.red,0,.14,0,.26,.38,.26);mesh(hat,cyl,mats.white,0,-.015,0,.55,.09,.55);mesh(hat,sphere,mats.white,0,.34,0,.085,.085,.085);
 parcel(body,0,.30,.43,.29,.29);
 const sparkles=new T.InstancedMesh(sphere,glow,16);sparkles.frustumCulled=false;celebration.add(sparkles);
 let time=0;
 function update(dt,focus){
  for(let i=0;i<3;i++)posts[i].position.y=height(event.sites[i].x,event.sites[i].z);
  root.position.y=height(site.x,site.z);
  closed.visible=!event.opened;celebration.visible=event.opened;
  if(!event.opened||focus&&Math.hypot(site.x-focus.x,site.z-focus.z)>55)return;
  time+=Math.max(0,Math.min(.08,dt));
  topper.rotation.y=time*.66;glow.emissiveIntensity=.65+.24*Math.sin(time*3);
  const a=time*.55;courier.position.set(Math.sin(a)*1.56,0,Math.cos(a)*1.56);courier.position.y=height(site.x+courier.position.x,site.z+courier.position.z)-root.position.y;courier.rotation.y=a+Math.PI/2;body.position.y=.018*Math.sin(time*12);
  for(let i=0;i<16;i++){const n=time*.31+i/16,theta=i*2.4+time*.6,r=.6+(i%4)*.28;obj.position.set(Math.sin(theta)*r,.4+(n%1)*2.8,Math.cos(theta)*r);obj.scale.setScalar(.025+.026*Math.sin((n%1)*Math.PI));obj.updateMatrix();sparkles.setMatrixAt(i,obj.matrix);}sparkles.instanceMatrix.needsUpdate=true;
 }
 update(0,null);return {posts,root,closed,celebration,update};
}

// Small optional cosmetic on the machine's roof; no hitbox or controls.
export function addHolidayMecaDecoration(body){
 if(!body)return null;
 const g=group(body,0,2.08,.44);g.name='Lembrança de Natal SET7';
 cube(g,'red',0,.065,0,.36,.13,.20);
 starAt(g,0,.30,.10,.22);starAt(g,0,.30,-.10,.22).rotation.y=Math.PI;
 g.visible=false;return g;
}
