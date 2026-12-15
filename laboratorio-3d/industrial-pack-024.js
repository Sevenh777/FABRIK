import * as T from 'three';
import {industrialBox} from './industrial-finish-001.js?v=001';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const PACK_TYPES=['saw','crusher','rolling','drawing','forming','blast','steelworks','storage','warehouse','shiplarge','generator','battery','pole','solar','inserter','longinserter','pump','pipe','underpipe','tank','oilrig','refinery','reactor','electrolyzer','hydrogenfurnace','vent'];
const dirs=[[1,0],[0,1],[-1,0],[0,-1]],angle=d=>[Math.PI/2,0,-Math.PI/2,Math.PI][d]||0;
const colors={solarCell:0x23557d,solarGlass:0x3c83a5,frame:0x35434a,base:0x263239,steel:0x88979e,bright:0xb8c4ca,black:0x172125,yellow:0xd5a43c,blue:0x55a8b1,green:0x759780,wood:0xb99461,bark:0x98683e,copper:0xb87943,ceramic:0xc5b59a,rust:0x795345,water:0x438cbe,oil:0x36291e,diesel:0xcda350,naphtha:0x72a797,residue:0x695c78,hydrogen:0x69c7ec,oxygen:0x9bb8df,lit:0x61d5a0,hot:0xff8737};
const finish={steel:[.62,.38],bright:[.68,.29],copper:[.58,.39],frame:[.42,.58],base:[.32,.76],black:[.04,.89],yellow:[.18,.48],blue:[.18,.46],green:[.18,.54],wood:[0,.92],bark:[0,.96],ceramic:[.02,.86],rust:[.18,.85],solarCell:[.22,.32],solarGlass:[.12,.22],water:[.03,.25],oil:[.03,.48]};
const mats=Object.fromEntries(Object.entries(colors).map(([k,color])=>{const [metalness,roughness]=finish[k]||[.22,.63];return [k,new T.MeshStandardMaterial({color,metalness,roughness,emissive:k==='hot'?0xff5510:k==='lit'?0x26a967:0,emissiveIntensity:k==='hot'?1.15:k==='lit'?.55:0})]}));
const boxGeo=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,16),cache=new Map();
let buildingLow=false;const lowCylinder=new T.CylinderGeometry(1,1,1,8);export const industrialLowGeometry=new WeakMap();
const B=(p,w,h,d,x,y,z,c='frame')=>{const geo=buildingLow?boxGeo:['frame','base','steel','bright','yellow','blue','green'].includes(c)?industrialBox(w,h,d)||boxGeo:boxGeo;const o=new T.Mesh(geo,mats[c]);o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o};
const C=(p,r,l,x,y,z,c='steel',axis='y')=>{const o=new T.Mesh(buildingLow?lowCylinder:cylGeo,mats[c]);o.scale.set(r,l,r);o.position.set(x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;p.add(o);return o};
const G=(p,x=0,y=0,z=0,name='')=>{const g=new T.Group();g.position.set(x,y,z);g.name=name;p.add(g);return g};
const skid=(p,w=.96,d=.96)=>{B(p,w,.12,d,0,.06,0,'base');B(p,w-.05,.07,d-.05,0,.155,0,'frame')};
const mark=(o,n)=>{o.name='fx:'+n;return o};
const led=(p,x=.35,y=.46,z=.47)=>mark(B(p,.065,.055,.03,x,y,z,'black'),'led');
const hot=(p,w,h,d,x,y,z)=>mark(B(p,w,h,d,x,y,z,'hot'),'hot');
function beam(p,a,b,w,c='steel'){const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const o=B(p,w,v.length(),w,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,c);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function fuseStatic(root){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),groups=new Map(),original=[];
 root.traverse(o=>{if(!o.isMesh)return;let p=o;while(p!==root){if(p.name.startsWith('fx:'))return;p=p.parent;}
  const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));const n=g.index?g.toNonIndexed():g;if(n!==g)g.dispose();
  const a=groups.get(o.material)||[];a.push(n);groups.set(o.material,a);original.push(o);
 });
 for(const o of original)o.removeFromParent();
 for(const [material,a] of groups){const geo=mergeGeometries(a,false);if(!geo)throw Error('Industrial geometry merge failed');for(const g of a)g.dispose();root.add(new T.Mesh(geo,material));}
}
function rotor(p,x,y,z,r,width,axis,teeth=0,speed=1){
 const g=G(p,x,y,z,'fx:spin:'+axis+':'+speed);C(g,r,width,0,0,0,'steel',axis);C(g,r*.33,width+.035,0,0,0,'base',axis);
 for(let j=0;j<teeth;j++){const a=j*Math.PI*2/teeth;if(axis==='x'){const o=B(g,width+.012,r*.26,r*.22,0,Math.cos(a)*r,Math.sin(a)*r,'bright');o.rotation.x=a;}
 else if(axis==='y'){const o=B(g,r*.28,width+.014,r*.23,Math.cos(a)*r,0,Math.sin(a)*r,'bright');o.rotation.y=-a;}
 else{const o=B(g,r*.22,r*.27,width+.012,Math.sin(a)*r,Math.cos(a)*r,0,'bright');o.rotation.z=-a;}}
 return g;
}
function port(p,x,z,d,mode,color){
 const g=G(p,x,0,z);g.rotation.y=angle(d);
 B(g,.62,.045,.18,0,.2225,.41,'steel');B(g,.54,.012,.16,0,.247,.41,'black');
 for(const q of [.36,.45,.48])B(g,.54,.012,.024,0,.254,q,'bright');
 for(const q of [-.33,.33])B(g,.06,.10,.18,q,.29,.41,color);
}
function fluidPort(p,x,z,d,k){const [dx,dz]=dirs[d],axis=dx?'x':'z';C(p,.105,.29,x+dx*.355,.25,z+dz*.355,mats[k]?k:'blue',axis);C(p,.15,.055,x+dx*.465,.25,z+dz*.465,'steel',axis);}
function drive(p,e,x=.32,z=-.28,y=.43){B(p,.25,.32,.27,x,y,z,'base');B(p,.25,.065,.27,x,y+.19,z,e?'blue':'yellow');for(let j=0;j<4;j++)B(p,.02,.13,.23,x-.09+j*.06,y+.27,z,e?'blue':'steel');if(!e)C(p,.045,.17,x,y+.35,z,'base');const fan=G(p,x,y,z-.143,'fx:spin:z:12');C(fan,.085,.026,0,0,0,'black','z');for(let j=0;j<4;j++){const blade=B(fan,.025,.12,.014,0,0,-.022,'steel');blade.rotation.z=j*Math.PI/4;}}
function process(p,t,e){
 const a=e?'blue':'yellow';skid(p);B(p,.63,.10,.64,0,.29,0,'base');
 for(const x of [-.39,.39])for(const z of [-.38,.38])B(p,.12,.18,.13,x,.27,z,a);
 if(t==='saw'){
  for(const x of [-.29,.29])B(p,.09,.20,.62,x,.36,0,a);
  rotor(p,0,.57,0,.24,.04,'x',16,11);
  for(let j=0;j<5;j++){let q=(-.5+j*.25)*Math.PI;B(p,.17,.09,.17,0,.57+Math.cos(q)*.28,Math.sin(q)*.28,'frame').rotation.x=q;}
  B(p,.19,.09,.18,0,.36,-.25,'bark');for(const x of [-.09,.09])B(p,.15,.045,.22,x,.35,.23,'wood');
 }else if(t==='crusher'){
  for(const x of [-.32,.32]){B(p,.13,.58,.72,x,.58,0,'frame');B(p,.145,.07,.72,x,.91,0,a);}
  for(const [z,s] of [[-.18,1],[.18,-1]])rotor(p,0,.58,z,.145,.51,'x',10,5*s);
  for(const z of [-.36,.36])B(p,.67,.11,.13,0,.77,z,'frame');
 }else if(t==='rolling'){
  for(const x of [-.34,.34]){B(p,.14,.86,.58,x,.60,0,'frame');B(p,.17,.08,.62,x,1.05,0,a);}
  for(const [z,s] of [[-.16,1],[.16,-1]]){rotor(p,0,.66,z,.145,.55,'x',6,4*s);rotor(p,0,.37,z,.09,.55,'x',0,-4*s);}
  B(p,.45,.055,.42,0,.47,.08,'bright');B(p,.64,.09,.18,0,1.01,0,'steel');
 }else if(t==='drawing'){
  for(let j=0;j<3;j++){const z=-.28+j*.20,opening=.16-j*.035;for(const x of [-1,1])B(p,.22,.38,.12,x*(.11+opening/2),.49,z,'steel');B(p,.48,.09,.12,0,.725,z,a);C(p,.045-j*.009,.20,0,.47,z,'bright','z');}
  const spool=rotor(p,0,.52,.31,.15,.23,'x',4,6);for(const x of [-.12,.12])C(spool,.175,.025,x,0,0,'bright','x');
 }else{
  for(const x of [-.34,.34]){B(p,.13,.86,.63,x,.59,0,'frame');B(p,.18,.08,.68,x,1.06,0,a);}
  B(p,.68,.17,.63,0,.99,0,'frame');C(p,.11,.25,0,.79,0,'steel');
  const press=G(p,0,.65,0,'fx:press:0.18');B(press,.47,.11,.46,0,0,0,a);B(press,.36,.05,.35,0,-.075,0,'bright');C(press,.055,.26,0,.16,0,'steel');B(p,.42,.10,.39,0,.37,0,'steel');
 }
 drive(p,e);led(p);
}
function metal(p,t,e){
 const a=e?'blue':'yellow';skid(p);
 if(t==='blast'){
  C(p,.32,.25,0,.31,0,'rust');C(p,.35,.75,0,.80,0,'frame');C(p,.27,.52,0,1.43,0,'steel');C(p,.18,.37,0,1.86,0,'frame');
  for(const y of [.52,1.07,1.55])C(p,.37-y*.07,.065,0,y,0,a);
  C(p,.12,.35,-.32,1.82,-.25,'steel');C(p,.075,.50,-.32,2.20,-.25,'base');for(const x of [-.38,.38])B(p,.07,1.34,.10,x,.83,0,'steel');
 }else{
  C(p,.35,.49,0,.55,0,'frame');C(p,.37,.09,0,.83,0,'steel');C(p,.30,.10,0,.89,0,'rust');mark(C(p,.25,.025,0,.955,0,'hot'),'hot');
  for(const x of [-.38,.38])B(p,.10,1.11,.12,x,.73,-.17,'frame');B(p,.85,.15,.18,0,1.34,-.17,a);
  const lance=G(p,0,1.13,0,'fx:press:0.12');C(lance,.052,.49,0,0,0,'bright');B(p,.26,.12,.26,0,1.49,-.17,a);
 }
 hot(p,.28,.19,.035,0,.39,.35);drive(p,e,.34,-.29,.46);led(p);
}
function storage(p,t){
 const w=t==='warehouse'?1.90:.94,H=t==='warehouse'?1.13:.72;skid(p,w,w);
 for(const x of [-w*.43,w*.43])for(const z of [-w*.43,w*.43])B(p,.11,H,.11,x,.18+H/2,z,'frame');
 for(const y of [.31,.60,...(t==='warehouse'?[.90]:[])]){B(p,w-.20,.055,w-.21,0,y,0,'steel');for(const x of t==='warehouse'?[-.62,0,.62]:[-.22,.22])for(const z of t==='warehouse'?[-.52,.52]:[0]){B(p,t==='warehouse'?.42:.31,.18,t==='warehouse'?.55:.34,x,y+.12,z,'wood');B(p,.045,.19,t==='warehouse'?.56:.35,x,y+.12,z,'bark');}}
 B(p,w-.08,.10,w-.08,0,H+.23,0,'green');for(let j=0;j<3;j++)mark(B(p,.11,.045,.035,-.13+j*.13,H+.15,w*.5,'lit'),'stock:'+j);
}
function shipping(p){
 skid(p,2.92,1.92);B(p,2.76,.19,.80,0,.28,0,'green');for(const x of [-1.17,0,1.17]){B(p,.16,1.15,.16,x,.76,0,'frame');B(p,.20,.08,1.65,x,1.37,0,'steel');}
 B(p,2.83,.11,1.75,0,1.46,0,'green');for(const x of [-.92,-.48,.48,.92]){B(p,.34,.27,.44,x,.47,0,'wood');B(p,.05,.28,.45,x,.47,0,'bark');}
 for(const x of [-1.03,1.03])B(p,.30,.09,.31,x,1.56,0,'yellow');led(p,0,.59,.96);
}
function energy(p,t){
 if(t==='solar'){
  skid(p,.90,.90);
  for(const x of [-.29,.29]){B(p,.075,.35,.08,x,.35,-.28,'steel');B(p,.075,.14,.08,x,.24,.28,'steel');}
  const panel=G(p,0,.43,0);panel.rotation.x=.35;
  B(panel,.91,.065,.84,0,0,0,'steel');B(panel,.85,.028,.78,0,.046,0,'black');
  for(let x=0;x<4;x++)for(let z=0;z<3;z++){const px=(x-1.5)*.207,pz=(z-1)*.25;B(panel,.192,.018,.235,px,.069,pz,'solarCell');B(panel,.012,.006,.23,px,.081,pz,'solarGlass');}
  B(p,.22,.12,.14,0,.23,.36,'frame');led(p,.08,.26,.44);return;
 }
 if(t==='pole'){skid(p,.56,.56);C(p,.065,1.83,0,.98,0,'steel');B(p,.69,.10,.13,0,1.69,0,'frame');for(const x of [-.28,.28]){C(p,.085,.16,x,1.82,0,'ceramic');for(const y of [1.78,1.84])C(p,.10,.027,x,y,0,'bright');}led(p,0,1.85,.09);return;}
 skid(p);
 if(t==='generator'){B(p,.43,.55,.69,-.20,.49,0,'frame');for(let j=0;j<5;j++)B(p,.04,.32,.045,-.43,.5,-.28+j*.14,'steel');
  rotor(p,.21,.51,0,.26,.39,'z',8,5);C(p,.075,.40,-.29,.97,-.24,'base');C(p,.10,.04,-.29,1.18,-.24,'steel');B(p,.50,.07,.72,0,.87,0,'yellow');
 }else{for(const x of [-.27,0,.27]){B(p,.23,.69,.73,x,.51,0,'frame');B(p,.18,.065,.66,x,.8875,0,'blue');C(p,.052,.12,x,.99,-.21,'bright');B(p,.16,.46,.025,x,.49,.382,'black');mark(B(p,.13,.40,.028,x,.47,.399,'lit'),'charge');}B(p,.83,.08,.07,0,1.04,-.21,'copper');}
 led(p);
}
function arm(p,t){
 skid(p,.63,.63);C(p,.18,.30,0,.33,0,'steel');C(p,.23,.14,0,.55,0,'frame');
 const n=t==='longinserter'?2:1,s=G(p,0,.79,0,'fx:arm');s.rotation.y=Math.PI;C(s,.19,.23,0,0,0,'yellow');
 beam(s,[0,0,0],[0,.18,n*.52],.13,'yellow');C(s,.10,.20,0,.18,n*.52,'steel','x');beam(s,[0,.18,n*.52],[0,-.10,n],.105,'yellow');B(s,.16,.22,.17,0,-.20,n,'frame');
 for(const x of [-.10,.10])B(s,.045,.20,.075,x,-.33,n,'bright');led(p,0,.49,.29);
}
function pipe(p,t,links,role,dir){
 const ds=t==='underpipe'?[role==='out'?dir:(dir+2)%4]:links;
 if(t==='underpipe'){B(p,.55,.13,.55,0,.07,0,'frame');C(p,.19,.25,0,.22,0,'steel');C(p,.21,.06,0,.38,0,role==='out'?'blue':'yellow');}else{B(p,.31,.11,.31,0,.055,0,'frame');C(p,.15,.27,0,.25,0,'steel');}
 for(const d of ds){const [dx,dz]=dirs[d],axis=dx?'x':'z';C(p,.115,.50,dx*.25,.25,dz*.25,'steel',axis);C(p,.15,.05,dx*.45,.25,dz*.45,'blue',axis);B(p,.24,.09,.24,dx*.32,.045,dz*.32,'frame');}
 mark(C(p,.157,.065,0,.25,0,'blue'),'flow');
}
function fluid(p,t){
 skid(p);
 if(t==='pump'){C(p,.25,.26,0,.34,0,'blue','x');C(p,.29,.085,.13,.34,0,'steel','x');rotor(p,.22,.34,0,.18,.08,'x',6,7);B(p,.46,.22,.40,-.16,.55,-.14,'frame');for(let x=-.30;x<.1;x+=.09)B(p,.035,.10,.34,x,.71,-.14,'blue');}
 else if(t==='tank'){C(p,.35,.92,0,.66,0,'steel');C(p,.37,.085,0,1.16,0,'frame');C(p,.32,.065,0,1.235,0,'blue');for(const y of [.34,.94])C(p,.366,.055,0,y,0,'blue');B(p,.14,.75,.055,.23,.68,.30,'black');mark(B(p,.095,.65,.03,.23,.64,.341,'blue'),'fill');C(p,.08,.10,0,1.31,0,'steel');}
 else if(t==='refinery'){C(p,.19,1.57,-.24,.96,0,'steel');C(p,.14,1.10,.24,.73,-.14,'frame');for(const y of [.45,.85,1.25,1.68])C(p,.204,.045,-.24,y,0,'blue');for(const y of [.43,.83,1.22])C(p,.158,.045,.24,y,-.14,'steel');C(p,.062,.48,0,1.52,-.10,'copper','x');C(p,.055,.43,.24,1.36,-.14,'copper');B(p,.28,.29,.29,.25,.34,.24,'frame');rotor(p,.25,.51,.24,.115,.04,'y',5,4);}
 else if(t==='reactor'){C(p,.32,.82,0,.64,0,'steel');C(p,.34,.095,0,1.08,0,'blue');C(p,.23,.13,0,1.20,0,'frame');rotor(p,0,1.31,0,.15,.07,'y',6,4);C(p,.34,.055,0,.40,0,'blue');B(p,.20,.23,.07,.24,.65,.24,'frame');hot(p,.11,.13,.025,.24,.65,.289);}
 else if(t==='electrolyzer'){B(p,.87,.64,.70,0,.51,0,'frame');for(const x of [-.25,0,.25]){B(p,.18,.51,.74,x,.51,0,'blue');C(p,.077,.27,x,.96,0,'steel');}B(p,.77,.09,.64,0,.89,0,'steel');C(p,.06,.56,0,1.13,0,'hydrogen','x');for(const x of [-.26,.26])mark(C(p,.045,.08,x,.93,.31,'lit'),'flow');}
 else if(t==='hydrogenfurnace'){C(p,.34,1.19,0,.83,0,'frame');C(p,.36,.085,0,1.47,0,'steel');C(p,.29,.24,0,1.61,0,'blue');for(const y of [.45,.82,1.15])C(p,.35,.045,0,y,0,'blue');for(const x of [-.38,.38])B(p,.09,1.24,.12,x,.73,0,'steel');hot(p,.22,.16,.04,0,.40,.34);}
 else if(t==='vent'){C(p,.22,.25,0,.30,0,'blue');C(p,.095,.89,0,.82,0,'steel');C(p,.20,.08,0,1.31,0,'blue');rotor(p,0,.53,0,.14,.05,'x',5,5);mark(C(p,.12,.07,0,1.40,0,'oxygen'),'flow');}
 if(t!=='tank')led(p);
}
function oilrig(p){skid(p,1.91,1.91);for(const x of [-.72,.72])for(const z of [-.67,.67]){B(p,.13,1.60,.13,x,.98,z,'frame');beam(p,[x,.30,z],[x*.55,1.75,z*.55],.09,'steel');}B(p,1.48,.15,1.40,0,1.78,0,'yellow');B(p,.76,.34,.69,-.30,.40,-.37,'frame');
 const pump=G(p,0,1.73,0,'fx:rock');B(pump,.19,.19,1.36,0,0,0,'steel');B(pump,.24,.43,.30,0,-.12,.60,'yellow');const rod=G(p,0,.97,.64,'fx:pumprod');C(rod,.055,1.10,0,0,0,'bright');C(p,.21,.24,0,.34,.64,'base');rotor(p,.46,.67,-.35,.25,.13,'x',6,3);B(p,.35,.30,.40,.49,.35,-.32,'yellow');led(p,.77,.45,.88);}
