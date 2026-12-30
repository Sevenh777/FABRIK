import {AURORA_ID,blocksAurora,auroraFloor} from './aurora-site-001.js?v=001';
import {ATLAS_ID,blocksAtlas,atlasFloor} from './atlas-site-001.js?v=001';
import {createAurora} from './aurora-inc-001.js?v=001';
import {createAtlas} from './atlas-inc-001.js?v=002';
import * as T from 'three';
import {companySites} from './village-roads-001.js?v=014';
import {NEXUS_ID,blocksNexus,nexusFloor} from './nexus-site-001.js?v=001';
import {createNexus} from './nexus-inc-001.js?v=001';
import {INFIN_ID,blocksInfin,infinFloor} from './infin-site-001.js?v=001';
import {createInfin} from './infin-inc-001.js?v=003';
import {VERTICE_ID,blocksVertice,verticeFloor} from './vertice-site-001.js?v=001';
import {createVertice} from './vertice-inc-001.js?v=001';
import {TIMBER_REGION} from './timber-site-001.js?v=004';
import {createTimber} from './timber-inc-001.js?v=005';
import {FERRUM_ID,selectFerrumFit,selectFerrumSign} from './ferrum-site-001.js?v=002';
import {createFerrum} from './ferrum-inc-001.js?v=002';
const accents={1:0x47a491,2:0x995447,3:0xa57c4e,5:0xe8b84d};
import {buildRoadSurface,roadGrain} from './road-surface-001.js?v=003';
export function createVillageScenery(scene){
 const root=new T.Group();root.name='village_roads';scene.add(root);
 const grain=new T.DataTexture(roadGrain(),64,64,T.RGBAFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;
 grain.generateMipmaps=true;grain.needsUpdate=true;
 const ground=new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:.97,polygonOffset:true,polygonOffsetFactor:-1});
 const cube=new T.BoxGeometry(),parts=new T.MeshStandardMaterial({roughness:.86});
 let current=null,ferrum=null,activeFit=null,timber=null,vertice=null,infin=null,nexus=null,atlas=null,aurora=null;
 function syncFerrum(core){
  const plan=core.publicRoads,site=plan?.sites.find(p=>p.id===FERRUM_ID);
  const fit=site&&(selectFerrumFit(core,site,plan)||selectFerrumSign(core,site,plan));
  if(!fit){if(activeFit)ferrum.detach();activeFit=null;return;}
  if(!ferrum)ferrum=createFerrum(scene);
  const key=[fit.x,fit.z,fit.yaw,!!fit.only,...(fit.approach||[]).map(p=>p.x+','+p.z)].join('|');
  if(key!==activeFit?.key)ferrum.setPose(fit);
  fit.key=key;
  activeFit=fit;
 }
 function sign(name,color){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=84;
  const c=canvas.getContext('2d');if(!c)return null;
  c.fillStyle='#202a26';c.fillRect(0,0,384,84);
  c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(0,0,384,8);
  c.font='bold 30px sans-serif';c.textAlign='center';c.fillStyle='#eee3ca';c.fillText(name,192,53,354);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const m=new T.SpriteMaterial({map:tex,depthWrite:false}),label=new T.Sprite(m);label.scale.set(4.4,.96,1);return label;
 }
 function sync(core){
  syncFerrum(core);
  if(current===core)return;
  timber?.dispose();timber=null;
  infin?.dispose();
  aurora?.dispose();
  aurora=core.publicRoads?.aurora?createAurora(scene,core.publicRoads.aurora):null;
  atlas?.dispose();
  atlas=core.publicRoads?.atlas?createAtlas(scene,core.publicRoads.atlas,core.publicRoads.sites.find(p=>p.id===ATLAS_ID)):null;
  nexus?.dispose();
  nexus=core.publicRoads?.nexus?createNexus(scene,core.publicRoads.nexus):null;
  infin=core.publicRoads?.infin?createInfin(scene,core.publicRoads.infin,core.publicRoads.sites.find(p=>p.id===INFIN_ID)):null;
  vertice?.dispose();
  vertice=core.publicRoads?.vertice?createVertice(scene,core.publicRoads.vertice):null;
  current=core;
  if(core.publicRoads?.timber)timber=createTimber(scene,core,core.publicRoads.timber);
  root.traverse(m=>{if(m.userData.terrain)m.geometry.dispose();if(m.isSprite){m.material.map.dispose();m.material.dispose();}if(m.isInstancedMesh)m.dispose();});
  root.clear();
  const plan=core.publicRoads;if(!plan)return;
  const color=new T.Color(),pose=new T.Object3D();
  for(const c of buildRoadSurface(core)){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(c.points,3));
   g.setAttribute('color',new T.Float32BufferAttribute(c.colors.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),3));
   g.setAttribute('uv',new T.Float32BufferAttribute(c.uv,2));
   g.setIndex(c.tri);g.computeVertexNormals();g.computeBoundingSphere();
   const m=new T.Mesh(g,ground);m.userData.terrain=true;m.receiveShadow=true;root.add(m);
  }
  for(const p of plan.sites){
   if(p.id===AURORA_ID||p.id===ATLAS_ID||p.id===NEXUS_ID||p.id===INFIN_ID||p.id===VERTICE_ID||p.id===FERRUM_ID||p.id===TIMBER_REGION)continue;
   const {id,x,z}=p,accent=accents[id],spec=[];
   const part=(u,v,y,w,d,h,hex,angle=0)=>spec.push([x+u,z+v,y,w,d,h,hex,angle]);
   if(p.build){
    part(0,4,.09,4.8,4.7,.18,0x55534a);
    part(0,4,1.05,4.4,4,2,0x56564a);
    part(0,4,2.14,4.7,4.2,.22,accent);
    part(.2,4,2.34,4.5,2.6,.29,0x3b4240);
    part(0,1.96,.94,1.8,.13,1.7,0x292f32);
    part(-1.55,1.92,1.38,.72,.11,.52,0x8ea69c);
    part(1.55,1.92,1.38,.72,.11,.52,0x8ea69c);
    part(0,1.8,1.94,2.6,.48,.13,accent);
    part(-1.55,5.5,2.64,.6,.7,.7,0x5c6054);
    part(-1.8,2.09,.32,.55,.55,.55,0x956d49);
   }else{
    // The actual sawmill is retained; its roadside sign marks the approach.
    part(0,-1.8,1,.12,.12,2,0x625745);
   }
   const m=new T.InstancedMesh(cube,parts,spec.length);
   for(let i=0;i<spec.length;i++){const [px,pz,y,w,d,h,hex,a]=spec[i];
    pose.position.set(px,y,pz);pose.rotation.set(0,a,0);pose.scale.set(w,h,d);pose.updateMatrix();m.setMatrixAt(i,pose.matrix);m.setColorAt(i,color.setHex(hex));}
   m.computeBoundingSphere();m.receiveShadow=true;root.add(m);
   const label=sign(companySites[id][0],accent);
   if(label){label.position.set(x,p.build?3.22:2.35,z+(p.build?2:-1.8));root.add(label);}
  }
 }
 return {sync,clears:i=>activeFit?.clear.has(i)||current?.publicRoads?.timber?.clear.has(i)||false,
  ferrumLot:()=>activeFit?.lot??activeFit?.clear,
  pickCompany(ray){
   let closest=null;
   for(const [model,pose] of [[vertice,current.publicRoads?.vertice],[infin,current.publicRoads?.infin],[nexus,current.publicRoads?.nexus],[atlas,current.publicRoads?.atlas],[aurora,current.publicRoads?.aurora]]){
    if(!model?.root.visible)continue;
    model.root.updateWorldMatrix(true,true);
    const hit=ray.intersectObject(model.root,true).find(h=>h.object.visible&&h.object.name!=='fundacao');
    if(hit&&(!closest||hit.distance<closest.distance))closest={index:current.idx(pose.door.x,pose.door.z),distance:hit.distance};
   }
   // FERRUM e TIMBER: só o prédio conta. Pátio e calçada seguem a célula tocada.
   const plan=current?.publicRoads,lot=activeFit?.lot??activeFit?.clear;
   for(const [model,index] of [[ferrum,lot&&[...lot][0]],[timber,plan?.timber?.owner]]){
    if(!model?.root.visible||!Number.isInteger(index))continue;
    model.root.updateWorldMatrix(true,true);
    const hit=ray.intersectObject(model.root,true).find(h=>h.object.isMesh&&h.object.visible&&h.point.y>.35);
    if(hit&&(!closest||hit.distance<closest.distance))closest={index,distance:hit.distance};
   }
   return closest;
  },
  floorAt:(x,z)=>(aurora?auroraFloor(current.publicRoads.aurora,x,z):null)??(atlas?atlasFloor(current.publicRoads.atlas,x,z):null)??(nexus?nexusFloor(current.publicRoads.nexus,x,z):null)??(infin?infinFloor(current.publicRoads.infin,x,z):null)??(vertice?verticeFloor(current.publicRoads.vertice,x,z):null),
  blocks:(x,z,r,vehicle=false)=>ferrum?.blocks(x,z,r)||timber?.blocks(x,z,r)||
   !!aurora&&blocksAurora(current.publicRoads.aurora,x,z,r)||
   !!atlas&&blocksAtlas(current.publicRoads.atlas,x,z,r)||
   !!nexus&&blocksNexus(current.publicRoads.nexus,x,z,r)||
   !!infin&&blocksInfin(current.publicRoads.infin,x,z,r,vehicle)||
   !!vertice&&blocksVertice(current.publicRoads.vertice,x,z,r,vehicle),
  update:(camera,frustum,frame)=>{if(frame){aurora?.update(camera,frustum,frame);atlas?.update(camera,frustum,frame);nexus?.update(camera,frustum,frame);infin?.update(camera,frustum,frame);vertice?.update(camera,frustum,frame);ferrum?.update(camera,frustum,frame);timber?.update(camera,frustum,frame);}}};
}
