import {set7Identity,set7Badges,set7Sides} from './set7-brand-001.js?v=001';
import * as T from 'three';
import {BLADE_ANGLES,BLADE_WIDTH,BLADE_Z} from './grader-001.js?v=008';
const mats=Object.fromEntries(Object.entries({yellow:0xf4b411,dark:0x222729,steel:0x5d6568,chrome:0xadbac0,tire:0x191a1b,
 tread:0x272827,glass:0x42606b,seat:0x3f4849,silver:0xd6e0e4,amber:0xffa023,red:0xb53a21}).map(([key,color])=>[key,new T.MeshStandardMaterial({
 color,roughness:key==='glass'?.26:.77,metalness:['chrome','steel','silver'].includes(key)?.42:0})]));
mats.glass.transparent=true;mats.glass.opacity=.35;mats.glass.depthWrite=false;
const boxGeometry=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,12),wheelGeo=new T.CylinderGeometry(.5,.5,1,20);
const ringGeo=new T.TorusGeometry(.44,.045,5,21);
const dy=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),dummy=new T.Object3D();
function bunch(group){
 const batches=new Map();
 const shape=(geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{
  dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
  const id=geo.id+':'+m;if(!batches.has(id))batches.set(id,{geo,m,transforms:[]});
  batches.get(id).transforms.push(dummy.matrix.clone());
 };
 const box=(m,x,y,z,sx,sy,sz,rx,ry,rz)=>shape(boxGeometry,m,x,y,z,sx,sy,sz,rx,ry,rz);
 const drum=(m,x,y,z,d,l,rx=0,rz=0)=>shape(cyl,m,x,y,z,d,l,d,rx,0,rz);
 const bar=(m,p,q,thick,geo=boxGeometry,depth=thick)=>{
  a.set(...p);b.set(...q);n.subVectors(b,a);
  dummy.position.copy(a).lerp(b,.5);dummy.scale.set(thick,n.length(),depth);dummy.quaternion.setFromUnitVectors(dy,n.normalize());dummy.updateMatrix();
  const id=geo.id+':'+m;if(!batches.has(id))batches.set(id,{geo,m,transforms:[]});
  batches.get(id).transforms.push(dummy.matrix.clone());
 };
 function finish(){for(const {geo,m,transforms} of batches.values()){
   const mesh=new T.InstancedMesh(geo,mats[m],transforms.length);
   transforms.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.computeBoundingSphere();group.add(mesh);
  }}
 return {box,drum,bar,shape,finish};
}
function hingeArm(parent,radius){
 const m=new T.Mesh(cyl,mats[radius>.10?'dark':'chrome']);m.scale.set(radius,1,radius);parent.add(m);return m;
}
function connect(m,from,to){
 n.subVectors(to,from);m.position.copy(from).lerp(to,.5);
 m.scale.y=n.length();m.quaternion.setFromUnitVectors(dy,n.normalize());
}
function makeWheel(root,side,z,front){
 const pivot=new T.Group(),spin=new T.Group();root.add(pivot);pivot.add(spin);pivot.position.set(side*.785,.48,z);
 const w=bunch(spin);
 w.shape(wheelGeo,'tire',0,0,0,.96,.35,.96,0,0,Math.PI*.5);
 w.drum('yellow',side*.164,0,0,.61,.091,0,Math.PI*.5);w.drum('steel',side*.22,0,0,.255,.08,0,Math.PI*.5);
 for(let i=0;i<14;i++){
  const q=i*Math.PI/7;
  for(const k of [-1,1])w.box('tread',k*.083,Math.cos(q)*.474,Math.sin(q)*.474,.162,.067,.115,q,k*.29);
  if(i%2===0)w.drum('chrome',side*.218,Math.cos(q)*.205,Math.sin(q)*.205,.034,.036,0,Math.PI*.5);
 }
 w.finish();return {pivot,spin,front};
}
function moldboard(parent){
 const points=[];const idx=[];
 for(let i=0;i<=5;i++){
  const u=i/5, y=u*.43, z=(.5-Math.sin(u*Math.PI))*.115;
  points.push(-BLADE_WIDTH*.5,y,z,BLADE_WIDTH*.5,y,z);
  if(i<5){const k=i*2;idx.push(k,k+1,k+3,k,k+3,k+2);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();
 const material=mats.yellow.clone();material.side=T.DoubleSide;
 const face=new T.Mesh(g,material);parent.add(face);
 const c=bunch(parent);
 c.box('steel',0,.023,.063,2.29,.047,.047);c.box('yellow',0,.421,.057,2.28,.075,.064);
 for(const side of [-1,1])c.box('yellow',side*1.124,.219,.042,.065,.424,.075,.11);
 for(let i=-7;i<=7;i++)c.drum('chrome',i*.147,.074,.077,.023,.018,Math.PI/2);
 c.finish();
}
function placard(parent,side,z,y,label,width){
 if(typeof document==='undefined')return;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext?.('2d');if(!ctx?.fillText)return;
 canvas.width=512;canvas.height=96;ctx.fillStyle='#202426';ctx.fillRect(0,0,512,96);
 ctx.fillStyle='#fff';ctx.font='bold 53px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,49);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(width,.146),new T.MeshBasicMaterial({map:tex}));
 mesh.rotation.y=side*Math.PI*.5;mesh.position.set(side*.566,y,z);parent.add(mesh);
}
export function createMotorGrader(scene){
 const root=new T.Group(),outline=new T.Group(),cab=new T.Group(),glass=new T.Group(),slide=new T.Group(),turntable=new T.Group(),blade=new T.Group();
 root.name='Motoniveladora SET7 670 P';set7Identity(root,'grader');scene.add(root);root.add(outline,cab,glass,slide);slide.add(turntable);turntable.add(blade);
 root.rotation.order='YXZ';slide.position.z=BLADE_Z;
 const g=bunch(outline),c=bunch(cab),w=bunch(glass);
 for(const side of [-1,1]){
  // Raised gooseneck and the paired rear tandem drives.
  g.bar('yellow',[side*.124,.97,2.43],[side*.124,1.26,1.87],.164,boxGeometry,.27);
  g.bar('yellow',[side*.124,1.26,1.87],[side*.124,1.26,.17],.164,boxGeometry,.27);
  g.bar('dark',[side*.124,1.26,1.87],[side*.124,1.25,.11],.173,boxGeometry,.33);
  g.bar('yellow',[side*.124,1.25,.17],[side*.31,.82,-.62],.20,boxGeometry,.32);
  g.box('dark',side*.54,.54,-1.58,.29,.21,1.47);
  g.box('yellow',side*.555,.97,-1.68,.09,.55,1.31);
  for(let i=0;i<13;i++)g.box('dark',side*.609,1.04,-1.33-i*.041,.018,.26,.017,-.08);
  for(const z of [-1.22,-2.29]){g.box('silver',side*.61,.81,z,.018,.052,.102);g.box('red',side*.615,.81,z-.068,.019,.052,.038);}
  g.bar('dark',[side*.47,.99,-.57],[side*.58,.47,-.38],.034);
  for(let i=0;i<3;i++)g.box('dark',side*.616,.47+i*.18,-.35,.21,.045,.30);
  g.box('yellow',side*.385,.65,2.45,.22,.62,.25);
  g.box('dark',side*.32,1.06,2.16,.26,.13,.18);
  g.bar('dark',[side*.24,1.36,1.68],[side*.29,1.39,.57],.045,cyl);
  g.bar('dark',[side*.29,1.39,.57],[side*.44,1.66,.32],.045,cyl);
  g.drum('steel',side*.422,1.65,.32,.124,.14,0,Math.PI*.5);
  g.bar('dark',[side*.49,1.46,-2.17],[side*.49,1.53,-1.84],.031,cyl);
  g.box('silver',side*.32,1.065,2.258,.165,.074,.028);
  g.bar('dark',[side*.49,2.02,-.30],[side*.735,2.05,-.28],.032);
  g.box('dark',side*.742,1.97,-.28,.11,.23,.067);
  g.box('chrome',side*.742,1.97,-.318,.087,.176,.013);
  g.bar('yellow',[side*.35,.71,-2.20],[side*.52,.51,-2.66],.125);
  g.bar('dark',[side*.50,.52,-2.62],[side*.50,.29,-2.74],.068);
  for(const z of [-.88,-.12]){
   c.bar('dark',[side*.43,1.03,z],[side*.47,2.14,z-(z>-.5?.115:0)],.068);
  }
  c.bar('dark',[side*.47,2.14,-.88],[side*.47,2.14,-.235],.061);
  c.bar('dark',[side*.437,1.51,-.90],[side*.437,1.51,-.18],.033);
  w.box('glass',side*.456,1.66,-.56,.019,.85,.665);
 }
 g.box('yellow',0,.71,2.485,.55,.68,.23);
 g.box('steel',0,.54,2.075,1.42,.205,.18);
 g.box('dark',0,.68,2.654,.38,.268,.079);
 g.box('yellow',0,1.03,-1.73,1.07,.59,1.21);
 g.box('dark',0,1.35,-1.72,1.12,.15,1.31);
 g.box('dark',0,1.02,-2.37,1.05,.60,.18);
 g.box('yellow',0,.54,-2.65,1.22,.16,.16);
 for(let i=0;i<8;i++)g.box('steel',0,.83+i*.053,-2.471,.81,.021,.017);
 g.drum('dark',.36,1.58,-1.28,.135,.52);g.bar('dark',[.36,1.82,-1.28],[.36,1.96,-1.41],.105,cyl);
 c.box('yellow',0,2.181,-.553,1.01,.115,.90);
 c.box('dark',0,1.013,-.54,.88,.14,.86);c.box('seat',0,1.275,-.61,.29,.13,.29);
 c.box('seat',0,1.479,-.764,.29,.36,.11,-.12);
 c.box('dark',0,1.32,-.252,.63,.13,.19,.22);
 c.box('amber',.36,2.27,-.8,.102,.085,.102);
 w.box('glass',0,1.65,-.232,.87,.87,.021,-.125);
 w.box('glass',0,1.65,-.865,.865,.87,.021);w.finish();g.finish();c.finish();
 set7Badges(outline,[-1,1].flatMap(s=>[{x:s*.217,y:1.305,z:1.23,width:.67,height:.13,yaw:s*Math.PI/2},{x:s*.604,y:1.10,z:-2.04,width:.35,height:.13,yaw:s*Math.PI/2}]));
 placard(outline,-1,-1.04,1.285,'670 P',.43);placard(outline,1,-1.04,1.285,'670 P',.43);
 const steerWheel=new T.Group();steerWheel.position.set(0,1.475,-.37);steerWheel.rotation.x=-1.04;cab.add(steerWheel);
 const rim=new T.Mesh(ringGeo,mats.dark);rim.scale.setScalar(.35);steerWheel.add(rim);
 const sw=bunch(steerWheel);sw.box('dark',0,0,0,.29,.028,.028);sw.box('dark',0,.068,0,.024,.15,.028);sw.finish();
 const t=bunch(turntable);t.drum('dark',0,.44,0,1.03,.13);t.drum('steel',0,.505,0,.76,.06);
 for(const side of [-1,1])t.bar('dark',[side*.56,.40,.03],[side*.96,.15,-.08],.072);
 t.finish();blade.position.z=-.08;moldboard(blade);
 const piston=[-1,1].map(side=>({barrel:hingeArm(root,.133),rod:hingeArm(root,.062),top:new T.Vector3(side*.39,1.66,.32),foot:new T.Vector3()}));
 const wheels=[];for(const z of [2.05,-1.1,-2.05])for(const side of [-1,1])wheels.push(makeWheel(root,side,z,z>0));
 let lift=.42,swing=0,spin=0;
 const mid=new T.Vector3();
 function render(p,dt=0,travel=0){
  root.position.set(p.x,p.ground??0,p.z);root.rotation.set(p.pitch??0,p.yaw,p.roll??0,'YXZ');
  const blend=dt?Math.min(1,dt*7):1;
  lift+=((p.down?.026:.42)-lift)*blend;swing+=((BLADE_ANGLES[p.angle]??0)-swing)*blend;
  slide.position.y=lift;turntable.rotation.y=swing;
  for(let i=0;i<piston.length;i++){
   const h=piston[i];h.foot.set((i?1:-1)*.47,.45,0).applyAxisAngle(dy,swing).add(slide.position);
   mid.copy(h.top).lerp(h.foot,.47);connect(h.barrel,h.top,mid);connect(h.rod,mid,h.foot);
  }
  spin=(spin+travel/.48)%(Math.PI*2);
  for(const o of wheels){o.spin.rotation.x=spin;o.pivot.rotation.y=o.front?(p.steer??0):0;}
  steerWheel.rotation.z=-(p.steer??0)*3;
 }
 const eyePos=new T.Vector3(0,1.8,-.47);
 return {root,render,setInterior(v){glass.visible=!v;},eye(out){root.updateWorldMatrix(true,false);return out.copy(eyePos).applyMatrix4(root.matrixWorld);}};
}
