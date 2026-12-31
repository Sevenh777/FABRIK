// Modelo procedural da Estação de Lançamento Abandonada (low-poly industrial, só cenário).
// Tudo é construído em coordenadas locais (ver launch-station-layout-001.js) e agrupado em partes
// estruturais independentes. Não lê mundo, grid nem salvamento. Sem luz, sem animação operacional.
import * as T from 'three';
import {STATION_ID,STATION_PARTS,PAD,PIT,MOUNT,STAIRS,CHANNEL,PLINTH,TOWER,TOWER_HEIGHT} from './launch-station-layout-001.js?v=002';
import {createSignFace,SIGN_SIZE} from './launch-station-sign-001.js?v=001';

const V=T.Vector3,PI=Math.PI;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
export const hash=(a,b=0,c=0)=>{
 let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483647);
 h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;
};
const hq=(a,b=0,c=0)=>hash(Math.round(a*100),Math.round(b*100),Math.round(c*100));
export function noise(x,y,z){
 const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),u=smooth(x-xi),v=smooth(y-yi),w=smooth(z-zi);
 const h=(i,j,k)=>hash(xi+i,yi+j,zi+k);
 return lerp(lerp(lerp(h(0,0,0),h(1,0,0),u),lerp(h(0,1,0),h(1,1,0),u),v),lerp(lerp(h(0,0,1),h(1,0,1),u),lerp(h(0,1,1),h(1,1,1),u),v),w);
}

// Paleta (cores sRGB; o three converte para o espaço linear).
const C={
 paintA:0x9a9570,paintB:0x76836f,paintC:0x8a7a55,rust:0xa5522a,rustHot:0xc4743a,rustDark:0x57301c,oxide:0x2f2b28,
 conc:0x8f8d85,concDark:0x62605b,concStain:0x45433f,concWarm:0x9a9486,soil:0x4a3a2a,soot:0x24221f,
 moss:0x4b5e2b,leaf:0x3f5d27,leaf2:0x5a7a30,vine:0x35502a,bark:0x4a3a28,rebar:0x6a3a22,cable:0x1d1c1b,
 yellow:0xc4a024,black:0x1c1b1a,glass:0x1a2024
};
const col=new T.Color();
const cc=h=>col.set(h).clone();

// ---------------------------------------------------------------------------------------------
// Pintura por vértice: ferrugem irregular, tinta descascada, manchas de umidade, musgo.
const TMP=new T.Color(),white=new T.Color(0xffffff);
function paintSteel(p,ny,c,dark){
 const big=noise(p.x*.16+11,p.y*.1,p.z*.16),mid=noise(p.x*.9,p.y*.5+3,p.z*.9),fine=noise(p.x*3.1,p.y*3.1,p.z*3.1+9);
 const streak=noise((p.x+p.z)*2.3,p.y*.09,7);
 const lvl=((p.y/TOWER.panel)%1+1)%1,node=Math.min(lvl,1-lvl)*TOWER.panel;
 let r=big*1.25+mid*.3+streak*.2-.5+Math.max(0,1.1-node)*.32+Math.max(0,2.4-p.y)*.1+(ny<-.4?.1:0)+(dark?.22:0);
 r=clamp(r);
 c.set(big>.5?C.paintA:C.paintB).lerp(TMP.set(C.paintC),mid*.6);
 // pintura descascada: onde a ferrugem avança, o furo é irregular
 const t=smooth((r-.3+fine*.3)*2.4);
 TMP.set(C.rust).lerp(col.set(C.rustHot),mid*.7).lerp(col.set(C.rustDark),smooth((r-.55)*2.5)*.8);
 c.lerp(TMP,t);
 if(fine>.86&&r>.5)c.lerp(col.set(C.oxide),.5);
 if(ny<.4&&streak>.64)c.multiplyScalar(.78); // manchas de umidade escorrendo
}
function paintConcrete(p,ny,c,kind){
 const big=noise(p.x*.12,p.y*.2,p.z*.12),mid=noise(p.x*.7,p.y*.7,p.z*.7),fine=noise(p.x*2.6,p.y*2.6,p.z*2.6);
 c.set(kind==='concreteDark'?C.concDark:C.conc).lerp(TMP.set(C.concWarm),big*.55);
 c.multiplyScalar(.86+fine*.2);
 const damp=smooth((.5-p.y)*.5)*(.35+mid*.4);c.lerp(TMP.set(C.concStain),damp*.7);          // umidade perto do chão
 if(p.y<-.4)c.lerp(TMP.set(C.soot),smooth((-p.y-.4)*.45)*.85);                              // fuligem no fosso
 if(ny<.35)c.multiplyScalar(.82);
 const m=noise(p.x*.45+4,p.z*.45,3)*.9+fine*.25;
 if(ny>.55&&m>.62&&p.y>-1)c.lerp(TMP.set(C.moss),smooth((m-.62)*5)*.8);                       // musgo nas superfícies voltadas para cima
}
function paintOrganic(p,ny,c,kind){
 const n=noise(p.x*1.3,p.y*1.3,p.z*1.3);
 if(kind==='bark')c.set(C.bark).multiplyScalar(.8+n*.4);
 else if(kind==='moss')c.set(C.moss).lerp(TMP.set(C.leaf2),n*.5);
 else c.set(C.leaf).lerp(TMP.set(C.leaf2),n);
}
function paint(kind,p,ny,c){
 switch(kind){
  case 'steel':return paintSteel(p,ny,c,false);
  case 'steelDark':return paintSteel(p,ny,c,true);
  case 'concrete':case 'concreteDark':return paintConcrete(p,ny,c,kind);
  case 'soil':c.set(C.soil).multiplyScalar(.8+noise(p.x*.8,p.y,p.z*.8)*.4);return;
  case 'moss':case 'leaf':case 'bark':return paintOrganic(p,ny,c,kind);
  default:return;
 }
}

// ---------------------------------------------------------------------------------------------
// Construtor: acumula triângulos por (parte, material), com matriz corrente e pintura por vértice.
function makeBuilder(audit){
 const buckets=new Map(),records=[],leaves=[],blades=[],decals=[];
 let part='pad';const cur=new T.Matrix4(),stack=[],M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new V(),S1=new V(1,1,1);
 const bucket=(mat)=>{const k=part+'|'+mat;let b=buckets.get(k);if(!b){b={part,mat,pos:[],col:[],uv:[]};buckets.set(k,b);}return b;};
 const q=[new V(),new V(),new V()],n=new V(),a=new V(),tint=new T.Color(),c=new T.Color();
 function add(mat,geo,color,kind){
  const g=geo.index?geo.toNonIndexed():geo;if(g!==geo)geo.dispose();
  g.applyMatrix4(cur);
  const p=g.attributes.position,b=bucket(mat);tint.set(color);
  for(let i=0;i<p.count;i+=3){
   for(let j=0;j<3;j++)q[j].fromBufferAttribute(p,i+j);
   n.subVectors(q[1],q[0]).cross(a.subVectors(q[2],q[0])).normalize();
   const f=1+(hash(Math.round((q[0].x+q[1].x+q[2].x)*8),Math.round((q[0].y+q[1].y+q[2].y)*8),Math.round((q[0].z+q[1].z+q[2].z)*8))-.5)*.1;
   const textured=mat==='metal'||mat==='concrete';
   const horizontal=Math.abs(n.y)>=Math.max(Math.abs(n.x),Math.abs(n.z));
   const alongZ=Math.abs(n.x)>Math.abs(n.z),period=mat==='metal'?2.8:6.4;
   for(const w of q){
    c.copy(tint);if(kind)paint(kind,w,n.y,c);
    if(textured){
     // Projeção por face em metros: mantém a escala do grão até em vigas longas.
     b.uv.push((horizontal||!alongZ?w.x:w.z)/period,(horizontal?w.z:w.y)/period);
     if(kind?.startsWith('steel')||kind?.startsWith('concrete'))c.lerp(white,kind.endsWith('Dark')?.44:.65);
    }
    c.multiplyScalar(f);b.pos.push(w.x,w.y,w.z);b.col.push(c.r,c.g,c.b);
   }
  }
  g.dispose();
 }
 const rec=(w,h,d,local)=>{if(audit)records.push({part,w,h,d,m:cur.clone().multiply(local).elements.slice()});};
 function box(mat,w,h,d,x,y,z,color,o={}){
  M.compose(P.set(x,y,z),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0)),S1);rec(w,h,d,M);
  add(mat,new T.BoxGeometry(w,h,d).applyMatrix4(M),color,o.kind);
 }
 const UP=new V(0,1,0);
 // Viga de seção w×t entre dois pontos.
 function beam(mat,A,B,w,color,kind,t=w){
  const d=new V(B[0]-A[0],B[1]-A[1],B[2]-A[2]),len=d.length();if(len<1e-4)return;
  Q.setFromUnitVectors(UP,d.normalize());M.compose(P.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2),Q,S1);rec(w,len,t,M);
  add(mat,new T.BoxGeometry(w,len,t).applyMatrix4(M),color,kind);
 }
 function rod(mat,A,B,r,color,kind,sides=6){
  const d=new V(B[0]-A[0],B[1]-A[1],B[2]-A[2]),len=d.length();if(len<1e-4)return;
  Q.setFromUnitVectors(UP,d.normalize());M.compose(P.set((A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2),Q,S1);rec(r*2,len,r*2,M);
  add(mat,new T.CylinderGeometry(r,r,len,sides,1).applyMatrix4(M),color,kind);
 }
 const strand=(mat,pts,r,color,kind,sides)=>{for(let i=1;i<pts.length;i++)rod(mat,pts[i-1],pts[i],r,color,kind,sides);};
 // Cilindro com eixo livre (tanques, postes).
 function cyl(mat,r,len,x,y,z,color,kind,o={}){
  M.compose(P.set(x,y,z),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0)),S1);rec(r*2,len,r*2,M);
  add(mat,new T.CylinderGeometry(r,r,len,o.sides||8,1).applyMatrix4(M),color,kind);
 }
 // Hexaedro irregular a partir de 8 pontos (base e topo na mesma ordem).
 const QUADS=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
 function hexa(mat,pts,color,kind){
  const cen=new V();for(const p of pts)cen.add(new V(...p));cen.multiplyScalar(1/8);
  const pos=[];
  for(const [i0,i1,i2,i3] of QUADS){
   const A=new V(...pts[i0]),B=new V(...pts[i1]),Cc=new V(...pts[i2]),D=new V(...pts[i3]);
   const fc=A.clone().add(B).add(Cc).add(D).multiplyScalar(.25),nn=B.clone().sub(A).cross(Cc.clone().sub(A));
   const tris=nn.dot(fc.sub(cen))>=0?[A,B,Cc,A,Cc,D]:[A,Cc,B,A,D,Cc];
   for(const t of tris)pos.push(t.x,t.y,t.z);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  add(mat,g,color,kind);
 }
 // Icosaedro deformado e achatado: pedras, arbustos, musgo.
 function blob(mat,x,y,z,sx,sy,sz,color,kind,detail=1,disp=.18,ry=0,seed=3){
  const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const k=1+(noise(p.getX(i)*2.1+p.getY(i)*1.3+seed,p.getZ(i)*2.1+p.getY(i)*.7,23)-.5)*2*disp;
   p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k);
  }
  M.compose(P.set(x,y,z),Q.setFromEuler(E.set(0,ry,0)),new V(sx,sy,sz));rec(sx*1.6,sy*1.6,sz*1.6,M);
  add(mat,g.applyMatrix4(M),color,kind);
 }
 // Faixa de sinalização (plano horizontal) com cor própria e desgaste por faixa.
 function decal(pts,y,color){decals.push({pts,y,color});}
 const leaf=(x,y,z,s,seed)=>{P.set(x,y,z).applyMatrix4(cur);leaves.push({x:P.x,y:P.y,z:P.z,s,seed});};
 const blade=(x,y,z,h,seed)=>{P.set(x,y,z).applyMatrix4(cur);blades.push({x:P.x,y:P.y,z:P.z,h,seed});};
 const setPart=p=>{part=p;};
 const push=m=>{stack.push(cur.clone());cur.copy(m);};
 const pop=()=>{cur.copy(stack.pop());};
 const withM=(m,fn)=>{push(m);fn();pop();};
 return {box,beam,rod,strand,cyl,hexa,blob,decal,leaf,blade,setPart,withM,cur,buckets,records,leaves,blades,decals,add};
}

