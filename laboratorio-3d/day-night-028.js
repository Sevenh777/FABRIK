import * as T from 'three';
// Visual clock only; 1800 simulation ticks × 0.4 s = 12 real minutes per day.
const DAY_TICKS=1800, START_HOUR=9;
const keys=[
 // hour, sky, hemisphere sky, ground bounce, ambient intensity, sun color, sun intensity, night factor
 [0,0x314966,0x9cbce6,0x64718b,1.44,0xadcaff,.64,1],
 [4.5,0x314966,0x9cbce6,0x64718b,1.44,0xadcaff,.64,1],
 [6,0xe7b69a,0xb5c9ed,0x887066,1.84,0xffb568,1.98,.38],
 [7.5,0xe3d3bc,0xc7deff,0x967e64,1.95,0xffcc89,2.87,0],
 [10,0xc1d9e1,0xc6e1ff,0x918473,1.97,0xffe5be,3.14,0],
 [14,0xc1d9e1,0xc6e1ff,0x918473,1.97,0xffe5be,3.14,0],
 [16.5,0xecd0ae,0xc2dbff,0x91775e,1.95,0xffc580,2.92,0],
 [18,0xe1a483,0xbacbf3,0x886658,1.78,0xff9b51,2.28,.35],
 [19.5,0x516489,0xa8c3e9,0x686480,1.49,0xb4c3f8,.68,.88],
 [21,0x314966,0x9cbce6,0x64718b,1.44,0xadcaff,.64,1],
 [24,0x314966,0x9cbce6,0x64718b,1.44,0xadcaff,.64,1]
];
const mod=(x,n)=>((x%n)+n)%n;
const mix=(a,b,t)=>a+(b-a)*t;
function sampleHour(hour){
 const h=mod(hour,24);let i=0;while(i<keys.length-2&&h>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],u=(h-a[0])/(b[0]-a[0]),t=u*u*(3-2*u);
 return {hour:h,a,b,t,ambient:mix(a[4],b[4],t),sun:mix(a[6],b[6],t),night:mix(a[7],b[7],t)};
}
const hourFromTick=t=>mod(START_HOUR+t*24/DAY_TICKS,24);
function formatHour(h){const m=Math.floor(mod(h,24)*60+1e-7)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function period(h){return h<5||h>=20?'Noite':h<7.5?'Amanhecer':h<17?'Dia':h<20?'Entardecer':'Noite'}
export function createDayNight(scene,hemi,sun,clock){
 const ca=new T.Color(),cb=new T.Color();
 const modes=[{label:'Automático',hour:null},{label:'Amanhecer',hour:6},{label:'Dia',hour:12},{label:'Entardecer',hour:18},{label:'Noite',hour:0}];
 let mode=0,lastCore=null,lastText='',lastApplied=null,lastLighting=null;
 const center=new T.Vector3(),direction=new T.Vector3();
 const blendColor=(out,a,b,t)=>out.copy(ca.setHex(a)).lerp(cb.setHex(b),t);
 function update(core,fraction,lighting=null,forced=null){
  if(core!==lastCore){lastCore=core;mode=0;lastApplied=null;center.set((core.W-1)/2,0,(core.H-1)/2);sun.target.position.copy(center);sun.target.updateMatrixWorld();}
  if(!core.sandbox)mode=0;
  const h=forced??modes[mode].hour??hourFromTick(core.getClock()+fraction),s=sampleHour(h);
  if(lastLighting!==lighting){lastLighting=lighting;lastApplied=null;}
  if(lastApplied===null||Math.abs(h-lastApplied)>.004){
   if(lighting)lighting.apply(h,center);
   else{
    blendColor(scene.background,s.a[1],s.b[1],s.t);
    if(scene.fog)scene.fog.color.copy(scene.background);
    blendColor(hemi.color,s.a[2],s.b[2],s.t);blendColor(hemi.groundColor,s.a[3],s.b[3],s.t);hemi.intensity=s.ambient;
    blendColor(sun.color,s.a[5],s.b[5],s.t);sun.intensity=s.sun;
    const a=(h-6)*Math.PI/12,day=Math.max(0,Math.sin(a)),night=Math.max(0,-Math.sin(a));
    // Blend to the moon only after sunset. Keep both lights above the terrain.
    const lunar=T.MathUtils.smoothstep(s.night,.4,.92);
    direction.set(-Math.cos(a)*(1-2*lunar),.16+.98*day+.78*night,.46-.92*lunar).normalize();
    sun.position.copy(center).addScaledVector(direction,180);
   }
   lastApplied=h;
  }
  const label=formatHour(h)+' · '+period(h);if(label!==lastText){clock.textContent=label;lastText=label;}
  return s.night;
 }
 function next(core){if(!core.sandbox)return modes[0].label;mode=(mode+1)%modes.length;lastApplied=null;return modes[mode].label}
 function modeLabel(){return modes[mode].label}
 return {update,next,modeLabel,getHour:()=>lastApplied??START_HOUR};
}
export const dayNightMath={DAY_TICKS,START_HOUR,hourFromTick,sampleHour,formatHour,period};