export function solidPorts(t,e,d,flip){
 const out=[],add=(x,z,d,mode)=>out.push({x,z,d,mode}),back=(d+2)%4;
 if(['saw','crusher','rolling','drawing','forming','blast','steelworks','generator','storage','reactor','hydrogenfurnace'].includes(t)){
  if(t!=='generator')add(0,0,d,'out');if(t!=='reactor')add(0,0,back,'in');
  if(['steelworks','blast','storage','generator'].includes(t))for(const s of [(d+1)%4,(d+3)%4])add(0,0,s,'in');
  else if(['saw','crusher','rolling','drawing','forming'].includes(t)&&!e)add(0,0,(d+(flip?3:1))%4,'fuel');
 }
 if(t==='warehouse'||t==='shiplarge'){
  const W=t==='warehouse'?2:3;
  for(let z=0;z<2;z++)for(let x=0;x<W;x++)for(let s=0;s<4;s++){
   const [dx,dz]=dirs[s];if(x+dx>=0&&x+dx<W&&z+dz>=0&&z+dz<2)continue;
   if(t==='warehouse')add(x,z,s,s===d?'out':'in');else if(s===0&&x===2||s===2&&x===0||((s===1&&z===1||s===3&&z===0)&&x!==1))add(x,z,s,'in');
  }
 }
 return out;
}
function defaultFluid(t,d){const defs={pump:[[0,'water']],refinery:[[2,'oil'],[0,'diesel'],[1,'naphtha'],[3,'residue']],reactor:[[2,'naphtha']],electrolyzer:[[2,'water'],[0,'hydrogen'],[1,'oxygen']],hydrogenfurnace:[[1,'hydrogen']],vent:[[2,'oxygen']]};if(t==='oilrig'){const [x,z]=[[1,0],[0,1],[0,0],[0,0]][d];return [{x,z,d,k:'oil'}];}return (defs[t]||[]).map(([o,k])=>({x:0,z:0,d:(d+o)%4,k}));}
export function makeIndustrialVisual(core,m,i,preview=false){
 const t=core.ELECTRIC_BASE[m.type]||m.type,e=!!core.ELECTRIC_BASE[m.type],d=m.dir||0,flip=!!m.flip;
 const links=preview?(t==='pipe'?[0,2]:t==='tank'?[0,1,2,3]:[]):(['pipe','underpipe','tank'].includes(t)?core.fluidLinks(i):[]);
 const origin=core.coords(i),fluids=preview?defaultFluid(t,d):core.fluidPorts(i,m).map(p=>{const q=core.coords(p.cell);return {x:q.x-origin.x,z:q.z-origin.z,d:p.d,k:p.k}});
 if(t==='tank')for(const dir of links)fluids.push({x:0,z:0,d:dir,k:'steel'});
 let ports=solidPorts(t,e,d,flip);if(!preview)ports=ports.filter(p=>{const raw=core.idx(origin.x+p.x,origin.z+p.z);return p.mode==='out'?core.canConnectOutput(raw,p.d):core.canConnectInput(raw,(p.d+2)%4);});
 const key=JSON.stringify([t,e,d,flip,links,m.role||'',ports,fluids]);
 if(!cache.has(key)){
  const build=(low)=>{buildingLow=low;try{
  const root=new T.Group(),wide=['warehouse','oilrig'].includes(t),ship=t==='shiplarge',body=G(root,ship?1:wide?.5:0,0,(ship||wide)?.5:0);
  body.rotation.y=ship||['pipe','underpipe','tank','pole'].includes(t)?0:angle(d);
  if(['saw','crusher','rolling','drawing','forming'].includes(t))process(body,t,e);
  else if(['blast','steelworks'].includes(t))metal(body,t,e);
  else if(['storage','warehouse'].includes(t))storage(body,t);
  else if(ship)shipping(body);
  else if(['generator','battery','pole','solar'].includes(t))energy(body,t);
  else if(['inserter','longinserter'].includes(t))arm(body,t);
  else if(['pipe','underpipe'].includes(t))pipe(body,t,links,m.role||'in',d);
  else if(t==='oilrig')oilrig(body);
  else fluid(body,t);
  for(const p of ports)port(root,p.x,p.z,p.d,p.mode,p.mode==='fuel'?'copper':e?'blue':'yellow');
  for(const p of fluids)fluidPort(root,p.x,p.z,p.d,p.k);
  fuseStatic(root);return root;}finally{buildingLow=false;}};
  const full=build(false),low=build(true),lowByMaterial=new Map();
  for(const o of low.children)if(o.isMesh)lowByMaterial.set(o.material,o.geometry);
  for(const o of full.children)if(o.isMesh&&lowByMaterial.has(o.material))industrialLowGeometry.set(o.geometry,lowByMaterial.get(o.material));
  // The alternate static geometries are cached; no second animated scene is retained.
  cache.set(key,full);
 }
 const root=cache.get(key).clone(true),fx=[];root.traverse(o=>{if(o.name.startsWith('fx:'))fx.push({o,kind:o.name.split(':')[1],args:o.name.split(':').slice(2),y:o.position.y,sy:o.scale.y});});
 return {type:'industrial',root,machine:m,index:i,fx,base:t,electric:e,mechanicalPhase:0,mechanicalSpeed:0};
}
export function industrialLOD(d){return d<=26?2:d<=52?1:0;}
export function industrialState(m,e,playing,info={}){const clamp=x=>Math.max(0,Math.min(1,x));return {active:!!(playing&&['Operando','Gerando energia','Descartando oxigênio'].includes(m.status)&&(!e||m.electricOn)),flow:!!(playing&&info.flow>0&&!info.conflict),fill:clamp((info.volume||0)/Math.max(1,info.capacity||100)),charge:clamp((m.charge||0)/100),stock:clamp(Object.values(m.stock||{}).reduce((a,b)=>a+b,0)/(m.type==='warehouse'?1000:100))};}
export function updateIndustrial(a,core,dt,playing,distance,blend,tick){
 const m=a.machine,lod=industrialLOD(distance),info=['pipe','underpipe','tank','vent'].includes(a.base)?core.getFluidInfo(a.index)||{}:{},s=industrialState(m,a.electric,playing,info),running=s.active&&lod>0;
 if(playing&&lod){a.mechanicalSpeed+=(Number(running)-a.mechanicalSpeed)*Math.min(1,dt*(running?7:10));a.mechanicalPhase=(a.mechanicalPhase+dt*a.mechanicalSpeed*3.2)%(Math.PI*2);}else if(!lod)a.mechanicalSpeed=0;
 const motion=playing&&lod?a.mechanicalSpeed:0,cycle=a.mechanicalPhase;
 for(const f of a.fx){const o=f.o;
  if(f.kind==='spin'){if(motion>.002)o.rotation[f.args[0]]+=dt*Number(f.args[1])*motion;}
  else if(f.kind==='press'){const stroke=Number(f.args[0])||.12;const target=f.y-stroke*(.5-.5*Math.cos(cycle))*motion;if(playing&&lod)o.position.y+=(target-o.position.y)*Math.min(1,dt*12);}
  else if(f.kind==='rock'){if(playing&&lod)o.rotation.x=Math.sin(cycle)*.20*motion;}
  else if(f.kind==='pumprod'){if(playing&&lod)o.position.y=f.y-.60*Math.sin(Math.sin(cycle)*.20*motion);}
  else if(f.kind==='arm'){if(playing&&lod){const p=Math.max(0,Math.min(1,blend)),swing=.5-.5*Math.cos(p*Math.PI*2);o.rotation.y=m.transferTick===tick?Math.PI*(1-swing):Math.PI;}}
  else if(f.kind==='led')o.material=s.active||a.base==='pole'&&m.status==='Conectado'||a.base==='battery'&&s.charge>0||a.base==='shiplarge'&&!m.salesPaused?mats.lit:mats.black;
  else if(f.kind==='hot')o.material=s.active?mats.hot:mats.rust;
  else if(f.kind==='flow')o.visible=(s.flow||s.active)&&lod>0;
  else if(f.kind==='fill'||f.kind==='charge'){const v=f.kind==='fill'?s.fill:s.charge;o.visible=v>.005;o.scale.y=f.sy*Math.max(.001,v);o.position.y=f.y-f.sy/2+o.scale.y/2;if(f.kind==='fill')o.material=mats[info.fluid]||mats.blue;}
  else if(f.kind==='stock')o.material=s.stock>Number(f.args[0])/3?mats.lit:mats.black;
 }
}
