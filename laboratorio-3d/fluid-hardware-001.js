// Equipamentos de processo. +Z é a frente local, conexões em coordenadas da grade.
import * as T from 'three';
import {coalParts} from './coal-miner-001.js?v=002';
const {box,slab,cyl,pipe,bake}=coalParts;
const ivory=0xe5e6da,navy=0x254862,teal=0x138a95,dark=0x222f3a,jet=0x101820,
 steel=0xaabcc7,copper=0xd8793c,gold=0xffb429,red=0xd44532,ice=0x53d9ff;
const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.44,roughness:.47});
const cache=new Map(),levels=new WeakMap();
export const fluidFar=g=>levels.get(g);
const signs=[-1,1],dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function mesh(g,kind,x=0,y=0,z=0){
 const o=new T.Mesh(g,enamel);o.position.set(x,y,z);
 if(kind)o.name='fx:'+kind;
 return o;
}
function base(a,f,w=.95){
 slab(a,dark,0,.072,0,w,.135,w,.026);
 box(a,navy,0,.155,0,w-.07,.048,w-.07);
 for(const s of signs)for(const j of signs){
  const x=s*(w/2-.075),z=j*(w/2-.075);
  box(a,teal,x,.154,z,.144,.072,.144);
  cyl(f,steel,x,.2,z,.024,.024,'y',6);
 }
}
function dial(f,x,y,z){
 cyl(f,jet,x,y,z,.086,.055,'z',12);
 cyl(f,ivory,x,y,z+.031,.071,.012,'z',12);
 box(f,red,x+.015,y+.019,z+.042,.012,.063,.009,-.68);
 cyl(f,navy,x,y,z+.044,.013,.012,'z',6);
}
function wheel(a,x,y,z,r){
 const n=8;
 for(let i=0;i<n;i++){
  const q=i*Math.PI/4;
  box(a,red,x+r*Math.sin(q),y+r*Math.cos(q),z,r*.86,r*.19,r*.24,-q);
 }
 for(const q of [0,Math.PI/2])box(a,red,x,y,z,r*2,r*.14,r*.18,q);
 cyl(a,steel,x,y,z,r*.25,r*.38,'z',6);
}
function rotor(fx,x,y,z,r,speed,axis='y'){
 const a=[];
 cyl(a,jet,0,0,0,r,.045,'y',12);
 for(let i=0;i<6;i++){
  const q=i*Math.PI/3;
  box(a,i===0?gold:steel,0,.029,0,r*.26,.027,r*.72);
  a.at(-1).rotateY(q).translate(r*.51*Math.sin(q),0,r*.51*Math.cos(q));
 }
 cyl(a,teal,0,.04,0,r*.31,.052,'y',8);
 const g=bake(a);if(axis==='x')g.rotateZ(-Math.PI/2);
 fx.push(mesh(g,'spin:'+axis+':'+speed,x,y,z));
}
function strut(a,c,x,y,z,Y,Z,w){
 box(a,c,x,(y+Y)/2,(z+Z)/2,w,Math.hypot(Y-y,Z-z),w);
 a.at(-1).translate(0,-(y+Y)/2,-(z+Z)/2).rotateX(Math.atan2(Z-z,Y-y)).translate(0,(y+Y)/2,(z+Z)/2);
}
function pumpjack(a,f,fx){
 base(a,f,1.926);
 const beam=[],crank=[],links=[],stem=[];
 // Cavalete duplo, mancais e caixa redutora.
 for(const s of signs){
  const x=s*.222;
  box(a,steel,x,.217,0,.154,.087,1.61);
  for(const j of signs)strut(a,teal,x,.26,j*.367,1.65,0,.108);
  box(a,navy,x,1.571,0,.182,.179,.235);
  cyl(f,steel,x*1.47,1.63,0,.072,.036,'x',8);
  for(let j=0;j<4;j++)box(f,steel,x,.55+j*.228,0,.055,.041,.491-j*.104);
  // Manivela, massas excêntricas e duas bielas solidárias.
  cyl(crank,dark,s*.24,0,0,.224,.084,'x',12);
  box(crank,gold,s*.30,-.111,0,.048,.164,.361);
  cyl(crank,steel,s*.3,.155,0,.039,.155,'x',8);
  box(links,ivory,s*.345,.48,0,.048,.96,.062);
  for(const h of [0,.96])cyl(links,copper,s*.345,h,0,.057,.076,'x',8);
  box(beam,teal,0,s*.084,.027,.233,.047,1.42);
 }
 slab(a,navy,0,.46,-.61,.426,.536,.484,.032);
 cyl(a,steel,0,.67,-.61,.081,.673,'x');
 cyl(a,dark,0,1.63,0,.103,.63,'x');
 box(beam,ivory,0,0,.027,.097,.139,1.39);
 cyl(beam,navy,0,0,-.61,.067,.733,'x');
 // Cabeça curva, com a face de contato centrada no pivô do balancim.
 for(let i=-3;i<=2;i++){
  const q=i*.144;
  box(beam,gold,0,0,0,.298,.118,.17);
  beam.at(-1).rotateX(q).translate(0,-.746*Math.sin(q),.746*Math.cos(q));
 }
 for(const s of signs){
  cyl(beam,dark,s*.153,.003,.718,.071,.025,'x');
  cyl(beam,steel,s*.175,.003,.718,.033,.022,'x',6);
 }
 cyl(stem,steel,0,-.513,0,.034,1.136);
 box(stem,navy,0,-.06,0,.231,.082,.086);
 for(const [r,h,y,c] of [[.152,.35,.35,navy],[.165,.063,.524,teal],[.093,.29,.68,steel],[.128,.067,.81,navy]])cyl(a,c,0,y,.829,r,h);
 pipe(f,copper,.047,[[0,.45,.785],[-.32,.426,.765],[-.50,.32,.72],[-.50,.252,.85]]);
 pipe(f,copper,.047,[[0,.45,.785],[.32,.426,.765],[.50,.32,.72],[.50,.252,.85]]);
 for(const s of signs)cyl(f,navy,s*.50,.334,.748,.087,.094,'z');
 // Coletor simétrico para a saída de petróleo nas quatro orientações.
 cyl(a,navy,0,.26,.748,.062,1.01,'x',8);
 for(const s of signs){
  box(f,steel,s*.774,.213,.326,.045,.062,.862);
  for(let j=-2;j<=2;j++)box(f,navy,s*.774,.252,.348+j*.158,.218,.026,.077);
 }
 slab(a,ivory,.658,.483,-.43,.37,.586,.73,.032);
 slab(a,teal,.658,.785,-.43,.385,.088,.752,.016);
 for(let j=-3;j<=3;j++)box(f,navy,.658,.836,-.43+j*.079,.292,.03,.034);
 dial(f,.658,.574,-.041);
 box(a,jet,.658,.36,-.053,.285,.119,.039);
 cyl(a,dark,-.641,.443,-.32,.221,.66,'z',12);
 for(const z of [-.593,-.044])cyl(a,teal,-.641,.443,z,.244,.079,'z',12);
 for(let j=0;j<6;j++)box(f,gold,-.72+j*.107,.091,.966,.049,.078,.009,-.46);
 fx.push(mesh(bake(beam),'rock',0,1.63,0),mesh(bake(crank),'crank',0,.67,-.61),
  mesh(bake(links),'pitman',0,.825,-.61),mesh(bake(stem),'pumprod',0,1.63,.832));
}
function line(a,f,fx,t,links,role,d){
 const buried=t==='underpipe',accent=buried&&role==='in'?gold:teal;
 if(buried)slab(a,dark,0,.064,0,.635,.12,.635,.024);
 else box(a,navy,0,.067,0,.305,.13,.305);
 cyl(a,navy,0,.229,0,.16,.255,'y',8);
 cyl(a,accent,0,.369,0,.18,.069,'y',8);
 cyl(a,jet,0,.412,0,.118,.022,'y',8);
 for(const side of buried?[role==='out'?d:(d+2)%4]:links){
  const [x,z]=dirs[side],axis=x?'x':'z';
  cyl(a,steel,x*.25,.25,z*.25,.115,.50,axis,8);
  cyl(a,navy,x*.446,.25,z*.446,.152,.07,axis,8);
  cyl(f,accent,x*.414,.25,z*.414,.156,.026,axis,8);
  box(f,dark,x*.306,.073,z*.306,x?.082:.271,.146,x?.271:.082);
 }
 if(buried){
  const q=[Math.PI/2,0,-Math.PI/2,Math.PI][d];
  for(const s of signs){
   box(f,accent,0,.143,0,.083,.048,.525);
   f.at(-1).translate(s*.246,0,0).rotateY(q);
  }
 }
 const lens=[];cyl(lens,ice,0,0,0,.093,.022,'y',8);
 fx.push(mesh(bake(lens),'flow',0,.43,0));
}
function vessel(a,f,x,z,r,h,c){
 const top=.19+h;
 cyl(a,ivory,x,.19+h*.5,z,r,h,'y',12);
 for(const y of [.254,top-.068])cyl(a,c,x,y,z,r+.016,.097,'y',12);
 cyl(a,navy,x,top+.019,z,r+.018,.058,'y',12);
 cyl(a,steel,x,top+.09,z,r*.96,.097,'y',12,r*.7);
 for(let i=0;i<8;i++){
  const q=i*Math.PI/4;
  cyl(f,steel,x+r*Math.sin(q),top+.05,z+r*Math.cos(q),.014,.024,'y',6);
 }
}
function process(a,f,fx,t){
 base(a,f);
 if(t==='tank'){
  vessel(a,f,0,0,.353,1.01,teal);
  cyl(a,navy,0,1.367,0,.149,.07);
  cyl(f,steel,0,1.408,0,.106,.025);
  box(a,navy,0,.763,.354,.217,.755,.074);
  box(a,jet,0,.763,.395,.145,.672,.014);
  for(let i=0;i<=8;i++)box(f,ivory,.078,.444+i*.08,.408,i%2?.033:.054,.011,.013);
  for(const z of [-.101,.101])box(f,navy,.39,.79,z,.025,1.033,.028);
  for(let i=0;i<7;i++)box(f,steel,.393,.396+i*.142,0,.033,.023,.233);
  dial(f,-.207,.984,.316);
  const gauge=new T.Mesh(new T.BoxGeometry(1,1,1),enamel);
  gauge.name='fx:fill';gauge.scale.set(.096,.64,.018);gauge.position.set(-.012,.764,.411);fx.push(gauge);
 }else if(t==='refinery'){
  vessel(a,f,-.231,0,.187,1.391,teal);
  vessel(a,f,.218,-.148,.15,.918,navy);
  for(const y of [.591,.947,1.3]){
   cyl(a,navy,-.231,y,0,.209,.054,'y',12);
   cyl(f,copper,-.231,y+.04,0,.20,.024,'y',12);
  }
  for(const y of [.55,.866])cyl(a,teal,.218,y,-.148,.16,.056);
  pipe(a,copper,.039,[[-.172,1.62,0],[-.12,1.812,0],[.208,1.812,-.147],[.218,1.51,-.148],[.218,1.19,-.148]]);
  pipe(f,copper,.029,[[-.231,1.33,.156],[-.141,1.264,.269],[.025,1.26,.269],[.041,.61,.269],[.201,.486,.27]]);
  for(const x of [-.322,-.159])box(f,navy,x,.914,.21,.021,1.391,.025);
  for(let i=0;i<10;i++)box(f,steel,-.24,.331+i*.13,.216,.186,.023,.029);
  slab(a,teal,.232,.391,.236,.342,.389,.362,.022);
  rotor(fx,.232,.606,.236,.148,4);dial(f,.222,.455,.423);
 }else if(t==='reactor'){
  vessel(a,f,0,0,.291,.797,teal);
  for(let j=0;j<5;j++)cyl(f,copper,0,.508+j*.078,0,.316,.048,'y',12);
  cyl(a,navy,0,1.198,0,.175,.172);
  rotor(fx,0,1.297,0,.148,4);
  for(const x of [-.374,.374]){
   cyl(a,teal,x,.61,0,.065,.812);
   pipe(f,steel,.034,[[x,.928,0],[x,1.147,0],[x*.44,1.149,0],[x*.44,1.049,0]]);
  }
  box(a,navy,0,.705,.325,.29,.397,.103);
  dial(f,0,.793,.388);
 }else if(t==='hydrogenfurnace'){
  vessel(a,f,0,0,.306,1.169,navy);
  for(const y of [.486,.882,1.204])cyl(a,teal,0,y,0,.329,.079,'y',12);
  cyl(a,dark,0,1.54,0,.23,.097);
  cyl(a,steel,0,1.642,0,.138,.139,'y',12,.249);
  cyl(a,jet,0,1.712,0,.205,.012);
  for(const s of signs){
   cyl(a,navy,s*.38,.831,0,.071,1.219);
   pipe(f,ice,.028,[[s*.38,1.361,0],[s*.38,1.51,0],[s*.282,1.534,0],[s*.167,1.535,0]]);
   for(const y of [.481,.942,1.317])cyl(f,copper,s*.38,y,0,.083,.072);
  }
  box(a,navy,0,.628,.307,.357,.299,.087);
  for(let j=-2;j<=2;j++)box(f,jet,j*.056,.627,.374,.015,.194,.013);
 }else if(t==='electrolyzer'){
  slab(a,navy,0,.509,0,.82,.59,.634,.026);
  for(let i=-4;i<=4;i++)box(a,i%2?teal:steel,i*.084,.552,0,.054,.537,.713);
  for(const y of [.391,.755])cyl(f,copper,0,y,.36,.024,.82,'x',8);
  for(const s of signs){
   const x=s*.214,c=s===1?ice:teal;
   cyl(a,ivory,x,1.015,0,.135,.428);
   for(const y of [.875,1.184])cyl(a,c,x,y,0,.15,.067);
   cyl(a,navy,x,1.255,0,.082,.073);
   pipe(f,c,.031,[[x,1.28,0],[x,1.407,0],[x*1.8,1.372,0],[x*1.87,.71,0],[x*1.51,.521,0]]);
   dial(f,x,.568,.373);
  }
 }else if(t==='pump'){
  cyl(a,teal,-.11,.425,0,.222,.561,'x',12);
  for(let j=0;j<6;j++)cyl(f,navy,-.32+j*.062,.425,0,.237,.032,'x',12);
  cyl(a,ivory,.177,.425,0,.277,.214,'x',12);
  cyl(a,navy,.286,.425,0,.244,.067,'x',12);
  rotor(fx,.336,.425,0,.198,6,'x');
  slab(a,ivory,-.145,.71,0,.384,.163,.315,.02);
  for(let j=-2;j<=2;j++)box(f,navy,-.145+j*.057,.8,0,.023,.028,.218);
  pipe(a,teal,.071,[[.177,.46,.169],[.17,.45,.326],[0,.381,.34],[0,.248,.343]]);
  dial(f,-.217,.494,.254);
 }else if(t==='vent'){
  cyl(a,navy,0,.398,0,.231,.407);
  cyl(a,steel,0,.911,0,.119,.77);
  for(const y of [.616,1.17,1.31])cyl(a,teal,0,y,0,.166,.08);
  cyl(a,navy,0,1.36,0,.204,.097,'y',12,.23);
  cyl(a,jet,0,1.411,0,.182,.012);
  cyl(a,steel,0,.714,.194,.048,.306,'z');
  const handle=[];wheel(handle,0,0,0,.169);
  fx.push(mesh(bake(handle),'valve',0,.714,.352));
  dial(f,0,1.042,.116);
 }
}
export function addHardware(body,t,links,role,d){
 const lineType=t==='pipe'||t==='underpipe';
 const key=t==='pipe'?t+links.join(''):t==='underpipe'?t+role+d:t;
 if(!cache.has(key)){
  const a=[],f=[],fx=[];
  if(t==='oilrig')pumpjack(a,f,fx);
  else if(lineType)line(a,f,fx,t,links,role,d);
  else process(a,f,fx,t);
  const far=bake(a),near=f.length?bake([far.clone(),...f]):far;
  if(near!==far)levels.set(near,far);
  cache.set(key,[mesh(near),...fx]);
 }
 for(const o of cache.get(key))body.add(o.clone());
}

// Solução no plano YZ: interseção do círculo do balancim com o da biela.
export function moveJack(a,phase){
 const {rock,crank,pitman,pumprod}=a.jack;
 const z=-.61+.155*Math.sin(phase),y=.67+.155*Math.cos(phase);
 const dy=y-1.63,r=Math.hypot(z,dy);
 const angle=Math.atan2(dy,-z)+Math.acos((.61*.61+r*r-.96*.96)/(2*.61*r));
 crank.rotation.x=phase;
 rock.rotation.x=angle;
 pitman.position.set(0,y,z);
 pitman.rotation.x=Math.atan2(-.61*Math.cos(angle)-z,.61*Math.sin(angle)-dy);
 pumprod.position.y=1.63-.832*angle;
}
