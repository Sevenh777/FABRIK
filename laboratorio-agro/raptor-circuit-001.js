const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const smooth=x=>{const a=clamp(x);return a*a*(3-2*a);};
const layout=[[0,-1],[0,12],[-2,18],[-2,29],[2,37],[9,42],[20,41],[27,34],[29,23],[29,13],[25,6],[19,4],[12,5],[6,8],[0,12]];
// A pista do looping tem entrada e saída paralelas, sem cruzar a própria faixa.
const loopU=18,loopV=25,loopShift=4.15,loopRadius=4.25;
const loopLanes=[[[16,4.35],[18,10],[18,29]],[[22.15,28],[22.15,11],[25,6]]];
const loopLane=(u,v)=>loopLanes.some(l=>l.slice(1).some((b,i)=>segmentDistance(u,v,l[i],b)<1.85));
export function raptorLoopGate(r,x,z,nx,nz,yaw){
 if(!r)return null;
 const [u0,v0]=local(r,x,z),[u1,v1]=local(r,nx,nz);
 const forward=Math.atan2(r.dx,r.dz);
 if(v0<=loopV&&v1>loopV){
  const u=u0+(u1-u0)*(loopV-v0)/(v1-v0),offset=u-loopU;
  if(Math.abs(offset)<1.85){
   return Math.abs(offset)<.83&&Math.cos(yaw-forward)>.94
    ?{course:r,yaw:forward,offset}:{blocked:true};
  }
 }
 return null;
}
// Low portion of the deck, visible and solid when approached by the wrong side.
export function raptorLoopDeck(r,x,z,maxY=Infinity){
 if(!r)return null;
 const [u,v]=local(r,x,z),t=(v-loopV)/loopRadius;
 if(Math.abs(t)>=1)return null;
 const a=Math.asin(t);let highest=null;
 for(const angle of a>=0?[a]:[2*Math.PI+a]){
  const p=raptorLoopPoint(r,angle);
  if(Math.abs(u-p.u)<1.35&&p.y<maxY&&(!highest||p.y>highest.y))highest=p;
 }
 return highest;
}
export function raptorLoopPoint(r,angle,edge=0){
 const t=angle/(Math.PI*2),u=loopU+loopShift*t+edge,v=loopV+loopRadius*Math.sin(angle);
 return {...circuitToWorld(r,u,v),y:loopRadius*(1-Math.cos(angle))*(r.scale??1),u,v};
}
// Distance to the next dirt ramp under the forward path, excluding banks and bumps.
export function raptorRampAhead(r,x,z,yaw,range){
 if(!r)return Infinity;
 const [u,v]=local(r,x,z);
 if(u< -5-range||u>32+range||v< -3-range||v>45+range)return Infinity;
 const scale=r.scale??1,fx=Math.sin(yaw),fz=Math.cos(yaw);
 const du=(fx*r.dz-fz*r.dx)*(r.mirror??1)/scale,dv=(fx*r.dx+fz*r.dz)/scale;
 for(let d=0;d<=range;d+=1.25)if(features(u+du*d,v+dv*d).jump>.09)return d;
 return Infinity;
}
export const raptorLoopRunup=r=>r?circuitToWorld(r,loopU,7):null;
export const RAPTOR_LOOP_RADIUS=loopRadius;

