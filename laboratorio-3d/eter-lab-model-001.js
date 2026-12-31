// Entrada do laboratório abandonado do Projeto Éter: só a criação visual do modelo.
// Sistema local: origem no centro da soleira da porta, +Z para fora da fachada, +X à direita.
// Nada aqui lê o mundo nem o salvamento; o relevo chega por funções recebidas em `options`.
import * as T from 'three';
import {DOOR,FACE,CORNICE,PILLAR,WING_LEFT,BODY,PLATE,TERMINAL,JUNCTION_BOX,doorOpening,doorFrameOuter,corniceTop,faceTop}
 from './eter-lab-layout-001.js?v=001';
import {paintFacade,paintPlate} from './eter-lab-paint-001.js?v=001';

const PI=Math.PI,V=T.Vector3;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const stream=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const hashFallback=(x,z,s=0)=>{let n=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(s|0,1597334677);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
const noiseFallback=(x,z,s=0)=>{
 const ix=Math.floor(x),iz=Math.floor(z),u=smooth(x-ix),v=smooth(z-iz);
 return lerp(lerp(hashFallback(ix,iz,s),hashFallback(ix+1,iz,s),u),lerp(hashFallback(ix,iz+1,s),hashFallback(ix+1,iz+1,s),u),v);
};

const C={
 concrete:0xa9a596,foundation:0x6f6d62,rock:[0x9b9686,0x8d8a7c,0xa8a392,0x7f8174],
 steel:0x555c5c,steelDark:0x3b4143,doorSteel:0x5d4a3e,doorRim:0x6f6a5f,rust:0x8f4a26,rustDark:0x5b2f1c,bolt:0x7a7468,brown:0x5c3522,
 moss:0x58762e,mossDark:0x44601f,leaf:[0x5f9a3a,0x74ad42,0x4c8a32,0x86b84a],vine:0x4a3f24,root:0x5a3b22,
 bone:0xdcd4b8,boneDark:0xb9b094,helmet:0xa5602c,cable:0x15171a,glass:0x1b2224,shard:0x6c7a7c,void:0x0b0d0c,
 dirt:[0x6a5238,0x5b4630,0x735a3c],bush:[0x3f7a2b,0x4d8a34,0x5d9a3c],blade:[0x5aa03a,0x74b043,0x4a8a30,0x86b84a]
};

// ---------------------------------------------------------------------------------------------
// Construtor: acumula triângulos com cor por vértice e envelhecimento (ferrugem, musgo, sujeira).
function makeBuilder(hash,noise){
 const buckets=new Map();
 const tint=new T.Color(),c=new T.Color(),rusty=new T.Color(C.rust),rustDark=new T.Color(C.rustDark),
  mossy=new T.Color(C.moss),n=new V(),a=new V(),q=[new V(),new V(),new V()];
 const bucket=name=>{let b=buckets.get(name);if(!b)buckets.set(name,b={pos:[],col:[]});return b;};

 function paint(kind,p,ny,out){
  if(kind==='stone'){
   // Concreto: manchas, escorrimento vertical, escurecimento junto ao solo e musgo na base e nas faces voltadas para cima.
   const m=(.86+.24*noise(p.x*2.7+p.z*1.9,p.y*2.3,9))*(.93+.1*noise(p.x*7,p.y*.7,11))*(.7+.3*clamp((p.y+.2)/.9));
   out.multiplyScalar(m);
   const base=clamp((noise(p.x*3,p.z*3+p.y*2,10)-.4)*2.2)*clamp(1-p.y/.9);
   const top=ny>.6?clamp((noise(p.x*4,p.z*4,12)-.3)*1.8)*.55:0;
   out.lerp(mossy,Math.min(.8,base*.8+top));
  }else if(kind==='rock'){
   out.multiplyScalar(.84+.3*noise(p.x*3.3+p.z*2.1,p.y*2.9,14));
   if(ny>.55)out.lerp(mossy,clamp((noise(p.x*2.2,p.z*2.2,15)-.4)*1.6)*.5);
  }else if(kind==='metal'||kind==='door'){
   const blotch=noise(p.x*5.3+p.z*3,p.y*4.1,5),run=noise((p.x+p.z)*17,p.y*1.3,6);
   const bias=kind==='door'?.12:0;
   out.lerp(rusty,clamp((blotch-.52)*2+(run-.62)*1.3+bias+(1-clamp(p.y/1.2))*.22));
   out.lerp(rustDark,clamp((noise(p.x*13,p.y*11+p.z*7,7)-.7)*2.4)*.7);
   out.multiplyScalar(.84+.28*noise(p.x*11,p.y*9+p.z*7,8));
  }else if(kind==='organic'){
   out.multiplyScalar(.86+.26*noise(p.x*9,p.y*8+p.z*6,16));
  }
 }

 function add(name,geometry,color,kind='plain'){
  const g=geometry.index?geometry.toNonIndexed():geometry;
  if(g!==geometry)geometry.dispose();
  const p=g.attributes.position,b=bucket(name);tint.set(color);
  for(let i=0;i<p.count;i+=3){
   for(let j=0;j<3;j++)q[j].fromBufferAttribute(p,i+j);
   n.subVectors(q[1],q[0]).cross(a.subVectors(q[2],q[0])).normalize();
   // Variação por face: dá o aspecto facetado das formas de baixo polígono.
   const sx=Math.round((q[0].x+q[1].x+q[2].x)*8),sy=Math.round((q[0].y+q[1].y+q[2].y)*8),sz=Math.round((q[0].z+q[1].z+q[2].z)*8);
   const f=1+(hash(sx+sz*131,sy,17)-.5)*.11;
   for(const w of q){
    c.copy(tint);paint(kind,w,n.y,c);c.multiplyScalar(f);
    b.pos.push(w.x,w.y,w.z);b.col.push(c.r,c.g,c.b);
   }
  }
  g.dispose();
 }
 function geometry(name){
  const b=buckets.get(name);if(!b||!b.pos.length)return null;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(b.col,3));
  g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
  return g;
 }

 const M=new T.Matrix4(),Qt=new T.Quaternion(),Eu=new T.Euler(),P=new V(),S=new V();
 const put=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>g.applyMatrix4(M.compose(P.set(x,y,z),Qt.setFromEuler(Eu.set(rx,ry,rz)),S.set(sx,sy,sz)));
 function box(name,w,h,d,x,y,z,color,o={}){
  add(name,put(new T.BoxGeometry(w,h,d),x,y,z,o.rx,o.ry,o.rz),color,o.kind);
 }
 function rod(name,from,to,r,color,sides=5,kind){
  const dir=new V(to[0]-from[0],to[1]-from[1],to[2]-from[2]),len=dir.length();
  if(len<1e-4)return;
  const g=new T.CylinderGeometry(r,r,len,sides,1,false);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize()));
  add(name,g.translate((from[0]+to[0])/2,(from[1]+to[1])/2,(from[2]+to[2])/2),color,kind);
 }
 function strand(name,pts,r,color,sides,kind){for(let i=1;i<pts.length;i++)rod(name,pts[i-1],pts[i],r,color,sides,kind);}
 // Hexaedro irregular: 4 pontos da base e 4 do topo (mesma ordem de contorno). Orienta as faces para fora.
 const QUADS=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
 function hexa(name,pts,color,kind){
  const cen=new V();for(const p of pts)cen.add(new V(...p));cen.multiplyScalar(1/8);
  const pos=[];
  for(const [i0,i1,i2,i3] of QUADS){
   const A=new V(...pts[i0]),B=new V(...pts[i1]),Cc=new V(...pts[i2]),D=new V(...pts[i3]);
   const fc=A.clone().add(B).add(Cc).add(D).multiplyScalar(.25),nn=B.clone().sub(A).cross(Cc.clone().sub(A));
   const tris=nn.dot(fc.sub(cen))>=0?[A,B,Cc,A,Cc,D]:[A,Cc,B,A,D,Cc];
   for(const t of tris)pos.push(t.x,t.y,t.z);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  add(name,g,color,kind);
 }
 // Prisma de contorno livre (XY) extrudado em +Z, com furos opcionais.
 function poly(name,outer,holes,depth,z0,color,kind){
  const s=new T.Shape(outer.map(([x,y])=>new T.Vector2(x,y)));
  for(const h of holes||[])s.holes.push(new T.Path(h.map(([x,y])=>new T.Vector2(x,y))));
  add(name,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:1}).translate(0,0,z0),color,kind);
 }
 // Icosaedro deformado e achatado: pedras, arbustos e tufos de musgo.
 function blob(name,x,y,z,sx,sy,sz,color,kind,detail=1,disp=.18,ry=0,seed=3){
  const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const k=1+(noise(p.getX(i)*2.1+p.getY(i)*1.3+seed,p.getZ(i)*2.1+p.getY(i)*.7,23)-.5)*2*disp;
   p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k);
  }
  add(name,put(g,x,y,z,0,ry,0,sx,sy,sz),color,kind);
 }
 function disc(name,x,y,z,r,h,color,kind,sides=8,rx=PI/2,ry=0){
  add(name,put(new T.CylinderGeometry(r,r,h,sides),x,y,z,rx,ry,0),color,kind);
 }
 return {add,geometry,box,rod,strand,hexa,poly,blob,disc,put};
}

