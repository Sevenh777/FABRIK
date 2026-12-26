import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const TRACKED_PAINT=Object.freeze({green:0xefb631,light:0xffce52,shadow:0xbd7d18,
 trackSteel:0x4b4b48,trackHub:0x838480,trim:0x161a1c,glass:0x719aa6,
 chrome:0xc5cbd0,headlamp:0xffedca,soot:0x3d3832,warning:0xe58d21});

/** Reference: yellow broad-nosed crawler, flared fenders and exposed running gear. */
export function buildTrackedBody(root,{box,cyl,prism,beam,geom}){
 const bonnet=(z,w,b,h)=>[[-w,b,z],[w,b,z],[w,h-.09,z],[w-.085,h,z],[-w+.085,h,z],[-w,h-.09,z]];
 prism(root,'green',bonnet(.884,.317,.407,.928),bonnet(.067,.365,.455,1.046));
 const hood=(z,w,y)=>[[-w,y,z],[w,y,z],[w,y+.016,z],[w-.075,y+.043,z],[-w+.075,y+.043,z],[-w,y+.016,z]];
 prism(root,'trim',hood(.909,.298,.884),hood(.535,.319,.978));
 prism(root,'trim',bonnet(.906,.260,.425,.864),bonnet(.858,.279,.412,.885));
 for(let i=-4;i<=4;i++)box(root,'trackSteel',i*.051,.608,.910,.012,.33,.014);
 box(root,'trackSteel',0,.402,.915,.508,.048,.055);
 // Two flush clusters of three headlights follow the bonnet's front bevel.
 for(const s of [-1,1]){
  box(root,'chrome',s*.170,.817,.919,.238,.072,.032,0,s*.13,-s*.065);
  for(let i=0;i<3;i++){
   const x=s*(.105+i*.063),z=.944-i*.008;
   geom(root,'trackSteel',new T.CylinderGeometry(.026,.026,.010,9),x,.819-i*.003,z,Math.PI/2);
   geom(root,'headlamp',new T.CylinderGeometry(.019,.021,.007,9),x,.819-i*.003,z+.007,Math.PI/2);
  }
  box(root,'trim',s*.344,.822,.364,.021,.056,.391,-.10,s*.054,-s*.035);
  box(root,'chrome',s*.357,.829,.272,.008,.018,.14,-.10,s*.054);
  for(let i=0;i<3;i++)box(root,'trim',s*(.341-i*.006),.744-i*.087,.649+i*.060,.016,.040,.204-i*.017,-.30,s*.053);
  // Stairs behind the engine bay; three corrugated treads.
  beam(root,'trackSteel',[s*.357,.657,-.112],[s*.539,.344,-.126],.04,.23);
  for(let j=0;j<3;j++){
   box(root,'steel',s*(.42+j*.055),.574-j*.083,-.124,.151,.026,.226);
   for(const dz of [-.069,0,.069])box(root,'trim',s*(.42+j*.055),.589-j*.083,-.124+dz,.127,.006,.012);
  }
  const fender=(z,h,w)=>[[s*(.334-w),h-.052,z],[s*(.334+w),h-.052,z],[s*(.334+w),h-.028,z],[s*(.334+w-.042),h,z],[s*(.334-w),h,z]];
  const curve=[[-.969,.738,.238],[-.826,.805,.275],[-.573,.852,.297],[-.359,.798,.265]];
  // Mirroring reverses the winding of the fender section.
  for(let j=0;j<curve.length-1;j++){
   const a=fender(...curve[j+1]),b=fender(...curve[j]);if(s<0){a.reverse();b.reverse();}
   prism(root,'green',a,b);
  }
  box(root,'red',s*.379,.733,-.949,.103,.049,.023);
  beam(root,'trim',[s*.325,1.044,-.35],[s*.429,.719,-.401],.018);
 }
 // Segmented front ballast, side exhaust heat shield and capped intake.
 box(root,'trackSteel',0,.330,.867,.706,.137,.195);
 for(let j=-4;j<=4;j++)box(root,'trim',j*.082,.356,1.000,.073,.214,.215,-.08);
 cyl(root,'soot',-.397,.951,.233,.061,.074,.516,10);
 cyl(root,'trim',-.397,1.339,.233,.039,.041,.33,10);
 beam(root,'trim',[-.397,1.471,.233],[-.397,1.517,.285],.063);
 for(let j=0;j<4;j++)box(root,'trackSteel',-.458,.81+j*.062,.235,.012,.019,.050);
 cyl(root,'trim',.328,1.037,.311,.041,.042,.156,10);
 cyl(root,'trackSteel',.328,1.125,.311,.055,.052,.035,10);
}

