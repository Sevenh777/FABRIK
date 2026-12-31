import {showCompanyDetail} from './company-detail-001.js?v=001';
import * as T from 'three';
import {FERRUM_ID,FERRUM_NAME,FERRUM_MOTTO,FERRUM_SOLIDS,FERRUM_SIZE,LOT} from './ferrum-site-001.js?v=002';
import {CRANE,sampleCrane,sampleForklift} from './ferrum-motion-001.js?v=001';

const C={ink:0x272c30,graphite:0x393f43,metal:0x687076,light:0x91989a,roof:0x4c5152,orange:0xb76b43,
 rail:0xca954b,warn:0xdcb450,cement:0x95948a,wood:0x816144,oil:0x544d45,dark:0x25252a,glass:0x645038,ore:0x453a36};
const W=new T.Vector3(),temp=new T.Object3D(),color=new T.Color();
const {PI,sin,cos,abs,min,max}=Math,tau=PI*2;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)), mod=(v,n)=>(v%n+n)%n;
function noise(i){const x=sin(i*163.317+13.379)*43758.5453;return x-Math.floor(x);}
function makeParts(parent,geo,mats){
 const bins=new Map();
 function part(key,x,y,z,sx,sy,sz,hex,rx=0,ry=0,rz=0){
  let list=bins.get(key);if(!list)bins.set(key,list=[]);
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(sx,sy,sz);temp.updateMatrix();
  list.push([temp.matrix.clone(),hex]);return true;
 }
 const box=(x,y,z,w,h,d,c,rx,ry,rz)=>part('box',x,y,z,w,h,d,c,rx,ry,rz);
 const cyl=(x,y,z,r,h,c,rx,ry,rz)=>part('cyl',x,y,z,r,h,r,c,rx,ry,rz);
 const cone=(key,x,y,z,r,h,c,rx=0)=>part(key,x,y,z,r,h,r,c,rx);
 const ring=(x,y,z,r,c,rx=0,ry=0)=>part('ring',x,y,z,r,r,r,c,rx,ry);
 function line(x,y,z,X,Y,Z,w,c,key='box'){
  W.set(X-x,Y-y,Z-z);const h=W.length();if(h<.0001)return;
  temp.position.set((x+X)/2,(y+Y)/2,(z+Z)/2);
  temp.quaternion.setFromUnitVectors(up,W.divideScalar(h));temp.scale.set(w,h,w);temp.updateMatrix();
  let list=bins.get(key);if(!list)bins.set(key,list=[]);list.push([temp.matrix.clone(),c]);
 }
 function mesh(){
  for(const [key,rows] of bins){
   const m=new T.InstancedMesh(geo[key],mats[key==='marks'?'mark':'steel'],rows.length);
   for(let i=0;i<rows.length;i++){m.setMatrixAt(i,rows[i][0]);m.setColorAt(i,color.setHex(rows[i][1]));}
   m.computeBoundingSphere();m.receiveShadow=true;parent.add(m);
  }
 }
 return {box,cyl,cone,ring,line,part,mesh};
}
const up=new T.Vector3(0,1,0),axle=new T.Vector3(),spin=new T.Quaternion();
function boardTexture(){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=768;c.height=208;
 const q=c.getContext('2d');if(!q)return null;
 const bg=q.createLinearGradient(0,0,0,208);bg.addColorStop(0,'#30363a');bg.addColorStop(1,'#191e21');
 q.fillStyle=bg;q.fillRect(0,0,768,208);
 q.strokeStyle='#b76b43';q.lineWidth=4;q.strokeRect(11,11,746,186);
 for(const x of [23,745])for(const y of [24,184]){q.fillStyle='#879195';q.beginPath();q.arc(x,y,4,0,tau);q.fill();}
 // Approved logo paths, as opposed to letter artwork baked into the concept.
 q.save();q.translate(43,49);q.scale(1.23,1.23);
 q.fillStyle='#b76b43';q.fill(new Path2D('M10 5 H90 L76 23 H30 V34 H68 L54 52 H30 V80 H10 Z'));
 q.fillStyle='#90999f';q.fill(new Path2D('M43 61 H75 L60 80 H43 Z'));q.restore();
 q.fillStyle='#e59658';q.font='900 80px system-ui, sans-serif';q.fillText(FERRUM_NAME,169,113,545);
 q.fillStyle='#f2e6d3';q.font='700 32px system-ui, sans-serif';q.fillText(FERRUM_MOTTO,172,166,535);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}

