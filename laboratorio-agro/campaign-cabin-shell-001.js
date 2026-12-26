// Casca da cabana inicial: fundação, tábuas, telhado de zinco, chaminé, varanda, barril e toco.
// Eixo local: +Z é a fachada (estrada); a cumeeira corre em X. Tudo vira poucas malhas com cor por vértice.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CABIN} from './campaign-arrival-001.js?v=004';

const WALL=1.71,SIDE=1.89,BASE=.28,ROW=.2078,ROWS=9,TOP=BASE+ROW*ROWS;
const PITCH=.74,ROOF=1.80,EAVE=2.0,PLATE=2.25,RIDGE=PLATE+ROOF*PITCH;
const roofY=z=>RIDGE-Math.abs(z)*PITCH;
const WOOD=[0x9a8568,0x877258,0xa8937a,0x776550,0x918069,0xb09c80],MOSS=[0x878062,0x8f8868];
const TRIM=0x66523a,DARK=0x3c3024,STONE=[0x8f9190,0x7d8081,0x9c9b95,0x868275],
 TIN=[0x8a7a6b,0x9a9993,0x7f6656,0x7d807b,0x8c7262,0x817b69,0x9f9a90],BRICK=[0x96553f,0x874a37],IRON=0x4b5150;

// Sorteio fixo: a cabana é sempre idêntica, em qualquer aparelho e em qualquer save.
function dice(seed){let s=seed>>>0;return ()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};}

export function paint(geometry,color,shade=1){
 const g=geometry.index?geometry.toNonIndexed():geometry;if(g!==geometry)geometry.dispose();
 const c=new T.Color(color).multiplyScalar(shade),n=g.attributes.position.count,a=new Float32Array(n*3);
 for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}
 g.setAttribute('color',new T.BufferAttribute(a,3));return g;
}
export function mergeInto(parent,list,material,name=''){
 if(!list.length)return null;
 const g=mergeGeometries(list);list.forEach(v=>v.dispose());
 if(!g)throw Error('Peças da cabana incompatíveis: '+name);
 const m=new T.Mesh(g,material);m.name=name;parent.add(m);return m;
}