// ---------------------------------------------------------------------------------------------
// Terreno ao redor: aterro suave entre a borda da laje e o relevo, com a mesma cor do solo.
function earthFunctions(ground){
 const half=PAD.half,RW=PAD.ringWidth;
 const surf=(x,z)=>{
  const dx=Math.max(0,Math.abs(x)-half),dz=Math.max(0,Math.abs(z)-half),d=Math.hypot(dx,dz);
  if(d<=0)return 0;
  const g=ground(x,z),t=smooth(d/RW);
  return lerp(0,g,t);
 };
 return {surf,ground,half,RW};
}

const mulberry=seed=>()=>hash(seed++,17,5);

// Estrutura completa. detail=false: nível distante (silhueta e massas); true: nível próximo.
function structure(detail,env,audit){
 const B=makeBuilder(audit),{surf,ground,half}=env;
 const R=(i,j=0,k=0)=>hash(i,j,k);
 const {box,beam,rod,strand,cyl,hexa,blob,setPart,withM}=B;
 const near=detail;
 // regiões já ocupadas por estruturas (para não espalhar entulho e plantas dentro delas)
 const blocked=(x,z,m=0)=>(Math.abs(x)<7.2+m&&Math.abs(z)<7.2+m)||(x>-16.8-m&&x<-6.2+m&&z>-4.8-m&&z<6.4+m)||(x>5.8-m&&Math.abs(z)<2.9+m)||(x>6.4-m&&x<15.2+m&&z>7.4-m&&z<13.6+m)||(x>-13.2-m&&x<-5.8+m&&z>8.9-m&&z<12.1+m)||(Math.abs(x)<2+m&&z<-6.4&&z>-12.4);

 // ---------- matrizes da torre ----------
 const TX=TOWER.x,TZ=TOWER.z,TY=PLINTH.top;
 const tr=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
 const eul=(x,y,z)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(x,y,z));
 const pivot=[PLINTH.x,-.5,PLINTH.z];
 const MA=tr(...pivot).multiply(eul(TOWER.leanX,0,TOWER.lean)).multiply(tr(-pivot[0],-pivot[1],-pivot[2]));
 const bendY=TY+TOWER.bendPanel*TOWER.panel;
 const MBend=tr(TX,bendY,TZ).multiply(eul(.012,TOWER.twist,TOWER.bend)).multiply(tr(-TX,-bendY,-TZ));
 const MB=MA.clone().multiply(MBend);
 const frameA=MA.clone().multiply(tr(TX,TY,TZ)),frameB=MB.clone().multiply(tr(TX,TY,TZ));
 const frameFor=y=>y<TOWER.bendPanel*TOWER.panel-1e-6?frameA:frameB;
 const hw=y=>lerp(TOWER.hw0,TOWER.hw1,y/TOWER_HEIGHT);
 const NP=TOWER.panels,PH=TOWER.panel;
 const face=(i,u,y,off=0)=>{const a=i*PI/2,h=hw(y)+off;return [Math.sin(a)*h+Math.cos(a)*u,y,Math.cos(a)*h-Math.sin(a)*u];};
 const platLevels=[2,4,6,8,9];       // painéis cujo topo recebe plataforma
 const platY=k=>k*PH;
 const zs=y=>hw(y)+1.15+.55;          // eixo da escada na face +Z

 // ================= FUNDAÇÃO DA TORRE =================
 setPart('tower_foundation');
 const PZ=PLINTH.halfZ*2;   // comprimento em z do bloco (retangular: sobra mais lado para a escada)
 withM(MA,()=>{
  box('concrete',PLINTH.half*2,PLINTH.top-PLINTH.bottom,PZ,PLINTH.x,(PLINTH.top+PLINTH.bottom)/2,PLINTH.z,C.conc,{kind:'concrete'});
  // sapatas laterais expostas pelo recalque: blocos menores encostados ao bloco principal
  box('concrete',1.6,1.5,3.2,PLINTH.x+PLINTH.half+.8,.15,PLINTH.z-1.2,C.concDark,{kind:'concreteDark'});
  box('concrete',2.6,1.0,1.4,PLINTH.x-1.5,.0,PLINTH.z-PZ/2-.7,C.concDark,{kind:'concreteDark'});
  // chapas de base e chumbadores
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const x=TX+sx*hw(0),z=TZ+sz*hw(0);
   box('metal',1.05,.18,1.05,x,PLINTH.top+.07,z,C.rust,{kind:'steelDark'});
   if(near)for(const bx of [-.38,.38])for(const bz of [-.38,.38])rod('metal',[x+bx,PLINTH.top+.1,z+bz],[x+bx,PLINTH.top+.38,z+bz],.04,C.oxide,'steelDark',5);
  }
  // ferragem exposta nas bordas rachadas do bloco
  for(let i=0;i<(near?10:4);i++){
   const sd=i%4,t=(R(i,3)-.5)*7,len=.5+R(i,4)*.7,y=.05+R(i,5)*.8+PLINTH.bottom*0;
   const hx=PLINTH.half,hz=PZ/2,cz=PLINTH.z;
   const x=sd<2?PLINTH.x+(sd?1:-1)*hx:PLINTH.x+t,z=sd<2?cz+t:cz+(sd===2?1:-1)*hz;
   const dx=sd<2?(sd?1:-1):0,dz=sd<2?0:(sd===2?1:-1);
   rod('metal',[x,y,z],[x+dx*len,y-.2,z+dz*len],.035,C.rebar,'steelDark',4);
  }
 });
 // ================= LAJE E MESA DE LANÇAMENTO =================
 setPart('pad');
 const m0=PAD.massBottom,mt=-PAD.tile,ph=PAD.half,mh=MOUNT.half,mTop=MOUNT.top;
 const bx=(x0,x1,y0,y1,z0,z1,kind='concreteDark',color=C.concDark,mat='concrete')=>box(mat,x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,color,{kind});
 bx(-ph,ph,m0,mt,-ph,ph);                                         // massa de concreto sob as placas
 // placas superficiais: o vão entre elas forma as fendas; algumas afundadas, inclinadas ou partidas
 const X=[-17,-12,-6,0,6,12,17],Z=[-17,-12,-6,0,6,12,17];
 // Extrusão das duas bordas da fratura: a abertura revela a massa sob a laje.
 const slabFragment=(outline,top)=>{
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  const geo=new T.ExtrudeGeometry(shape,{depth:PAD.tile,bevelEnabled:false,steps:1});
  geo.rotateX(-PI/2).translate(0,top-PAD.tile,0);
  B.add('concrete',geo,C.conc,'concrete');
 };
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
  const cx=(X[i]+X[i+1])/2,cz=(Z[j]+Z[j+1])/2;
  const g=.06+R(i,j,1)*.1,x0=X[i]+g,x1=X[i+1]-g,z0=Z[j]+g,z1=Z[j+1]-g,w=x1-x0,d=z1-z0;
  const flatZone=Math.abs(cx)<9&&Math.abs(cz)<9;
  let drop=-R(i,j,2)*.02,tilt=0;
  if(cx<-9&&R(i,j,3)>.25){drop-=.06;tilt=-.045*(R(i,j,4)>.5?1:.6);}      // recalque do lado da fundação
  const split=!flatZone&&R(i,j,5)>.55;
  const place=(px0,px1,dy,rz)=>{
   box('concrete',px1-px0,PAD.tile,d,(px0+px1)/2,-PAD.tile/2+drop+dy,(z0+z1)/2,C.conc,{kind:'concrete',rz});
  };
  if(split){
   const spine=[0,.28,.47,.72,1].map((t,k)=>[
    x0+w*(.28+.43*R(i*11+k,j,61)),lerp(z0,z1,t),.025+.052*R(i,j*7+k,62)
   ]);
   const left=spine.map(([x,z,gap])=>[x-gap,z]);
   const right=spine.map(([x,z,gap])=>[x+gap,z]);
   slabFragment([[x0,z0],...left,[x0,z1]],drop);
   slabFragment([[x1,z0],[x1,z1],...right.reverse()],drop-.035);
  }
  else place(x0,x1,0,tilt);
 }
 // mesa de lançamento: corpo de concreto com abertura central de exaustão e túnel para o canal (+X)
 {
  const ph2=PIT.half,tn=CHANNEL.half,body=mTop-.4;
  bx(-mh,-ph2,-.3,body,-mh,mh);                                   // oeste
  bx(-ph2,ph2,-.3,body,-mh,-ph2);bx(-ph2,ph2,-.3,body,ph2,mh);   // norte / sul
  bx(ph2,mh,-.3,body,-mh,-tn);bx(ph2,mh,-.3,body,tn,mh);         // leste, dos dois lados do túnel
  bx(ph2,mh,MOUNT.tunnel,body,-tn,tn);                            // verga sobre o túnel
  // lajes do topo: vão entre elas = fendas; a laje leste cedeu sobre a verga
  const TX2=[-mh,-ph2,ph2,mh];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   if(i===1&&j===1)continue;
   const g=.05+R(i,j,11)*.07,x0=TX2[i]+g,x1=TX2[i+1]-g,z0=TX2[j]+g,z1=TX2[j+1]-g;
   const sag=(i===2&&j===0)?.09:0;
   box('concrete',x1-x0,.4,z1-z0,(x0+x1)/2,body+.2-sag,(z0+z1)/2,C.conc,{kind:'concrete',rz:sag?-.02:0});
  }
  // lajes do piso da abertura (quebradas): ferragem aparente em um canto
  for(let k=0;k<3;k++)rod('metal',[-ph2+.15+k*.28,.12,-ph2+.05],[-ph2+.15+k*.28,.04,-ph2+.8],.03,C.rebar,'steelDark',4);
  // canal de exaustão a céu aberto além da mesa: paredes baixas, uma delas desmoronada
  const cx0=mh,cx1=PAD.half;
  for(const sg of [-1,1]){
   const zin=sg*(tn+.0),zout=sg*(tn+.7);
   let x=cx0;
   while(x<cx1-.01){
    const L=Math.min(2.6+R(Math.round(x),sg)*1.2,cx1-x),i=Math.round(x*3+sg*7);
    const hgt=R(i,1)<.3?.35+R(i,2)*.5:CHANNEL.wall-(R(i,3)<.25?.5:0);
    if(!(sg>0&&x>11&&R(i,4)<.55))box('concrete',L-.06,hgt+.3,.7,x+L/2,hgt/2-.15,(zin+zout)/2,C.concWarm,{kind:'concrete'});
    x+=L;
   }
  }
  // degraus de acesso ao topo da mesa pela face norte
  for(let i=0;i<STAIRS.count;i++){
   const top=(i+1)*mTop/STAIRS.count,zc=-mh-(STAIRS.count-i-.5)*STAIRS.depth;
   box('concrete',2*STAIRS.halfWidth,top+.3,STAIRS.depth,0,top/2-.15,zc,C.conc,{kind:'concrete',rz:i===9?.02:0});
  }
 }
 // rampa de acesso (frente, +Z): três lajes que acompanham o terreno, uma delas assentada
 {
  const rz0=PAD.rampZ0,rz1=PAD.rampZ1,hwr=PAD.rampHalf,yEnd=Math.min(-.3,surf(0,rz1+1)+.12);
  const ytop=z=>lerp(0,yEnd,smooth((z-rz0)/(rz1-rz0)));
  const zz=[rz0,rz0+(rz1-rz0)/3,rz0+(rz1-rz0)*2/3,rz1];
  for(let s=0;s<3;s++){
   const za=zz[s]+(s?.05:0),zb=zz[s+1]-.05,set=s===1?-.1:0,ya=ytop(za)+set,yb=ytop(zb)+set,low=Math.min(ya,yb)-1.4;
   hexa('concrete',[[-hwr,low,za],[hwr,low,za],[hwr,low,zb],[-hwr,low,zb],[-hwr,ya,za],[hwr,ya,za],[hwr,yb,zb],[-hwr,yb,zb]],C.conc,'concrete');
  }
 }
 // plataforma circular de lançamento sobre a mesa: anel de segmentos de concreto
 {
  const r0=5.0,r1=6.5,n=near?20:16;
  for(let k=0;k<n;k++){
   const a0=k/n*PI*2,a1=(k+1)/n*PI*2-.012,ang=(a0+a1)/2;
   if(R(k,40)>.93)continue;                                   // segmento arrancado
   const top=mTop+.3+(R(k,41)-.5)*.04,bot=mTop-.1,p=(r,a,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
   hexa('concrete',[p(r0,a0,bot),p(r1,a0,bot),p(r1,a1,bot),p(r0,a1,bot),p(r0,a0,top),p(r1,a0,top),p(r1,a1,top),p(r0,a1,top)],C.concWarm,'concrete');
  }
 }
 // ================= TORRE: TRELIÇA =================
 setPart('tower_frame');
 const brokenDiag=(p,f,d)=>R(p,f,d+20);
 for(let p=0;p<NP;p++){
  const y0=p*PH,y1=y0+PH,h0=hw(y0),h1=hw(y1);
  B.cur.copy(frameFor(y0));
  // pernas
  for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const A=[sx*h0,y0,sz*h0],Bp=[sx*h1,y1+.02,sz*h1];
   if(p===TOWER.bendPanel-1&&sx<0&&sz<0){ // perna rompida logo abaixo da dobra
    beam('metal',A,[sx*lerp(h0,h1,.86),lerp(y0,y1,.86),sz*lerp(h0,h1,.86)],.38,C.rust,'steel');
    beam('metal',[sx*lerp(h0,h1,.86),lerp(y0,y1,.86),sz*lerp(h0,h1,.86)],[sx*lerp(h0,h1,.86)-.2,lerp(y0,y1,.86)+.35,sz*lerp(h0,h1,.86)+.1],.3,C.rustDark,'steelDark'); // ponta rasgada
    continue;
   }
   if(p===TOWER.bendPanel&&sx<0&&sz<0){ // trecho acima: começa deslocado, sem ligação com a base
    const o=.85;beam('metal',[sx*h0-.05,y0+o,sz*h0],Bp,.38,C.rust,'steel');
    beam('metal',[sx*h0-.05,y0+o,sz*h0],[sx*h0+.12,y0+o-.4,sz*h0-.1],.3,C.rustDark,'steelDark');
    continue;
   }
   beam('metal',A,Bp,.38,C.rust,'steel');
   // Chapas de emenda na face externa da coluna, alinhadas à inclinação da torre.
   if(p<4||p%2===0){
    const y=y0+.65,h=hw(y),x=sx*h,z=sz*(h+.195);
    box('metal',.58,.84,.09,x,y,z,0x777d81);
    if(near){
     for(const dx of [-.17,.17])for(const dy of [-.28,.28]){
      cyl('metal',.07,.065,x+dx,y+dy,z+sz*.069,0xc7b99f,null,{rx:PI/2,sides:6});
     }
     if(p===0||p===2)box('metal',.46,.12,.012,x,y,z+sz*.049,0xe9a449);
    }
   }
  }
  // anéis horizontais
  const ringAt=(y,skip)=>{const h=hw(y);
   for(let i=0;i<4;i++){
    if(skip&&skip(i))continue;
    beam('metal',face(i,-h,y),face(i,h,y),.22,C.rust,'steel');
   }};
  ringAt(y1,p===TOWER.bendPanel-1?i=>false:null);
  if(p===0)ringAt(.9);
  // diagonais (X) por face; algumas rompidas, algumas só com toco
  for(let i=0;i<4;i++){
   const pts=[[-h0,y0,h1,y1,.06],[h0,y0,-h1,y1,-.06]];
   pts.forEach(([ua,ya,ub,yb,off],d)=>{
    const A=face(i,ua,ya,off),Bp=face(i,ub,yb,off),r=brokenDiag(p,i,d);
    const worn=p>=TOWER.bendPanel-1&&p<=TOWER.bendPanel+1;
    if(r<(worn?.3:.05))return;                                   // ausente
    if(r<(worn?.5:.12)){                                         // rompida: tocos nas duas pontas
     const f=.28+R(p,i,d+9)*.14,m=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
     const e1=m(A,Bp,f),e2=m(A,Bp,1-f*.7);
     beam('metal',A,e1,.14,C.rust,'steel');
     beam('metal',e1,[e1[0]+(e1[0]-A[0])*.18,e1[1]-.28,e1[2]+(e1[2]-A[2])*.18],.12,C.rustDark,'steelDark'); // ponta torta
     beam('metal',Bp,e2,.14,C.rust,'steel');
     return;
    }
    beam('metal',A,Bp,.14,C.rust,'steel');
   });
  }
  // contraventamento horizontal (planta) a cada dois painéis
  if(p%2===0&&p>0){const y=y0,h=hw(y);beam('metal',[-h,y,-h],[h,y,h],.12,C.rust,'steel');if(R(p,60)>.35)beam('metal',[h,y,-h],[-h,y,h],.12,C.rust,'steel');}
  // colares nos nós (nível próximo)
  if(near&&p>0)for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   if((p===TOWER.bendPanel)&&sx<0&&sz<0)continue;
   box('metal',.54,.5,.54,sx*h0,y0,sz*h0,C.rustDark,{kind:'steelDark'});
  }
 }
 // viga solta pendurada por uma ponta (rompe no nó, gira para baixo)
 {
  const y=PH*(TOWER.bendPanel-1),h=hw(y);B.cur.copy(frameA);
  const A=face(1,-h,y),a=[A[0],A[1],A[2]],len=Math.hypot(2*h);
  beam('metal',a,[a[0]+Math.sin(0)*0,a[1]-len*.55*Math.sin(.55),a[2]-len*.55*Math.cos(.55)*-1*0],.22,C.rust,'steelDark');
 }

 // ---------- quadro de procedimento (face +X, junto à coluna do lado da rampa) ----------
 // Aparafusado na viga baixa e preso à coluna por dois braços. Um pouco torto.
 {
  const beamY=.9,u=-1.62,h=hw(beamY),x=h+.19,z=-u;
  const tilt=tr(x,beamY,z).multiply(eul(.045,0,0));
  B.cur.copy(frameA).multiply(tilt);
  box('metal',.07,SIGN_SIZE.h+.12,SIGN_SIZE.w+.12,0,0,0,C.rustDark,{kind:'steelDark'});          // chapa de fundo
  for(const dz of [-.55,.55])box('metal',.16,.34,.14,-.1,0,dz,C.rust,{kind:'steelDark'});         // calços na viga
  B.signMatrix=frameA.clone().multiply(tilt).multiply(tr(.05,0,0)).multiply(eul(0,PI/2,0));
  for(const dy of [-SIGN_SIZE.h/2,SIGN_SIZE.h/2])for(const dz of [-SIGN_SIZE.w/2,SIGN_SIZE.w/2]){
   if(dy<0&&dz<0)continue;                                                                        // um parafuso caiu
   cyl('metal',.045,.06,.075,dy,dz,0x8a7f6d,null,{rz:PI/2,sides:6});
  }
  B.cur.copy(frameA);
  for(const y of [.42,1.4])beam('metal',[h,y,h],[h+.15,y,z+SIGN_SIZE.w/2-.05],.09,C.rust,'steelDark'); // braços até a coluna
 }

 // ================= PLATAFORMAS, GUARDA-CORPOS E ESCADAS =================
 setPart('tower_platforms');
 for(const k of platLevels){
  const y=platY(k),h=hw(y),xe=h+1.15,hI=h-.12,top=y+.19;
  B.cur.copy(frameFor(y));
  const crown=k===9,broken=k===TOWER.bendPanel+2;
  const missing=s=>(broken&&s===1)||(crown&&s===3)||(!broken&&!crown&&k===4&&s===2);
  // tiras do deck (partição exata do anel) sobre vigas de apoio
  const strips=[[-xe,xe,hI,xe],[-xe,xe,-xe,-hI],[hI,xe,-hI,hI],[-xe,-hI,-hI,hI]];
  strips.forEach(([x0,x1,z0,z1],s)=>{
   const joists=Math.max(2,Math.round((s<2?x1-x0:z1-z0)/1.2));
   for(let j=0;j<=joists;j++){
    const t=j/joists,jx=s<2?lerp(x0+.06,x1-.06,t):(x0+x1)/2,jz=s<2?(z0+z1)/2:lerp(z0+.06,z1-.06,t);
    if(s<2)beam('metal',[jx,y+.0,z0],[jx,y,z1],.12,C.rustDark,'steelDark',.2);else beam('metal',[x0,y,jz],[x1,y,jz],.12,C.rustDark,'steelDark',.2);
   }
   if(missing(s))return;
   const sag=(broken&&s===0)?.16:0;
   if(sag){box('metal',x1-x0,.08,z1-z0-.02,(x0+x1)/2,top-.04-.12,(z0+z1)/2+.03,C.oxide,{kind:'steelDark',rx:-.2});}
   else box('metal',x1-x0,.08,z1-z0,(x0+x1)/2,top-.04,(z0+z1)/2,C.oxide,{kind:'steelDark'});
  });
  // escoras diagonais sob o balanço
  for(let i=0;i<4;i++)for(const u of [-h*.55,h*.55]){
   if(broken&&i===1)continue;
   const a=face(i,u,y-1.25,0),b=face(i,u,y+.0,1.1);
   beam('metal',a,b,.1,C.rust,'steel');
  }
  // guarda-corpos no perímetro externo: postes, corrimão, travessa; trechos tortos ou ausentes
  const post=near?1.2:2.4,per=[[-xe,-xe,xe,-xe],[xe,-xe,xe,xe],[xe,xe,-xe,xe],[-xe,xe,-xe,-xe]];
  const corners=new Set();
  per.forEach(([ax,az,bx,bz],s)=>{
   const L=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.round(L/post));
   for(let j=0;j<=n;j++){
    const t=j/n,x=lerp(ax,bx,t),z=lerp(az,bz,t),rr=R(k,s,j);
    if(s===2&&j<2&&k!==9)continue;                              // abertura da escada (extremo oeste da face +Z)
    if(rr<.12)continue;                                         // poste arrancado
    const lean=rr>.8?(R(k,s,j+30)-.5)*.5:0;
    // Cada canto recebe só um poste. Um trecho quebrado pode faltar de um lado.
    const corner=j===0?s:j===n?(s+1)%4:null;
    if(corner===null||!corners.has(corner)){
     box('metal',.06,1.05,.06,x,top+.5,z,C.rustDark,{kind:'steelDark',rx:lean,rz:lean*.7});
     if(corner!==null)corners.add(corner);
    }
    if(j<n){
     const x2=lerp(ax,bx,(j+1)/n),z2=lerp(az,bz,(j+1)/n),rr2=R(k,s,j+1);
     const gone=rr<.2||rr2<.12||R(k,s,j+60)<.18;
     if(gone){ // trecho do corrimão pendurado só por um poste
      if(rr>=.2)beam('metal',[x,top+1.03,z],[x+(x2-x)*.5,top+.4,z+(z2-z)*.5],.05,C.rust,'steel');
      continue;
     }
     const sag=R(k,s,j+90)>.78?-.22:0;
     beam('metal',[x,top+1.03,z],[x2,top+1.03+sag,z2],.05,C.rust,'steel');
     if(near)beam('metal',[x,top+.55,z],[x2,top+.55+sag*.5,z2],.04,C.rust,'steel');
    }
   }
  });
 }
 // escadas em zigue-zague na face +Z: cada lance sobe 5,5 m entre patamares alternados (oeste/leste)
 for(let k=0;k<9;k++){
  const y0=k*PH,y1=y0+PH,ym=(y0+y1)/2,h=hw(ym),xe=h+1.15,z=zs(ym);
  B.cur.copy(frameFor(y0));
  const west=k%2===1,xa=west?xe:-xe,xb=-xa;                   // lance par vai de oeste para leste
  const brokenFlight=k>=6,keep=k===6?.62:k===7?.34:k===8?.8:1;  // lances superiores parcialmente destruídos
  const n=near?25:1,rise=PH/25,run=Math.abs(xb-xa)/25;
  const lim=Math.max(2,Math.round(25*keep));
  const pt=(t,dy=0)=>[lerp(xa,xb,t),lerp(y0,y1,t)+dy,z];
  // longarinas
  for(const dz of [-.47,.47]){
   const tEnd=brokenFlight?lim/25:1,A=pt(0,-.12),Bp=pt(tEnd,-.12);A[2]+=dz;Bp[2]+=dz;
   beam('metal',A,Bp,.08,C.rust,'steel',.22);
   if(brokenFlight&&keep<1){const ex=pt(tEnd,-.12);ex[2]+=dz;beam('metal',ex,[ex[0]+(xb-xa>0?.45:-.45),ex[1]-.55,ex[2]],.08,C.rustDark,'steelDark',.2);} // trecho torcido
  }
  if(near){
   for(let i=0;i<25;i++){
    if(brokenFlight&&(i>=lim||(R(k,i,70)<.12&&i>3)))continue;
    const t=(i+.5)/25,cx=lerp(xa,xb,t),yt=lerp(y0,y1,(i+1)/25);
    box('metal',run*.96,.045,.9,cx,yt-.0225,z,C.oxide,{kind:'steelDark'});
   }
   // corrimão externo com postes
   for(let i=0;i<=24;i+=4){
    if(brokenFlight&&i>lim)break;
    const t=i/25,P2=pt(t,0);box('metal',.05,1.0,.05,P2[0],P2[1]+.5,z+.5,C.rustDark,{kind:'steelDark'});
   }
   {const tEnd=brokenFlight?Math.min(1,(lim-1)/25):1,A=pt(0,1.0),Bp=pt(tEnd,1.0);A[2]+=.5;Bp[2]+=.5;beam('metal',A,Bp,.045,C.rust,'steel');}
  }else{
   const tEnd=brokenFlight?lim/25:1,A=pt(0,0),Bp=pt(tEnd,0);
   const len=Math.hypot(Bp[0]-A[0],Bp[1]-A[1]);
   beam('metal',A,Bp,.9,C.oxide,'steelDark',.05);
  }
  // patamares
  const landing=(x,y,tiltBroken)=>{
   if(tiltBroken)return;
   const sgn=x>0?1:-1;
   if(!(x<0&&y<.1))box('metal',1.3,.07,1.4,x+sgn*.65,y-.035,z-.1,C.oxide,{kind:'steelDark'});
   // consoles até a perna da torre
   if(!(x<0&&y<.1)||true){
    if(x>0||y>.1)for(const dz of [-.55,.55])beam('metal',[sgn*(h-.1),y-.55,z-.1+dz],[sgn*(xe+1.25),y-.1,z-.1+dz],.1,C.rust,'steel');
   }
  };
  if(k<=6||k===8)landing(xb,y1,k===7&&false);
  if(k===0)landing(xa,y0,false);
 }

 // ================= BRAÇOS DE ACESSO =================
 setPart('access_arms');
 for(const [k,droop,len,state] of [[3,-.2,7.2,'drooped'],[5,-.05,6.4,'bent'],[8,-.45,6.8,'broken']]){
  const y=k*PH+.0,h=hw(y),L=len;
  B.cur.copy(frameFor(y)).multiply(tr(h+.35,y,0));
  // pivôs na torre
  box('metal',.5,1.9,2.2,-.1,0,0,C.rustDark,{kind:'steelDark'});
  withM(B.cur.clone().multiply(eul(0,0,droop)),()=>{
   const Lr=state==='broken'?L*.62:L;
   for(const zz of [-.55,.55]){
    beam('metal',[0,.5,zz],[Lr,.5,zz],.16,C.rust,'steel');
    beam('metal',[0,-.5,zz],[Lr,-.5,zz],.16,C.rust,'steel');
    const nb=Math.max(2,Math.round(Lr/1.2));
    for(let j=0;j<=nb;j++){const x=Lr*j/nb;beam('metal',[x,-.5,zz],[x,.5,zz],.1,C.rust,'steel');if(j<nb)beam('metal',[x,-.5,zz],[Lr*(j+1)/nb,.5,zz],.08,C.rustDark,'steelDark');}
   }
   for(let j=0;j<=Math.round(Lr/1.5);j++)beam('metal',[Lr*j/Math.round(Lr/1.5),-.5,-.55],[Lr*j/Math.round(Lr/1.5),-.5,.55],.1,C.rustDark,'steelDark');
   if(state==='broken'){ // ponta rompida: trecho que fica pendurado por cabos
    beam('metal',[Lr,.5,-.55],[Lr+.35,.1,-.55],.14,C.rustDark,'steelDark');beam('metal',[Lr,-.5,.55],[Lr+.4,-.95,.55],.14,C.rustDark,'steelDark');
   }else{
    box('metal',1.3,1.5,1.5,Lr+.65,0,0,C.paintA,{kind:'steel'});                    // cabine de acesso ao foguete
    if(near)box('metal',.08,1.0,.9,Lr+1.32,-.1,0,C.oxide,{kind:'steelDark'});          // porta
   }
  });
 }

 // ================= TUBULAÇÃO E CABOS =================
 setPart('piping');
 for(const [i,u,y0,y1] of [[0,-.95,1.1,19.5],[0,-.55,1.1,12.5],[3,.9,1.1,28]]){
  B.cur.copy(frameA);
  const p0=face(i,u,y0,.42),p1=face(i,u,y1,.42);
  rod('metal',p0,p1,.12,C.rustDark,'steelDark',6);
  if(near)for(let y=y0+1.5;y<y1;y+=4){const a=face(i,u,y,.42);box('metal',.3,.14,.3,a[0],a[1],a[2],C.oxide,{kind:'steelDark'});}
  // trecho cortado: o cano termina em boca aberta
  const e=face(i,u,y1,.42);box('metal',.3,.12,.3,e[0],e[1]+.06,e[2],C.oxide,{kind:'steelDark'});
 }
 // linha horizontal da base ao tanque e ao fosso (suportes e trechos rompidos); tanque em 'auxiliary'
 const pipeRun=[[-6.0,1.55,10.5],[-1.6,1.55,10.5],[-1.6,1.55,8.1]];
 B.cur.identity();
 rod('metal',pipeRun[0],pipeRun[1],.17,C.rustDark,'steelDark',6);
 rod('metal',pipeRun[1],pipeRun[2],.17,C.rustDark,'steelDark',6);
 blob('metal',...pipeRun[1],.3,.3,.3,C.rust,'steel',0,.05);
 box('metal',.5,.5,.1,-1.6,1.55,8.0,C.rustDark,{kind:'steelDark'});            // flange: a tubulação foi cortada antes da mesa
 // o trecho que ligava à mesa caiu e jaz no piso
 cyl('metal',.17,2.4,-1.6,.19,7.2,C.rustDark,'steelDark',{rx:PI/2,ry:.12,sides:6});
 for(const x of [-5.4,-3.3])for(const sx of [-.4,.4]){
  box('metal',.12,1.5,.12,x+0,.75,10.5+sx,C.rustDark,{kind:'steelDark'});
 }
 for(const x of [-5.4,-3.3])box('metal',.14,.14,1.0,x,1.52-.17-.07,10.5,C.rustDark,{kind:'steelDark'});
 box('metal',.14,.14,1.0,-1.6,1.52-.17-.07,9.2,C.rustDark,{kind:'steelDark'});
 for(const dz of [-.4,.4])box('metal',.12,1.5,.12,-1.6,.75,9.2+dz,C.rustDark,{kind:'steelDark'});
 // cabos pendurados das plataformas (extremidade livre balançando)
 {
  const cab=(k,i,u,len,sway)=>{
   const y=platY(k),h=hw(y)+1.15;B.cur.copy(frameFor(y));
   const a=face(i,u,y,1.15+.05);
   const pts=[];for(let j=0;j<=5;j++){const t=j/5;pts.push([a[0]+Math.cos(i*PI/2)*0+sway*Math.sin(t*2.1)*(i%2?0:1),a[1]+1.0-t*(len+1.0)+Math.sin(t*PI)*0,a[2]+sway*.3*t*t*(i%2?1:0)]);}
   // ancora no corrimão e cai em arco
   strand('metal',pts,.035,C.cable,null,4);
  };
  cab(4,0,-1.2,6.5,.5);cab(4,0,.6,4.2,-.3);cab(6,0,1.7,5.0,.4);cab(8,2,.8,7.5,-.5);cab(2,0,-.4,3.6,.35);
 }

 // ================= ANTENAS =================
 setPart('antenna');
 {
  const y=platY(9);B.cur.copy(frameFor(y));
  const top=y+.19;
  rod('metal',[.6,top,.6],[.7,top+7.5,.55],.07,C.rust,'steel',5);                          // mastro principal
  rod('metal',[.7,top+7.5,.55],[1.5,top+9.4,.4],.05,C.rustDark,'steelDark',4);             // ponta torta
  box('metal',.9,.1,.1,.7,top+5.5,.55,C.rust,{kind:'steel',rz:.12});                         // travessa
  rod('metal',[-.5,top,-.4],[-.5,top+4.2,-.45],.06,C.rust,'steel',5);                       // segundo mastro, mais curto
  // prato desabado, pendurado pela base
  cyl('metal',.8,.12,-1.3,top+1.4,.9,C.paintA,'steel',{rx:PI/2-.5,rz:.3,sides:10});
  beam('metal',[-1.3,top,.9],[-1.3,top+1.15,.9],.08,C.rust,'steel');
  // antena yagi quebrada
  beam('metal',[.1,top+4.0,-.45],[1.3,top+3.5,-.45],.05,C.oxide,'steelDark');
  for(let i=0;i<4;i++)beam('metal',[.35+i*.25,top+3.94-i*.04,-.45],[.35+i*.25,top+3.94-i*.04+.5*(i===2?.4:1),-.45],.025,C.oxide,'steelDark');
  // para-raios
  rod('metal',[-.5,top+4.2,-.45],[-.45,top+5.6,-.5],.025,C.oxide,'steelDark',4);
 }

 // ================= ESTRUTURAS AUXILIARES =================
 setPart('auxiliary');
 B.cur.identity();
 {// casa de controle
  const bx0=7,bz0=8,bw=7.4,bd=5,bh=3.4;
  box('concrete',bw,bh,bd,bx0+bw/2,bh/2-.05,bz0+bd/2,C.conc,{kind:'concrete'});
  box('concrete',bw+.5,.3,bd+.5,bx0+bw/2,bh+.1,bz0+bd/2,C.concDark,{kind:'concreteDark',rz:0});
  // lado da cobertura desabado: placa inclinada que afunda no corpo
  box('concrete',bw*.45,.3,bd+.45,bx0+bw*.78,bh-.1,bz0+bd/2,C.concDark,{kind:'concreteDark',rz:-.13});
  // porta de aço (face +Z) e frestas
  box('metal',1.3,2.3,.12,bx0+1.6,1.1,bz0+bd+.04,C.rust,{kind:'steel',ry:0});
  box('metal',1.55,2.5,.18,bx0+1.6,1.2,bz0+bd-.02,C.rustDark,{kind:'steelDark'});
  for(const wx of [3.6,5.4])box('metal',1.1,.38,.14,bx0+wx,2.3,bz0+bd+.0,C.glass);
  // entulho no canto quebrado
  blob('concrete',bx0+bw+.4,.35,bz0+.7,.9,.55,.8,C.conc,'concrete',1,.3,.3,5);
  blob('concrete',bx0+bw+.1,.22,bz0+1.6,.55,.35,.5,C.concDark,'concreteDark',1,.3,1.1,8);
 }
 {// tanque horizontal sobre selas
  const r=1.1,len=6.4,cx=-9.5,cz=10.5,cy=.5+r-.04;
  for(const dx of [-2.1,2.1])box('concrete',.7,.56,2.4,cx+dx,.25,cz,C.concDark,{kind:'concreteDark'});
  cyl('metal',r,len,cx,cy,cz,C.paintC,'steel',{rz:PI/2,sides:near?12:8});
  // cúpulas das extremidades (leste rompida)
  cyl('metal',r*.55,.55,cx-len/2-.2,cy,cz,C.paintC,'steel',{rz:PI/2,sides:near?10:6});
  box('metal',.12,1.3,1.1,cx+len/2+.02,cy+.1,cz+.1,C.soot,{rz:.05});
  if(near)for(const dx of [-2.1,2.1])box('metal',.1,.08,2.5,cx+dx,cy+.0+r*.86,cz,C.rustDark,{kind:'steelDark'});
 }
 // postes de iluminação sem lâmpada: um de pé, um inclinado, um caído
 for(const [x,z,lean,fallen] of [[-14.2,-14,.0,false],[14.2,-14,.17,false],[3.0,14.8,0,true]]){
  const hgt=9;
  if(!fallen){
   withM(tr(x,0,z).multiply(eul(0,0,lean)),()=>{
    B.cyl('metal',.14,hgt,0,hgt/2-.05,0,C.paintB,'steel',{sides:6});
    box('metal',.6,.12,.9,0,hgt+.05,0,C.rustDark,{kind:'steelDark'});
    box('metal',1.1,.14,.4,.45,hgt+.12,0,C.rust,{kind:'steel',rz:.2});
    box('metal',.9,.5,.9,0,.25,0,C.concDark,{kind:'concreteDark'});
   });
  }else{
   // caído sobre a laje: cabeça apoiada no concreto, base ainda presa ao pedestal quebrado
   box('concrete',.9,.5,.9,x,.2,z,C.concDark,{kind:'concreteDark',rz:.3});
   B.cyl('metal',.14,hgt,x+hgt/2,.16,z+.4,C.paintB,'steel',{rz:PI/2,sides:6});
   box('metal',.6,.12,.9,x+hgt+.05,.16,z+.4,C.rustDark,{kind:'steelDark'});
  }
 }

 // ================= CERCA PERIMETRAL =================
 setPart('pad');
 {
  const F=17.7,step=near?2.8:5.6,corners=new Set();
  const side=(ax,az,bx,bz,seed,gate)=>{
   const L=Math.hypot(bx-ax,bz-az),n=Math.round(L/step);
   for(let j=0;j<=n;j++){
    const t=j/n,x=lerp(ax,bx,t),z=lerp(az,bz,t),rr=R(seed,j);
    if(gate&&Math.abs(x)<4.8&&z>0)continue;
    if(rr<.1)continue;
    const g=surf(x,z)-.15,lean=rr>.78?(R(seed,j,9)-.5)*.5:0;
    const corner=j===0?seed-1:j===n?seed%4:null;
    if(corner===null||!corners.has(corner)){
     withM(tr(x,g,z).multiply(eul(lean*.6,0,lean)),()=>{box('metal',.1,2.35,.1,0,1.17,0,C.rustDark,{kind:'steelDark'});});
     if(corner!==null)corners.add(corner);
    }
    if(j<n){
     const x2=lerp(ax,bx,(j+1)/n),z2=lerp(az,bz,(j+1)/n),rr2=R(seed,j+1),gg=surf(x2,z2)-.15;
     if(rr2<.1||R(seed,j,5)<.22||(gate&&Math.abs(x2)<4.8&&z2>0))continue;
     for(const hgt of near?[2.15,1.5,.85]:[2.1,1.2])beam('metal',[x,g+hgt,z],[x2,gg+hgt+(R(seed,j,hgt*10|0)>.85?-.4:0),z2],.05,C.rust,'steel');
    }
   }
  };
  side(-F,-F,F,-F,1,false);side(F,-F,F,F,2,false);side(F,F,-F,F,3,true);side(-F,F,-F,-F,4,false);
 }
 // ================= ENTULHO E FRAGMENTOS =================
 setPart('debris');
 B.cur.identity();
 {
  const flat=(mat,w,h,d,x,z,ry,color,kind)=>box(mat,w,h,d,x,h/2-.03,z,color,{kind,ry});
  // fragmentos da treliça abaixo dos pontos de ruptura (leste do pé da torre, sobre a laje)
  flat('metal',.22,.22,5.2,-12.5,-8.4,.4,C.rust,'steelDark');
  flat('metal',.14,.14,3.8,3.5,10.8,.9,C.rust,'steel');
  flat('metal',.14,.14,3.2,-9.0,-9.8,-.5,C.rustDark,'steelDark');
  flat('metal',.38,.38,3.4,-9.5,-6.8,1.3,C.rust,'steelDark');
  // trecho de plataforma caído com guarda-corpo (apoiado de plano no concreto)
  flat('metal',2.2,.08,1.2,6.2,-9.6,.5,C.oxide,'steelDark');
  for(const dz of [-.5,.5])box('metal',.05,.9,.05,6.2+dz*.45-.6,.5,-9.6+dz*.9,C.rustDark,{kind:'steelDark',rz:1.2});
  flat('metal',3.0,.1,.9,-5.5,-13.4,-.3,C.oxide,'steelDark');
  // chapas e blocos
  for(let i=0;i<(near?18:8);i++){
   const a=R(i,80)*PI*2,r=8+R(i,81)*9,x=Math.cos(a)*r,z=Math.sin(a)*r;
   if(blocked(x,z,.6)||Math.abs(x)>16.4||Math.abs(z)>16.4)continue;
   if(R(i,82)>.5)flat('metal',.5+R(i,83)*.9,.05,.4+R(i,84)*.6,x,z,R(i,85)*PI,R(i,86)>.5?C.rust:C.oxide,'steelDark');
   else blob('concrete',x,.14,z,.3+R(i,87)*.4,.2+R(i,88)*.15,.3+R(i,89)*.4,C.conc,'concrete',1,.3,R(i,90)*6,i);
  }
  // tubo caído apoiado na laje
  cyl('metal',.16,3.4,9.4,.13,-12.4,C.rustDark,'steelDark',{rx:PI/2,ry:0,rz:0,sides:6});
  // blocos de concreto soltos à margem do poço da fundação e dentro do fosso
  blob('concrete',-8.2,.2,-6.6,.9,.4,.7,C.conc,'concrete',1,.3,.4,2);
  blob('concrete',-4.4,.26,9.1,.8,.4,.8,C.conc,'concrete',1,.3,1.2,6);
  blob('concrete',-1.0,.2,-.8,1.0,.45,.8,C.conc,'concrete',1,.3,.5,4);
  blob('concrete',1.6,.25,1.5,.8,.4,.9,C.concDark,'concreteDark',1,.3,1.9,7);
  box('metal',.14,.14,2.8,.4,.08,.9,C.rust,{kind:'steelDark',ry:.8});
  // desmoronamento no fim do canal
  for(let i=0;i<(near?7:4);i++)blob('concrete',11.2+R(i,95)*3.6,.22,(R(i,97)-.5)*2.0,.9+R(i,98)*.6,.4,.7,C.conc,'concrete',1,.3,R(i,99)*5,i);
  blob('concrete',15.0,.55,0,1.8,.7,1.6,C.soil,'soil',1,.15,0,11);
 }
 // escada de gato no fosso (parede sul, +Z)
 if(near){
  for(const x of [-.4,.4])box('metal',.06,3.95,.06,x,2.0,3.43,C.rustDark,{kind:'steelDark'});
  for(let i=0;i<8;i++)if(R(i,70)>.15)box('metal',.9,.04,.04,0,.4+i*.42,3.43,C.rust,{kind:'steel'});
  for(const y of [.8,2.9])for(const x of [-.4,.4])box('metal',.06,.06,.1,x,y,3.47,C.rustDark,{kind:'steelDark'});
 }

 // ================= VEGETAÇÃO =================
 setPart('vegetation');
 {
  const shrub=(x,z,s,seed,y=null)=>{
   const gy=y??surf(x,z);
   blob('organic',x,gy+.35*s,z,.8*s,.55*s,.8*s,C.leaf,'leaf',1,.25,seed,seed);
   if(near)blob('organic',x+.5*s,gy+.25*s,z-.2*s,.5*s,.4*s,.5*s,C.leaf2,'leaf',0,.2,seed,seed+3);
  };
  const tree=(x,z,s,seed)=>{
   const gy=surf(x,z)-.2,h=2.4*s;
   B.cyl('organic',.13*s,h+.2,x,gy+h/2,z,C.bark,'bark',{sides:5});
   blob('organic',x,gy+h+.55*s,z,1.1*s,1.0*s,1.1*s,C.leaf,'leaf',1,.2,seed,seed);
   blob('organic',x+.55*s,gy+h-.1*s,z+.15*s,.75*s,.65*s,.75*s,C.leaf2,'leaf',0,.2,seed,seed+4);
  };
  // árvores pequenas junto à fundação e ao aterro
  tree(-17.6,5.5,1.2,1);tree(-16.8,-6.5,1.0,2);tree(16.9,12.2,1.3,3);tree(17.6,-8,1.0,4);tree(-9.5,-17.7,1.1,5);tree(5.5,-17.6,1.2,6);tree(-17.7,-12.5,1.3,7);
  tree(12.5,.8,.8,8); // nasceu no entulho do canal
  // arbustos entre destroços e nas bordas
  for(const [x,z,s] of [[-15.0,7.4,1.0],[-5.0,8.4,.8],[-14.5,13.5,1],[4.2,12.9,.9],[15.2,5.2,.9],[-3.9,-9.4,.8],[8.4,-7.2,.7],[15.3,-13,1],[-17.8,-2,.9],[1.2,15.4,.8],[-7.6,15.1,.9],[14.2,16.2,1.2],[-17.6,14.5,1.1]])shrub(x,z,s,Math.floor(x*7+z*3));
  // musgo sobre o concreto (acompanha a laje)
  for(let i=0;i<(near?30:12);i++){
   const x=(R(i,120)-.5)*33.6,z=(R(i,121)-.5)*33.6;
   if(blocked(x,z,.4))continue;
   blob('organic',x,.01,z,.5+R(i,122)*.7,.07,.4+R(i,123)*.6,C.moss,'moss',0,.2,R(i,124)*6,i);
  }
  // plantas nas rachaduras: tufos junto aos vãos entre as placas
  for(const gx of [-12,-6,6,12]){
   for(let i=0;i<(near?3:1);i++){
    const z=(R(Math.round(gx),i,130)-.5)*30;if(blocked(gx,z,.3))continue;
    blob('organic',gx,.1,z,.28,.2,.28,C.leaf2,'leaf',0,.2,1,i);
   }
  }
  // musgo e arbustos sobre a fundação da torre e o recalque
  withM(MA,()=>{blob('organic',PLINTH.x+2.7,PLINTH.top+.05,PLINTH.z-3.4,1.0,.12,.9,C.moss,'moss',0,.2,.5,1);blob('organic',PLINTH.x-3.4,PLINTH.top+.04,PLINTH.z+3.0,.8,.1,.9,C.moss,'moss',0,.2,1.5,2);});
  // trepadeiras subindo por duas pernas e escorrendo das plataformas
  const vine=(i,seed,top)=>{
   B.cur.copy(frameA);
   const pts=[];let prev=null;
   for(let s=0;s<=Math.round(top/1.6);s++){
    const y=s*1.6,a=face(i,0,y,0),sw=Math.sin(s*1.7+seed)*.3,fx=-1,fz=-1;
    const h=hw(y),leg=[[h,h],[-h,h],[-h,-h],[h,-h]][i];
    pts.push([leg[0]+sw*(i%2?1:0)+Math.sign(leg[0])*.24,y,leg[1]+sw*(i%2?0:1)+Math.sign(leg[1])*.24]);
   }
   strand('organic',pts,.035,C.vine,'moss',3);
   if(near)for(let s=1;s<pts.length;s++)for(let j=0;j<3;j++){const p=pts[s],q=pts[s-1];B.leaf(lerp(q[0],p[0],j/3),lerp(q[1],p[1],j/3),lerp(q[2],p[2],j/3),.12+R(seed,s,j)*.1,s*3+j+seed);}
  };
  vine(1,3,26);vine(0,9,17);vine(3,5,9);
  for(const [k,i,u,drop] of [[2,0,-1,2.6],[4,0,.4,2.0],[2,2,.5,3.1],[4,2,-.3,2.2]]){
   const y=platY(k)+.19;B.cur.copy(frameFor(y));
   const a=face(i,u,y,1.15),pts=[[a[0],a[1]+.9,a[2]],[a[0],a[1]-drop*.3,a[2]],[a[0],a[1]-drop,a[2]]];
   strand('organic',pts,.03,C.vine,'moss',3);
   if(near)for(let s=0;s<4;s++)B.leaf(a[0],a[1]+.8-drop*s/3.2,a[2],.14,s+k);
  }
  // vegetação nos decks intermediários (apoiada no piso)
  for(const [k,sx,sz,s] of [[2,0,1.0,1],[4,-1.3,-1.1,1],[4,1.2,1.3,.8],[6,0,-1.6,1]]){
   const y=platY(k)+.19,h=hw(y)+.4;B.cur.copy(frameFor(y));
   blob('organic',sx*h*.3+0,y+.2*s,sz*h*.8,.7*s,.4*s,.6*s,C.leaf,'leaf',1,.25,k,k+3);
   blob('organic',sx*h*.3+.6,y+.1*s,sz*h*.8-.2,.4*s,.25*s,.4*s,C.moss,'moss',0,.2,k,k+1);
  }
  // capim junto às bordas da laje, fendas e fundação
  B.cur.identity();
  const gb=near?170:0;
  for(let i=0;i<gb;i++){
   const a=R(i,140)*PI*2,e=R(i,141);let x,z;
   if(e<.5){const s=Math.floor(R(i,142)*4);const t=(R(i,143)-.5)*34;[x,z]=[[t,-17.3],[t,17.3],[-17.3,t],[17.3,t]][s];if(Math.abs(x)<3&&z>0)continue;}
   else{const gx=[-12,-6,0,6,12][Math.floor(R(i,144)*5)];x=gx;z=(R(i,145)-.5)*32;if(blocked(x,z,.2))continue;}
   B.blade(x,e<.5?Math.max(ground(x,z),surf(x,z)):Math.max(-PAD.tile,ground(x,z)),z,.4+R(i,146)*.5,i);
  }
 }
 return B;
}

