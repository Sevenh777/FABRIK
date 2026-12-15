// Isolated synthetic production load; never used by the normal game.
export function makeBenchmarkFactory(createCore,target){
 const originalRandom=Math.random;let seed=20261215;let c;try{Math.random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};c=createCore({size:64,sandbox:true,empty:true});}finally{Math.random=originalRandom;}const jobs=[],types=['furnace','assembler','saw','crusher','rolling','drawing','forming','blast','steelworks'];
 // Spread the same mix of production lines around the center, with real belt transport.
 const rows=[];for(let z=2;z<62;z++)for(let x=1;x<62;x+=5)rows.push({x,z});
 rows.sort((a,b)=>Math.hypot(a.x+2-31.5,a.z-31.5)-Math.hypot(b.x+2-31.5,b.z-31.5)||a.z-b.z||a.x-b.x);
 let built=c.snapshots().structures,seq=0;
 for(const {x,z} of rows){
  if(built+5>target)break;
  const type=types[seq%types.length],recipe=c.recipes[type][0];
  const plan=[[type,x],['belt',x+1],['belt',x+2],['belt',x+3],['storage',x+4]];
  if(!plan.every(([k,px])=>c.plan(k,px,z,0).ok))continue;
  for(const [k,px] of plan){const r=c.build(k,px,z,0);if(!r.ok)throw Error(r.reason);built++;}
  jobs.push({machine:c.grid[c.idx(x,z)],storage:c.grid[c.idx(x+4,z)],inputs:c.R[recipe][0]});seq++;
 }
 // Fill remaining cells for dense cases; use simple machines/belts, not fake meshes.
 const cells=Array.from({length:c.W*c.H},(_,i)=>c.coords(i)).sort((a,b)=>Math.hypot(a.x-31.5,a.z-31.5)-Math.hypot(b.x-31.5,b.z-31.5)||a.z-b.z||a.x-b.x);
 for(const {x,z} of cells){if(built>=target)break;if(c.build('belt',x,z,0).ok)built++;}
 function supply(){
  for(const j of jobs){for(const [k,n] of Object.entries(j.inputs))j.machine.buf[k]=Math.max(n*3,12);j.machine.buf.coal=Math.max((j.inputs.coal||0)+8,12);for(const k of Object.keys(j.storage.stock))j.storage.stock[k]=0;}
 }
 supply();return {core:c,supply,built,lines:jobs.length};
}
export function summarizeBenchmark(samples){
 const n=samples.length;if(!n)return null;
 const ms=samples.map(s=>s.ms).sort((a,b)=>a-b),sum=ms.reduce((a,b)=>a+b,0),worst=ms.slice(-Math.max(1,Math.ceil(n*.01)));
 const mean=k=>samples.reduce((a,s)=>a+s[k],0)/n;
 return {frames:n,fps:1000*n/sum,min:1000/ms[n-1],low:1000/(worst.reduce((a,b)=>a+b,0)/worst.length),ms:sum/n,p95:ms[Math.ceil(n*.95)-1],triangles:Math.round(mean('triangles')),calls:Math.round(mean('calls')),particles:Math.round(mean('particles'))};
}
