// Route planning is local game data only. The GPS never drives the vehicle.
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function planRaptorRoute(world,ground,from,to,allWheel){
 const {idx,coords,W,H}=world,n=W*H;
 const start=idx(Math.round(from.x),Math.round(from.z)),goal=idx(Math.round(to.x),Math.round(to.z));
 if(start<0||goal<0)return [];
 const gridCost=new Float32Array(n),prev=new Int32Array(n).fill(-1),dist=new Float32Array(n).fill(Infinity);
 function cost(i){
  if(i<0)return -1;
  if(!gridCost[i]){
   const q=coords(i),p=ground.sample(q.x,q.z);
   // This is a navigational recommendation, not an invisible movement rule.
   gridCost[i]=p.blocked||p.depth>(allWheel?.85:.39)||p.rock>(allWheel?.33:.18)?-1:
    p.depth?3.4:world.publicRoads.mask[i]?1:1.32+(p.mud??0)*.62;
  }
  return gridCost[i];
 }
 if(cost(goal)<0)return [];
 const heap=[];
 function push(item){let i=heap.length;heap.push(item);while(i){const j=(i-1)>>1;if(heap[j].f<=item.f)break;heap[i]=heap[j];i=j;}heap[i]=item;}
 function pop(){const q=heap[0],tail=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=tail.f)break;heap[i]=heap[j];i=j;}heap[i]=tail;}return q;}
 dist[start]=0;push({i:start,g:0,f:0});
 while(heap.length){
  const {i,g}=pop();if(g!==dist[i])continue;
  if(i===goal){
   const result=[];for(let j=i;j!==-1;j=prev[j])result.push(coords(j));
   result.reverse();result[0]=from;result.push(to);return result;
  }
  const q=coords(i);
  for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]){
   const next=idx(q.x+dx,q.z+dz),factor=cost(next);if(factor<0)continue;
   if(dx&&dz&&(cost(idx(q.x+dx,q.z))<0||cost(idx(q.x,q.z+dz))<0))continue;
   const d=Math.fround(g+factor*(dx&&dz?Math.SQRT2:1));if(d>=dist[next])continue;
   prev[next]=i;dist[next]=d;push({i:next,g:d,f:d+gap({x:q.x+dx,z:q.z+dz},to)});
  }
 }
 return [];
}
export function routeProgress(route,pose,from=0,to=route.length){
 let index=Math.min(from,Math.max(0,route.length-1)),distance=Infinity;
 for(let i=from;i<Math.min(route.length,to);i++){const d=gap(route[i],pose);if(d<distance){index=i;distance=d;}}
 const point=route[Math.min(index+3,route.length-1)]??null;
 return {index,distance,point};
}
export function drawRaptorScreen(ctx,width,height,{world,route=[],pose,title='',target=null,kph=0,allWheel=false,arrived=false}){
 const w=width,h=height,ratio=w/512;
 ctx.fillStyle='#091421';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#162b3b';ctx.fillRect(0,0,w,59*ratio);
 ctx.fillStyle='#f4f6f0';ctx.font='bold '+28*ratio+'px system-ui';
 ctx.fillText(title||'NAVEGAÇÃO',22*ratio,38*ratio,w-40*ratio);
 const top=59*ratio, bottom=h-42*ratio;
 ctx.save();ctx.beginPath();ctx.rect(0,top,w,bottom-top);ctx.clip();
 if(pose&&world){
  const cx=w*.51,cy=(top+bottom)*.5+17*ratio,zoom=(target?11.0:9.5)*ratio;
  const sn=Math.sin(pose.yaw),cs=Math.cos(pose.yaw);
  const project=(p)=>[cx+((p.z-pose.z)*sn-(p.x-pose.x)*cs)*zoom,cy-((p.x-pose.x)*sn+(p.z-pose.z)*cs)*zoom];
  const a=Math.max(0,Math.floor(pose.x-34)),b=Math.min(world.W-1,Math.ceil(pose.x+34));
  const c=Math.max(0,Math.floor(pose.z-34)),d=Math.min(world.H-1,Math.ceil(pose.z+34));
  if(world.water){
   ctx.fillStyle='#1d455a';ctx.save();
   ctx.translate(cx,cy);ctx.rotate(Math.PI+pose.yaw);ctx.scale(zoom,zoom);ctx.translate(-pose.x,-pose.z);
   for(let z=c;z<=d;z++)for(let x=a;x<=b;x++){const i=world.idx(x,z);if(world.waterAt(i))ctx.fillRect(x-.5,z-.5,1.02,1.02);}
   ctx.restore();
  }
  for(const i of world.publicRoads.spine){
   const p=world.coords(i);if(p.x<a||p.x>b||p.z<c||p.z>d)continue;
   const [x,y]=project(p);ctx.fillStyle='#61717b';ctx.beginPath();ctx.arc(x,y,zoom*.57,0,Math.PI*2);ctx.fill();
  }
  if(route.length){
   const {index}=routeProgress(route,pose);
   ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(cx,cy);
   for(let i=index;i<route.length;i++){const [x,y]=project(route[i]);ctx.lineTo(x,y);}
   ctx.strokeStyle='#102b3a';ctx.lineWidth=11*ratio;ctx.stroke();ctx.strokeStyle='#39d4ff';ctx.lineWidth=6*ratio;ctx.stroke();
  }
  if(target){
   const [sx,sy]=project(target),x=clamp(sx,28*ratio,w-28*ratio),y=clamp(sy,top+24*ratio,bottom-16*ratio);
   ctx.fillStyle='#ffc06c';ctx.beginPath();ctx.arc(x,y,10*ratio,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#fff';ctx.strokeStyle='#07121b';ctx.lineWidth=2*ratio;ctx.beginPath();
  ctx.moveTo(cx,cy-17*ratio);ctx.lineTo(cx-13*ratio,cy+11*ratio);
  ctx.lineTo(cx,cy+6*ratio);ctx.lineTo(cx+13*ratio,cy+11*ratio);ctx.closePath();ctx.fill();ctx.stroke();
 }
 ctx.restore();
 ctx.fillStyle='#132538';ctx.fillRect(0,bottom,w,h-bottom);ctx.font='bold '+23*ratio+'px system-ui';
 ctx.fillStyle='#e6f0f4';ctx.fillText(Math.round(kph)+' km/h',19*ratio,h-13*ratio);
 let footer=arrived?'Você chegou':target?(route.length?'Rota ativa':'Sem rota por aqui'):'Escolha um destino';
 ctx.fillStyle='#87dff2';ctx.fillText(footer,143*ratio,h-13*ratio,233*ratio);
 ctx.fillStyle=allWheel?'#ffbf73':'#d2e4f3';ctx.fillText(allWheel?'4x4':'4x2',423*ratio,h-13*ratio);
}