// Construct once in local coordinates; movement/rotation never rebuild buffers.
export function createFerrum(scene){
 const root=new T.Group();root.name='ferrum_inc';root.userData.siteId=FERRUM_ID;scene.add(root);
 const shell=new T.Group(),detail=new T.Group(),motion=new T.Group();
 shell.name='ferrum_shell';detail.name='ferrum_near';motion.name='ferrum_motion';root.add(shell,detail,motion);
 const geo={box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(1,1,1,12),wide:new T.CylinderGeometry(.76,1,1,12),
  top:new T.CylinderGeometry(1,1.46,1,12),ring:new T.TorusGeometry(.78,.22,5,12),
  marks:new T.BoxGeometry(),rock:new T.IcosahedronGeometry(1,0)};
 const mats={steel:new T.MeshStandardMaterial({roughness:.79,metalness:.2}),mark:new T.MeshStandardMaterial({roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})};
 const b=makeParts(shell,geo,mats),d=makeParts(detail,geo,mats);
 const {box,cyl,line}=b;
 const roof=(cx,y,cz,w,len,rise,hex)=>{
  const half=len/2,a=Math.atan2(rise,half),s=Math.hypot(half,rise);
  for(const side of [-1,1]){
   box(cx,y+rise*.5,cz+side*half*.5,w,.1,s,hex,side*a);
   for(let n=-Math.floor(w/.24/2);n<=Math.floor(w/.24/2);n++){
    const X=cx+n*.24;
    d.line(X,y+rise+.045,cz,X,y+.045,cz+side*half,.033,n%5===0?C.light:C.metal);
   }
   d.line(cx-w/2,y+.02,cz+side*half,cx+w/2,y+.02,cz+side*half,.095,C.graphite);
  }
  line(cx-w/2,y+rise+.053,cz,cx+w/2,y+rise+.053,cz,.11,C.graphite);
 };
 function flank(x,z0,z1,h){
  box(x,h/2,(z0+z1)/2,.11,h,z1-z0,C.metal);
  for(let z=z0+.12;z<z1;z+=.16)d.box(x+Math.sign(x)*.062,h*.53,z,.034,h*.89,.038,noise(z*200)>.5?0x818586:0x51585b);
 }
 function trim(x,y,z,w,h,side=false){
  for(let j=0;j<8;j++){
   const color=j%2?C.warn:C.ink;
   d.box(x+(side?0:(j-3.5)*w/8),y,z+(side?(j-3.5)*w/8:0),side?.016:w/8,h,side?w/8:.016,color);
  }
 }
 function hall(x,z,w,len,h){
  const e=z+len,lo=x-w/2,hi=x+w/2,front=z,door=w*.315,dc=w*.226,lintel=h*.69;
  flank(lo,z,e,h);flank(hi,z,e,h);
  box(x,h/2,e,w,h,.12,C.graphite);
  box(x,(h+lintel)/2,front,w,h-lintel,.13,C.metal);
  for(const [xx,ww] of [[lo+(dc<1?.19:.28),.55],[x,w*.14],[hi-(dc<1?.19:.28),.55]])box(xx,lintel/2,front,ww,lintel,.15,C.metal);
  for(const sign of [-1,1]){
   const center=x+dc*sign;
   for(const edge of [-1,1]){
    const X=center+edge*door*.5;box(X,lintel*.51,front-.10,.10,lintel,.19,C.ink);
    trim(X,.26,front-.206,.10,.38);
   }
   box(center,lintel,front-.11,door+.12,.15,.18,C.graphite);
   // Ribbed lintels and raised slats imply roll-up doors, not filled portals.
   for(let l=0;l<5;l++)d.box(center,lintel+.025+l*.058,front-.22,door,.031,.055,l%2?C.light:C.graphite);
   for(let j=-3;j<=3;j++)d.box(center+j*w*.055,h*.88,front-.077,.042,h*.21,.018,0x858785);
  }
  box(x,.14,front,w,.22,.18,C.ink);
  roof(x,h,z+len*.5,w+.17,len+.22,.45,C.roof);
  for(let p=0;p<4;p++){
   const Z=z+.65+p*(len-.9)/4;
   for(const X of [lo,hi])d.box(X,h*.68,Z,.055,.4,.51,C.ink);
   for(const X of [lo,hi])for(let k=-1;k<=1;k++)d.box(X+(X<0?-.033:.033),h*.68,Z+k*.146,.008,.286,.115,0xa37b4f);
  }
  box(x,h+.382,z+len*.5,w*.74,.34,.92,C.graphite);
  roof(x,h+.56,z+len*.5,w*.775,1.08,.19,0x575a58);
  for(let f=-w*.34;f<w*.36;f+=.22)d.box(x+f,h+.427,z+len*.5-.474,.16,.12,.025,0x9b876b);
  return {front,lintel,centers:[x-dc,x+dc]};
 }
 // Match the concept from the gate: paired open doors to the left, furnace
 // behind, crane across the middle-right yard and dispatch shed on the right.
 const main=hall(-2.77,5.65,5.25,3.97,3.15);
 hall(4.94,3.25,2.55,3.08,1.7);
 box(0,-.102,LOT.back/2,LOT.right-LOT.left,.25,LOT.back,C.cement);
 box(0,-.037,-.27,2.63,.119,1.15,0x8c897f);
 for(let x=-5.9;x<6;x+=1.42)d.part('marks',x,.027,5.32,.012,.004,10.42,0x68675e);
 for(let z=.87;z<10.3;z+=1.29)d.part('marks',0,.028,z,12.72,.004,.014,0x68675d);
 for(let z=.95;z<5.15;z+=.58)for(const x of [-.42,.83])d.part('marks',x,.033,z,.037,.006,.37,0xcba455);
 for(let i=0;i<73;i++){
  const x=-5.9+noise(i+41)*11.8,z=.58+noise(i+332)*9.6;
  if(z>5.6&&x<0)continue;
  const r=.04+noise(i+183)*.15;
  d.part('marks',x,.037,z,r*(1+noise(i+488)),.003,r,[0x6d695e,0x80776b,0x93938b,0x54504a][i%4],0,noise(i+45)*PI);
 }
 for(const shift of [-.23,.23])for(let i=0;i<19;i++){
  const u=i/18,p=.2+2.9*u,q=.65+2.12*u*u;
  d.part('marks',p+shift,.038,q,.035,.004,.19,0x686257,0,Math.atan2(2.9,4.24*u));
 }
 // Trussed chain-link perimeter with an unobstructed central gate.
 function fence(x,z,X,Z,first=0,last=true){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/.87);
  const dx=(X-x)/n,dz=(Z-z)/n;
  for(let i=first;i<(last?n+1:n);i++){
   const a=x+dx*i,c=z+dz*i;
   box(a,.14,c,.18,.26,.18,C.cement);box(a,.60,c,.06,.92,.06,C.graphite);
  }
  for(const y of [.23,1.04])line(x,y,z,X,y,Z,.044,C.graphite);
  for(let i=0;i<n;i++)for(let j=0;j<5;j++){
   const t=(i+j/5)/n,q=(i+(j+1)/5)/n;
   d.line(x+(X-x)*t,.25,z+(Z-z)*t,x+(X-x)*q,1,z+(Z-z)*q,.009,0x717879);
   // A segunda diagonal passa por trás da primeira no cruzamento.
   const ox=dx===0?.01:0,oz=dz===0?.01:0;
   d.line(x+(X-x)*q+ox,.25,z+(Z-z)*q+oz,x+(X-x)*t+ox,1,z+(Z-z)*t+oz,.009,0x717879);
  }
 }
 fence(-6.28,.14,-6.28,10.48);fence(6.28,.14,6.28,10.48);fence(-6.28,10.48,6.28,10.48,1,false);
 fence(-6.28,.14,-2.03,.14,1);fence(1.43,.14,6.28,.14,0,false);
 box(-1.43,.53,.76,1.03,.96,1.04,C.graphite);box(-1.43,1.04,.76,1.15,.12,1.16,C.ink);
 for(const side of [-1,1]){
  box(-1.43+side*.37,.75,.233,.27,.34,.04,0x798788);
  box(-1.43+side*.521,.75,.76,.025,.33,.69,0x536468);
 }
 box(-1.43,1.00,.215,1.09,.055,.034,C.orange);
 box(-.75,.31,.27,.16,.58,.18,C.graphite);
 // The barrier is raised and never intrudes over the through road.
 box(-.71,.69,.28,.072,.86,.05,0xf1e6d0,0,0,-.23);
 for(let i=0;i<5;i++)d.box(-.77+i*.031,.43+i*.125,.244,.073,.043,.015,0xa44f38,0,0,-.23);

 // Blast furnace, cooling/waste-heat vessels and bands.
 const tx=1.72,tz=8.76;
 cyl(tx,1.83,tz,.92,3.56,C.graphite);
 b.cone('wide',tx,3.89,tz,.95,1.0,0x5d5b55);
 b.cone('top',tx,4.7,tz,.58,.65,0x55545a);
 cyl(tx,5.42,tz,.42,1.09,C.ink);
 for(const [y,r] of [[.22,.98],[.86,.94],[1.42,.962],[2.04,.952],[2.65,.944],[3.23,.943],[4.28,.79],[5.32,.49],[5.97,.505]])cyl(tx,y,tz,r,.10,y>4?C.orange:C.light);
 for(const y of [1.26,2.63,3.95,4.94]){
  const r=y>4.7?.87:y>3?.99:1.14;
  cyl(tx,y,tz,r,.084,C.ink);
  for(let i=0;i<12;i++){
   const a=i*tau/12,n=(i+1)*tau/12,x=tx+cos(a)*r,z=tz+sin(a)*r;
   d.box(x,y+.19,z,.034,.4,.034,C.rail);
   for(const f of [.22,.404])d.line(x,y+f,z,tx+cos(n)*r,y+f,tz+sin(n)*r,.034,C.rail);
  }
 }
 for(let n=0;n<14;n++){
  const u=n/13;
  d.box(.73-.48*u,.08+1.16*u,7.23+1.07*u,.49,.055,.106,C.metal);
 }
 for(const side of [-1,1])d.line(.73+side*.23,.37,7.23,.25+side*.23,1.56,8.3,.055,C.rail);
 for(const [x,z,h,r] of [[3.25,9.15,3.46,.61],[4.32,8.72,2.96,.57],[5.36,9.35,2.42,.46]]){
  cyl(x,h*.47,z,r,h*.92,C.metal);
  b.cone('wide',x,h,z,r,.54,C.light);cyl(x,h+.37,z,r*.49,.26,C.ink);
  for(const f of [.24,.83,1.38,2.04])cyl(x,f,z,r*1.055,.074,C.light);
  line(x,h+.48,z,x-.35,h+.68,z,.11,C.orange,'cyl');
 }
 const stacks=[[-4.98,4.66,9.20,.22],[-3.10,4.82,9.01,.185],[.08,4.69,9.72,.22],[2.64,6.63,9.62,.27],[1.72,5.99,8.76,.37],[5.97,2.97,6.05,.125]];
 for(const [x,h,z,r] of stacks){
  cyl(x,h*.50,z,r,h,C.ink);
  cyl(x,h-.06,z,r*1.23,.13,0x58595a);
  for(let i=.72;i<h-.16;i+=.61)cyl(x,i,z,r*1.05,.065,i>h-.75?C.orange:C.light);
  cyl(x,h+.015,z,r*.70,.022,C.dark);
 }
 const pipe=(points,r,hex)=>{
  for(let i=0;i<points.length;i++){
   const [x,y,z]=points[i];
   if(i)line(...points[i-1],x,y,z,r,hex,'cyl');
   cyl(x,y,z,r*1.14,.10,C.light);
  }
 };
 pipe([[.72,2.3,8.65],[-.28,2.3,8.65],[-.66,2.66,8.65],[-.66,3.74,8.65],[-.14,4.36,8.65],[.92,4.7,8.65]],.21,0x525e60);
 pipe([[2.36,4.5,8.95],[3.59,4.5,8.95],[3.9,4.24,8.95],[3.9,3.55,8.95],[4.32,3.42,8.72]],.16,0x707777);
 pipe([[2.53,.93,8.25],[3.65,.93,8.25],[4.03,1.17,8.25],[4.03,1.78,8.25],[4.32,1.91,8.56]],.15,C.orange);
 pipe([[.84,.93,7.75],[-.02,.93,7.75],[-.33,.65,7.75],[-1.12,.65,7.75]],.21,0x889194);

 const belts=[];
 function conveyor(a,end,w){
  const [x,y,z]=a,[X,Y,Z]=end,dx=X-x,dz=Z-z,l=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),rt=[-dz/l,dx/l],dy=Y-y;
  const angle=Math.atan2(dy,l);
  box((x+X)/2,(y+Y)/2,(z+Z)/2,Math.hypot(l,dy),.126,w,C.ink,0,yaw,angle);
  for(const off of [-.49,.49]){
   const A=x+rt[0]*off*w,B=z+rt[1]*off*w;
   line(A,y+.10,B,A+dx,Y+.10,B+dz,.069,C.warn);
   line(A,y-.08,B,A+dx,Y-.08,B+dz,.058,C.metal);
   for(let i=.12;i<l;i+=.32){
    const u=i/l;
    d.line(A+dx*u,y+dy*u-.08,B+dz*u,A+dx*min(1,u+.28/l),y+dy*min(1,u+.28/l)+.08,B+dz*min(1,u+.28/l),.029,C.warn);
   }
   for(const u of [.13,.61,.92])line(A+dx*u,.036,B+dz*u,A+dx*u,y+dy*u,B+dz*u,.058,C.metal);
  }
  for(let f=.09;f<1;f+=.10)d.box(x+dx*f,y+dy*f+.077,z+dz*f,.055,.019,w*.84,C.graphite,0,yaw);
  belts.push({a,end,w,yaw,rt,l,angle});
 }
 function hopper(x,z,h,s){
  for(const dx of [-.42,.42])for(const dz of [-.42,.42])line(x+dx*s,.03,z+dz*s,x+dx*s*.72,h,z+dz*s*.72,.07,C.graphite);
  for(const sign of [-1,1]){
   line(x+sign*.42*s,.16,z-.42*s,x+sign*.42*s,h*.75,z+.42*s,.037,C.metal);
   box(x+sign*.49*s,h,z,.092,s*.28,s,C.orange);box(x,h,z+sign*.49*s,s,s*.28,.092,C.orange);
  }
  box(x,h-.09,z,s,.095,s,0x413837);
  for(let i=0;i<12;i++)d.cone('rock',x+(noise(i*3+h)-.5)*s*.83,h+.025,z+(noise(i*2+3)-.5)*s*.83,.075*s,.095*s,C.ore);
 }
 hopper(-5.56,4.0,1.66,1.04);hopper(-4.18,1.78,1.04,.91);
 conveyor([-5.51,1.54,4.0],[-4.18,1.48,6.4],.62);
 conveyor([-4.15,.92,1.83],[-5.49,1.62,3.96],.60);
 conveyor([-5.70,.48,2.81],[-4.78,1.70,5.93],.59);
 for(const x of main.centers)conveyor([x,.27,3.54],[x,.44,6.58],.78);

 // Gantry rails, diagonal bracing and suspended spans.
 const gx=[CRANE.x0,CRANE.x1],gz=[CRANE.z0,CRANE.z1],gy=CRANE.railY;
 for(let i=0;i<2;i++){
  const x=gx[i],z=gz[i];
  for(const k of [-1,1]){
   const X=x+k*.31;line(X,.14,z,x+k*.105,gy,z,.105,C.ink);
   box(X,.09,z,.25,.16,.42,C.graphite);
   for(let h=.17;h<gy-.38;h+=.6){
    const t=h/gy,u=(h+.53)/gy;
    d.line(x+k*(.31-.205*t),h,z,x-k*(.31-.205*u),h+.53,z,.043,C.metal);
   }
  }
  box(x,.21,z,.82,.29,.44,C.rail);
 }
 const xx=gx[1]-gx[0],zz=gz[1]-gz[0],span=Math.hypot(xx,zz),nx=-zz/span,nz=xx/span;
 for(const k of [-1,1]){
  const a=gx[0]+nx*.25*k,z=gz[0]+nz*.25*k,X=a+xx,Z=z+zz;
  for(const h of [gy-.08,gy+.41])line(a,h,z,X,h,Z,.107,C.graphite);
  for(let j=0;j<13;j++){
   const p=j/13,q=(j+1)/13;
   line(a+xx*p,j%2?gy+.39:gy,z+zz*p,a+xx*q,j%2?gy:gy+.39,z+zz*q,.061,C.metal);
  }
 }

 function stock(x,z,w,len,n,tube=false){
  for(const end of [-1,1])box(x,.087,z+end*len*.31,w+.05,.12,.1,C.wood);
  for(let k=0;k<n;k++)for(let j=0;j<4;j++){
   const X=x+(j-1.5)*w/4,Y=.17+k*.119;
   if(tube){d.cyl(X,Y,z,.058,len,k%2?C.metal:C.graphite,PI/2);d.ring(X,Y,z-len*.5,.058,C.light);}
   else d.box(X,Y,z,w/4*.88,.073,len,k%2?C.metal:C.graphite);
  }
  for(const e of [-1,1])d.box(x,.14+n*.12,z+e*len*.31,w+.047,.02,.027,0xa28158);
 }
 stock(-2.5,2.54,1.16,1.5,3);stock(-3.7,1.27,.81,1.56,2,true);
 stock(5.04,1.05,1.39,.88,2,true);stock(2.03,1,.92,.84,2);
 for(const [x,z,s] of [[-1.53,3.11,.91],[-2.86,4.58,.79],[4.26,2.28,.72],[5.7,1.95,.62]]){
  for(let i=0;i<7;i++)d.box(x,.105+i*.048,z,s,.034,s*.72,i%2?C.light:C.metal);
  box(x,.055,z,s*.92,.08,s*.68,C.wood);
 }
 for(const [x,z,s] of [[5.42,2.38,.53],[5.98,2.48,.44],[5.76,3.57,.52],[4.29,3.68,.44],[5.4,4.21,.48],[5.99,3.1,.53],[4.37,5.65,.4],[-3.4,.76,.42]]){
  box(x,s*.56,z,s,s,s,C.wood);
  for(const dx of [-.43,.43])d.box(x+s*dx,s*.55,z-s*.51,.058,s,.022,0xa78760);
  for(const h of [.08,.89])d.box(x,s*h,z-s*.52,s,.047,.022,0xb08d63);
  d.line(x-s*.41,s*.16,z-s*.525,x+s*.41,s*.9,z-s*.525,.036,0xa6865d);
 }
 for(const [x,z,r] of [[-5.06,1.22,.41],[-5.12,.45,.38],[-4.26,4.98,.28],[5.87,.89,.28]]){
  d.ring(x,r+.12,z,r,C.light,0,PI*.5);
  d.ring(x+.14,r+.12,z,r*.994,C.metal,0,PI*.5);
  d.ring(x-.14,r+.12,z,r*.997,C.ink,0,PI*.5);
  box(x,.075,z,r*.95,.11,r*2,C.wood);
 }
 for(const [x,z,c] of [[-5.42,5.12,C.metal],[-5.14,5.30,C.ink],[-.25,5.66,C.graphite],[.09,5.89,C.orange],[5.76,5.95,C.ink]]){
  cyl(x,.21,z,.13,.35,c);
  for(const y of [.068,.32,.392])d.cyl(x,y,z,.137,.031,C.light);
 }
 for(const [x,z,h] of [[-6.04,1.6,2.57],[5.94,1.65,2.54],[5.87,9.3,3.0],[.43,5.98,2.28]]){
  box(x,.12,z,.23,.22,.22,C.cement);line(x,.2,z,x,h,z,.073,C.graphite);
  line(x,h,z,x-.36,h,z,.06,C.graphite);box(x-.37,h-.05,z,.23,.09,.22,C.ink);
 }
 const poles=[[-5.96,8.52],[-5.98,5.10],[-5.98,1.52]];
 for(const [x,z] of poles){box(x,1.60,z,.082,3.2,.082,0x515557);box(x,3.06,z,.58,.049,.058,C.graphite);for(const dx of [-.22,.22])d.cyl(x+dx,3.155,z,.038,.15,C.light);}
 for(let i=1;i<poles.length;i++)for(const off of [-.22,.22])for(let j=0;j<9;j++){
  const [x,z]=poles[i-1],[X,Z]=poles[i],a=j/9,q=(j+1)/9;
  d.line(x+off+(X-x)*a,3.22-.22*sin(PI*a),z+(Z-z)*a,x+off+(X-x)*q,3.22-.22*sin(PI*q),z+(Z-z)*q,.013,C.ink);
 }
 const signs=new T.Group();root.add(signs);
 const logo=boardTexture();
 const signMat=new T.MeshStandardMaterial({map:logo||null,color:logo?0xffffff:0x414448,emissive:0x302515,emissiveIntensity:.18,roughness:.85});
 const signGeo=new T.PlaneGeometry(1,1);
 function sign(x,y,z,w,h){
  box(x,y,z+.028,w+.08,h+.07,.09,C.ink);
  const plate=new T.Mesh(signGeo,signMat);plate.scale.set(-w,h,1);plate.position.set(x,y,z-.024);plate.rotation.y=PI;
  plate.name=FERRUM_NAME;plate.userData.slogan=FERRUM_MOTTO;signs.add(plate);
 }
 sign(-2.77,2.91,5.46,3.48,.86);
 for(const x of [-.96,1.34]){
  box(x,.13,.255,.26,.24,.25,C.cement);
  line(x,.23,.255,x,1.88,.255,.092,C.ink);
  d.line(x-.08,.31,.255,x+.08,1.73,.255,.023,C.rail);
 }
 sign(.19,1.68,.19,2.3,.58);
 const marker=new T.Group();root.add(marker);
 const plaque=new T.Mesh(signGeo,signMat);plaque.position.set(0,1.10,-.055);plaque.rotation.y=PI;
 plaque.scale.set(-1.34,.39,1);plaque.name=FERRUM_NAME;marker.add(plaque);
 const pin=makeParts(marker,geo,mats);
 pin.box(0,.505,0,.082,1.02,.092,C.ink);
 pin.box(0,1.10,.008,1.40,.43,.085,C.ink);pin.mesh();

 const lit=new T.MeshBasicMaterial({color:0xffaf52});
 const heat=new T.MeshBasicMaterial({color:0xff9234});
 const heatInner=new T.MeshBasicMaterial({color:0xffd486});
 const amber=new T.MeshBasicMaterial({color:0xef9a39});
 const emberGroup=new T.Group();root.add(emberGroup);
 const lampGeometry=geo.box,lampRows=new Map(),poolRows=new Map();
 function luminous(x,y,z,w,h,len,mat,group=emberGroup){
  if(group!==emberGroup){
   const m=new T.Mesh(lampGeometry,mat);m.position.set(x,y,z);m.scale.set(w,h,len);group.add(m);return m;
  }
  let rows=lampRows.get(mat);if(!rows)lampRows.set(mat,rows=[]);
  rows.push([x,y,z,w,h,len]);return null;
 }
 const lightPools=new T.Group();root.add(lightPools);
 const g=new T.CircleGeometry(1,20);
 const fade=new Float32Array(g.attributes.position.count*4);
 for(let i=0;i<g.attributes.position.count;i++){fade[i*4]=fade[i*4+1]=fade[i*4+2]=1;fade[i*4+3]=i===0?1:0;}
 g.setAttribute('color',new T.BufferAttribute(fade,4));
 const warmMat=new T.MeshBasicMaterial({color:0xff6e26,transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false});
 const poolMat=warmMat.clone();poolMat.color.setHex(0xffcc83);
 function pool(x,z,r,s,mat){
  let rows=poolRows.get(mat);if(!rows)poolRows.set(mat,rows=[]);
  rows.push([x,.047,z,r,s,1]);
 }
 function batchGlow(parent,rows,geometry,rx,order){
  for(const [mat,items] of rows){
   const m=new T.InstancedMesh(geometry,mat,items.length);m.renderOrder=order;
   for(let i=0;i<items.length;i++){
    const [x,y,z,w,h,len]=items[i];
    temp.position.set(x,y,z);temp.scale.set(w,h,len);temp.rotation.set(rx,0,0);temp.updateMatrix();m.setMatrixAt(i,temp.matrix);
   }
   m.computeBoundingSphere();parent.add(m);
  }
 }
 for(const x of main.centers){
  box(x,.93,7.56,1.21,1.84,.87,C.graphite);
  box(x,1.65,7.05,1.39,.39,.23,C.metal);
  line(x-.64,.2,7.12,x-.64,1.42,7.12,.12,C.graphite);
  line(x+.64,.2,7.12,x+.64,1.42,7.12,.12,C.graphite);
  luminous(x,.93,7.04,1.08,1.38,.052,heat);
  luminous(x+.03,.79,7.00,.73,.62,.035,heatInner);
  pool(x,6.03,1.05,1.23,warmMat);
  for(const q of [-.57,.57])box(x+q,.45,6.89,.12,.72,.13,C.metal);
  luminous(x+1.0,2.21,5.475,.08,.16,.07,amber);
 }
 luminous(1.61,.76,7.824,.42,.54,.04,heat);
 luminous(1.61,.68,7.792,.25,.25,.03,heatInner);
 pool(1.60,7.51,.86,.64,warmMat);
 for(const [x,y,z,w] of [[-5.46,2.42,5.56,.26],[-.04,2.46,5.56,.24],[3.94,1.44,3.14,.24],[5.81,1.46,3.14,.24],[-1.43,.93,.218,.19],
  [-6.41,2.49,1.6,.18],[5.57,2.49,1.65,.18],[5.50,2.95,9.3,.18],[.05,2.24,5.98,.17]]){
  luminous(x,y,z,w,.046,.11,lit);pool(x,z-.22,.95,1.1,poolMat);
 }
 batchGlow(emberGroup,lampRows,lampGeometry,0,0);batchGlow(lightPools,poolRows,g,-PI*.5,2);
 const rotors=[];
 for(const [x,y,z,r] of [[4.39,2.13,4.30,.27],[5.39,2.03,5.63,.245],[-4.41,3.48,8.65,.25],[-1.32,3.48,8.63,.24]]){
  cyl(x,y-.06,z,r*1.18,.21,C.graphite);d.ring(x,y+.051,z,r*1.27,C.light,PI/2);
  const part=new T.Group();part.position.set(x,y+.06,z);motion.add(part);
  const f=makeParts(part,geo,mats);
  for(let i=0;i<5;i++){const a=i*tau/5;f.box(cos(a)*r*.49,0,sin(a)*r*.49,r*.8,.02,r*.27,C.light,0,-a+.27);}
  f.cyl(0,.025,0,r*.25,.066,C.ink);f.mesh();rotors.push(part);
 }
 const ore=new T.InstancedMesh(geo.rock,mats.steel,39),rolls=new T.InstancedMesh(geo.cyl,mats.steel,10);
 ore.frustumCulled=false;rolls.frustumCulled=false;ore.instanceMatrix.setUsage(T.DynamicDrawUsage);rolls.instanceMatrix.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<39;i++)ore.setColorAt(i,color.setHex([C.ore,0x594841,0x696059][i%3]));
 for(let i=0;i<10;i++)rolls.setColorAt(i,color.setHex(i%2?C.ink:C.metal));
 motion.add(ore,rolls);
 const trolley=new T.Group(),lift=new T.Group(),chain=new T.Mesh(geo.box,new T.MeshBasicMaterial({color:C.ink}));
 trolley.add(lift,chain);motion.add(trolley);
 const tr=makeParts(trolley,geo,mats);tr.box(0,0,0,.45,.20,.52,C.orange);tr.box(0,.14,0,.26,.14,.24,C.ink);tr.mesh();
 const lp=makeParts(lift,geo,mats);
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)lp.cyl(-.21+j*.14,.06*i,0,.048,.91,C.metal,PI/2);
 for(const s of [-1,1]){lp.box(0,.14,s*.23,.57,.033,.06,C.rail);lp.line(0,.46,0,0,.14,s*.23,.026,C.graphite);}
 lp.mesh();

 function forklift(){
  const m=new T.Group();motion.add(m);
  const f=makeParts(m,geo,mats);
  f.box(0,.135,-.12,.49,.174,.62,C.warn);f.box(0,.237,-.27,.50,.19,.23,C.orange);
  f.box(0,.29,-.08,.48,.15,.29,C.ink);f.box(0,.489,-.035,.49,.055,.45,C.warn);
  for(const x of [-.207,.207])for(const z of [-.21,.18]){
   f.box(x,.369,z,.038,.297,.036,C.ink);f.cyl(x,.103,z,.104,.079,C.dark,0,0,PI/2);
   f.cyl(x+Math.sign(x)*.044,.103,z,.062,.011,C.metal,0,0,PI/2);
  }
  f.box(0,.30,-.164,.19,.112,.09,C.dark);
  for(const x of [-.087,.087])f.box(x,.278,.298,.041,.46,.041,C.graphite);
  f.mesh();
  const load=new T.Group();m.add(load);const a=makeParts(load,geo,mats);
  for(const x of [-.115,.115])a.box(x,0,.43,.048,.026,.35,C.metal);
  a.box(0,.06,.46,.36,.065,.27,C.wood);
  for(let k=0;k<3;k++)a.box(0,.102+k*.043,.46,.316,.031,.223,k%2?C.light:C.metal);
  a.mesh();return {m,load};
 }
 const forklifts=[forklift(),forklift()];
 const animationPose={x:0,z:0,depth:0,lift:0};
 const approach=new T.InstancedMesh(geo.box,mats.steel,24);approach.count=0;approach.name='ferrum_apron';
 scene.add(approach);
 const warn=luminous(.49,2.3,5.98,.095,.084,.093,amber,motion);

 // Small point pools run independently, with a strict low-profile cap.
 const cap=72,partG=new T.BufferGeometry(),xyz=new Float32Array(cap*3),rgba=new Float32Array(cap*4),sz=new Float32Array(cap);
 partG.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
 partG.setAttribute('tint',new T.BufferAttribute(rgba,4).setUsage(T.DynamicDrawUsage));
 partG.setAttribute('radius',new T.BufferAttribute(sz,1).setUsage(T.DynamicDrawUsage));
 const partMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pr:{value:360},scale:{value:1}},
  vertexShader:'attribute vec4 tint;attribute float radius;varying vec4 p;uniform float pr;uniform float scale;void main(){p=tint;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(radius*scale*pr/max(1.,-mv.z),1.,48.);}',
  fragmentShader:'varying vec4 p;void main(){vec2 q=gl_PointCoord-.5;float a=1.-smoothstep(.15,.5,length(q));gl_FragColor=vec4(p.rgb,p.a*a);}'});
 const puffs=new T.Points(partG,partMat);puffs.frustumCulled=false;puffs.renderOrder=6;root.add(puffs);
 shell.userData.batch=true;b.mesh();d.mesh();

 let time=0,visibleLast=false,poseValid=false,signOnly=false,poses=0,updates=0;
 const bounds=new T.Sphere(),local=new T.Vector3(),eye=new T.Vector3();
 const rollerPlaces=[.12,.86];
 function setPose({x,z,scale=1,yaw=0,only=false,approach:driveway=[]}){
  signOnly=only;poseValid=true;poses++;
  root.position.set(x,0,z);root.rotation.y=yaw;
  if(only)root.scale.set(-scale,scale,scale);
  else root.scale.set(-FERRUM_SIZE.width/(LOT.right-LOT.left),FERRUM_SIZE.heightScale,FERRUM_SIZE.depth/LOT.back);
  root.updateMatrixWorld(true);inverse.copy(root.matrixWorld).invert();
  bounds.center.set(0,3.0,LOT.back*.5).applyMatrix4(root.matrixWorld);bounds.radius=12.6;
  approach.count=Math.min(approach.instanceMatrix.count,driveway.length);
  for(let i=0;i<approach.count;i++){
   const p=driveway[i];temp.position.set(p.x,.013,p.z);temp.scale.set(1,.035,1);temp.rotation.set(0,0,0);temp.updateMatrix();
   approach.setMatrixAt(i,temp.matrix);approach.setColorAt(i,color.setHex(0x8b887e));
  }
  if(approach.count){approach.instanceMatrix.needsUpdate=true;approach.instanceColor.needsUpdate=true;approach.computeBoundingSphere();}
  shell.visible=detail.visible=motion.visible=emberGroup.visible=lightPools.visible=puffs.visible=!signOnly;
  signs.visible=!signOnly;marker.visible=signOnly;
  if(signOnly){bounds.center.copy(root.position);bounds.center.y=.8;bounds.radius=1.2;}
  root.visible=true;approach.visible=approach.count>0&&!only;
 }
 function detach(){poseValid=false;visibleLast=false;root.visible=false;approach.visible=false;}
 const inverse=new T.Matrix4();
 function blocks(x,z,r=0){
  if(signOnly)return poseValid&&(x-root.position.x)**2+(z-root.position.z)**2<(.055+r)**2;
  if(!poseValid||abs(x-bounds.center.x)>bounds.radius+1||abs(z-bounds.center.z)>bounds.radius+1)return false;
  local.set(x,0,z).applyMatrix4(inverse);
  const rx=r/abs(root.scale.x),rz=r/root.scale.z;
  return FERRUM_SOLIDS.some(b=>local.x>=b[0]-rx&&local.x<=b[1]+rx&&local.z>=b[2]-rz&&local.z<=b[3]+rz);
 }
 function animated(t){
  let index=0,ri=0;
  for(let j=0;j<belts.length;j++){
   const q=belts[j],s=.48+j*.039;
   for(let n=0;n<8&&index<39;n++){
    const f=mod(n/8+t*s/q.l+j*.173,1),u=(noise(j*29+n)-.5)*q.w*.48,r=.035+noise(n*22+j)*.034;
    temp.position.set(T.MathUtils.lerp(q.a[0],q.end[0],f)+q.rt[0]*u,T.MathUtils.lerp(q.a[1],q.end[1],f)+.11,T.MathUtils.lerp(q.a[2],q.end[2],f)+q.rt[1]*u);
    temp.scale.set(r*1.38,r*.89,r);temp.rotation.set(.34,q.yaw+n*.74,j);temp.updateMatrix();ore.setMatrixAt(index++,temp.matrix);
   }
   for(const f of rollerPlaces){
    temp.position.set(T.MathUtils.lerp(q.a[0],q.end[0],f),T.MathUtils.lerp(q.a[1],q.end[1],f)+.022,T.MathUtils.lerp(q.a[2],q.end[2],f));
    temp.scale.set(.064,q.w*.86,.062);axle.set(q.rt[0],0,q.rt[1]);
    temp.quaternion.setFromUnitVectors(up,axle).multiply(spin.setFromAxisAngle(up,t*(2.2+j*.13)));temp.updateMatrix();rolls.setMatrixAt(ri++,temp.matrix);
   }
  }
  ore.count=index;rolls.count=ri;ore.instanceMatrix.needsUpdate=rolls.instanceMatrix.needsUpdate=true;
  for(let i=0;i<rotors.length;i++)rotors[i].rotation.y=t*(3.1+i*.87)+i*1.185;
  const crane=sampleCrane(t,animationPose),depth=crane.depth;
  trolley.position.set(crane.x,CRANE.trolleyY,crane.z);trolley.rotation.y=Math.atan2(xx,zz);
  chain.position.set(0,-depth*.5,0);chain.scale.set(.018,depth,.018);lift.position.set(0,-depth-.14,0);
  for(let i=0;i<forklifts.length;i++){
   const pos=sampleForklift(i,t,animationPose),{m,load}=forklifts[i];
   m.position.set(pos.x,.033,pos.z);m.rotation.y=0;
   load.position.y=pos.lift;
  }
  warn.visible=mod(t,2.63)<.58;
 }
 function particles(t,level,near){
  if(level==='off'){puffs.visible=false;return;}
  puffs.visible=true;
  const low=level==='basic',count=low?4:near?8:5;
  let n=0;
  function add(x,y,z,r,red,green,blue,a){
   if(n>=cap)return;
   const i=n*3,j=n*4;
   xyz[i]=x;xyz[i+1]=y;xyz[i+2]=z;sz[n]=r;rgba[j]=red;rgba[j+1]=green;rgba[j+2]=blue;rgba[j+3]=a;n++;
  }
  for(let j=0;j<stacks.length;j++)for(let i=0;i<count;i++){
   const [x,h,z,r]=stacks[j],u=mod(i/count+t*(.19+j*.017)+j*.137,1),a=sin(u*PI),q=t*.88+i*5.32+j;
   const tone=.38+.21*u+noise(j*22+i)*.085;
   add(x+u*.79+sin(q)*.26*u,h+.10+u*(1.65+r*2),z+u*.42+cos(q*.8)*.28*u,r*.76+1.15*u,tone,tone*.95,tone*.89,a*(.65-u*.19));
  }
  if(near&&!low){
   const steam=mod(t+1.3,7.7);
   if(steam<2.4)for(let i=0;i<8;i++){
    const v=steam-i*.135;if(v<0||v>1.15)continue;
    add(4.32+v*.41,3.60+v*.83,8.72+sin(i)*.12*v,.10+v*.43,.76,.82,.84,sin(v/1.15*PI)*.58);
   }
   for(let j=0;j<2;j++)for(let i=0;i<7;i++){
    const u=mod(t*(.92+j*.08)+i/7+j*.182,1);
    add(main.centers[j]+sin(i*17)*u*.51,.39+sin(PI*u)*(.38+noise(i*7)*.61),7.02-u*.87,.026+.018*(1-u),1,.57,.16,(1-u)*.89);
   }
  }
  partG.setDrawRange(0,n);
  partG.attributes.position.needsUpdate=partG.attributes.tint.needsUpdate=partG.attributes.radius.needsUpdate=true;
 }
 function update(camera,frustum,{dt=0,night=0,settings,pixels=720}={}){
  if(!poseValid||!camera||!frustum)return;
  camera.getWorldPosition(eye);
  const dist=eye.distanceTo(bounds.center),visible=dist<147&&frustum.intersectsSphere(bounds);
  root.visible=visible;approach.visible=visible&&approach.count>0&&!signOnly;
  if(!visible){visibleLast=false;return;}
  if(signOnly)return;
  const mode=settings?.detail,near=showCompanyDetail(detail,dist,mode==='basic'?9:mode==='ultra'?47:34),active=dist<(mode==='basic'?43:70);
  motion.visible=active;
  emberGroup.visible=dist<84;lightPools.visible=active&&settings?.lights!==false;
  lit.color.setHex(night>.48?0xffd8a1:0x95846e);signMat.emissiveIntensity=.12+night*.48;
  const pulse=.86+sin(time*2.23)*.11+sin(time*6.73)*.036;
  heat.color.setRGB(1,.25+pulse*.17,.055);heatInner.color.setRGB(1,.64+pulse*.23,.23+pulse*.11);
  amber.color.setHex(night>.45?0xed982c:0x98733a);
  warmMat.opacity=(.105+night*.26)*pulse;poolMat.opacity=.27*night;
  if(!active){puffs.visible=false;visibleLast=false;return;}
  time+=dt;
  if(dt>0||!visibleLast){animated(time);particles(time,settings?.particles,near);updates++;}
  partMat.uniforms.pr.value=pixels*.74;partMat.uniforms.scale.value=root.scale.y;
  visibleLast=true;
 }
 detach();
 return {root,setPose,detach,update,blocks,stats:()=>({poses,updates,shown:root.visible,detail:detail.visible,particles:root.visible&&puffs.visible?puffs.geometry.drawRange.count:0}),
  interaction:{gate:new T.Vector3(.19,0,-.33),receiving:new T.Vector3(-1.26,0,2.53),dispatch:new T.Vector3(3.20,0,2.65)}};
}