// ---------------------------------------------------------------------------------------------
// Terraplenagem: aterro sobre o telhado, no pátio e rampa de acabamento. Só cobre o relevo onde ele é
// mais baixo que a estrutura; onde a encosta é mais alta, o próprio terreno encobre a obra.
function earthFunctions(ground){
 const apron=(x,z)=>{
  if(z<-.5)return -Infinity;
  const dx=Math.max(0,-5.4-x,x-5.8),dz=Math.max(0,z-4.7);
  return -.12-.5*Math.hypot(dx,dz); // abaixo do topo das lajes (+.05)
 };
 const roof=(x,z)=>{
  if(z>-1.5)return -Infinity;
  const xc=clamp(x,CORNICE.x0,CORNICE.x1),back=Math.max(0,-1.7-z);
  return corniceTop(xc)-.14-.55*Math.abs(x-xc)-.42*back;
 };
 const fill=(x,z)=>Math.max(apron(x,z),roof(x,z));
 return {fill,surface:(x,z)=>Math.max(ground(x,z),fill(x,z)),ground};
}

function fillGeometry(earth,color,fine){
 const step=fine?.7:1,x0=-9.5,x1=8.5,z0=-10,z1=6,nx=Math.ceil((x1-x0)/step),nz=Math.ceil((z1-z0)/step);
 const S=[],Tt=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*step,z=z0+j*step;S.push(earth.fill(x,z));Tt.push(earth.ground(x,z));}
 const pos=[],col=[],out=[0,0,0],idx=(i,j)=>j*(nx+1)+i;
 const vertex=(i,j)=>{
  const x=x0+i*step,z=z0+j*step,y=Math.max(S[idx(i,j)],Tt[idx(i,j)])+.04;
  color(x,z,y,out);return [x,y,z,out[0],out[1],out[2]];
 };
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  let used=false;
  for(const [di,dj] of [[0,0],[1,0],[0,1],[1,1]])if(S[idx(i+di,j+dj)]>Tt[idx(i+di,j+dj)]+.02)used=true;
  if(!used)continue;
  const a=vertex(i,j),b=vertex(i,j+1),c=vertex(i+1,j),d=vertex(i+1,j+1);
  for(const v of [a,b,c,c,b,d]){pos.push(v[0],v[1],v[2]);col.push(v[3],v[4],v[5]);}
 }
 if(!pos.length)return null;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

