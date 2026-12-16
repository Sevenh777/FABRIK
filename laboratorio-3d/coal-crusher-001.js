// Coal crusher. Local +Z is discharge, -Z is ore intake, -X is the default fuel side.
import * as T from 'three';
import {coalFinish,coalParts} from './coal-miner-001.js?v=002';
import {itemMaterial} from './industrial-items-021.js?v=021';

const {bake,add,box,slab,cyl,pipe,rim}=coalParts;
const PI=Math.PI,iron=0x45444a,edge=0x838484,steel=0xc6c5b9,black=0x201f20,
      soot=0x323031,gold=0xf5a526,amber=0xc57a16,rust=0x9d482e,copper=0xd08a43;
const rollerY=.874,rollerZ=.161,rollerX=.037;
const stack={x:-.323,y:1.663,z:-.295,scale:.74};
const cycles=new WeakMap(),lit=new T.MeshBasicMaterial({vertexColors:true});
const smooth=T.MathUtils.smoothstep;

// Sloping plate between two points, with thickness measured normal to its surface.
function plate(a,c,p,q,width,vertical=false){
 const A=new T.Vector3(...p),B=new T.Vector3(...q),d=B.clone().sub(A);
 const w=d.length(),g=new T.BoxGeometry(vertical?.042:width,vertical?w:.043,vertical?width:w);
 const axis=vertical?new T.Vector3(0,1,0):new T.Vector3(0,0,1);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(axis,d.normalize()));
 add(a,g.translate(...A.lerp(B,.5).toArray()),c);
}
function build(){
 const base=[],detail=[],shell=[],roll=[],glow=[],far=[];
 slab(base,iron,0,.09,0,.982,.177,.982,.023);
 // Three real belt-height ports. The material intake and outlet are centred.
 for(const yaw of [0,PI,-PI/2]){
  const a=[],fuel=yaw===-PI/2;
  box(a,black,0,.217,.393,.564,.053,.212);
  for(const z of [.342,.405,.467])cyl(a,edge,0,.234,z,.026,.55,'x',8);
  for(const s of [-1,1])box(a,fuel?copper:gold,s*.33,.263,.393,.063,.104,.212);
  for(const g of a)base.push(g.rotateY(yaw));
 }
 // Shock-mounted frame and a recessed discharge throat.
 for(const x of [-.392,.392])for(const z of [-.359,.359]){
  slab(base,iron,x,.285,z,.142,.212,.153,.022);
  slab(base,edge,x,.406,z,.142,.102,.141,.017);
  box(base,black,x,.496,z,.105,.091,.106);
  for(let j=0;j<4;j++)box(detail,edge,x,.474+j*.022,z,.124,.009,.124);
  cyl(detail,steel,x,.361,z,.031,.036,'y',6);
 }
 box(base,black,0,.41,-.147,.731,.389,.316);
 slab(base,iron,0,.53,0,.941,.151,.792,.032);
 // Hopper bottom ramp guides crushed ore onto the outlet rollers.
 plate(base,edge,[rollerX,.46,.10],[0,.276,.34],.49);
 box(base,black,0,.393,.229,.495,.201,.025);
 // Open discharge mouth; a yellow portal, ribs, and diagonal hazard markings.
 for(const s of [-1,1]){
  slab(base,gold,s*.355,.399,.43,.189,.227,.119,.022);
  box(detail,black,s*.355,.394,.494,.143,.144,.009);
  for(let j=-1;j<=1;j++)box(detail,gold,s*.355+j*.043,.394,.497,.021,.133,.007,s*.38);
 }
 slab(base,iron,0,.541,.397,.95,.103,.183,.025);
 box(detail,black,0,.544,.48,.35,.065,.009);
 for(let i=-2;i<=2;i++)box(detail,gold,i*.064,.544,.489,.031,.06,.005,-.39);

 // Upper castings are suspended above the base and vibrate with the rolls.
 // The hopper is open, with sloping replaceable wear plates, not a closed box.
 const xl=-.239,xr=.431,zf=.331,zb=-.336;
 for(const x of [xl,xr]){
  slab(shell,iron,x,.763,0,.086,.385,.748,.021);
  box(shell,amber,x,.97,0,.1,.106,.739);
  for(const z of [-rollerZ,rollerZ]){
   cyl(shell,edge,x,rollerY,z,.139,.113,'x',12);
   cyl(detail,steel,x,rollerY+.122,z,.025,.055,'y',6);
  }
 }
 const xlTop=-.254,xrTop=.434,frontTop=.423,backTop=-.451;
 plate(shell,iron,[xl,.983,0],[xlTop,1.197,0],.727,true);
 plate(shell,iron,[xr,.983,0],[xrTop,1.197,0],.727,true);
 plate(shell,edge,[rollerX,.953,zf],[rollerX,1.184,frontTop],.65);
 plate(shell,edge,[rollerX,.951,zb],[rollerX,1.137,backTop],.65);
 for(const x of [xlTop,xrTop]){
  slab(shell,gold,x,1.215,-.017,.081,.079,.82,.023);
  for(const z of [-.318,.29])cyl(detail,steel,x,1.262,z,.027,.032,'y',6);
 }
 slab(shell,gold,.10,1.205,.423,.716,.09,.09,.024);
 slab(shell,gold,.10,1.15,-.459,.716,.081,.08,.022);
 for(const s of [-1,1]){
  box(shell,soot,s*.34,.67,.355,.101,.18,.068);
  cyl(shell,steel,s*.34,.709,.393,.025,.039,'z',6);
 }
 box(shell,black,.098,1.191,.458,.197,.068,.015);
 box(glow,0xffde8b,.098,1.191,.472,.133,.036,.012);
 // Ore enters at the rear. The receiving hood and inclined feeder are recessed.
 plate(shell,edge,[.061,.274,-.453],[.062,.681,-.31],.497);
 for(const x of [-.234,.352]){
  plate(shell,iron,[x,.29,-.445],[x,.711,-.318],.105,true);
  plate(shell,gold,[x,.343,-.443],[x,.743,-.321],.108,true);
 }
 for(let j=0;j<5;j++){
  const t=j/5;
  box(shell,black,.061,.325+t*.337,-.45+t*.154,.49,.032,.039,.0);
 }
 // Compact coal-fired drive mounted above the side fuel throat.
 slab(shell,black,-.345,.69,.067,.253,.369,.553,.037);
 slab(shell,iron,-.345,.874,.067,.278,.112,.55,.029);
 slab(shell,amber,-.345,.957,.068,.262,.073,.51,.023);
 box(shell,black,-.481,.736,.062,.014,.242,.417);
 for(let j=0;j<5;j++){
  box(glow,0xff751f,-.488,.652+j*.041,.063,.008,.022,.334);
  box(shell,edge,-.485,.668+j*.041,.063,.012,.009,.365);
 }
 // Boiler relief and copper line to the drive shaft.
 pipe(shell,copper,.026,[[-.424,.969,.246],[-.448,1.015,.21],[-.447,1.047,-.095],[-.434,.986,-.139],[-.413,.942,-.145]]);
 for(const z of [-.168,.281])box(shell,gold,-.443,.884,z,.104,.115,.051);
 const {x,y,z}=stack;
 cyl(shell,iron,x,1.019,z,.145,.205,'y',12,.105);
 cyl(shell,soot,x,1.34,z,.104,.474,'y',12,.123);
 for(const [h,r,c] of [[1.098,.145,rust],[1.186,.12,copper],[1.485,.139,edge],[1.595,.157,iron]]){
  cyl(shell,c,x,h,z,r,.047,'y',12);
 }
 cyl(shell,black,x,y-.047,z,.165,.079,'y',12,.174);
 cyl(shell,0x0e0c0c,x,y-.012,z,.138,.012,'y',12);
 rim(shell,black,x,y-.008,z,.157,.015);
 // Intermeshing hardened-steel teeth. Each drum carries a spur gear at its free end.
 // Teeth are staggered along the shaft for a progressive crushing bite.
 cyl(roll,iron,rollerX,0,0,.114,.544,'x',12);
 for(let row=0;row<6;row++){
  const x=-.19+row*.089;
  cyl(roll,edge,x,0,0,.122,.075,'x',12);
  for(let j=0;j<7;j++){
   const q=2*PI*j/7+(row%2)*PI/7;
   const g=new T.BoxGeometry(.063,.044,.061).translate(x,.13,0);
   g.rotateX(q);add(roll,g,j%2?steel:edge);
  }
 }
 for(const x of [-.253,.337])cyl(roll,steel,x,0,0,.055,.091,'x',10);
 // Gear pitch approximately equals half the roll spacing.
 cyl(roll,rust,.399,0,0,.146,.069,'x',14);
 cyl(roll,black,.442,0,0,.112,.031,'x',12);
 for(let j=0;j<12;j++){
  const q=2*PI*j/12;
  add(roll,new T.BoxGeometry(.054,.037,.042).translate(.423,.151,0).rotateX(q),edge);
 }
 for(let j=0;j<3;j++)add(roll,new T.BoxGeometry(.024,.237,.024).translate(.462,0,0).rotateX(j*PI/3),amber);
 cyl(roll,steel,.468,0,0,.051,.05,'x',8);
 // Silhouette for distant camera. Keep hopper, drive and stack visible.
 slab(far,gold,.091,1.025,0,.72,.387,.867,.037);
 cyl(far,edge,rollerX,rollerY+.21,-rollerZ,.104,.57,'x',8);
 cyl(far,edge,rollerX,rollerY+.21,rollerZ,.104,.57,'x',8);
 slab(far,iron,-.346,.78,.061,.281,.45,.551,.033);
 cyl(far,soot,x,1.311,z,.134,.641,'y',8);
 cyl(far,black,x,1.625,z,.171,.077,'y',8);
 return {base:bake(base),detail:bake(detail),shell:bake(shell),roll:bake(roll),glow:bake(glow),far:bake(far)};
}
const normal=build();
function mirror(g){
 const copy=g.clone().scale(-1,1,1);
 // Correct triangle winding after reflection for normal-based lighting and shadows.
 for(const a of Object.values(copy.attributes)){
  const buf=a.array,n=a.itemSize;
  for(let i=0;i<buf.length;i+=n*3)for(let j=0;j<n;j++){
   const q=buf[i+n+j];buf[i+n+j]=buf[i+2*n+j];buf[i+2*n+j]=q;
  }
 }
 copy.computeBoundingSphere();return copy;
}
const mirrored=Object.fromEntries(Object.entries(normal).map(([k,g])=>[k,mirror(g)]));
function materialKey(m,core){return Object.keys(core.R[m.recipe]?.[0]||{})[0]||'stone';}

