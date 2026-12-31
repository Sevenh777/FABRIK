import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {showCompanyDetail} from '../company-detail-001.js';
import {createNexus} from '../nexus-inc-001.js';
import {nexusPose,vessels} from '../nexus-site-001.js';
import {createVertice} from '../vertice-inc-001.js';
import {verticePose} from '../vertice-site-001.js';

const idx=(x,z)=>192*z+x;
const localRay=(root,start,dir)=>{
 root.updateMatrixWorld(true);
 const point=root.localToWorld(new T.Vector3(...start));
 const vector=new T.Vector3(...dir).transformDirection(root.matrixWorld);
 return new T.Raycaster(point,vector).intersectObject(root,true);
};

test('Nexus tem só uma tampa na altura de cada plataforma, nas quatro rotações',()=>{
 for(let turn=0;turn<4;turn++){
  const model=createNexus(new T.Scene(),nexusPose({x:95,z:71,turn},idx));
  for(const [x,z,r,h] of vessels){
   // Evita o centro do leque de triângulos e as bordas compartilhadas.
   const hits=localRay(model.root,[x+r*.51,h+1,z+r*.09],[0,-1,0]);
   assert.equal(hits.filter(hit=>Math.abs(hit.distance-1)<1e-5).length,1);
  }
  model.dispose();
 }
});

test('Vértice mantém o pilar compartilhado e só expõe frisos acima do telhado vizinho',()=>{
 const model=createVertice(new T.Scene(),verticePose({x:80,z:110,turn:1},idx));
 for(const [x,y,z,count] of [[3.49,1.37,-4.175,1],[4.91,1.37,-3.455,0],[4.91,2.8,-3.455,1]]){
  const hits=localRay(model.root,[x,y,z+.1],[0,0,-1]);
  assert.equal(hits.filter(hit=>Math.abs(hit.distance-.1)<1e-5).length,count);
 }
 model.dispose();
});

test('pequenas oscilações da câmera não alternam o detalhe das empresas',()=>{
 const mesh={visible:false};
 const states=[41,39.8,40.1,39.9,40.4,41.1,40.2,39.8].map(d=>showCompanyDetail(mesh,d,40));
 assert.deepEqual(states,[false,true,true,true,true,false,false,true]);
});