// Manchas de terra batida: leques conformes ao terreno, sobre o aterro ou o relevo.
function dirtGeometry(earth,hash,fine){
 const pos=[],col=[],tint=new T.Color();
 const patches=[[-4.6,3.1,2.5,1.7],[-1.1,4.3,1.6,.7],[3.3,4.6,1.3,.6],[-6.7,1.0,1.2,.9]];
 patches.forEach(([cx,cz,rx,rz],k)=>{
  const n=fine?14:9,ring=[];
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,kk=.62+hash(k*31+i,7,41)*.5;
   ring.push([cx+Math.cos(a)*rx*kk,cz+Math.sin(a)*rz*kk]);
  }
  const mid=earth.surface(cx,cz)+.02;
  for(let i=0;i<n;i++){
   const p=ring[i],q=ring[(i+1)%n];
   tint.set(C.dirt[(i+k)%3]);
   const ya=earth.surface(p[0],p[1])+.02,yb=earth.surface(q[0],q[1])+.02;
   for(const [x,y,z,s] of [[cx,mid,cz,.0],[q[0],yb,q[1],-.1],[p[0],ya,p[1],.08]]){
    pos.push(x,y,z);col.push(tint.r*(1+s),tint.g*(1+s),tint.b*(1+s));
   }
  }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 g.computeVertexNormals();
 // Normais para cima, mesmo com a orientação dos leques variando.
 const nrm=g.attributes.normal;for(let i=0;i<nrm.count;i++)nrm.setXYZ(i,0,1,0);
 g.computeBoundingSphere();
 return g;
}

// ---------------------------------------------------------------------------------------------
// Estrutura fixa (concreto, metal e matéria orgânica), em versão simples ou detalhada.
function structure(fine,env){
 const {earth,hash,noise}=env,B=makeBuilder(hash,noise),r=stream(7717);
 const {add,box,rod,strand,hexa,poly,blob,disc,put}=B;
 const between=(a,b)=>a+(b-a)*r();
 const surf=earth.surface;

 // ---- Concreto armado: fundação, corpo, plinto, cornija inclinada e contraforte ----------------
 hexa('solid',[[-4.5,-3,0],[5,-3,0],[5,-3,BODY.z0],[-4.5,-3,BODY.z0],[-4.5,0,0],[5,0,0],[5,0,BODY.z0],[-4.5,0,BODY.z0]],C.foundation,'stone');
 // O corpo começa onde termina a fundação, sem duplicar a face traseira.
 const bodyPts=[[-4.1,0,-.5],[3.5,0,-.5],[3.5,0,BODY.z0],[-4.1,0,BODY.z0]];
 hexa('solid',[...bodyPts,[-4.1,faceTop(-4.1),-.5],[3.5,faceTop(3.5),-.5],[3.5,faceTop(3.5),BODY.z0],[-4.1,faceTop(-4.1),BODY.z0]],C.concrete,'stone');
 // Vão da porta: fundo escuro e batentes (nenhum interior é modelado).
 box('solid',DOOR.hw*2+.04,DOOR.h+.04,.04,0,DOOR.h/2,-.48,C.void,{kind:'plain'});
 box('solid',.06,DOOR.h,.5,-DOOR.hw-.03,DOOR.h/2,-.26,0x1b1d1b,{kind:'plain'});
 box('solid',.06,DOOR.h,.5,DOOR.hw+.03,DOOR.h/2,-.26,0x1b1d1b,{kind:'plain'});
 // Plinto saliente nos dois lados da porta.
 box('solid',2.4,.18,.2,-2.9,.09,.1,C.concrete,{kind:'stone'});
 box('solid',1.15,.18,.2,2.22,.09,.1,C.concrete,{kind:'stone'});
 // Cornija: laje inclinada que acompanha a encosta, com aba frontal.
 {
  const x0=CORNICE.x0,x1=CORNICE.x1,zf=CORNICE.proj,zb=CORNICE.back,t=CORNICE.thick;
  const b0=corniceTop(x0)-t,b1=corniceTop(x1)-t;
  hexa('solid',[[x0,b0,zf],[x1,b1,zf],[x1,b1,zb],[x0,b0,zb],[x0,b0+t,zf],[x1,b1+t,zf],[x1,b1+t,zb],[x0,b0+t,zb]],C.concrete,'stone');
  // Pingadeira: friso inferior na ponta da aba.
  hexa('solid',[[x0,b0-.07,zf-.06],[x1,b1-.07,zf-.06],[x1,b1-.07,zf],[x0,b0-.07,zf],[x0,b0,zf-.06],[x1,b1,zf-.06],[x1,b1,zf],[x0,b0,zf]],0x8e8b7d,'stone');
 }
 // Contraforte direito: perfil trapezoidal inclinado, canto inferior quebrado.
 const pillar=[[3,0],[4.2,0],[4.32,.32],[4.56,.26],[4.706,.62],[3.95,5.75],[2.8,5.75]];
 poly('solid',pillar,null,1.3,-1.05,C.concrete,'stone');
 box('solid',1.8,2.5,.25,3.9,-1.25,.125,C.foundation,{kind:'stone'});
 // Ala esquerda: muro enviesado que segue a encosta (alturas decrescentes para o fundo).
 {
  const [fx,fz]=WING_LEFT.from,[tx,tz]=WING_LEFT.to,len=Math.hypot(tx-fx,tz-fz);
  const ox=(tz-fz)/len*WING_LEFT.thick,oz=-(tx-fx)/len*WING_LEFT.thick; // normal para fora e para a frente
  hexa('solid',[[fx,-2.5,fz],[fx+ox,-2.5,fz+oz],[tx+ox,-2.5,tz+oz],[tx,-2.5,tz],
   [fx,WING_LEFT.h0,fz],[fx+ox,WING_LEFT.h0-.1,fz+oz],[tx+ox,WING_LEFT.h1-.1,tz+oz],[tx,WING_LEFT.h1,tz]],C.concrete,'stone');
 }
 // Ala direita curta, escondida atrás das rochas.
 hexa('solid',[[4.1,-2.5,-.6],[4.9,-2.5,-.2],[6.6,-2.5,-3],[5.4,-2.5,-3.3],[4.1,5.4,-.6],[4.9,5.2,-.2],[6.6,2.2,-3],[5.4,2.3,-3.3]],C.concrete,'stone');

 // ---- Piso fragmentado: lajes irregulares sobre o pátio -----------------------------------------
 {
  const xs=[-3,-1.6,-.1,1.4,2.9,4.4],zs=[.34,1.5,2.7,3.9],jit=(i,j,s)=>(hash(i*7+s,j*13,51)-.5)*.46;
  const corner=(i,j)=>[xs[i]+jit(i,j,1),zs[j]+jit(i,j,2)*.8];
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
   if(hash(i,j,52)<.13&&j>0)continue; // lajes ausentes deixam a terra à mostra
   const cs=[corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)];
   const cx=cs.reduce((s,p)=>s+p[0],0)/4,cz=cs.reduce((s,p)=>s+p[1],0)/4,gap=.93-hash(i,j,53)*.03;
   const tilt=(hash(i,j,54)-.5)*.07,top=.05+(hash(i,j,55)-.5)*.05;
   const pts=cs.map(([x,z],k)=>[cx+(x-cx)*gap,cz+(z-cz)*gap]);
   hexa('solid',[...pts.map(([x,z])=>[x,-1.2,z]),...pts.map(([x,z],k)=>[x,top+tilt*(k<2?1:-1)*(hash(i,j,56)<.5?1:-1)+(hash(i+k,j,57)-.5)*.03,z])],C.concrete,'stone');
   if(fine&&hash(i,j,58)<.55){
    // Rachadura dentro da laje.
    const a=pts[0],b=pts[2];
    strand('solid',[[lerp(a[0],b[0],.15),top+.03,lerp(a[1],b[1],.2)],[lerp(a[0],b[0],.45),top+.03,lerp(a[1],b[1],.5)+.08],[lerp(a[0],b[0],.8),top+.03,lerp(a[1],b[1],.75)]],.009,0x3b3a33,3,'plain');
   }
  }
  // Fragmentos soltos na borda das lajes.
  const chips=fine?16:7;
  for(let i=0;i<chips;i++){
   const x=between(-3.4,5),z=between(.3,4.4),s=between(.1,.28);
   hexa('solid',[[x-s,-.1,z-s*.7],[x+s,-.1,z-s*.5],[x+s*.8,-.1,z+s*.8],[x-s*.9,-.1,z+s*.6],[x-s*.8,.05+s*.25,z-s*.5],[x+s*.7,.04+s*.3,z-s*.4],[x+s*.6,.03+s*.2,z+s*.6],[x-s*.7,.05+s*.3,z+s*.5]],C.concrete,'stone');
  }
 }

 // ---- Rochas da encosta e pedras soltas ---------------------------------------------------------
 const rocks=[[6.6,-1.2,2.2,1],[5.9,.7,1.25,.8],[7.8,-3.2,3,1.1],[5.2,-3.4,2.4,1],[6.9,1.9,.8,.6],[-7,-1.6,2.3,1],[-5.9,1,1.1,.7],[-8.4,-3.4,3,1.1],[-6.6,2.7,.7,.6],[-4.7,-3.6,2,1],[2.2,-3.6,1.8,.9],[-1.2,-3.8,1.6,.9]];
 rocks.forEach(([x,z,s,sy],k)=>{
  const y=surf(x,z)+s*sy*.18;
  blob('solid',x,y,z,s*1.15,s*sy,s,C.rock[k%4],'rock',fine||s<1.5?1:0,.22,hash(k,3,61)*PI,k);
 });
 for(let i=0;i<(fine?22:9);i++){
  const x=between(-8,7.4),z=between(-1,5.4),s=between(.1,.3);
  if(x>-3.2&&x<4.7&&z>.1&&z<4.2&&r()<.8)continue;
  blob('solid',x,surf(x,z)+s*.22,z,s*1.2,s*.7,s,C.rock[i%4],'rock',0,.25,r()*PI,i);
 }

 // ---- Fendas, armaduras expostas e lascas no concreto -------------------------------------------
 const rebar=(x,y,z,dir,count,len)=>{
  for(let i=0;i<count;i++){
   const o=(i-(count-1)/2)*.07,a=[x+(dir[2]?o:0),y+(dir[2]?0:o),z+(dir[2]?0:o)],
    bend=[a[0]+dir[0]*len*.6,a[1]+dir[1]*len*.6+r()*.05,a[2]+dir[2]*len*.6];
   strand('metal',[a,bend,[bend[0]+dir[0]*len*.35+(r()-.5)*.08,bend[1]+dir[1]*len*.35-.1-r()*.1,bend[2]+dir[2]*len*.35]],.014,i%2?C.rust:C.brown,4,'metal');
  }
 };
 rebar(4.42,.22,.12,[1,.2,0],4,.5);                 // canto quebrado do contraforte
 rebar(CORNICE.x0-.02,corniceTop(CORNICE.x0)-.2,.05,[-1,.1,0],3,.45); // ponta esquerda da cornija
 rebar(2.55,.14,.04,[0,1,0],3,.3);                    // base da face, à direita da porta
 rebar(-5.4,1.1,-2.3,[-1,.3,0],2,.4);                 // ponta da ala esquerda
 if(fine){
  strand('metal',[[4.55,.4,.27],[4.45,.62,.27],[4.52,.82,.27]],.01,0x3b3a33,3,'plain');
  for(const pts of [[[3.8,3.2],[3.65,2.7],[3.72,2.1],[3.5,1.5]],[[3.2,5.2],[3.35,4.6],[3.2,4.1]],[[4.1,2.4],[3.95,1.9],[4.05,1.2]]])
   strand('solid',pts.map(([x,y])=>[x,y,.27]),.011,0x34332c,3,'plain');
  for(const pts of [[[-3.4,corniceTop(-3.4)-.1],[-3.3,corniceTop(-3.3)-.28]],[[1.4,corniceTop(1.4)-.06],[1.52,corniceTop(1.52)-.3]]])
   strand('solid',pts.map(([x,y])=>[x,y,CORNICE.proj+.01]),.01,0x34332c,3,'plain');
 }

 // ---- Moldura da porta blindada (a folha fica em módulo próprio) ---------------------------------
 poly('metal',doorFrameOuter(),[doorOpening()],DOOR.frameDepth,0,C.steelDark,'door');
 box('metal',(DOOR.hw+DOOR.band)*2+.1,.08,.55,0,.03,.28,C.steel,{kind:'metal'});
 for(const sx of [-1,1]){
  const hw=DOOR.hw+DOOR.band;
  for(const [x,y] of [[sx*(hw-.14),.2],[sx*(hw-.14),DOOR.hMain-.02],[sx*(hw-.62),DOOR.h+.02]]){
   disc('metal',x,y,DOOR.frameDepth+.02,.15,.05,C.steel,'door',8);
   for(let k=0;k<(fine?6:3);k++){
    const a=k*2*PI/(fine?6:3);
    disc('metal',x+Math.cos(a)*.09,y+Math.sin(a)*.09,DOOR.frameDepth+.07,.026,.05,C.bolt,'door',6);
   }
  }
 }
 if(fine)for(let y=.45;y<DOOR.hMain;y+=.34)for(const sx of [-1,1])
  disc('metal',sx*(DOOR.hw+DOOR.band/2),y,DOOR.frameDepth+.02,.024,.04,C.bolt,'door',6);

 // ---- Tubulações, caixa de passagem e cabos antigos ---------------------------------------------
 for(const x of [-3.62,-3.38]){
  const top=faceTop(x)-.04;
  rod('metal',[x,2.45,.12],[x,top,.12],.055,C.steel,6,'metal');
  disc('metal',x,top-.01,.12,.1,.05,C.steelDark,'metal',6,0);
  for(let y=2.9;y<top-.2;y+=.8)box('metal',.16,.07,.12,x,y,.1,C.steelDark,{kind:'metal'});
 }
 // Cotovelo que desce até a cabeça do terminal, partido ao meio.
 rod('metal',[-3.62,2.45,.12],[-3.52,2.02,.32],.055,C.steel,6,'metal');
 rod('metal',[-3.38,2.45,.12],[-3.3,2.18,.22],.055,C.steel,6,'metal');
 // Caixa de passagem com a tampa solta.
 box('metal',.5,.34,.18,JUNCTION_BOX.x,JUNCTION_BOX.y,.1,C.steelDark,{kind:'metal'});
 box('metal',.5,.34,.03,JUNCTION_BOX.x+.32,JUNCTION_BOX.y-.06,.2,C.steel,{kind:'metal',ry:-.9,rz:.18});
 const cable=C.cable,jb=JUNCTION_BOX;
 strand('metal',[[jb.x-.2,jb.y-.17,.12],[jb.x-.3,jb.y-.5,.16],[jb.x-.6,jb.y-.78,.18],[jb.x-1.1,jb.y-.82,.17],[jb.x-1.5,jb.y-.6,.16],[-3.52,2.5,.14]],.014,cable,4,'plain');
 strand('metal',[[jb.x-.08,jb.y-.17,.12],[jb.x-.1,jb.y-.55,.16],[jb.x-.02,jb.y-.95,.2],[jb.x-.08,jb.y-1.2,.28]],.012,cable,4,'plain');
 strand('metal',[[jb.x+.2,jb.y+.17,.12],[jb.x+.45,jb.y+.5,.14],[jb.x+.7,jb.y+.9,.12],[jb.x+1.05,jb.y+1.3,.12]],.013,cable,4,'plain');
 if(fine){
  for(const x of [jb.x-.2,jb.x+.2])for(const dy of [-.12,.12])disc('metal',x,jb.y+dy,.2,.022,.03,C.bolt,'metal',6);
  strand('metal',[[-3.5,2.45,.13],[-3.2,2.55,.15],[-2.9,2.5,.18],[-2.6,2.6,.2]],.01,cable,4,'plain');
 }

 // ---- Terminal de acesso destruído ---------------------------------------------------------------
 {
  const tx=TERMINAL.x,tz=TERMINAL.z;
  box('metal',.46,.06,.46,tx,.03,tz,C.steelDark,{kind:'metal'});
  for(const dx of [-.16,.16])for(const dz of [-.16,.16])disc('metal',tx+dx,.075,tz+dz,.03,.04,C.bolt,'metal',6,0);
  box('metal',.17,1.1,.17,tx,.62,tz,C.steel,{kind:'metal',rz:.015});
  // Cabeça amassada e levemente inclinada.
  box('metal',.58,.8,.38,tx,1.55,tz+.02,C.steelDark,{kind:'metal',rz:.05,ry:.06});
  box('metal',.62,.08,.42,tx-.01,1.97,tz+.02,C.steel,{kind:'metal',rz:.1,ry:.06});
  box('metal',.4,.34,.03,tx,1.7,tz+.22,C.glass,{kind:'plain',rz:.05,ry:.06});
  // Tela quebrada: cacos claros sobre o vidro escuro.
  for(let i=0;i<(fine?11:5);i++){
   const sx=tx+(r()-.5)*.34,sy=1.7+(r()-.5)*.28,w=.05+r()*.09;
   box('metal',w,w*.35,.012,sx,sy,tz+.24,i%3?C.shard:0x2c3436,{kind:'plain',rz:r()*PI,rx:(r()-.5)*.4});
  }
  rod('metal',[tx-.15,1.58,tz+.245],[tx+.12,1.82,tz+.245],.006,0xa9b5b2,3,'plain');
  rod('metal',[tx+.05,1.55,tz+.245],[tx-.1,1.84,tz+.245],.006,0xa9b5b2,3,'plain');
  // Teclado e ranhura.
  for(let ky=0;ky<3;ky++)for(let kx=0;kx<3;kx++)
   if(!(ky===0&&kx===2)||fine)box('metal',.07,.05,.03,tx-.12+kx*.12,1.36-ky*.075,tz+.22,0x8a8878,{kind:'metal'});
  box('metal',.2,.025,.03,tx,1.22,tz+.22,0x151719,{kind:'plain'});
  // Cabo arrancado pendendo da base da cabeça até o chão.
  strand('metal',[[tx+.18,1.16,tz+.1],[tx+.26,.9,tz+.16],[tx+.2,.55,tz+.3],[tx+.34,.2,tz+.52],[tx+.5,.06,tz+.66]],.014,cable,4,'plain');
 }

 // ---- Placa de atenção: fixação e verso (a face é pintada à parte) ------------------------------
 {
  const rz=-.035;
  box('metal',PLATE.w+.08,PLATE.h+.08,.035,PLATE.x,PLATE.y,.03,C.steelDark,{kind:'metal',rz});
  for(const [dx,dy] of [[-1,1],[1,1],[-1,-1]])disc('metal',PLATE.x+dx*(PLATE.w/2+.01),PLATE.y+dy*(PLATE.h/2+.01),.072,.025,.03,C.bolt,'metal',6);
 }

 // ---- Matéria orgânica: raízes, trepadeiras e musgo ---------------------------------------------
 const roots=(list)=>{
  for(const [x,len,seed] of list){
   const rr=stream(seed),pts=[new V(x,corniceTop(x)+.04,.18),new V(x+(rr()-.5)*.2,corniceTop(x)+.01,CORNICE.proj+.02),new V(x+(rr()-.5)*.2,corniceTop(x)-.3,CORNICE.proj+.04)];
   let px=x,py=corniceTop(x)-.55;
   for(let d=0;d<len;d+=.3+rr()*.2){px+=(rr()-.5)*.34;pts.push(new V(px,py,.1+rr()*.04));py-=.3+rr()*.2;}
   const curve=new T.CatmullRomCurve3(pts),segs=fine?pts.length*3:pts.length*2;
   const rad=.034+rr()*.016;
   add('organic',new T.TubeGeometry(curve,segs,rad,fine?5:4,false),C.root,'organic');
   if(fine&&rr()<.7){ // ramificação fina
    const k=Math.floor(pts.length*(.4+rr()*.3)),b=[pts[k],new V(pts[k].x+(rr()-.5)*.5,pts[k].y-.22,.1),new V(pts[k].x+(rr()-.5)*.7,pts[k].y-.5-rr()*.3,.09)];
    add('organic',new T.TubeGeometry(new T.CatmullRomCurve3(b),6,.015,4,false),C.root,'organic');
   }
  }
 };
 // Longe da inscrição (x de -1,1 a 1,5), para o texto continuar legível.
 roots([[-4.05,1.2,1],[-3.75,1.7,2],[-3.45,1.3,3],[-3.15,2,4],[-2.85,1.1,5],[-2.55,1.5,6],
  [1.65,1.2,7],[1.8,1.5,8],[2.05,1.1,9],[1.95,2.3,10],[2.2,1.7,11],[2.4,2.5,12],[2.85,1.3,13],[3.3,.9,14]]);
 // Raiz grossa que atravessa a fenda do lado direito.
 {
  const pts=[[1.9,corniceTop(1.9)-.4,.1],[2,3.9,.1],[2.1,3.5,.11],[2.25,3.1,.1],[2.4,2.6,.1],[2.35,2.1,.1]].map(p=>new V(...p));
  add('organic',new T.TubeGeometry(new T.CatmullRomCurve3(pts),fine?16:8,.05,fine?5:4,false),C.root,'organic');
 }
 // Musgo: cornija, base, laterais e piso.
 const mossAt=(x,y,z,s,k)=>blob('organic',x,y,z,s*1.2,s*.34,s*.9,k%2?C.moss:C.mossDark,'organic',fine?1:0,.2,k,k+9);
 for(let i=0;i<(fine?26:12);i++){
  const x=between(CORNICE.x0+.2,CORNICE.x1-.2);
  mossAt(x,corniceTop(x)+.01,between(-.2,.4),between(.12,.3),i);
 }
 for(let i=0;i<(fine?40:16);i++){
  const x=between(-4.4,4.6),z=between(-.2,.5);
  if(Math.abs(x)<DOOR.hw+.4)continue;
  mossAt(x,surf(x,z)+.02,z,between(.1,.34),i+30);
 }
 for(let i=0;i<(fine?16:6);i++){
  const x=between(-3,4.4),z=between(.4,4.2);
  mossAt(x,.06,z,between(.08,.22),i+80);
 }

 // ---- Restos: capacete, crânio, costelas e ossos ------------------------------------------------
 const bone=(a,b,rd=.014)=>{
  rod('organic',a,b,rd,C.bone,5,'plain');
  for(const p of [a,b])blob('organic',p[0],p[1],p[2],rd*1.9,rd*1.7,rd*1.9,C.boneDark,'plain',0,.2);
 };
 {
  // Capacete industrial, meio tombado.
  const hx=-4,hz=2.45,hy=surf(hx,hz)+.03;
  add('organic',put(new T.SphereGeometry(.15,fine?10:7,fine?5:3,0,2*PI,0,PI/2),hx,hy+.02,hz,.3,.4,.18,1,.78,1.12),C.helmet,'metal');
  add('organic',put(new T.CylinderGeometry(.17,.185,.02,fine?12:8),hx,hy+.03,hz+.02,.3,.4,.18,1,1,1.25),C.helmet,'metal');
  box('organic',.045,.05,.26,hx-.01,hy+.155,hz,C.rust,{kind:'metal',rx:.3,ry:.4,rz:.18});
  // Crânio com mandíbula e órbitas.
  const sx=-5.7,sz=3.45,sy=surf(sx,sz);
  blob('organic',sx,sy+.1,sz,.1,.092,.112,C.bone,'plain',fine?1:0,.08,.7,40);
  box('organic',.075,.03,.07,sx+.02,sy+.05,sz+.075,C.boneDark,{kind:'plain',ry:.7});
  for(const d of [-1,1])blob('organic',sx+d*.03+.03,sy+.115,sz+.085,.026,.026,.02,0x15130f,'plain',0,.1,0,d);
  box('organic',.02,.03,.02,sx+.035,sy+.08,sz+.11,0x15130f,{kind:'plain',ry:.7});
  // Costelas: caixa torácica com coluna.
  const rx0=-4.95,rz0=3.15,ry0=surf(rx0,rz0);
  rod('organic',[rx0,ry0+.06,rz0],[rx0+.05,ry0+.06,rz0+.55],.014,C.bone,5,'plain');
  for(let i=0;i<(fine?7:4);i++){
   const t=i/(fine?6:3),s=.8+Math.sin(t*PI)*.45;
   add('organic',put(new T.TorusGeometry(.12*s,.011,4,fine?9:6,PI),rx0+.05*t,ry0+.06,rz0+.06+t*.46,.15*(r()-.5),(r()-.5)*.15,0),C.bone,'plain');
  }
  // Ossos longos espalhados.
  bone([-5.9,surf(-5.9,4.5)+.06,4.5],[-5.45,surf(-5.5,4.4)+.06,4.62]);
  bone([-5.15,surf(-5.1,4.3)+.06,4.35],[-4.8,surf(-4.8,4.1)+.06,4.2],.011);
  bone([-3.3,surf(-3.3,2.6)+.06,2.55],[-2.95,surf(-3,2.7)+.06,2.78],.012);
  if(fine){
   bone([-6.3,surf(-6.3,3.3)+.06,3.3],[-6.05,surf(-6,3)+.06,3.1],.01);
   bone([-4.4,surf(-4.4,3.8)+.06,3.9],[-4.25,surf(-4.2,3.6)+.06,3.6],.009);
  }
 }

 // ---- Arbustos de baixo polígono nas laterais ------------------------------------------------------
 [[-7.3,2,.8],[-7,4.9,.55],[5.9,2.4,.7],[-3.9,-.4,.45],[4.7,.5,.4]].forEach(([x,z,s],k)=>{
  blob('organic',x,surf(x,z)+s*.45,z,s*1.2,s*.9,s,C.bush[k%3],'plain',fine?1:0,.14,k,k+50);
 });

 return {
  solid:B.geometry('solid'),metal:B.geometry('metal'),organic:B.geometry('organic')
 };
}

