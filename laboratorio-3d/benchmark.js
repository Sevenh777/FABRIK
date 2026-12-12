export class Benchmark{
  constructor(){this.frames=[];this.active=null;}
  reset(){this.frames=[];this.active=null;}
  start(now,config){this.frames=[];this.active={start:now,frames:[],config};}
  add(now,dt){
    if(!Number.isFinite(dt)||dt<=0)return null;
    this.frames.push({now,dt});while(this.frames.length&&now-this.frames[0].now>1000)this.frames.shift();
    if(!this.active)return null;
    this.active.frames.push(dt);
    if(now-this.active.start<12000)return null;
    const a=this.active;this.active=null;return {...a.config,...stats(a.frames),duration:(now-a.start)/1000};
  }
  live(){return stats(this.frames.map(x=>x.dt));}
}
function stats(frames){
  if(!frames.length)return {fps:0,ms:0,p95:0,low1:0,count:0};
  const s=frames.slice().sort((a,b)=>a-b),mean=frames.reduce((a,b)=>a+b,0)/frames.length;
  const slow=s.slice(-Math.max(1,Math.ceil(s.length*.01)));
  const median=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2;\n  const p95=s[Math.max(0,Math.ceil(s.length*.95)-1)];\n  return {fps:1000/mean,ms:mean,median,p95,low1:1000/(slow.reduce((a,b)=>a+b,0)/slow.length),count:frames.length,under10:frames.filter(x=>x<10).length,from10to12:frames.filter(x=>x>=10&&x<12).length,from12to17:frames.filter(x=>x>=12&&x<17).length,over17:frames.filter(x=>x>=17).length};
}
