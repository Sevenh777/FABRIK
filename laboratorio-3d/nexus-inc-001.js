import {showCompanyDetail} from './company-detail-001.js?v=001';
import * as T from 'three';
import {NEXUS_NAME,floor,halls,vessels,doorX} from './nexus-site-001.js?v=001';

const graphite=0x343943,iron=0x20262e,black=0x10171e,slate=0x555e68,steel=0x90989b,
 zinc=0xb9b7af,orange=0xe67320,yellow=0xffb51c,amber=0xffba53,ivory=0xffe7a7;
const up=new T.Vector3(0,1,0),tau=Math.PI*2;

// Um único atlas para o letreiro, a sinalização de carga e a manutenção.
function signs(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d');if(!c)return null;
 const ink='#20252d',paper='#ffefcf',gold='#ff961e';
 function label(text,x,y,size,w,color=paper){
  c.fillStyle=color;c.font='900 '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,w);
 }
 function molecule(x,y,r,color){
  c.lineWidth=.145*r;c.strokeStyle=color;c.lineJoin='round';
  for(const [dx,dy] of [[0,-.75],[.866,.75],[-.866,.75]]){
   c.beginPath();
   for(let i=0;i<6;i++)c.lineTo(x+(dx+Math.sin(i*tau/6))*r,y+(dy+Math.cos(i*tau/6))*r);
   c.closePath();c.stroke();
  }
 }
 c.fillStyle=ink;c.fillRect(0,0,1024,512);
 molecule(142,129,59,gold);label('PETROQUÍMICA',576,73,60,555);label('NEXUS',576,169,146,577);
 for(let i=0;i<3;i++){
  c.fillStyle=gold;c.fillRect(925-i*14,66+i*52,99+i*14,23);
  const x=i*240;
  c.fillStyle='#373d46';c.fillRect(x+4,260,232,118);
  label('0'+(i+1),x+62,321,63,97);molecule(x+173,319,24,i===1?gold:paper);
 }
 c.fillStyle='#403f3b';c.fillRect(0,384,512,128);
 label('PROJETO ÉTER',188,426,40,346);label('LINHA FINAL',188,474,28,320,'#d7b678');
 c.fillStyle='#d6ad6a';c.fillRect(378,396,116,104);label('9',436,452,106,105,ink);
 for(let i=0;i<145;i++){
  c.fillStyle='rgba(30,23,22,.28)';c.fillRect(i*73%512,384+i*37%125,2+i%18,1+i%3);
 }
 c.fillStyle='#bcbab1';c.fillRect(724,260,300,124);
 c.fillStyle=ink;c.beginPath();c.moveTo(797,269);c.bezierCurveTo(782,301,732,341,783,369);
 c.bezierCurveTo(844,390,859,339,797,269);c.fill();
 c.strokeStyle=ink;c.lineWidth=8;c.beginPath();
 for(const [x,y] of [[928,278],[928,308],[894,365],[992,365],[958,308],[958,278],[928,278]])c.lineTo(x,y);
 c.stroke();c.fillRect(919,336,48,15);
 c.save();c.beginPath();c.rect(520,392,496,112);c.clip();c.fillStyle='#ffb71b';
 for(let x=410;x<1024;x+=120){
  c.beginPath();c.moveTo(x,504);c.lineTo(x+60,504);c.lineTo(x+141,392);c.lineTo(x+81,392);c.fill();
 }
 c.restore();
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map});
}

