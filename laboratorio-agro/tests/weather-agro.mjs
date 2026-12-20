import test from 'node:test';
import assert from 'node:assert/strict';
import {createWeather,autoWeather,weatherChoice} from '../weather-agro-001.js';
import {createWeatherView} from '../weather-view-agro-001.js';
import * as T from 'three';

test('automatic Agro weather reaches the four visual states and loops',()=>{
 assert.deepEqual([0,90,145,210,245,290].map(autoWeather),['clear','cloudy','rain','storm','cloudy','clear']);
 assert.equal(weatherChoice('broken'),'auto');
});
test('weather ramps rain up and down and reduces lightning for motion sensitivity',()=>{
 const w=createWeather('rain');
 assert(w.tick(.1).intensity<.25);
 for(let i=0;i<10;i++)w.tick(.4);
 assert(w.tick(.1).intensity>.58);
 w.choose('storm');let max=0,quiet=0;
 const reduced=createWeather('storm');
 for(let i=0;i<120;i++){max=Math.max(max,w.tick(.1).glow);quiet=Math.max(quiet,reduced.tick(.1,true).glow);}
 assert(max>.25&&max<=.52);
 assert.equal(quiet,0);
 w.choose('clear');let v;
 for(let i=0;i<60;i++)v=w.tick(.1);
 assert(v.intensity<.01);
});
test('only one bounded rain batch and sky lighting change; shelters can reject rain',()=>{
 const scene=new T.Scene();scene.background=new T.Color(0xa5bfcc);scene.fog=new T.FogExp2(0xa5bfcc,.0065);
 const sun=new T.DirectionalLight(0xffffff,2.3), ambient=new T.HemisphereLight(0xffffff,0,2.5);
 const camera=new T.PerspectiveCamera(),w=createWeather('storm');
 let covered=false;const visual=createWeatherView(scene,sun,ambient,()=>covered);
 for(let i=0;i<250;i++)visual.update(.016,w.tick(.016),camera);
 const rain=scene.getObjectByName('Chuva do Agro');
 assert(rain.visible&&rain.geometry.drawRange.count>200&&rain.geometry.drawRange.count<=576);
 assert(scene.fog.density>.018&&sun.intensity<1&&ambient.intensity<2);
 covered=true;visual.update(.016,w.tick(.016),camera);
 assert.equal(rain.geometry.drawRange.count,0);assert.equal(scene.children.length,1);
});
