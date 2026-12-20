import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Tow point is local (0, .38, 0), matching the compact hitch. Lift is around that point.
export function createFarmImplementModels(scene,layout,large=false){
 const colors=[large?0x375679:0xb83731,0x374047,0x9aa4aa,0x181f22,large?0xc77928:0x427859,0xe3b645,0x5a654e,0xc0a15b];
 const materials=colors.map((color,i)=>new T.MeshStandardMaterial({color,roughness:i===2?.40:.76,metalness:i===2?.36:.05}));
 const root=new T.Group();root.name='Implementos agrícolas';scene.add(root);
 const kit={},buckets=new Map(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
 function add(parent,mat,g,x,y,z,rx=0,ry=0,rz=0){
  let group=buckets.get(parent);if(!group)buckets.set(parent,group=new Map());
  const a=group.get(mat)??[];group.set(mat,a);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);a.push(g);
 }
 function box(p,k,x,y,z,w,h,d,rx=0,ry=0,rz=0){add(p,k,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);}
 function cyl(p,k,x,y,z,r,h,n=10,rx=0,ry=0,rz=0,r2=r){add(p,k,new T.CylinderGeometry(r,r2,h,n),x,y,z,rx,ry,rz);}
 function bar(p,k,a,b,w){
  const u=new T.Vector3(...a),v=new T.Vector3(...b);
  dir.copy(v).sub(u);const g=new T.BoxGeometry(w,dir.length(),w);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()));u.lerp(v,.5);add(p,k,g,u.x,u.y,u.z);
 }
 for(const id of ['plow','seed']){
  const group=new T.Group(),lift=new T.Group(),tools=new T.Group(),stands=new T.Group();
  group.name=id==='plow'?'Arado de três aivecas':'Semeadeira de quatro linhas';
  lift.position.y=.38;group.add(lift,stands);lift.add(tools);root.add(group);
  const paint=id==='plow'?0:4,rollers=[];
  kit[id]={group,lift,stands,rollers,spin:0};
  cyl(lift,2,0,0,0,.067,.068,12);
  box(lift,1,0,-.004,-.073,.109,.068,.173);
  for(const s of [-1,1]){
   bar(tools,paint,[s*.059,.006,-.146],[s*.356,-.099,-.522],.064);
   bar(tools,1,[s*.36,-.105,-.52],[s*.375,-.112,-.91],.064);
   box(tools,2,s*.365,-.073,-.523,.11,.031,.096);
   cyl(tools,1,s*.365,-.050,-.523,.020,.024,6);
   box(stands,1,s*.31,.113,-.55,.036,.226,.038);
   box(stands,2,s*.31,.019,-.55,.094,.036,.088);
  }
  box(tools,paint,0,-.117,-.492,.906,.078,.082);
  if(id==='plow'){
   box(tools,0,.005,-.136,-.749,.86,.066,.086,0,.20);
   for(let i=0;i<3;i++){
    const x=(i-1)*.287,z=-.64-i*.102;
    bar(tools,1,[x,-.093,z+.08],[x,-.332,z-.073],.061);
    const g=new T.BufferGeometry(),v=[-.077,0,-.070,.085,0,-.10,.091,.055,.078,-.036,.138,.078,-.104,.107,.011,.04,.049,-.083];
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex([0,1,2,0,2,3,0,3,4,1,5,2,3,2,5,3,5,4,4,5,0,0,5,1]);g.computeVertexNormals();
    add(tools,2,g,x-.024,-.36,z-.11,0,.36,-.25);
    const d=new T.Group();d.position.set(x+.088,-.285,z+.106);tools.add(d);rollers.push(d);
    cyl(d,2,0,0,0,.115,.026,13,0,0,Math.PI/2);cyl(d,1,.018,0,0,.037,.031,8,0,0,Math.PI/2);
   }
  }else{
   box(tools,4,0,-.078,-.676,.85,.151,.348);
   box(tools,5,0,.028,-.688,.88,.086,.314);
   box(tools,6,0,.080,-.688,.92,.030,.332);
   box(tools,2,0,.101,-.658,.16,.021,.048);
   for(const x of [-.327,-.109,.109,.327]){
    bar(tools,2,[x,-.160,-.652],[x,-.274,-.784],.032);
    box(tools,4,x,-.261,-.806,.076,.058,.122);
    const d=new T.Group();d.position.set(x,-.304,-.859);tools.add(d);rollers.push(d);
    cyl(d,2,0,0,0,.086,.045,12,0,0,Math.PI/2);
    cyl(d,3,.035,0,0,.069,.033,12,0,0,Math.PI/2);
   }
   for(const s of [-1,1]){
    box(tools,1,s*.457,-.177,-.693,.065,.161,.086);
    const d=new T.Group();d.position.set(s*.462,-.257,-.72);tools.add(d);rollers.push(d);
    cyl(d,3,0,0,0,.122,.083,14,0,0,Math.PI/2);cyl(d,2,s*.049,0,0,.064,.019,9,0,0,Math.PI/2);
   }
  }
 }
 let yard=null;
 if(layout){
  yard=new T.Group();yard.name='Pátio dos implementos';yard.position.set(layout.x,0,layout.z);scene.add(yard);
  box(yard,7,0,.011,.04,4.75,.020,4.72);
  for(const s of [-1,1]){
   const x=s*1.13;box(yard,2,x-.57,.024,-.48,.044,.011,2.10);box(yard,2,x+.57,.024,-.48,.044,.011,2.10);
   box(yard,2,x,.024,-1.51,1.12,.011,.042);
   // A bright coupling marker between the parking lines, not another collider.
   box(yard,5,x,.026,.36,.139,.014,.15);
  }
 }
 for(const [p,mat] of buckets)for(const [i,list] of mat){
  const source=list.map(g=>(g.index?g.toNonIndexed():g).deleteAttribute('uv'));
  const merged=mergeGeometries(source);
  for(const g of new Set([...source,...list]))g.dispose();
  if(merged)p.add(new T.Mesh(merged,materials[i]));
 }
 function render(implementsState,pose,dt=.05,travel=0){
  for(const id of implementsState.ids){
   const def=kit[id],q=implementsState.getPos(id,pose),on=implementsState.attached===id;
   def.group.visible=!!q;if(!q)continue;
   def.group.position.set(q.x,.021,q.z);def.group.rotation.y=q.yaw;
   def.stands.visible=!on;
   const angle=on?(implementsState.lowered?0:.28):0;
   def.lift.rotation.x+=(angle-def.lift.rotation.x)*Math.min(1,dt*10);
   if(on&&implementsState.lowered)def.spin+=travel*9;
   for(const d of def.rollers)d.rotation.x=def.spin;
  }
 }
 return {root,kit,render,yard};
}
