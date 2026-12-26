// Modelos do armazenamento: silo, reservatório industrial e comportas das portas. O nível guardado é
// um visor escalado; os itens nunca são desenhados um a um. Peças móveis têm malha e pivô próprios,
// prontas para animação futura.
import * as T from 'three';
import {coalParts} from './coal-miner-001.js?v=002';
const {box,slab,cyl,pipe,bake}=coalParts;
const ivory=0xe7e7d9,blue=0x4058b5,gun=0x465162,dark=0x232935,steel=0xbdcad6,copper=0xe47a39,ice=0x49edff,gold=0xffad35;

function base(body,fine){
 slab(body,dark,0,.062,0,1.9,.116,1.9,.022);slab(body,gun,0,.132,0,1.86,.055,1.86,.012);
 for(const x of [-1,1])for(const z of [-1,1]){box(body,blue,x*.86,.117,z*.86,.13,.093,.13);cyl(fine,steel,x*.86,.175,z*.86,.028,.024,'y',6);}
}
const wheel=(a,r)=>{cyl(a,copper,0,0,0,r,.028,'z',12);cyl(a,dark,0,0,.004,r*.72,.03,'z',12);box(a,copper,0,0,.008,r*1.7,.03,.03);box(a,copper,0,0,.008,.03,r*1.7,.03);cyl(a,steel,0,0,-.04,.022,.1,'z',6);};
export const storageModels={
 silo(body,fine,signal,move){
  base(body,fine);
  // Corpo cilíndrico sobre quatro pernas, com funil de descarga.
  for(const x of [-1,1])for(const z of [-1,1])box(body,gun,x*.56,.42,z*.56,.09,.56,.09);
  cyl(body,steel,0,.5,0,.2,.4,'y',14,.74);
  cyl(body,ivory,0,1.36,0,.78,1.34,'y',18);
  for(const y of [.72,1.14,1.58,2.01])cyl(body,blue,0,y,0,.8,.055,'y',18);
  cyl(body,steel,0,2.16,0,.8,.28,'y',18,.24);cyl(body,gun,0,2.33,0,.2,.09,'y',12);
  // Escada lateral e tubulação de carga.
  for(const s of [-.1,.1])box(fine,steel,.82,1.3,s,.03,1.7,.03);
  for(let n=0;n<8;n++)box(fine,steel,.82,.56+n*.21,0,.03,.025,.2);
  pipe(body,gun,.055,[[-.86,.3,-.4],[-.88,1.5,-.4],[-.8,2.24,-.3],[-.2,2.38,-.06]]);
  box(body,dark,0,1.36,.775,.2,1.16,.05);box(signal,ice,0,.55,.805,.12,1.1,.012);
  for(let n=1;n<6;n++)box(fine,gold,.09,.8+n*.18,.806,.05,.012,.012);
  move('tampa-de-carga',[0,2.39,-.17],a=>{cyl(a,blue,0,.02,.17,.2,.04,'y',12);cyl(a,steel,0,0,0,.022,.2,'x',6);});
  move('gaveta-de-descarga',[0,.29,0],a=>{box(a,copper,0,0,.06,.36,.035,.42);box(a,steel,0,0,.29,.2,.05,.05);});
  move('volante-da-gaveta',[.3,.36,.34],a=>wheel(a,.1));
 },
 industrialtank(body,fine,signal,move){
  base(body,fine);
  cyl(body,ivory,0,.94,0,.8,1.44,'y',20);
  for(const y of [.24,.72,1.2,1.65])cyl(body,blue,0,y,0,.82,.06,'y',20);
  cyl(body,steel,0,1.74,0,.8,.16,'y',20,.5);cyl(body,gun,0,1.85,0,.24,.08,'y',12);
  // Bocais nas oito faces: qualquer lado aceita tubo.
  for(const s of [-1,1])for(const t of [-.5,.5]){cyl(body,steel,t,.32,s*.84,.11,.22,'z',10);cyl(body,gun,t,.32,s*.94,.15,.04,'z',10);cyl(body,steel,s*.84,.32,t,.11,.22,'x',10);cyl(body,gun,s*.94,.32,t,.15,.04,'x',10);}
  box(body,dark,0,1.02,.795,.18,1.06,.05);box(signal,ice,0,.5,.825,.1,1,.012);
  for(let n=1;n<6;n++)box(fine,gold,.085,.52+n*.17,.826,.05,.012,.012);
  for(const s of [-.1,.1])box(fine,steel,-.84,1.05,s,.03,1.5,.03);
  for(let n=0;n<7;n++)box(fine,steel,-.84,.45+n*.2,0,.03,.025,.2);
  pipe(body,copper,.045,[[.5,1.82,-.2],[.74,1.86,-.3],[.86,1.5,-.34],[.86,.3,-.3]]);
  move('escotilha',[0,1.9,-.2],a=>{cyl(a,blue,0,.02,.2,.22,.045,'y',12);cyl(a,steel,0,0,0,.022,.2,'x',6);});
  move('valvula-de-dreno',[.34,.5,.86],a=>wheel(a,.11));
  move('valvula-de-alivio',[-.3,1.87,.2],a=>{cyl(a,copper,0,.07,0,.05,.14,'y',8);box(a,steel,.08,.13,0,.2,.03,.03);});
 },
};
export function storageSilhouette(type,a){
 box(a,dark,0,.08,0,1.9,.16,1.9);
 if(type==='silo'){cyl(a,steel,0,.45,0,.25,.5,'y',8,.74);cyl(a,ivory,0,1.36,0,.79,1.34,'y',10);cyl(a,steel,0,2.18,0,.8,.32,'y',10,.24);box(a,dark,0,1.36,.775,.2,1.16,.05);return;}
 cyl(a,ivory,0,.94,0,.81,1.44,'y',10);cyl(a,steel,0,1.76,0,.8,.2,'y',10,.5);box(a,dark,0,1.02,.795,.18,1.06,.05);
}
// Altura da base do visor de cada modelo; o preenchimento é a escala vertical.
export const storageGauges={silo:.81,industrialtank:.52};

