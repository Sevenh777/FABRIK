// Regional trading post. Origin is the centre of the existing 3 x 2 lot.
// All motion and pricing here are visual only. No state is written to the core.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {industrialBox} from './industrial-finish-001.js?v=001';
const green=0x086039,leaf=0x16834c,pine=0x073d2a,gold=0xffb523,brass=0xb67420,
 steel=0x90969b,iron=0x36383d,ink=0x191b1e,ivory=0xeee1c0,wood=0xc48343,
 oak=0x834c27,boxTan=0xe3a75f,warm=0xffb552,white=0xffedb2;
const finish=new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.67,flatShading:true});
const lamps=new T.MeshStandardMaterial({vertexColors:true,emissive:0xff992d,emissiveIntensity:.8});
const receipt=new T.MeshBasicMaterial({color:0xffd252});
const led=new T.MeshBasicMaterial({color:0x97fc8a}),paused=new T.MeshBasicMaterial({color:0xff7459});
const cube=new T.BoxGeometry(),pi=Math.PI;
let template,screen,lastCore,lastTick=-1,lastText='';
function display(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return {ctx:canvas.getContext('2d'),mat:new T.MeshBasicMaterial({map})};
}
function title(){
 const {ctx:c,mat}=display(1024,160);
 c.fillStyle='#075432';c.fillRect(0,0,1024,160);
 for(const [r,color] of [[65,'#ffca44'],[55,'#c07a12'],[49,'#e69915']]){
  c.fillStyle=color;c.beginPath();c.arc(85,80,r,0,pi*2);c.fill();
 }
 c.fillStyle='#fff1ae';c.textAlign='center';c.textBaseline='middle';
 c.font='900 94px sans-serif';c.fillText('$',85,84);
 c.fillStyle='#fff4d7';c.font='900 132px sans-serif';c.fillText('EXPEDIÇÃO',586,84,814);
 return mat;
}
// Shared across regions. Repaint only if the three actual quotes change.
function refreshQuotes(core){
 const tick=core.getClock();
 if(lastCore===core&&lastTick===tick)return;
 lastCore=core;lastTick=tick;
 const rows=['gear','plate','wire'].map(k=>core.marketInfo(k));
 const key=rows.map(r=>r.sell).join('|');if(lastText===key)return;
 lastText=key;
 const c=screen.ctx;c.fillStyle='#111514';c.fillRect(0,0,512,300);
 c.textBaseline='middle';c.textAlign='left';
 rows.forEach(({sell,sellDelta},j)=>{
  const y=50+j*100;
  if(j){c.fillStyle='#505551';c.fillRect(19,y-51,474,2);}
  c.save();c.translate(64,y);
  if(j===0){
   c.fillStyle='#d1dadc';
   for(let i=0;i<10;i++){c.rotate(pi/5);c.fillRect(-6,-36,12,15);}
   c.beginPath();c.arc(0,0,28,0,pi*2);c.arc(0,0,12,0,pi*2);c.fill('evenodd');
  }else if(j===1){
   c.fillStyle='#c5cace';c.beginPath();c.moveTo(-42,20);c.lineTo(-28,-9);c.lineTo(3,-24);c.lineTo(31,-24);c.lineTo(42,4);c.lineTo(6,20);c.fill();
   c.fillStyle='#858b93';c.beginPath();c.moveTo(-42,20);c.lineTo(-28,-9);c.lineTo(-5,-9);c.lineTo(6,20);c.fill();
  }else{
   for(let i=0;i<7;i++){c.beginPath();c.ellipse(24-i*7,-9+i*3,19,25,-.32,0,pi*2);c.fillStyle='#542a14';c.fill();c.lineWidth=6;c.strokeStyle=i%2?'#c5662e':'#ffae68';c.stroke();}
  }
  c.restore();
  c.font='bold 65px monospace';c.fillStyle='#ffc043';c.shadowColor='#ff8b00';c.shadowBlur=7;
  c.fillText('R$ '+sell,141,y+3,273);c.shadowBlur=0;
  c.fillStyle=sellDelta>0?'#91f449':sellDelta<0?'#ff5a3b':'#c7d1cc';
  if(!sellDelta)c.fillRect(437,y-4,44,8);
  else{const h=Math.sign(sellDelta)*19;c.beginPath();c.moveTo(435,y+h);c.lineTo(483,y+h);c.lineTo(459,y-h);c.fill();}
 });
 screen.mat.map.needsUpdate=true;
}
function ease(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);}
function build(catalog){
 const body=[],lit=[],fork=[],parcel=[],far=[],inside=[],full=new T.Group(),compact=new T.Group();
 function add(g,color,x,y,z,list=body){
  g.translate(x,y,z);
  if(g.index){const orig=g;g=g.toNonIndexed();orig.dispose();}
  g.deleteAttribute('uv');
  if(color!=null){
   const a=new Float32Array(g.attributes.position.count*3),t=new T.Color(color);
   for(let i=0;i<a.length;i+=3)t.toArray(a,i);
   g.setAttribute('color',new T.BufferAttribute(a,3));
  }
  list.push(g);
 }
 function B(c,x,y,z,w,h,d,list=body,rz=0,cut=false){
  const g=(cut&&industrialBox(w,h,d)||cube).clone().scale(w,h,d);
  if(rz)g.rotateZ(rz);
  add(g,c,x,y,z,list);
 }
 function C(c,x,y,z,r,h,axis='y',list=body){
  const g=new T.CylinderGeometry(r,r,h,10);
  if(axis==='x')g.rotateZ(pi/2);if(axis==='z')g.rotateX(pi/2);
  add(g,c,x,y,z,list);
 }
 function panel(parent,mat,w,h,y,z,angle=0){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),mat);o.position.set(0,y,z);o.rotation.y=angle;parent.add(o);
 }
 function bake(parent,list,mat,name){
  const o=new T.Mesh(mergeGeometries(list,false),mat);o.name=name;parent.add(o);
  for(const g of list)g.dispose();
 }
 function crate(x,y,z,s,list=inside){
  B(wood,x,y,z,s,s*.87,s,list,0,true);
  for(const a of [-1,1]){
   B(boxTan,x,y+a*s*.366,z,s*1.04,s*.1,s*1.04,list);
   B(oak,x+a*s*.365,y,z,s*.07,s*.9,s*1.025,list);
   B(boxTan,x+a*s*.51,y,z,s*.045,s*.09,s*1.08,list);
  }
  B(boxTan,x,y,z+s*.512,s*.93,s*.075,s*.048,list,.77);
 }
 function cargo(k,x,y,z,s,angle=0,roll=0){
  const g=catalog.get(k,1).clone().scale(s,s,s).rotateX(roll).rotateY(angle);
  g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);add(g,null,x,y,z,inside);
 }
 // Four paired receiving faces. The outside half of each roller is clear.
 B(0x918977,0,.066,0,2.99,.132,1.99,body,0,true);
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   B(ink,s,.196,t*.826,.7,.095,.348);
   B(ink,s*1.368,.196,t*.5,.25,.095,.70);
   for(let i=0;i<4;i++){
    C(steel,s,.229,t*(.72+i*.079),.031,.59,'x');
    C(steel,s*(1.274+i*.062),.031+.198,t*.5,.031,.59,'z');
   }
   for(const k of [-1,1]){
    B(gold,s+k*.328,.252,t*.848,.044,.094,.304);
    B(gold,s*1.377,.252,t*.5+k*.33,.245,.094,.042);
   }
   for(const x of [s*.542,s*1.422]){
    B(iron,x,.912,t*.91,.132,1.59,.14,body,0,true);
    B(gold,x,.206,t*.91,.147,.14,.155);
    B(gold,x,1.688,t*.91,.145,.095,.15);
    B(ink,x,.209,t*.989,.04,.135,.009,body,-.41);
    for(const y of [.42,1.14,1.56])C(steel,x,y,t*.982,.026,.021,'z');
   }
   // Rolled shutters and work lights.
   B(pine,s,1.41,t*.875,.79,.48,.087);
   for(let i=0;i<5;i++)B(i%2?green:leaf,s,1.147+i*.055,t*.926,.75,.05,.043);
   B(steel,s,1.103,t*.916,.77,.047,.064);
   B(green,s,1.398,t*.900,.81,.096,.165,body,0,true);
   B(iron,s,1.599,t*.92,.79,.102,.116);
   B(warm,s,1.596,t*.981,.518,.042,.012,lit);
   C(ink,s,1.344,t*.912,.083,.065);C(white,s,1.296,t*.912,.058,.055,'y',lit);
  }
  B(green,s*1.42,1.585,0,.13,.18,1.82);
  B(iron,s*1.412,.919,0,.086,1.53,.085);
  for(const z of [-.907,.907]){
   B(ink,s*1.422,.201,z,.151,.04,.158,body);
   C(iron,s*1.318,1.522,z*.52,.062,.046);
   C(warm,s*1.318,1.474,z*.52,.047,.052,'y',lit);
  }
  for(const y of [.956,1.28,1.555]){
   B(iron,s*1.239,y,0,.442,.041,1.67,inside);
   B(brass,s*1.46,y,0,.025,.032,1.69,inside);
  }
  for(const [j,z] of [-.61,-.21,.21,.6].entries()){
   if(j%2)crate(s*1.235,1.409,z,.228);
   else cargo('plate',s*1.235,1.306,z,.84);
   if(j<2)cargo('wire',s*1.235,.98,z,.86,pi/2,pi/2);
   else cargo('gear',s*1.235,.98,z,.71,pi/2,pi/2);
  }
 }
 // Corrugated roof, glazed skylight and fascia.
 B(ivory,0,1.644,0,2.82,.09,1.76);
 for(let j=-15;j<=15;j++)B(0xcbbb9e,j*.085,1.696,0,.029,.025,1.7,inside);
 B(iron,0,1.735,-.136,1.78,.083,.396,body,0,true);
 for(let j=-2;j<=2;j++)B(0x91b5c4,j*.34,1.783,-.136,.31,.023,.309);
 for(const z of [-.882,.882]){
  B(leaf,0,1.652,z,2.81,.084,.104);
  for(const x of [-.83,.83])B(gold,x,1.673,z,.068,.097,.13);
 }
 // Office, rear wall and lower stockroom.
 B(pine,0,.892,-.81,1.028,1.52,.16);
 B(0x73502d,0,.819,.22,.99,1.28,.074,inside);
 B(green,0,.337,.637,.997,.409,.562,body,0,true);
 B(gold,0,.19,.924,.99,.048,.03);
 B(wood,0,.551,.72,1.035,.065,.521,body,0,true);
 B(warm,0,.806,.273,.84,.39,.018,lit);
 for(const x of [-.465,-.237,.235,.465])B(iron,x,.8,.873,.028,.447,.03);
 for(const x of [-.432,.432]){B(iron,x,.821,.929,.085,.223,.045);B(white,x,.82,.958,.048,.168,.02,lit);}
 B(ink,0,.655,.691,.031,.154,.07,inside);
 B(iron,0,.725,.735,.248,.158,.045,inside);
 B(0x9befe5,0,.727,.759,.207,.117,.009,lit);
 B(ivory,-.216,.593,.771,.14,.017,.114,inside);
 C(ivory,.295,.637,.68,.065,.114,'y',inside);
 for(const a of [-.62,0,.62])B(leaf,.295+a*.066,.745,.68,.048,.153,.057,inside,-a);
 for(const s of [-1,1]){
  B(iron,s*.59,.785,.06,.05,1.296,1.52);
  for(const y of [.382,.703]){B(wood,s*.686,y,0,.174,.041,1.17,inside);for(let i=-2;i<=2;i++)crate(s*.687,y+.11,i*.223,.172);}
 }
 // Centre sign and ticker. Keep all surfaces inside the footprint.
 const sign=title();screen=display(512,300);
 for(const t of [-1,1]){
  B(gold,0,1.829,t*.8,2.609,.423,.173,body,0,true);
  B(green,0,1.829,t*.888,2.565,.38,.074);
  panel(full,sign,2.377,.356,1.829,t*.928,t<0?pi:0);
  for(const x of [-1.238,1.238])C(steel,x,1.829,t*.933,.025,.022,'z');
 }
 B(iron,0,1.315,.801,1.094,.676,.274,body,0,true);
 B(steel,0,1.315,.94,1.05,.629,.026);
 B(ink,0,1.315,.955,1.019,.603,.02);
 panel(full,screen.mat,1,.58,1.315,.968);
 // Forklift inside the left receiving aisle, lifting a pallet along twin guides.
 const x=-1.041;
 B(iron,x,.202,-.153,.426,.145,1.211);
 C(brass,x,.902,-.24,.036,.024,'y',inside);C(warm,x,.923,-.24,.03,.019,'y',lit);
 B(gold,x,.443,-.265,.378,.202,.503,inside,0,true);
 B(ink,x,.563,-.26,.284,.068,.252,inside);
 B(ink,x,.643,-.357,.266,.18,.061,inside);
 for(const s of [-1,1]){
  for(const z of [-.434,-.076]){
   C(ink,x+s*.167,.371,z,.096,.073,'x',inside);
   C(steel,x+s*.206,.371,z,.053,.012,'x',inside);
   B(iron,x+s*.158,.68,z,.027,.358,.03,inside);
  }
  B(iron,x+s*.135,.662,.058,.037,.745,.052,inside);
  B(steel,x+s*.135,.68,.091,.018,.689,.027,inside);
  B(steel,x+s*.102,.317,.278,.044,.026,.375,fork);
 }
 B(gold,x,.864,-.247,.381,.051,.481,inside);
 B(iron,x,.375,.113,.352,.114,.045,fork);
 B(wood,x,.354,.296,.362,.044,.347,fork);
 crate(x,.509,.294,.307,fork);
 // Conveyor inside the right bay.
 B(ink,1,.222,.082,.423,.07,1.16,inside);
 for(let j=-5;j<=5;j++)C(steel,1,.244,.083+j*.092,.025,.405,'x',inside);
 B(steel,1,.294,.438,.32,.043,.33,parcel);
 crate(1,.448,.438,.276,parcel);
 bake(full,body,finish,'shell');bake(full,inside,finish,'interior');
 bake(full,lit,lamps,'lamps');bake(full,fork,finish,'lift');bake(full,parcel,finish,'parcel');
 const light=new T.Mesh(new T.BoxGeometry(.16,.038,.021),led);
 light.position.set(0,.957,.96);light.name='open';full.add(light);
 B(green,0,.864,0,2.92,1.56,1.896,far);
 B(ivory,0,1.66,0,2.88,.09,1.76,far);
 B(green,0,1.827,.82,2.60,.402,.19,far);
 B(gold,0,1.64,.933,2.6,.04,.02,far);
 for(const s of [-1,1])B(ink,s,.619,.953,.75,1,.017,far);
 B(iron,0,1.238,.957,1,.68,.018,far);
 B(warm,0,.719,.957,.815,.337,.018,far);
 bake(compact,far,finish,'simple');panel(compact,sign,2.4,.35,1.83,.92);
 return {full,compact};
}
export function makeExpedition(core,m,i,catalog){
 if(!template)template=build(catalog);
 refreshQuotes(core);
 const root=new T.Group(),full=template.full.clone(),far=template.compact.clone();
 const p=core.coords(i);root.position.set(p.x+1,0,p.z+.5);root.add(full,far);far.visible=false;
 return {type:'shiplarge',root,machine:m,full,far,age:(i%37)*.26,revenue:m.revenue,pulse:0,lift:full.getObjectByName('lift'),
  parcel:full.getObjectByName('parcel'),lamp:full.getObjectByName('open')};
}
export function updateExpedition(a,core,dt,playing,distance,night){
 const near=distance<52;
 a.full.visible=near;a.far.visible=!near;
 if(!near)return;
 refreshQuotes(core);
 lamps.emissiveIntensity=.55+night*1.34;
 if(a.revenue!==a.machine.revenue){a.revenue=a.machine.revenue;a.pulse=.36;}
 if(playing)a.pulse=Math.max(0,a.pulse-dt);
 a.lamp.material=a.machine.salesPaused?paused:a.pulse>0?receipt:led;
 if(!playing||a.machine.salesPaused||distance>35)return;
 a.age+=dt;
 const cycle=a.age%6;
 a.lift.position.y=.242*(ease((cycle-.65)/1.6)-ease((cycle-3.3)/1.7));
 const phase=(a.age%4)/4;
 a.parcel.position.z=-.783*ease(phase<.5?phase*2:2-2*phase);
}