// ---------------------------------------------------------------------------------------------
// Geometrias finais por (parte, material) e instâncias.
function toGeometry(b){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(b.col,3));
 if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
 g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();return g;
}
function earthGeometry(env,colorFn,near){
 const s=near?1:2,R0=PAD.half+PAD.ringWidth,pos=[],colv=[],out=[0,0,0],cl=new T.Color();
 const vert=(x,z)=>{const y=env.surf(x,z);pos.push(x,y,z);colorFn(x,z,y,out);const f=.94+hash(Math.round(x*4),Math.round(z*4),7)*.1;cl.setRGB(out[0]*f,out[1]*f,out[2]*f);colv.push(cl.r,cl.g,cl.b);};
 for(let x=-R0;x<R0-1e-6;x+=s)for(let z=-R0;z<R0-1e-6;z+=s){
  if(x>=-PAD.half-1e-6&&x+s<=PAD.half+1e-6&&z>=-PAD.half-1e-6&&z+s<=PAD.half+1e-6)continue;
  vert(x,z);vert(x,z+s);vert(x+s,z);vert(x+s,z);vert(x,z+s);vert(x+s,z+s);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colv,3));
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function decalGeometry(near){
 // sinalização desgastada: faixas de perigo na borda da abertura (topo da mesa) e arcos do círculo no piso
 const pos=[],colv=[],cl=new T.Color();
 const quad=(p,y,color,wear)=>{
  // p: 4 pontos (x,z) em ordem de contorno; cada triângulo é orientado para que a normal aponte para cima
  cl.set(color).lerp(new T.Color(C.concStain),wear);
  for(const t of [[0,1,2],[0,2,3]]){
   let [i,j,k]=t;
   const ux=p[j][0]-p[i][0],uz=p[j][1]-p[i][1],vx=p[k][0]-p[i][0],vz=p[k][1]-p[i][1];
   if(uz*vx-ux*vz<0)[j,k]=[k,j];
   for(const n of [i,j,k]){pos.push(p[n][0],y,p[n][1]);colv.push(cl.r,cl.g,cl.b);}
  }
 };
 const top=MOUNT.top+.009,h=PIT.half;
 // faixa de x0..x1 / z0..z1 dividida em n listras inclinadas, alternando amarelo e preto
 const band=(x0,x1,z0,z1,alongX,n,seed)=>{
  const L=alongX?x1-x0:z1-z0,W=alongX?z1-z0:x1-x0,sk=W*.8;
  for(let i=0;i<n;i++){
   if(hash(seed,i)<.14)continue;
   const t0=i/n*L,t1=(i+1)/n*L;
   const pt=(t,w)=>alongX?[x0+t+w*sk/W*.0+(w/W)*sk*.0,z0+w]:[x0+w,z0+t];
   const a=pt(t0,0),b=pt(t1,0),c=pt(t1,W),d=pt(t0,W);
   quad([a,b,c,d],top,i%2?C.black:C.yellow,.15+hash(seed,i,3)*.4);
  }
 };
 const n=near?14:8;
 band(-h-.1,h+.1,-h-.6,-h-.1,true,n,1);band(-h-.1,h+.1,h+.1,h+.6,true,n,2);
 band(-h-.6,-h-.1,-h,h,false,n,3);band(h+.1,h+.6,-h,h,false,n,4);
 // arcos do círculo de lançamento ao redor da mesa (raio 9,6), exceto no setor da fundação
 const seg=near?28:18;
 for(let i=0;i<seg;i++){
  const a0=(i/seg)*PI*2,a1=((i+1)/seg)*PI*2-.04,mid=(a0+a1)/2;
  if(Math.abs(Math.atan2(Math.sin(mid-PI),Math.cos(mid-PI)))<.95)continue;
  if(hash(i,91)<.2)continue;
  const r0=9.5,r1=9.8;
  quad([[Math.cos(a0)*r0,Math.sin(a0)*r0],[Math.cos(a1)*r0,Math.sin(a1)*r0],[Math.cos(a1)*r1,Math.sin(a1)*r1],[Math.cos(a0)*r1,Math.sin(a0)*r1]],.009,C.yellow,.35+hash(i,92)*.45);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colv,3));
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}

