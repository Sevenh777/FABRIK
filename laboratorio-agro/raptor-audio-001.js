import {raptorKmh,RAPTOR_GEAR_STEP_KMH} from './ranger-raptor-001.js?v=005';
// Procedural six-cylinder sound, with three combustion events per crank turn.
// No sample fetch, permission prompt, or worklet; smooth parameters at audio rate.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function raptorEngineFrame(speed,gear,gas,braking,airborne){
 const kmh=raptorKmh(speed),load=clamp(Math.abs(gas),0,1);
 const step=gear==='R'?16:RAPTOR_GEAR_STEP_KMH;
 const part=gear==='R'?clamp(kmh/step,0,1):clamp((kmh-step*(Number(gear)-1||0))/step,0,1);
 const wheelspin=(braking&&gas>.35||airborne)?load:0;
 const rpm=clamp((gear==='N'?750:1100+part*2300)+load*870+wheelspin*2400,720,5650);
 return {rpm,load,kmh,wheelspin};
}
export function createRaptorAudio(Audio=globalThis.AudioContext??globalThis.webkitAudioContext){
 let ctx,master,exhaust,whistle,road,osc,turbo,tyres,volume,rumble,session=false,generation=0,lastLanding=0;
 function setup(){
  ctx=new Audio();master=ctx.createGain();master.gain.value=0;
  const limiter=ctx.createDynamicsCompressor();master.connect(limiter).connect(ctx.destination);
  const harmonic=new Float32Array(20),phase=new Float32Array(20);
  harmonic[1]=.37;harmonic[2]=.16;harmonic[3]=.83;harmonic[4]=.12;harmonic[6]=.42;harmonic[9]=.21;harmonic[12]=.12;harmonic[15]=.075;harmonic[18]=.05;phase[3]=.28;phase[6]=-.10;
  osc=ctx.createOscillator();osc.setPeriodicWave(ctx.createPeriodicWave(phase,harmonic));osc.frequency.value=750/60;
  exhaust=ctx.createBiquadFilter();exhaust.type='lowpass';exhaust.frequency.value=365;
  volume=ctx.createGain();volume.gain.value=.34;osc.connect(exhaust).connect(volume).connect(master);osc.start();
  turbo=ctx.createOscillator();turbo.type='sine';whistle=ctx.createGain();whistle.gain.value=0;turbo.connect(whistle).connect(master);turbo.start();
  const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.25),ctx.sampleRate),samples=noise.getChannelData(0);
  let seed=392131,n=0;
  for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;n=.62*n+.38*(seed/4294967296*2-1);samples[i]=n;}
  tyres=ctx.createBufferSource();tyres.loop=true;tyres.buffer=noise;road=ctx.createBiquadFilter();road.type='lowpass';
  rumble=ctx.createGain();rumble.gain.value=0;tyres.connect(road).connect(rumble).connect(master);tyres.start();
 }
 function stop(){
  session=false;const ticket=++generation;
  if(ctx?.state==='running'){
   master.gain.setTargetAtTime(0,ctx.currentTime,.037);
   setTimeout(()=>{if(ticket===generation&&ctx?.state==='running')ctx.suspend().catch(()=>{});},190);
  }
 }
 return {
  start(){
   if(!Audio)return false;
   try {
    if(!ctx)setup();
    const ticket=++generation;session=true;lastLanding=0;
    ctx.resume().then(()=>{if(ticket===generation&&session)master.gain.setTargetAtTime(.53,ctx.currentTime,.055);
     else if(!session)ctx.suspend().catch(()=>{});}).catch(()=>{});
    return true;
   }catch{session=false;return false;}
  },
  stop,
  update(s,gas,inside){
   if(!session||ctx.state!=='running')return;
   const t=ctx.currentTime,{rpm,load,kmh,wheelspin}=raptorEngineFrame(s.speed,s.gear,gas,s.braking,s.airborne);
   const smooth=(param,x,k)=>param.setTargetAtTime(x,t,k);
   smooth(osc.frequency,rpm/60,.092);smooth(exhaust.frequency,(inside?425:650)+rpm*(inside?.115:.23),.11);
   smooth(volume.gain,.31+load*.46,.10);smooth(turbo.frequency,360+rpm*.25,.15);
   smooth(whistle.gain,load**2*clamp((rpm-1500)/3200,0,1)*.044,.14);
   const hit=s.landing>lastLanding?s.landing:0;lastLanding=s.landing??0;
   smooth(road.frequency,hit?220:260+kmh*2.4,.04);
   smooth(rumble.gain,(s.airborne?0:Math.min(.19,kmh*.0008+wheelspin*.13+(s.sliding?.075:0)))+hit*.29,hit?.016:.12);
  }
 };
}
