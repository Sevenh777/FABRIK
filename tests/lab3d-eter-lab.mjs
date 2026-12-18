// node tests/lab3d-eter-lab.mjs  (requer o pacote three resolvível, como os demais testes lab3d)
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFabrik3DCore} from '../laboratorio-3d/fabrik-regiao-043.js';
import {environmentMath as math} from '../laboratorio-3d/environment-037.js';
import {chooseEterLabSite,createTerrainSampler,localToWorld,LAB_FOOTPRINT} from '../laboratorio-3d/eter-lab-site-001.js';
import {createEterLabModel} from '../laboratorio-3d/eter-lab-model-001.js';
import {createEterLab} from '../laboratorio-3d/eter-lab-001.js';
import {INSCRIPTION,PLATE_LINES,DOOR,doorOpening,doorFrameOuter} from '../laboratorio-3d/eter-lab-layout-001.js';

// Textos exatos exigidos (a placa guarda a pista do número 07).
assert.deepEqual(INSCRIPTION,['PROJETO ÉTER','LABORATÓRIO DE PESQUISA','ACESSO RESTRITO']);
assert.equal(PLATE_LINES.title,'ATENÇÃO');
assert.equal(PLATE_LINES.protocol,'PROTOCOLO 07');
assert.deepEqual(PLATE_LINES.body,['EM CASO DE INSTABILIDADE ENERGÉTICA, MANTENHA O ISOLAMENTO.','REGISTROS DE EMERGÊNCIA SOB RESPONSABILIDADE DO SETOR DE PROGRAMAÇÃO.']);
assert.equal(PLATE_LINES.footer,'PROJETO ÉTER');

// A moldura envolve a abertura (cada vértice da abertura fica dentro do contorno externo).
const inside=(pt,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>pt[1])!==(yj>pt[1])&&pt[0]<(xj-xi)*(pt[1]-yi)/(yj-yi)+xi)c=!c;}return c;};
for(const p of doorOpening())if(p[1]>0)assert.ok(inside(p,doorFrameOuter()),'abertura dentro da moldura');

// Local: determinístico, fora do grid jogável e sobre encosta que sobe atrás da fachada.
const core=createFabrik3DCore({empty:true,size:192});
const gridBefore=JSON.stringify([...core.grid]);
const site=chooseEterLabSite(core,math);
assert.ok(site,'local encontrado');
assert.deepEqual(chooseEterLabSite(core,math),site,'escolha determinística');
const sample=createTerrainSampler(core.W,core.H,math.elevation);
for(const lx of [LAB_FOOTPRINT.x0,0,LAB_FOOTPRINT.x1])for(const lz of [LAB_FOOTPRINT.z0,0,LAB_FOOTPRINT.z1]){
 const p=localToWorld(site,lx,lz);
 assert.ok(math.outside(p.x,p.z,core.W,core.H)>=1,'pegada fora do grid');
}
const h=(lx,lz)=>{const p=localToWorld(site,lx,lz);return sample(p.x,p.z);};
assert.ok(h(0,-4)-h(0,.5)>2.5,'encosta sobe atrás da fachada');
assert.ok(Math.abs(h(0,3)-h(0,.5))<.8,'frente quase plana');
// O amostrador reproduz os vértices exatos da malha de terreno fora do grid (passo de 4).
for(const [x,z] of [[-20.5,59.5],[-12.5,99.5],[203.5,51.5]])assert.ok(Math.abs(sample(x,z)-math.elevation(x,z,core.W,core.H))<1e-9);

// Modelo (sem canvas no Node: texturas nulas, geometria completa).
const ground=(lx,lz)=>h(lx,lz)-site.y;
const model=createEterLabModel({ground,math});
const tris=o=>{let n=0;o.traverse(m=>{if((m.isMesh||m.isInstancedMesh)&&m.geometry){const g=m.geometry,c=(g.index?g.index.count:g.attributes.position.count)/3;n+=m.isInstancedMesh?c*m.count:c;}});return n;};
const finite=o=>{let ok=true;o.traverse(m=>{const p=m.geometry?.attributes?.position;if(p)for(const v of p.array)if(!Number.isFinite(v))ok=false;});return ok;};
const far=tris(model.group);
assert.ok(far>3000&&far<16000,'orçamento do nível distante: '+far);
assert.ok(finite(model.group));
model.setDetail(true,1);
const near=tris(model.group);
assert.ok(near>far&&near<34000,'orçamento do nível próximo: '+near);
assert.ok(finite(model.group));
model.setDetail(true,.4);model.setDetail(false,1);assert.ok(tris(model.group)<=far*1.05,'volta ao nível simples');

