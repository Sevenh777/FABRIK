import * as T from 'three';

export function createFarmVehicle(scene,tool){
 const root=new T.Group(),implement=new T.Group(),wheels=[];
 const geos=[new T.BoxGeometry(1,1,1),new T.CylinderGeometry(1,1,1,8).rotateZ(Math.PI/2)];
 const mats=new Map();
 function part(parent,color,x,y,z,w,h,d,wheel=false){
  if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));
  const o=new T.Mesh(geos[wheel?1:0],mats.get(color));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 const combine=tool==='harvest',color=combine?0xbc3e30:0x49864d,black=0x263039,steel=0xadb9be,glass=0x335467,yellow=0xe7b246;
 part(root,black,0,.24,0,.64,.20,1.06);
 part(root,color,0,.41,combine?-.14:.25,combine?.78:.56,.37,combine?.91:.59);
 part(root,glass,0,.76,combine?.22:-.15,.53,.42,.43);
 part(root,color,0,1.01,combine?.22:-.15,.63,.10,.48);
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const r=end<0?.27:.20,x=side*.39,z=end*.36;
   const hub=new T.Group();hub.position.set(x,r,z);root.add(hub);wheels.push([hub,r]);
   part(hub,black,0,0,0,.19,r,r,true);
   part(hub,steel,side*.103,0,0,.027,r*.47,r*.47,true);
   part(hub,black,side*.104,0,r*.56,.035,r*.10,r*.10);
  }
  part(root,yellow,side*.20,.46,.55,.11,.075,.04);
 }
 if(!combine)part(root,black,.20,.69,.31,.07,.44,.07);
 else part(root,steel,-.43,.81,-.28,.15,.13,.75);
 root.add(implement);
 if(combine){
  part(implement,steel,0,.13,.50,.27,.14,.55);
  part(implement,yellow,0,.12,.67,1.32,.15,.34);
  part(implement,black,0,.22,.79,1.15,.065,.065);
  for(const side of [-1,1])part(implement,black,side*.58,.24,.69,.05,.23,.19);
 }else{
  part(implement,steel,0,.17,-.45,.18,.10,.31);
  part(implement,tool==='seed'?yellow:steel,0,.20,-.60,1.32,.12,.23);
  for(const x of [-.5,-.25,0,.25,.5])part(implement,black,x,.094,-.66,.075,.11,.135);
 }
 scene.add(root);
 return {render(d,travel=0){
  root.position.set(d.x,.028,d.z);root.rotation.y=d.yaw;
  implement.position.y=d.down?0:.18;implement.rotation.x=d.down?0:(combine?-.14:.15);
  for(const [hub,r] of wheels)hub.rotation.x+=travel/r;
 },dispose(){root.removeFromParent();for(const g of geos)g.dispose();for(const m of mats.values())m.dispose();}};
}
