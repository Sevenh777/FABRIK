// Coal furnace, one tile. +Z is the discharge, the other faces are inlets.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const chimney={x:.208,y:1.872,z:-.209};
export function makeCoalFurnace(){
 const group=new T.Group(),shell=[],windows=[],mouth=[];
 const iron=0x3b3940,edge=0x78777b,black=0x17161a,steel=0xb4af9e,brass=0xca7830,
       paint=0xe6a32b,soot=0x29252a,brick=[0x91472e,0xb05a35,0x9b4832,0x7a3b2c,0xa6512c];
 const glass=new T.MeshStandardMaterial({color:0xc55b21,emissive:0xff600e,emissiveIntensity:1.35});
 const fire=new T.MeshStandardMaterial({color:0xd9641b,emissive:0xff8b17,emissiveIntensity:1.7});
 const ready=new T.MeshStandardMaterial({color:0x36413f,emissive:0x279e49,emissiveIntensity:0});
 const finish=new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.68,flatShading:true});
 let turn=0;
 function part(g,c,x,y,z){
  g.translate(x,y,z);g.rotateY(turn);
  if(g.index){const indexed=g;g=g.toNonIndexed();indexed.dispose();}
  g.deleteAttribute('uv');
  if(c===glass||c===fire){(c===glass?windows:mouth).push(g);return;}
  const rgb=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3)rgb.toArray(a,i);
  g.setAttribute('color',new T.BufferAttribute(a,3));shell.push(g);
 }
 const B=(c,x,y,z,w,h,d,r=0)=>part(new T.BoxGeometry(w,h,d).rotateZ(r),c,x,y,z);
 const C=(c,x,y,z,r,h,n=12,axis=0,top=r)=>{
  const g=new T.CylinderGeometry(top,r,h,n);
  if(axis===1)g.rotateZ(Math.PI/2);if(axis===2)g.rotateX(Math.PI/2);
  part(g,c,x,y,z);
 };
 const rim=(c,x,y,z,r,t)=>part(new T.TorusGeometry(r,t,6,16).rotateX(Math.PI/2),c,x,y,z);
 // Recessed rollers leave the belt plane at .26 on all four faces.
 B(iron,0,.067,0,.968,.132,.968);
 B(black,0,.343,0,.503,.43,.503);
 B(soot,0,.866,0,.836,.672,.836);
 for(const x of [-.404,.404])for(const z of [-.404,.404]){
  B(iron,x,.665,z,.132,1.092,.132);
  B(edge,x,.199,z,.159,.152,.159);
  B(paint,x,.297,z,.143,.043,.143);
  B(edge,x,1.201,z,.154,.072,.154);
  C(black,x,1.252,z,.039,.034,6);
 }
 for(let face=0;face<4;face++){
  turn=face*Math.PI/2;
  B(black,0,.207,.387,.616,.066,.224);
  for(const z of [.315,.39,.465])C(edge,0,.233,z,.027,.575,8,1);
  B(face===0?fire:black,0,.394,.267,.52,.241,.021);
  for(const x of [-.319,.319])B(face===0?paint:edge,x,.28,.394,.042,.081,.21);
  B(iron,0,.569,.448,.967,.103,.083);
  B(face===0?paint:edge,0,.57,.491,.57,.039,.009);
  for(const x of [-.408,.408]){
   for(const y of [.57,.75,1.055,1.169])C(steel,x,y,.478,.022,.026,6,2);
   B(brass,x,.9,.473,.048,.15,.018);
  }
  // Staggered courses set between the cast-iron corner rails.
  for(let row=0;row<6;row++){
   const n=row%2?4:3;
   for(let j=0;j<n;j++)B(brick[(j+row*3+face)%5],((j+.5)/n-.5)*.68,.66+row*.084,.431,.68/n-.009,.075,.032);
  }
  B(iron,0,1.159,.444,.963,.086,.076);
  B(edge,0,1.201,.438,.815,.021,.064);
  if(face!==0){
   B(black,0,.867,.45,.492,.226,.026);
   for(let j=-1;j<=1;j++){
    B(glass,0,.861+j*.061,.466,.397,.036,.01);
    B(iron,0,.887+j*.061,.48,.44,.022,.034);
   }
   for(const x of [-.24,.24])B(edge,x,.865,.466,.031,.235,.051);
  }
 }
 turn=0;
 // Arched stoke door with cast surround, fire bars, hinges and latch.
 function arch(w,h,d){
  const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);
  s.quadraticCurveTo(0,h+.19,-w,h);s.closePath();
  return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8});
 }
 part(arch(.308,.336,.027),edge,0,.652,.45);
 part(arch(.277,.29,.017),black,0,.685,.477);
 part(arch(.219,.189,.006),glass,0,.741,.494);
 for(let j=-2;j<=2;j++)B(iron,j*.077,.856,.502,.023,.283-.013*j*j,.014);
 B(iron,0,.741,.492,.527,.05,.027);
 for(const y of [.764,.954])C(brass,-.288,y,.488,.029,.104,8);
 B(brass,.269,.841,.495,.114,.036,.035);
 B(black,.307,.839,.5,.036,.122,.038);
 C(black,.406,.908,.483,.048,.022,10,2);
 const indicator=new T.Mesh(new T.CylinderGeometry(.031,.031,.012,10).rotateX(Math.PI/2),ready);
 indicator.position.set(.406,.908,.498);group.add(indicator);
 // Soot-darkened crown, bolted charging lid, relief pipe and stack.
 B(soot,0,1.215,0,.857,.067,.855);
 C(iron,-.12,1.263,.119,.278,.058,12,0,.25);
 C(black,-.12,1.303,.119,.222,.034);
 rim(brass,-.12,1.323,.119,.198,.015);
 C(iron,-.12,1.327,.119,.168,.025);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;C(steel,-.12+.233*Math.cos(a),1.302,.119+.233*Math.sin(a),.015,.024,6);
 }
 for(const x of [-.21,-.03])B(edge,x,1.368,.119,.036,.065,.046);
 B(paint,-.12,1.405,.119,.224,.032,.052);
 for(const x of [-.322,-.041]){
  C(brass,x,1.323,-.255,.039,.155,10);
  C(edge,x,1.277,-.255,.056,.041,10);
 }
 C(brass,-.181,1.392,-.255,.041,.352,10,1);
 const {x,z}=chimney;
 C(black,x,1.295,z,.205,.116,12,0,.163);
 C(iron,x,1.495,z,.154,.316,16,0,.134);
 part(new T.CylinderGeometry(.125,.134,.164,16,1,true),iron,x,1.733,z);
 part(new T.CylinderGeometry(.118,.12,.206,16,1,true).scale(-1,1,1),black,x,1.756,z);
 C(black,x,1.657,z,.122,.006,16);
 for(const [y,r,c] of [[1.367,.174,edge],[1.418,.16,paint],[1.61,.15,soot],[1.636,.149,edge]]){
  C(c,x,y,z,r,.035,16);
 }
 rim(black,x,1.79,z,.134,.016);
 rim(iron,x,1.824,z,.14,.024);
 rim(soot,x,1.866,z,.14,.025);
 function bake(arr,mat){
  const geo=mergeGeometries(arr,false);
  for(const g of arr)g.dispose();
  group.add(new T.Mesh(geo,mat));
 }
 bake(shell,finish);bake(windows,glass);bake(mouth,fire);
 return {group,glass,molten:{material:fire},ready};
}