function instanced(items,geo,mat,kind){
 const m=new T.InstancedMesh(geo,mat,Math.max(1,items.length)),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),c=new T.Color();
 items.forEach((it,i)=>{
  if(kind==='leaf'){
   M.compose(new V(it.x,it.y,it.z),Q.setFromEuler(E.set(hash(it.seed,1)*6,hash(it.seed,2)*6,hash(it.seed,3)*3)),new V(it.s,it.s*.45,it.s*.8));
   c.set(hash(it.seed,4)>.5?C.leaf:C.leaf2).multiplyScalar(.8+hash(it.seed,5)*.4);
  }else{
   M.compose(new V(it.x,it.y+it.h*.5-.02,it.z),Q.setFromEuler(E.set((hash(it.seed,6)-.5)*.3,hash(it.seed,7)*6,(hash(it.seed,8)-.5)*.3)),new V(1,it.h,1));
   c.set(C.leaf2).multiplyScalar(.7+hash(it.seed,9)*.5);
  }
  m.setMatrixAt(i,M);m.setColorAt(i,c);
 });
 m.count=items.length;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
 return m;
}

// Indexe a geometria próxima ao piso uma única vez, independentemente do LOD visual.
function pedestrianFloor(source,ground){
 const cells=new Map(),stride=128,cell=(x,z)=>(Math.floor(x)+50)*stride+Math.floor(z)+50;
 for(const b of source.buckets.values()){
  if(!['pad','tower_foundation','auxiliary','debris'].includes(b.part))continue;
  const p=b.pos;
  for(let i=0;i<p.length;i+=9){
   const [x,y,z,bx,by,bz,cx,cy,cz]=p.slice(i,i+9);
   if(Math.min(y,by,cy)>6)continue;
   const ux=bx-x,uz=bz-z,vx=cx-x,vz=cz-z,det=ux*vz-uz*vx;
   if(det>=-1e-8)continue;
   const tri={x,y,z,ux,uz,vx,vz,det,uy:by-y,vy:cy-y};
   for(let u=Math.floor(Math.min(x,bx,cx));u<=Math.floor(Math.max(x,bx,cx));u++)
   for(let v=Math.floor(Math.min(z,bz,cz));v<=Math.floor(Math.max(z,bz,cz));v++){
    const key=cell(u,v);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(tri);
   }
  }
 }
 return (x,z,feet)=>{
  // As fendas entre placas são mais estreitas que o pé do jogador.
  const onPad=Math.max(Math.abs(x),Math.abs(z))<=PAD.half;
  const underLintel=x>=PIT.half&&x<=MOUNT.half&&Math.abs(z)<CHANNEL.half&&feet+1.25<MOUNT.tunnel;
  let floor=onPad?Math.max(-.08,ground(x,z)):ground(x,z);
  const extent=Math.max(Math.abs(x),Math.abs(z));
  if(!underLintel&&extent>=PIT.half&&extent<=MOUNT.half)floor=Math.max(floor,MOUNT.top-.012);
  for(const t of cells.get(cell(x,z))||[]){
   const dx=x-t.x,dz=z-t.z;
   const a=(dx*t.vz-dz*t.vx)/t.det,b=(t.ux*dz-t.uz*dx)/t.det;
   if(a< -1e-7||b< -1e-7||a+b>1.0000001)continue;
   const y=t.y+a*t.uy+b*t.vy;
   if(underLintel&&y>=MOUNT.tunnel-.001)continue;
   floor=Math.max(floor,y);
  }
  return floor;
 };
}

