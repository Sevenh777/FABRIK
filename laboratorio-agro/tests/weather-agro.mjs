import test from 'node:test';
import assert from 'node:assert/strict';
import {createWeather} from '../weather-agro-001.js';
import {createWeatherView} from '../weather-view-agro-001.js';
import * as T from 'three';

const saved=(kind,remaining=30)=>({version:1,kind,remaining});
test('automatic climate has variable durations and can branch into different weather',()=>{
 const a=createWeather(null,()=>0.10),b=createWeather(null,()=>0.59);
 assert.equal(a.snapshot().kind,'clear');assert.equal(b.snapshot().kind,'cloudy');
 const clear=createWeather(saved('cloudy',.5),()=>.05);
 const rain=createWeather(saved('cloudy',.5),()=>.81);
 const storm=createWeather(saved('cloudy',.5),()=>.97);
 assert.equal(clear.tick(.51).kind,'clear');assert.equal(rain.tick(.51).kind,'rain');assert.equal(storm.tick(.51).kind,'storm');
 assert.notEqual(createWeather(saved('rain',.5),()=>.20).tick(.51).kind,createWeather(saved('rain',.5),()=>.90).tick(.51).kind);
 function remaining(roll){const w=createWeather(saved('clear',.1),()=>roll);w.tick(.1);return w.snapshot().remaining;}
 assert(remaining(.03)<remaining(.92));
});
test('weather restores the current episode without a reroll and accepts old or invalid saves',()=>{
 const w=createWeather(saved('storm',15),()=>{throw Error('no need to reroll');});
 assert.equal(w.tick(.5).kind,'storm');assert.deepEqual(w.snapshot(),saved('storm',14.5));
 assert.deepEqual(createWeather(w.snapshot(),()=>0).snapshot(),w.snapshot());
 assert.equal(createWeather({version:1,kind:'broken',remaining:-100},()=>0).snapshot().kind,'clear');
 assert.equal(createWeather(undefined,()=>0).snapshot().kind,'clear');
 assert.equal(w.choose,undefined);
});
test('weather ramps rain up and down and reduces lightning for motion sensitivity',()=>{
 const w=createWeather(saved('rain',5),()=>.1);
 assert(w.tick(.1).intensity<.25);
 for(let i=0;i<10;i++)w.tick(.4);
 assert(w.tick(.1).intensity>.58);
 for(let i=0;i<60;i++)w.tick(.1);
 assert.equal(w.snapshot().kind,'cloudy');assert(w.tick(.1).intensity<.01);
 const storm=createWeather(saved('storm'));
 let max=0,quiet=0;const reduced=createWeather(saved('storm'));
 for(let i=0;i<120;i++){max=Math.max(max,storm.tick(.1).glow);quiet=Math.max(quiet,reduced.tick(.1,true).glow);}
 assert(max>.25&&max<=.52);assert.equal(quiet,0);
});
test('only one bounded rain batch and sky lighting change; shelters can reject rain',()=>{
 const scene=new T.Scene();scene.background=new T.Color(0xa5bfcc);scene.fog=new T.FogExp2(0xa5bfcc,.0065);
 const sun=new T.DirectionalLight(0xffffff,2.3), ambient=new T.HemisphereLight(0xffffff,0,2.5);
 const camera=new T.PerspectiveCamera(),w=createWeather(saved('storm'));
 let covered=false;const visual=createWeatherView(scene,sun,ambient,()=>covered);
 for(let i=0;i<250;i++)visual.update(.016,w.tick(.016),camera);
 const rain=scene.getObjectByName('Chuva do Agro');
 assert(rain.visible&&rain.geometry.drawRange.count>200&&rain.geometry.drawRange.count<=576);
 assert(scene.fog.density>.018&&sun.intensity<1&&ambient.intensity<2);
 covered=true;visual.update(.016,w.tick(.016),camera);
 assert.equal(rain.geometry.drawRange.count,0);assert.equal(scene.children.length,1);
});