export function makeCoalCrusher(core,m,catalog,preview=false){
 const geo=m.flip?mirrored:normal,sign=m.flip?-1:1;
 const root=new T.Group(),engine=new T.Group();root.add(engine);
 // Reserve clearance for vibration; all solid parts stay within the existing 1×1 footprint.
 engine.scale.set(.98,1,.98);
 root.rotation.y=[PI/2,0,-PI/2,PI][m.dir]||0;
 function mesh(parent,k,mat=coalFinish){const o=new T.Mesh(geo[k],mat);parent.add(o);return o;}
 mesh(root,'base');const engineShell=mesh(engine,'shell'),detail=mesh(engine,'detail'),fire=mesh(engine,'glow',lit);
 const rolls=[mesh(engine,'roll'),mesh(engine,'roll')];
 rolls[0].position.set(0,rollerY,-rollerZ);rolls[1].position.set(0,rollerY,rollerZ);
 rolls[1].rotation.x=PI/12;
 const rock=new T.Mesh(catalog.get('stone',2),itemMaterial);engine.add(rock);rock.visible=false;
 fire.visible=preview;
 const output=new T.Mesh(catalog.get('gravel',1),itemMaterial);engine.add(output);output.visible=false;
 const a={type:'industrial',base:'crusher',root,engine,engineShell,detail,fire,rolls,rock,output,geo,machine:m,
         crush:true,sign,exhaust:{...stack,x:stack.x*sign*.98,z:stack.z*.98},seed:0,fxAge:0,recipe:null,
         oreColor:new T.Color(),dustColor:new T.Color()};
 return a;
}
export function updateCoalCrusher(a,core,catalog,dt,playing,camera,frustum,fx,blend){
 const m=a.machine,d2=camera.position.distanceToSquared(a.root.position),near=d2<30**2;
 if(a.detail.visible!==near){
  a.detail.visible=near;for(const o of a.rolls)o.visible=near;
  a.engineShell.geometry=near?a.geo.shell:a.geo.far;
  a.engine.position.set(0,0,0);
 }
 const working=m.status==='Operando';
 a.fire.visible=working&&near;
 if(!playing){if(!near||!working)a.rock.visible=a.output.visible=false;return;}
 a.rock.visible=a.output.visible=false;
 let cycle=cycles.get(m);
 if(!cycle){cycle={time:0,age:0};cycles.set(m,cycle);}
 if(!working){cycle.age=a.fxAge=0;a.engine.position.set(0,0,0);return;}
 cycle.time+=dt;cycle.age+=dt;a.fxAge=cycle.age;
 a.seed=(a.root.position.x*13+a.root.position.z*37)%103;
 if(a.recipe!==m.recipe){
  const input=materialKey(m,core);
  a.recipe=m.recipe;
  a.rock.geometry=catalog.get(input,2);
  a.output.geometry=catalog.get(m.recipe,1)||catalog.get('gravel',1);
  a.oreColor.set(core.I[input]?.[1]||0x96998e);
  a.dustColor.copy(a.oreColor).lerp(new T.Color(0xb6ada0),.38);
 }
 if(near){
  const phase=cycle.time*5.65;
  a.rolls[0].rotation.x=phase;
  a.rolls[1].rotation.x=-phase+PI/12;
  const shake=phase*8;
  a.engine.position.set(.0045*Math.sin(shake*1.13),.006*Math.cos(shake),.003*Math.sin(shake*.91));
  // Use the actual four-tick recipe progress. The ore shrinks into the nip.
  const t=((m.t||0)+blend)/4;
  const inputReady=Object.entries(core.R[m.recipe]?.[0]||{}).every(([k,n])=>(m.buf[k]||0)>=n);
  if(inputReady&&t<.82){
   a.rock.visible=true;
   const enter=smooth(t,0,.55),crush=smooth(t,.54,.82);
   a.rock.position.set(a.sign*rollerX,1.057+.13*Math.sin(enter*PI)-.25*crush,-.275+.275*enter);
   a.rock.rotation.set(.08+enter*.8,enter*1.45,.14+crush*.6);
   a.rock.scale.setScalar(.70*(1-.83*crush));
  }
  if(t>.82||Object.values(m.out||{}).some(n=>n>0)){
   a.output.visible=true;
   const u=smooth(t,.82,1);
   a.output.scale.setScalar(.64);
   a.output.position.set(0,.273+.054*(1-u),.294+.049*u);
  }
 }
 fx.crusher(a,d2,frustum);
}
