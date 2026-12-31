import {addHardware,moveJack,fluidFar} from './fluid-hardware-001.js?v=001';
import * as T from 'three';
import {isDepot,depotUsed} from './storage-001.js?v=002';
import {depots} from './storage-rules-001.js?v=002';
import {industrialBox} from './industrial-finish-001.js?v=001';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const PACK_TYPES=['fabricator','laboratory','saw','crusher','rolling','drawing','forming','blast','steelworks','storage','warehouse','shiplarge','generator','battery','pole','solar','inserter','longinserter','pump','pipe','underpipe','tank','oilrig','refinery','reactor','electrolyzer','hydrogenfurnace','vent'];
const dirs=[[1,0],[0,1],[-1,0],[0,-1]],angle=d=>[Math.PI/2,0,-Math.PI/2,Math.PI][d]||0;
const colors={solarCell:0x23557d,solarGlass:0x3c83a5,frame:0x35434a,base:0x263239,steel:0x88979e,bright:0xb8c4ca,black:0x172125,yellow:0xd5a43c,blue:0x55a8b1,green:0x759780,wood:0xb99461,bark:0x98683e,copper:0xb87943,ceramic:0xc5b59a,rust:0x795345,water:0x438cbe,oil:0x36291e,diesel:0xcda350,naphtha:0x72a797,residue:0x695c78,hydrogen:0x69c7ec,oxygen:0x9bb8df,lit:0x61d5a0,hot:0xff8737};
const finish={steel:[.62,.38],bright:[.68,.29],copper:[.58,.39],frame:[.42,.58],base:[.32,.76],black:[.04,.89],yellow:[.18,.48],blue:[.18,.46],green:[.18,.54],wood:[0,.92],bark:[0,.96],ceramic:[.02,.86],rust:[.18,.85],solarCell:[.22,.32],solarGlass:[.12,.22],water:[.03,.25],oil:[.03,.48]};
const mats=Object.fromEntries(Object.entries(colors).map(([k,color])=>{const [metalness,roughness]=finish[k]||[.22,.63];return [k,new T.MeshStandardMaterial({color,metalness,roughness,emissive:k==='hot'?0xff5510:k==='lit'?0x26a967:0,emissiveIntensity:k==='hot'?1.15:k==='lit'?.55:0})]}));
export const indicatorMaterials=[mats.lit,mats.black];
const indicators={};
for(const k of ['oil','water','diesel','naphtha','residue','oxygen','hydrogen']){
 const color=k==='oil'?0x916342:colors[k];
 indicators[k]=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.58});
}
const boxGeo=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(1,1,1,16),cache=new Map();
const B=(p,w,h,d,x,y,z,c='frame')=>{const geo=['frame','base','steel','bright','yellow','blue','green'].includes(c)?industrialBox(w,h,d)||boxGeo:boxGeo;const o=new T.Mesh(geo,mats[c]);o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o};
const C=(p,r,l,x,y,z,c='steel',axis='y')=>{const o=new T.Mesh(cylGeo,mats[c]);o.scale.set(r,l,r);o.position.set(x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;p.add(o);return o};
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
// Célula de montagem fechada: pórtico, cabeçote que desce sobre o kit e painel.
function fabricator(p){
 skid(p);B(p,.70,.13,.66,0,.27,0,'base');B(p,.56,.04,.60,0,.355,0,'steel');
 for(const x of [-.38,.38])for(const z of [-.36,.36]){B(p,.09,.92,.09,x,.65,z,'frame');B(p,.10,.10,.10,x,.36,z,'blue');}
 for(const x of [-.38,.38])B(p,.08,.07,.66,x,.80,0,'steel');
 B(p,.88,.13,.84,0,1.14,0,'blue');B(p,.70,.05,.66,0,1.23,0,'frame');
 for(const x of [-.20,0,.20])B(p,.12,.035,.52,x,1.27,0,'steel');
 B(p,.26,.035,.24,0,.39,.02,'bark');B(p,.23,.15,.21,0,.47,.02,'wood');
 for(const x of [-.09,.09])B(p,.03,.155,.22,x,.475,.02,'steel');
 const head=G(p,0,.90,.02,'fx:press:0.17');B(head,.30,.09,.28,0,0,0,'yellow');C(head,.045,.24,0,.14,0,'bright');
 for(const [x,z] of [[-.10,-.09],[.10,-.09],[-.10,.09],[.10,.09]])C(head,.018,.13,x,-.09,z,'copper');
 for(const x of [-.25,.25])rotor(p,x,.90,-.30,.09,.07,'x',8,x<0?6:-6);
 B(p,.17,.24,.07,.31,.57,.40,'black');B(p,.13,.10,.02,.31,.62,.44,'blue');led(p,.31,.51,.445);
}
// Laboratório 2 × 2: módulo envidraçado atrás, bancada de ensaio coberta na frente.
function laboratory(p){
 skid(p,1.92,1.92);B(p,1.72,.05,1.72,0,.215,0,'steel');
 B(p,1.62,.86,.86,0,.67,-.40,'frame');B(p,1.70,.09,.94,0,1.145,-.40,'blue');B(p,1.50,.05,.76,0,1.21,-.40,'base');
 for(const x of [-.80,.80])for(const z of [-.82,.02])B(p,.09,.94,.09,x,.68,z,'blue');
 // Janelas laterais e frontais.
 for(const x of [-.818,.818]){B(p,.02,.36,.58,x,.80,-.40,'solarGlass');for(const z of [-.55,-.25])B(p,.03,.38,.025,x,.80,z,'steel');}
 for(const x of [-.46,.46]){B(p,.50,.36,.02,x,.80,.038,'solarGlass');B(p,.54,.03,.03,x,.995,.042,'steel');B(p,.54,.03,.03,x,.605,.042,'steel');}
 B(p,.30,.66,.03,0,.57,.045,'base');B(p,.20,.20,.02,0,.74,.064,'solarGlass');B(p,.03,.10,.03,.10,.55,.070,'bright');
 mark(B(p,1.50,.035,.03,0,1.055,.050,'black'),'led');
 // Bancada com pórtico de medição.
 B(p,1.10,.24,.52,-.18,.36,.55,'base');B(p,1.16,.045,.58,-.18,.50,.55,'bright');
 for(const x of [-.68,.32])B(p,.06,.50,.06,x,.76,.55,'steel');
 B(p,1.08,.08,.10,-.18,1.03,.55,'blue');
 const probe=G(p,-.18,.87,.55,'fx:press:0.12');B(probe,.17,.12,.15,0,0,0,'yellow');C(probe,.024,.17,0,-.12,0,'copper');
 rotor(p,-.18,.57,.55,.15,.05,'y',10,2);
 C(p,.055,.13,-.55,.585,.62,'copper');C(p,.045,.17,.16,.605,.45,'ceramic');
 // Cilindros de amostra e painel de comando.
 for(const [z,c] of [[.40,'water'],[.68,'solarGlass']]){C(p,.105,.48,.62,.48,z,c);C(p,.125,.05,.62,.255,z,'steel');C(p,.125,.06,.62,.745,z,'steel');}
 B(p,.30,.30,.05,-.60,.80,.82,'black');B(p,.24,.18,.02,-.60,.83,.852,'blue');B(p,.05,.44,.05,-.60,.44,.82,'steel');led(p,-.60,.70,.855);
 // Cobertura: climatização, duto e antena.
 B(p,.52,.22,.46,-.42,1.33,-.42,'steel');rotor(p,-.42,1.46,-.42,.17,.03,'y',6,5);
 C(p,.075,.42,.18,1.42,-.62,'base');C(p,.10,.05,.18,1.64,-.62,'steel');
 C(p,.022,.72,.60,1.58,-.58,'bright');C(p,.13,.03,.60,1.74,-.55,'ceramic','z');mark(B(p,.06,.06,.06,.60,1.96,-.58,'black'),'led');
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
export function solidPorts(t,e,d,flip){
 const out=[],add=(x,z,d,mode)=>out.push({x,z,d,mode}),back=(d+2)%4;
 if(['fabricator','saw','crusher','rolling','drawing','forming','blast','steelworks','generator','storage','reactor','hydrogenfurnace'].includes(t)){
  if(t!=='generator')add(0,0,d,'out');if(t!=='reactor')add(0,0,back,'in');
  if(['fabricator','steelworks','blast','storage','generator'].includes(t))for(const s of [(d+1)%4,(d+3)%4])add(0,0,s,'in');
  else if(['saw','crusher','rolling','drawing','forming'].includes(t)&&!e)add(0,0,(d+(flip?3:1))%4,'fuel');
 }
 // As portas do armazém são as comportas de storage-models-001.js.
 if(t==='laboratory'||t==='shiplarge'){
  const W=t==='shiplarge'?3:2;
  for(let z=0;z<2;z++)for(let x=0;x<W;x++)for(let s=0;s<4;s++){
   const [dx,dz]=dirs[s];if(x+dx>=0&&x+dx<W&&z+dz>=0&&z+dz<2)continue;
   if(t==='laboratory'){if(s!==d)add(x,z,s,'in');}
   else if(s===0&&x===2||s===2&&x===0||((s===1&&z===1||s===3&&z===0)&&x!==1))add(x,z,s,'in');
  }
 }
 return out;
}
function defaultFluid(t,d){const defs={pump:[[0,'water']],refinery:[[2,'oil'],[0,'diesel'],[1,'naphtha'],[3,'residue']],reactor:[[2,'naphtha']],electrolyzer:[[2,'water'],[0,'hydrogen'],[1,'oxygen']],hydrogenfurnace:[[1,'hydrogen']],vent:[[2,'oxygen']]};if(t==='oilrig'){const [x,z]=[[1,0],[0,1],[0,0],[0,0]][d];return [{x,z,d,k:'oil'}];}return (defs[t]||[]).map(([o,k])=>({x:0,z:0,d:(d+o)%4,k}));}
export function makeIndustrialVisual(core,m,i,preview=false){
 const t=core.ELECTRIC_BASE[m.type]||m.type,e=['fabricator','laboratory'].includes(t)||!!core.ELECTRIC_BASE[m.type],d=m.dir||0,flip=!!m.flip;
 const links=preview?(t==='pipe'?[0,2]:t==='tank'?[0,1,2,3]:[]):(['pipe','underpipe','tank'].includes(t)?core.fluidLinks(i):[]);
 const origin=core.coords(i),fluids=preview?defaultFluid(t,d):core.fluidPorts(i,m).map(p=>{const q=core.coords(p.cell);return {x:q.x-origin.x,z:q.z-origin.z,d:p.d,k:p.k}});
 if(t==='tank')for(const dir of links)fluids.push({x:0,z:0,d:dir,k:'steel'});
 let ports=solidPorts(t,e,d,flip);if(!preview)ports=ports.filter(p=>{const raw=core.idx(origin.x+p.x,origin.z+p.z);return p.mode==='out'?core.canConnectOutput(raw,p.d):core.canConnectInput(raw,(p.d+2)%4);});
 const hardware=['oilrig','pump','refinery','reactor','vent','electrolyzer','hydrogenfurnace','tank','pipe','underpipe'].includes(t);
 const key=JSON.stringify([t,e,d,flip,links,m.role||'',ports,fluids]);
 if(!cache.has(key)){
  const root=new T.Group(),wide=['warehouse','oilrig','laboratory'].includes(t),ship=t==='shiplarge',body=G(root,ship?1:wide?.5:0,0,(ship||wide)?.5:0);
  body.rotation.y=ship||['pipe','underpipe','tank','pole'].includes(t)?0:angle(d);
  if(['saw','crusher','rolling','drawing','forming'].includes(t))process(body,t,e);
  else if(t==='fabricator')fabricator(body);
  else if(t==='laboratory')laboratory(body);
  else if(['blast','steelworks'].includes(t))metal(body,t,e);
  else if(['storage','warehouse'].includes(t))storage(body,t);
  else if(ship)shipping(body);
  else if(['generator','battery','pole','solar'].includes(t))energy(body,t);
  else if(['inserter','longinserter'].includes(t))arm(body,t);
  else if(t==='hydrogenfurnace')hot(body,.28,.174,.025,0,.627,.359);
  else if(t==='reactor')hot(body,.195,.051,.022,0,.596,.385);
  for(const p of ports)port(root,p.x,p.z,p.d,p.mode,p.mode==='fuel'?'copper':e?'blue':'yellow');
  for(const p of fluids)fluidPort(root,p.x,p.z,p.d,p.k);
  if(hardware&&!['pipe','underpipe','tank'].includes(t)){
   if(t==='oilrig')led(body,.658,.36,-.025);
   else led(body,.28,.082,.473);
  }
  fuseStatic(root);
  if(hardware)addHardware(body,t,links,m.role||'in',d);
  cache.set(key,root);
 }
 const root=cache.get(key).clone(true),fx=[];root.traverse(o=>{if(o.name.startsWith('fx:'))fx.push({o,kind:o.name.split(':')[1],args:o.name.split(':').slice(2),y:o.position.y,sy:o.scale.y});});
 const shell=hardware?root.children[0].children.find(o=>fluidFar(o.geometry)):null;
 let jack;
 if(t==='oilrig'){
  jack=Object.fromEntries(fx.map(f=>[f.kind,f.o]));
  moveJack({jack},0);
 }
 for(const f of fx){
  if(f.kind==='fill')f.o.material=mats.water;
  if(f.kind==='flow')f.o.material=mats.water;
 }
 return {type:'industrial',root,machine:m,index:i,fx,base:t,jack,shell,near:shell?.geometry,
  processState:hardware?{tick:-1,info:emptyInfo,fill:0}:null,readNetwork:['pipe','underpipe','tank'].includes(t),electric:e,mechanicalPhase:0,mechanicalSpeed:0};
}
export function industrialLOD(d){return d<=26?2:d<=52?1:0;}
export function industrialState(m,e,playing,info={}){const clamp=x=>Math.max(0,Math.min(1,x));return {active:!!(playing&&(m.type==='laboratory'?['Pronto','Pesquisando']:['Operando','Gerando energia','Descartando oxigênio']).includes(m.status)&&(!e||m.electricOn)),flow:!!(playing&&info.flow>0&&!info.conflict),fill:clamp((info.volume||0)/Math.max(1,info.capacity||100)),charge:clamp((m.charge||0)/100),stock:isDepot(m)?clamp(depotUsed(m)/depots[m.type].capacity):0};}
// Leituras da rede só mudam a cada tick. Reutilizar o estado visual por peça.
const emptyInfo={};
function processState(a,core,playing,tick){
 const s=a.processState;
 if(a.readNetwork&&s.tick!==tick){
  s.info=core.getFluidInfo(a.index)||emptyInfo;
  s.fill=Math.min(1,Math.max(0,(s.info.volume||0)/Math.max(1,s.info.capacity||100)));
  s.tick=tick;
 }
 s.active=playing&&(a.machine.status==='Operando'||a.machine.status==='Descartando oxigênio');
 s.flow=playing&&s.info.flow>0&&!s.info.conflict;
 return s;
}
export function updateIndustrial(a,core,dt,playing,distance,blend,tick){
 const m=a.machine,lod=industrialLOD(distance);
 const s=a.processState?processState(a,core,playing,tick):industrialState(m,a.electric,playing);
 const info=s.info,running=s.active&&lod>0;
 if(playing&&lod){a.mechanicalSpeed+=(Number(running)-a.mechanicalSpeed)*Math.min(1,dt*(running?7:10));a.mechanicalPhase=(a.mechanicalPhase+dt*a.mechanicalSpeed*3.2)%(Math.PI*2);}else if(!lod)a.mechanicalSpeed=0;
 if(a.shell?.parent){
  if(distance>24)a.shell.geometry=fluidFar(a.near);
  else if(distance<20)a.shell.geometry=a.near;
 }
 if(a.jack&&playing&&lod)moveJack(a,a.mechanicalPhase);
 const motion=playing&&lod?a.mechanicalSpeed:0,cycle=a.mechanicalPhase;
 for(const f of a.fx){const o=f.o;
  if(f.kind==='spin'){if(motion>.002)o.rotation[f.args[0]]+=dt*Number(f.args[1])*motion;}
  else if(f.kind==='press'){const stroke=Number(f.args[0])||.12;const target=f.y-stroke*(.5-.5*Math.cos(cycle))*motion;if(playing&&lod)o.position.y+=(target-o.position.y)*Math.min(1,dt*12);}
  else if(f.kind==='valve'&&playing&&lod)o.rotation.z+=((running?1.2:0)-o.rotation.z)*Math.min(1,dt*7);
  else if(f.kind==='arm'){if(playing&&lod){const p=Math.max(0,Math.min(1,blend)),swing=.5-.5*Math.cos(p*Math.PI*2);o.rotation.y=m.transferTick===tick?Math.PI*(1-swing):Math.PI;}}
  else if(f.kind==='led')o.material=s.active||a.base==='pole'&&m.status==='Conectado'||a.base==='battery'&&s.charge>0||a.base==='shiplarge'&&!m.salesPaused?mats.lit:mats.black;
  else if(f.kind==='hot')o.material=s.active?mats.hot:mats.rust;
  else if(f.kind==='flow'){
   o.visible=lod>0&&!!(info.fluid||info.conflict);
   o.material=info.conflict?mats.hot:indicators[info.fluid]||mats.blue;
   o.scale.setScalar(s.flow?1+.12*Math.sin(tick*1.7+blend*1.7):.76);
  }
  else if(f.kind==='fill'||f.kind==='charge'){const v=f.kind==='fill'?s.fill:s.charge;o.visible=v>.005;o.scale.y=f.sy*Math.max(.001,v);o.position.y=f.y-f.sy/2+o.scale.y/2;if(f.kind==='fill')o.material=indicators[info.fluid]||mats.blue;}
  else if(f.kind==='stock')o.material=s.stock>Number(f.args[0])/3?mats.lit:mats.black;
 }
}
