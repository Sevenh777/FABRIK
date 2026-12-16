// Infraestrutura elétrica. Eixo local +Z na frente do equipamento.
import * as T from 'three';
import {coalParts} from './coal-miner-001.js?v=002';
const {box,slab,cyl,pipe,bake}=coalParts;
const ivory=0xe7e7d9,blue=0x4058b5,gun=0x465162,dark=0x232935,black=0x10151f,
 steel=0xbdcad6,copper=0xe47a39,ice=0x49edff,gold=0xffad35;
const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.47});
const live=new T.MeshBasicMaterial({color:ice}),idle=new T.MeshStandardMaterial({color:0x243542});
export const poleLampLens=new T.MeshStandardMaterial({color:0xe2e4d8,emissive:0xffdba2,emissiveIntensity:0,roughness:.55});
const cache=new Map(),levels=new WeakMap();
export const gridFar=g=>levels.get(g);

function plinth(body,fine,w,d){
 slab(body,dark,0,.062,0,w,.116,d,.022);
 slab(body,gun,0,.132,0,w-.035,.055,d-.035,.012);
 for(const x of [-1,1])for(const z of [-1,1]){
  const u=x*(w/2-.058),v=z*(d/2-.058);
  box(body,blue,u,.117,v,.11,.093,.11);
  cyl(fine,steel,u,.17,v,.026,.022,'y',6);
 }
}
// Superfícies planas dispensam paredes e fundos nos detalhes impressos.
function face(parts,color,x,y,z,w,h,axis='z'){
 const g=new T.PlaneGeometry(w,h);
 if(axis==='y')g.rotateX(-Math.PI/2);
 if(axis==='x')g.rotateY(Math.sign(x)*Math.PI/2);
 coalParts.add(parts,g.translate(x,y,z),color);
}
function solar(body,fine,signal){
 plinth(body,fine,.86,.8);
 // Inversor sob o painel e articulações de suporte.
 slab(body,ivory,0,.231,.275,.514,.165,.215,.022);
 box(body,black,0,.236,.386,.422,.093,.018);
 box(signal,ice,-.123,.236,.4,.123,.033,.012);
 for(let i=0;i<6;i++)box(fine,steel,.01+i*.032,.234,.397,.013,.054,.009);
 for(const s of [-1,1]){
  const x=s*.309;
  box(body,blue,x,.338,0,.077,.368,.112);
  cyl(body,steel,x,.518,0,.07,.168,'x',8);
  box(fine,ivory,x,.337,0,.084,.16,.12);
  pipe(fine,s===1?copper:black,.016,[[s*.18,.45,-.169],[s*.24,.242,-.202],[s*.216,.218,.203]]);
 }
 const frame=[],trim=[];
 slab(frame,steel,0,0,0,.954,.077,.938,.014);
 box(frame,black,0,.04,0,.91,.022,.9);
 box(frame,0x214687,0,.052,0,.888,.009,.876);
 for(const s of [-1,1]){
  box(frame,gun,s*.309,-.064,0,.071,.068,.84);
  for(const j of [-1,1])box(frame,blue,s*.428,.012,j*.428,.101,.1,.087);
 }
 // Dois módulos com barramentos e contatos finos no nível próximo.
 box(frame,steel,0,.063,0,.018,.014,.895);
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){
  const x=(i-2.5)*.146,z=(j-2)*.174;
  face(trim,[0x204688,0x2456a2,0x263e79,0x2b579e][(i+j*3)%4],x,.06,z,.139,.165,'y');
  face(trim,0x82b4e4,x,.062,z,.006,.163,'y');
 }
 for(let j=-1.5;j<=1.5;j++)face(trim,0x9cbbe0,0,.063,j*.174,.87,.005,'y');
 for(let i=-2;i<=2;i++)if(i)face(trim,0x94b1da,i*.146,.063,0,.004,.865,'y');
 for(const [src,dst] of [[frame,body],[trim,fine]])for(const g of src)dst.push(g.rotateX(.43).translate(0,.578,0));
}
function battery(body,fine,signal){
 plinth(body,fine,.967,.91);
 slab(body,dark,0,.51,0,.864,.717,.725,.04);
 for(const x of [-.283,0,.283]){
  slab(body,ivory,x,.507,0,.259,.686,.772,.029);
  slab(body,blue,x,.847,0,.269,.106,.774,.021);
  box(body,black,x,.498,.389,.161,.474,.027);
  box(signal,ice,x,.205,.409,.115,.41,.012);
  for(let j=1;j<8;j++)face(fine,dark,x,.293+j*.05125,.419,.141,.011);
  for(const s of [-1,1]){
   const z=s*.241;
   cyl(body,black,x,.923,z,.067,.057,'y',8);
   cyl(body,s===1?copper:steel,x,.96,z,.045,.051,'y',8);
   cyl(fine,steel,x,.999,z,.028,.035,'y',6);
  }
  for(let i=-2;i<=2;i++)face(fine,gun,x,.903,i*.049,.164,.024,'y');
  box(fine,gun,x,.474,-.39,.18,.325,.016);
 }
 for(const s of [-1,1]){
  box(body,s===1?copper:steel,0,.978,s*.241,.68,.042,.074);
  box(body,blue,s*.435,.502,0,.054,.605,.684);
  box(body,black,s*.465,.503,0,.014,.41,.528);
  for(let j=-4;j<=4;j++)face(fine,steel,s*.475,.5,j*.053,.02,.356,'x');
  pipe(fine,s===1?copper:gun,.018,[[s*.283,.986,s*.24],[s*.386,.95,s*.241],[s*.42,.85,s*.314],[s*.388,.297,s*.366],[s*.34,.166,s*.346]]);
 }
 box(body,dark,0,.157,.416,.728,.082,.037);
 for(let i=-3;i<=3;i++)box(fine,gold,i*.088,.157,.437,.041,.055,.01,-.42);
}
function pole(body,fine,signal){
 plinth(body,fine,.458,.458);
 cyl(body,blue,0,.26,0,.167,.233,'y',8,.13);
 cyl(body,ivory,0,.991,0,.089,1.326,'y',8,.055);
 for(const y of [.38,.464,1.151,1.516])cyl(body,gun,0,y,0,.098,.053,'y',8);
 // Transformador traseiro e caixa de proteção frontal.
 cyl(body,gun,0,1.225,-.184,.125,.332,'y',10);
 for(const y of [1.064,1.386])cyl(body,steel,0,y,-.184,.139,.036,'y',10);
 for(let i=-2;i<=2;i++)cyl(fine,copper,0,1.225+i*.05,-.184,.132,.029,'y',10);
 slab(body,blue,0,.715,.105,.233,.35,.141,.018);
 box(body,dark,0,.716,.179,.167,.243,.02);
 box(signal,ice,0,.792,.191,.111,.027,.012);
 box(fine,gold,-.012,.702,.193,.031,.092,.008,-.54);
 box(fine,gold,.012,.653,.193,.031,.092,.008,-.54);
 box(fine,gold,0,.677,.193,.092,.021,.008);
 slab(body,gun,0,1.651,0,.803,.099,.14,.016);
 box(body,blue,0,1.655,.074,.467,.068,.023);
 for(const s of [-1,1]){
  const x=s*.28;
  box(body,steel,s*.157,1.546,0,.038,.352,.046,-s*1.088);
  cyl(body,ivory,x,1.767,0,.052,.147,'y',8);
  for(const y of [1.729,1.78])cyl(fine,ivory,x,y,0,.082,.028,'y',8,.066);
  cyl(body,copper,x,1.84,0,.057,.056,'y',8);
  pipe(fine,black,.012,[[x,1.834,-.04],[x,1.61,-.157],[s*.19,1.432,-.205],[s*.065,1.399,-.194]]);
 }
 box(body,gun,0,1.564,.18,.067,.067,.308);
 slab(body,ivory,0,1.581,.388,.263,.094,.216,.019);
 box(body,dark,0,1.535,.39,.23,.03,.205);
 for(let j=-2;j<=2;j++)box(fine,gun,j*.04,1.63,.39,.017,.018,.151);
}
// À distância, conservar a silhueta, o visor e os pontos de conexão.
function silhouette(type){
 const a=[];
 if(type==='pole'){
  box(a,blue,0,.15,0,.336,.3,.336);
  box(a,ivory,0,.956,0,.125,1.42,.125);
  box(a,gun,0,1.238,-.177,.24,.354,.239);
  box(a,blue,0,.716,.106,.228,.35,.157);
  box(a,gun,0,1.651,0,.8,.1,.14);
  for(const x of [-.28,.28])box(a,ivory,x,1.776,0,.132,.185,.126);
  box(a,gun,0,1.564,.18,.067,.067,.308);
  box(a,ivory,0,1.58,.388,.257,.11,.212);
 }else if(type==='battery'){
  box(a,dark,0,.09,0,.95,.18,.89);
  box(a,ivory,0,.52,0,.854,.69,.772);
  box(a,blue,0,.847,0,.865,.106,.78);
  for(const x of [-.283,0,.283])box(a,black,x,.498,.391,.161,.474,.027);
  for(const s of [-1,1])box(a,s>0?copper:steel,0,.944,s*.241,.68,.099,.075);
 }else{
  box(a,steel,0,0,0,.953,.08,.93);
  box(a,0x234d92,0,.045,0,.897,.02,.876);
  box(a,steel,0,.059,0,.021,.012,.879);
  for(const g of a)g.rotateX(.43).translate(0,.578,0);
  box(a,dark,0,.08,0,.86,.16,.8);
  box(a,blue,0,.33,0,.653,.362,.117);
  box(a,ivory,0,.231,.275,.514,.165,.215);
 }
 return bake(a);
}
function build(type){
 const body=[],fine=[],signal=[];
 ({solar,battery,pole})[type](body,fine,signal);
 const far=silhouette(type),near=bake([...body,...fine]);
 levels.set(near,far);
 const lens=[];
 if(type==='pole')box(lens,ivory,0,1.51,.39,.193,.024,.173);
 return {near,far,indicator:bake(signal),lens:lens.length?bake(lens):null};
}
export function makeGridHardware(machine,index,preview){
 const base=machine.type;
 if(!cache.has(base))cache.set(base,build(base));
 const kit=cache.get(base),root=new T.Group(),body=new T.Mesh(kit.near,enamel);
 if(base!=='pole')root.rotation.y=(1-(machine.dir||0))*Math.PI/2;
 const led=new T.Mesh(kit.indicator,live);
 if(base==='battery')led.position.y=.293;
 root.add(body,led);
 if(kit.lens)root.add(new T.Mesh(kit.lens,poleLampLens));
 const a={type:'industrial',base,root,machine,index,body,led,gridKit:kit,fx:[]};
 if(preview&&base==='battery')led.scale.y=.75;
 return a;
}
export function updateGridHardware(a,capacity,camera){
 const {machine:m,gridKit:kit,body,led}=a;
 // As peças instanciadas por setor trocam de nível em updateBeltDetail.
 if(body.parent){
  const d=camera.position.distanceToSquared(a.root.position);
  if(d>24*24)body.geometry=kit.far;
  else if(d<20*20)body.geometry=kit.near;
 }
 if(m.type==='battery'){
  const charge=T.MathUtils.clamp(m.charge/capacity,0,1);
  led.visible=charge>0;
  led.scale.y=charge;
 }else led.material=m.status===(m.type==='solar'?'Gerando energia':'Conectado')?live:idle;
}
