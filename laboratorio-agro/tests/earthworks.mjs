import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createAgroTractor} from '../tractor-model-001.js';
import {createAgroWorld} from '../agro-world.js';
import {findImplementYard} from '../farm-implements-001.js';
import {createEarthworks,inWorks,inspectWorks,loaderAtStand,chooseLoaderStand,bucketCell,EARTH_CAPACITY} from '../earthworks-001.js';

const W=32;
function sampleMap(){
 const water=new Set(),mask=new Uint8Array(W*W);
 const world={idx:(x,z)=>x<0||z<0||x>=W||z>=W?-1:z*W+x,publicRoads:{mask},protectedCells:new Set(),
  grid:new Array(W*W),land:new Array(W*W),waterAt:i=>water.has(i)};
 return {world,water,mask};
}
const area={x:6,z:6,width:8,depth:8},stand={x:19,z:19,yaw:Math.PI},cut={x:8,z:6.3,yaw:0},fill={x:11,z:6.3,yaw:0};
function testSite(world){
 const a=createEarthworks(world);a.setStand(stand);assert(a.define(area).ok);return a;
}
test('Obras: uma área, limites e afastamento de água, estradas, jazidas, plantações ou construções',()=>{
 const {world,water,mask}=sampleMap();
 const i=world.idx(5,6);
 assert(!inspectWorks(world,{...area,x:0}).ok);
 assert(!inspectWorks(world,{...area,width:25}).ok);
 assert(inspectWorks(world,area).ok);
 water.add(i);assert(!inspectWorks(world,area).ok);water.delete(i);
 mask[i]=1;assert(!inspectWorks(world,area).ok);mask[i]=0;
 world.land[i]=4;assert(!inspectWorks(world,area).ok);world.land[i]=null;
 assert(!inspectWorks(world,area,j=>j===i?'Plantação':null).ok);
 const a=testSite(world);assert(!a.define({...area,x:16}).ok);
});
test('Pá: estacionada fora do trator, só engata parado e alinhado pela frente',()=>{
 const {world}=sampleMap(),a=testSite(world);
 assert(!a.mounted);assert(!a.scoop(cut).ok);
 assert(!loaderAtStand(stand,{...stand,yaw:0}));assert(!a.hitch({...stand,speed:.6}).ok);
 assert(a.hitch(stand).ok&&a.mounted);
 assert(a.scoop(cut).ok);assert(!a.hitch(stand).ok);
 assert(a.dump(fill).ok);assert(a.hitch(stand).ok&&!a.mounted);
 const scene=new T.Scene(),t=createAgroTractor(scene),name='Pá carregadeira removível';
 t.setLoader(false,stand,0);assert.equal(scene.getObjectByName(name).parent,scene);
 t.setLoader(true,stand,2);assert.equal(t.root.getObjectByName(name).parent,t.root);
 for(let i=0;i<20;i++)t.render({x:8,z:6.3,dt:.04});
 const high=t.bucketLip(new T.Vector3()).y;
 t.toggleBucket();
 for(let i=0;i<20;i++)t.render({x:8,z:6.3,dt:.04});
 const low=t.bucketLip(new T.Vector3());assert(low.y<.18&&low.y>-.12,low.y);assert(high-low.y>.51);
 assert.deepEqual(bucketCell(cut),{x:Math.round(low.x),z:Math.round(low.z)});
 t.dispose();assert.equal(scene.children.length,0);
});
test('Corte, carga e aterro: conserva solo, limita encosta, mantém a borda e sobrevive ao save',()=>{
 const {world}=sampleMap(),a=testSite(world);
 assert(a.hitch(stand).ok);
 assert(!a.dump(fill).ok);
 for(let i=0;i<5;i++)assert(a.scoop(cut).ok);
 assert(!a.scoop(cut).ok);assert(a.scoop({...cut,z:8.3}).ok);
 assert.equal(a.amount,EARTH_CAPACITY);
 assert(!a.scoop(fill).ok);
 assert(a.height(8,8)<-.39&&a.height(11,8)===0);
 assert(!a.dump({x:6,z:6.3,yaw:0}).ok);
 for(let i=0;i<4;i++)assert(a.dump(fill).ok);
 assert(a.height(11,8)>.32&&a.amount===2);
 assert(a.height(5.5,8)===0&&a.height(13.5,8)===0);
 assert(!inWorks(area,14,8));
 let raw=JSON.parse(JSON.stringify(a.snapshot()));
 let reopened=createEarthworks(world,raw);assert.deepEqual(reopened.snapshot(),raw);
 assert.equal(reopened.height(8,8),a.height(8,8));assert.equal(reopened.height(11,8),a.height(11,8));
 assert.equal(raw.vertices.reduce((x,y)=>x+y,0)+a.amount*4,0);
 raw.vertices[0]=1;assert.equal(createEarthworks(world,raw).area,null);
 assert.equal(createEarthworks(world).amount,0);
});
test('Mapa real: existe área de pátio acessível perto do inicial sem tocar na lavoura',()=>{
 const m=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url)));
 const w=createAgroWorld(m),clear=(i,x,z)=>!inWorks(m.starter,x,z)&&!w.agroBlockAt(i);
 const yard=findImplementYard(w,m.spawn,clear);
 const stand=chooseLoaderStand(w,yard,(i,x,z)=>clear(i,x,z)&&!(Math.abs(x-yard.x)<4&&Math.abs(z-yard.z)<4));
 assert(stand&&!w.waterAt(w.idx(stand.x,stand.z))&&Math.hypot(stand.x-yard.x,stand.z-yard.z)<20);
 assert(loaderAtStand(stand,stand));
});
test('a geometria real acompanha a altura física, sem fenda entre chunks e sem trocar buffers',async()=>{
 const {deformEarthMesh}=await import('../earthworks-001.js');
 const {world}=sampleMap(),a=testSite(world);a.hitch(stand);a.scoop(cut);
 function mesh(start){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([start,0,7.5,start+1,0,7.5,start,0,8.5,start+1,0,8.5],3));
  g.setAttribute('color',new T.Float32BufferAttribute(new Array(12).fill(.42),3));g.setIndex([0,2,1,1,2,3]);return g;
 }
 const left=mesh(7.5),right=mesh(8.5);
 const base=left.attributes.color.array.slice(),p=left.attributes.position,c=left.attributes.color;
 assert(deformEarthMesh(left,{x:8,z:8,width:1,depth:1},a.height,base));
 assert(deformEarthMesh(right,{x:8,z:8,width:1,depth:1},a.height,base));
 assert(p.getY(1)<-.08&&p.getY(1)===right.attributes.position.getY(0));
 assert(left.attributes.position===p&&left.attributes.color===c&&c.getY(1)<base[4]);
 assert(a.dump(cut).ok);
 assert(deformEarthMesh(left,{x:8,z:8,width:1,depth:1},a.height,base));
 assert.equal(p.getY(1),0);assert.equal(c.getY(1),base[4]);
 left.dispose();right.dispose();
});
