import * as T from 'three';
import {companySites} from './village-roads-001.js?v=001';
const accents={0:0xc49044,1:0x47a491,2:0x995447,3:0xa57c4e,5:0xe8b84d,6:0x5a9da1,7:0x637ac2,8:0xb47d78};
const hue=(x,z)=>((Math.imul(x+17,15485863)^Math.imul(z+34,32452843))>>>0)%43/100;
export function createVillageScenery(scene){
 const root=new T.Group();root.name='village_roads';scene.add(root);
 const ground=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,polygonOffset:true,polygonOffsetFactor:-1});
 const cube=new T.BoxGeometry(),parts=new T.MeshStandardMaterial({roughness:.86});
 let current=null;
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
  if(current===core)return;
  current=core;
  root.traverse(m=>{if(m.userData.terrain)m.geometry.dispose();if(m.isSprite){m.material.map.dispose();m.material.dispose();}if(m.isInstancedMesh)m.dispose();});
  root.clear();
  const plan=core.publicRoads;if(!plan)return;
  const chunks=new Map(),track=new Set(plan.spine),color=new T.Color(),pose=new T.Object3D();
  function quad(x,z,width,length,y,rgb){
   const key=Math.floor(x/24)+':'+Math.floor(z/24);let c=chunks.get(key);
   if(!c)chunks.set(key,c={points:[],colors:[],tri:[]});
   const a=c.points.length/3,w=width/2,l=length/2;
   c.points.push(x-w,y,z-l,x+w,y,z-l,x-w,y,z+l,x+w,y,z+l);
   c.tri.push(a,a+2,a+1,a+1,a+2,a+3);for(let j=0;j<4;j++)c.colors.push(rgb.r,rgb.g,rgb.b);
  }
  for(let i=0;i<plan.mask.length;i++){
   if(!plan.mask[i])continue;
   const {x,z}=core.coords(i),wet=core.waterAt(i);
   color.setHex(wet?0x776043:track.has(i)?0x9a7d53:0x8d7855).multiplyScalar(.82+hue(x,z)*.72);
   quad(x,z,1,1,wet?.017:.012,color);
   if(wet){color.setHex(0x5f4d36);for(const dz of [-.32,0,.32])quad(x,z,.98,.036,.024,color);}
  }
  for(const c of chunks.values()){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(c.points,3));g.setAttribute('color',new T.Float32BufferAttribute(c.colors,3));
   g.setIndex(c.tri);g.computeVertexNormals();g.computeBoundingSphere();
   const m=new T.Mesh(g,ground);m.userData.terrain=true;m.receiveShadow=true;root.add(m);
  }
  for(const p of plan.sites){
   const {id,x,z}=p,accent=accents[id],spec=[];
   const part=(u,v,y,w,d,h,hex,angle=0)=>spec.push([x+u,z+v,y,w,d,h,hex,angle]);
   if(p.build){
    part(0,4,.09,4.8,4.7,.18,0x55534a);
    if(id===3||id===6){
     // Timber hamlet/resupply post: two separate sheds and a loading yard.
     part(-1.12,4.6,.9,2.12,2.5,1.63,id===3?0x65513c:0x475d55);
     part(-1.12,4.6,1.84,2.32,2.7,.19,accent);
     part(-1.12,3.33,.82,1,.08,1.2,0x2f3933);
     part(1.12,5,.78,1.9,1.84,1.37,id===3?0x6d573e:0x6d7e73);
     part(1.12,5,1.53,2.12,2.1,.16,0x3a4240);
     for(const x of [.57,1.08,1.59])part(x,2.85,.32,.43,.9,.39,id===3?0x936946:0x807549);
    }else{
     part(0,4,1.05,4.4,4,2,0x56564a);
     part(0,4,2.14,4.7,4.2,.22,accent);
     part(.2,4,2.34,4.5,2.6,.29,0x3b4240);
     part(0,1.96,.94,1.8,.13,1.7,0x292f32);
     part(-1.55,1.92,1.38,.72,.11,.52,0x8ea69c);
     part(1.55,1.92,1.38,.72,.11,.52,0x8ea69c);
     part(0,1.8,1.94,2.6,.48,.13,accent);
     part(-1.55,5.5,2.64,.6,.7,.7,0x5c6054);
     if(id===5){part(1,4,2.74,1.65,1.7,.08,0x285066,.24);part(-.9,4,2.74,1.65,1.7,.08,0x285066,.24);}
     if(id===2||id===7){part(1.56,5.3,2.55,.67,.67,3,0x56524f);part(1.56,5.3,4.1,.85,.84,.18,accent);}
     part(-1.8,2.09,.32,.55,.55,.55,0x956d49);
    }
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
 return {sync};
}
