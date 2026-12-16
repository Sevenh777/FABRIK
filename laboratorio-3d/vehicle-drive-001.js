import {travel} from './vehicle-fuel-001.js?v=001';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function approach(a,b,step){return a+clamp(b-a,-step,step);}
export function stop(v){
 Object.assign(v,{speed:0,steer:0,lean:0,braking:false,reverseDelay:0,accel:0,throttle:0});
}
// Deterministic kinematic bicycle. Short steps check the whole wheelbase even
// after a slow frame. No distance, wheel spin or fuel debit on rejected steps.
export function drive(v,spec,input,dt,collision){
 const gas=clamp(input.gas||0,0,1),brake=clamp(input.brake||0,0,1);
 v.braking=brake>0;
 v.throttle=v.fuel>0&&!brake?gas:0;
 const steps=Math.max(1,Math.ceil(dt*spec.maxSpeed/.075)),h=dt/steps;
 for(let i=0;i<steps;i++){
  const speed=v.speed,abs=Math.abs(speed);
  v.steer=approach(v.steer,clamp(input.turn||0,-1,1),h*5.8);
  if(brake&&speed<=0&&!gas)v.reverseDelay+=h;
  else v.reverseDelay=0;
  if(!v.fuel)v.speed=0;
  else if(brake){
   const reversing=v.reverseDelay>.4&&!input.stop;
   v.speed=approach(speed,reversing?-2.1*brake:0,h*(reversing?4:13*brake));
  }else if(gas)v.speed=approach(speed,spec.maxSpeed*gas,h*(speed<0?11:7.8));
  else v.speed=approach(speed,0,h*(1.6+.12*abs));
  const d=Math.sign(v.speed)*Math.min(Math.abs(v.speed*h),v.fuel*spec.fuel.range);
  if(d){
   const yaw=v.yaw-v.steer*d*2.65/(1.45+abs);
   const x=v.x-Math.sin(yaw)*d,z=v.z-Math.cos(yaw)*d;
   if(collision.fits(v,x,z,yaw)){
    v.x=x;v.z=z;v.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
    v.roll=(v.roll+d/spec.wheelRadius)%(Math.PI*2);travel(v,spec,d);
   }else v.speed=0;
  }
  v.accel+=(clamp((v.speed-speed)/h,-12,8)-v.accel)*(1-Math.exp(-h*10));
  v.lean+=(-v.steer*.51*Math.abs(v.speed)/spec.maxSpeed-v.lean)*(1-Math.exp(-h*7));
 }
}
