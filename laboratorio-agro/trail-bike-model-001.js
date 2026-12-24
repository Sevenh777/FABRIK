import {set7Identity,set7Badges,set7Sides} from './set7-brand-001.js?v=001';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function createTrailBike(scene){
 const root=new T.Group();root.name='SET7 Serra 250 · Moto de trilha';set7Identity(root,'bike');scene.add(root);
 const bars=new T.Group();bars.position.set(0,.84,.31);bars.name='Guidão e suspensão';root.add(bars);
 const rear=new T.Group(),front=new T.Group();rear.position.set(0,.285,-.55);front.position.set(0,-.535,.29);
 rear.name='Roda traseira';front.name='Roda dianteira';root.add(rear);bars.add(front);
 const stand=new T.Group();root.add(stand);
 const rider=new T.Group();root.add(rider);rider.name='Piloto da moto';rider.visible=false;
 const palette=[0xb62329,0xf5eee1,0x232527,0x545959,0xaeb8b8,0xd53932,0xe6bf43,0xb83324,0x344746,0x696052,0x282725,0x343231,0x8d7864,0x313531,0xe0e6e1,0x831c23];
 const mats=palette.map((color,i)=>new T.MeshStandardMaterial({color,roughness:i===4?.43:i===0||i===5?.62:.86,flatShading:true,metalness:i===4?.29:.04}));
 const batches=new Map(),wheelAxis=new T.Vector3(0,1,0);
 const box=(p,k,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(p,k,new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z));
 const cyl=(p,k,x,y,z,r1,r2,h,n=10,rz=0)=>add(p,k,new T.CylinderGeometry(r1,r2,h,n).rotateZ(rz).translate(x,y,z));
 function add(p,k,g){
  const b=batches.get(p)??new Map();batches.set(p,b);
  const l=b.get(k)??[];b.set(k,l);
  if(g.index){const p=g.toNonIndexed();g.dispose();g=p;}l.push(g);
 }
 function bar(p,k,a,b,r){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);
  const g=new T.CylinderGeometry(r,r,d.length(),6);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(wheelAxis,d.normalize()));
  const m=A.lerp(B,.5);g.translate(m.x,m.y,m.z);add(p,k,g);
 }
 const named=(parent,name)=>{const g=new T.Group();g.name=name;parent.add(g);return g;};
 // Beveled low-poly shells instead of blocks: six points across each section.
 function shell(p,key,sections){
  const rows=[...sections].sort((a,b)=>a[0]-b[0]).map(([z,w,y,t,b])=>[
   [-w*.69,y-t,z],[w*.69,y-t,z],[w,y,z],[w*.7,y+b,z],[-w*.7,y+b,z],[-w,y,z]
  ]);
  const verts=[],tri=(a,b,c)=>verts.push(...a,...b,...c);
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<6;k++){
   const n=(k+1)%6;tri(rows[j][k],rows[j][n],rows[j+1][n]);tri(rows[j][k],rows[j+1][n],rows[j+1][k]);
  }
  for(let k=1;k<5;k++){tri(rows[0][0],rows[0][k+1],rows[0][k]);tri(rows.at(-1)[0],rows.at(-1)[k],rows.at(-1)[k+1]);}
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();add(p,key,g);
 }
 function panel(p,key,xy,front,normal,thickness=0){
  const top=xy.map(([a,b])=>front(a,b)),verts=[];
  const n=new T.Vector3(...normal);
  const floor=top.map(q=>q.map((x,j)=>x-normal[j]*thickness));
  const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
  function face(a,b,c,target){A.set(...a);B.set(...b).sub(A);C.set(...c).sub(A);if(B.cross(C).dot(target)<0)verts.push(...a,...c,...b);else verts.push(...a,...b,...c);}
  const idx=T.ShapeUtils.triangulateShape(xy.map(v=>new T.Vector2(...v)),[]);
  const back=n.clone().negate();
  for(const [a,b,c] of idx){face(top[a],top[b],top[c],n);if(thickness)face(floor[a],floor[b],floor[c],back);}
  if(thickness)for(let i=0;i<top.length;i++){const j=(i+1)%top.length;verts.push(...top[i],...floor[i],...floor[j],...top[i],...floor[j],...top[j]);}
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();add(p,key,g);
 }
 for(const [w,r,size,isFront] of [[rear,.286,.125,false],[front,.306,.108,true]]){
  add(w,2,new T.TorusGeometry(r-.047,.045,7,20).rotateY(Math.PI/2));
  add(w,11,new T.TorusGeometry(r-.081,.016,5,18).rotateY(Math.PI/2));
  add(w,4,new T.TorusGeometry(r-.096,.006,4,18).rotateY(Math.PI/2));
  cyl(w,3,0,0,0,.052,.052,size*.94,10,Math.PI/2);
  for(let i=0;i<16;i++){
   const a=Math.PI*2*i/16;
   for(const s of [-1,1]){
    const block=new T.BoxGeometry(size*.42,.023,.055).rotateY(s*.31).translate(s*size*.25,r-.010,0).rotateX(a+s*.075);
    add(w,i%4===0?13:2,block);
   }
   const n=a+.15,b=[0,Math.cos(n)*(r-.085),Math.sin(n)*(r-.085)];
   const a0=a+(i%2===0?.49:-.49);
   bar(w,3,[i%2?.037:-.037,Math.cos(a0)*.042,Math.sin(a0)*.042],b,.0041);
  }
  const disc=isFront?.111:.083,x=isFront?-.068:.073;
  add(w,4,new T.TorusGeometry(disc-.010,.013,5,14).rotateY(Math.PI/2).translate(x,0,0));
  cyl(w,4,x,0,0,.049,.049,.012,8,Math.PI/2);
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3;bar(w,4,[x,Math.cos(a)*.042,Math.sin(a)*.042],[x,Math.cos(a+.24)*(disc-.014),Math.sin(a+.24)*(disc-.014)],.007);
  }
 }
 bar(stand,3,[-.10,.34,-.16],[-.25,.02,-.27],.017);
 box(stand,3,-.25,.016,-.29,.071,.018,.051);
 const frame=named(root,'Quadro, motor e transmissão');
 for(const side of [-1,1]){
  const x=side*.115;
  bar(frame,4,[x,.788,.305],[x,.337,-.173],.038);
  bar(frame,3,[x,.35,-.19],[x*.83,.30,.04],.024);
  bar(frame,4,[x*.79,.30,.04],[x*.74,.536,.235],.023);
  bar(frame,4,[x,.374,-.215],[x,.285,-.55],.029);
  bar(frame,3,[x,.337,-.20],[x*.84,.749,-.49],.022);
  box(frame,4,x*1.55,.405,-.121,.104,.026,.085);
  cyl(frame,4,x*1.04,.417,-.108,.066,.066,.030,10,Math.PI/2);
  cyl(frame,3,x*1.20,.417,-.108,.042,.042,.014,9,Math.PI/2);
  cyl(frame,4,x*1.15,.393,.007,.053,.054,.019,10,Math.PI/2);
 }
 box(frame,3,0,.42,-.058,.209,.137,.213,-.07);
 box(frame,2,0,.535,.026,.181,.128,.116,-.21);
 for(let n=0;n<6;n++)box(frame,n%2?3:4,0,.486+n*.018,.034-.004*n,.208,.008,.126,-.23);
 bar(frame,12,[.081,.548,.121],[.102,.443,.216],.027);
 bar(frame,12,[.102,.443,.216],[.130,.372,.11],.024);
 bar(frame,4,[.130,.372,.11],[.141,.362,-.194],.024);
 bar(frame,4,[.141,.362,-.194],[.163,.582,-.391],.025);
 bar(frame,3,[.163,.582,-.391],[.163,.666,-.688],.046);
 cyl(frame,4,.163,.673,-.685,.031,.031,.028,9,0);
 for(const y of [.286,.365])bar(frame,11,[-.135,y+.078,-.173],[-.135,y,-.545],.0075);
 bar(frame,12,[0,.627,-.211],[0,.351,-.397],.023);
 for(let n=0;n<5;n++)box(frame,6,0,.391+n*.025,-.375+n*.018,.066,.010,.055,-.38);

 const tank=named(root,'Tanque e abas vermelhas');
 shell(tank,0,[[-.25,.108,.765,.045,.052],[-.12,.128,.760,.075,.064],[.035,.157,.756,.092,.086],[.16,.156,.746,.079,.105],[.247,.115,.767,.047,.080],[.279,.078,.777,.034,.046]]);
 cyl(tank,2,0,.859,.167,.035,.032,.017);
 const tail=named(root,'Banco comprido e rabeta');
 shell(tail,11,[[-.635,.085,.876,.030,.027],[-.553,.106,.869,.038,.031],[-.366,.111,.834,.034,.027],[-.20,.105,.797,.034,.035],[-.094,.104,.791,.029,.032],[.001,.112,.817,.031,.038]]);
 shell(tail,0,[[-.864,.025,.834,.015,.003],[-.766,.083,.821,.025,.019],[-.628,.113,.806,.031,.025],[-.481,.117,.786,.035,.020],[-.368,.110,.780,.020,.015]]);
 box(tail,7,0,.781,-.773,.088,.035,.022,-.1);
 const plates=named(root,'Placas brancas e grafismos amarelos');
 // Lettering is small vector geometry; no external image or extra texture fetch.
 const glyphs={
  S:[[1,1],[0,1],[0,.51],[1,.51],[1,0],[0,0]],E:[[1,1],[0,1],[0,0],[1,0],null,[0,.51],[.8,.51]],
  R:[[0,0],[0,1],[.86,1],[1,.79],[.84,.56],[0,.56],null,[.35,.56],[1,0]],
  A:[[0,0],[.5,1],[1,0],null,[.21,.38],[.79,.38]],
  2:[[0,.86],[.22,1],[.85,1],[1,.79],[.8,.60],[0,.06],[0,0],[1,0]],
  5:[[1,1],[0,1],[0,.57],[.87,.57],[1,.36],[1,.13],[.85,0],[0,0]],
  0:[[.19,0],[0,.23],[0,.77],[.19,1],[.82,1],[1,.77],[1,.23],[.82,0],[.19,0]]
 };
 function letters(side,text,x,y,z,h,k){
  const cell=h*.54;
  const map=(q,j)=>[side*x,y+q[1]*h,z-side*(j*cell*1.25+q[0]*cell+q[1]*cell*.22)];
  for(const [j,c] of [...text].entries()){
   const shape=glyphs[c];if(!shape)continue;
   for(let i=1;i<shape.length;i++)if(shape[i]&&shape[i-1])bar(plates,k,map(shape[i-1],j),map(shape[i],j),h*.061);
  }
 }
 for(const side of [-1,1]){
  const yz=(x)=>(z,y)=>[side*x,y,z],nx=[side,0,0];
  panel(plates,0,[[.237,.774],[.142,.852],[-.092,.796],[-.319,.732],[-.166,.680],[-.003,.636],[.085,.535],[.160,.566],[.226,.699]],yz(.161),nx,.028);
  panel(plates,11,[[.207,.774],[.133,.828],[-.080,.780],[-.265,.722],[-.101,.682],[.077,.662],[.146,.619]],yz(.1645),nx);
  panel(plates,6,[[.126,.802],[-.089,.758],[-.217,.719],[-.135,.735],[.135,.812]],yz(.166),nx);
  // Manufacturer wordmark is applied on the bodywork below.
  letters(side,'250',.169,.675,side>0?.113:.037,.021,6);
  const shape=[[-.261,.741],[-.446,.819],[-.646,.797],[-.706,.756],[-.699,.719],[-.550,.633],[-.473,.586],[-.322,.579],[-.351,.656]];
  panel(plates,0,shape,yz(.126),nx,.025);
  panel(plates,1,[[-.291,.738],[-.444,.803],[-.632,.780],[-.686,.751],[-.681,.727],[-.538,.639],[-.473,.604],[-.343,.597],[-.368,.660]],yz(.131),nx);
  for(const [y,z] of [[.73,-.33],[.783,-.55],[.62,-.46],[.768,.173],[.58,.153]])cyl(plates,4,side*(z<-.3?.136:.168),y,z,.009,.009,.010,6,Math.PI/2);
 }
 set7Sides(plates,{x:.172,y:.741,z:-.045,width:.185,height:.050});
 const fork=named(bars,'Bengalas com protetores brancos'),sliders=named(bars,'Curso das bengalas');
 for(const side of [-1,1]){
  const x=side*.104;
  bar(fork,4,[x,.035,-.028],[x,-.518,.281],.023);
  bar(fork,3,[x,-.012,.001],[x,-.264,.141],.037);
  bar(sliders,1,[x,-.291,.163],[x,-.527,.298],.035);
  bar(sliders,0,[x+side*.032,-.351,.196],[x+side*.032,-.442,.248],.006);
  bar(bars,4,[0,.069,-.022],[x*1.62,.117,-.019],.015);
  bar(bars,4,[x*1.62,.117,-.019],[x*2.55,.183,-.028],.014);
  box(bars,2,x*2.54,.183,-.026,.105,.035,.043,0,x*.67);
  bar(bars,4,[x*2.27,.181,.017],[x*2.95,.163,.055],.008);
 }
 box(bars,3,0,-.104,.043,.252,.050,.115);
 box(bars,2,0,.136,-.011,.22,.043,.046);
 const badge=named(bars,'Placa frontal e farol');
 const frontPanel=(x,y)=>[x,y,.125-.31*y];
 panel(badge,0,[[-.107,.095],[.104,.095],[.139,.067],[.131,-.139],[.105,-.171],[-.103,-.171],[-.133,-.137],[-.138,.065]],frontPanel,[0,0,1],.033);
 panel(badge,1,[[-.095,.072],[.095,.072],[.112,.052],[.104,-.055],[-.104,-.055],[-.110,.053]],(x,y)=>[x,y,.129-.31*y],[0,0,1]);
 panel(badge,3,[[-.072,-.079],[.074,-.079],[.070,-.129],[-.071,-.130]],(x,y)=>[x,y,.130-.31*y],[0,0,1]);
 panel(badge,14,[[-.061,-.086],[.061,-.086],[.060,-.119],[-.060,-.119]],(x,y)=>[x,y,.133-.31*y],[0,0,1]);
 for(let n=-3;n<=3;n++)box(badge,1,n*.016,-.101,.168,.006,.031,.004,.31);
 const mudguard=named(bars,'Para-lama dianteiro curvo');
 shell(mudguard,0,[[.113,.060,-.201,.021,.024],[.225,.094,-.163,.023,.031],[.315,.104,-.145,.022,.035],[.407,.105,-.157,.024,.035],[.508,.089,-.201,.023,.030],[.613,.062,-.260,.020,.024],[.677,.024,-.298,.012,.011]]);
 // Stylised rider: hide torso/head in first person, keep hands on the bar.
 box(rider,8,0,1.009,-.22,.26,.31,.159,-.23);
 box(rider,2,0,1.24,-.144,.185,.186,.18,-.09);
 box(rider,6,0,1.237,-.036,.161,.050,.049);
 for(const x of [-.105,.105]){
  bar(rider,9,[x,.856,-.32],[x*1.46,.663,-.073],.063);
  bar(rider,9,[x*1.46,.663,-.073],[x*1.49,.44,-.087],.057);
  box(rider,2,x*1.49,.428,-.051,.112,.121,.174);
 }
 const arms=new T.Group();arms.name='Luvas e braços';bars.add(arms);
 for(const x of [-.26,.26]){
  bar(arms,8,[x*.45,.282,-.35],[x*.73,.16,-.151],.046);
  bar(arms,8,[x*.73,.16,-.15],[x,.181,-.034],.042);
  box(arms,10,x,.181,-.026,.074,.060,.074);
 }
 arms.visible=false;
 for(const [p,m] of batches)for(const [k,gs] of m){
  for(const g of gs)g.deleteAttribute('uv');
  const g=mergeGeometries(gs);gs.forEach(geo=>geo.dispose());if(g)p.add(new T.Mesh(g,mats[k]));
 }
 const eye=new T.Vector3(0,1.22,-.11);
 let occupied=false,inside=false,spin=0;
 return {root,front,rear,bars,eye:out=>root.localToWorld(out.copy(eye)),
  setOccupied(on){occupied=on;stand.visible=!on;rider.visible=on&&!inside;arms.visible=on;},
  setInterior(on){inside=on;rider.visible=occupied&&!inside;},
  render(p,travel,lean=0){
   root.position.set(p.x,.020+(p.ground??0),p.z);
   root.rotation.set(p.pitch??0,p.yaw,(p.roll??0)*.35+(occupied?lean:.055),'YXZ');
   bars.rotation.y=p.steer??0;spin+=travel;
   if(p.bikePhysics){
    root.position.y=p.bodyY;root.quaternion.copy(p.q);
    const [f,r]=p.wheelOffset;
    front.position.set(0,-.535+f,.29-f*.37);sliders.position.set(0,f,-f*.37);rear.position.y=.285+r;
    front.rotation.x=p.wheelRoll[0];rear.rotation.x=p.wheelRoll[1];
   }else{
    front.position.set(0,-.535,.29);rear.position.y=.285;sliders.position.set(0,0,0);
    rear.rotation.x=spin/.286;front.rotation.x=spin/.306;
   }
  }
 };
}
