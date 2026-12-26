import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAgroTractor} from '../tractor-model-001.js';
import {sampleCrawlerTrack,TRACK_LOOP_LENGTH,TRACK_LINK_COUNT} from '../tracked-tractor-model-001.js';

test('trator de esteiras: caminho fechado, apoios no chão e tangentes sem saltos',()=>{
 const eps=1e-5,expected=TRACK_LOOP_LENGTH,step=expected/2500;
 for(let i=0;i<=2500;i++){
  const d=i*step,a=sampleCrawlerTrack(d-eps,{}),b=sampleCrawlerTrack(d+eps,{});
  assert(Math.abs(Math.hypot(b.y-a.y,b.z-a.z)-2*eps)<1e-8);
  assert(Math.cos(b.a-a.a)>.999999);
  assert(a.y>=-eps&&a.y<.65);
 }
 const p=sampleCrawlerTrack(-.71,{}),q=sampleCrawlerTrack(expected-.71,{});
 assert.deepEqual(p,q);
});

test('trator de esteiras: sapatas e rodas seguem avanço e ré sem saltar ao virar parado',()=>{
 const s=new T.Scene(),t=createAgroTractor(s,{tracked:true,scale:1.24,toolSpan:2});
 const links=t.root.getObjectByName('Esteiras com sapatas animadas');
 assert.equal(links.count,2*TRACK_LINK_COUNT);
 const trackAt=i=>{const m=new T.Matrix4();links.getMatrixAt(i,m);return m;};
 const l=trackAt(0),r=trackAt(TRACK_LINK_COUNT);
 const wheel=t.root.getObjectByName('Rodado motriz traseiro');
 t.render({x:8,z:4,yaw:.8,steer:.6,travel:.3,tool:'plow',down:true});
 assert.notDeepEqual(trackAt(0),l);
 assert.notEqual(wheel.rotation.x,0);
 const l2=trackAt(0),r2=trackAt(TRACK_LINK_COUNT);
 t.render({x:8,z:4,yaw:.8,steer:-.6,travel:0,tool:'seed'});
 assert.deepEqual(trackAt(0),l2);assert.deepEqual(trackAt(TRACK_LINK_COUNT),r2);
 t.render({x:8,z:4,yaw:.8,steer:.6,travel:-.3});
 for(const [i,m] of [[0,l],[TRACK_LINK_COUNT,r]])assert(m.elements.every((v,j)=>Math.abs(v-trackAt(i).elements[j])<1e-6));
 const eye=t.eye(new T.Vector3());
 assert(eye.y>1.6&&eye.y<1.8);
 assert(t.stats.triangles<10000&&t.stats.drawCalls<32);
 console.log('Trator de esteiras isolado:',t.stats);
 let disposed=0;for(const res of [links.geometry,links.material,links])res.addEventListener('dispose',()=>disposed++);
 t.dispose();assert.equal(disposed,3);assert.equal(s.children.length,0);
});
