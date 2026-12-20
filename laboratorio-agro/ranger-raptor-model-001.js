import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RAPTOR_WHEELS,TIRE} from './ranger-raptor-001.js?v=003';

import {drawRaptorScreen} from './raptor-navigation-001.js?v=002';

const TAU=Math.PI*2;
export function createRangerRaptor(scene){
 const root=new T.Group(),body=new T.Group(),cabinBits=new T.Group(),wheelRoot=new T.Group();
 root.name='Ford Ranger Raptor';body.name='Chassi suspenso';root.add(body,wheelRoot);body.add(cabinBits);scene.add(root);
 const tone=(name,color,metalness=0,roughness=.64)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness});m.name=name;return m;};
 const M={
  paint:tone('Cinza grafite',0x272e34,.32,.33),cap:tone('Reflexos do capô',0x353e46,.28,.33),
  edge:tone('Alargadores',0x222830,.13,.8),black:tone('Grade preta',0x0c1115,.10,.70),
  silver:tone('Alumínio',0xaab2b8,.43,.41),letter:tone('FORD',0xa3aeb7,.39,.37),
  beam:new T.MeshBasicMaterial({name:'beam',color:0x6b7981}),
  brake:new T.MeshBasicMaterial({name:'brake',color:0x651322}),
  reverse:new T.MeshBasicMaterial({name:'reverse',color:0x7f8586}),
  glass:tone('Vidros fumê',0x3e505b,.2,.18),rubber:tone('Borracha',0x151719,.01,.99),rim:tone('Aro grafite',0x424b52,.39,.52),
  tread:tone('Banda AT',0x212428,0,.92),trim:tone('Filetes foscos',0x505861,.19,.62),
  led:new T.MeshBasicMaterial({color:0xe5f2fb}),red:new T.MeshBasicMaterial({color:0xac202c}),marker:new T.MeshBasicMaterial({color:0xf0a535}),
  liner:tone('Forro interno da caixa de roda',0x14181b,0,.97),
  fox:tone('Amortecedor FOX',0xad5940,.31,.43),inner:tone('Interior',0x222427,.06,.9),stitch:tone('Costura laranja',0xcb683d,0,.82)
 };
 M.glass.transparent=true;M.glass.opacity=.72;M.glass.depthWrite=false;
 const buckets=new Map(),tmp=new T.Object3D();
 function add(parent,key,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  let by=buckets.get(parent);if(!by)buckets.set(parent,by=new Map());
  let aa=by.get(key);if(!aa)by.set(key,aa=[]);
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();g.applyMatrix4(tmp.matrix);aa.push(g);
 }
 function box(p,k,x,y,z,w,h,d,rx=0,ry=0,rz=0){add(p,k,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);}
 function cyl(p,k,x,y,z,r1,r2,h,n=10,rx=0,ry=0,rz=0){add(p,k,new T.CylinderGeometry(r1,r2,h,n),x,y,z,rx,ry,rz);}
 function beam(p,k,a,b,w,d=w){
  const v=new T.Vector3(...a),u=new T.Vector3(...b),q=u.clone().sub(v);
  tmp.position.copy(v).addScaledVector(q,.5);tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.clone().normalize());tmp.updateMatrix();
  const g=new T.BoxGeometry(w,q.length(),d);g.applyMatrix4(tmp.matrix);add(p,k,g);
 }
 function poly(p,k,pts,x,thickness){
  const s=new T.Shape();pts.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));s.closePath();
  add(p,k,new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false,curveSegments:2}),x,0,0,0,Math.PI/2,0);
 }
 function quad(p,k,a,b,c,d){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));g.computeVertexNormals();add(p,k,g);
 }
 function arch(z,r,base,steps=12){
  return Array.from({length:steps+1},(_,i)=>{const a=Math.PI*i/steps;return [z-r*Math.cos(a),base+r*Math.sin(a)];});
 }
 // Four-door silhouette: the cutouts are real, not wheels hidden inside a box.
 const rear=-1.292,front=1.292;
 M.liner.side=T.DoubleSide;
 // The outside arch is open for tire travel but must not reveal the other
 // side of the truck. Recess the inner bulkhead behind the tire at full lock,
 // then bridge its curved top to the lip to form a real wheel tub.
 for(const z of [rear,front])for(const sign of [-1,1]){
  const inner=.365,outer=.746,frontAxle=z>0;
  const cut=arch(z,frontAxle?.552:.533,.456);
  const crown=arch(z,frontAxle?.58:.56,.474);
  poly(body,'liner',[[z-.655,.395],[z+.655,.395],[z+.655,1.049],[z-.655,1.049]],sign>0?inner-.018:-inner,.018);
  for(let i=0;i<cut.length-1;i++){
   const [za,ya]=cut[i],[zb,yb]=cut[i+1],[ic,iy]=crown[i+1],[id,iz]=crown[i];
   quad(body,'liner',[sign*outer,ya,za],[sign*outer,yb,zb],[sign*inner,iy,ic],[sign*inner,iz,id]);
  }
 }
 const side=[[-2.10,.53],...arch(rear,.49,.47),...arch(front,.52,.47),[2.10,.54],[2.13,.95],[1.93,1.02],[.63,1.05],[-.63,1.04],[-2.04,1.00],[-2.12,.89]];
 for(const s of [-1,1]){
  poly(body,'paint',side,s>0?.61:-.76,.15);
  for(const z of [rear,front]){
   const a=arch(z,.545,.454),b=arch(z,.475,.454).reverse();
   poly(body,'edge',[...a,...b],s>0?.745:-.806,.061);
   const end=z<0?-1:1;box(body,'trim',s*.781,.543,z+end*.461,.022,.14,.032,0,0,end*.15);
  }
  box(body,'edge',s*.756,.47,.0,.16,.09,1.52);
  box(body,'trim',s*.813,.465,.0,.055,.035,1.42);
  for(const z of [-.50,.39]){
   box(body,'black',s*.769,.917,z,.029,.058,.132);
   box(body,'trim',s*.786,.927,z,.020,.028,.094);
  }
  for(const z of [-.74,-.127,.68])box(body,'black',s*.762,.799,z,.009,.318,.018,0,0,.025);
  // Fender vent and cab side glass with an actual split pillar.
  poly(body,'edge',[[.71,.90],[.94,1.02],[.89,.86],[.73,.82]],s>0?.758:-.777,.019);
  for(let k=0;k<3;k++)box(body,'trim',s*.780,.884+k*.03,.775+k*.035,.019,.010,.084,0,0,.15);
  box(body,'edge',s*.641,1.066,-.008,.055,.058,1.46);
  const frontWin=[[-.14,1.082],[.69,1.081],[.35,1.434],[-.13,1.468]];
  const rearWin=[[-.69,1.082],[-.2,1.082],[-.203,1.468],[-.575,1.467],[-.66,1.386]];
  poly(body,'glass',frontWin,s>0?.635:-.650,.015);poly(body,'glass',rearWin,s>0?.635:-.650,.015);
  for(const [lo,hi] of [[[-.72,1.06],[-.59,1.46]],[[-.19,1.06],[-.18,1.48]],[[.71,1.06],[.35,1.45]]])
   beam(body,'edge',[s*.650,lo[1],lo[0]],[s*.638,hi[1],hi[0]],.057,.047);
  box(body,'edge',s*.738,1.096,.56,.18,.093,.19,0,s*.15);
  box(body,'paint',s*.815,1.116,.544,.153,.113,.202,0,s*.08);
  box(body,'silver',s*.819,1.115,.439,.113,.073,.009);
  box(body,'led',s*.83,1.082,.642,.10,.015,.010);
 }
 box(body,'black',0,.414,0,1.17,.16,3.60);
 box(body,'paint',0,.74,1.68,1.30,.39,.85);
 box(body,'paint',0,.73,-1.92,1.31,.37,.33);
 // True open cargo bed with ribs, two wheel housings and tailgate.
 box(body,'inner',0,.686,-1.44,1.24,.080,1.24);
 box(body,'paint',0,.88,-2.04,1.33,.26,.081);
 box(body,'edge',0,1.018,-2.043,1.52,.040,.115);
 box(body,'black',0,.884,-2.092,.27,.075,.013);
 for(let i=-6;i<=6;i++)box(body,'edge',i*.082,.732,-1.421,.022,.014,1.02);
 for(const s of [-1,1]){
  box(body,'edge',s*.704,1.019,-1.427,.16,.048,1.26);
  box(body,'inner',s*.579,.772,-1.291,.243,.22,.76);
  box(body,'red',s*.743,.848,-2.098,.099,.300,.035);
  box(body,'reverse',s*.743,.784,-2.118,.074,.037,.009);
  box(body,'brake',s*.743,.906,-2.121,.079,.056,.010);
  box(body,'brake',s*.743,.855,-2.121,.079,.025,.010);
  box(body,'edge',s*.647,.538,-2.067,.33,.148,.22);
 }
 box(body,'black',0,.47,-2.02,1.35,.118,.25);
 box(body,'brake',0,1.448,-.643,.23,.032,.012);
 // Sculpted hood: polished facets following the bulged central stamping.
 for(const s of [-1,1]){
  quad(body,'paint',[s*.065,1.129,.65],[s*.465,1.092,.67],[s*.59,1.025,2.10],[s*.07,1.041,2.08]);
  quad(body,'cap',[s*.465,1.092,.67],[s*.755,1.055,.65],[s*.753,.981,2.06],[s*.59,1.025,2.10]);
  box(body,'edge',s*.305,1.08,1.08,.173,.018,.28,-.049);
  for(let i=0;i<4;i++)box(body,'trim',s*.302,1.091-i*.003,1.00+i*.048,.146,.006,.019,-.041);
 }
 quad(body,'cap',[-.069,1.129,.65],[.069,1.129,.65],[.07,1.042,2.08],[-.07,1.042,2.08]);
 poly(body,'paint',[[.39,1.451],[.329,1.504],[-.50,1.507],[-.649,1.461],[-.63,1.427],[.38,1.431]],-.638,1.276);
 box(body,'trim',0,1.501,-.108,1.095,.026,.753);
 beam(body,'black',[-.31,1.507,-.46],[-.40,1.692,-.54],.021,.02);
 M.paint.side=M.cap.side=M.glass.side=T.DoubleSide;
 quad(body,'glass',[-.64,1.083,.705],[.64,1.083,.705],[.59,1.439,.365],[-.59,1.439,.365]);
 quad(body,'glass',[.62,1.085,-.716],[-.62,1.085,-.716],[-.59,1.434,-.593],[.59,1.434,-.593]);
 for(const s of [-1,1])beam(body,'black',[s*.634,1.088,.713],[s*.584,1.439,.358],.045,.045);
 for(const z of [-.39,.175])for(const s of [-1,1]){
  box(cabinBits,'inner',s*.308,.82,z,.35,.105,.36);
  box(cabinBits,'inner',s*.308,1.026,z-.146,.339,.328,.099,-.12);
  box(cabinBits,'stitch',s*.308,1.026,z-.091,.040,.251,.009,-.12);
  box(cabinBits,'inner',s*.308,1.215,z-.158,.20,.116,.086);
 }
 box(cabinBits,'inner',0,.997,.526,1.22,.101,.283,-.045);
 const screenMount=new T.Group();screenMount.position.set(.176,1.174,.507);
 screenMount.rotation.x=-.10;cabinBits.add(screenMount);
 box(screenMount,'edge',0,0,.029,.395,.244,.056);
 const displayCanvas=typeof document==='undefined'?null:document.createElement('canvas');
 let displayContext=null,displayTexture=null;
 if(displayCanvas){
  displayCanvas.width=512;displayCanvas.height=320;displayContext=displayCanvas.getContext('2d');
  if(displayContext){displayTexture=new T.CanvasTexture(displayCanvas);displayTexture.colorSpace=T.SRGBColorSpace;
   displayTexture.generateMipmaps=false;displayTexture.minFilter=T.LinearFilter;}
 }
 const screen=new T.Mesh(new T.PlaneGeometry(.367,.221),new T.MeshBasicMaterial({map:displayTexture,color:displayTexture?0xffffff:0x192838,side:T.DoubleSide}));
 screen.name='Multimídia GPS';screen.position.set(0,0,-.004);screen.rotation.y=Math.PI;screenMount.add(screen);
 box(cabinBits,'stitch',0,.997,.394,1.11,.020,.017);
 const steering=new T.Group();steering.position.set(.306,1.043,.340);steering.rotation.x=-.33;body.add(steering);
 add(steering,'inner',new T.TorusGeometry(.119,.017,8,20));
 beam(steering,'trim',[-.1,-.035,0],[.10,-.035,0],.021,.022);box(steering,'inner',0,-.023,0,.081,.062,.048);
 // Angular bumper, the silver skid plate, grille honeycomb and squared C lamps.
 box(body,'black',0,.835,2.105,1.42,.287,.055);
 box(body,'edge',0,.598,2.126,1.58,.20,.127);
 box(body,'black',0,.546,2.197,.68,.109,.014);
 box(body,'silver',0,.445,2.155,1.24,.115,.143,-.18);
 for(const s of [-1,1]){
  box(body,'black',s*.699,.855,2.142,.205,.276,.096);
  box(body,'led',s*.789,.863,2.200,.026,.233,.025);
  box(body,'led',s*.703,.971,2.201,.170,.024,.028,0,0,s*.035);
  box(body,'led',s*.708,.751,2.201,.155,.021,.028,0,0,-s*.035);
  for(const y of [.803,.912]){box(body,'trim',s*.717,y,2.198,.083,.066,.017);box(body,'beam',s*.717,y,2.210,.043,.041,.014);}
  box(body,'black',s*.574,.579,2.196,.215,.087,.026);
  box(body,'trim',s*.664,.592,2.211,.053,.036,.013);
  box(body,'black',s*.446,.432,2.226,.135,.064,.018);
 }
 for(let z=0;z<5;z++)for(let x=0;x<13;x++){
  const xx=(x-6+.5*(z%2))*.084,yy=.745+z*.044;
  add(body,'trim',new T.RingGeometry(.032,.037,6,1),xx,yy,2.144,0,0,Math.PI/6);
 }
 box(body,'edge',0,.857,2.169,1.233,.125,.046);
 function glyph(letter,cx){
  const map={F:['11111','11000','11110','11000','11000'],O:['01110','11011','11011','11011','01110'],
   R:['11110','11011','11110','11011','11011'],D:['11110','11011','11011','11011','11110']};
  const rows=map[letter],w=.047,h=.022;
  for(let j=0;j<5;j++){
   let a=-1;
   for(let i=0;i<=5;i++){
    if(rows[j][i]==='1'){if(a<0)a=i;}else if(a>=0){box(body,'letter',cx+(a+i-1-4)*w*.5,.899-j*h,2.205,(i-a)*w+.001,h+.001,.021);a=-1;}
   }
  }
 }
 for(let i=0;i<4;i++)glyph('FORD'[i],(i-1.5)*.282);
 function decal(text,width,height,color,bg=null,italic=false){
  let mat;
  if(typeof document==='undefined'){mat=new T.MeshBasicMaterial({color:bg??color,side:T.DoubleSide});mat.userData.label=text;}
  else{
   const cv=document.createElement('canvas');cv.width=512;cv.height=128;const ctx=cv.getContext('2d');
   if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.lineWidth=5;ctx.strokeStyle='#777d82';ctx.strokeRect(7,7,498,114);}
   ctx.fillStyle=color;ctx.font=(italic?'italic ':'')+'900 92px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,68,466);
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
   mat=new T.MeshBasicMaterial({map:tex,transparent:!bg,side:T.DoubleSide});mat.userData.label=text;
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(width,height),mat);mesh.name=text;body.add(mesh);return mesh;
 }
 decal('RAPTOR',.455,.132,'#20272e','#e8e9e8').position.set(0,.657,2.215);
 for(const s of [-1,1]){
  const m=decal('RAPTOR',.515,.120,'#e8e9eb',null,true);m.position.set(s*.764,.929,-1.712);m.rotation.y=s*Math.PI/2;
  for(const k of [0,1])poly(body,k?'trim':'silver',[[-.94+k*.11,1.00],[-.88+k*.11,1.00],[-.72+k*.11,.635],[-.76+k*.11,.635]],s>0?.762:-.766,.004);
 }
 const wheels=[];
 function finished(p,k,g){const mesh=new T.Mesh(g,M[k]);p.add(mesh);return mesh;}
 // Bake one wheel and share it at all four corners, including tread lugs and bolt circle.
 const template=new T.Group();
 cyl(template,'rubber',0,0,0,TIRE,TIRE,.215,20,0,0,Math.PI/2);
 cyl(template,'rim',.117,0,0,.205,.205,.029,14,0,0,Math.PI/2);
 cyl(template,'black',.138,0,0,.163,.163,.016,16,0,0,Math.PI/2);
 for(let j=0;j<8;j++){const a=j*TAU/8;box(template,'rim',.153,Math.cos(a)*.116,Math.sin(a)*.116,.022,.141,.045,a,0,0);}
 cyl(template,'trim',.174,0,0,.072,.072,.023,12,0,0,Math.PI/2);
 for(let j=0;j<6;j++){const a=j*TAU/6;cyl(template,'silver',.191,Math.cos(a)*.054,Math.sin(a)*.054,.011,.011,.008,6,0,0,Math.PI/2);}
 for(let i=0;i<24;i++)for(const s of [-1,1]){
  const a=TAU*(i+s*.25)/24;box(template,'tread',s*.057,Math.cos(a)*.322,Math.sin(a)*.322,.102,.021,.065,a,0,s*.18);
 }
 for(const [corners,kinds] of buckets)for(const [k,gs] of kinds){
  const normalized=gs.map(g=>g.index?g.toNonIndexed():g);
  const g=mergeGeometries(normalized);for(const item of new Set([...gs,...normalized]))item.dispose();if(g)finished(corners,k,g);
 }
 for(let i=0;i<4;i++){
  const [x,z]=RAPTOR_WHEELS[i],pivot=new T.Group(),spin=new T.Group(),tire=template.clone();
  tire.scale.x=Math.sign(x);spin.add(tire);pivot.add(spin);wheelRoot.add(pivot);
  const shock=finished(root,'fox',new T.CylinderGeometry(.047,.047,1,8)),rod=finished(root,'silver',new T.CylinderGeometry(.023,.023,1,7));
  wheels.push({x,z,pivot,spin,shock,rod});
 }
 const up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),q=new T.Vector3(),eye=new T.Vector3(.276,1.346,.132);
 let roll=0,lights={};
 const lowBeam=new T.SpotLight(0xe5efff,0,12,Math.PI*.21,.61,1.8);
 lowBeam.name='Faróis da Raptor';lowBeam.position.set(0,.826,2.15);lowBeam.target.position.set(0,.12,9.8);
 lowBeam.castShadow=false;body.add(lowBeam,lowBeam.target);
 function lamp(key,on){
  if(lights[key]===on)return;
  lights[key]=on;
  if(key==='front'){M.beam.color.setHex(on?0xf4fbff:0x6b7981);lowBeam.intensity=on?15:0;}
  else if(key==='brake')M.brake.color.setHex(on?0xff3142:0x651322);
  else M.reverse.color.setHex(on?0xfbfdff:0x7f8586);
 }
 function connect(m,top,bottom){q.copy(top).sub(bottom);m.position.copy(bottom).addScaledVector(q,.5);m.scale.y=q.length();m.quaternion.setFromUnitVectors(up,q.normalize());}
 return {root,body,wheels,screen,lowBeam,
  drawGPS(data){if(displayContext){drawRaptorScreen(displayContext,512,320,data);displayTexture.needsUpdate=true;}},
  render(s,travel=0){
  lamp('front',!!s.headlights);lamp('brake',!!s.braking);lamp('reverse',!!s.reversing);
  const falling=!!s.airRotation,rigid=s.rigid;
  if(rigid){
   root.position.set(rigid.x,rigid.y,rigid.z);
   root.quaternion.set(rigid.q.x,rigid.q.y,rigid.q.z,rigid.q.w);
   body.position.y=-rigid.cg;body.rotation.x=0;body.rotation.z=0;
  }else{
   root.position.set(s.x,falling?s.bodyY:s.loopY??0,s.z);
   root.rotation.set(-(s.loopAngle??s.airRotation??0),s.yaw,0,'YXZ');body.position.y=falling?0:s.bodyY??0;
   body.rotation.x=-(s.pitch??0);body.rotation.z=s.roll??0;
  }
  body.updateMatrix();roll+=travel;
  for(let i=0;i<4;i++){
   const w=wheels[i],y=rigid?-.055-rigid.wheels[i].length:TIRE+(falling?0:s.wheelHeight?.[i]??0);
   w.pivot.position.set(w.x,y,w.z);w.pivot.rotation.y=i<2?s.steer??0:0;w.spin.rotation.x=s.wheelRoll?.[i]??roll/TIRE;
   a.set(w.x*.73,.67,w.z).applyMatrix4(body.matrix);b.set(w.x*.89,y,w.z);connect(w.rod,a,b);
   b.lerp(a,.34);connect(w.shock,a,b);
  }
  steering.rotation.z=-(s.steer??0)*2.7;
 },setInterior(on){M.glass.opacity=on?.11:.72;},eye(out){return body.localToWorld(out.copy(eye));}};
}

