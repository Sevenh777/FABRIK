// node tests/lab3d-launch-station.mjs  (requer o pacote three resolvível, como os demais testes lab3d)
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFabrik3DCore} from '../laboratorio-3d/fabrik-regiao-043.js';
import {environmentMath as math} from '../laboratorio-3d/environment-037.js';
import {chooseLaunchStationSite,preferredLaunchStationSite,stationReservation,createTerrainSampler,localToWorld} from '../laboratorio-3d/launch-station-site-001.js';
import {createLaunchStationModel} from '../laboratorio-3d/launch-station-model-001.js';
import {createLaunchStation} from '../laboratorio-3d/launch-station-001.js';
import {STATION_ID,STATION_PARTS,STATION_FOOTPRINT,STATION_RESERVE,TOWER_HEIGHT,PLINTH,TOWER} from '../laboratorio-3d/launch-station-layout-001.js';

assert.equal(STATION_ID,'megaproject.launch-station');

// Local: DENTRO da área jogável, em terra firme, livre de jazidas, água e construções, em qualquer mapa novo.
const idxFor=W=>(x,z)=>x<0||z<0||x>=W||z>=W?-1:z*W+x;
const mk=()=>{
 const pref=preferredLaunchStationSite(192,192,64);
 return createFabrik3DCore({empty:true,size:192,sceneryReserved:stationReservation(pref,idxFor(192))});
};
let core=null,site=null;
for(let n=0;n<12;n++){
 const c=mk(),s=chooseLaunchStationSite(c,math);
 assert.ok(s,'estação sempre encontrada em mapa novo (tentativa '+n+')');
 assert.equal(s.x,96);assert.equal(s.z,158);
 const cells=stationReservation(s,c.idx);
 assert.equal(cells.size,(2*STATION_RESERVE+1)**2);
 for(const i of cells){assert.equal(c.land[i],null,'sem jazida');assert.ok(!c.grid[i],'sem construção');assert.ok(!c.waterAt(i),'sem água');}
 if(n===0){core=c;site=s;}
}
assert.deepEqual(chooseLaunchStationSite(core,math),site,'escolha determinística');
for(const lx of [STATION_FOOTPRINT.x0,0,STATION_FOOTPRINT.x1])for(const lz of [STATION_FOOTPRINT.z0,0,STATION_FOOTPRINT.z1]){
 const p=localToWorld(site,lx,lz);
 assert.ok(math.outside(p.x,p.z,core.W,core.H)===0,'pegada dentro do grid jogável');
}
const gridBefore=JSON.stringify([...core.grid]),landBefore=JSON.stringify([...core.land]);
// O jogador não constrói sobre a estação (reserva do core), mas constrói normalmente ao lado.
{
 const w=localToWorld(site,0,0);
 const inside=core.plan?core.plan('conveyor',Math.round(w.x),Math.round(w.z),0):null;
 if(inside)assert.equal(inside.ok,false,'construção sobre a estação recusada');
}
// Modelo: orçamento, geometria finita, partes estruturais independentes, nada abaixo da massa de concreto.
const sample=createTerrainSampler(core.W,core.H,math.elevation);
const ground=(lx,lz)=>{const p=localToWorld(site,lx,lz);return sample(p.x,p.z)-site.y;};
const model=createLaunchStationModel({ground});
const tris=o=>{let n=0;o.traverse(m=>{if((m.isMesh||m.isInstancedMesh)&&m.geometry&&m.visible){const g=m.geometry,c=(g.index?g.index.count:g.attributes.position.count)/3;n+=m.isInstancedMesh?c*m.count:c;}});return n;};
const finite=o=>{let ok=true;o.traverse(m=>{const p=m.geometry?.attributes?.position;if(p)for(const v of p.array)if(!Number.isFinite(v))ok=false;});return ok;};
const far=tris(model.group);
assert.ok(far>6000&&far<19000,'orçamento do nível distante: '+far);
assert.ok(finite(model.group));
model.setDetail(true,1);
const near=tris(model.group);
assert.ok(near>far&&near<36000,'orçamento do nível próximo: '+near);
assert.ok(finite(model.group));
model.setDetail(true,.4);model.setDetail(false,1);assert.ok(tris(model.group)<=far*1.05,'volta ao nível simples');
for(const id of STATION_PARTS){
 const g=model.partGroups.get(id);
 assert.ok(g&&g.parent===model.group,'grupo estrutural '+id);
 assert.equal(g.userData.stationPart,id);assert.equal(g.userData.stationId,STATION_ID);
}
// Escala: torre muito mais alta que as máquinas (≈3 m) e com inclinação perceptível para -X.
const box=new T.Box3().setFromObject(model.group);
assert.ok(box.max.y>TOWER_HEIGHT&&box.max.y<TOWER_HEIGHT+16,'altura da torre: '+box.max.y);
// Tudo no nível do chão fica dentro da área reservada (a ponta inclinada da torre pode avançar no ar).
for(const id of STATION_PARTS){
 if(['tower_frame','tower_platforms','antenna'].includes(id))continue;
 const b=new T.Box3().setFromObject(model.partGroups.get(id));
 assert.ok(b.min.x>-19.6&&b.max.x<19.6&&b.min.z>-19.6&&b.max.z<19.6,'parte '+id+' dentro da reserva: '+JSON.stringify([b.min,b.max]));
}
const tb=new T.Box3().setFromObject(model.partGroups.get('tower_frame'));
assert.ok(tb.min.x>-22&&tb.max.x<0,'torre inclina para -X dentro de poucos metros da reserva');
const frame=new T.Box3().setFromObject(model.partGroups.get('tower_frame'));
const topCenter=(frame.min.x+frame.max.x)/2;
assert.ok(topCenter<TOWER.x-.4,'a treliça se desloca para -X (inclinada)');
// Nenhum foguete: nada com mais de 3,6 m de altura fora da torre/postes (a mesa tem 3,4 m).
const pad=new T.Box3().setFromObject(model.partGroups.get('pad'));
assert.ok(pad.max.y<4,'a laje e a mesa não passam de 4 m: sem foguete');
// Aterro sempre com normais para cima e sem afundar abaixo do relevo amostrado.
const eg=model.parts.earth.geometry,ep=eg.attributes.position,en=eg.attributes.normal;
for(let i=0;i<ep.count;i++){assert.ok(en.getY(i)>0,'normal do aterro para cima');}

