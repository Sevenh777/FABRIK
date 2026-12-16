// Oficina Mecânica • dimensions in map cells. The lot centre is the origin.
// The prototype is built once. Each building shares immutable vertex buffers
// and switches between shared lit/unlit materials, including in the free lab.
import * as T from 'three';
const steel=0x42515b,iron=0x25313a,black=0x172127,teal=0x13606b,blue=0x258394,
 zinc=0x8d9fa6,cream=0xd5d4c5,glass=0x72a8b4,chrome=0xc1cacc,
 yellow=0xf3ad25,ochre=0xae631c,red=0xb4382b,rubber=0x212830,oak=0xad7647;
const pi=Math.PI,cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(1,1,1,12);
const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.22,flatShading:true});
const ghost=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.49,depthWrite:false});
const glow=new T.MeshBasicMaterial({color:0xfff1bc});
const indoor=finish.clone(),night={value:0};
// Local warm bounce on the interior only. No shadow maps or point lights.
indoor.onBeforeCompile=s=>{
 s.uniforms.workshopNight=night;
 s.fragmentShader='uniform float workshopNight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
  '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0,0.79,0.50) * (0.10 + 0.84 * workshopNight);');
};
let prefab,signMaterial,spillMaterial;
function sign(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#13262d';ctx.fillRect(0,0,1024,128);
 ctx.fillStyle='#ffb42b';
 for(let i=0;i<3;i++){
  const x=36+40*i;ctx.beginPath();ctx.moveTo(x,98);ctx.lineTo(x+28,98);
  ctx.lineTo(x+58,30);ctx.lineTo(x+30,30);ctx.fill();
 }
 ctx.fillStyle='#f6efdc';ctx.font='900 75px sans-serif';ctx.textAlign='center';
 ctx.fillText('OFICINA MECÂNICA',590,93,800);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map});
}
function spill(){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'#fff2cd');g.addColorStop(.55,'#ffbc6855');g.addColorStop(1,'#ffa34400');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
}

// Accumulate transformed indexed primitives into a single draw per detail layer.
function batch(){
 const positions=[],normals=[],colors=[],indices=[],m=new T.Matrix4(),n=new T.Matrix3();
 const color=new T.Color(),v=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 function add(geometry,x,y,z,w,h,d,c,rotation){
  const offset=positions.length/3;
  m.compose(v.set(x,y,z),rotation||q.identity(),new T.Vector3(w,h,d));
  n.getNormalMatrix(m);color.setHex(c);
  const {position,normal}=geometry.attributes;
  for(let j=0;j<position.count;j++){
   v.fromBufferAttribute(position,j).applyMatrix4(m);positions.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,j).applyNormalMatrix(n);normals.push(v.x,v.y,v.z);
   colors.push(color.r,color.g,color.b);
  }
  for(const i of geometry.index.array)indices.push(i+offset);
 }
 function box(x,y,z,w,h,d,c,rz=0,ry=0,rx=0){
  add(cube,x,y,z,w,h,d,c,q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')));
 }
 function rod(a,b,r,c,square=false){
  const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),length=axis.length();
  add(square?cube:drum,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,c,q.setFromUnitVectors(up,axis.normalize()));
 }
 function ring(x,y,z,r,t,c,ry=0,rx=0,arc=pi*2){
  const geo=new T.TorusGeometry(r,t,6,16,arc);
  add(geo,x,y,z,1,1,1,c,q.setFromEuler(new T.Euler(rx,ry,0)));geo.dispose();
 }
 function mesh(name,material=finish){
  const geometry=new T.BufferGeometry();
  for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])
   geometry.setAttribute(key,new T.Float32BufferAttribute(data,3));
  geometry.setIndex(indices);geometry.computeBoundingSphere();
  const o=new T.Mesh(geometry,material);o.name=name;o.userData.skipShadow=!['shell','far'].includes(name);return o;
 }
 return {box,rod,ring,mesh};
}