// ---------------------------------------------------------------------------------------------
// Folha da porta: peça independente, com a dobradiça na origem (pronta para girar em Y).
function leafGeometry(side,fine,env){
 const B=makeBuilder(env.hash,env.noise),{box,rod,disc,poly,add}=B;
 const hw=DOOR.hw,Lw=hw-.015,h=DOOR.h,hm=DOOR.hMain,ch=DOOR.chamfer,z0=DOOR.leafZ,t=DOOR.leafT;
 const X=u=>side*(hw-u); // u: distância da dobradiça, em direção ao centro
 const outline=[[0,0],[Lw,0],[Lw,h],[ch,h],[0,hm]].map(([u,y])=>[X(u),y]);
 poly('l',outline,null,t,z0,C.doorSteel,'door');
 const zr=z0+t+.02,rim=.12,face=z0+t;
 const bar=(u0,u1,y0,y1,depth=.04,color=C.doorRim)=>box('l',Math.abs(X(u1)-X(u0)),y1-y0,depth,(X(u0)+X(u1))/2,(y0+y1)/2,face+depth/2,color,{kind:'door'});
 bar(0,Lw,0,rim);bar(Lw-rim,Lw,0,h);bar(ch,Lw,h-rim,h);bar(0,rim,0,hm);
 // Chanfro superior externo.
 {
  const a=[X(0),hm-.04,zr],b=[X(ch),h-.04,zr];
  rod('l',a,b,.05,C.doorRim,4,'door');
 }
 // Reforços diagonais em chevron, convergindo para a barra de trava.
 const beam=(u0,y0,u1,y1)=>{
  const a=[X(u0),y0],b=[X(u1),y1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  box('l',len,.13,.06,(a[0]+b[0])/2,(a[1]+b[1])/2,face+.03,C.doorRim,{kind:'door',rz:ang});
 };
 beam(.18,2.4,Lw-.25,1.5);beam(.18,.3,Lw-.25,1.1);
 // Barra de trava horizontal, ganchos e suportes.
 bar(.04,Lw,1.17,1.34,.07,C.steel);
 for(const u of [.38,.82,1.2]){
  box('l',.14,.4,.1,X(u),1.255,face+.05,C.steelDark,{kind:'door'});
  disc('l',X(u),1.255,face+.115,.03,.04,C.bolt,'door',6);
 }
 // Trinco que atravessa o centro: só na folha esquerda, sobrepondo a direita.
 if(side<0){box('l',.34,.1,.09,X(Lw)+.14,1.255,face+.1,C.steel,{kind:'door'});disc('l',X(Lw)+.14,1.255,face+.16,.035,.05,C.bolt,'door',6);}
 // Placas de reforço redondas nos cantos, com parafusos.
 for(const [u,y] of [[.26,.26],[Lw-.26,.26],[.3,hm-.2],[Lw-.3,h-.26]]){
  disc('l',X(u),y,face+.03,.14,.05,C.doorRim,'door',8);
  for(let k=0;k<(fine?6:3);k++){
   const a=k*2*PI/(fine?6:3);
   disc('l',X(u)+Math.cos(a)*.085,y+Math.sin(a)*.085,face+.07,.024,.05,C.bolt,'door',6);
  }
 }
 // Barris das dobradiças, salientes na borda externa.
 for(const y of [.4,1.4,2.3])add('l',B.put(new T.CylinderGeometry(.065,.065,.34,fine?8:6),X(-.015),y,z0+t*.5,0,0,0),C.steelDark,'door');
 if(fine){
  for(let y=.3;y<h-.2;y+=.3)for(const u of [rim/2,Lw-rim/2])if(y<(u<ch?hm-.15:h-.2))disc('l',X(u),y,face+.05,.02,.035,C.bolt,'door',6);
  for(let u=.35;u<Lw-.2;u+=.3){disc('l',X(u),.06,face+.05,.02,.035,C.bolt,'door',6);}
 }
 const g=B.geometry('l');
 g.translate(-side*hw,0,-z0);g.computeBoundingSphere();g.computeBoundingBox();
 return g;
}

// Face de concreto: plano frontal com o vão da porta recortado.
function faceGeometry(){
 const outline=[[FACE.x0,0],[FACE.x1,0],[FACE.x1,faceTop(FACE.x1)],[FACE.x0,faceTop(FACE.x0)]];
 const s=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));
 s.holes.push(new T.Path(doorOpening().map(([x,y])=>new T.Vector2(x,y))));
 const g=new T.ShapeGeometry(s),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-FACE.x0)/(FACE.x1-FACE.x0),p.getY(i)/FACE.H);
 g.translate(0,0,.004);g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