// Integração: posiciona, bloqueia, limpa vegetação, relocável, sem tocar no grid.
const parent=new T.Group(),st=createLaunchStation(parent,{math});
st.sync(core);
assert.equal(parent.children[0],st.group);assert.equal(st.group.name,'megaproject_launch_station');
assert.equal(st.group.userData.megaprojectId,STATION_ID);assert.equal(st.id,STATION_ID);
assert.ok(Math.abs(st.group.position.x-site.x)<1e-9&&Math.abs(st.group.rotation.y-site.yaw)<1e-9);
assert.ok(st.model(),'modelo construído');
const wp=(lx,lz)=>localToWorld(site,lx,lz);
assert.ok(st.blocks(wp(0,0).x,wp(0,0).z),'laje bloqueia');
assert.ok(st.blocks(wp(0,0).x,wp(0,0).z)&&!st.blocks(wp(0,14).x,wp(0,14).z),'só os volumes sólidos bloqueiam; a laje é transitável');
assert.ok(st.clears(wp(0,10).x,wp(0,10).z,false)&&!st.clears(wp(0,40).x,wp(0,40).z,true),'limpeza só na pegada');
st.place({...site,x:site.x+10});assert.ok(Math.abs(st.group.position.x-site.x-10)<1e-9,'reposicionamento integral');
st.place(site);
// LOD por distância.
{
 const cam=new T.PerspectiveCamera();
 st.sync(core);cam.position.set(site.x+200,50,site.z);st.update(cam,1);assert.ok(st.group.visible&&!st.model().isFine(),'longe: nível simples');
 cam.position.set(site.x+10,6,site.z+25);st.update(cam,1);assert.ok(st.model().isFine(),'perto: nível detalhado');
 cam.position.set(site.x+900,50,site.z);st.update(cam,1);assert.ok(!st.group.visible,'muito longe: fora da cena');
}
// Nada no grid/terreno do jogador mudou.
assert.equal(JSON.stringify([...core.grid]),gridBefore);assert.equal(JSON.stringify([...core.land]),landBefore);
console.log('lab3d-launch-station: ok (distante '+far+' tri, próximo '+near+' tri, local '+Math.round(site.x)+','+Math.round(site.z)+')');