function buildPrefab(){
 const shell=batch(),trim=batch(),inside=batch(),tools=batch(),lamps=batch(),far=batch();
 const B=shell.box,D=trim.box,I=inside.box,F=tools.box,L=lamps.box;
 const slope=.19,angle=Math.atan(slope),ridge=4.16;
 // Main frames, ventilated side bays and masonry plinth.
 for(const b of [B,far.box]){
  b(0,.016,0,7.96,.096,7.96,0x898e8d);
  b(0,1.72,-3.82,7.66,3.32,.15,teal);
  for(const s of [-1,1]){
   b(s*3.82,.66,-.81,.15,1.21,6.08,teal);
   b(s*3.82,2.91,-.81,.15,1.02,6.08,teal);
   b(s*3.82,1.35,-.81,.16,.14,6.08,yellow);
   b(s*2.96,1.65,2.13,1.84,3.2,.16,teal);
   b(s*2.05,1.44,2.21,.14,2.78,.18,yellow);
   b(s*1.975,ridge-1.975*slope,-.76,4.02,.12,6.36,steel,-s*angle);
   b(s*3.89,3.38,-.76,.14,.19,6.35,iron);
   b(s*1.97,ridge-.38,2.378,4.02,.16,.08,yellow,-s*angle);
   b(s*1.97,ridge-.38,-3.90,4.02,.16,.08,iron,-s*angle);
  }
  b(0,3.09,2.13,4.18,.63,.21,iron);
  b(0,2.79,2.23,4.2,.11,.16,yellow);
  b(0,ridge+.055,-.76,.29,.11,6.37,zinc);
  b(0,3.44,2.15,7.75,.14,.28,steel);
  b(0,3.4,-3.80,7.75,.16,.18,steel);
 }
 // Two recessed belt receivers at the rear, centred on columns 1 and 6.
 for(const x of [-2.5,2.5]){
  B(x,.48,-3.952,1.02,.87,.078,iron);
  B(x,.42,-3.993,.84,.53,.009,black);
  B(x,.84,-3.995,.94,.105,.009,yellow);
  for(const side of [-1,1]){
   D(x+side*.453,.428,-3.994,.074,.635,.009,zinc);
   D(x+side*.119,.509,-3.999,.32,.062,.002,0x68dcff,side*.48);
  }
  D(x,.195,-3.999,.815,.064,.002,steel);
 }
 // Service elevation with rain leaders, access panel and extractor grilles.
 B(0,.23,-3.827,7.68,.34,.22,zinc);
 B(0,1.35,-3.897,7.63,.13,.077,yellow);
 for(let j=-20;j<=20;j++)D(j*.18,1.85,-3.909,.039,2.93,.032,blue);
 for(const s of [-1,1]){
  const x=s*2.39;
  B(s*1.18,1.73,-3.874,.14,3.36,.143,iron);
  D(s*3.64,1.75,-3.92,.095,3.32,.094,zinc);
  B(x,2.36,-3.923,1.68,.88,.083,black);
  for(let j=0;j<7;j++)D(x,2.03+j*.105,-3.963,1.55,.052,.049,zinc,0,0,-.37);
  for(const side of [-1,1])D(x+side*.54,2.37,-3.976,.037,.79,.029,steel);
  D(s*.89,1.69,-3.94,.055,3.21,.058,zinc);
  D(s*.89,2.03,-3.964,.114,.094,.045,iron);
 }
 B(0,1.05,-3.928,1.25,1.36,.1,steel);
 for(const s of [-1,1]){
  D(s*.3,1.065,-3.978,.559,1.26,.026,zinc);
  D(s*.093,1.06,-3.996,.04,.21,.008,black);
 }
 D(-.32,1.45,-3.994,.29,.135,.009,yellow);
 D(.26,1.46,-3.994,.21,.075,.009,iron);
 // Raised clerestory and skylight strips flank the ridge.
 for(const s of [-1,1]){
  for(let j=0;j<22;j++){
   const z=-3.84+j*.29;
   D(s*1.98,ridge-.302,z,4,.045,.032,0x667984,-s*angle);
  }
  for(const z of [-2.42,.8]){
   B(s*1.54,ridge-.19,z,.94,.082,2.44,iron,-s*angle);
   B(s*1.54,ridge-.145,z,.83,.035,2.31,glass,-s*angle);
   for(let k=-2;k<=2;k++)D(s*1.54,ridge-.121,z+k*.46,.9,.035,.045,zinc,-s*angle);
  }
  for(const z of [-3.78,-1.8,.18,2.12]){
   B(s*3.73,1.74,z,.21,3.37,.2,iron);
   D(s*3.60,1.74,z,.055,3.38,.27,steel);
   D(s*3.72,.28,z,.32,.44,.33,zinc);
   D(s*3.6,2.42,z,.085,.22,.26,yellow);
   D(s*3.24,2.99,z,.12,1.18,.12,steel,-s*.82);
  }
  for(let j=0;j<34;j++){
   const z=-3.72+j*.175;
   D(s*3.905,.77,z,.032,.98,.046,blue);
   D(s*3.905,2.93,z,.032,.91,.046,blue);
  }
  for(let j=0;j<11;j++){
   const x=s*(2.15+j*.15);
   D(x,1.69,2.226,.044,3.15,.036,blue);
  }
  B(s*3.81,.24,-.81,.24,.36,6.04,zinc);
  B(s*3.81,2.39,-.81,.21,.12,6.04,cream);
  B(s*2.99,.24,2.14,1.82,.36,.23,zinc);
  B(s*3.03,1.35,2.16,1.71,.13,.19,yellow);
  B(s*3.79,1.91,-.8,.08,.061,6.02,steel);
  for(const z of [-2.81,-.81,1.16])D(s*3.79,1.9,z,.093,.95,.048,steel);
  // Striped protective shoes and bolted portal flanges.
  for(const x of [s*2.06,s*3.78]){
   B(x,1.76,2.25,.18,3.34,.13,iron);
   B(x,.56,2.265,.23,1,.15,yellow);
   for(let j=0;j<4;j++)D(x,.25+j*.21,2.346,.223,.10,.022,black,-s*.45);
   for(let j=0;j<5;j++)D(x,1.27+j*.42,2.324,.052,.052,.022,zinc);
  }
  D(s*2.2,2.72,2.30,.25,.26,.18,iron);
  L(s*2.2,2.72,2.398,.17,.15,.026,cream);
 }
 for(let j=0;j<5;j++)D(0,2.89+j*.078,2.248,3.92,.046,.028,zinc);
 B(0,3.24,2.30,3.47,.52,.13,black);
 // Sawtooth webbing on all transverse roof trusses.
 for(const z of [-3.76,-1.80,.18,2.15]){
  D(0,3.37,z,7.48,.103,.13,iron);
  for(let j=-6;j<6;j++){
   const x=j*.62;
   const y=k=>k%2?3.37:ridge-.115-Math.abs(k*.62)*slope;
   trim.rod([x,y(j),z],[x+.62,y(j+1),z],.066,zinc,true);
  }
  for(const s of [-1,1])D(s*1.86,ridge-.465,z,3.81,.085,.14,iron,-s*angle);
 }
 // Ridge exhaust housings, louvres and twin roof extractors.
 B(0,4.29,-.76,.93,.32,4.38,iron);
 B(0,4.49,-.76,1.08,.1,4.52,teal);
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)D(s*.47,4.2+.086*j,-.76,.05,.036,4.27,zinc);
  const z=-.76+s*1.39;
  trim.rod([0,4.53,z],[0,4.64,z],.361,black);
  trim.ring(0,4.64,z,.34,.035,zinc,0,pi/2);
  for(let j=0;j<4;j++)D(0,4.651,z,.58,.022,.07,steel,0,j*pi/4);
  trim.rod([0,4.66,z],[0,4.70,z],.085,zinc);
 }
 // Expansion joints, marked bay, recessed service rails and outbound chevrons.
 I(0,.067,-.8,7.41,.005,5.93,0x868782);
 for(let j=-3;j<=3;j+=2){
  D(j,.072,0,.015,.004,7.93,0x565d5d);
  D(0,.072,j,7.93,.004,.015,0x565d5d);
 }
 for(const s of [-1,1]){
  B(s*1.84,.076,.47,.067,.009,6.89,yellow);
  B(s*1.34,.077,-2.95,1.05,.01,.067,yellow);
  for(let j=0;j<8;j++)D(s*2.11,.078,-2.73+.67*j,.24,.009,.071,cream,0,s*.55);
  D(s*1.19,.075,-.53,.175,.008,4.16,steel);
  for(const side of [-1,1])D(s*1.19+side*.072,.083,-.53,.023,.012,4.2,zinc);
  for(let j=0;j<3;j++)B(s*.268,.079,2.65+j*.44,.62,.012,.103,yellow,0,s*.5);
  for(let j=0;j<11;j++)D(s*(.12+j*.215),.08,2.15,.13,.014,.15,j%2?iron:zinc);
  // Overhead travelling crane, runway beams, carriage and load block.
  I(s*3.48,2.68,-.84,.18,.24,5.88,steel);
  I(s*3.48,2.81,-.84,.25,.044,5.88,chrome);
  I(s*3.46,2.94,-1.02,.35,.20,.91,ochre);
  I(0,2.99,-1.02+s*.23,6.9,.25,.1,yellow);
  for(const y of [2.86,3.12])I(0,y,-1.02+s*.23,6.9,.046,.18,ochre);
  for(let j=0;j<12;j++)F(-3.16+j*.57,3,-1.02+s*.295,.036,.24,.03,cream);
  for(const z of [-2.64,-.60,1.42]){
   I(s*1.88,3.17,z,1.63,.118,.29,iron);
   for(const t of [-1,1]){
    F(s*1.88+t*.57,3.295,z,.021,.17,.021,zinc);
    L(s*1.88,3.094,z+t*.069,1.49,.052,.09,cream);
   }
  }
 }
 I(-.68,3.18,-1.02,.87,.16,.77,steel);
 I(-.68,2.81,-1.02,.51,.17,.32,black);
 for(const x of [-.81,-.55])I(x,2.46,-1.02,.023,.65,.023,black);
 I(-.68,2.085,-1.02,.37,.21,.18,yellow);
 for(let j=0;j<3;j++)F(-.79+j*.105,2.085,-.92,.058,.21,.022,black,-.38);
 tools.ring(-.68,1.877,-1.02,.091,.026,iron,0,0,pi*1.7);
 // Back wall: storage cages, tool board, worktop, vices and rolling cabinets.
 I(0,1.38,-3.726,7.31,2.64,.052,0xc0c1b6);
 I(0,.60,-3.68,7.3,1.08,.063,blue);
 I(0,1.15,-3.674,7.3,.07,.099,yellow);
 // Paired utility lines and wall brackets above the tool board.
 for(let j=0;j<2;j++){
  tools.rod([-3.58,2.18+j*.13,-3.59],[3.58,2.18+j*.13,-3.59],.038,j?steel:ochre);
 }
 for(const x of [-2.7,-.91,.91,2.7])F(x,2.23,-3.59,.07,.31,.13,iron);
 for(const s of [-1,1]){
  const x=2.42*s;
  for(let j=0;j<4;j++){
   const y=.166+j*.50;
   I(x,y,-3.39,1.84,.06,.57,steel);
   F(x,y,-3.1,1.86,.049,.036,yellow);
   if(j===3)continue;
   for(let k=-1;k<=1;k++){
    const u=x+k*.53;
    if((k+j+(s>0?1:0))%2){
     I(u,y+.184,-3.38,.44,.307,.41,j%2?blue:oak);
     F(u,y+.181,-3.17,.21,.075,.012,cream);
     F(u,y+.31,-3.17,.45,.034,.04,ochre);
    }else{
     tools.rod([u,y+.236,-3.56],[u,y+.236,-3.19],.19,iron);
     tools.rod([u,y+.236,-3.19],[u,y+.236,-3.145],.133,zinc);
     tools.rod([u,y+.236,-3.15],[u,y+.236,-3.12],.074,black);
    }
   }
  }
  for(const side of [-1,1])for(const z of [-3.64,-3.12])I(x+side*.91,.94,z,.055,1.75,.055,blue);
 }
 I(0,.61,-3.39,2.70,.103,.60,oak);
 I(0,1.07,-3.6,2.6,.78,.08,iron);
 I(0,1.52,-3.53,2.7,.084,.28,steel);
 L(0,1.47,-3.45,2.4,.019,.08,cream);
 for(let j=0;j<11;j++){
  const x=-1.09+j*.202,h=.23+.038*(j%5);
  F(x,1.29-h/2,-3.52,.035,h,.045,chrome);
  if(j<6)tools.ring(x,1.30,-3.52,.046,.015,zinc);
  else F(x,1.29-h,-3.52,.064,.14,.062,j%2?red:yellow);
 }
 for(const s of [-1,1]){
  const x=s*.94;
  I(x,.336,-3.39,.71,.466,.51,red);
  for(let j=0;j<4;j++){
   F(x,.189+j*.098,-3.12,.63,.081,.036,0x862721);
   F(x,.21+j*.098,-3.088,.46,.021,.037,chrome);
  }
 }
 I(.77,.746,-3.26,.39,.126,.144,blue);
 for(const x of [.65,.89])F(x,.831,-3.26,.069,.082,.16,steel);
 tools.rod([.48,.752,-3.26],[1.04,.752,-3.26],.024,chrome);
 // Side tool lockers with recessed handles, vents and kickplates.
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const z=-2.54+j*.61;
  I(s*3.39,.813,z,.54,1.46,.597,steel);
  I(s*3.103,.844,z,.047,1.34,.54,s<0?red:blue);
  F(s*3.068,.857,z+.174,.04,.185,.04,black);
  F(s*3.069,1.215,z,.024,.078,.19,cream);
  for(let k=0;k<4;k++)F(s*3.072,1.315+k*.042,z,.021,.016,.31,iron);
 }
 // Belt-driven compressor, receiver, pressure gauge and coiled hose.
 inside.rod([-3.36,.401,-.74],[-3.36,.401,.68],.293,red);
 for(const z of [-.59,.51]){
  I(-3.36,.17,z,.52,.18,.128,iron);
  tools.ring(-3.36,.401,z,.29,.021,steel);
 }
 I(-3.36,.72,0,.45,.084,.93,iron);
 tools.rod([-3.36,.887,-.4],[-3.36,.887,.04],.149,blue);
 for(let j=0;j<5;j++)F(-3.36,.83+.054*j,.259,.25,.029,.26,steel);
 tools.ring(-3.36,.90,.445,.183,.026,black);
 tools.rod([-3.36,.90,.408],[-3.36,.90,.49],.046,zinc);
 tools.rod([-3.36,.65,.56],[-3.36,.912,.56],.021,yellow);
 tools.rod([-3.39,.934,.56],[-3.29,.934,.56],.081,cream);
 F(-3.282,.946,.568,.012,.081,.013,red,0,0,.62);
 F(-3.702,1.38,1.277,.21,.065,.22,steel);
 tools.rod([-3.57,.849,1.277],[-3.57,.849,.738],.019,ochre);
 tools.rod([-3.57,.849,.738],[-3.36,.72,.57],.019,ochre);
 for(let j=0;j<4;j++)tools.ring(-3.65+j*.034,1.116,1.277,.267,.025,ochre,pi/2);
 // MIG trolley with rubber wheels, torch lead, regulator and gas bottles.
 I(3.38,.233,.512,.56,.088,1.14,iron);
 I(3.38,.51,.726,.51,.47,.64,red);
 I(3.38,.76,.726,.54,.048,.68,black);
 F(3.111,.545,.73,.031,.256,.535,iron);
 for(const z of [.56,.73,.90])tools.rod([3.06,.55,z],[3.12,.55,z],.045,z===.56?yellow:chrome);
 for(const z of [.15,.928])for(const x of [3.14,3.62])
  tools.rod([x-.039,.172,z],[x+.039,.172,z],.098,rubber);
 for(const x of [3.26,3.51]){
  tools.rod([x,.269,.15],[x,1.13,.15],.119,x<3.4?teal:zinc);
  tools.rod([x,1.13,.15],[x,1.206,.15],.067,steel);
  F(x,1.222,.15,.15,.052,.067,ochre);
 }
 for(let j=0;j<3;j++)tools.ring(3.26,.49,1.121+j*.042,.272,.021,black);
 F(3.26,.776,1.223,.16,.061,.07,red,.57);
 for(let j=0;j<3;j++)tools.ring(3.37,.211+.195*j,1.54,.223,.097,rubber,0,pi/2);
 const root=new T.Group();
 root.add(shell.mesh('shell'),trim.mesh('trim'),inside.mesh('interior'),tools.mesh('tools'),lamps.mesh('tubes'),far.mesh('far'));
 const plate=new T.Mesh(new T.PlaneGeometry(3.34,.417),signMaterial??=sign());
 plate.position.set(0,3.236,2.37);plate.name='plate';root.add(plate);
 const plane=new T.PlaneGeometry();
 const light=new T.Mesh(plane,spillMaterial??=spill());
 light.rotation.x=-pi/2;light.scale.set(7.36,6.8,1);light.position.set(0,.094,-.33);light.name='spill';root.add(light);
 return root;
}

export function makeWorkshop(machine,mode='world'){
 const root=(prefab??=buildPrefab()).clone();
 root.rotation.y=(1-machine.dir)*pi/2;
 const parts=Object.fromEntries(root.children.map(o=>[o.name,o]));
 // Keep mesh names local. The frame loop reserves a.trim for electric upgrades.
 const a={type:'workshop',machine,root,parts};
 updateWorkshop(a,mode==='world'?0:18,0);
 if(mode==='preview'){
  for(const o of root.children)o.visible=o===parts.far;
  parts.far.material=ghost;
 }
 return a;
}
export function updateWorkshop(a,distance,darkness){
 const {parts}=a;
 const near=distance<32,close=distance<14,lit=near&&a.machine.electricOn;
 parts.far.visible=!near;
 parts.shell.visible=parts.plate.visible=near;
 parts.trim.visible=near&&distance<24;
 parts.interior.visible=parts.tubes.visible=near&&distance<21;
 parts.tools.visible=close;
 parts.interior.material=parts.tools.material=lit?indoor:finish;
 parts.tubes.material=lit?glow:finish;
 parts.spill.visible=lit&&distance<21&&darkness>.04;
 if(lit){night.value=darkness;spillMaterial.opacity=darkness*.24;}
}
