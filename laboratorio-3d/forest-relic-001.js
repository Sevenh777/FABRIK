// An inert ruin. No grid entries, simulation timers, saved state or interaction targets.
import * as T from 'three';
const PI=Math.PI,TAU=2*PI, V=T.Vector3;
const yaw=.84;
const tilt=new T.Matrix4().makeRotationX(-.34).multiply(new T.Matrix4().makeRotationZ(.41)).setPosition(0,-.36,0);
const sq=(x,z)=>x*x+z*z;
const footprint=[];
for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++)if(sq(i,j)<=7*7)footprint.push([i,j]);

// Only immutable features influence the ranking, even when a save is reloaded.
export function forestSite(c){
 const f=c.regions.find(r=>r.k==='wood');
 if(!f||c.regionSize!==64)return null;
 const trees=c.deposits.filter(d=>d.k==='wood'&&c.regionAt(d.cells[0])===f).map(d=>c.coords(d.cells[0]));
 let best=null,min=Infinity;
 for(let z=f.z+8;z<=f.z+55;z++)for(let x=f.x+8;x<=f.x+54;x++){
  const cost=sq(x-f.x-14,(z-f.z-32)*.58)+Math.min(360,...trees.map(p=>sq(x-p.x,z-p.z)))*.44;
  if(cost>=min)continue;
  if(footprint.some(([i,j])=>{
   const k=c.idx(x+i,z+j),m=c.grid[k],t=m?.type==='part'?c.grid[m.owner]?.type:m?.type;
   return c.waterAt(k)||c.land[k]!=null||t==='shiplarge'||t==='lumberyard';
  }))continue;
  best={x,z};min=cost;
 }
 return best;
}
function randomStream(seed){
 return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
// Linear greyscale modulation of the vertex paint, shared across all plates.
function patina(){
 const rand=randomStream(951),n=128,data=new Uint8Array(n*n*4);
 const layers=[8,16,32,64,128].map(w=>({w,a:Float32Array.from({length:w*w},rand)}));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let f=0;
  for(const {w,a} of layers){
   const u=x*w/n,v=y*w/n,i=u|0,j=v|0,s=u-i,t=v-j;
   const row=k=>a[k*w+i]*(1-s)+a[k*w+(i+1)%w]*s;
   f+=row(j)*(1-t)+row((j+1)%w)*t;
  }
  const p=4*(y*n+x),v=Math.max(50,Math.min(255,211+63*(f-2.5)));
  data.set([v,v*(f<1.65?.68:1),v*(f<1.65?.48:1),255],p);
 }
 const map=new T.DataTexture(data,n,n);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return map;
}
const iron=0x48515a,deep=0x222a2d,black=0x121a1d,rust=0x93482b,oxide=0x613526,
 edge=0x91816a,paint=0xb89b64,clay=0x674932,moss=0x57702e,leaf=0x89a447;
