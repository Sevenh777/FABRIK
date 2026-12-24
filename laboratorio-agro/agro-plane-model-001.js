import {set7Identity,set7Badges,set7Sides} from './set7-brand-001.js?v=001';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createAgroPlane(scene,r){
 const root=new T.Group(),prop=new T.Group(),links=[],groups=new Map();
 root.name='agro-plane';set7Identity(root,'plane');root.rotation.order='YXZ';scene.add(root);root.add(prop);
 const colors={yellow:0xe4ae32,green:0x355840,black:0x273131,glass:0x8fbfbf,steel:0xa0ada8,white:0xe7e5d3,red:0xc94c32};
 const mats=Object.fromEntries(Object.entries(colors).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='glass'?.35:.83,transparent:k==='glass',opacity:k==='glass'?.36:1})]));
 function keep(p,key,g){
  if(g.index){const next=g.toNonIndexed();g.dispose();g=next;}
  if(!groups.has(p))groups.set(p,new Map());const set=groups.get(p);
  if(!set.has(key))set.set(key,[]);set.get(key).push(g);
 }
 const box=(p,k,x,y,z,w,h,d,rz=0,ry=0,rx=0)=>keep(p,k,new T.BoxGeometry(w,h,d).rotateZ(rz).rotateY(ry).rotateX(rx).translate(x,y,z));
 const cyl=(p,k,x,y,z,r1,r2,len,n=10,axis='z')=>{
  const g=new T.CylinderGeometry(r1,r2,len,n);
  if(axis==='z')g.rotateX(Math.PI*.5);else if(axis==='x')g.rotateZ(Math.PI*.5);
  keep(p,k,g.translate(x,y,z));
 };
 function beam(p,k,a,b,r){
  const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());
  const g=new T.CylinderGeometry(r,r,d.length(),6).applyQuaternion(q).translate(...v.add(w).multiplyScalar(.5).toArray());
  keep(p,k,g);
 }
 function loft(p,key,rings){
  const pts=[],n=8;
  const ring=([z,y,w,h],i)=>[Math.cos(i/n*Math.PI*2)*w,y+Math.sin(i/n*Math.PI*2)*h,z];
  for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++){
   const a=ring(rings[k-1],i),b=ring(rings[k-1],i+1),c=ring(rings[k],i),d=ring(rings[k],i+1);
   pts.push(...a,...b,...c,...b,...d,...c);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pts.length/3*2),2));g.computeVertexNormals();
  keep(p,key,g);
 }
 function wing(p,key,points,y,t){
  const s=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
  keep(p,key,new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:1}).rotateX(-Math.PI*.5).translate(0,y,0));
 }
 // High dorsal cockpit, big hopper nose, reinforced broad spray wings.
 loft(root,'yellow',[[-2.71,.59,.06,.075],[-2.21,.64,.17,.15],[-.78,.71,.37,.33],[.52,.75,.46,.44],[1.39,.70,.39,.31],[1.72,.70,.26,.23]]);
 loft(root,'green',[[-1.83,.63,.18,.10],[-.62,.64,.38,.10],[.59,.66,.467,.10],[1.40,.64,.394,.10],[1.73,.64,.26,.09]]);
 cyl(root,'black',0,.70,1.74,.31,.30,.16);
 box(root,'steel',0,1.12,.77,.38,.036,.46);
 for(let i=0;i<4;i++)box(root,'black',.415,.695,.88+i*.108,.018,.094,.067,0,0,-.17);
 for(const s of [-1,1]){
  wing(root,'yellow',[[s*.27,.74],[s*2.68,.36],[s*2.89,-.13],[s*2.65,-.56],[s*.27,-.55]],.56,.10);
  wing(root,'green',[[s*2.38,.40],[s*2.68,.36],[s*2.89,-.13],[s*2.65,-.56],[s*2.40,-.56]],.66,.018);
  wing(root,'yellow',[[s*.07,-1.98],[s*.99,-2.32],[s*.79,-2.73],[s*.08,-2.66]],.685,.063);
  beam(root,'steel',[s*.18,.45,.22],[s*2.06,.41,.12],.022);
  beam(root,'green',[s*.42,.44,-.33],[s*2.67,.43,-.36],.032);
  for(let j=1;j<=6;j++)cyl(root,'steel',s*(.45+j*.34),.402,-.37,.022,.026,.06,6,'y');
  beam(root,'steel',[s*.27,.60,.60],[s*.63,.235,.56],.046);
  const wheel=new T.Group();wheel.position.set(s*.63,.24,.56);root.add(wheel);links.push(wheel);
  cyl(wheel,'black',0,0,0,.24,.24,.145,12,'x');
  cyl(wheel,'steel',s*.083,0,0,.102,.102,.054,10,'x');
  box(root,s<0?'red':'white',s*2.78,.68,-.13,.09,.065,.12);
 }
 box(root,'green',0,1.02,-2.31,.088,.59,.60,0,0,.28);
 box(root,'white',0,1.21,-2.36,.09,.07,.45,0,0,.28);
 beam(root,'steel',[0,.60,-2.25],[0,.139,-2.40],.045);
 const tail=new T.Group();tail.position.set(0,.125,-2.41);root.add(tail);links.push(tail);cyl(tail,'black',0,0,0,.125,.125,.11,10,'x');
 // Frames remain in the cockpit; the glass fades in first person.
 box(root,'yellow',0,1.52,-.67,.63,.075,.60);
 for(const s of [-1,1]){
  beam(root,'green',[s*.275,1.05,-1.03],[s*.29,1.51,-.95],.033);
  beam(root,'green',[s*.32,1.07,-.23],[s*.29,1.48,-.41],.029);
  box(root,'glass',s*.305,1.29,-.71,.031,.37,.51);
 }
 box(root,'glass',0,1.27,-.34,.569,.446,.029,0,0,-.34);
 box(root,'glass',0,1.28,-1.00,.52,.431,.025);
 box(root,'black',0,1.13,-.253,.57,.119,.18,0,0,-.20);
 for(let i=-2;i<3;i++)cyl(root,'white',i*.09,1.176,-.35,.026,.026,.012,8);
 box(root,'black',0,1.13,-.84,.34,.245,.22);
 beam(root,'steel',[0,1.016,-.62],[0,1.18,-.505],.022);
 box(root,'black',0,1.184,-.505,.165,.046,.045);
 prop.position.set(0,.70,1.90);
 cyl(prop,'steel',0,0,0,.13,.087,.135);
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3;
  for(const [k,x,y,w,h] of [['black',.031,.284,.089,.51],['yellow',.063,.557,.080,.10]])
   keep(prop,k,new T.BoxGeometry(w,h,.047).rotateZ(-.13).translate(x,y,0).rotateZ(a));
 }
 const draw=[];
 for(const [p,b] of groups)for(const [key,gs] of b){
  const g=mergeGeometries(gs);gs.forEach(v=>v.dispose());
  if(g){const m=new T.Mesh(g,mats[key]);p.add(m);draw.push(m);}
 }
 set7Sides(root,{x:.046,y:1.105,z:-2.34,width:.315,height:.105});
 set7Badges(root,[{x:-1.42,y:.662,z:.08,width:.90,height:.28,pitch:-Math.PI/2},{x:1.42,y:.662,z:.08,width:.90,height:.28,pitch:-Math.PI/2}]);
 const runway=new T.Group();runway.position.set(r.x+(r.width-1)/2,.045,r.z+(r.depth-1)/2);
 runway.rotation.y=r.axis==='x'?Math.PI*.5:0;runway.name='agro-airstrip';scene.add(runway);
 const L=Math.max(r.width,r.depth),W=Math.min(r.width,r.depth);
 const runwayBatches=new Map();
 function stripe(x,z,w,l,color,y){
  const g=new T.PlaneGeometry(w,l).rotateX(-Math.PI*.5).translate(x,y,z);
  if(!runwayBatches.has(color))runwayBatches.set(color,[]);runwayBatches.get(color).push(g);
 }
 stripe(0,0,W-.06,L-.06,0x9c815b,0);
 for(const x of [-1,1])stripe(x*(W*.5-.28),0,.072,L-.35,0xe3c582,.004);
 for(let z=-L*.5+2;z<L*.5-1;z+=3.1)stripe(0,z,.085,1.6,0xf2e1a8,.005);
 for(const end of [-1,1])for(let i=-3;i<=3;i++)stripe(i*.54,end*(L*.5-.70),.23,.68,0xe9dba8,.008);
 for(const [color,gs] of runwayBatches){
  const g=mergeGeometries(gs);gs.forEach(v=>v.dispose());
  runway.add(new T.Mesh(g,new T.MeshBasicMaterial({color})));
 }
 const shadow=new T.Mesh(new T.CircleGeometry(1,18).rotateX(-Math.PI*.5),new T.MeshBasicMaterial({color:0x23302a,transparent:true,opacity:.33,depthWrite:false}));
 scene.add(shadow);
 const count=84,coords=new Float32Array(count*3),geo=new T.BufferGeometry(),attr=new T.BufferAttribute(coords,3);
 geo.setAttribute('position',attr);const spray=new T.Points(geo,new T.PointsMaterial({color:0xf3e6bc,size:.10,transparent:true,opacity:.69,depthWrite:false}));
 spray.frustumCulled=false;spray.visible=false;scene.add(spray);
 let spin=0,roll=0,age=0;
 const eye=new T.Vector3(0,1.37,-.56);
 return {root,runway,eye:out=>root.localToWorld(out.copy(eye)),
  interior:on=>{mats.glass.opacity=on?.06:.36;},
  render(s,dt=0,active=false,ground=0){
   const agl=Math.max(0,s.y-ground);
   root.position.set(s.x,.052+s.y,s.z);root.rotation.set(-s.pitch,s.yaw,s.bank,'YXZ');
   spin=(spin+dt*(s.speed*3+s.power*31))%(Math.PI*2);
   if(s.ground)roll+=dt*s.speed/.24;
   prop.rotation.z=spin;for(const w of links)w.rotation.x=roll;
   shadow.position.set(s.x,ground+.056,s.z);shadow.rotation.y=s.yaw;
   shadow.scale.set(1.35+agl*.065,1,1.3+agl*.045);shadow.material.opacity=.32/(1+agl*.2);
   spray.visible=active;
   if(active){
    age+=dt;spray.position.set(s.x,ground+.063,s.z);spray.rotation.y=s.yaw;
    for(let i=0;i<count;i++){
     const t=((i*.618033+age*1.92)%1),side=i%2===0?-1:1,off=i%7;
     coords[i*3]=side*(.48+off*.31+t*.23);
     coords[i*3+1]=Math.max(.034,(agl+.31)*(1-t*.93));
     coords[i*3+2]=-.30-t*s.speed*.3+Math.sin(i*2.9+age)*.12;
    }
    attr.needsUpdate=true;
   }
  },
  stats:{batches:draw.length,triangles:draw.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)}
 };
}