// Mescla primitivas indexadas por material e distância, sem um objeto por peça.
function kit(root){
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),tube=new T.CylinderGeometry(.5,.5,1,6);
 const tank=new T.CylinderGeometry(.5,.5,1,16),cap=new T.CylinderGeometry(.16,.5,1,16);
 const p=new T.Vector3(),n=new T.Vector3(),tint=new T.Color(),q=new T.Quaternion();
 function batch(name,material){
  const positions=[],normals=[],colors=[],uv=[],indices=[];
  function add(g,x,y,z,w,h,d,color,rotation,rect){
   const offset=positions.length/3,a=g.attributes;
   tint.setHex(color);
   for(let i=0;i<a.position.count;i++){
    p.fromBufferAttribute(a.position,i);p.set(p.x*w,p.y*h,p.z*d);
    n.fromBufferAttribute(a.normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize();
    if(rotation){p.applyQuaternion(rotation);n.applyQuaternion(rotation);}
    positions.push(x+p.x,y+p.y,z+p.z);
    if(rect){
     const [u,v,W,H]=rect;uv.push((u+W*a.uv.getX(i))/1024,1-(v+H*(1-a.uv.getY(i)))/512);
    }else{
     const shade=material.isMeshBasicMaterial?1:(.94+.06*n.y)*(.69+.31*Math.min(1,Math.max(0,(p.y+y)*1.4)));
     colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
     if(material.isMeshStandardMaterial)normals.push(n.x,n.y,n.z);
    }
   }
   for(const index of g.index.array)indices.push(offset+index);
  }
  const box=(x,y,z,w,h,d,color)=>add(cube,x,y,z,w,h,d,color);
  const drum=(x,y,z,r,h,color,top=false)=>add(top?cap:tank,x,y,z,2*r,h,2*r,color);
  function beam([x,y,z],[X,Y,Z],size,color,round=false){
   p.set(X-x,Y-y,Z-z);const length=p.length();
   q.setFromUnitVectors(up,p.normalize());
   add(round?tube:cube,(X+x)/2,(Y+y)/2,(Z+z)/2,size,length,size,color,q);
  }
  function face(x,y,z,w,h,rect,yaw=0){
   add(plane,x,y,z,w,h,1,0xffffff,q.setFromAxisAngle(up,yaw),rect);
  }
  function finish(){
   const g=new T.BufferGeometry();
   for(const [k,a,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
    if(a.length)g.setAttribute(k,new T.Float32BufferAttribute(a,size));
   g.setIndex(indices);g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=material.isMeshStandardMaterial;
   root.add(mesh);return mesh;
  }
  return {box,beam,drum,face,finish};
 }
 return {batch,release:()=>[cube,plane,tube,tank,cap].forEach(g=>g.dispose())};
}

export function createNexus(scene,pose){
 const root=new T.Group();root.name=NEXUS_NAME;root.position.set(pose.x,0,pose.z);
 root.rotation.y=pose.yaw;scene.add(root);
 const {batch,release}=kit(root);
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.29});
 const glow=new T.MeshBasicMaterial({vertexColors:true}),sign=signs();
 const main=batch('refinaria',metal),trim=batch('manutencao',metal),lit=batch('luzes',glow);
 const decals=sign?batch('placas',sign):null;
 const {box:b,beam,drum}=main,{box:d,beam:line}=trim,light=lit.box;
 const hazard=[524,395,488,106];
 function ladder(x,z,base,end){
  for(const s of [-1,1])b(x+s*.148,(base+end)/2,z,.042,end-base,.055,yellow);
  for(let y=base+.13;y<end;y+=.19)d(x,y,z,.28,.032,.036,yellow);
  for(const y of [base+.1,end-.32])for(const s of [-1,1])d(x+s*.148,y,z-.084,.035,.04,.16,iron);
 }
 function rail(x,y,z,X,Z,ends=true){
  beam([x,y+.34,z],[X,y+.34,Z],.035,yellow);
  line([x,y+.16,z],[X,y+.16,Z],.021,yellow);
  const count=Math.ceil(Math.hypot(X-x,Z-z)/.9);
  for(let i=ends?0:1;i<=(ends?count:count-1);i++)b(x+(X-x)*i/count,y+.17,z+(Z-z)*i/count,.032,.35,.032,yellow);
 }
 function pipe(points,size,color=steel){
  for(let j=1;j<points.length;j++){
   const a=points[j-1],c=points[j];
   beam(a,c,size,color,true);
   if(j<points.length-1)b(...c,size*1.06,size*1.06,size*1.06,slate);
   const at=f=>a.map((v,i)=>v+(c[i]-v)*f);
   const length=Math.hypot(...c.map((v,i)=>v-a[i]));
   if(length>.64)for(const t of [.19,.81])line(at(t-.035/length),at(t+.035/length),size*1.24,graphite,true);
  }
 }
 function grill(x,y,z,w){
  b(x,y,z,w,.32,.06,iron);
  for(let i=-2;i<=2;i++)d(x,y+i*.055,z+.04,w-.065,.02,.04,steel);
 }
 function bolts(x,y,z,w,h){
  for(const s of [-1,1])for(const t of [-1,1])d(x+s*w/2,y+t*h/2,z,.039,.039,.03,zinc);
 }
 const slab=batch('fundacao',metal);
 slab.box(0,floor-.1,-4,13,.2,9,0x787971);
 for(let u=-6;u<=6;u+=2)slab.box(u,floor+.002,-4,.016,.004,8.99,slate);
 for(let v=-8;v<=0;v+=2)slab.box(0,floor+.003,v,12.99,.006,.016,slate);
 slab.finish();

 // Bloco técnico com marquise, entrada envidraçada e marca em alto relevo.
 function hall(i,y,color){
  const [l,h,a,f]=halls[i];b((l+h)/2,(y+floor)/2,(a+f)/2,h-l,y-floor,f-a,color);
 }
 hall(1,3.32,slate);
 for(const x of [.075,5.725]){
  for(const z of [-3.73,-2.49,-1.27])b(x,1.68,z,.095,3.24,.135,graphite);
  b(x,1.54,-2.48,.104,.125,2.79,orange);
  b(x,.29,-2.48,.114,.47,2.79,graphite);
  for(let i=0;i<6;i++)d(x,1.97+i*.11,-2.51,.16,.049,1.64,iron);
 }
 b(2.9,3.31,-2.48,5.83,.18,3.03,graphite);
 b(2.9,3.43,-2.48,5.68,.075,2.88,orange);
 b(2.9,3.51,-2.48,5.53,.1,2.72,iron);
 for(const x of [.29,1.98,4.02,5.51]){
  b(x,1.57,-1.04,.23,3.03,.22,graphite);
  b(x,.31,-1.01,.29,.49,.32,iron);b(x,.63,-1,.25,.11,.28,orange);
 }
 for(const x of [1.13,3,4.76]){
  const w=x===3?1.7:1.25;
  b(x,1.75,-1.02,w+.12,.54,.15,iron);light(x,1.75,-.937,w,.39,.024,amber);
  for(let i=1;i<5;i++)d(x+(i/5-.5)*w,1.75,-.91,.032,.41,.04,graphite);
 }
 b(doorX,.69,-1,1.63,1.27,.16,iron);
 for(const s of [-1,1]){
  b(doorX+s*.382,.68,-.91,.71,1.19,.04,0x354551);
  light(doorX+s*.382,.81,-.883,.63,.82,.02,0xbf925e);
  d(doorX+s*.1,.58,-.85,.034,.25,.058,zinc);
  b(doorX+s*.97,.32,-.6,.115,.54,.115,iron);light(doorX+s*.97,.48,-.6,.12,.135,.12,yellow);
 }
 b(doorX,1.37,-.84,2.31,.16,.67,graphite);light(doorX,1.34,-.498,.85,.059,.02,ivory);
 b(1.1,.66,-.96,.7,1.21,.22,graphite);grill(1.1,.4,-.84,.55);
 decals?.face(1.1,.94,-.843,.43,.42,[4,4,270,246]);
 hall(2,.91,steel);grill(5.3,.47,-.54,.81);
 b(2.9,2.75,-.98,5.52,1.41,.26,orange);
 b(2.9,2.74,-.84,5.43,1.34,.2,iron);
 decals?.face(2.9,2.74,-.732,5.24,1.22,[1,1,1022,254]);bolts(2.9,2.74,-.723,5.29,1.21);
 for(let i=0;i<3;i++){
  const x=1.73+i*.97;
  b(x,3.73,-2.49,.84,.37,1.19,steel);grill(x,3.73,-1.886,.71);
  b(x,3.94,-2.49,.76,.065,1.1,slate);
 }
 // Os vãos e leitos usam os mesmos centros e cotas das entradas lógicas.
 b(-3,1.04,-2.23,5.88,1.97,1.82,graphite);
 for(const {id,local:{x},height} of pose.ports){
  b(x,1.52,-.99,1.91,.88,.74,slate);
  b(x,1.98,-1.89,1.85,.16,2.59,iron);
  b(x,2.09,-1.44,1.04,.09,.81,orange);
  b(x,2.23,-1.44,.72,.22,.56,slate);
  b(x,.59,-1.302,1.24,1.06,.045,black);
  b(x,1.61,-.58,1.52,.64,.18,graphite);
  decals?.face(x,1.61,-.48,1.26,.55,[(id-1)*240+7,263,226,112]);bolts(x,1.61,-.47,1.4,.53);
  b(x,1.12,-.61,1.3,.12,.17,yellow);light(x,1.245,-.515,.56,.074,.078,ivory);
  for(const s of [-1,1]){
   b(x+s*.745,.97,-.895,.35,1.83,.77,steel);
   b(x+s*.73,.32,-.54,.28,.51,.23,iron);
   b(x+s*.565,.6,-.494,.062,1,.082,yellow);
   beam([x+s*.55,.84,-.49],[x+s*.34,1.06,-.49],.062,yellow);
   light(x+s*.744,1.18,-.493,.13,.13,.06,amber);
   b(x+s*.378,.2,-.385,.096,.29,1.77,slate);
   b(x+s*.38,.223,.403,.104,.268,.17,yellow);
   decals?.face(x+s*.73,.32,-.418,.241,.33,hazard);
   d(x+s*.88,.062,-.016,.038,.01,.97,yellow);
  }
  b(x,height-.098,-.39,.677,.144,1.78,iron);
  for(let j=0;j<11;j++)d(x,height-.013,.46-.154*j,.651,.026,.136,slate);
  for(const z of [-.29,.07])for(const s of [-1,1])line([x+s*.163,.268,z+.061],[x,.268,z-.061],.026,yellow);
 }
 // Reservatórios e colunas. Os anéis de serviço deixam a frente livre para a escada.
 function balcony(x,y,z,r){
  drum(x,y-.055,z,r+.06,.11,graphite);
  const pt=(i,h)=>[x+r*Math.sin(i*tau/16),y+h,z+r*Math.cos(i*tau/16)];
  for(let i=1;i<16;i++){
   if(i%2)beam(pt(i,0),pt(i,.34),.036,yellow);
   if(i<15)beam(pt(i,.34),pt(i+1,.34),.037,yellow);
  }
 }
 for(const [j,[x,z,r,h]] of vessels.entries()){
  const large=j<2;
  drum(x,.21,z,r,.31,iron);
  // O corpo fica entre a base e o anel superior. Só a varanda fecha o topo em h.
  const low=.365,high=h-.20;
  drum(x,(low+high)/2,z,r-.035,high-low,large?zinc:steel);
  drum(x,h*.44,z,r,.135*h,orange);
  drum(x,h-.155,z,r,.09,graphite);
  drum(x,h+.091,z,r-.05,.19,steel,true);
  drum(x,h+.21,z,r*.3,.13,iron);
  balcony(x,h,z,r);
  ladder(x,z+r+.075,.19,h+.34);
  if(large){
   // Pictograma ligeiramente para a esquerda do acesso de manutenção.
   const a=-.76,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
   decals?.face(u,h*.749,v,.62,.59,[727+j*149,263,146,112],a);
  }else{
   balcony(x,h*.61,z,r+.07);
   drum(x,h*.78,z,r,.107,graphite);
  }
 }
 // Ponte de tubos apoiada sobre as baias.
 for(const x of [-5.68,-4,-2,-.32]){
  for(const s of [-1,1])b(x,2.44,-2.55+s*.29,.105,.8,.11,iron);
  b(x,2.84,-2.55,.16,.21,.93,graphite);
 }
 for(const z of [-2.84,-2.26]){
  b(-3,2.8,z,5.53,.14,.114,graphite);
  for(let i=0;i<6;i++){
   const x=-5.67+i*.89;
   line([x,2.05,z],[x+.89,2.75,z],.066,iron);
  }
 }
 rail(-5.71,2.88,-2.1,-.33,-2.1);
 pipe([[-5.66,2.06,-2.54],[-5.66,3.07,-2.54],[.57,3.07,-2.54]],.26);
 pipe([[-4.55,3.95,-5.31],[-4.55,4.54,-5.31],[-1.92,4.54,-5.31],[-1.92,3.47,-5.31]],.17,yellow);
 pipe([[-3.38,2.36,-5.31],[-3.38,2.36,-3.48],[.15,2.36,-3.48],[.15,2.36,-4.72]],.21);
 pipe([[.15,6.33,-5.39],[.15,6.96,-5.39],[1.58,6.96,-5.39],[1.58,5.51,-5.39]],.24);
 pipe([[.1,4.8,-7.02],[.1,5.4,-7.02],[2.95,5.4,-7.02],[2.95,3,-7.02]],.155,yellow);
 hall(3,2.88,slate);
 b(3.1,2.92,-6.015,1.72,.16,2.83,graphite);
 rail(2.3,3,-7.35,3.9,-7.35);rail(3.9,3,-7.35,3.9,-4.65,false);b(3.9,3.17,-4.65,.032,.35,.032,yellow);
 for(const y of [.31,1.94,2.72])b(3.1,y,-6.02,1.69,.116,2.78,iron);
 pipe([[3,2.44,-4.8],[3,2.44,-4.29],[5.29,2.44,-4.29],[5.29,2.44,-3.76]],.24,yellow);
 for(const x of [2.6,3.53]){
  pipe([[x,2.66,-5.75],[x,3.65,-5.75],[x,3.65,-3.46],[x,3.27,-3.46]],.19);
 }
 // Armário de inspeção, voltado para a passagem dos fundos.
 b(3.06,.98,-7.435,1.35,1.5,.14,graphite);
 b(3.06,.98,-7.518,1.19,1.39,.045,slate);
 b(3.06,1.025,-7.551,.99,.29,.037,iron);
 decals?.face(3.06,1.025,-7.576,.93,.24,[2,386,508,124],Math.PI);
 bolts(3.06,.98,-7.546,1.09,1.28);
 light(3.06,1.55,-7.551,.44,.037,.04,amber);
 for(let j=0;j<4;j++)d(3.06,.51+.06*j,-7.556,.65,.022,.046,iron);
 // Válvula lateral com volante e haste.
 pipe([[3.81,1.53,-5.45],[4.48,1.53,-5.45],[4.48,.42,-5.45],[5.04,.42,-5.45],[5.04,.42,-6.33]],.17);
 beam([4.48,1.07,-5.45],[4.76,1.07,-5.45],.09,steel,true);
 const wheel=i=>[4.76,1.07+.2*Math.cos(i*tau/10),-5.45+.2*Math.sin(i*tau/10)];
 for(let i=0;i<10;i++)line(wheel(i),wheel(i+1),.041,orange);
 for(let i=0;i<2;i++)line(wheel(i*3),wheel(i*3+5),.032,orange);
 // Flare treliçado. Uma chama de duas camadas, sem partículas ou luz dinâmica.
 hall(4,.65,graphite);
 const fx=5.04,fz=-6.64;
 const corner=(s,t,y)=>[fx+s*(.53-.049*y),y,fz+t*(.53-.049*y)];
 for(const s of [-1,1])for(const t of [-1,1]){
  beam(corner(s,t,.61),corner(s,t,6.1),.088,iron);
  for(let i=0;i<6;i++){
   const y=.64+i*.9;
   beam(corner(s,t,y),corner(s===t?-s:s,s===t?t:-t,y+.9),.06,graphite);
  }
 }
 beam([fx,.52,fz],[fx,6.69,fz],.29,orange,true);
 for(const y of [2.48,6.08]){
  b(fx,y,fz,1.11,.11,1.11,graphite);
  for(const s of [-1,1]){
   rail(fx-.51,y+.055,fz+s*.51,fx+.51,fz+s*.51);
   rail(fx+s*.51,y+.055,fz-.51,fx+s*.51,fz+.51,false);
  }
 }
 drum(fx,6.68,fz,.24,.36,graphite);drum(fx,6.85,fz,.27,.06,steel);
 const fireGeometry=new T.ConeGeometry(.23,.87,7,2).translate(0,.435,0);
 const heat=[],pos=fireGeometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i);pos.setX(i,pos.getX(i)*(y>.2?1.6:1)+.19*y*y);
  pos.setZ(i,pos.getZ(i)*(y>.2?1.6:1));
  heat.push(1,Math.max(.12,.96-y),Math.max(.01,.39-y));
 }
 fireGeometry.setAttribute('color',new T.Float32BufferAttribute(heat,3));
 const flame=new T.Mesh(fireGeometry,glow);flame.name='chama';flame.position.set(fx,6.87,fz);root.add(flame);
 const body=main.finish(),detail=trim.finish();lit.finish();decals?.finish();release();
 const center=new T.Vector3(0,3.75,-4).applyEuler(root.rotation).add(root.position);
 const bounds=new T.Sphere(center,8.9);
 let time=0;
 function update(camera,frustum,{night=0,dt=0,settings={}}){
  const distance=camera.position.distanceTo(center);
  root.visible=distance<120&&(!frustum||frustum.intersectsSphere(bounds));
  if(!root.visible)return;
  showCompanyDetail(detail,distance,settings.operational===0?23:40);
  body.castShadow=!!settings.shadows&&distance<27;
  time=(time+dt)%tau;
  flame.scale.y=1+.115*Math.sin(11*time)+.08*Math.sin(19*time);
  flame.rotation.z=-.19+.13*Math.sin(7*time);
  glow.color.setScalar(.9+.46*night);
  sign?.color.setScalar(.91-.24*night);
 }
 function dispose(){
  root.removeFromParent();
  for(const mesh of root.children)mesh.geometry.dispose();
  metal.dispose();glow.dispose();sign?.map.dispose();sign?.dispose();
 }
 return {root,update,dispose};
}
