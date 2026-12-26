import {SET7_GLYPHS} from './set7-identity-001.js?v=001';
import {set7Identity} from './set7-brand-001.js?v=001';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {BASE,BOOM,STICK,PARK,BUCKET_DROP,BUCKET_SHELL,BUCKET_TEETH,BOOM_PROFILE,STICK_PROFILE,BUCKET_LINK,excavatorCurl,excavatorBucketLinkage} from './excavator-001.js?v=014';
const colors={yellow:0xedab24,bright:0xf7c74f,shadow:0xaa7521,dark:0x202326,track:0x333638,
 steel:0x636867,chrome:0xb8c2c8,glass:0x476776,cream:0xf3e7c9,white:0xffffff,red:0xbc3227};
const M=Object.fromEntries(Object.entries(colors).map(([k,color])=>[k,new T.MeshStandardMaterial({color,
 metalness:k==='chrome'?.7:k==='steel'?.38:.08,roughness:k==='glass'?.18:.78,
 ...(k==='glass'?{transparent:true,opacity:.38,depthWrite:false}:{})})]));
const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,12);
const axis=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),diff=new T.Vector3(),obj=new T.Object3D();
function build(group){
 const pieces={};
 function put(g,k,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(sx,sy,sz);obj.updateMatrix();
  (pieces[k]??=[]).push(g.clone().applyMatrix4(obj.matrix));
 }
 const block=(k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(box,k,x,y,z,w,h,d,rx,ry,rz);
 const roll=(k,x,y,z,d,l)=>put(cyl,k,x,y,z,d,l,d,0,0,Math.PI/2);
 function link(k,p,q,r){
  a.set(...p);b.set(...q);diff.subVectors(b,a);
  obj.position.copy(a).lerp(b,.5);obj.scale.set(r,diff.length(),r);
  obj.quaternion.setFromUnitVectors(axis,diff.normalize());obj.updateMatrix();
  (pieces[k]??=[]).push(cyl.clone().applyMatrix4(obj.matrix));
 }
 function profile(k,points,width,x=0){
  const shape=new T.Shape();points.forEach(([z,y],i)=>i?shape.lineTo(-z,y):shape.moveTo(-z,y));
  shape.closePath();const g=new T.ExtrudeGeometry(shape,{steps:1,depth:width,bevelEnabled:false});
  g.rotateY(Math.PI/2);g.translate(x-width*.5,0,0);
  const indexed=mergeGeometries([g]); // Extruded geometry is nonindexed, like other batch parts after conversion.
  (pieces[k]??=[]).push(indexed);g.dispose();
 }
 function hose(k,pts,r=.025){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  (pieces[k]??=[]).push(new T.TubeGeometry(curve,12,r,5,false));
 }
 function finish(panel=false){
  for(const [k,list] of Object.entries(pieces)){
   const parts=list.map(g=>g.index?g.toNonIndexed():g);
   const geo=mergeGeometries(parts);for(const g of new Set([...parts,...list]))g.dispose();
   const mesh=new T.Mesh(geo,M[k]);if(panel)mesh.userData.damagePanel=true;group.add(mesh);
  }
 }
 return {block,roll,put,link,profile,hose,finish};
}
const glyphs=SET7_GLYPHS;
function label(b,x,y,z,dir,s){
 b.block('dark',x,y,z,.025,s*6.2,s*16);
 for(let j=0;j<4;j++)glyphs[j].split(' ').forEach((row,i)=>[...row].forEach((on,k)=>{
  if(on==='1')b.block('white',x+dir*.016,y+(2-i)*s,z+dir*(7-4*j-k)*s,.014,s*1.02,s*1.02);
 }));
}
const TRACK_LEN=2.22,R=.30,TRACK_LOOP=2*TRACK_LEN+Math.PI*2*R;
const N=39;
function trackPoint(p,out){
 p=((p%TRACK_LOOP)+TRACK_LOOP)%TRACK_LOOP;
 if(p<TRACK_LEN){out.set(0,.63,p-TRACK_LEN*.5);return 0;}
 if((p-=TRACK_LEN)<Math.PI*R){const t=p/R;out.set(0,.33+R*Math.cos(t),TRACK_LEN*.5+R*Math.sin(t));return t;}
 if((p-=Math.PI*R)<TRACK_LEN){out.set(0,.03,TRACK_LEN*.5-p);return Math.PI;}
 const t=Math.PI+(p-TRACK_LEN)/R;out.set(0,.33+R*Math.cos(t),-TRACK_LEN*.5+R*Math.sin(t));return t;
}
function makeTrack(root,x){
 const group=new T.Group();group.position.x=x;root.add(group);
 const f=build(group);f.block('dark',0,.34,0,.452,.429,2.32);
 f.block('track',0,.348,0,.482,.279,1.93);
 for(const z of [-1.11,-.78,-.48,-.18,.18,.48,.78,1.11]){
  const end=Math.abs(z)>1;
  f.roll('track',0,end?.33:.235,z,end?.577:.38,.48);f.roll('steel',Math.sign(x)*.25,end?.33:.235,z,end?.23:.105,.032);
 }
 for(let i=-5;i<=5;i++)f.block('steel',Math.sign(x)*.249,.365,i*.162,.026,.054,.091);
 f.finish();
 const pads=new T.InstancedMesh(box,M.track,N),ridges=new T.InstancedMesh(box,M.dark,N*2),p=new T.Vector3();
 pads.instanceMatrix.setUsage(T.DynamicDrawUsage);ridges.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(pads,ridges);
 for(const m of [pads,ridges])m.boundingSphere=new T.Sphere(new T.Vector3(0,.33,0),1.58);
 let last=NaN;
 function update(offset){
  if(offset===last)return;last=offset;
  for(let i=0;i<N;i++){
   const q=trackPoint(i*TRACK_LOOP/N+offset,p);obj.rotation.set(q,0,0);
   obj.position.copy(p);obj.scale.set(.54,.065,.124);obj.updateMatrix();pads.setMatrixAt(i,obj.matrix);
   for(let j=0;j<2;j++){
    obj.position.set((j-.5)*.275,p.y+Math.cos(q)*.038,p.z+Math.sin(q)*.038);
    obj.scale.set(.237,.023,.043);obj.updateMatrix();ridges.setMatrixAt(i*2+j,obj.matrix);
   }
  }
  pads.instanceMatrix.needsUpdate=ridges.instanceMatrix.needsUpdate=true;
 }
 update(0);return update;
}
function hydraulic(group){
 const base=new T.Mesh(cyl,M.dark),rod=new T.Mesh(cyl,M.chrome);group.add(base,rod);
 const mid=new T.Vector3();
 function span(o,a,b,r){diff.subVectors(b,a);o.position.copy(a).lerp(b,.5);o.scale.set(r,diff.length(),r);o.quaternion.setFromUnitVectors(axis,diff.normalize());}
 return (start,end,r)=>{mid.copy(start).lerp(end,.57);span(base,start,mid,r);span(rod,mid,end,r*.52);};
}
function bucketShell(shape){
 const b=build(shape);
 b.profile('yellow',BUCKET_SHELL,1.01);
 for(const s of [-1,1])b.profile('bright',[[-.16,.41],[-.18,.27],[-.127,.075],[-.04,-.015],[.414,-.016],[.31,.075],[.06,.28],[-.026,.44]],.057,s*.514);
 b.block('dark',0,.379,-.104,.98,.077,.096);
 b.block('steel',0,.021,.398,1.08,.053,.082);
 for(let i=-2;i<=2;i++)b.profile('steel',BUCKET_TEETH,.112,i*.191);
 // The two coupling ears physically join the hinge pin to the bucket shell.
 for(const s of [-1,1])b.profile('steel',[[-.16,.475],[.052,.475],[.064,.405],[-.047,.30],[-.15,.33]],.088,s*.205);
 b.roll('chrome',0,.43,0,.106,.48);b.roll('steel',0,BUCKET_LINK.lugY,BUCKET_LINK.lugZ,.095,.49);b.finish();
}
export function createBatExcavator(scene){
 const root=new T.Group(),upper=new T.Group(),boom=new T.Group(),stick=new T.Group(),hinge=new T.Group(),bucket=new T.Group(),glass=new T.Group();
 root.name='Escavadeira SET7';set7Identity(root,'excavator');root.userData.damagePolicy='shell-only';root.rotation.order='YXZ';scene.add(root);root.add(upper);upper.add(boom,glass);
 boom.position.set(BASE.x,BASE.y,BASE.z);boom.add(stick);stick.position.z=BOOM;stick.add(hinge);hinge.position.z=STICK;
 hinge.add(bucket);bucket.position.set(0,-BUCKET_DROP,0);
 // Local +Z is the mouth for both the steel shell and granular solver.
 // An excavator curls toward the undercarriage, unlike a loader.
 bucket.rotation.y=Math.PI;bucketShell(bucket);
 const left=makeTrack(root,-.84),right=makeTrack(root,.84);
 const u=build(root),body=build(upper),shell=build(upper),j1=build(boom),j2=build(stick),gl=build(glass);
 u.block('dark',0,.34,0,1.67,.35,1.35);u.put(cyl,'steel',0,.666,0,1.31,.158,1.31);u.finish();
 shell.profile('yellow',[[-1.53,.77],[-1.56,1.05],[-1.39,1.55],[-1.19,1.64],[-.27,1.59],[.10,1.45],[.23,.91],[.015,.76]],1.87);
 shell.profile('shadow',[[-1.54,.77],[-1.56,.9],[.19,.9],[.2,.76]],1.92);shell.block('dark',0,1.63,-.85,1.8,.074,1.12);
 body.block('dark',.46,.88,.52,.48,.30,.71);
 for(const s of [-1,1]){
  for(let i=0;i<6;i++)shell.block('shadow',s*.943,1.06+i*.074,-.94,.026,.018,.7);
  shell.block('red',s*.7,.98,-1.576,.19,.095,.034);
  label(shell,s*.958,1.48,-.58,s,.025);
 }
 const cabX=-.465;
 body.block('dark',cabX,.92,.318,.84,.17,1.03);body.block('dark',cabX,2.085,.309,.846,.095,1.052);
 for(const x of [cabX-.408,cabX+.408]){
  body.link('dark',[x,.985,.815],[x,2.05,.691],.078);
  body.link('dark',[x,.985,-.166],[x,2.05,-.203],.082);
  body.link('dark',[x,.985,.245],[x,2.05,.219],.057);
  body.link('dark',[x,1.21,-.177],[x,1.21,.799],.055);
  gl.block('glass',x,1.514,.304,.018,1.04,.891,-.06);
 }
 gl.block('glass',cabX,1.526,.751,.785,1.055,.021,-.116);
 gl.block('glass',cabX,1.52,-.183,.785,1.055,.021,-.034);
 body.block('dark',cabX,1.207,.211,.34,.12,.31);
 body.block('dark',cabX,1.405,.037,.35,.38,.108,-.14);
 body.block('steel',cabX-.235,1.277,.297,.107,.093,.365);
 body.link('dark',[cabX-.235,1.30,.4],[cabX-.232,1.48,.464],.045);
 body.link('dark',[cabX+.235,1.31,.4],[cabX+.24,1.46,.462],.045);
 body.block('cream',cabX,2.046,.849,.22,.065,.065);
 body.block('steel',-.72,.813,.611,.45,.054,.162);
 body.link('dark',[.575,1.63,-1.02],[.575,1.85,-1.083],.095);
 body.link('steel',[.49,1.63,-.55],[.49,1.75,-.55],.058);
 body.roll('dark',BASE.x,BASE.y,BASE.z,.255,.43);body.finish();shell.finish(true);gl.finish();
 j1.profile('yellow',BOOM_PROFILE,.365);
 j1.hose('dark',[[.191,.151,.10],[.201,.229,.56],[.208,.16,1.22],[.211,.13,1.73],[.20,-.012,1.88]]);
 for(const side of [-1,1])label(j1,side*.193,.092,1.142,side,.034);
 j1.roll('steel',0,0,0,.195,.415);j1.roll('steel',0,0,BOOM,.205,.431);j1.finish();
 j2.profile('yellow',STICK_PROFILE,.263);
 j2.hose('dark',[[.148,-.041,-.04],[.196,-.20,.067],[.156,-.145,.28],[.148,-.091,.69],[.148,-.109,1.29]],.022);
 j2.roll('chrome',0,0,0,.163,.322);j2.roll('chrome',0,0,STICK,.184,.342);j2.roll('steel',0,BUCKET_LINK.pivotY,BUCKET_LINK.pivotZ,.12,.42);j2.finish();
 const arms=[hydraulic(upper),hydraulic(boom),hydraulic(stick)],s=new T.Vector3(),e=new T.Vector3(),local=new T.Vector3(),eye=new T.Vector3(cabX,1.675,.36);
 const rocker=new T.InstancedMesh(cyl,M.steel,2),link=new T.InstancedMesh(cyl,M.dark,2);
 rocker.name='Balancim da concha';link.name='Biela da concha';
 for(const m of [rocker,link]){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;stick.add(m);}
 const coupling={rocker,link};
 function linkSpan(mesh,i,x,a,b,r){s.set(x,a.y,a.z);e.set(x,b.y,b.z);diff.subVectors(e,s);obj.position.copy(s).lerp(e,.5);obj.scale.set(r,diff.length(),r);obj.quaternion.setFromUnitVectors(axis,diff.normalize());obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);}
 function remote(parent,child,x,y,z,out){
  child.localToWorld(out.set(x,y,z));parent.worldToLocal(out);return out;
 }
 function render(p,arm=PARK,travel={left:0,right:0}){
  root.position.set(p.x,p.ground??0,p.z);root.rotation.set(p.pitch??0,p.yaw,p.roll??0,'YXZ');
  upper.rotation.y=arm.swing;boom.rotation.x=arm.boom;stick.rotation.x=arm.stick;hinge.rotation.x=-arm.tilt-arm.boom-arm.stick;
  root.updateMatrixWorld(true);
  arms[0](s.set(.424,1.02,.37),remote(upper,boom,.215,.212,.707,e),.133);
  arms[1](s.set(-.219,.206,.44),remote(boom,stick,-.17,.123,.27,e),.101);
  const linkage=excavatorBucketLinkage(excavatorCurl(arm));
  for(let i=0;i<2;i++){const x=(i?1:-1)*.15;linkSpan(rocker,i,x,linkage.a,linkage.b,.102);linkSpan(link,i,x,linkage.b,linkage.c,.085);}
  rocker.instanceMatrix.needsUpdate=link.instanceMatrix.needsUpdate=true;
  arms[2](s.set(0,.18,.31),e.set(0,linkage.b.y,linkage.b.z),.108);
  left(travel.left);right(travel.right);
 }
 return {root,upper,boom,stick,hinge,coupling,bucketFrame:bucket,render,setInterior(on){glass.visible=!on;},
  eye(out){return upper.localToWorld(out.copy(eye));},bucketLip(out){return bucket.localToWorld(out.set(0,0,.43));},
  centerWorld(out){return bucket.localToWorld(out.copy(local.set(0,.19,.12)));}};
}