// ---------------------------------------------------------------------------------------------
// Vegetação instanciada: trepadeiras com folhas e tufos de capim (com o vento do ambiente).
function vineItems(earth,hash,fine){
 const items=[],r=stream(9131),between=(a,b)=>a+(b-a)*r();
 const leaf=(x,y,z,s)=>items.push({x,y,z,s,rz:r()*PI,ry:(r()-.5)*.9,c:C.leaf[Math.floor(r()*4)]});
 const per=fine?3:1;
 // Trepadeiras que pendem da cornija e cobrem parte da face (esquerda e direita).
 const hang=(x,len,seed)=>{
  const rr=stream(seed);let px=x,py=corniceTop(x)+.02;
  const steps=Math.ceil(len/.14);
  for(let i=0;i<=steps;i++){
   const z=i<2?CORNICE.proj+.04:.11+rr()*.04;
   px+=(rr()-.5)*.09;py-=i<2?.06:.14;
   for(let k=0;k<per;k++)leaf(px+(rr()-.5)*.16,py+(rr()-.5)*.1,z+rr()*.03,(fine?.065:.1)+rr()*.04);
  }
 };
 [[-3.9,1.5,1],[-3.5,1.1,2],[-3,1.9,3],[-2.7,1.3,4],[-2.3,.9,5],[1.7,1.4,6],[1.9,1.8,7],[2.5,1.2,8],[3.1,1.6,9],[3.6,1,10]].forEach(([x,l,s])=>hang(x,l,s));
 // Folhagem sobre a cornija e o contraforte.
 for(let i=0;i<(fine?40:16);i++){
  const x=between(CORNICE.x0,CORNICE.x1);leaf(x,corniceTop(x)+.08,between(-.4,.45),(fine?.09:.14)+r()*.06);
 }
 // Trepadeira do pé do contraforte e da ala esquerda.
 for(let i=0;i<(fine?34:14);i++){
  const t=r(),x=2.9+t*.3+r()*.15,y=.2+t*1.6;leaf(x,y,.28+r()*.05,(fine?.07:.11)+r()*.04);
 }
 for(let i=0;i<(fine?22:9);i++){const y=.3+r()*1.8;leaf(-4.2+(r()-.5)*.3,y,.2+r()*.2,(fine?.07:.11)+r()*.04);}
 // Folhas jogadas sobre os ossos e o capacete.
 for(const [x,z] of [[-5.7,3.45],[-4.95,3.4],[-4,2.45],[-3.3,2.65],[-5.6,4.5]])for(let i=0;i<(fine?6:2);i++){
  const lx=x+(r()-.5)*.4,lz=z+(r()-.5)*.35;leaf(lx,earth.surface(lx,lz)+.1+r()*.05,lz,(fine?.08:.12)+r()*.05);
 }
 return items;
}
function bladeItems(earth,hash,fine){
 const items=[],r=stream(4409),between=(a,b)=>a+(b-a)*r();
 const tuft=(x,z,s,count)=>{
  const y=earth.surface(x,z);
  for(let i=0;i<count;i++){
   const a=r()*2*PI,tilt=.3+r()*.55,h=(.3+r()*.5)*s;
   items.push({x:x+Math.cos(a)*.05,y:y+h*.45,z:z+Math.sin(a)*.05,h,rx:Math.sin(a)*tilt,rz:-Math.cos(a)*tilt,w:.8+r()*.8,c:C.blade[Math.floor(r()*4)]});
  }
 };
 const n=fine?64:26;
 for(let i=0;i<n;i++){
  const x=between(-8,7),z=between(-1.2,5.6);
  const slab=x>-2.7&&x<4.2&&z>.2&&z<4.1;
  if(slab&&r()<.9)continue;
  if(x>-5.8&&x<-3&&z>2&&z<4.6&&r()<.3)continue;
  tuft(x,z,.8+r()*.6,fine?5:3);
 }
 // Tufos junto aos ossos, ao capacete, à base do contraforte e do terminal.
 for(const [x,z,s] of [[-5.55,3.6,1],[-4.8,3.6,.9],[-4.1,2.3,.9],[-5.8,4.6,1],[-3.2,2.7,.8],[-3.9,.1,1],[2.7,.4,.9],[4.6,.7,1.1],[-6.2,.5,1.2],[-2.9,.6,.8]])
  tuft(x,z,s,fine?7:4);
 return items;
}

