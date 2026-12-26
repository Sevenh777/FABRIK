import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {christmasSnow,seasonalSky,createSnowView} from '../snow-agro-001.js';
import {createWeather} from '../weather-agro-001.js';
test('neve de Natal automática no calendário local, sem salvar um novo clima',()=>{
 assert(!christmasSnow(new Date(2026,11,23,23,59)));
 assert(christmasSnow(new Date(2026,11,24)));
 assert(christmasSnow(new Date(2026,11,25,9)));
 assert(christmasSnow(new Date(2026,11,26,23,59)));
 assert(!christmasSnow(new Date(2026,11,27)));
 assert(!christmasSnow(new Date(2027,0,1)));
 const weather=createWeather({version:1,kind:'storm',remaining:23},()=>.5),before=weather.snapshot();
 const base=weather.tick(.1),snap=weather.snapshot(),look=seasonalSky(base,true);
 assert.equal(look.kind,'snow');assert.equal(look.intensity,0);assert.equal(look.glow,0);assert.equal(look.target.rain,0);
 assert.deepEqual(weather.snapshot(),snap);assert.equal(snap.kind,before.kind);
 assert.equal(seasonalSky(base,false),base);
});
test('flocos em volume 3D seguem câmera, sem alocar buffers por quadro, limites de mobile e redução de movimento',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1.6,.05,650);camera.position.set(100,1.3,100);camera.lookAt(100,1.1,120);camera.updateMatrixWorld();
 const view=createSnowView(scene),flake=view.flakes,g=flake.geometry,pos=g.attributes.position,array=pos.array;
 for(let i=0;i<180;i++)view.update(1/60,true,camera,{economy:true});
 assert(flake.visible);assert(g.drawRange.count>245&&g.drawRange.count<=285);assert(view.cover>.70);
 let visible=0;const p=new T.Vector3();for(let i=0;i<g.drawRange.count;i++){p.fromBufferAttribute(pos,i).project(camera);if(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1)visible++;}
 assert(visible>12,'flocos visíveis na câmera operacional: '+visible);
 camera.position.set(30,60,40);camera.lookAt(30,0,50);camera.updateMatrixWorld();
 view.update(1/30,true,camera,{reduced:true});
 assert(g.drawRange.count<=100);assert.equal(g.attributes.position.array,array);
 const direction=camera.getWorldDirection(new T.Vector3()),lead=Math.max(9,Math.min(34,9+camera.position.y*.30));
 for(let i=0;i<g.drawRange.count;i++)assert(Math.abs(pos.getX(i)-30-direction.x*lead)<=23.001&&Math.abs(pos.getZ(i)-40-direction.z*lead)<=23.001);
 let overview=0;for(let i=0;i<g.drawRange.count;i++){p.fromBufferAttribute(pos,i).project(camera);if(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1)overview++;}
 assert(overview>12,'flocos visíveis em visão aérea: '+overview);
 for(let i=0;i<320;i++)view.update(1/30,false,camera);
 assert(!flake.visible&&g.drawRange.count===0);assert(view.cover<.005);
 view.dispose();assert.equal(scene.children.length,0);
});