// Mosaico periódico em coordenadas da estação. RGB guarda a cor da superfície.
// No segundo mapa, R é relevo, G é rugosidade e B é metal exposto.
function weatheredSurface(steel){
 const size=256,albedo=new Uint8Array(size*size*4),surface=new Uint8Array(albedo.length);
 const wrap=(i,n)=>(i%n+n)%n;
 function field(u,v,nx,nz,seed){
  const x=u*nx,z=v*nz,i=Math.floor(x),j=Math.floor(z),a=smooth(x-i),b=smooth(z-j);
  const at=(dx,dz)=>hash(wrap(i+dx,nx),wrap(j+dz,nz),seed);
  return lerp(lerp(at(0,0),at(1,0),a),lerp(at(0,1),at(1,1),a),b);
 }
 function fracture(u,v){
  const x=u*4,z=v*4,ix=Math.floor(x),iz=Math.floor(z);
  let first=Infinity,second=Infinity;
  for(let j=iz-1;j<=iz+1;j++)for(let i=ix-1;i<=ix+1;i++){
   const a=wrap(i,4),b=wrap(j,4);
   const d=(i+.12+.76*hash(a,b,31)-x)**2+(j+.12+.76*hash(a,b,32)-z)**2;
   if(d<first){second=first;first=d;}else if(d<second)second=d;
  }
  return 1-smooth((Math.sqrt(second)-Math.sqrt(first))/.035);
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=(y*size+x)*4;
  const patch=field(u,v,4,5,3),flakes=field(u,v,27,29,5),runoff=field(u,v,31,3,7);
  const grain=hash(x,y,11),fine=(grain-.5)*8;
  let r,g,b,height,roughness,metal=0;
  if(steel){
   const oxide=smooth((patch*.71+flakes*.12+runoff*.17+grain*.025-.47)*5);
   const ochre=smooth((flakes*.45+runoff*.3+grain*.25-.35)*2.1);
   r=lerp(104,lerp(96,184,ochre),oxide)+fine;
   g=lerp(113,lerp(56,104,ochre),oxide)+fine;
   b=lerp(125,lerp(38,57,ochre),oxide)+fine;
   height=.43+.20*oxide+.22*flakes+.1*grain;
   roughness=lerp(.53,.98,oxide);metal=lerp(.7,.035,oxide);
  }else{
   const crack=fracture(u+.027*(flakes-.5),v+.022*(runoff-.5))*smooth((patch-.24)*3);
   const pores=grain>.97?12:0,stain=42*(1-patch)+19*(1-runoff);
   r=201-stain-pores-24*crack+fine;g=r-6-3*patch;b=g-10;
   height=.54+.18*flakes+.13*grain-.38*crack-pores/150;roughness=.86+.13*flakes;
  }
  albedo.set([r,g,b,255],i);
  surface.set([255*clamp(height),255*roughness,255*metal,255],i);
 }
 function tile(data,color){
  const t=new T.DataTexture(data,size,size);
  if(color)t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
 }
 const map=tile(albedo,true),packed=tile(surface,false);
 return new T.MeshStandardMaterial({vertexColors:true,flatShading:true,map,bumpMap:packed,
  bumpScale:steel?.009:.014,roughness:1,roughnessMap:packed,
  metalness:steel?1:0,metalnessMap:steel?packed:null});
}