export function makeCabinShell(root,{wood,plain,tin}){
 const rnd=dice(71),pick=a=>a[Math.floor(rnd()*a.length)],jitter=n=>(rnd()-.5)*2*n;
 const W=[],P=[],R=[];
 // Tábua com o veio sempre ao longo do comprimento. axis: direção do comprimento.
 function board(list,axis,x,y,z,len,h,d,color,{turn=0,tilt=0,shade=.9+rnd()*.2}={}){
  const g=new T.BoxGeometry(len,h,d),uv=g.attributes.uv,o=rnd();
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*len*.8+o,uv.getY(i)*.35+o*3);
  if(turn)g.rotateZ(turn);if(tilt)g.rotateX(tilt);
  if(axis==='z')g.rotateY(Math.PI/2);else if(axis==='y')g.rotateZ(Math.PI/2);
  list.push(paint(g.translate(x,y,z),color,shade));
 }
 // Viga inclinada entre dois pontos no plano YZ (caibros, espelhos do telhado).
 function slope(x,z0,y0,z1,y1,w,h,color){
  const len=Math.hypot(z1-z0,y1-y0),g=new T.BoxGeometry(len,h,w).rotateY(-Math.PI/2);
  const uv=g.attributes.uv,o=rnd();for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*len*.8+o,uv.getY(i)*.35+o);
  g.rotateX(-Math.atan2(y1-y0,z1-z0)).translate(x,(y0+y1)/2,(z0+z1)/2);W.push(paint(g,color,.92+rnd()*.14));
 }
 const block=(x,y,z,w,h,d,color,turn=0)=>P.push(paint(new T.BoxGeometry(w,h,d).rotateY(turn).translate(x,y,z),color,.92+rnd()*.16));
 // Pedra: caixa com a face de fora chanfrada, para a junta aparecer sem textura.
 function stone(x,y,z,w,h,d,out){
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getZ(i)>0){p.setX(i,p.getX(i)*(.86+.05*rnd()));p.setY(i,p.getY(i)*(.80+.06*rnd()));}
  const flat=paint(g.rotateY(out).translate(x,y,z),pick(STONE),.9+rnd()*.2);flat.computeVertexNormals();P.push(flat);
 }

 // ---- Fundação: miolo escuro e duas fiadas de blocos, enterradas o bastante para não flutuar.
 block(0,.095,0,3.78,.35,3.42,0x4a4943);
 for(let row=0;row<2;row++){
  const y=row?.205:.035,h=row?.145:.20;
  for(const [len,at,out] of [[3.98,t=>[t,1.77],0],[3.98,t=>[t,-1.77],Math.PI],[3.44,t=>[1.95,t],Math.PI/2],[3.44,t=>[-1.95,t],-Math.PI/2]]){
   let a=-len/2;const end=len/2;
   while(a<end-.02){
    let w=Math.min(end-a,.25+rnd()*.17+(row&&a===-len/2?.10:0));if(end-a-w<.14)w=end-a;
    const [x,z]=at(a+w/2);stone(x,y,z,w-.012,h,.13+rnd()*.02,out);a+=w;
   }
  }
 }

 // ---- Paredes: forro interno contínuo e tábuas externas irregulares, com falhas que mostram o forro.
 const windowRows=[3,5],holes={
  front:[{a:-1.54,b:-.96,rows:windowRows},{a:-.44,b:.44,rows:[0,7]}],
  left:[{a:.24,b:.82,rows:windowRows}],back:[],right:[]};
 const missing={front:[[1,1.18,1.52],[4,.78,1.06],[6,1.38,1.66],[1,-1.02,-.72]],left:[[2,-.95,-.62],[6,-.30,.02]],right:[[5,-.70,-.32],[2,.55,.80]],back:[[3,.40,.78],[7,-1.2,-.86]]};
 const cut=(a,b,gaps)=>{let parts=[[a,b]];for(const [c,d] of gaps)parts=parts.flatMap(([m,n])=>d<=m||c>=n?[[m,n]]:[[m,Math.min(n,c)],[Math.max(m,d),n]].filter(q=>q[1]-q[0]>.03));return parts;};
 for(const [name,axis,half] of [['front','x',SIDE],['back','x',SIDE],['left','z',WALL],['right','z',WALL]]){
  const sign=name==='front'||name==='right'?1:-1,line=(axis==='x'?WALL:SIDE)*sign;
  for(let n=0;n<ROWS;n++){
   const y=BASE+ROW*(n+.5),open=holes[name].filter(h=>n>=h.rows[0]&&n<=h.rows[1]).map(h=>[h.a,h.b]);
   const put=(a,b,off,h,d,color,extra)=>board(W,axis,axis==='x'?(a+b)/2:line+off*sign,y,axis==='x'?line+off*sign:(a+b)/2,b-a,h,d,color,extra);
   for(const [a,b] of cut(-half+.02,half-.02,open))put(a,b,-.035,ROW,.05,n%3?0x9a8262:0x8b7354);
   for(const [m,a,b] of missing[name])if(m===n)put(a-.03,b+.03,-.004,ROW-.004,.008,0x2b221a,{shade:1});
   // Lascas quebradas dentro das falhas.
   for(const [m,a,b] of missing[name])if(m===n)for(const [e,l,t] of [[a,.62,.10],[b,-.45,-.14]])put(Math.min(e,e+l*(b-a)),Math.max(e,e+l*(b-a)),.016+Math.abs(l)*.012,ROW*Math.abs(l)*.75,.036,pick(WOOD),{turn:t});
   for(const [a,b] of cut(-half,half,[...open,...missing[name].filter(m=>m[0]===n).map(m=>m.slice(1))])){
    let p=a;while(p<b-.02){
     let len=Math.min(b-p,.75+rnd()*1.1);if(b-p-len<.35)len=b-p;
     const mossy=rnd()<(n<2?.45:.14),color=mossy?pick(MOSS):pick(WOOD);
     put(p+.004,p+len-.004,.025+rnd()*.016,ROW-.012-rnd()*.014,.058,color,{turn:len>.6?jitter(.006):jitter(.02)});p+=len;
    }
   }
  }
 }
 for(const x of [-1.94,1.94])for(const z of [-1.76,1.76])board(W,'y',x,(BASE+TOP)/2-.01,z,TOP-BASE+.06,.13,.13,TRIM);
 for(const z of [-1.71,1.71])board(W,'x',0,TOP+.03,z,3.86,.075,.15,TRIM);
 for(const x of [-1.89,1.89])board(W,'z',x,TOP+.03,0,3.30,.075,.17,TRIM);

 // ---- Oitões de tábuas verticais, cortadas na inclinação do telhado.
 for(const x of [-1.89,1.89])for(let i=0;i<18;i++){
  const w=3.52/18,a=-1.76+i*w+.004,b=a+w-.008,y=TOP+.06,ya=roofY(a)-.075,yb=roofY(b)-.075;
  const g=new T.BoxGeometry(w-.008,1,.05).rotateY(Math.PI/2),p=g.attributes.position,uv=g.attributes.uv,o=rnd();
  for(let k=0;k<p.count;k++){const first=p.getZ(k)<0,up=p.getY(k)>0,top=first?ya:yb;uv.setXY(k,(up?top-y:0)*.8+o,(first?0:.3)+o);p.setY(k,up?top:y);p.setZ(k,first?a:b);}
  g.translate(x+jitter(.007),0,0);const v=paint(g,rnd()<.15?pick(MOSS):pick(WOOD),.82+rnd()*.2);v.computeVertexNormals();W.push(v);
 }

 // ---- Madeiramento do telhado: aparece nas falhas e por dentro da casa.
 board(W,'x',0,RIDGE-.10,0,3.92,.10,.09,TRIM);
 for(const s of [-1,1]){
  for(const x of [-1.83,-1.10,-.37,.37,1.10,1.83])slope(x,0,RIDGE-.075,s*EAVE,roofY(EAVE)-.075,.07,.075,TRIM);
  for(let i=0;i<9;i++){const z=s*(.13+i*.225);board(W,'x',jitter(.02),roofY(z)-.026,z,4.12,.022,.095,i%2?0x87694a:0x755b40,{tilt:s*Math.atan(PITCH)});}
  for(const x of [-2.10,2.10])slope(x,0,RIDGE+.012,s*(EAVE+.03),roofY(EAVE+.03)+.012,.045,.13,0x5c4a36);
  board(W,'x',0,roofY(EAVE)-.055,s*EAVE,4.14,.09,.035,0x6a553d);
 }
 // Vigas do teto; a chaminé passa livre entre a última e a parede.
 for(const x of [-1.30,-.35,.62])board(W,'z',x,TOP+.045,0,3.40,.10,.10,0x5d4934);

 // ---- Chapas onduladas. bottom(u) recorta a borda de baixo: rasgos e cantos comidos.
 function sheet(x,w,lo,hi,place,color,{bottom=()=>0,skew=0,lift=0,waves=6}={}){
  const pos=[],uv=[],N=waves*2,at=(i,v)=>{const u=i/N,t=lo+(hi-lo)*v-(v===1?(hi-lo)*Math.max(0,bottom(u)):0);return place(x-w/2+w*u+skew*t,t,(i%2?.017:-.005)+lift*(v?1:.4));};
  for(let i=0;i<N;i++){const a=at(i,0),b=at(i+1,0),c=at(i+1,1),d=at(i,1);pos.push(...a,...d,...c,...a,...c,...b);uv.push(0,0,0,1,1,1,0,0,1,1,1,0);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const v=paint(g,color,.9+rnd()*.2),c=v.attributes.color,moss=new T.Color(0x747148);
  // Ferrugem e musgo variam por onda, sem textura extra.
  for(let i=0;i<N;i++){const k=.86+rnd()*.24,m=rnd()<.12?.55:0;for(let j=i*6;j<i*6+6;j++)c.setXYZ(j,c.getX(j)*k*(1-m)+moss.r*m,c.getY(j)*k*(1-m)+moss.g*m,c.getZ(j)*k*(1-m)+moss.b*m);}
  R.push(v);
 }
 const n=Math.hypot(1,PITCH),roofAt=s=>(x,t,h)=>[x,RIDGE-t*PITCH/n+h/n,s*(t/n+h*PITCH/n)];
 const LONG=(EAVE+.035)*n,MID=LONG*.49;
 const rip=(at,deep,wide=.16)=>u=>Math.max(0,deep*(1-Math.abs(u-at)/wide)),corner=(deep,right=true)=>u=>deep*Math.max(0,(right?u:1-u)-.55)/.45;
 const cols=7,cw=4.10/cols;
 // [vertente][fiada][coluna]: null deixa o madeiramento à vista.
 const front=[[{},{bottom:corner(.10)},null,{bottom:rip(.7,.30)},{},{},{bottom:rip(.3,.22)}],
  [{},{bottom:rip(.45,.55),skew:.02},null,{},{bottom:rip(.75,.35)},{bottom:corner(.32,false),skew:-.03},{bottom:rip(.6,.6)}]];
 const back=[[{},{},{bottom:rip(.4,.3)},{},null,{},{}],[{bottom:rip(.6,.4)},{},{},{bottom:corner(.3)},{},{},{}]];
 for(const [s,rows] of [[1,front],[-1,back]])rows.forEach((row,r)=>row.forEach((q,i)=>{
  if(!q)return;const lo=r?MID-.10:.015,hi=r?LONG+jitter(.02):MID;
  sheet(-2.05+cw*(i+.5),cw+.035,lo,hi,roofAt(s),TIN[(i*3+r*2+(s<0?1:0))%TIN.length],{...q,lift:(r?.010:.030)+(i%2)*.007});
 }));
 // Pedaços que sobraram sobre as falhas e remendos pregados.
 sheet(-.76,.22,.08,.58,roofAt(1),TIN[1],{lift:.03,skew:.16,waves:2,bottom:corner(.3)});
 sheet(-.68,.30,1.55,LONG-.03,roofAt(1),TIN[5],{lift:.02,skew:-.05,waves:3,bottom:rip(.5,.35,.3)});
 sheet(.36,.17,.62,.86,roofAt(1),0x77796f,{lift:.062,waves:1});
 sheet(-1.10,.19,.48,.66,roofAt(1),0x6f6a60,{lift:.066,waves:1});
 board(W,'z',-.86,roofY(.88)+.045,.88,.42,.10,.022,0xa0805a,{turn:-Math.atan(PITCH)});
 for(const [x,len,turn] of [[-1.12,1.92,.012],[.98,2.24,-.010]])for(const s of [-1,1])
  board(W,'x',x,RIDGE+.022,s*.062,len,.022,.16,s>0?0x8d7657:0x786349,{tilt:s*Math.atan(PITCH),turn});

 // ---- Chaminé apoiada no piso: lareira dentro da casa e fuste de alvenaria atravessando o telhado.
 const cx=CABIN.hearth.x,cz=CABIN.hearth.z,floor=CABIN.floor;
 block(1.50,floor+.03,cz,.70,.07,.62,0x77756d);
 for(const z of [cz-.23,cz+.23])block(1.56,floor+.36,z,.56,.60,.14,0x8b8980);
 block(1.77,floor+.36,cz,.14,.60,.34,0x4f4a44);block(1.53,floor+.70,cz,.64,.10,.62,0x9a968b);
 block(1.56,floor+.075,cz,.30,.03,.28,0x2c2825);
 for(const z of [-.05,.06])P.push(paint(new T.CylinderGeometry(.03,.035,.30,6).rotateX(Math.PI/2).rotateY(z*8).translate(1.54,floor+.12,cz+z),0x4a3828));
 const top=RIDGE+.52,low=floor+.74;block(cx,(low+top)/2,cz,.36,top-low,.36,0x8d887c);
 for(let y=RIDGE-.34,row=0;y<top-.05;y+=.088,row++)for(const [dx,dz,w,d] of [[0,.185,.34,.03],[0,-.185,.34,.03],[.185,0,.03,.34],[-.185,0,.03,.34]]){
  if(rnd()<.62)continue;const off=(row%2?.09:-.08),brick=rnd()<.62;
  block(cx+(w>d?off:dx),y+.04,cz+(w>d?dz:off),w>d?.14:d===.34?.03:.14,.062,w>d?.03:.14,brick?pick(BRICK):0xa29c8d);
 }
 block(cx,top+.035,cz,.48,.07,.48,0x7f7c74);block(cx,top+.10,cz,.40,.06,.40,0x918d83);block(cx,top+.135,cz,.24,.012,.24,0x1f1d1b);
 // Rufo: acompanha a inclinação em volta do fuste.
 for(const [a,b] of [[0,.42],[0,-.15]]){const m=(a+b)/2,g=new T.BoxGeometry(.52,.022,Math.abs(b-a)*n).rotateX(Math.sign(b)*Math.atan(PITCH)).translate(cx,roofY(m)+.058,m);P.push(paint(g,0x9a968a));}

 // ---- Janelas abertas de verdade, com moldura, cruzeta, cacos de vidro e venezianas.
 function windowAt(axis,u,line,sign){
  const y=BASE+ROW*4.5,h=ROW*3,w=.58,put=(a,yy,off,len,hh,d,color,vertical=false,turn=0)=>
   board(W,vertical?'y':axis,axis==='x'?u+a:line+off*sign,yy,axis==='x'?line+off*sign:u+a,len,vertical&&axis==='z'?d:hh,vertical&&axis==='z'?hh:d,color,{turn});
  for(const s of [-1,1])put(s*(w/2+.022),y,.045,h+.13,.065,.09,TRIM,true);
  put(0,y+h/2+.03,.05,w+.16,.075,.10,TRIM);put(0,y-h/2-.028,.075,w+.24,.055,.17,0x77623f);
  put(0,y,.01,h,.030,.030,0x7c6748,true);put(0,y+.03,.01,w,.030,.030,0x7c6748);
  for(const [side,open,drop] of [[-1,.13,.020],[1,.02,0]]){
   const c=side*(w/2+.075+.125);
   for(const k of [-1,0,1])put(c+k*.083,y-drop,.085+open*.10,h+.03,.076,.022,pick(WOOD),true,side*open*.25);
   for(const k of [-1,1])put(c,y-drop+k*.20,.108+open*.10,.25,.05,.020,TRIM);
   const len=Math.hypot(.36,.20);put(c,y-drop,.107+open*.10,len,.045,.016,TRIM,false,(axis==='z'?-1:1)*side*1.06);
  }
  // Cacos opacos presos à moldura: sem transparência, sem custo de ordenação no celular.
  for(const pts of [[[-.29,.31],[-.10,.31],[-.29,.10]],[[.29,-.31],[.05,-.31],[.29,-.08]],[[-.29,-.31],[-.29,-.20],[-.14,-.31]]]){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([a,b])=>axis==='x'?[u+a,y+b,line]:[line,y+b,u+a]),3));
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2));g.computeVertexNormals();R.push(paint(g,0x91a7a8));
  }
 }
 windowAt('x',-1.25,WALL,1);windowAt('z',.53,-SIDE,-1);

 // ---- Porta: batentes fixos; a folha gira no batente direito, para dentro.
 for(const x of [-.485,.485])board(W,'y',x,(CABIN.floor+BASE+ROW*8)/2+.02,1.735,1.68,.09,.18,TRIM);
 board(W,'x',0,BASE+ROW*8+.045,1.735,1.08,.09,.18,TRIM);
 board(W,'x',0,CABIN.floor-.005,1.72,.90,.034,.20,0x6e573c);
 const door=new T.Group();door.name='Porta da cabana';door.position.set(.435,CABIN.floor+.02,1.70);root.add(door);
 const D=[],height=1.58;
 for(let i=0;i<5;i++)board(D,'y',-.087-i*.171,height/2+jitter(.006),0,height,.164,.036,pick(WOOD));
 for(const face of [-1,1]){
  for(const y of [.18,.80,1.42])board(D,'x',-.428,y,face*.029,.80,.10,.022,TRIM);
  const len=Math.hypot(.70,.52);
  for(const y of [.49,1.11])board(D,'x',-.428,y,face*.028,len-.02,.075,.018,0x725c40,{turn:face*(y<1?1:-1)*Math.atan2(.52,.70)});
 }
 const I=[];
 for(const y of [.18,1.42])for(const face of [-1,1])I.push(paint(new T.BoxGeometry(.24,.035,.012).translate(-.13,y,face*.046),IRON));
 for(const face of [-1,1])I.push(paint(new T.BoxGeometry(.03,.13,.03).translate(-.78,.80,face*.055),IRON));
 mergeInto(door,D,wood,'Folha da porta');mergeInto(door,I,plain,'Ferragens da porta');
 let openness=0;
 root.userData.moveDoor=(near,dt)=>{
  const next=Math.max(0,Math.min(1,openness+(near?1:-1)*dt*1.9));if(next===openness)return false;
  openness=next;door.rotation.y=2.86*next*next*(3-2*next);return true;
 };
 root.userData.doorOpen=()=>openness;

 // ---- Varanda: piso, travessas, pés até o chão, dois degraus e cobertura própria.
 const {x0,x1,z1}=CABIN.porch,step=CABIN.steps,deckW=(x1-x0)/13;
 for(let i=0;i<13;i++)board(W,'z',x0+deckW*(i+.5),floor-.018,(1.79+z1)/2+jitter(.006),z1-1.79+.05,.036,deckW-.010,pick(WOOD));
 for(const z of [1.87,z1-.035])board(W,'x',(x0+x1)/2,floor-.085,z,x1-x0-.03,.10,.06,TRIM);
 for(const x of [x0+.05,x1-.05])board(W,'z',x,floor-.085,(1.79+z1)/2,z1-1.82,.09,.05,TRIM);
 for(const x of [x0+.06,x1-.06]){
  board(W,'y',x,(floor+1.86)/2-.02,z1-.06,1.60,.085,.085,TRIM);
  board(W,'y',x,.07,z1-.06,.30,.11,.11,0x55452f);
 }
 board(W,'y',.90,.07,z1-.06,.30,.09,.09,0x55452f);
 for(let i=0;i<2;i++){
  const y=floor*(2-i)/3,z=z1+.02+step.tread*(i+.5);
  for(const k of [-1,1])board(W,'x',(step.x0+step.x1)/2+jitter(.008),y-.016,z+k*.043,step.x1-step.x0,.034,.080,pick(WOOD));
  for(const x of [step.x0+.07,(step.x0+step.x1)/2,step.x1-.07])board(W,'z',x,(y-.033-.08)/2,z,.15,y+.047,.045,0x5b4934);
 }
 const ay=z=>2.055-(z-1.79)*.33,am=(x0+x1)/2;
 for(const x of [x0+.06,x1-.06]){slope(x,1.78,ay(1.78)-.055,z1+.13,ay(z1+.13)-.055,.055,.06,TRIM);
  const s=x<am?1:-1;board(W,'x',x+s*.135,1.70,z1-.06,.30,.045,.045,TRIM,{turn:s*.80});}
 board(W,'x',am,ay(z1-.06)-.095,z1-.06,x1-x0+.06,.075,.075,TRIM);
 board(W,'x',am,ay(1.80)-.045,1.795,x1-x0,.07,.05,TRIM);
 for(const z of [2.02,z1+.10])board(W,'x',am,ay(z)-.018,z,x1-x0+.18,.022,.06,0x755b40,{tilt:.32});
 for(let i=0;i<4;i++){const w=(x1-x0+.24)/4;sheet(x0-.12+w*(i+.5),w+.03,0,.76,(x,t,h)=>[x,ay(1.785+t*.95)+.012+h,1.785+t*.95],TIN[[0,4,2,3][i]],{lift:(i%2)*.008+.002,waves:5,skew:i===3?.03:0,bottom:i===1?rip(.6,.22):i===3?corner(.16):()=>0});}

 // ---- Barril, toco, machado e lascas.
 {const {x,z,r}=CABIN.barrel,rows=[[0,.82],[.12,.95],[.26,1],[.40,.95],[.52,.82]],N=12;
  for(let i=0;i<N;i++){const color=pick([0x8a5f3f,0x7a5236,0x96694a]),shade=.88+rnd()*.24;
   for(let k=0;k<4;k++){const pos=[],uv=[],a=i/N*Math.PI*2,b=(i+1)/N*Math.PI*2,q=(t,j)=>[x+Math.cos(t)*r*rows[j][1],rows[j][0]-.03,z+Math.sin(t)*r*rows[j][1]];
    pos.push(...q(a,k),...q(a,k+1),...q(b,k+1),...q(a,k),...q(b,k+1),...q(b,k));const g=new T.BufferGeometry();
    for(let j=0;j<6;j++)uv.push([0,.4,.4,0,.4,0][j],[0,0,.2,0,.2,.2][j]);
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();W.push(paint(g,color,shade));}}
  W.push(paint(new T.CylinderGeometry(r*.80,r*.80,.02,N).translate(x,.465,z),0x6b4a31));
  for(const [y,s] of [[.045,.885],[.17,.985],[.29,1.0],[.415,.90]])P.push(paint(new T.CylinderGeometry(r*s+.008,r*s+.008,.035,N,1,true).translate(x,y,z),0x5c6262));
 }
 {const {x,z,r}=CABIN.stump,g=new T.CylinderGeometry(r*.86,r*1.18,.30,9,2),p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)<-.1){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.13*Math.cos(a*3+.6);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}
  const v=paint(g.translate(x,.115,z),0x6e4c33);v.computeVertexNormals();W.push(v);
  W.push(paint(new T.CylinderGeometry(r*.80,r*.80,.012,9).translate(x,.270,z),0xb58a5c));W.push(paint(new T.CylinderGeometry(r*.42,r*.42,.008,9).translate(x,.279,z),0x9a7048));
  // Machado cravado: a lâmina entra no topo do toco.
  const axe=new T.Matrix4().makeRotationY(-.5).setPosition(x-.03,.28,z);
  const head=new T.BoxGeometry(.14,.13,.036),hp=head.attributes.position;for(let i=0;i<hp.count;i++)if(hp.getY(i)<0){hp.setZ(i,hp.getZ(i)*.2);hp.setX(i,hp.getX(i)*1.15);}
  const hv=paint(head.translate(0,.045,0).applyMatrix4(axe),0x6c7373);hv.computeVertexNormals();P.push(hv);
  W.push(paint(new T.CylinderGeometry(.013,.017,.46,6).rotateZ(-1.12).translate(.20,.17,0).applyMatrix4(axe),0x9b7448));
  for(const [dx,dz,a] of [[-.27,.05,.4],[.10,.27,1.2],[.25,-.17,2.1],[-.17,-.24,.9]])W.push(paint(new T.BoxGeometry(.075,.024,.04).rotateY(a).translate(x+dx,.006,z+dz),0xbb9160));
 }
 mergeInto(root,W,wood,'Madeira da cabana');mergeInto(root,P,plain,'Alvenaria da cabana');mergeInto(root,R,tin,'Chapas do telhado');
}