const rear={r:.322,z:-.581},front={r:.218,z:.645};
const dz=front.z-rear.z,dy=front.r-rear.r;
const upper=2*Math.atan2(-dy,dz),top=dz;
const frontArc=(Math.PI-upper)*front.r,rearArc=(Math.PI+upper)*rear.r;
export const TRACK_LOOP_LENGTH=top+frontArc+dz+rearArc;
export const TRACK_LINK_COUNT=36;
export function sampleCrawlerTrack(distance,out){
 let d=((distance%TRACK_LOOP_LENGTH)+TRACK_LOOP_LENGTH)%TRACK_LOOP_LENGTH;
 if(d<top){
  const f=d/top;
  out.y=rear.r+Math.cos(upper)*rear.r+f*(dy+Math.cos(upper)*dy);
  out.z=rear.z+Math.sin(upper)*rear.r+f*(dz+Math.sin(upper)*dy);
  out.a=upper;
 }else if((d-=top)<frontArc){
  out.a=upper+d/front.r;out.y=front.r*(1+Math.cos(out.a));out.z=front.z+front.r*Math.sin(out.a);
 }else if((d-=frontArc)<dz){out.a=Math.PI;out.y=0;out.z=front.z-d;}
 else{out.a=Math.PI+(d-dz)/rear.r;out.y=rear.r*(1+Math.cos(out.a));out.z=rear.z+rear.r*Math.sin(out.a);}
 return out;
}

export function createCrawlerTracks(root,{box,cyl,beam}){
 const step=TRACK_LOOP_LENGTH/TRACK_LINK_COUNT;
 const parts=[];
 const surface=(w,h,l,x,y,z,angle,color)=>{
  const geo=new T.BoxGeometry(w,h,l);
  geo.rotateY(angle).translate(x,y,z);
  const tint=new T.Color(color),data=new Float32Array(geo.attributes.position.count*3);
  for(let i=0;i<data.length;i+=3)tint.toArray(data,i);
  geo.setAttribute('color',new T.BufferAttribute(data,3));parts.push(geo);
 };
 surface(.338,.031,step*.98,0,0,0,0,0x34322e);
 for(const s of [-1,1])surface(.196,.025,step*.26,s*.079,.023,0,s*.34,0x6e5b43);
 const geometry=mergeGeometries(parts);for(const g of parts)g.dispose();
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,flatShading:true});
 const links=new T.InstancedMesh(geometry,material,TRACK_LINK_COUNT*2);
 links.name='Esteiras com sapatas animadas';links.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(links);
 // Explicit conservative bounds avoid recalculating instance bounds per frame.
 links.boundingSphere=new T.Sphere(new T.Vector3(0,.34,.02),1.24);
 const pose=new T.Object3D(),sample={y:0,z:0,a:0},phase=[0,0],rollers=[[],[]];
 for(const [i,s] of [-1,1].entries()){
  box(root,'trackSteel',s*.516,.245,.020,.210,.188,1.25);
  beam(root,'steel',[s*.605,.372,-.554],[s*.603,.281,.585],.067,.10);
  for(const [z,y,r] of [[rear.z,rear.r,rear.r],[front.z,front.r,front.r],[-.269,.107,.107],[-.045,.106,.106],[.178,.106,.106],[.400,.101,.101]]){
   const wheel=new T.Group();wheel.position.set(s*.513,y+.018,z);root.add(wheel);
   const big=r>.17;
   wheel.name=big?(z<0?'Rodado motriz traseiro':'Roda-guia dianteira'):'Rolete inferior';
   cyl(wheel,'trim',0,0,0,r*.96,r*.96,.270,big?14:9,Math.PI/2);
   cyl(wheel,'trackSteel',s*.136,0,0,r*.84,r*.84,.018,big?14:9,Math.PI/2);
   cyl(wheel,'trackHub',s*.151,0,0,r*.65,r*.72,.020,big?14:9,s*Math.PI/2);
   cyl(wheel,'trackSteel',s*.166,0,0,r*.52,r*.52,.021,big?12:9,Math.PI/2);
   cyl(wheel,'steel',s*.174,0,0,r*.28,r*.28,.022,big?10:7,Math.PI/2);
   if(big)for(let j=0;j<8;j++){const a=j*Math.PI/4;box(wheel,'chrome',s*.184,Math.sin(a)*r*.385,Math.cos(a)*r*.385,.014,.018,.018);}
   rollers[i].push({wheel,r});
  }
 }
 function update(travel=0,steer=0){
  for(let i=0;i<2;i++){
   const side=i*2-1,d=travel*(1+side*steer*.12);
   phase[i]=(phase[i]+d)%TRACK_LOOP_LENGTH;
   for(const {wheel,r} of rollers[i])wheel.rotation.x=(wheel.rotation.x+d/r)%(2*Math.PI);
   for(let j=0;j<TRACK_LINK_COUNT;j++){
    sampleCrawlerTrack(j*step-phase[i],sample);
    pose.position.set(side*.514,sample.y+.019,sample.z);
    pose.rotation.set(sample.a,0,0);pose.updateMatrix();
    links.setMatrixAt(i*TRACK_LINK_COUNT+j,pose.matrix);
   }
  }
  links.instanceMatrix.needsUpdate=true;
 }
 update();
 return {update,triangles:links.count*geometry.index.count/3,
  dispose(){links.dispose();geometry.dispose();material.dispose();}};
}
