// Local +Z follows the product discharge. Share the electric rig's finishes.
import * as T from 'three';
import {coalParts} from './coal-miner-001.js?v=002';
const {box,slab,cyl,rim,bake}=coalParts;
const ivory=0xe7e7d9,blue=0x4058b5,gun=0x465162,dark=0x232935,black=0x10151f,
 steel=0xbdcad6,copper=0xe47a39,ice=0x49edff,gold=0xffad35;
const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.55,roughness:.5});
const on=new T.MeshBasicMaterial({vertexColors:true}),off=new T.MeshStandardMaterial({color:0x2d4350});
const cache=new Map(),paints=new Map();
for(const [tint,old] of [[ivory,[0x35434a,0x679654,0x58656b]],[dark,[0x263239,0x293338,0x3d5940]],[blue,[0x55a8b1,0x278fb6]],[steel,[0x88979e,0xaab6bb]],[black,[0x171f24,0x172125]]]){
 const mat=new T.MeshStandardMaterial({color:tint,metalness:.48,roughness:.5});
 for(const key of old)paints.set(key,mat);
}
function build(t){
 const body=[],fine=[],light=[];
 function winding(x,y,z,r,h){
  cyl(body,black,x,y,z,r*.91,h);
  for(const s of [-1,1])cyl(body,gun,x,y+s*h*.48,z,r*1.08,h*.14);
  for(let i=-2;i<=2;i++)cyl(fine,copper,x,y+i*h*.165,z,r,h*.115);
 }
 function column(x,z,b,h,w){
  const y=b+h/2,f=z+w*.5;
  slab(body,ivory,x,y,z,w,h,w,.018);
  box(body,black,x,y,f,.54*w,h*.77,.017);
  box(light,ice,x,y,f+.011,.23*w,h*.58,.01);
  slab(body,blue,x,b+h,z,w+.008,.056,w+.008,.012);
  box(fine,copper,x,b+.045,z,w+.006,.033,w+.006);
  for(const s of [-1,1])cyl(fine,steel,x,y+s*h*.327,f+.01,.012,.01,'z',6);
 }
 function stripe(x,y,z,w){
  box(body,black,x,y,z,w,.064,.027);
  box(light,ice,x,y,z+.016,w*.82,.023,.009);
 }
 if(t==='forest'){
  winding(-.55,1.08,-.39,.215,.404);
  for(const x of [-.82,-.30])column(x,-.04,.25,.77,.164);
  stripe(.20,1.17,.177,.21);
  slab(body,blue,-.55,1.32,-.39,.52,.07,.47,.023);
  for(let j=-2;j<=2;j++)box(fine,steel,-.55+j*.085,1.37,-.39,.036,.044,.34);
 }else if(t==='furnace'){
  for(const s of [-1,1]){
   column(s*.373,.396,.54,.61,.157);
   winding(s*.403,1.387,.17,.076,.232);
  }
  stripe(0,1.215,.46,.53);
  for(let j=-2;j<=2;j++)box(fine,gun,.475,.9,j*.096,.028,.224,.054);
 }else if(t==='assembler'){
  for(const s of [-1,1]){
   const x=s*.31,z=s*.255;
   cyl(body,ivory,x,.416,z,.129,.104);
   cyl(body,blue,x,.477,z,.113,.035);
   rim(light,ice,x,.463,z,.128,.009);
   rim(fine,copper,x,.377,z,.13,.014);
   column(s*.394,-s*.373,.26,.34,.124);
  }
  rim(fine,gold,0,.321,0,.226,.012);
 }else if(t==='blast'){
  for(const s of [-1,1])column(.323*s,.238,.39,1.12,.155);
  for(const y of [.61,.74,.87,1])rim(fine,copper,0,y,0,.353,.026);
  cyl(body,blue,0,1.74,0,.27,.12);
  rim(light,ice,0,1.766,0,.274,.016);
  cyl(body,gun,0,2.053,0,.187,.047);
 }else if(t==='steelworks'){
  for(const s of [-1,1]){
   column(s*.38,-.073,.36,.93,.136);
   winding(s*.316,1.45,-.17,.092,.20);
  }
  rim(fine,copper,0,.706,0,.356,.027);
  rim(light,ice,0,.81,0,.375,.013);
  stripe(0,1.34,-.068,.43);
 }else{
  const height={saw:.83,crusher:.94,rolling:1.08,drawing:.8,forming:1.1}[t];
  for(const s of [-1,1]){
   column(s*.391,.34,.29,height-.29,.151);
   winding(s*.397,height*.55+.14,.132,.086,height*.45);
   slab(body,ivory,s*.383,height-.042,.066,.174,.113,.61,.021);
   box(fine,blue,s*.383,height+.021,.064,.103,.022,.46);
   for(let j=0;j<4;j++)box(fine,steel,s*.383,height+.04,-.102+j*.056,.078,.02,.025);
  }
  if(t==='crusher'){
   for(const s of [-1,1])slab(body,gun,0,.823,s*.35,.626,.104,.115,.017);
   stripe(0,.83,.412,.47);
   for(const z of [-.18,.18])for(const s of [-1,1])cyl(fine,blue,.41*s,.58,z,.097,.038,'x');
  }else if(t==='rolling'){
   slab(body,ivory,0,1.068,0,.69,.127,.256,.024);stripe(0,1.075,.136,.46);
   for(const s of [-1,1])cyl(fine,gun,s*.229,1.158,0,.072,.06,'y',8);
  }else if(t==='forming'){
   winding(0,1.18,0,.143,.201);
   slab(body,ivory,0,1.318,0,.42,.087,.41,.025);stripe(0,.987,.323,.45);
  }else if(t==='drawing'){
   for(const x of [-.136,.136])cyl(fine,copper,x,.52,.31,.179,.018,'x');
   for(let j=0;j<3;j++)stripe(0,.726,-.214+j*.20,.29);
  }else{
   slab(body,blue,0,.912,0,.23,.109,.255,.024);
   stripe(0,.922,.133,.174);
   for(const s of [-1,1])cyl(fine,copper,s*.064,.57,0,.085,.045,'x');
  }
 }
 // Insulated rating plate and discharge markings in the rig's safety colours.
 const plate={forest:[-.55,.55,.07],assembler:[.31,.39,-.187],forming:[0,1.313,.216],blast:[0,1.36,.278],steelworks:[0,1.5,-.068],saw:[0,.913,.153],furnace:[0,1.063,.48],rolling:[0,1.067,.166],crusher:[0,.826,.441],drawing:[0,.726,.212]}[t];
 const [px,py,pz]=plate;
 slab(body,black,px,py,pz,.148,.103,.029,.009);
 const bolt=new T.Shape();
 bolt.moveTo(-.005,.04);bolt.lineTo(.024,.04);bolt.lineTo(.002,.008);bolt.lineTo(.028,.008);bolt.lineTo(-.019,-.042);bolt.lineTo(-.005,-.008);bolt.lineTo(-.027,-.008);bolt.closePath();
 coalParts.add(light,new T.ShapeGeometry(bolt).translate(px,py,pz+.016),ice);
 for(const lane of t==='forest'?[-.5,.5]:[0]){
  const z=t==='forest'?.986:.483;
  box(body,black,lane,.112,z,.47,.074,.014);
  for(let i=-3;i<=3;i++)box(fine,gold,lane+i*.061,.112,z+.009,.031,.061,.006,-.39);
 }
 return [bake(body),bake(fine),bake(light)];
}
export function dressElectric(root,type,dir=1){
 root.traverse(o=>{
  if(!o.isMesh||!o.material?.color||o.material.vertexColors||o.name.startsWith('fx:'))return;
  const m=paints.get(o.material.color.getHex());if(m)o.material=m;
 });
 if(!cache.has(type))cache.set(type,build(type));
 const kit=new T.Group();kit.name='electric-trim';kit.rotation.y=[Math.PI/2,0,-Math.PI/2,Math.PI][dir];
 const [shell,detail,strip]=cache.get(type);
 kit.add(new T.Mesh(shell,enamel),new T.Mesh(detail,enamel),new T.Mesh(strip,on));
 kit.children[1].name='fx:winding';kit.children[2].name='fx:power-strip';
 root.add(kit);
}
export function updateTrim(a,camera){
 const parts=a.trim;
 parts[1].visible=camera.position.distanceToSquared(a.root.position)<36*36;
 parts[2].material=a.machine.electricOn?on:off;
}