export const COURSE_SIZE=Object.freeze({width:36,depth:47,minimumFromFarm:58});
export const circuitToWorld=(r,u,v)=>{
 const s=r.mirror??1,k=r.scale??1;return {x:r.x+(r.dx*v+r.dz*u*s)*k,z:r.z+(r.dz*v-r.dx*u*s)*k};
};
function local(r,x,z){const k=r.scale??1;return [((x-r.x)*r.dz-(z-r.z)*r.dx)*(r.mirror??1)/k,((x-r.x)*r.dx+(z-r.z)*r.dz)/k];}
function segmentDistance(u,v,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((u-a[0])*dx+(v-a[1])*dz)/(dx*dx+dz*dz));
 return Math.hypot(u-a[0]-dx*t,v-a[1]-dz*t);
}
function ribbon(u,v){
 let d=Infinity;
 for(let i=1;i<layout.length;i++)d=Math.min(d,segmentDistance(u,v,layout[i-1],layout[i]));
 return d;
}
const lateral=(u,center,flat,edge)=>1-smooth((Math.abs(u-center)-flat)/edge);
const crest=(v,start,peak,end)=>v<=start||v>=end?0:v<peak?smooth((v-start)/(peak-start)):1-smooth((v-peak)/(end-peak));
// Positive slope on the takeoff face and a separate downhill face past the lip.
const ramps=[
 {u:0,start:4,tip:8.1,end:11.8,h:1.11,w:1.03,edge:1.02,axis:'v',sign:1},
 {u:-2,start:20.3,tip:24.7,end:29,h:.82,w:1.06,edge:1.06,axis:'v',sign:1},
 {u:29,start:-22.2,tip:-17.9,end:-13.1,h:.98,w:.97,edge:1.08,axis:'v',sign:-1},
 {u:41.6,start:8.8,tip:13,end:16.6,h:.69,w:.80,edge:1.17,axis:'u',sign:1},
 {u:25.45,start:35,tip:37.7,end:40,h:.93,w:.85,edge:1.38,axis:'v',sign:1}
];
function rampCoords(m,u,v){return m.axis==='u'?[u*m.sign,v]:[v*m.sign,u];}
function lipProfile(t){
 // Match zero grade at entry, then keep a modest incline all the way to the lip.
 return t*(t*(2.63-1.63*t));
}
function rampHeight(m,u,v){
 const across=m.axis==='u',d=(across?u:v)*m.sign,w=across?v:u;
 if(d<=m.start||d>=m.end)return 0;
 const h=d<=m.tip?lipProfile((d-m.start)/(m.tip-m.start)):(1-(d-m.tip)/(m.end-m.tip))**1.6;
 return h*m.h*lateral(w,m.u,m.w,m.edge);
}
export function raptorRampLip(r,x,z,nx,nz){
 if(!r)return 0;
 const [u0,v0]=local(r,x,z),[u1,v1]=local(r,nx,nz);
 const travel=Math.hypot(u1-u0,v1-v0);
 if(travel<.0001)return 0;
 for(const m of ramps){
  const [a]=rampCoords(m,u0,v0),[b,w]=rampCoords(m,u1,v1);
  const alignment=(b-a)/travel;
  if(a<m.tip-.18&&b>=m.tip-.18&&alignment>.78&&Math.abs(w-m.u)<m.w+.14){
   return .37*m.h*lateral(w,m.u,m.w,m.edge)*alignment/((m.tip-m.start)*(r.scale??1));
  }
 }
 return 0;
}
function features(u,v){
 const first=rampHeight(ramps[0],u,v),second=rampHeight(ramps[1],u,v),third=rampHeight(ramps[2],u,v);
 // Sustained side slope: two tires are higher across a full straight.
 const bank=(v>=22.2&&v<=32.5)?crest(v,22.2,27.5,32.5)*lateral(u,28.05,1.10,1.32):0;
 const crossSlope=bank*clamp((u-25.9)/4.4)*1.26;
 const row= v>29&&v<34&&Math.abs(u+2)<2.0 ? lateral(u,-2,.55,1.36)*
  (.5-.5*Math.cos((v-29)*Math.PI*1.48))*.23*Math.sin((v-29)*Math.PI/5)**2:0;
 // Two offset rock-like obstacles load one side of the suspension at a time.
 const rockA=Math.max(0,1-Math.hypot((u-28.35)/.61,(v-13)/.72))*.244;
 const rockB=Math.max(0,1-Math.hypot((u-29.68)/.66,(v-11.7)/.71))*.32;
 const spur=rampHeight(ramps[3],u,v),kicker=rampHeight(ramps[4],u,v);
 const bumps= v>32&&v<37 ? lateral(u,28.35,.38,1.50)*(.5-.5*Math.cos((v-32)*Math.PI*1.75))*.41*Math.sin((v-32)*Math.PI/5)**2:0;
 const boulder=Math.max(0,1-Math.hypot((u-5.6)/.78,(v-39.5)/.74))*.27;
 const jump=first+second+third+spur+kicker,cross=crossSlope,ripple=row+bumps,rock=rockA+rockB+boulder;
 return {height:jump+cross+ripple+rock,jump,cross,ripple,rock};
}
const pad=(()=>{
 const a=[];for(let v=-1;v<=44;v++)for(let u=-5;u<=32;u++){
  const f=features(u,v);if(ribbon(u,v)<2.28||f.height>.008||loopLane(u,v)||u>=16&&u<=24&&v>=19&&v<=31)a.push([u,v,Math.max(f.height,u>=16&&u<=24&&v>=19&&v<=31?.1:0)]);
 }return a.sort((a,b)=>b[2]-a[2]);
})();
export function findRaptorCircuit(w,spawn,free=()=>true){
 // Clearance checks the driven corridors, leaving the islands between them untouched.
 const road=new Set(w.publicRoads.spine),candidates=[];
 for(const i of road){
  const d=w.coords(i),distance=Math.hypot(d.x-spawn.x,d.z-spawn.z);
  if(distance<COURSE_SIZE.minimumFromFarm||distance>145||(w.publicRoads.sites??[]).some(p=>Math.hypot(p.x-d.x,p.z-d.z)<10))continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(road.has(w.idx(d.x+dx,d.z+dz)))continue;
   for(const mirror of [1,-1]){
    const r={x:d.x+dx*2,z:d.z+dz*2,dx,dz,mirror,distance};
    const corners=[circuitToWorld(r,-5,-1),circuitToWorld(r,32,44)];
    if(corners.some(p=>p.x<2||p.z<2||p.x>w.W-3||p.z>w.H-3))continue;
    const edge=Math.min(...corners.flatMap(p=>[p.x,p.z,w.W-1-p.x,w.H-1-p.z]));
    candidates.push({...r,edge});
   }
  }
 }
 candidates.sort((a,b)=>(a.edge*.83+a.distance*.27)-(b.edge*.83+b.distance*.27)||a.x-b.x||a.z-b.z);
 const field=[];
 for(let z=4;z<w.H-4;z+=2)for(let x=4;x<w.W-4;x+=2){
  const distance=Math.hypot(x-spawn.x,z-spawn.z);if(distance<58)continue;
  const nearbyRoad=(w.publicRoads.spine??[]).some(i=>{const q=w.coords(i);return Math.abs(q.x-x)<=14&&Math.abs(q.z-z)<=14;});
  if(!nearbyRoad)continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])for(const mirror of [1,-1]){
   const r={x,z,dx,dz,mirror,distance};
   const corners=[circuitToWorld(r,-5,-1),circuitToWorld(r,32,44)];
   if(corners.some(p=>p.x<3||p.z<3||p.x>w.W-4||p.z>w.H-4))continue;
   const edge=Math.min(...corners.flatMap(p=>[p.x,p.z,w.W-1-p.x,w.H-1-p.z]));
   field.push({...r,edge});
  }
 }
 field.sort((a,b)=>(a.edge*.86+a.distance*.23)-(b.edge*.86+b.distance*.23)||a.x-b.x||a.z-b.z);
 for(const scale of [1,.88])for(const base of [...candidates,...field]){
  const r={...base,scale};
  let good=true;
  for(const [u,v,h] of pad){
   const raw=circuitToWorld(r,u,v),q={x:Math.round(raw.x),z:Math.round(raw.z)},i=w.idx(q.x,q.z);
   if(i<0||Math.hypot(q.x-spawn.x,q.z-spawn.z)<43||w.waterAt(i)||w.grid[i]||w.land[i]!=null||w.publicRoads.buildings[i]||
    h>.035&&w.publicRoads.mask[i]||w.protectedCells.has(i)||!free(i,q.x,q.z)){good=false;break;}
  }
  if(good)return {...r,entry:circuitToWorld(r,0,1),path:layout.map(([u,v])=>circuitToWorld(r,u,v))};
 }
 return null;
}
export function circuitAt(r,x,z){
 if(!r)return {height:0,track:false,ramp:false};
 const [u,v]=local(r,x,z);
 if(u< -5||u>32||v< -2.35||v>45)return {height:0,track:false,ramp:false};
 const {height,jump,cross,ripple,rock}=features(u,v);
 return {height,track:ribbon(u,v)<1.84||height>.008||loopLane(u,v)||u>=16&&u<=24&&v>=19&&v<=31,ramp:height>.055,jump,cross,ripple,rock};
}