// Rounded rock height field uses the same profile as wheel physics.
export function addRaptorRocks(scene,rocks){
 const mat=new T.MeshStandardMaterial({color:0x676861,roughness:.94,flatShading:true}),group=new T.Group();
 for(const r of rocks){
  const a=new T.BufferGeometry(),v=[],idx=[],n=13,levels=5;
  for(let q=0;q<=levels;q++)for(let k=0;k<n;k++){
   const t=q/levels,angle=TAU*k/n;v.push(r.x+Math.cos(angle)*t*r.r,r.h*(.5+.5*Math.cos(Math.PI*t))+.006,r.z+Math.sin(angle)*t*r.r);
   if(q<levels){const i=q*n+k,j=q*n+(k+1)%n;idx.push(i,j,i+n,j,j+n,i+n);}
  }
  a.setAttribute('position',new T.Float32BufferAttribute(v,3));a.setIndex(idx);a.computeVertexNormals();group.add(new T.Mesh(a,mat));
 }
 scene.add(group);return group;
}

export function addRaptorYard(scene,p){
 const yard=new T.Group();yard.name='Pátio de veículos · Loja Agrícola';yard.position.set(p.x,0,p.z);yard.rotation.y=p.yaw;
 const gravel=new T.MeshStandardMaterial({color:0x716754,roughness:1}),paint=new T.MeshBasicMaterial({color:0xc4bfa5});
 const ground=new T.Mesh(new T.BoxGeometry(2.76,.021,5.18),gravel);ground.position.y=.008;yard.add(ground);
 for(const x of [-1.23,1.23]){
  const line=new T.Mesh(new T.BoxGeometry(.042,.004,4.76),paint);line.position.set(x,.021,0);yard.add(line);
 }
 const threshold=new T.Mesh(new T.BoxGeometry(2.47,.004,.041),paint);threshold.position.set(0,.021,-2.36);yard.add(threshold);
 const stop=new T.Mesh(new T.BoxGeometry(2.39,.033,.083),gravel);stop.position.set(0,.035,-2.49);yard.add(stop);
 scene.add(yard);return yard;
}
