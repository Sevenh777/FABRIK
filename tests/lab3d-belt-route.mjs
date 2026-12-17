// node --test tests/lab3d-belt-route.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../laboratorio-3d/fabrik-regiao-043.js';
import {planBeltRoute} from '../laboratorio-3d/belt-route-001.js';

const p=(x,z)=>({x,z});
function setup(size=32){
 const c=createFabrik3DCore({empty:true,size});
 c.grid.fill(null);c.land.fill(null);c.water.fill(0);
 c.inv.wood=c.inv.plate=300;
 return c;
}
const at=(c,a)=>c.grid[c.idx(a.x,a.z)];
const route=(c,a,b)=>planBeltRoute(c,[a],b);

test('Auto usa uma curva em terreno livre e Reta fixa o eixo dominante',()=>{
 const c=setup(),start=p(12,12);
 for(const [x,z] of [[8,10],[10,16],[16,10],[14,16]]){
  const end=p(x,z),path=route(c,start,end),r=c.previewBeltPath(path);
  assert.equal(r.ok,true);assert.equal(path.length,7);
  assert.deepEqual(path.at(-1),end);
  assert.equal(r.directions.filter((d,i,a)=>i&&d!==a[i-1]).length,1);
  const line=planBeltRoute(c,[start],end,false);
  assert.equal(line.length,5);
  assert.deepEqual(line.at(-1),Math.abs(x-12)>2?p(x,12):p(12,z));
 }
});

test('Auto contorna construções, água, madeira protegida e esteiras contrárias',()=>{
 const c=setup();
 c.grid[c.idx(4,5)]={type:'pole'};
 c.water[c.idx(5,5)]=1;
 c.land[c.idx(6,5)]=c.deposits.push({k:'wood',n:50})-1;
 c.grid[c.idx(7,5)]={type:'belt',dir:2};
 const path=route(c,p(2,5),p(9,5));
 assert.equal(path.length,10);assert.ok(c.previewBeltPath(path).ok);
 assert.ok(!path.some(q=>q.z===5&&q.x>=4&&q.x<=7));
 const line=planBeltRoute(c,[p(2,5)],p(9,5),false);
 assert.equal(c.buildBeltPath(line).ok,false);assert.equal(c.inv.wood,300);
});

test('encaixa nas portas reais de máquinas grandes',()=>{
 const c=setup();
 const i=c.idx(2,2);
 c.grid[i]={type:'mine',dir:0};
 for(const k of [i+1,i+c.W,i+c.W+1])c.grid[k]={type:'part',owner:i};
 c.grid[c.idx(8,6)]={type:'furnace',dir:0};
 const path=route(c,p(2,3),p(8,6)),r=c.previewBeltPath(path);
 assert.ok(r.ok&&r.connectedSource&&r.connectedTarget,r.reason);
 assert.deepEqual(path.slice(0,2),[p(3,2),p(4,2)]);
 assert.equal(c.inv.plate,300);
 assert.ok(c.buildBeltPath(path).ok);
 assert.equal(c.inv.plate,300-r.built);
 assert.equal(c.grid[i].type,'mine');
 assert.equal(at(c,p(8,6)).type,'furnace');
});

test('preserva a direção e o item das esteiras reutilizadas e desconta apenas as novas',()=>{
 const c=setup(),belt={type:'belt',dir:0,item:'iron'};
 c.grid[c.idx(4,8)]=belt;c.kit.belt=1;
 const path=route(c,p(2,8),p(6,8));
 const r=c.buildBeltPath(path);
 assert.ok(r.ok);assert.equal(r.built,4);assert.equal(r.reused,1);
 assert.equal(c.inv.wood,297);assert.equal(c.inv.plate,297);
 assert.equal(at(c,p(4,8)),belt);assert.equal(belt.item,'iron');
});

test('marca novos trechos, volta a uma casa anterior e mantém a prévia original',()=>{
 const c=setup(),base=route(c,p(1,2),p(7,2));
 const next=planBeltRoute(c,base,p(7,6));
 assert.deepEqual(next.slice(0,7),base);assert.equal(base.length,7);
 assert.equal(next.length,11);assert.ok(c.previewBeltPath(next).ok);
 assert.deepEqual(planBeltRoute(c,next,p(3,2)),base.slice(0,3));
});

test('sem rota ou sem materiais, nenhuma parte da linha é construída',()=>{
 const c=setup();
 for(let z=0;z<c.H;z++)c.water[c.idx(6,z)]=1;
 const path=route(c,p(2,5),p(9,5));
 assert.deepEqual(path.at(-1),p(9,5));
 assert.equal(c.buildBeltPath(path).ok,false);assert.equal(c.inv.wood,300);
 c.water.fill(0);c.inv.plate=3;
 assert.equal(c.buildBeltPath(route(c,p(2,5),p(9,5))).ok,false);
 assert.equal(c.inv.plate,3);assert.equal(c.grid.filter(Boolean).length,0);
});

test('respeita regiões bloqueadas e não trunca linhas acima do limite',()=>{
 const c=setup(192);
 assert.equal(c.previewBeltPath(route(c,p(65,77),p(61,77))).ok,false);
 c.regions.forEach(r=>r.owned=true);
 const path=route(c,p(0,0),p(191,191));
 assert.deepEqual(path.at(-1),p(191,191));assert.equal(c.buildBeltPath(path).ok,false);
 assert.equal(c.grid.filter(Boolean).length,0);
});

test('mesmo ao lado da máquina, usa a saída correta e evita a face oposta',()=>{
 const c=setup();
 c.grid[c.idx(8,8)]={type:'storage',dir:0};
 const path=route(c,p(8,8),p(7,8));
 assert.deepEqual(path[1],p(9,8));assert.deepEqual(path.at(-1),p(7,8));
 assert.ok(c.previewBeltPath(path).ok);
});

import {beltProject} from '../laboratorio-3d/belt-project-001.js';
test('projeto preserva a prévia e cobra o estoque uma vez no lote completo',()=>{
 const c=setup(),lines=[1,3,5].map(z=>({path:route(c,p(1,z),p(4,z)),dir:0}));
 c.kit.belt=3;
 assert.equal(beltProject(c,lines).need,9);
 assert.equal(c.grid.filter(Boolean).length,0);
 assert.equal(c.kit.belt,3);
 assert.equal(beltProject(c,lines,true).built,12);
 assert.equal(c.grid.filter(Boolean).length,12);
 assert.equal(c.inv.plate,291);assert.equal(c.kit.belt,0);
});
test('sobreposição, obstrução tardia ou saldo insuficiente bloqueiam todo o projeto',()=>{
 const c=setup(),a={path:route(c,p(1,1),p(5,1))},b={path:route(c,p(2,3),p(5,3))};
 assert.equal(beltProject(c,[a,a],true).ok,false);
 c.inv.wood=6;
 assert.equal(beltProject(c,[a,b],true).ok,false);
 assert.equal(c.inv.wood,6);
 c.inv.wood=10;c.water[c.idx(3,3)]=1;
 assert.equal(beltProject(c,[a,b],true).ok,false);
 assert.equal(c.grid.filter(Boolean).length,0);
});