// Aterro sempre acima do relevo e com normais para cima; nada abaixo do terreno amostrado.
const fillGeo=model.parts.fill.geometry,fp=fillGeo.attributes.position,fn=fillGeo.attributes.normal;
for(let i=0;i<fp.count;i++){assert.ok(fn.getY(i)>0,'normal do aterro para cima');assert.ok(fp.getY(i)>=ground(fp.getX(i),fp.getZ(i))-.001,'aterro não afunda no terreno');}

// Folhas da porta: pivôs independentes, com dobradiça nas bordas externas e prontos para animar.
const [left,right]=model.parts.leaves;
assert.equal(left.name,'eter_lab_door_left_pivot');assert.equal(right.name,'eter_lab_door_right_pivot');
assert.notEqual(left.parent,null);assert.equal(left.parent,right.parent);
assert.ok(Math.abs(left.position.x+DOOR.hw)<1e-9&&Math.abs(right.position.x-DOOR.hw)<1e-9);
for(const p of [left,right]){assert.equal(p.userData.animationReady,true);assert.equal(p.userData.closedRotationY,0);assert.equal(p.rotation.y,0);assert.equal(p.children.length,1);assert.ok(p.children[0].isMesh);}
left.rotation.y=-1;right.rotation.y=1;left.updateMatrixWorld(true);right.updateMatrixWorld(true);
assert.ok(new T.Box3().setFromObject(left).max.z>.5&&new T.Box3().setFromObject(right).max.z>.5,'folhas abrem para fora');
left.rotation.y=right.rotation.y=0;

// Estrutura inteira dentro de uma caixa razoável ao redor da origem (reposicionável como um bloco).
const box=new T.Box3().setFromObject(model.group);
assert.ok(box.min.x>-13&&box.max.x<12&&box.max.z<6.5&&box.min.z>-7,'caixa da estrutura');

// Integração: sem canvas o módulo não cria o modelo, mas posiciona, bloqueia e limpa a vegetação.
const parent=new T.Group(),lab=createEterLab(parent,{math});
lab.sync(core);
assert.equal(parent.children[0],lab.group);assert.equal(lab.group.name,'eter_lab_entrance');
assert.ok(Math.abs(lab.group.position.x-site.x)<1e-9&&Math.abs(lab.group.rotation.y-site.yaw)<1e-9);
const wp=(lx,lz)=>localToWorld(site,lx,lz);
assert.ok(lab.blocks(wp(0,-1).x,wp(0,-1).z),'corpo da fachada bloqueia');
assert.ok(!lab.blocks(wp(0,3).x,wp(0,3).z),'pátio à frente livre');
assert.ok(lab.clears(wp(0,3).x,wp(0,3).z,false)&&!lab.clears(wp(0,12).x,wp(0,12).z,true),'limpeza só na pegada');
lab.place({...site,x:site.x+10});assert.ok(Math.abs(lab.group.position.x-site.x-10)<1e-9,'reposicionamento integral');
lab.place(site);

// Nada no grid/salvamento mudou.
assert.equal(JSON.stringify([...core.grid]),gridBefore);
console.log('lab3d-eter-lab: ok (distante '+far+' tri, próximo '+near+' tri)');

// Corredor de acesso: o modo operacional chega até a fachada saindo do grid, mas não anda em outros pontos fora dele.
{
 const {createVisitCamera}=await import('../laboratorio-3d/visit-camera-024.js');
 const lab2=createEterLab(new T.Group(),{math});lab2.sync(core);
 const s=lab2.site(),w=(u,v)=>localToWorld(s,u,v);
 const ok=(u,v)=>{const p=w(u,v);return lab2.walkable(p.x,p.z);};
 assert.ok(ok(0,1.5)&&ok(0,6)&&ok(0,15),'corredor da frente até o grid');
 assert.ok(!ok(0,-1)&&!ok(0,.2),'sem atravessar a fachada');
 assert.ok(!ok(12,6)&&!ok(0,20),'só o corredor é liberado');
 // o corredor é contínuo e plano o bastante para a altura fixa dos olhos (0,92 m)
 for(let v=0.6;v<=15;v+=.5)for(const u of [-6,0,6]){const p=w(u,v);assert.ok(sample(p.x,p.z)<.6,'terreno do corredor baixo: '+v);}
 void createVisitCamera;
}
