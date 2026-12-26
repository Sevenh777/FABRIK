const DURATION={clear:[48,103],cloudy:[27,66],rain:[32,73],storm:[21,43]};
// A sky tends to build up and clear gradually. No timetable or fixed rotation.
const INITIAL=[['clear',.50],['cloudy',.34],['rain',.14],['storm',.02]];
const NEXT={
 clear:[['cloudy',1]],
 cloudy:[['clear',.38],['rain',.56],['storm',.06]],
 rain:[['cloudy',.82],['storm',.18]],
 storm:[['rain',.74],['cloudy',.26]],
};
export const WEATHER_LOOK={
 clear:{sky:0xa5bfcc,fog:.0065,sun:2.3,hemi:2.5,rain:0},
 cloudy:{sky:0x9aa5af,fog:.009,sun:1.36,hemi:2.25,rain:0},
 rain:{sky:0x7b8b95,fog:.015,sun:.76,hemi:1.86,rain:.62},
 storm:{sky:0x556676,fog:.021,sun:.52,hemi:1.48,rain:1},
};
const valid=s=>s?.version===1&&Object.hasOwn(DURATION,s.kind)&&
 Number.isFinite(s.remaining)&&s.remaining>0&&s.remaining<=DURATION[s.kind][1];
const between=(a,b,n)=>a+(b-a)*n;
export function createWeather(saved=null,random=Math.random){
 function draw(weights){
  let roll=random();
  for(const [kind,weight] of weights){if(roll<weight)return kind;roll-=weight;}
  return weights.at(-1)[0];
 }
 const duration=k=>between(...DURATION[k],random());
 const keep=valid(saved);
 let kind=keep?saved.kind:draw(INITIAL),remaining=keep?saved.remaining:duration(kind);
 let stormTime=0,intensity=0;
 return {
  snapshot:()=>({version:1,kind,remaining}),
  tick(dt,reducedMotion=false){
   const step=Number.isFinite(dt)?Math.max(0,Math.min(dt,1)):0;
   remaining-=step;
   if(remaining<=0){
    kind=draw(NEXT[kind]);remaining+=duration(kind);stormTime=0;
   }
   const target=WEATHER_LOOK[kind];
   stormTime=kind==='storm'?stormTime+step:0;
   intensity+=(target.rain-intensity)*(1-Math.exp(-step*1.33));
   const pulse=stormTime%13.3-7.6;
   // A single soft change in light, never a white overlay or rapid flashing.
   const glow=!reducedMotion&&kind==='storm'&&pulse>0&&pulse<.54?Math.sin(Math.PI*pulse/.54)*.52:0;
   return {kind,target,intensity,glow};
  }
 };
}
