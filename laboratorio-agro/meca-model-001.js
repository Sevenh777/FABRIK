import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MECA,solveMecaLeg,createMecaDrive} from './meca-001.js?v=003';
import {MECA_SAW} from './meca-saw-001.js?v=001';
import {SET7_GLYPHS} from './set7-identity-001.js?v=002';
const pal={gold:0xc89131,yellow:0xe1b04e,shade:0x93652c,edge:0x9ea19c,steel:0x555c5e,dark:0x292d30,black:0x202427,rubber:0x393b3a,rod:0xbcc6c7,glass:0x91b3bc,red:0xa44837,white:0xe8d6a5,seat:0x514a3c,light:0xe2d3a3,cyan:0x8ed6cf,screen:0x1c4548,amber:0xe5a34c};
const mats=Object.fromEntries(Object.entries(pal).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:k==='rod'?.28:.77,metalness:['rod','edge','steel'].includes(k)?.45:.08,...(k==='glass'?{transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false}:{}),...(k==='light'?{emissive:0xa2813b,emissiveIntensity:.36}:k==='cyan'?{emissive:0x407970,emissiveIntensity:.42}:{})})]));
const shellMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.19});
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V(0,1,0),DOWN=V(0,-1,0);
const cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,10);
function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
function build(parent,damage=false){
 const list={},o=new T.Object3D();
 function put(geo,k,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(o.matrix);(list[k]??=[]).push(g);}
 const box=(k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>put(cube,k,x,y,z,w,h,d,rx,ry,rz);
 function bevel(k,x,y,z,w,h,d,b=.04){
  b=Math.min(b,w*.21,h*.21,d*.21);const shape=new T.Shape();const a=w*.5-b,c=h*.5-b;
  shape.moveTo(-a,-c);shape.lineTo(a,-c);shape.lineTo(a,c);shape.lineTo(-a,c);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:1,steps:1});geo.translate(0,0,-d*.5+b);put(geo,k,x,y,z);geo.dispose();
 }
 function pin(k,x,y,z,diam,w,ry=0){put(cyl,k,x,y,z,diam,w,diam,0,ry,Math.PI/2);}
 function link(k,a,b,w,d=w){const A=V(...a),B=V(...b),dif=B.clone().sub(A);o.position.copy(A).lerp(B,.5);o.scale.set(w,dif.length(),d);o.quaternion.setFromUnitVectors(Y,dif.normalize());o.updateMatrix();const g=cube.toNonIndexed().applyMatrix4(o.matrix);(list[k]??=[]).push(g);}
 function tube(k,pts,r=.026){const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));const g=new T.TubeGeometry(curve,9,r,5,false);put(g,k,0,0,0);g.dispose();}
 const bolt=(x,y,z,r=.065)=>{put(cyl,'edge',x,y,z,r,.035,r,Math.PI/2);};
 function finish(){
  const solid=[];
  for(const [k,gs] of Object.entries(list)){
   if(k==='glass'||k==='light'||k==='cyan'){const g=mergeGeometries(gs);gs.forEach(x=>x.dispose());const m=new T.Mesh(g,mats[k]);m.castShadow=k!=='glass';m.receiveShadow=k!=='glass';parent.add(m);continue;}
   const c=mats[k].color;
   for(const g of gs){const rgb=new Float32Array(g.attributes.position.count*3);for(let i=0;i<rgb.length;i+=3){rgb[i]=c.r;rgb[i+1]=c.g;rgb[i+2]=c.b;}g.setAttribute('color',new T.BufferAttribute(rgb,3));solid.push(g);}
  }
  if(solid.length){const g=mergeGeometries(solid);solid.forEach(x=>x.dispose());const m=new T.Mesh(g,shellMat);m.castShadow=m.receiveShadow=true;if(damage)m.userData.damagePanel=true;parent.add(m);}
 }
 return {put,box,bevel,pin,link,tube,bolt,finish};
}
function brand(b,x,y,z,unit=.045){SET7_GLYPHS.forEach((glyph,l)=>glyph.split(' ').forEach((row,i)=>[...row].forEach((bit,j)=>{if(bit==='1')b.box('white',x+(l*4+j-7)*unit,y+(2-i)*unit,z,unit*.93,unit*.93,.012);})));}
function piston(root,r=.08){
 const barrel=new T.Mesh(cyl,mats.dark),rod=new T.Mesh(cyl,mats.rod);root.add(barrel,rod);
 const d=V(),m=V();
 function span(o,a,b,w){d.subVectors(b,a);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(Y,d.clone().normalize());o.scale.set(w,Math.max(.001,d.length()),w);}
 return (a,b)=>{m.copy(a).lerp(b,.58);span(barrel,a,m,r);span(rod,m,b,r*.56);};
}
function setSegment(g,a,b){g.position.copy(a);g.quaternion.setFromUnitVectors(DOWN,b.clone().sub(a).normalize());}
function hydraulicClaw(wrist){
 // Heavy-duty grapple: two mirror-image curved jaws and through-pins
 // along the actual Z hinge axis. Wide front/rear cheek plates keep
 // the implement readable underneath the MECA wrist.
 const groupRoot=group(wrist,0,-.40,0);groupRoot.name='Garra hidráulica SET7 · G-01';
 const hub=build(groupRoot);
 hub.bevel('steel',0,-.07,0,.56,.17,.53,.035);
 hub.bevel('yellow',0,-.23,0,.91,.27,.71,.065);
 hub.bevel('dark',0,-.39,0,.83,.17,.64,.032);
 for(const side of [-1,1]){
  for(const z of [-.29,.29])hub.bevel('steel',side*.38,-.36,z,.23,.33,.11,.028);
  hub.put(cyl,'rod',side*.38,-.38,0,.20,.78,.20,Math.PI/2);
 }
 hub.finish();
 const fingers=[];
 for(const side of [-1,1]){
  const pivot=group(groupRoot,side*.38,-.38,0),b=build(pivot);
  // Continuous beveled C shape, not disconnected bars. Two tines per
  // jaw have a common rigid bridge and point inward toward the cargo.
  const profile=[[ -.10,.10],[.16,.10],[.29,-.16],[.32,-.43],[.22,-.70],[.04,-.92],[-.29,-1.03],[-.30,-.88],[-.12,-.73],[.025,-.50],[.06,-.25],[-.10,-.095]];
  for(const z of [-.215,.215]){
   const shape=new T.Shape();
   profile.forEach(([x,y],i)=>i?shape.lineTo(side*x,y):shape.moveTo(side*x,y));shape.closePath();
   const geo=new T.ExtrudeGeometry(shape,{depth:.125,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:1,steps:1,curveSegments:1});
   geo.translate(0,0,-.0625);b.put(geo,'gold',0,0,z);geo.dispose();
   b.bevel('dark',side*.24,-.37,z,.14,.39,.19,.022);
   b.link('steel',[side*.02,-.88,z],[-side*.29,-.99,z],.13,.18);
   b.put(cyl,'rod',0,0,z,.22,.18,.22,Math.PI/2);
  }
  b.bevel('steel',side*.15,-.45,0,.23,.19,.55,.025);
  b.bevel('steel',-side*.07,-.78,0,.22,.14,.54,.023);
  b.finish();
  const jack=piston(groupRoot,.12);fingers.push({pivot,side,jack});
 }
 const grip=group(groupRoot,0,-1.05,0);groupRoot.visible=false;
 function animate(opening){
  for(const {pivot,side,jack} of fingers){
   pivot.rotation.z=side*.92*Math.max(0,Math.min(1,opening));pivot.updateMatrix();
   jack(V(side*.30,-.12,0),V(side*.20,-.33,0).applyMatrix4(pivot.matrix));
  }
 }
 animate(1);return {root:groupRoot,grip,fingers,animate};
}
function forestrySaw(wrist,scene){
 const root=group(wrist,0,-.165,0);root.name='Serra florestal SET7 · S-01';
 const fixed=build(root);
 // Reinforced neck and motor head; rear shield is fixed, not part of the spinning disc.
 fixed.bevel('steel',0,-.12,0,.49,.23,.48,.04);
 fixed.bevel('yellow',0,-.47,.06,.43,.64,.45,.065);
 fixed.bevel('dark',0,-.75,.30,.60,.31,.57,.055);
 fixed.put(cyl,'steel',0,-.91,.35,.32,.30,.32);
 fixed.tube('black',[[.20,-.12,.1],[.30,-.43,.05],[.25,-.64,.21],[.18,-.77,.35]],.038);
 for(const x of [-.23,.23])fixed.pin('edge',x,-.72,.28,.13,.07);
 const disc=group(root,0,-1.07,.35),spinner=group(disc),blade=build(spinner);
 blade.put(new T.CylinderGeometry(.60,.60,.044,40),'rod',0,0,0);
 blade.put(cyl,'steel',0,.028,0,.31,.052,.31);
 const toothShape=new T.Shape();toothShape.moveTo(-.055,-.047);toothShape.lineTo(.055,-.047);toothShape.lineTo(.040,.020);toothShape.lineTo(-.015,.071);toothShape.lineTo(-.042,.010);toothShape.closePath();
 const tooth=new T.ExtrudeGeometry(toothShape,{depth:.048,bevelEnabled:false,steps:1}).translate(0,0,-.024).rotateX(Math.PI/2);
 for(let i=0;i<28;i++){
  const a=i*Math.PI*2/28,x=Math.sin(a)*.62,z=Math.cos(a)*.62;
  blade.put(tooth,'edge',x,-.002,z,1,1,1,0,a,0);
 }tooth.dispose();
 for(let i=0;i<6;i++){const a=i*Math.PI/3;blade.box('dark',Math.sin(a)*.39,.025,Math.cos(a)*.39,.10,.006,.035,0,a,0);}
 blade.finish();
 const shield=new T.CylinderGeometry(.73,.73,.075,24,1,false,Math.PI/2,Math.PI);
 fixed.put(shield,'gold',0,-.99,.35);shield.dispose();
 // Semicircular guard follows the protected rear sector, with a dark lip.
 for(let i=0;i<12;i++){
  const a=Math.PI/2+(i+.5)*Math.PI/12;
  fixed.box('dark',Math.sin(a)*.70,-1.015,.35+Math.cos(a)*.70,.075,.16,.20,0,a,0);
 }
 fixed.finish();root.visible=false;
 // One fixed buffer, small short-lived wood chips. Their positions are
 // world coordinates and do not stay attached to the moving implement.
 const count=32,points=new Float32Array(count*3),vel=new Float32Array(count*3),life=new Float32Array(count);
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(points,3);attr.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);
 const dust=new T.Points(geo,new T.PointsMaterial({color:0xb99052,size:.055,transparent:true,opacity:.9,depthWrite:false}));dust.frustumCulled=false;dust.visible=false;scene.add(dust);
 let cursor=0,emit=0,serial=0;
 function chips(point,dt,reduced=false){
  if(!point&&!dust.visible)return;
  if(point){emit+=dt*(reduced?19:46);while(emit>=1){emit--;const i=cursor++%count,k=i*3,a=(serial++*2.399963)%6.283;points[k]=point.x;points[k+1]=point.y;points[k+2]=point.z;vel[k]=Math.cos(a)*(.7+serial%4*.15);vel[k+1]=.6+serial%5*.13;vel[k+2]=Math.sin(a)*(.7+serial%4*.15);life[i]=.26+serial%4*.045;}}
  let alive=false;
  for(let i=0;i<count;i++){const k=i*3;if(life[i]>0){life[i]=Math.max(0,life[i]-dt);points[k]+=vel[k]*dt;points[k+1]+=vel[k+1]*dt;points[k+2]+=vel[k+2]*dt;vel[k+1]-=3.6*dt;alive=alive||life[i]>0;}if(life[i]===0)points[k+1]=-1000;}
  dust.visible=alive;attr.needsUpdate=true;
 }
 return {root,disc,spinner,chips,animate(angle){spinner.rotation.y=angle??0;}};
}
export function createMeca(scene){
 const root=group(scene);root.name=MECA.name;root.userData.brand=MECA.brand;root.userData.vehicleName=MECA.name;root.userData.damagePolicy='shell-only';root.rotation.order='YXZ';
 const body=group(root),frame=build(body),skin=build(body,true),glassGroup=group(body),gl=build(glassGroup);
 // Low, wide armored waist, heavy upper power pack and genuine cab space.
 frame.bevel('dark',0,.04,-.04,1.47,.52,.95,.08);frame.pin('steel',0,.06,-.05,.66,1.72);
 skin.bevel('yellow',0,.32,-.49,1.44,.57,.82,.10);skin.bevel('gold',0,1.18,-.48,1.56,1.34,.91,.10);
 skin.bevel('yellow',0,1.92,-.14,1.78,.33,1.36,.075);
 skin.bevel('gold',0,1.59,-.90,1.52,.62,.29,.07);
 skin.bevel('dark',0,1.20,-1.0,1.26,.55,.11,.03);
 for(let i=0;i<7;i++)frame.box('edge',0,.98+i*.066,-1.065,1.12,.024,.035);
 for(const s of [-1,1]){
  skin.bevel('gold',s*.81,1.25,.04,.37,1.32,.92,.07);skin.bevel('steel',s*.78,.58,.36,.32,.48,.73,.04);
  frame.bevel('red',s*.67,.69,.65,.28,.38,.30,.035);frame.box('black',s*.68,.69,.81,.10,.39,.025);
  for(let i=0;i<3;i++)frame.box('dark',s*.98,.99+i*.11,.26,.017,.045,.42,0,0,-.2);
  skin.bevel('shade',s*.84,1.47,.39,.31,.53,.28,.035);
  for(let i=0;i<3;i++)skin.box('dark',s*.84,1.29+i*.15,.537,.25,.068,.015,0,0,-s*.45);
  for(const y of [.78,1.72])skin.bolt(s*.84,y,.535,.07);
  // Vent towers with caps and heat shields. No exhaust smoke simulation.
  frame.put(cyl,'dark',s*.62,2.13,-.61,.22,.47,.22);
  frame.put(cyl,'steel',s*.62,2.15,-.61,.29,.30,.29);
  for(let i=0;i<3;i++)frame.box('black',s*.62,2.06+i*.09,-.75,.09,.06,.025);
  frame.tube('steel',[[s*.62,2.33,-.61],[s*.62,2.51,-.62],[s*.62,2.64,-.72]],.10);
  frame.bevel('white',s*.49,2.07,.53,.24,.19,.13,.025);frame.bevel('light',s*.49,2.07,.61,.18,.13,.025,.008);
  frame.bevel('light',s*.54,.40,.81,.18,.12,.065,.012);
  // Cabin side rails and front rake. The view stays unobstructed centrally.
  for(const [a,b] of [[[s*.58,.48,.91],[s*.55,1.86,.65]],[[s*.55,1.86,.65],[s*.57,1.83,-.21]],[[s*.57,1.83,-.21],[s*.61,.45,-.11]],[[s*.61,.45,-.11],[s*.58,.48,.91]]])frame.link('dark',a,b,.073,.073);
  frame.link('steel',[s*.58,.84,.84],[s*.59,.84,-.1],.047);
  gl.box('glass',s*.56,1.35,.29,.025,.95,.62,-.15);
  frame.bevel('dark',s*.43,.84,.66,.18,.10,.28,.026);
  frame.link('steel',[s*.42,.89,.60],[s*.42,1.07,.6],.045);
  frame.bevel('black',s*.42,1.09,.60,.08,.10,.09,.012);
 }
 frame.link('dark',[-.55,1.86,.65],[.55,1.86,.65],.09);
 frame.link('dark',[-.58,.48,.91],[.58,.48,.91],.08);
 frame.bevel('steel',0,.45,.36,1.14,.12,1.09,.025);frame.bevel('seat',0,.69,-.04,.48,.16,.48,.045);
 frame.bevel('seat',0,.94,-.28,.47,.47,.12,.035);
 frame.bevel('black',0,.86,.76,.82,.15,.16,.03);
 for(let i=0;i<5;i++)frame.box(i===0?'light':'edge',-.25+i*.12,.947,.736,.065,.016,.052);
 // Occupied-looking working cockpit without a pilot. All instrument
 // panels are geometry in the body's own frame and stay below/at the
 // sides of the eye. The windshield's central aperture remains open.
 const cockpit=group(body),dash=build(cockpit);
 dash.bevel('dark',0,1.045,.94,1.02,.20,.39,.04);
 dash.bevel('steel',0,1.147,.96,1.05,.055,.36,.014);
 // Central central display recessed low in the dashboard, facing inward.
 const console=group(cockpit,0,1.075,.72);console.rotation.x=.34;
 const instruments=build(console);
 instruments.bevel('black',0,0,0,.54,.22,.075,.018);
 instruments.bevel('screen',0,.01,-.046,.47,.154,.014,.007);
 for(const x of [-.16,-.07,.02,.11,.18])instruments.box('cyan',x,-.019,-.056,.050,.017,.008);
 for(let i=0;i<6;i++)instruments.box('cyan',-.20+i*.033,.035,-.056,.024,.025+i*.003,.007);
 instruments.box('amber',.15,.053,-.056,.115,.025,.008);
 instruments.finish();
 for(const side of [-1,1]){
  // Side avionics: beveled consoles, rows of illuminated touch keys,
  // tactile switches and capped levers. Nothing spans the central view.
  const panel=group(cockpit,side*.43,1.22,.94);panel.rotation.y=side*.30;panel.rotation.x=.20;
  const pb=build(panel);pb.bevel('dark',0,0,0,.29,.50,.15,.036);
  pb.bevel('steel',0,.065,-.088,.24,.24,.035,.012);
  pb.bevel('screen',0,.065,-.111,.201,.187,.011,.008);
  for(let i=0;i<3;i++)pb.box('cyan',0,.005+i*.065,-.12,.155-.024*i,.012,.008);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)pb.bevel((i+j)%3===0?'cyan':'amber',-.068+i*.136,-.085-j*.054,-.145,.069,.046,.028,.006);
  pb.bevel('black',0,.225,-.085,.15,.043,.05,.007);pb.finish();
  dash.bevel('shade',side*.54,1.08,.58,.17,.16,.57,.025);
  dash.bevel('dark',side*.49,1.15,.62,.24,.08,.34,.026);
  for(let i=0;i<3;i++)dash.bevel(i===2?'amber':'cyan',side*.49,1.202,.51+i*.10,.09,.026,.058,.007);
  dash.put(cyl,'steel',side*.48,1.24,.42,.044,.16,.044,0,0,side*.18);
  dash.bevel('black',side*.48,1.33,.42,.10,.06,.075,.013);
 }
 dash.finish();

 // Front is an open safety cage, as in the concept; no opaque windshield.
 // Access ladder under the cab, industrial identification, railing.
 for(const s of [-1,1])frame.link('steel',[s*.22,.44,.91],[s*.22,-.41,.90],.043);
 for(let i=0;i<5;i++)frame.link('edge',[-.22,.39-i*.18,.92],[.22,.39-i*.18,.92],.039);
 skin.bevel('black',0,1.88,.61,.80,.19,.047,.01);brand(skin,0,1.88,.640,.043);
 frame.finish();skin.finish();gl.finish();
 const arms=[],legs=[],connections=[];
 for(const side of [-1,1]){
  // Shoulder housing stays anchored to torso; empty wrist plate is a true mount.
  const shoulder=group(body,side*1.10,1.60,-.03),sb=build(shoulder);
  sb.pin('dark',side*.03,0,0,.67,.51);sb.pin('edge',side*.28,0,0,.44,.09);
  sb.bevel('dark',side*.06,.02,0,.46,.74,.74,.055);
  sb.bevel('yellow',side*.21,.02,0,.49,.77,.78,.105);
  sb.bevel('gold',side*.28,.27,-.06,.40,.25,.62,.055);
  sb.pin('steel',side*.47,0,0,.30,.08);
  for(const u of [-.18,.18])sb.bolt(side*.20,u,.397,.08);
  sb.finish();
  const upper=group(shoulder,side*.18,-.11,.02),ab=build(upper);
  ab.bevel('gold',0,-.42,0,.40,.76,.45,.07);
  ab.bevel('shade',0,-.43,-.215,.33,.60,.08,.025);
  ab.bevel('dark',0,-.53,.21,.20,.41,.075,.02);ab.put(cyl,'rod',0,-.50,.265,.087,.41,.087);
  ab.pin('steel',0,-.90,0,.39,.48);ab.pin('edge',side*.25,-.90,0,.25,.08);
  ab.tube('black',[[side*.16,-.15,-.18],[side*.23,-.43,-.24],[side*.20,-.82,-.12]],.033);ab.finish();
  const lower=group(upper,0,-.90,0),lb=build(lower);
  lb.bevel('yellow',0,-.38,.015,.49,.70,.52,.075);
  lb.bevel('steel',0,-.42,.22,.24,.43,.10,.025);lb.bevel('gold',side*.23,-.36,.02,.08,.43,.37,.022);
  for(let i=0;i<3;i++)lb.box('black',side*.282,-.21-i*.14,.04,.018,.055,.29,0,0,-.30);
  lb.tube('black',[[side*.18,-.02,-.16],[side*.24,-.28,-.24],[side*.18,-.65,-.11]],.033);
  lb.pin('dark',0,-.76,0,.30,.42);lb.finish();
  const wrist=group(lower,0,-.76,0),wb=build(wrist);
  wb.pin('edge',0,0,0,.29,.52);wb.bevel('dark',0,-.075,0,.34,.23,.36,.04);
  wb.bevel('steel',0,-.14,0,.43,.28,.43,.045);wb.bevel('dark',0,-.30,0,.53,.10,.47,.022);
  for(const s of [-1,1]){wb.pin('edge',s*.22,-.31,0,.12,.07);wb.box('edge',s*.16,-.36,.13,.09,.08,.09);}
  wb.bevel('dark',0,-.36,0,.25,.04,.20,.006);wb.finish();
  const swivel=group(wrist,0,-.37,0),sw=build(swivel);sw.put(cyl,'steel',0,-.04,0,.43,.16,.43);sw.put(cyl,'rod',0,-.12,0,.32,.09,.32);sw.finish();swivel.visible=false;
  wrist.name=side<0?'Engate vazio direito':'Engate vazio esquerdo';wrist.userData.implements=[];connections.push(wrist);
  const elbowPiston=piston(upper,.085);
  arms.push({side,shoulder,upper,lower,wrist,swivel,elbowPiston});
  const thigh=group(root),tb=build(thigh),shin=group(root),nb=build(shin),foot=group(root),fb=build(foot);
  tb.pin('dark',0,0,0,.67,.68);tb.pin('edge',side*.36,0,0,.49,.08);
  tb.bevel('gold',0,-.49,.015,.59,.89,.64,.08);
  tb.bevel('yellow',0,-.45,.315,.51,.74,.12,.035);
  for(const x of [-.19,.19])for(const y of [-.22,-.72])tb.bolt(x,y,.395,.07);
  tb.pin('steel',0,-MECA.upper,0,.45,.65);tb.pin('edge',side*.36,-MECA.upper,0,.31,.08);tb.finish();
  nb.bevel('dark',0,-.12,0,.56,.36,.54,.055);
  nb.bevel('gold',0,-.61,.02,.55,.79,.56,.07);nb.bevel('yellow',0,-.56,.29,.47,.64,.11,.025);
  for(const x of [-.17,.17])for(const y of [-.30,-.75])nb.bolt(x,y,.36,.064);
  nb.pin('dark',0,-MECA.lower,0,.32,.49);nb.finish();
  // Twin small track shoes form the broad pad of each foot rather than wheels
  // that would incorrectly roll when the leg is in the air.
  for(const x of [-.23,.23]){
   fb.bevel('rubber',x,.145,.06,.35,.28,.99,.08);
   for(let n=0;n<7;n++)fb.bevel('steel',x,.048,-.38+n*.144,.36,.073,.115,.016);
   for(const z of [-.31,0,.31])fb.pin('dark',x,.16,z,.22,.38);
  }
  fb.bevel('steel',0,.28,-.02,.30,.18,.48,.028);fb.pin('edge',0,MECA.ankle,-.02,.29,.48);fb.finish();
  const kneeJack=piston(root,.11),ankleJack=piston(root,.085);
  legs.push({side,thigh,shin,foot,kneeJack,ankleJack});
 }
 const claw=hydraulicClaw(arms[0].swivel);claw.root.position.y=-.165;const saw=forestrySaw(arms[0].swivel,scene);
 const h=V(),a=V(),k=V(),base=V(),tip=V(),dir=V();
 function render(p,frame,tools=null,surface=null){
  root.position.set(p.x,0,p.z);root.rotation.y=p.yaw;
  const equipped=!!tools?.equipped,sawEquipped=tools?.attachment==='saw',hasTool=equipped||sawEquipped,control=tools?.arms[1],reach=hasTool&&!frame.jump;
  const lift=control?.lift??.22;
  const low=reach?Math.max(0,1-lift/.58):0;
  const crouch=(sawEquipped?.82:.68)*low*low*(1-.40*frame.blend);
  const lean=.18*low;
  body.position.set(frame.sway,frame.bodyY+MECA.hip-crouch,-.11*low);
  body.rotation.set(frame.pitch+lean,0,frame.rock+(reach?.045*low:0));
  for(const [i,arm] of arms.entries()){
   const wave=Math.sin(frame.phase)*frame.blend*arm.side,flex=frame.jumpFlex??0;
   arm.shoulder.rotation.z=arm.side*.19;arm.shoulder.rotation.y=0;
   arm.upper.rotation.x=.10+wave*.36+.32*flex;arm.lower.rotation.x=-.46-wave*.18-.36*flex;arm.wrist.rotation.set(-.09+wave*.08,0,0);
   const c=tools?.arms[1-i];
   if(c&&(c.active||i===0&&hasTool)&&!frame.jump){
    arm.shoulder.rotation.z=arm.side*.10;arm.shoulder.rotation.y=arm.side<0?Math.max(-1.38,Math.min(.22,c.yaw)):Math.min(1.38,Math.max(-.22,c.yaw));
    const low=i===0&&hasTool?Math.max(0,1-c.lift/.58):0;
    // At the lowest reach the shoulder projects forward, so the
    // gripper is away from the knee and foot instead of beside them.
    arm.upper.rotation.x=-.78*low-1.24*c.lift;arm.lower.rotation.x=-.10-.18*low-.44*c.lift;
    arm.wrist.rotation.x=-(body.rotation.x+arm.upper.rotation.x+arm.lower.rotation.x)+(i===0&&hasTool?(tools.wrist?.pitch??0):0);
   }
   arm.swivel.visible=i===0&&hasTool;arm.swivel.rotation.y=i===0&&hasTool?(tools.wrist?.roll??0):0;
   arm.lower.updateMatrix();
   arm.elbowPiston(base.set(0,-.20,.25),tip.set(0,-.25,.20).applyMatrix4(arm.lower.matrix));
  }
  claw.root.visible=equipped;claw.animate(tools?.opening??1);saw.root.visible=sawEquipped;saw.animate(tools?.saw?.angle);
  const mount=connections[0];mount.userData.implements=equipped?['grapple']:sawEquipped?['saw']:[];mount.name=equipped?'Engate direito · Garra G-01':sawEquipped?'Engate direito · Serra S-01':'Engate vazio direito';
  root.updateMatrixWorld(true);
  if(reach){
   // Actual jaw corners, not the center of the hand, limit the descent.
   // Compensate inside the knee crouch first; on uneven terrain keep
   // sufficient tool clearance without moving either planted sole.
   const ground=surface??(()=>Math.min(frame.feet[0].y,frame.feet[1].y));
   let correction=0;
   if(sawEquipped){for(let i=0;i<12;i++){const a=i*Math.PI/6;saw.disc.localToWorld(tip.set(Math.sin(a)*.73,-.04,Math.cos(a)*.73));correction=Math.max(correction,ground(tip.x,tip.z)+.035-tip.y);}}else for(const f of claw.fingers)for(const z of [-.30,.30])for(const [x,y] of [[-.29,-1.04],[.22,-.70],[.32,-.43]]){
    f.pivot.localToWorld(tip.set(f.side*x,y,z));
    correction=Math.max(correction,ground(tip.x,tip.z)+.065-tip.y);
   }
   body.position.y+=Math.min(correction,crouch);
   root.updateMatrixWorld(true);
  }
  for(let i=0;i<2;i++){
   const leg=legs[i],f=frame.feet[i];
   root.worldToLocal(a.set(f.x,f.y+MECA.ankle,f.z));
   body.localToWorld(h.set(leg.side*.53,-.02,-.02));root.worldToLocal(h);
   const solve=solveMecaLeg(h,a);
   k.set(solve.knee.x,solve.knee.y,solve.knee.z);a.set(solve.foot.x,solve.foot.y,solve.foot.z);
   setSegment(leg.thigh,h,k);setSegment(leg.shin,k,a);
   const solePitch=frame.swing===i&&frame.walking&&f.y>(frame.feet[1-i].y+.045)?Math.sin(frame.phase*2)*.10*frame.blend:0;
   leg.foot.rotation.set(solePitch,f.yaw-p.yaw,0,'YXZ');
   leg.foot.position.copy(a).sub(base.set(0,MECA.ankle,0).applyQuaternion(leg.foot.quaternion));
   leg.kneeJack(base.set(leg.side*.26,-.16,-.24).applyQuaternion(leg.thigh.quaternion).add(h),tip.set(leg.side*.24,-.36,-.21).applyQuaternion(leg.shin.quaternion).add(k));
   leg.ankleJack(base.set(leg.side*.20,-.48,-.19).applyQuaternion(leg.shin.quaternion).add(k),tip.copy(a).add(V(leg.side*.19,-.10,-.30)));
  }
  root.updateMatrixWorld(true);
 }
 const initial={x:0,z:0,yaw:0};render(initial,createMecaDrive(initial,()=>true,()=>0).frame());
 return {root,body,cockpit,arms,legs,connections,claw,saw,render,eye:(out,_rear=false,portrait=false)=>body.localToWorld(out.set(0,1.43,portrait?.09:.25)),setInterior(on){glassGroup.visible=!on;}};
}