function sculpture(fine){
 const positions=[],colors=[],uv=[],rand=randomStream(4614),seed=randomStream(62);
 let metalCount=0;
 const tmp=new V(),q=new T.Color(),normal=new V(),delta=new V();
 let transform=tilt;
 // Bake the transformations, contact tones and box-projected UVs into one static buffer.
 function add(g,color){
  const a=g.attributes.position,idx=g.index,n=idx?idx.count:a.count;
  const p=[new V(),new V(),new V()];
  for(let i=0;i<n;i+=3){
   for(let j=0;j<3;j++)p[j].fromBufferAttribute(a,idx?idx.getX(i+j):i+j).applyMatrix4(transform);
   if(p[0].y<0&&p[1].y<0&&p[2].y<0)continue;
   normal.subVectors(p[1],p[0]).cross(delta.subVectors(p[2],p[0])).normalize();
   const up=Math.abs(normal.y)>.65,side=Math.abs(normal.x)>.65;
   q.set(color).multiplyScalar((.94+.11*seed())*(.87+.15*normal.y));
   for(const v of p){
    positions.push(v.x,v.y,v.z);
    const k=.65+.35*T.MathUtils.smoothstep(v.y,0,.75);
    colors.push(q.r*k,q.g*k,q.b*k);
    uv.push((side&&!up?v.z:v.x)*.62,(up?v.z:v.y)*.62);
   }
  }
  g.dispose();
 }
 function box(x,y,z,w,h,d,c,rz=0,ry=0,rx=0){
  add(new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),c);
 }
 function plate(points,z,d,c,b=.055){
  const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:fine&&b>0,bevelThickness:b,bevelSize:b,bevelSegments:1});
  add(g.translate(0,0,z),c);
 }
 function disc(x,y,z,r,d,c,side=false,n=fine?18:10){
  const g=new T.CylinderGeometry(r,r,d,n);
  if(side)g.rotateZ(PI/2);else g.rotateX(PI/2);
  add(g.translate(x,y,z),c);
 }
 function ring(x,y,z,r,h,d,c,side=false,n=fine?24:12){
  const pts=[[r,-d/2],[r,d/2],[h,d/2],[h,-d/2],[r,-d/2]].map(a=>new T.Vector2(...a));
  const g=new T.LatheGeometry(pts,n);
  if(side)g.rotateZ(-PI/2);else g.rotateX(PI/2);
  add(g.translate(x,y,z),c);
 }
 function rock(x,y,z,w,h,d,c,angle=0){
  add(new T.IcosahedronGeometry(1,0).scale(w,h,d).rotateY(angle).translate(x,y,z),c);
 }
 function strand(points,r,c){
  for(let j=1;j<points.length;j++){
   const a=new V(...points[j-1]),b=new V(...points[j]),s=r*(1-(j-1)/points.length);
   const v=tmp.subVectors(b,a),len=v.length(),g=new T.CylinderGeometry(s*.83,s,len+s*.42,fine?6:4);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()));
   add(g.translate(...a.lerp(b,.5).toArray()),c);
  }
 }
 // Asymmetric cast skull, stepped back armour, spine and broken outer cheek.
 plate([[-3.6,-1],[-3.71,2.47],[-2.55,3.85],[1.97,3.85],[3.21,2.56],[3.21,-.65],[1.8,-1.4]],-1.88,3.52,deep,.14);
 plate([[-3.18,-.8],[-3.4,2.08],[-2.15,3.55],[1.8,3.55],[2.86,2.52],[2.9,-.52]],-2.4,.5,iron,.12);
 plate([[-3.74,.2],[-3.87,2.64],[-2.53,4.12],[-.85,4.12],[-.9,3.48],[-2.28,3.25],[-2.96,2.32],[-3.14,.2]],-1.91,3.84,0x796a55,.1);
 plate([[-.6,3.75],[-.44,4.16],[1.87,4.16],[2.98,3.11],[2.46,2.9],[1.6,3.51]],-1.99,3.43,iron,.08);
 box(.64,4.21,-.38,1.82,.12,2.67,oxide);
 box(.64,4.29,-.38,1.62,.1,2.52,black);
 for(let i=0;i<7;i++)box(.64,4.36,-1.45+i*.35,1.59,.13,.145,i===4?rust:0x777666,0,i===4?.18:0,.14);
 for(let i=0;i<4;i++){
  const x=-1.85+i*1.28;
  box(x,1.2,-2.46,.88,3.95,.25,i%2?iron:0x646156);
  box(x,3.18,-2.45,.9,.16,.31,rust);
 }
 // Deep horizontal socket under a split brow. Only the raised optic survives.
 plate([[-3.33,.75],[-3.35,2.54],[-2.47,3.38],[2.33,3.38],[3.07,2.65],[2.88,.58],[.3,.26]],1.6,.36,black);
 plate([[-3.69,2.55],[-2.58,3.93],[-.35,3.91],[-.21,3.1],[-2.29,3.03],[-3.17,2.32]],1.67,.82,rust);
 plate([[-3.68,2.71],[-2.52,4.04],[-.45,4.04],[-.34,3.27],[-2.34,3.19],[-3.19,2.48]],1.77,.84,paint);
 plate([[-.15,3.27],[-.24,4.04],[1.99,4.03],[2.83,3.38],[2.58,3.13],[1.72,3.35],[.57,3.4]],1.52,1.09,0x9b8662);
 box(1.01,3.27,2.44,2.18,.105,.54,rust);
 const ex=1.16,ey=1.94;
 disc(ex,ey,2.01,1.35,.21,oxide);
 ring(ex,ey,2.2,1.3,.99,.48,0x7b7968);
 ring(ex,ey,2.32,1.045,.875,.27,rust);
 disc(ex,ey,2.22,.91,.18,black);
 ring(ex,ey,2.35,.76,.64,.17,iron);
 disc(ex,ey,2.39,.56,.08,0x263636);
 ring(ex,ey,2.45,.49,.35,.10,0x97734a);
 if(fine)for(let i=0;i<12;i++){
  const a=TAU*i/12,x=Math.cos(a),y=Math.sin(a);
  disc(ex+1.16*x,ey+1.16*y,2.466,.081,.086,i%4?deep:rust,false,6);
  box(ex+.8*x,ey+.8*y,2.345,.24,.065,.055,0x635743,a+.52);
 }
 // Crushed blank socket, sheared hinge and a series of bent cooling shutters.
 disc(-1.68,1.8,2,1.12,.28,oxide);
 ring(-1.68,1.8,2.19,1.05,.79,.31,iron);
 disc(-1.68,1.8,2.17,.81,.09,black);
 for(let j=-2;j<=2;j++)box(-1.68,1.8+j*.27,2.33,1.51-.11*Math.abs(j),.129,.23,j===1?rust:0x626058,.15+j*.054);
 plate([[-.74,.05],[-.56,1.26],[-.35,2.3],[-.07,2.42],[.14,.84],[.44,.36]],1.96,.82,0x716d5d);
 // Lower assembly continues through the soil, without a visible bottom plate.
 plate([[-2.94,-1.67],[-3,.14],[-2.21,.61],[.03,.41],[1.53,.53],[2.64,.12],[2.23,-1.63]],1.42,1.25,oxide);
 plate([[-2.8,-1.6],[-2.62,.05],[-1.92,.33],[1.5,.29],[2.43,.03],[2.02,-1.4]],2.58,.35,deep);
 for(let i=-4;i<=4;i++){
  if(i===2)continue;
  const x=i*.44;
  box(x,-.55,3.03,.28,i===3?.9:1.44,.45,i===1?rust:0x91846d,i===3?-.23:.04);
 }
 plate([[1.93,-1.48],[2.14,.03],[2.56,.72],[2.89,.61],[2.82,-.53],[2.5,-1.2]],1.56,1.28,paint);
 disc(2.55,.51,2.61,.39,.52,deep);disc(2.55,.51,2.92,.255,.12,rust,false,8);
 plate([[2.68,.97],[2.81,2.77],[3.28,2.54],[3.34,1.25],[3.06,.72]],1.19,1.16,iron);
 // Open gearbox on the elevated side, with parallel axles.
 function cog(y,z,r,n){
  disc(3.32,y,z,r*.94,.33,black,true);
  ring(3.65,y,z,r*.89,r*.57,.24,0x9b643c,true,16);
  disc(3.69,y,z,r*.31,.44,edge,true,10);disc(3.93,y,z,r*.18,.07,deep,true,6);
  for(let i=0;i<n;i++){
   const a=i*TAU/n;
   box(3.65,y+Math.cos(a)*r*.93,z+Math.sin(a)*r*.93,.24,r*.23,2.9*r/n,i%4?0xa2744b:rust,0,0,a);
   if(i%3===0)box(3.64,y+.4*r*Math.cos(a),z+.4*r*Math.sin(a),.18,.56*r,r*.17,rust,0,0,a);
  }
 }
 box(3.25,1.14,-.06,.23,2.58,3.19,black);
 cog(1.46,.52,.94,15);cog(.56,-.76,.655,12);
 box(3.49,2.61,-.38,.74,.3,3.39,rust);
 box(3.54,2.81,-.45,.83,.18,3.28,0x968872);
 for(const z of [-1.79,1.39])box(3.49,1.1,z,.53,2.95,.21,iron,0,0,z<0?.09:-.07);
 box(3.49,-.28,-.12,.61,.41,3.04,0x695545);
 disc(-3.69,1.69,-.28,1.5,.42,oxide,true);
 disc(-3.98,1.69,-.28,1.26,.35,iron,true);
 disc(-4.2,1.69,-.28,.79,.2,deep,true);
 // Torn paint, chipped brow seams, rusty runoff and exposed conduit.
 if(fine){
  for(const x of [-2.28,-.62,.1,1.93])disc(x,3.68,2.69,.091,.09,deep,false,6);
  for(let i=0;i<45;i++){
   const x=rand()*4.33-2.38,y=3.48+rand()*.47;
   if(x>-.35&&x<-.13)continue;
   const w=.02+rand()**3*.36;
   plate([[x,y],[x+w,y+.03],[x+w*.45,y-.015-rand()*.043],[x-.03,y-.02]],2.664,.008,i%3?oxide:0xe2c182,0);
  }
  for(let i=0;i<3;i++)box(-1.96+.26*i,3.65,2.681,.123,.62,.015,0x534f40,-.32);
  for(let j=0;j<4;j++){
   const x=1.1+j*.29;
   box(x,3.62,2.68,.035,.24+rand()*.25,.028,rust);
  }
  for(let j=0;j<3;j++)strand([[3.41,2.47,-1.39],[3.83,2.19,-1.13],[3.91,1.56,-.99-j*.13],[3.96,.62,-1.42-j*.13],[3.48,-.55,-1.28]],.078,j===1?rust:iron);
  strand([[2.42,-.05,2.83],[2,-.67,3.28],[1.13,-.78,3.54],[.74,-.23,3.17]],.085,black);
 }
 metalCount=positions.length/3;
 // Vegetation follows the plate edges. Each root dives into the next seam.
 function tuft(x,y,z,r){
  for(let i=0;i<7;i++){
   const a=i*2.4,s=r*(.48+.5*rand()),v=new V(Math.cos(a),0,Math.sin(a));
   const g=new T.OctahedronGeometry(1).scale(s*.17,s*.56,s*.054).rotateZ(-.4-i*.12).rotateY(-a);
   add(g.translate(x+v.x*s*.32,y+s*.26,z+v.z*s*.32),i%3?leaf:moss);
  }
 }
 function cushion(x,y,z,s){
  rock(x,y,z,.72*s,.2*s,.53*s,moss,.24);
  if(fine)for(let i=0;i<6;i++){
   const a=i*2.4;
   rock(x+.49*s*Math.cos(a),y+.042,z+.31*s*Math.sin(a),.31*s,.16*s,.26*s,i%3?0x668036:0x779535,a);
  }
 }
 for(const p of [[-1.9,4.12,1.88,1.04],[-1.24,4.1,1.26,1.34],[-1.68,4.12,-.28,1.3],[-.42,4.18,2.07,.78],[1.88,4.08,1.94,.64],[3.46,2.95,-.92,.82],[-1.4,3.07,2.25,.58]])cushion(...p);
 strand([[-1.6,4.19,1],[-1.31,4.23,2.5],[-1,4.01,2.74],[-.91,3.34,2.75],[-1.29,2.99,2.53],[-1.19,2.39,2.48],[-1.76,1.45,2.46],[-1.59,.46,2.39]],.146,0x58462b);
 strand([[-1.18,4.21,2.42],[-2.05,4.19,2.54],[-2.51,3.8,2.73],[-2.72,3.11,2.7],[-2.6,2.33,2.4]],.088,0x493520);
 // Colonies gather on the damp, lower edge of the broken socket.
 for(const [x,y,z,s] of [[-2.52,3.65,2.6,.58],[-2.04,3.92,2.56,.56],[-2.84,3.21,2.55,.44],[-.69,3.17,2.51,.32],[-2.03,1.03,2.45,.54],[-1.21,1.08,2.41,.38],[2.79,.13,2.78,.29]]){
  rock(x,y,z,s,s*.64,s*.45,0x485c2d);
  if(fine)for(let i=0;i<5;i++)rock(x+rand()*s-.5*s,y+rand()*s-.44*s,z+.28*s,s*.36,s*.34,s*.22,i%2?0x718938:0x596b31,i);
 }
 strand([[-2.52,3.73,2.72],[-2.89,3.23,2.73],[-2.91,2.6,2.6],[-2.68,2.24,2.3],[-2.61,1.52,2.24]],.1,0x594326);
 if(fine){
  for(let j=0;j<6;j++){
   const x=-2.8+j*.18,y=3.3+.24*Math.sin(j*.68);
   strand([[x,y,2.71],[x+.04,y-.31,2.72],[x-.06,y-.49-rand()*.57,2.56]],.045,j%2?moss:0x645334);
  }
  for(const p of [[-1.8,4.23,2,.67],[-1.25,4.27,-.21,.74],[3.42,3.01,-1,.39],[-.61,4.29,1.97,.33],[-2.12,1.08,2.56,.38],[-2.44,3.97,2.56,.53]])tuft(...p);
  strand([[-.99,3.73,2.73],[-.57,3.65,2.73],[-.29,3.09,2.69],[-.4,2.55,2.56]],.058,0x745335);
  strand([[1.65,4.17,2.04],[1.86,4.08,2.66],[2.1,3.7,2.7],[1.95,3.36,2.69],[1.61,3.17,2.14]],.073,moss);
  for(let i=0;i<10;i++)rock(-1.46+.53*Math.sin(i*2),1.21+rand()*.25,2.39,.25,.14,.17,clay,i);
 }
 // Earth lies in world-horizontal coordinates, over the sunken cheek and neck.
 transform=new T.Matrix4();
 rock(-.6,-.33,-.15,4.87,.66,3.96,0x372e20);
 rock(-3.04,.01,1.84,1.51,.68,1.3,0x534829);
 rock(-2.77,.19,2.11,1.07,.61,.94,0x536532);
 for(let i=0;i<24;i++){
  const a=i*TAU/24,x=3.94*Math.cos(a)-.37,z=2.89*Math.sin(a)-.36;
  const r=1.12+.25*Math.sin(i*13),h=.57-.19*Math.cos(a)+.2*Math.sin(a*4);
  rock(x,-.12,z,r,h,r*.94,i%3?clay:0x514334,a);
  rock(x,.04,z,r*.78,h*.76,r*.83,i%4?0x526333:0x65583a,a-.3);
 }
 if(fine)for(let i=0;i<64;i++){
  const a=i*2.4,r=.94+rand()*.21,x=Math.cos(a)*4.54*r-.37,z=Math.sin(a)*3.41*r-.36,s=.09+rand()*.23;
  rock(x,.026,z,s*1.3,s,s*.91,i%3?0x847562:oxide,a);
  if(i%3===0)tuft(x,.09,z,.29+rand()*.44);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.userData.metalCount=metalCount;geo.computeVertexNormals();geo.computeBoundingSphere();
 return geo;
}
// Convex cross-section of the metal at walking height, expanded by the camera radius.
function perimeter(geo){
 const points=[],a=new V(),b=new V(),pos=geo.attributes.position;
 const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);
 // Clip long wall edges too, including triangles with both ends outside the band.
 for(let i=0;i<geo.userData.metalCount;i++){
  a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i%3===2?i-2:i+1);
  if(a.y>=.2&&a.y<=1.48)points.push({x:a.x,z:a.z});
  for(const h of [.2,1.48])if((a.y-h)*(b.y-h)<0){
   const u=(h-a.y)/(b.y-a.y);
   points.push({x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u});
  }
 }
 points.sort((a,b)=>a.x-b.x||a.z-b.z);
 function chain(arr){
  const h=[];
  for(const p of arr){
   while(h.length>1&&cross(h[h.length-2],h[h.length-1],p)<=0)h.pop();
   h.push(p);
  }
  h.pop();return h;
 }
 const hull=chain(points).concat(chain(points.reverse()));
 return hull.map((p,i)=>{
  const b=hull[(i+1)%hull.length],x=b.z-p.z,z=p.x-b.x;
  return {x,z,d:x*p.x+z*p.z+.22*Math.hypot(x,z)};
 });
}
export function createForestRelic(parent){
 const root=new T.Group();root.name='forest_relic';root.rotation.y=yaw;root.visible=false;parent.add(root);
 let core,site,body,lens,near,far,edges,active=false;
 const cos=Math.cos(yaw),sin=Math.sin(yaw);
 function init(){
  far=sculpture(false);
  edges=perimeter(far);
  body=new T.Mesh(far,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,metalness:.13,map:patina()}));
  body.receiveShadow=true;
  lens=new T.Mesh(new T.CircleGeometry(.346,16).translate(1.16,1.94,2.47).applyMatrix4(tilt),new T.MeshBasicMaterial({color:0xd59856}));
  root.add(body,lens);
  // Make approaching the ruin cheap on browsers with idle scheduling.
  if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{near??=sculpture(true);});
 }
 function sync(c){
  if(core!==c){
   core=c;site=c.territory?c.territory.legacy.landmarks.forestRelic:forestSite(c);
   if(site)root.position.set(site.x,0,site.z);
  }
  active=!!site&&!footprint.some(([i,j])=>sq(i,j)<=36&&c.grid[c.idx(site.x+i,site.z+j)]);
  if(active&&!body)init();
  root.visible=active;
 }
 function update(camera,detail,t){
  if(!active)return;
  const d=camera.position.distanceToSquared(root.position);
  root.visible=d<112*112;
  if(!root.visible)return;
  const limit=(detail<.5?14:detail<1?19:24)+(body.geometry===near?2:0);
  body.geometry=d<limit*limit?(near??=sculpture(true)):far;
  const pulse=Math.max(0,Math.sin(t*.71))**12;
  lens.material.color.setHex(0xcf8d46).multiplyScalar(.085+.38*pulse);
 }
 function blocks(x,z){
  if(!active)return false;
  x-=site.x;z-=site.z;
  if(x*x+z*z>49)return false;
  const u=cos*x-sin*z,v=sin*x+cos*z;
  for(const e of edges)if(e.x*u+e.z*v>e.d)return false;
  return true;
 }
 function clears(x,z,tree){
  if(!active)return false;
  x-=site.x;z-=site.z;
  if(sq(x,z)>144)return false;
  const u=cos*x-sin*z,v=sin*x+cos*z;
  return tree?sq(u/6.35,(v-1.3)/6.65)<1||v>3&&v<10&&Math.abs(u)<3||u>3&&u<8&&v>0&&v<6:sq(u/4.7,v/3.5)<1;
 }
 return {sync,update,blocks,clears};
}