function instanceBuild(items,geometry,material){
 const mesh=new T.InstancedMesh(geometry,material,Math.max(1,items.length)),d=new T.Object3D(),col=new T.Color();
 items.forEach((a,i)=>{
  d.position.set(a.x,a.y,a.z);d.rotation.set(a.rx||0,a.ry||0,a.rz||0);
  d.scale.set(a.w??a.s,a.h??(a.s*.62),a.w??(a.s*.5));d.updateMatrix();mesh.setMatrixAt(i,d.matrix);
  mesh.setColorAt(i,col.set(a.c));
 });
 mesh.count=items.length;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 mesh.computeBoundingSphere();mesh.frustumCulled=true;
 return mesh;
}

// ---------------------------------------------------------------------------------------------
export function createEterLabModel(options={}){
 const {ground=()=>0,color,math,windMaterial}=options;
 const hash=math?.hash??hashFallback,noise=math?.noise??noiseFallback;
 const earth=earthFunctions(ground),env={earth,hash,noise};
 const groundColor=color??((x,z,y,out)=>{out[0]=.25;out[1]=.37;out[2]=.2;});
 const group=new T.Group();group.name='eter_lab_entrance_model';

 const solidMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,metalness:0,flatShading:true});
 const metalMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.32,flatShading:true});
 const organicMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,flatShading:true});
 const groundMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,flatShading:true});
 const faceTex=paintFacade(),plateTex=paintPlate();
 const faceMat=new T.MeshStandardMaterial({map:faceTex,color:faceTex?0xffffff:0xa8a496,roughness:.95,metalness:0});
 const plateMat=new T.MeshStandardMaterial({map:plateTex,color:plateTex?0xffffff:0xcdbf96,roughness:.78,metalness:.12});
 const leafMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.38,flatShading:true});
 const vineMat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide});
 const bladeBase=new T.MeshLambertMaterial({side:T.DoubleSide});
 const bladeMat=windMaterial?windMaterial(bladeBase,'grass'):bladeBase;

 const mk=(g,mat,name,shadow=true)=>{
  const m=new T.Mesh(g||new T.BufferGeometry(),mat);m.name=name;m.castShadow=shadow;m.receiveShadow=true;return m;
 };
 const far=structure(false,env);let near=null;
 const solid=mk(far.solid,solidMat,'eter_lab_concrete'),metal=mk(far.metal,metalMat,'eter_lab_metal'),organic=mk(far.organic,organicMat,'eter_lab_organic');

 const face=mk(faceGeometry(),faceMat,'eter_lab_face',false);
 const plate=mk(new T.PlaneGeometry(PLATE.w,PLATE.h),plateMat,'eter_lab_warning_plate',false);
 plate.position.set(PLATE.x,PLATE.y,PLATE.z+.03);plate.rotation.z=-.035;

 // Folhas da porta: pivôs independentes, preparados para animação futura.
 const doors=new T.Group();doors.name='eter_lab_door';
 const leaves=[-1,1].map(side=>{
  const geo={far:leafGeometry(side,false,env),near:null};
  const mesh=mk(geo.far,leafMat,side<0?'eter_lab_door_leaf_left':'eter_lab_door_leaf_right');
  const pivot=new T.Group();pivot.name=side<0?'eter_lab_door_left_pivot':'eter_lab_door_right_pivot';
  pivot.position.set(side*DOOR.hw,0,DOOR.leafZ);
  // Aberta para fora: esquerda gira para -Y e direita para +Y.
  pivot.userData={animationReady:true,closedRotationY:0,hingeSide:side,openRotationSign:side<0?-1:1,leaf:mesh.name};
  pivot.add(mesh);doors.add(pivot);
  return {side,pivot,mesh,geo};
 });

 const dirt=mk(dirtGeometry(earth,hash,false),groundMat,'eter_lab_dirt',false);
 const fillFar=fillGeometry(earth,groundColor,false);let fillNear=null;
 const fill=mk(fillFar,groundMat,'eter_lab_earthwork',false);

 // Folhas e capim instanciados. Os tufos reutilizam o vento do ambiente.
 const vinesFar=vineItems(earth,hash,false),bladesFar=bladeItems(earth,hash,false);
 let vinesNear=null,bladesNear=null;
 const leafGeo=new T.OctahedronGeometry(1,0);
 const bladeGeo=new T.ConeGeometry(.07,1,3);
 let vines=instanceBuild(vinesFar,leafGeo,vineMat),blades=instanceBuild(bladesFar,bladeGeo,bladeMat);
 vines.name='eter_lab_vine_leaves';blades.name='eter_lab_grass';
 for(const m of [vines,blades]){m.castShadow=false;m.receiveShadow=false;}

 const structureGroup=new T.Group();structureGroup.name='eter_lab_structure';
 structureGroup.add(solid,metal,organic,face,plate,doors);
 const nature=new T.Group();nature.name='eter_lab_nature';nature.add(fill,dirt,vines,blades);
 group.add(structureGroup,nature);

 let fine=false;
 function swapInstances(next,current,name){
  next.name=name;next.castShadow=false;next.receiveShadow=false;
  nature.remove(current);current.dispose();nature.add(next);return next;
 }
 // O nível detalhado é construído sob demanda e guardado: alternar não recria nada.
 function setDetail(wantFine,detail=1){
  if(wantFine&&!near){
   near=structure(true,env);
   for(const l of leaves)l.geo.near=leafGeometry(l.side,true,env);
   fillNear=fillGeometry(earth,groundColor,true);
   vinesNear=vineItems(earth,hash,true);bladesNear=bladeItems(earth,hash,true);
  }
  if(wantFine!==fine){
   fine=wantFine;
   const src=fine?near:far;
   solid.geometry=src.solid||solid.geometry;metal.geometry=src.metal||metal.geometry;organic.geometry=src.organic||organic.geometry;
   for(const l of leaves)l.mesh.geometry=fine?l.geo.near:l.geo.far;
   fill.geometry=(fine?fillNear:fillFar)||fill.geometry;
   vines=swapInstances(instanceBuild(fine?vinesNear:vinesFar,leafGeo,vineMat),vines,'eter_lab_vine_leaves');
   blades=swapInstances(instanceBuild(fine?bladesNear:bladesFar,bladeGeo,bladeMat),blades,'eter_lab_grass');
  }
  // Perfis gráficos baixos desenham menos capim, sem recriar geometria.
  blades.count=Math.max(1,Math.round((fine?bladesNear:bladesFar).length*(detail<.5?.45:detail<1?.75:1)));
 }
 function dispose(){
  group.traverse(o=>{if(o.isMesh||o.isInstancedMesh){if(o.geometry!==leafGeo&&o.geometry!==bladeGeo)o.geometry.dispose();}});
  for(const l of leaves){l.geo.far.dispose();l.geo.near?.dispose();}
  near&&[near.solid,near.metal,near.organic].forEach(g=>g?.dispose());
  fillNear?.dispose();leafGeo.dispose();bladeGeo.dispose();
  for(const m of [solidMat,metalMat,organicMat,groundMat,faceMat,plateMat,leafMat,vineMat,bladeBase,bladeMat])m.dispose();
  faceTex?.dispose();plateTex?.dispose();
 }
 return {
  group,setDetail,dispose,isFine:()=>fine,
  parts:{leaves:leaves.map(l=>l.pivot),face,plate,solid,metal,organic,fill,dirt,get vines(){return vines;},get blades(){return blades;}},
  environment:earth
 };
}