export function createLaunchStationModel(options={}){
 const {ground=()=>0,color,windMaterial,audit=false}=options;
 const env=earthFunctions(ground);
 const groundColor=color??((x,z,y,out)=>{out[0]=.25;out[1]=.37;out[2]=.2;});
 const group=new T.Group();group.name='launch_station_model';
 const mats={
  concrete:weatheredSurface(false),
  metal:weatheredSurface(true),
  organic:new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,flatShading:true})
 };
 const groundMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,flatShading:true});
 // marcas de tinta: material próprio com polygonOffset local (só as faixas, nunca global)
 const decalMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 const leafMat=new T.MeshLambertMaterial({flatShading:true,vertexColors:false,side:T.DoubleSide});
 const bladeBase=new T.MeshLambertMaterial({side:T.DoubleSide}),bladeMat=windMaterial?windMaterial(bladeBase,'grass'):bladeBase;
 const leafGeo=new T.OctahedronGeometry(1,0),bladeGeo=new T.ConeGeometry(.07,1,3);

 const partGroups=new Map();
 for(const id of STATION_PARTS){
  const g=new T.Group();g.name='launch_station.'+id;
  // gancho para a futura troca por uma versão restaurada: o grupo inteiro é a unidade substituível
  g.userData={stationPart:id,stationId:STATION_ID,state:'abandoned'};
  partGroups.set(id,g);group.add(g);
 }
 const meshes=[];
 function fillParts(src,target){
  for(const b of src.buckets.values()){
   const mesh=target.get(b.part+'|'+b.mat)??null;
   if(mesh){mesh.geometry.dispose();mesh.geometry=toGeometry(b);}
  }
 }
 // nível distante construído já; o próximo, sob demanda e guardado (alternar não recria nada)
 const far=structure(false,env,audit);
 let nearS=null,fine=false,walkIndex=null;
 const nearSource=()=>nearS??=structure(true,env,false);
 function floorAt(x,z,feet){
  walkIndex??=pedestrianFloor(nearSource(),ground);
  return walkIndex(x,z,feet);
 }
 const meshMap=new Map();
 function mountMeshes(src){
  for(const b of src.buckets.values()){
   const key=b.part+'|'+b.mat;if(meshMap.has(key))continue;
   const m=new T.Mesh(toGeometry(b),mats[b.mat]);m.name=`launch_station.${b.part}.${b.mat}`;m.castShadow=true;m.receiveShadow=true;
   meshMap.set(key,m);partGroups.get(b.part).add(m);meshes.push(m);
  }
 }
 mountMeshes(far);
 const sign=createSignFace();sign.mesh.matrix.copy(far.signMatrix);partGroups.get('markings').add(sign.mesh);
 const farGeo=new Map([...far.buckets].map(([k,b])=>[k,toGeometry(b)]));
 for(const [k,m]of meshMap){m.geometry.dispose();m.geometry=farGeo.get(k);}
 let nearGeo=null;
 const earthFar=earthGeometry(env,groundColor,false);let earthNear=null;
 const earth=new T.Mesh(earthFar,groundMat);earth.name='launch_station.pad.earthwork';earth.receiveShadow=true;partGroups.get('pad').add(earth);
 const decalsFar=decalGeometry(false);let decalsNear=null;
 const decals=new T.Mesh(decalsFar,decalMat);decals.name='launch_station.markings';decals.receiveShadow=true;partGroups.get('markings').add(decals);
 let leavesMesh=instanced(far.leaves,leafGeo,leafMat,'leaf'),bladesMesh=instanced(far.blades,bladeGeo,bladeMat,'blade');
 for(const m of [leavesMesh,bladesMesh]){m.castShadow=false;m.receiveShadow=false;partGroups.get('vegetation').add(m);}
 leavesMesh.name='launch_station.vegetation.leaves';bladesMesh.name='launch_station.vegetation.grass';
 let farLeaves=far.leaves,farBlades=far.blades,nearLeaves=null,nearBlades=null;

 function setDetail(wantFine,detail=1){
  if(wantFine&&!nearGeo){
   nearSource();
   nearGeo=new Map([...nearS.buckets].map(([k,b])=>[k,toGeometry(b)]));
   mountMeshes(nearS);               // partes que só existem no nível próximo
   earthNear=earthGeometry(env,groundColor,true);decalsNear=decalGeometry(true);
   nearLeaves=nearS.leaves;nearBlades=nearS.blades;
  }
  if(wantFine!==fine){
   fine=wantFine;
   const src=fine?nearGeo:farGeo;
   for(const [k,m] of meshMap){const g=src.get(k);m.geometry=g||m.geometry;m.visible=!!g;}
   earth.geometry=fine?earthNear:earthFar;decals.geometry=fine?decalsNear:decalsFar;
   const L=fine?nearLeaves:farLeaves,Bl=fine?nearBlades:farBlades;
   for(const [old,items,geo,mat,kind,name] of [[leavesMesh,L,leafGeo,leafMat,'leaf','launch_station.vegetation.leaves'],[bladesMesh,Bl,bladeGeo,bladeMat,'blade','launch_station.vegetation.grass']]){
    const next=instanced(items,geo,mat,kind);next.name=name;next.castShadow=false;next.receiveShadow=false;
    old.parent.remove(old);old.dispose();partGroups.get('vegetation').add(next);
    if(kind==='leaf')leavesMesh=next;else bladesMesh=next;
   }
  }
  bladesMesh.count=Math.max(0,Math.round((fine?nearBlades:farBlades).length*(detail<.5?.45:detail<1?.75:1)));
 }
 function dispose(){
  sign.dispose();
  group.traverse(o=>{if((o.isMesh||o.isInstancedMesh)&&o!==sign.mesh&&o.geometry!==leafGeo&&o.geometry!==bladeGeo)o.geometry.dispose();});
  for(const g of [...farGeo.values(),...(nearGeo?nearGeo.values():[]),earthFar,earthNear,decalsFar,decalsNear])g?.dispose();
  for(const mat of [mats.metal,mats.concrete]){mat.map.dispose();mat.bumpMap.dispose();}
  leafGeo.dispose();bladeGeo.dispose();
  for(const m of [...Object.values(mats),groundMat,decalMat,leafMat,bladeBase,bladeMat])m.dispose();
 }
 return {
  group,setDetail,dispose,floorAt,isFine:()=>fine,partGroups,
  parts:{get leaves(){return leavesMesh;},get blades(){return bladesMesh;},earth,decals},
  environment:env,
  audit:()=>far.records
 };
}