// Comportas: moldura com seta (entrada azul, saída âmbar, fechada cinza) e folha separada, com pivô
// no topo. Geometria e material são compartilhados por todas as portas do mapa.
const gateMaterial=new T.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.5});
const gates=new Map();
function gate(mode){
 if(!gates.has(mode)){
  const frame=[],leaf=[],tint={in:0x55b9ff,out:0xffa92e,off:0x7b858c}[mode];
  for(const s of [-1,1])box(frame,gun,s*.27,.32,0,.06,.4,.1);
  box(frame,tint,0,.53,0,.6,.07,.12);
  if(mode==='off')box(frame,tint,0,.575,.03,.3,.02,.05);
  else{const s=mode==='out'?1:-1;coalParts.add(frame,new T.ConeGeometry(.11,.17,3).rotateX(s*Math.PI/2).translate(0,.6,s*.03),tint);}
  // Folha aberta nas portas em uso e baixada nas fechadas.
  box(leaf,mode==='off'?0x9b4a3f:steel,0,mode==='off'?-.17:-.045,0,.48,mode==='off'?.34:.09,.03);
  gates.set(mode,[bake(frame),bake(leaf)]);
 }
 return gates.get(mode);
}
const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
// ports: {x,z,d,mode,p} em relação à célula de origem.
export function makeDepotGates(ports){
 const root=new T.Group();root.name='comportas';
 for(const q of ports){
  const [frame,leaf]=gate(q.mode),g=new T.Group(),slide=new T.Group();
  g.position.set(q.x+DIRS[q.d][0]*.47,0,q.z+DIRS[q.d][1]*.47);g.rotation.y=Math.atan2(DIRS[q.d][0],DIRS[q.d][1]);
  slide.name='comporta-'+(q.p+1);slide.position.set(0,.49,.02);slide.add(new T.Mesh(leaf,gateMaterial));
  g.add(new T.Mesh(frame,gateMaterial),slide);root.add(g);
 }
 return root;
}
