import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createSandboxDemolition,structureParts} from '../sandbox-demolition-001.js';
const w={W:64,H:64,idx:(x,z)=>x>=0&&x<64&&z>=0&&z<64?z*64+x:-1};
function building(scene){
 const g=new T.Group(),geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({color:0xb0a287});
 g.position.set(20,0,20);scene.add(g);
 const m=new T.InstancedMesh(geo,mat,3),p=new T.Object3D();
 for(let i=0;i<3;i++){p.position.set(i-1,1,0);p.scale.set(.8,2,.8);p.updateMatrix();m.setMatrixAt(i,p.matrix);}
 g.add(m);return g;
}
test('Geometria real de modelos instanciados: colisão próxima, sem atravessar, impacto e queda',()=>{
 const scene=new T.Scene(),g=building(scene),parts=structureParts([g]);
 assert.equal(parts.length,3);assert.equal(parts[1].x,20);
 const d=createSandboxDemolition(w,scene,()=>0);let destroyed=0;
 const o=d.register({id:'empresa:1',nodes:[g],onDestroy:()=>destroyed++});
 assert(d.blocks(20,20));assert(!d.blocks(25,20));
 assert(!d.hit({x:20,z:19},{x:20,z:19},9).blocked);assert.equal(o.damage,0);
 assert(d.hit({x:20,z:19},{x:20,z:19.66},.2).blocked);assert.equal(o.damage,0);
 for(let i=0;i<25&&!o.destroyed;i++)d.hit({x:20,z:19.4},{x:20,z:19.66},2,.2);
 assert(o.destroyed);assert.equal(destroyed,1);assert.equal(g.parent,null);
 assert(!d.blocks(20,20,.1,{rubble:false}));assert(o.debris.length>0);d.update(.08);
 const before=o.debris.map(q=>q.y);for(let i=0;i<300;i++)d.update(1/60);
 assert(o.debris.every(q=>q.rest));assert(o.debris.some((q,i)=>q.y<before[i]));assert.equal(d.mesh.count,o.debris.length);
 const q=o.debris[0],a={x:q.x-.5,z:q.z},b={x:q.x-.12,z:q.z};const x=q.x;
 const result=d.hit(a,b,3,.3);assert(result.pushed>0);assert(q.x>x);
 const saved=d.snapshot(),scene2=new T.Scene(),g2=building(scene2),restored=createSandboxDemolition(w,scene2,()=>0,saved);
 restored.register({id:'empresa:1',nodes:[g2]});restored.update(0);
 assert.equal(g2.parent,null);assert.deepEqual(restored.snapshot(),saved);
});
test('Destruição de estruturas vizinhas não altera outras; resíduo de moenda reabre sem modelo antigo',()=>{
 const s=new T.Scene(),a=building(s),b=building(s);b.position.x+=10;
 const d=createSandboxDemolition(w,s,()=>0);const m=d.register({id:'moenda:20:20:0',nodes:[a],resistance:1});
 const untouched=d.register({id:'empresa:2',nodes:[b]});
 for(let i=0;i<10&&!m.destroyed;i++)d.hit({x:20,z:19.3},{x:20,z:19.7},4);
 assert(m.destroyed&&!untouched.destroyed&&d.blocks(30,20));
 d.update(.09);const save=d.snapshot();
 const d2=createSandboxDemolition(w,new T.Scene(),()=>0,save);d2.restoreOrphans();d2.update(0);
 assert(d2.isDestroyed(m.id));assert.equal(d2.mesh.count,m.debris.length);assert.equal(d2.nextId('moenda:20:20'),'moenda:20:20:1');
});
