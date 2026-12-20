export const WEATHER_KEY='fabrik.agro.visual-weather.v1';
export const WEATHER_OPTIONS={auto:'Automático',clear:'Aberto',cloudy:'Nublado',rain:'Chuva',storm:'Tempestade'};
const phases=[['clear',90],['cloudy',55],['rain',65],['storm',35],['cloudy',45]];
const full=phases.reduce((n,[,d])=>n+d,0);
export const WEATHER_LOOK={
 clear:{sky:0xa5bfcc,fog:.0065,sun:2.3,hemi:2.5,rain:0},
 cloudy:{sky:0x9aa5af,fog:.009,sun:1.36,hemi:2.25,rain:0},
 rain:{sky:0x7b8b95,fog:.015,sun:.76,hemi:1.86,rain:.62},
 storm:{sky:0x556676,fog:.021,sun:.52,hemi:1.48,rain:1},
};
export const weatherChoice=value=>typeof value==='string'&&Object.hasOwn(WEATHER_OPTIONS,value)?value:'auto';
export function autoWeather(t){
 let elapsed=(Math.max(0,Number.isFinite(t)?t:0)%full);
 for(const [kind,d] of phases){if(elapsed<d)return kind;elapsed-=d;}
 return 'clear';
}
export function createWeather(mode){
 let setting=weatherChoice(mode),t=0,stormTime=0,intensity=0;
 return {
  choose(next){setting=weatherChoice(next);},
  tick(dt,reducedMotion=false){
   const step=Number.isFinite(dt)?Math.max(0,Math.min(dt,1)):0;
   t+=step;const kind=setting==='auto'?autoWeather(t):setting;
   const target=WEATHER_LOOK[kind];
   stormTime=kind==='storm'?stormTime+step:0;
   intensity+=(target.rain-intensity)*(1-Math.exp(-step*1.33));
   const pulse=stormTime%13.3-7.6;
   // A single soft change in light, never a white overlay or rapid flashing.
   const glow=!reducedMotion&&kind==='storm'&&pulse>0&&pulse<.54?Math.sin(Math.PI*pulse/.54)*.52:0;
   return {kind,target,intensity,glow};
  },
  get setting(){return setting;}
 };
}
