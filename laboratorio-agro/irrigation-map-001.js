import {cropTicks} from './crop-stages-001.js?v=003';
import {riverLevel} from './river-trial-001.js?v=002';

const PULSE=8,MAX=35;
const DIR=[[1,0],[-1,0],[0,1],[0,-1]];
const OFFSETS=[...DIR, [2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,1],[1,-1],[-1,-1]];
const encode=a=>Array.from(a,n=>n.toString(36)).join('');
const decode=s=>Uint8Array.from(s,c=>parseInt(c,36));
const key=p=>p.id;
export function createMapIrrigation(world,water,height,raw){
 const plots=new Map(),saved=new Map((Array.isArray(raw)?raw:[]).slice(0,world.W*world.H).filter(a=>Array.isArray(a)&&a.length===5).map(a=>[a[0],a]));
 function sample(x,z){
  if(water.depth(x,z)>.055)return 2;
  // Water uses an actual opening. A raised bank between the water and
  // the crop stops moisture; wetting is limited to two adjoining cells.
  const cap=riverLevel(world,x,z)+.27,wet=water.active();
  if(height(x,z)>cap||!wet.size)return 0;
  for(const [u,v] of OFFSETS){
   const sx=x+u,sz=z+v;
   if(!wet.has(world.idx(sx,sz))||Math.abs(height(x,z)-riverLevel(world,sx,sz))>.37)continue;
   if(!u||!v){
    if(height(x+u*.5,z+v*.5)<=cap&&height(sx-Math.sign(u)*.5,sz-Math.sign(v)*.5)<=cap)return 1;
   }else if((height(x+u,z)<=cap&&height(x+u*.5,z)<=cap&&height(x+u,z+v*.5)<=cap)||
            (height(x,z+v)<=cap&&height(x,z+v*.5)<=cap&&height(x+u*.5,z+v)<=cap))return 1;
  }
  return 0;
 }
 let revision=-1;
 const seen=new Uint8Array(world.W*world.H);
 function condition(x,z){
  const id=world.idx(x,z);if(id<0)return 0;
  if(revision!==water.revision){revision=water.revision;seen.fill(0);}
  if(!seen[id])seen[id]=sample(x,z)+1;
  return seen[id]-1;
 }
 function track(p){
  let a=plots.get(key(p));
  if(a?.start===p.plantedAt)return a;
  const row=saved.get(key(p));saved.delete(key(p));
  const ok=row&&row[1]===p.plantedAt&&Number.isInteger(row[2])&&row[2]>=0&&row[2]<=MAX&&
   [row[3],row[4]].every(s=>typeof s==='string'&&s.length===p.cover.length&&/^[0-9a-z]+$/.test(s)&&[...s].every(c=>parseInt(c,36)<=row[2]));
  a={start:p.plantedAt,samples:ok?row[2]:0,wet:ok?decode(row[3]):new Uint8Array(p.cover.length),flood:ok?decode(row[4]):new Uint8Array(p.cover.length)};
  plots.set(key(p),a);return a;
 }
 return {condition,
  tick(farm,clock){
   if(clock%PULSE)return;
   const fields=farm.list(),live=new Set();
   for(const p of fields)if(p.plantedAt!==null){
    live.add(p.id);
    if(farm.stage(p)==='ripe')continue;
    if(!water.active().size&&!plots.has(p.id)&&!saved.has(p.id))continue;
    const a=track(p);
    a.samples=Math.min(MAX,Math.max(a.samples+1,Math.floor((clock-p.plantedAt)/PULSE)));
    for(let j=0;j<p.cover.length;j++){
     if(p.cover[j]!=='2')continue;
     const c=condition(p.x+j%p.width,p.z+Math.floor(j/p.width));
     if(c===1)a.wet[j]=Math.min(MAX,a.wet[j]+1);
     if(c===2)a.flood[j]=Math.min(MAX,a.flood[j]+1);
    }
   }
   for(const id of plots.keys())if(!live.has(id))plots.delete(id);
   for(const id of saved.keys())if(!live.has(id))saved.delete(id);
  },
  yieldQuarter(p,j){
   const a=track(p),total=Math.max(a.samples,Math.floor(Math.min(cropTicks(p),world.getClock()-p.plantedAt)/PULSE));
   if(a.flood[j]>=2&&a.flood[j]*4>=total)return 2;
   if(a.wet[j]>=3&&a.wet[j]*3>=total)return 5;
   return 4;
  },
  summary(p){
   let wet=0,flood=0;for(let j=0;j<p.cover.length;j++){
    if(p.cover[j]==='.')continue;
    const c=condition(p.x+j%p.width,p.z+Math.floor(j/p.width));
    if(c===1)wet++;else if(c===2)flood++;
   }
   return {wet,flood};
  },
  snapshot(farm){
   const out=[];for(const p of farm.list()){
    if(p.plantedAt===null)continue;
    const a=plots.get(p.id);
    if(a?.start===p.plantedAt){if(a.wet.some(Boolean)||a.flood.some(Boolean))out.push([p.id,a.start,a.samples,encode(a.wet),encode(a.flood)]);}
    else if(saved.has(p.id))out.push(saved.get(p.id));
   }
   return out;
  }};
}
