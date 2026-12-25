// Infraestrutura elétrica e estações de manutenção. Eixo local +Z na frente do equipamento.
import * as T from 'three';
import {coalParts} from './coal-miner-001.js?v=002';
import {stationModels,stationSilhouette} from './maintenance-models-001.js?v=001';
import {storageModels,storageSilhouette,storageGauges} from './storage-models-001.js?v=001';
import {isDepot,depotUsed} from './storage-001.js?v=001';
import {depots} from './storage-rules-001.js?v=001';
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
function strut(a,color,r,p,q){
 const u=new T.Vector3(...p),v=new T.Vector3(...q),d=v.clone().sub(u);
 const g=new T.CylinderGeometry(r,r,d.length(),5);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
 coalParts.add(a,g.translate(...u.add(v).multiplyScalar(.5).toArray()),color);
}
function insulator(body,fine,x,y,z){
 cyl(body,ivory,x,y,z,.05,.2,'y',8);
 for(const j of [-.05,.01,.07])cyl(fine,ivory,x,y+j,z,.085,.026,'y',8,.064);
 cyl(body,copper,x,y+.12,z,.055,.055,'y',8);
}
function fan(a,r){ // centrada na origem, eixo +Z
 cyl(a,steel,0,0,0,r*.28,.06,'z',8);
 for(let j=0;j<5;j++){
  const g=new T.BoxGeometry(r*.34,r*.74,.014).rotateY(.5).translate(0,r*.58,0).rotateZ(j*Math.PI*.4);
  coalParts.add(a,g,gold);
 }
}
function handle(a){ // alavanca de disjuntor: pivô na base, eixo X
 cyl(a,steel,0,0,0,.045,.16,'x',8);
 box(a,gun,0,.12,.02,.045,.24,.035);
 box(a,copper,0,.25,.02,.13,.05,.055);
}
// Peças móveis: malhas próprias, centradas no pivô, fora do corpo. Ainda não são animadas.
function steelpole(body,fine,signal,move){
 plinth(body,fine,.8,.8);
 const w=y=>.29-.215*Math.min(1,(y-.16)/2.2),levels=[.16,.72,1.24,1.72,2.14,2.5];
 for(const x of [-1,1])for(const z of [-1,1]){
  strut(body,ivory,.032,[x*w(.16),.16,z*w(.16)],[x*w(2.6),2.6,z*w(2.6)]);
  cyl(body,blue,x*w(.16),.22,z*w(.16),.075,.13,'y',6);
 }
 for(let n=1;n<levels.length;n++){
  const a=levels[n-1],b=levels[n],u=w(a),v=w(b),up=n%2?1:-1;
  for(const s of [-1,1]){
   strut(body,gun,.017,[-u*up,a,s*u],[v*up,b,s*v]);
   strut(body,gun,.017,[s*u,a,u*up],[s*v,b,-v*up]);
   strut(fine,steel,.013,[-v,b,s*v],[v,b,s*v]);strut(fine,steel,.013,[s*v,b,-v],[s*v,b,v]);
  }
 }
 slab(body,gun,0,2.56,0,1.02,.09,.13,.014);
 slab(body,blue,0,2.1,0,.7,.07,.11,.012);
 for(const s of [-1,1]){
  strut(body,steel,.018,[s*.07,2.2,0],[s*.4,2.53,0]);
  insulator(body,fine,s*.4,2.66,0);
 }
 slab(body,blue,0,.78,.24,.28,.4,.13,.018);
 box(body,dark,0,.78,.31,.21,.3,.016);
 box(signal,ice,0,.87,.322,.14,.035,.012);
 for(const x of [-.045,.045])box(fine,gold,x,.71,.32,.04,.1,.008,-.4);
 box(body,gun,0,1.36,.16,.3,.06,.12);
 for(const x of [-.11,.11])cyl(body,ivory,x,1.43,.19,.032,.1,'y',6);
 move('seccionadora',[0,1.49,.19],a=>{
  cyl(a,steel,0,0,0,.028,.3,'x',6);
  for(const x of [-.11,.11])box(a,copper,x,.15,0,.032,.3,.026);
  box(a,gun,0,.29,0,.27,.035,.03);
 });
}
function substation(body,fine,signal,move){
 plinth(body,fine,1.88,1.88);
 // Transformador com radiadores laterais.
 slab(body,ivory,0,.6,-.16,.92,.84,.74,.045);
 slab(body,blue,0,1.05,-.16,.98,.09,.8,.02);
 for(const s of [-1,1]){
  box(body,gun,s*.62,.6,-.16,.3,.72,.66);
  for(let j=-4;j<=4;j++)box(fine,steel,s*.62,.6,-.16+j*.07,.33,.78,.018);
  cyl(body,black,s*.79,.6,-.16,.235,.045,'x',14);
  move(s<0?'ventilador-esquerdo':'ventilador-direito',[s*.835,.6,-.16],a=>fan(a,.21),[0,s*Math.PI/2,0]);
 }
 cyl(body,blue,0,1.32,-.42,.12,.66,'x',10);
 for(const x of [-.24,.24])box(body,gun,x,1.15,-.42,.05,.15,.12);
 for(const x of [-.3,0,.3])insulator(body,fine,x,1.2,-.02);
 // Pórtico: os cabos aéreos chegam às duas buchas superiores.
 for(const s of [-1,1]){
  strut(body,steel,.04,[s*.86,.15,0],[s*.86,2.08,0]);
  strut(body,gun,.024,[s*.86,1.7,0],[s*.5,2.04,0]);
  cyl(body,blue,s*.86,.24,0,.085,.18,'y',8);
  insulator(body,fine,s*.4,2.2,0);
  pipe(fine,black,.014,[[s*.4,2.32,0],[s*.46,1.8,-.04],[s*.3,1.4,-.02]]);
 }
 slab(body,gun,0,2.07,0,1.84,.1,.13,.014);
 // Painel de disjuntores na frente.
 slab(body,blue,0,.5,.67,1.24,.62,.3,.025);
 box(body,dark,0,.52,.825,1.12,.5,.016);
 for(const x of [-.38,0,.38]){
  box(signal,ice,x,.68,.838,.2,.045,.012);
  box(fine,steel,x,.4,.838,.24,.012,.01);
 }
 for(const [n,x] of [-.38,0,.38].entries())move('disjuntor-'+(n+1),[x,.46,.86],handle);
 for(let i=-4;i<=4;i++)box(fine,gold,i*.18,.157,.915,.07,.055,.01,-.42);
}
function advgenerator(body,fine,signal,move){
 plinth(body,fine,1.9,1.9);
 // Alternador à esquerda, bloco do motor ao centro e escape à direita.
 slab(body,ivory,.1,.62,-.1,1.12,.84,.96,.045);
 slab(body,blue,.1,1.08,-.1,1.18,.1,1.02,.02);
 cyl(body,gun,-.62,.62,-.1,.33,.42,'x',14);
 for(const x of [-.76,-.62,-.48])cyl(body,blue,x,.62,-.1,.35,.05,'x',14);
 for(const z of [-.4,-.1,.2])cyl(body,steel,.1,1.2,z,.11,.16,'y',8);
 pipe(body,copper,.045,[[.1,1.27,-.4],[.42,1.36,-.42],[.7,1.22,-.44],[.74,.9,-.45]]);
 cyl(body,gun,.76,1.28,-.45,.12,1.3,'y',12);
 for(const y of [.9,1.4,1.86])cyl(body,steel,.76,y,-.45,.14,.05,'y',12);
 // Radiador frontal com dois ventiladores.
 box(body,dark,.3,.62,.42,.86,.7,.1);
 for(const x of [.09,.51]){
  cyl(body,black,x,.64,.485,.2,.04,'z',14);
  move(x<.3?'ventilador-esquerdo':'ventilador-direito',[x,.64,.53],a=>fan(a,.18));
 }
 for(let j=-3;j<=3;j++)box(fine,steel,.3,.62+j*.09,.476,.86,.012,.012);
 // Bocas de combustível: fundo e laterais, nunca a frente.
 for(const s of [-1,1])for(const [x,z,a] of [[s*.5,-.86,0],[-.86,s*.5,1],[.86,s*.5,1]]){
  const w=a?.12:.42,d=a?.42:.12;
  box(body,gold,x,.33,z,w,.34,d);
  box(body,black,x+(a?Math.sign(x)*.062:0),.33,z-(a?0:.062),a?.01:.32,.22,a?.32:.01);
 }
 slab(body,blue,-.5,.42,.62,.5,.5,.3,.02);
 box(body,dark,-.5,.45,.775,.42,.36,.016);
 box(signal,ice,-.5,.55,.788,.28,.05,.012);
 for(let j=0;j<4;j++)cyl(fine,j===1?copper:steel,-.65+j*.1,.4,.79,.026,.02,'z',8);
 for(let i=-4;i<=4;i++)box(fine,gold,i*.18,.157,.92,.07,.055,.01,-.42);
 move('volante',[-.88,.62,-.1],a=>{
  cyl(a,gun,0,0,0,.29,.07,'x',16);cyl(a,steel,0,0,0,.08,.13,'x',8);
  for(let j=0;j<4;j++)coalParts.add(a,new T.BoxGeometry(.085,.42,.06).rotateX(j*Math.PI/4),blue);
 });
 move('tampa-do-escape',[.76,1.95,-.58],a=>{
  cyl(a,steel,0,.012,.13,.135,.024,'y',12);cyl(a,gun,0,0,0,.022,.16,'x',6);
 });
}
function advbattery(body,fine,signal,move){
 plinth(body,fine,1.9,1.8);
 slab(body,dark,0,.7,0,1.74,1.1,1.5,.04);
 for(const x of [-.64,-.215,.215,.64]){
  slab(body,ivory,x,.7,0,.4,1.06,1.58,.03);
  slab(body,blue,x,1.21,0,.41,.12,1.59,.022);
  box(body,black,x,.72,.795,.25,.74,.022);
  box(signal,ice,x,.315,.812,.17,.63,.012);
  for(let j=1;j<9;j++)face(fine,dark,x,.415+j*.07,.822,.21,.014);
  for(const s of [-1,1]){
   cyl(body,black,x,1.3,s*.56,.085,.07,'y',8);
   cyl(body,s===1?copper:steel,x,1.35,s*.56,.055,.06,'y',8);
  }
  box(fine,gun,x,.66,-.795,.28,.5,.016);
 }
 for(const s of [-1,1]){
  box(body,s===1?copper:steel,0,1.38,s*.56,1.5,.05,.09);
  box(body,blue,s*.885,.66,0,.05,.9,1.3);
  for(let j=-5;j<=5;j++)face(fine,steel,s*.915,.66,j*.1,.03,.6,'x');
  cyl(body,black,s*.42,1.3,0,.25,.05,'y',14);
  move(s<0?'ventilador-esquerdo':'ventilador-direito',[s*.42,1.345,0],a=>fan(a,.22),[-Math.PI/2,0,0]);
 }
 slab(body,gun,0,1.36,.28,.26,.16,.2,.015);
 move('disjuntor',[0,1.46,.28],handle);
 for(let i=-4;i<=4;i++)box(fine,gold,i*.18,.157,.875,.07,.055,.01,-.42);
}
// À distância, conservar a silhueta, o visor e os pontos de conexão.
function silhouette(type){
 const a=[];
 if(stationModels[type])stationSilhouette(type,a);
 else if(storageModels[type])storageSilhouette(type,a);
 else if(type==='pole'){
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
 }else if(type==='steelpole'){
  box(a,blue,0,.12,0,.78,.24,.78);
  cyl(a,ivory,0,1.35,0,.31,2.4,'y',4,.09);
  box(a,gun,0,2.56,0,1.02,.09,.13);box(a,blue,0,2.1,0,.7,.07,.11);
  box(a,blue,0,.78,.24,.28,.4,.13);
  for(const x of [-.4,.4])box(a,ivory,x,2.69,0,.13,.21,.13);
 }else if(type==='substation'){
  box(a,dark,0,.08,0,1.88,.16,1.88);
  box(a,ivory,0,.6,-.16,.92,.84,.74);box(a,gun,0,.6,-.16,1.58,.74,.66);
  box(a,blue,0,1.05,-.16,.98,.09,.8);box(a,blue,0,1.32,-.42,.66,.22,.22);
  box(a,blue,0,.5,.67,1.24,.62,.3);box(a,dark,0,.52,.825,1.12,.5,.016);
  box(a,gun,0,2.07,0,1.84,.1,.13);
  for(const s of [-1,1]){box(a,steel,s*.86,1.1,0,.08,1.95,.08);box(a,ivory,s*.4,2.23,0,.13,.22,.13);}
 }else if(type==='advgenerator'){
  box(a,dark,0,.08,0,1.9,.16,1.9);
  box(a,ivory,.1,.62,-.1,1.12,.84,.96);box(a,blue,.1,1.08,-.1,1.18,.1,1.02);
  box(a,gun,-.62,.62,-.1,.42,.62,.62);box(a,gun,.76,1.28,-.45,.23,1.3,.23);
  box(a,dark,.3,.62,.42,.86,.7,.12);box(a,blue,-.5,.42,.62,.5,.5,.3);
  for(const s of [-1,1])for(const [x,z,w,d] of [[s*.5,-.86,.42,.12],[-.86,s*.5,.12,.42],[.86,s*.5,.12,.42]])box(a,gold,x,.33,z,w,.34,d);
 }else if(type==='advbattery'){
  box(a,dark,0,.08,0,1.9,.16,1.8);
  box(a,ivory,0,.7,0,1.7,1.06,1.58);box(a,blue,0,1.21,0,1.7,.12,1.59);
  for(const x of [-.64,-.215,.215,.64])box(a,black,x,.72,.797,.25,.74,.022);
  for(const s of [-1,1])box(a,s>0?copper:steel,0,1.35,s*.56,1.5,.1,.09);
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
 const body=[],fine=[],signal=[],moving=[];
 ({solar,battery,pole,steelpole,substation,advgenerator,advbattery,...stationModels,...storageModels})[type](body,fine,signal,(name,pivot,draw,rotation,parent)=>{
  const parts=[];draw(parts);
  const geometry=bake(parts);geometry.computeBoundingBox();
  // De longe basta o volume da peça.
  const size=geometry.boundingBox.getSize(new T.Vector3()),c=geometry.boundingBox.getCenter(new T.Vector3()),low=[];
  box(low,gun,c.x,c.y,c.z,size.x,size.y,size.z);levels.set(geometry,bake(low));
  moving.push({name,pivot,rotation,geometry,parent});
 });
 const far=silhouette(type),near=bake([...body,...fine]);
 levels.set(near,far);
 const lens=[];
 if(type==='pole')box(lens,ivory,0,1.51,.39,.193,.024,.173);
 return {near,far,indicator:bake(signal),moving,lens:lens.length?bake(lens):null};
}
// Altura dos visores de carga; o preenchimento é a escala vertical do visor.
const gauges={battery:.293,advbattery:.35,...storageGauges};
const wide=['substation','advgenerator','advbattery',...Object.keys(stationModels),...Object.keys(storageModels)];
// Buchas dos cabos aéreos em relação à célula de origem. Estes modelos não giram com a direção.
export const wireAnchors={pole:{x:.28,y:1.84,center:0},steelpole:{x:.4,y:2.79,center:0},substation:{x:.4,y:2.33,center:.5}};
// a.moving: grupos nomeados, com pivô próprio. parent: peça a que está articulado, já criada. Quem vier a animá-los deve listá-los em a.arms,
// para batchStaticMachines não os juntar às malhas estáticas.
export function makeGridHardware(machine,index,preview){
 const base=machine.type;
 if(!cache.has(base))cache.set(base,build(base));
 const kit=cache.get(base),root=new T.Group(),body=new T.Mesh(kit.near,enamel);
 // A raiz fica na célula de origem; o conjunto 2 × 2 gira em torno do próprio centro.
 const mount=wide.includes(base)?new T.Group():root;
 if(mount!==root){mount.position.set(.5,0,.5);root.add(mount);}
 if(!wireAnchors[base])mount.rotation.y=(1-(machine.dir||0))*Math.PI/2;
 const led=new T.Mesh(kit.indicator,live);
 if(gauges[base])led.position.y=gauges[base];
 mount.add(body,led);
 if(kit.lens)root.add(new T.Mesh(kit.lens,poleLampLens));
 const parts=new Map(),moving=kit.moving.map(({name,pivot,rotation,geometry,parent})=>{
  const g=new T.Group();g.name=name;g.position.set(...pivot);if(rotation)g.rotation.set(...rotation);
  g.add(new T.Mesh(geometry,enamel));(parts.get(parent)??mount).add(g);parts.set(name,g);return g;
 });
 const a={type:'industrial',base,root,machine,index,body,led,moving,gridKit:kit,fx:[]};
 if(preview&&gauges[base])led.scale.y=.75;
 return a;
}
export function updateGridHardware(a,capacity,camera){
 const {machine:m,gridKit:kit,body,led}=a;
 // As peças instanciadas por setor trocam de nível em updateBeltDetail.
 if(body.parent){
  const d=camera.position.distanceToSquared(a.root.position);
  const near=d<20*20;
  if(near||d>24*24){
   body.geometry=near?kit.near:kit.far;
   for(const [n,g] of a.moving.entries()){const mesh=g.children[0],full=kit.moving[n].geometry;if(mesh?.isMesh)mesh.geometry=near?full:levels.get(full);}
  }
 }
 if(gauges[m.type]){
  const charge=T.MathUtils.clamp(isDepot(m)?depotUsed(m)/depots[m.type].capacity:m.charge/capacity,0,1);
  led.visible=charge>0;
  led.scale.y=charge;
 }else led.material=m.status==='Gerando energia'||m.status==='Conectado'||stationModels[m.type]&&m.electricOn?live:idle;
}
