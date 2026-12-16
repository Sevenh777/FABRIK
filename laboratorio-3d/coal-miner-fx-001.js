// Bounded effects for all visible coal rigs. Two shared draws regardless of rig count.
import * as T from 'three';
import {minerTexture,stack,distantDrive} from './coal-miner-001.js?v=002';

const profiles={
 basic:   {rigs:4,range:23,smoke:10,dust:2,chips:4},
 balanced:{rigs:8,range:32,smoke:18,dust:5,chips:10},
 high:    {rigs:12,range:42,smoke:24,dust:7,chips:14},
 ultra:   {rigs:16,range:50,smoke:30,dust:9,chips:18}
};
const max=profiles.ultra,TAU=2*Math.PI;
const hash=n=>{const v=Math.sin(n*12.9898+78.233)*43758.5453;return v-Math.floor(v);};
const smooth=T.MathUtils.smoothstep;

// Instanced camera-facing quads keep a continuous plume even at walking distance.
// The texture contains an irregular silhouette and low-frequency self-shading.
function makePuffs(scene){
 const texture=minerTexture(128,(u,v,noise)=>{
  const r=Math.hypot(u-.5,v-.5)*2;
  const billow=.55*noise(u,v,5)+.29*noise(u,v,12)+.16*noise(u,v,34);
  const alpha=(1-smooth(r+.54*(billow-.5),.24,.96))*(1-smooth(r,.83,1));
  const luma=Math.min(255,130+101*billow+40*v);
  return [luma,luma,luma,255*alpha];
 });
 const cap=max.rigs*(4*max.smoke+2*max.dust);
 const geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1);
 geo.index=quad.index;geo.setAttribute('position',quad.attributes.position);geo.setAttribute('uv',quad.attributes.uv);
 const attr=(name,n)=>{
  const a=new T.InstancedBufferAttribute(new Float32Array(cap*n),n).setUsage(T.DynamicDrawUsage);
  geo.setAttribute(name,a);return a;
 };
 const center=attr('centerSize',4),tint=attr('tint',4),angle=attr('angle',1);
 const mat=new T.ShaderMaterial({
  uniforms:{puff:{value:texture}},transparent:true,depthWrite:false,
  vertexShader:`attribute vec4 centerSize; attribute vec4 tint; attribute float angle;
   varying vec2 vUv; varying vec4 vTint;
   void main(){
    vUv=uv;vTint=tint;
    vec4 p=modelViewMatrix*vec4(centerSize.xyz,1.0);
    float c=cos(angle),s=sin(angle);
    p.xy+=mat2(c,s,-s,c)*position.xy*centerSize.w;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`uniform sampler2D puff; varying vec2 vUv; varying vec4 vTint;
   void main(){gl_FragColor=texture2D(puff,vUv)*vTint;}`
 });
 const mesh=new T.Mesh(geo,mat);
 mesh.name='fx:miner-smoke-dust';mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=20;scene.add(mesh);
 let count=0;
 return {
  push(x,y,z,size,rot,r,g,b,alpha){
   if(alpha<.008||count>=cap)return;
   center.setXYZW(count,x,y,z,size);tint.setXYZW(count,r,g,b,alpha);angle.setX(count,rot);count++;
  },
  flush(){
   mesh.visible=count>0;geo.instanceCount=count;
   if(count)center.needsUpdate=tint.needsUpdate=angle.needsUpdate=true;
   count=0;
  }
 };
}

function plume(a,puffs,count,fade,thinning){
 const outlet=a.exhaust||stack,scale=outlet.scale||1;
 const age=a.fxAge,seed=a.seed,life=2.55*scale,step=life/count;
 const p=a.engine.position,root=a.root.position,cos=Math.cos(a.root.rotation.y),sin=Math.sin(a.root.rotation.y);
 const x=root.x+outlet.x*cos+outlet.z*sin;
 const z=root.z-outlet.x*sin+outlet.z*cos;
 // Newest smoke covers older wisps. Only the stack turns with the rig, wind is world-space.
 const last=Math.floor(age/step);
 for(let j=Math.max(0,last-count);j<=last;j++){
  if(j%2&&thinning===1)continue;
  const t=(age-j*step)/life,key=seed+j*13,roll=hash(key),wobble=hash(key+2)-.5;
  const spread=t*(.25+.8*t),pulse=Math.sin(j*step*9+seed);
  const follow=1-smooth(t,0,.15);
  const dx=(p.x*cos+p.z*sin)*follow+.87*t*t+spread*(roll-.5)+.10*t*Math.sin(t*9+seed+age);
  const dz=(p.z*cos-p.x*sin)*follow+spread*wobble+.16*t*Math.cos(t*8+age*1.6);
  const y=outlet.y+p.y*follow+scale*t*(2.08+.38*roll);
  const size=scale*(.44+t*1.04)*(.97+.18*pulse+.29*roll);
  const alpha=smooth(t,0,.044)*(1-smooth(t,.29,1))*(.91-.25*t)*fade*(j%2?1-thinning:1);
  const tone=.146+.39*t+.055*wobble;
  puffs.push(x+dx,y,z+dz,size,roll*TAU+t*(wobble*4+1),tone,tone*.963,tone*.948,alpha);
 }
}

const soil=new T.Color(0x99562f),clay=new T.Color(0xc78a53),stone=new T.Color(0x89867c);
function cuttings(a,puffs,chips,dummy,profile,fade){
 const p=a.root.position,age=a.fxAge,phase=a.seed,rot=a.root.rotation.y;
 for(let j=0;j<profile.dust;j++){
  const elapsed=age-j*.73/profile.dust;if(elapsed<0)break;
  const t=(elapsed%.73)/.73,q=phase+j*2.4+Math.floor(elapsed/.73)*1.7;
  const r=.31+.57*t;
  puffs.push(p.x+Math.sin(q)*r,.118+.391*t,p.z+Math.cos(q)*r,.33+.64*t,q+t,
    .71,.51,.31,fade*.61*smooth(t,0,.18)*(1-t));
 }
 // Short, staggered bursts. Tangential kick, tumbling clods, gravity and a low bounce.
 for(let j=0;j<profile.chips;j++){
  const elapsed=age-Math.floor(j/3)*.151-(j%3)*.023;
  if(elapsed<0)continue;
  const period=Math.max(.65,Math.ceil(profile.chips/3)*.151),shot=Math.floor(elapsed/period);
  const seed=phase+j*31+shot*117,t=elapsed%period;
  const life=.39+.16*hash(seed+1),u=t/life;
  if(u>1.18)continue;
  const q=rot+(hash(seed)*2-1)*1.29;
  const r=.31+(.53+.39*hash(seed+2))*u,side=.21*u;
  const floor=.098,base=floor+.116*(1-smooth(Math.abs(q-rot),.45,1.33));
  const height=u<=1?4*(.39+.43*hash(seed+3))*u*(1-u):.084*Math.sin((u-1)*Math.PI/.18);
  const size=(.035+.057*hash(seed+4))*fade*(1-smooth(u,.84,1.18));
  dummy.position.set(p.x+Math.sin(q)*r+Math.cos(q)*side,base+height,p.z+Math.cos(q)*r-Math.sin(q)*side);
  dummy.rotation.set(seed+u*9,q+u*6,seed*.37-u*7);
  dummy.scale.set(size*1.18,size*.81,size);dummy.updateMatrix();
  chips.setMatrixAt(chips.count,dummy.matrix);
  chips.setColorAt(chips.count,j%4===0?a.oreColor:j%4===1?clay:j%4===2?stone:soil);
  chips.count++;
 }
}

// Fine chips and pale mineral dust escape through the open crushing chamber.
function crushing(a,puffs,chips,dummy,profile,fade){
 const root=a.root.position,age=a.fxAge,seed=a.seed;
 const angle=a.root.rotation.y,c=Math.cos(angle),s=Math.sin(angle);
 const cx=a.sign*.037;
 for(let j=0;j<profile.dust;j++){
  const elapsed=age-j*.8/profile.dust;if(elapsed<0)continue;
  const t=(elapsed%.8)/.8,k=seed+j*71+Math.floor(elapsed/.8)*11;
  const x=cx+(hash(k)-.5)*(.26+.65*t),z=(hash(k+2)-.5)*(.29+.42*t);
  const color=a.dustColor;
  puffs.push(root.x+c*x+s*z,1.06+.62*t,root.z-s*x+c*z,.19+.54*t,
   hash(k+3)*TAU+2*t,color.r*.6+.35,color.g*.6+.35,color.b*.6+.35,
   fade*.78*smooth(t,0,.095)*(1-t));
 }
 // The mineral fragments are ballistic; the rate is bounded per visible rig.
 for(let j=0;j<profile.chips;j++){
  const elapsed=age-j*.54/profile.chips;
  if(elapsed<0)continue;
  const life=.37+.16*hash(seed+j*13),period=.59;
  const k=seed+j*43+Math.floor(elapsed/period)*93,u=(elapsed%period)/life;
  if(u>=1)continue;
  const q=hash(k)*TAU,r=.06+(.24+.17*hash(k+1))*u;
  const x=cx+r*Math.sin(q),z=r*Math.cos(q),y=1.067+4*(.18+.25*hash(k+2))*u*(1-u)-.18*u;
  dummy.position.set(root.x+x*c+z*s,y,root.z-x*s+z*c);
  dummy.rotation.set(k+u*6,q-u*9,u*11);
  const size=fade*(.019+.025*hash(k+3))*(1-smooth(u,.7,1));
  dummy.scale.set(size*1.27,size*.83,size);dummy.updateMatrix();
  chips.setMatrixAt(chips.count,dummy.matrix);
  chips.setColorAt(chips.count,a.oreColor);chips.count++;
 }
}

export function createCoalMinerFX(scene){
 const puffs=makePuffs(scene),dummy=new T.Object3D(),bounds=new T.Sphere(new T.Vector3(),3.1);
 const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshLambertMaterial({flatShading:true}),2*max.rigs*max.chips);
 chips.instanceMatrix.setUsage(T.DynamicDrawUsage);
 chips.setColorAt(0,stone);chips.instanceColor.setUsage(T.DynamicDrawUsage);
 chips.name='fx:miner-cuttings';chips.count=0;chips.visible=false;chips.frustumCulled=false;scene.add(chips);
 // Separate limits prevent a row of generators from suppressing miners.
 const nearest=[],generators=[],crushers=[],drives=[];
 function offer(list,a,d2,frustum){
  if(!enabled||d2>=profile.range**2)return;
  bounds.center.copy(a.root.position);bounds.center.y+=a.exhaust?1.8:2.45;
  if(!frustum.intersectsSphere(bounds))return;
  a.fxDistance=d2;
  let i=list.length;
  while(i>0&&list[i-1].fxDistance>d2)i--;
  if(i>=profile.rigs)return;
  list.splice(i,0,a);if(list.length>profile.rigs)list.pop();
 }
 // A nearby build rebuilds the scene. Keep the running cycle tied to the core object.
 const cycles=new WeakMap();
 let profile,enabled;
 return {
  begin(mode,particles){
   profile=profiles[mode];enabled=particles;nearest.length=generators.length=crushers.length=drives.length=0;chips.count=0;
  },
  generator(a,d2,frustum){offer(generators,a,d2,frustum);},
  drive(a,d2,frustum){offer(drives,a,d2,frustum);},
  crusher(a,d2,frustum){offer(crushers,a,d2,frustum);},
  update(a,dt,playing,camera,frustum){
   const d2=camera.position.distanceToSquared(a.root.position),near=d2<36*36;
   const working=a.machine.status==='Operando';
   if(a.detail.visible!==near){
    a.detail.visible=a.head.visible=a.drill.visible=a.rotor.visible=near;
    a.engine.geometry=near?a.nearDrive:distantDrive;
    if(!near)a.engine.position.set(0,0,0);
   }
   a.embers.visible=working&&near;
   if(!playing)return;
   let cycle=cycles.get(a.machine);
   if(!cycle){cycle={age:0,turn:0};cycles.set(a.machine,cycle);}
   if(working){
    cycle.turn+=dt;
    cycle.age+=dt;
    a.fxAge=cycle.age;
    if(near){
     const phase=cycle.turn+a.seed,knock=Math.sin(phase*47)+.32*Math.sin(phase*71);
     a.engine.position.set(.013*knock,.013*Math.sin(phase*59),.006*Math.cos(phase*41));
     a.rotor.rotation.z=-cycle.turn*8.2;
     a.drill.rotation.y=cycle.turn*5.3;
     const y=-.031+.054*Math.cos(phase*5.6)+.016*knock;
     a.head.position.set(.009*Math.sin(phase*51),y,0);
     a.drill.position.copy(a.head.position);
    }
    offer(nearest,a,d2,frustum);
   }else{
    cycle.age=0;
    a.fxAge=0;
    a.engine.position.set(0,0,0);
    a.head.position.set(0,.046,0);
    a.drill.position.copy(a.head.position);
   }
  },
  flush(){
   for(const list of [nearest,generators,crushers,drives])for(const a of list){
    const d=Math.sqrt(a.fxDistance),fade=1-smooth(d,profile.range*.72,profile.range);
    const fineRange=profile.range*.64;
    plume(a,puffs,profile.smoke,fade,smooth(d,fineRange*.8,fineRange*1.1));
    if(d<fineRange){
     const detailFade=1-smooth(d,fineRange*.65,fineRange);
     if(a.crush)crushing(a,puffs,chips,dummy,profile,detailFade);
     else if(!a.exhaust)cuttings(a,puffs,chips,dummy,profile,detailFade);
    }
   }
   puffs.flush();
   chips.visible=chips.count>0;
   if(chips.visible)chips.instanceMatrix.needsUpdate=chips.instanceColor.needsUpdate=true;
  }
 };
}
