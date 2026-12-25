// Estações de manutenção MK1, MK2 e MK3, 2 × 2. Eixo local +Z na frente; as entradas de kits ficam nos
// outros três lados. Peças móveis em grupos próprios e encadeados (coluna → braço → garra), com o
// pivô na articulação. Ainda não são animadas.
import {coalParts} from './coal-miner-001.js?v=002';
const {box,slab,cyl,pipe}=coalParts;
const ivory=0xe7e7d9,blue=0x4058b5,gun=0x465162,dark=0x232935,black=0x10151f,steel=0xbdcad6,copper=0xe47a39,ice=0x49edff,gold=0xffad35;
const PI=Math.PI;

function base(body,fine){
 slab(body,dark,0,.062,0,1.9,.116,1.9,.022);slab(body,gun,0,.132,0,1.865,.055,1.865,.012);
 for(const x of [-.9,.9])for(const z of [-.9,.9])box(body,blue,x*.99,.117,z*.99,.11,.093,.11);
 // Bocas de abastecimento: fundo e laterais, com seta para dentro. Nunca a frente.
 for(const s of [-1,1])for(const side of [0,1,2]){
  const deep=side===0,q=side===1?-1:1,x=deep?s*.5:q*.86,z=deep?-.86:s*.5;
  box(body,gold,x,.33,z,deep?.46:.14,.34,deep?.14:.46);
  box(body,black,deep?x:x+q*.072,.33,deep?z-.072:z,deep?.35:.01,.23,deep?.01:.35);
  const a=[];
  box(a,gold,-.045,0,0,.15,.012,.045);
  fine.push(...a.map(g=>g.rotateY(deep?-PI/2:q<0?0:PI).translate(deep?x:x-q*.2,.172,deep?z+.2:z)));
  for(const t of [-1,1]){const b=[];box(b,gold,0,0,0,.1,.012,.04);
   fine.push(...b.map(g=>g.rotateY(t*.8).translate(.035,0,t*.032).rotateY(deep?-PI/2:q<0?0:PI).translate(deep?x:x-q*.2,.172,deep?z+.2:z)));}
 }
 for(let i=-4;i<=4;i++)box(fine,gold,i*.18,.157,.92,.07,.055,.01,-.42);
}
// Armário de kits com três gavetas nas cores das categorias.
function cabinet(body,fine,x,z,w=.62,h=.72){
 slab(body,ivory,x,.16+h/2,z,w,h,.44,.03);slab(body,blue,x,.19+h,z,w+.05,.08,.49,.018);
 for(const [n,c] of [0xd8a33c,0x4b8fd0,0x8c6fd6].entries()){
  const y=.31+n*h*.29;box(body,dark,x,y,z+.223,w-.1,h*.23,.012);box(fine,c,x,y,z+.232,w-.2,h*.13,.01);box(fine,steel,x,y+h*.045,z+.245,.16,.018,.018);
 }
}
function console_(body,fine,signal,x){
 slab(body,blue,x,.42,.64,.46,.52,.24,.02);box(body,dark,x,.5,.766,.38,.3,.014);
 box(signal,ice,x,.57,.778,.26,.05,.012);for(let j=0;j<3;j++)box(fine,j?steel:copper,x-.1+j*.1,.44,.778,.05,.05,.012);
}
// Braço articulado: a coluna gira em Y; o braço e a garra articulam em X.
function robot(move,id,[x,y,z],turn,size=1){
 const s=size,name=n=>n+'-'+id;
 move(name('coluna'),[x,y,z],a=>{cyl(a,gun,0,.05*s,0,.17*s,.1*s,'y',12);cyl(a,ivory,0,.17*s,0,.115*s,.2*s,'y',10);box(a,blue,0,.3*s,0,.2*s,.14*s,.16*s);},[0,turn,0]);
 move(name('braco'),[0,.34*s,0],a=>{cyl(a,copper,0,0,0,.075*s,.26*s,'x',10);box(a,ivory,0,.24*s,0,.12*s,.44*s,.11*s);box(a,blue,0,.26*s,.06*s,.07*s,.3*s,.02*s);},[.45,0,0],name('coluna'));
 move(name('antebraco'),[0,.48*s,0],a=>{cyl(a,copper,0,0,0,.065*s,.22*s,'x',10);box(a,ivory,0,.18*s,0,.09*s,.34*s,.09*s);},[1.35,0,0],name('braco'));
 move(name('garra'),[0,.38*s,0],a=>{cyl(a,gun,0,0,0,.055*s,.07*s,'y',8);for(const q of [-1,1])box(a,steel,q*.045*s,.09*s,0,.022*s,.14*s,.05*s,q*-.2);},[.5,0,0],name('antebraco'));
}
export const stationModels={
 maintenance1(body,fine,signal,move){
  base(body,fine);cabinet(body,fine,-.34,-.38);console_(body,fine,signal,-.42);
  // Bancada de trabalho com morsa.
  slab(body,steel,.36,.46,-.42,.62,.07,.5,.014);for(const x of [.12,.6])for(const z of [-.6,-.24])box(body,gun,x,.3,z,.05,.28,.05);
  box(body,blue,.36,.53,-.42,.12,.08,.2);
  robot(move,'1',[.38,.16,.3],-.7);
  move('ventilador',[-.34,.965,-.38],a=>{cyl(a,steel,0,0,0,.045,.05,'y',8);for(let j=0;j<4;j++)a.push(...(()=>{const b=[];box(b,gold,.1,.01,0,.15,.012,.06);return b.map(g=>g.rotateY(j*PI/2));})());});
 },
 maintenance2(body,fine,signal,move){
  base(body,fine);cabinet(body,fine,-.42,-.42,.6,.86);cabinet(body,fine,.42,-.42,.6,.86);console_(body,fine,signal,0);
  // Pórtico com talha sobre a área de serviço.
  for(const x of [-.86,.86]){slab(body,blue,x,.78,.1,.11,1.26,.16,.012);box(body,gun,x,.22,.1,.17,.12,.26);}
  slab(body,ivory,0,1.45,.1,1.86,.13,.2,.016);box(fine,gold,0,1.45,.205,1.5,.045,.012);
  move('talha',[0,1.36,.1],a=>{box(a,gun,0,-.05,0,.26,.12,.22);cyl(a,steel,0,-.13,0,.05,.2,'x',8);});
  move('gancho',[0,-.14,0],a=>{cyl(a,black,0,-.12,0,.014,.24,'y',5);box(a,copper,0,-.27,0,.09,.07,.06);cyl(a,steel,0,-.33,0,.022,.07,'y',6);},undefined,'talha');
  robot(move,'esquerdo',[-.52,.16,.3],.7,.9);robot(move,'direito',[.52,.16,.3],-.7,.9);
 },
 maintenance3(body,fine,signal,move){
  base(body,fine);
  // Torre central de comando com anel rotativo e quatro braços.
  slab(body,ivory,0,.72,-.16,.78,1.1,.7,.05);slab(body,blue,0,1.3,-.16,.86,.09,.78,.02);
  for(const x of [-.25,.25])box(body,dark,x,.92,.196,.3,.34,.014);
  for(const x of [-.25,.25])box(signal,ice,x,1,.208,.2,.05,.012);
  for(const [n,c] of [0xd8a33c,0x4b8fd0,0x8c6fd6].entries())box(fine,c,-.22+n*.22,.52,.198,.16,.2,.014);
  for(const s of [-1,1]){cyl(body,gun,s*.6,.5,-.62,.15,.68,'y',12);cyl(body,copper,s*.6,.86,-.62,.12,.05,'y',12);pipe(body,steel,.028,[[s*.6,.9,-.62],[s*.55,1.08,-.5],[s*.38,1.12,-.36]]);}
  cyl(body,gun,0,1.42,-.16,.27,.16,'y',14);
  move('anel-giratorio',[0,1.52,-.16],a=>{cyl(a,blue,0,0,0,.33,.07,'y',18);box(a,gold,0,.055,0,.72,.045,.1);for(const s of [-1,1])box(a,gun,s*.36,-.02,0,.1,.13,.14);});
  move('antena',[0,.08,0],a=>{cyl(a,steel,0,.16,0,.02,.3,'y',6);cyl(a,ivory,0,.24,.05,.12,.03,'z',12,.05);},[-.35,0,0],'anel-giratorio');
  robot(move,'frente-esquerdo',[-.56,.16,.46],.8,.82);robot(move,'frente-direito',[.56,.16,.46],-.8,.82);
  robot(move,'fundo-esquerdo',[-.56,.16,-.08],1.6,.72);robot(move,'fundo-direito',[.56,.16,-.08],-1.6,.72);
 },
};
// Volumes principais, para a vista distante.
export function stationSilhouette(type,a){
 box(a,dark,0,.08,0,1.9,.16,1.9);
 for(const s of [-1,1])for(const [x,z,w,d] of [[s*.5,-.86,.46,.14],[-.86,s*.5,.14,.46],[.86,s*.5,.14,.46]])box(a,gold,x,.33,z,w,.34,d);
 if(type==='maintenance3'){box(a,ivory,0,.72,-.16,.78,1.1,.7);box(a,blue,0,1.3,-.16,.86,.09,.78);box(a,gun,0,1.42,-.16,.5,.16,.5);for(const s of [-1,1])box(a,gun,s*.6,.5,-.62,.27,.7,.27);return;}
 box(a,blue,type==='maintenance1'?-.42:0,.42,.64,.46,.52,.24);
 if(type==='maintenance1'){box(a,ivory,-.34,.52,-.38,.62,.72,.44);box(a,blue,-.34,.91,-.38,.67,.08,.49);box(a,steel,.36,.46,-.42,.62,.07,.5);return;}
 for(const s of [-1,1]){box(a,ivory,s*.42,.59,-.42,.6,.86,.44);box(a,blue,s*.86,.78,.1,.11,1.26,.16);}
 box(a,ivory,0,1.45,.1,1.86,.13,.2);
}
