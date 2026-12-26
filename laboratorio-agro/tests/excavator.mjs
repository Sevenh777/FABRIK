import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGranularEarth,CAPACITY} from '../granular-earth-001.js';
import {DIG,PARK,excavatorTip,excavatorTeeth,excavatorCurl,excavatorBucketLinkage,BUCKET_LINK,BUCKET_CURL_MIN,BUCKET_CURL_MAX,excavatorContactGap,excavatorDig,moveArm,driveArm,excavatorArm,excavatorArmContact,stepExcavatorArm,excavatorFits,excavatorTerrainPassable,createExcavatorDrive,excavatorArmCommands,excavatorTrackCommands,excavatorControlPrefs} from '../excavator-001.js';
import {createBatExcavator} from '../excavator-model-001.js';
import {vehicleAxes} from '../vehicle-controls-001.js';
import {findVehicleExit} from '../vehicle-exit-001.js';
const W=36,H=36,idx=(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1;
const world={W,H,idx,waterAt:i=>i===idx(22,22)};
const total=s=>s.snapshot().vertices.reduce((v,p)=>v+p[1],0)/4+s.held.length+s.excavator.length+s.loose.length;
test('dois circuitos de solo: concha BAT escava, preserva a carga no save e despeja por gravidade sem mexer na pá do trator',()=>{
 const e=createGranularEarth(world,null,(i)=>i===idx(23,23));
 assert.equal(e.cut(4,4,5),0);
 e.setStand({x:8,z:8,yaw:0});assert(e.hitch({x:8,z:8,yaw:0}).ok);
 assert.equal(e.cut(4,4,16),16);
 assert.equal(e.cut(22,22,10,true),0);
 assert.equal(e.cut(23,24,10,true),0);
 assert.equal(e.cut(16,17,90,true),CAPACITY);
 assert.equal(e.cut(16,16,1,true),0);
 const snap=JSON.parse(JSON.stringify(e.snapshot()));
 assert.deepEqual(createGranularEarth(world,snap).snapshot(),snap);
 const model=createBatExcavator(new T.Scene());
 const pose={x:17,z:7,yaw:0};
 model.render(pose,{...DIG,boom:-1.02,stick:1.73,tilt:-.56});
 for(let i=0;i<65;i++)e.tick(1/60,null,undefined,model.bucketFrame);
 assert.equal(e.excavator.length,CAPACITY);
 model.render(pose,{...DIG,swing:1.5,boom:-1.02,stick:1.7,tilt:.85});
 for(let i=0;i<240;i++)e.tick(1/60,null,undefined,model.bucketFrame);
 assert.equal(e.excavator.length,0);assert.equal(e.held.length,16);
 assert(e.snapshot().vertices.some(([,h])=>h>0));assert.equal(total(e),0);
});
test('dentes renderizados e ponto de corte coincidem em qualquer orientação testada inclusive em declive',()=>{
 const m=createBatExcavator(new T.Scene());
 for(let i=0;i<40;i++){
  const p={x:4,z:6,yaw:i*.19,ground:.6,pitch:.13*Math.sin(i),roll:.14*Math.cos(i)};
  const a={...DIG,swing:i*.071,boom:-.31-i*.009,stick:1.38+Math.sin(i)*.61,tilt:.61*Math.cos(i)};
  m.render(p,a,{left:i*.4,right:i*.3});
  const end=excavatorTip(p,a,p.ground);
  assert(m.bucketLip(new T.Vector3()).distanceTo(new T.Vector3(end.x,end.y,end.z))<1e-8);
 }
 let calls=0,triangles=0;m.root.traverse(o=>{if(o.isMesh){calls++;triangles+=(o.count??1)*(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert(calls<=42&&triangles<=9500);
});
test('comandos simultâneos e giro diferencial no lugar, respeitando obstáculos e saída lateral',()=>{
 const a=moveArm(DIG,.5,{swing:1,stick:1,boom:1,bucket:-1});
 assert(a.swing<0&&a.stick<DIG.stick&&a.boom<DIG.boom&&excavatorCurl(a)<excavatorCurl(DIG));
 const p={x:10,z:10,yaw:0};
 const d=createExcavatorDrive(p,q=>excavatorFits(q,(_x,z)=>z<12.1));
 for(let i=0;i<40;i++)d.update(.02,0,1);
 assert.equal(d.pose.x,10);assert.equal(d.pose.z,10);assert(d.pose.yaw>.5);
 assert(d.travel.left>0&&d.travel.right<0);
 assert(findVehicleExit('excavator',d.pose,()=>true));
});
test('a boca e os dentes da concha da BAT apontam para a máquina, fecham puxando para dentro e despejam pelo lado certo',()=>{
 const m=createBatExcavator(new T.Scene()),p={x:10,z:10,yaw:.38};
 const arm={...DIG,swing:-1.1},frame=new T.Vector3(),lip=new T.Vector3(),axis=new T.Vector3();
 const heading=p.yaw+arm.swing;
 m.render(p,arm);m.bucketFrame.localToWorld(frame.set(0,0,0));m.bucketLip(lip);
 const bearing=new T.Vector3(Math.sin(heading),0,Math.cos(heading));
 assert(lip.clone().sub(frame).dot(bearing)<-.42,'dentes devem encarar a escavadeira');
 const before=lip.clone();
 m.render(p,{...arm,tilt:-.58});m.bucketLip(lip);
 assert(lip.clone().sub(before).dot(bearing)<-.1,'ao fechar, puxa os dentes para dentro');
 assert(lip.y>before.y,'ao fechar, a concha guarda a carga');
 m.render(p,{...arm,tilt:.8});
 m.bucketFrame.getWorldDirection(axis);
 assert(axis.dot(bearing)<-.62&&axis.y<-.69,'abrir inclina a boca para despejar por gravidade');
});

test('batente da concha barra a sobreposição real e permite abrir e girar para sair',()=>{
 const clipped={swing:0,boom:-1.38,stick:.36,tilt:-1.48};
 assert(excavatorArmContact(clipped),'pose que antes atravessava o braço');
 const loaded=excavatorArm({...clipped,swing:1.2});
 assert.equal(loaded.swing,1.2);assert.equal(loaded.boom,clipped.boom);
 assert(!excavatorArmContact(loaded));assert.deepEqual(excavatorArm(loaded),loaded);
 const initial={...clipped,tilt:1.02};
 assert(!excavatorArmContact(initial));
 let a=initial,stopped=false;
 for(let i=0;i<150;i++){
  const frame=driveArm(a,1/60,{bucket:-1,swing:.1});
  a=frame.arm;stopped||=frame.stop;
  assert(!excavatorArmContact(a));
 }
 assert(stopped&&a.tilt>clipped.tilt+.1&&a.swing<-.15);
 const back=driveArm(a,.05,{bucket:1});
 assert(back.arm.tilt>a.tilt&&!back.stop);
 const largeStep=stepExcavatorArm(initial,clipped);
 assert(largeStep.stop&&!excavatorArmContact(largeStep.arm));
});
test('comandos combinados preservam o batente e as poses de escavação e transporte',()=>{
 assert(!excavatorArmContact(DIG));assert(!excavatorArmContact(PARK));
 let a=PARK;
 for(let i=0;i<4000;i++){
  const f=driveArm(a,i%13===0?.055:1/60,{bucket:Math.sin(i*.021),boom:Math.cos(i*.015),stick:Math.sin(i*.032),swing:Math.cos(i*.11)});
  a=f.arm;assert(!excavatorArmContact(a));
 }
 const dump={...DIG,boom:-1.02,stick:1.7,tilt:.85};
 assert(!excavatorArmContact(dump));
});


test('direção da cabine e da marcha em coordenadas do operador, eixos invertíveis separadamente',()=>{
 const neutral={held:false},dirs=new Set(),keys=new Set(),prefs=excavatorControlPrefs(null);
 const pose={x:10,z:10,yaw:.73};
 const left={held:true,x:1,forward:0},right={held:true,x:0,forward:0};
 const a=driveArm(DIG,.08,excavatorArmCommands(left,right,dirs,keys,prefs)).arm;
 const p0=excavatorTip(pose,DIG),p1=excavatorTip(pose,a);
 const side=(p1.x-p0.x)*-Math.cos(pose.yaw)+(p1.z-p0.z)*Math.sin(pose.yaw);
 assert(side>0,'giro à direita do operador');
 const reverse=excavatorControlPrefs({swing:true});
 const b=driveArm(DIG,.08,excavatorArmCommands(left,right,dirs,keys,reverse)).arm;
 assert(b.swing>0&&b.boom===DIG.boom);
 const axes=excavatorArmCommands({held:true,x:1,forward:.5},{held:true,x:-.8,forward:.9},dirs,keys,prefs);
 for(const key of ['swing','stick','boom','bucket']){
  const inv=excavatorArmCommands({held:true,x:1,forward:.5},{held:true,x:-.8,forward:.9},dirs,keys,{[key]:true});
  for(const q of Object.keys(axes))assert.equal(inv[q],q===key?-axes[q]:axes[q]);
 }
 const inc=excavatorTrackCommands(vehicleAxes(new Set(['right','up'])),prefs);
 const d=createExcavatorDrive(pose,()=>true);d.update(.05,inc.throttle,inc.turn);assert(d.pose.yaw<pose.yaw);
 const inv=excavatorTrackCommands(inc,{tracks:true});assert.equal(inv.turn,-inc.turn);assert.equal(inv.throttle,inc.throttle);
 assert.equal(excavatorTrackCommands(inc,{travel:true}).throttle,-inc.throttle);
 assert.deepEqual(excavatorArmCommands(neutral,neutral,dirs,keys,prefs),{swing:0,stick:0,boom:0,bucket:0});
});


test('cinco dentes acompanham a geometria em inclinações e giros arbitrários',()=>{
 const model=createBatExcavator(new T.Scene());
 for(let n=0;n<20;n++){
  const p={x:15,z:12,ground:.23,yaw:n*.3,pitch:.18*Math.sin(n),roll:.13*Math.cos(n)};
  const arm={...DIG,swing:n*.15,tilt:.1*Math.sin(n),boom:-.6,stick:1.5};model.render(p,arm);
  const teeth=excavatorTeeth(p,arm);
  for(let i=0;i<5;i++){
   const point=model.bucketFrame.localToWorld(new T.Vector3((i-2)*.191,.001,.526));
   assert(point.distanceTo(new T.Vector3(teeth[i].x,teeth[i].y,teeth[i].z))<1e-8);
  }
 }
});
test('corte automático por contato real e manual preserva volume, sem cortar no ar ou ao despejar',()=>{
 const e=createGranularEarth(world,null);
 const p={x:16,z:16,yaw:0,ground:0};
 const from={...DIG,boom:-.43,stick:1.88,tilt:-.04},to={...from,tilt:-.14};
 const gap=excavatorContactGap(excavatorTeeth(p,to),e.height);
 assert(gap<.20&&gap>-.38, String(gap));
 assert.equal(excavatorDig(e,p,from,to,{pressure:false}).gained,0);
 assert.equal(excavatorDig(e,{...p,ground:4},from,to,{pressure:true}).gained,0);
 assert.equal(excavatorDig(e,p,{...from,tilt:.65},{...from,tilt:.9},{pressure:true}).gained,0);
 const r=excavatorDig(e,p,from,to,{pressure:true});
 assert(r.gained>0&&r.contact);assert.equal(e.excavator.length,r.gained);assert.equal(total(e),0);
 const protectedEarth=createGranularEarth(world,null,()=>true);
 const blocked=excavatorDig(protectedEarth,p,from,to,{pressure:true});
 assert.equal(blocked.gained,0);assert.equal(blocked.reason,'protected');assert.equal(total(protectedEarth),0);
});
test('contato de um dente lateral com margem irregular é suficiente, sem escavar célula central distante',()=>{
 const p={x:15.45,z:16,yaw:0,ground:0},arm={...DIG,boom:-.42,stick:1.8};
 const teeth=excavatorTeeth(p,arm);
 const a=teeth[0],b=teeth[4],high=Math.round(a.x),cuts=[];
 assert.notEqual(high,Math.round(b.x));
 const e={excavator:[],height:(x,z)=>Math.round(x)===high?a.y-.03:a.y-1,allowed:()=>true,cut:(x,z,n)=>{cuts.push([Math.round(x),Math.round(z),n]);return n;}};
 const r=excavatorDig(e,p,arm,arm,{manual:true});
 assert(r.gained>0);assert(cuts.every(([x])=>x===high));
});

test('duas esteiras independentes: frente, ré, curva e contrarrotação com direções e animações corretas',()=>{
 const pose={x:10,z:10,yaw:0};
 const step=(a,b)=>{const d=createExcavatorDrive(pose,()=>true);for(let n=0;n<60;n++)d.updateTracks(1/60,a,b);return d;};
 const f=step(1,1),b=step(-1,-1),r=step(1,0),l=step(0,1),spin=step(1,-1);
 assert(f.pose.z>10.8&&Math.abs(f.pose.x-10)<1e-9&&f.pose.yaw===0);
 assert(b.pose.z<9.5&&b.pose.yaw===0);
 assert(r.pose.yaw<-.5&&r.travel.right>0&&r.travel.left===0);
 assert(l.pose.yaw>.5&&l.travel.left>0&&l.travel.right===0);
 assert(spin.pose.yaw<-1&&Math.abs(spin.pose.x-10)<1e-9&&Math.abs(spin.pose.z-10)<1e-9);
 for(let n=0;n<60;n++)f.updateTracks(1/60,0,0);
 const stopped={...f.pose};for(let n=0;n<30;n++)f.updateTracks(1/60,0,0);assert.deepEqual(f.pose,stopped);
 const blocked=createExcavatorDrive(pose,()=>false);blocked.updateTracks(.05,1,1);
 assert.equal(blocked.pose.x,10);assert.equal(blocked.pose.z,10);assert.equal(blocked.travel.left,0);
});

test('concha SET7: curso relativo de 185 graus, abertura/fechamento independentes e cinemática do balancim',()=>{
 const m=createBatExcavator(new T.Scene()),pose={x:3,z:5,yaw:.43,ground:.2,pitch:.05,roll:-.07};
 let a=excavatorArm({...DIG,boom:-.7,stick:.8});
 const initial=excavatorCurl(a);
 for(let i=0;i<50;i++)a=driveArm(a,.016,{boom:.4,stick:-.4}).arm;
 assert(Math.abs(excavatorCurl(a)-initial)<1e-8,'braço e lança não compensam o cilindro da concha');
 let hi=0,lo=0;
 for(const dir of [1,-1]){
  for(let i=0;i<240;i++){
   a=driveArm(a,.016,{bucket:dir}).arm;
   assert(!excavatorArmContact(a),'concha não cruza o braço');
   const angle=excavatorCurl(a),k=excavatorBucketLinkage(angle);
   assert(Math.abs(Math.hypot(k.b.y-k.a.y,k.b.z-k.a.z)-BUCKET_LINK.rocker)<1e-8);
   assert(Math.abs(Math.hypot(k.c.y-k.b.y,k.c.z-k.b.z)-BUCKET_LINK.link)<1e-8);
   m.render(pose,a);
   assert(m.hinge.getWorldPosition(new T.Vector3()).distanceTo(m.bucketFrame.localToWorld(new T.Vector3(0,.43,0)))<1e-8);
   const actual=m.stick.worldToLocal(m.bucketFrame.localToWorld(new T.Vector3(0,BUCKET_LINK.lugY,BUCKET_LINK.lugZ)));
   assert(actual.distanceTo(new T.Vector3(0,k.c.y,k.c.z))<1e-8);
   for(const [j,mesh,p,q] of [[0,m.coupling.rocker,k.a,k.b],[1,m.coupling.link,k.b,k.c]]){
    const mat=new T.Matrix4();mesh.getMatrixAt(j,mat);const x=(j?1:-1)*.15;
    assert(new T.Vector3(0,-.5,0).applyMatrix4(mat).distanceTo(new T.Vector3(x,p.y,p.z))<1e-6);
    assert(new T.Vector3(0,.5,0).applyMatrix4(mat).distanceTo(new T.Vector3(x,q.y,q.z))<1e-6);
   }
  }
  if(dir===1)hi=excavatorCurl(a);else lo=excavatorCurl(a);
 }
 assert(Math.abs(hi-BUCKET_CURL_MAX)<.01&&Math.abs(lo-BUCKET_CURL_MIN)<.01);
 assert((hi-lo)*180/Math.PI>185,'curso útil');
});
test('esteiras saem da borda do próprio buraco, mas não entram num degrau alto',()=>{
 // Buraco de 1,3 sob o canto traseiro; o restante do terreno é plano.
 const height=(x,z)=>x<9.2&&z<9.2?-1.3:0,at=z=>({x:10,z,yaw:0});
 assert(!excavatorTerrainPassable(at(10),height),'posição acima do limite');
 assert(excavatorTerrainPassable(at(11.5),height));
 const drive=createExcavatorDrive(at(10),p=>excavatorTerrainPassable(p,height,drive?.pose??at(10)));
 for(let i=0;i<120;i++)drive.updateTracks(1/60,1,1);
 assert(drive.pose.z>11.5&&excavatorTerrainPassable(drive.pose,height),'saiu para o terreno firme');
 for(let i=0;i<240;i++)drive.updateTracks(1/60,-1,-1);
 assert(excavatorTerrainPassable(drive.pose,height),'de ré, para antes do degrau');
 // Já em posição ruim, um movimento que aumenta o desnível continua proibido.
 const slope=(x,z)=>z<9?-1.2-(9-z)*.5:0;
 assert(!excavatorTerrainPassable(at(9.9),slope,at(10)));assert(excavatorTerrainPassable(at(10.1),slope,at(10)));
});
