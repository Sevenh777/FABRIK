import * as T from 'three';

export function createRaptorRouteVisual(scene,ground){
 const root=new T.Group(),mat=new T.MeshBasicMaterial({color:0x2bd3ff,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false});
 root.name='Rota selecionada na multimídia';scene.add(root);
 const guide=new T.Mesh(new T.BufferGeometry(),mat);root.add(guide);
 const mark=new T.Mesh(new T.ConeGeometry(.28,.77,10),new T.MeshBasicMaterial({color:0xffb95d}));
 mark.rotation.x=Math.PI;root.add(mark);root.visible=false;
 function show(route,target){
  root.visible=!!target; if(!target)return;
  mark.position.set(target.x,ground.sample(target.x,target.z).height+.88,target.z);
  const verts=[],index=[];
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i],l=Math.hypot(b.x-a.x,b.z-a.z);
   if(l<.01)continue;
   const ux=(b.z-a.z)/l*.086,uz=-(b.x-a.x)/l*.086,y=(q)=>Math.max(-.02,ground.sample(q.x,q.z).height)+.057;
   const ya=y(a),yb=y(b),j=verts.length/3;
   verts.push(a.x+ux,ya,a.z+uz,a.x-ux,ya,a.z-uz,b.x-ux,yb,b.z-uz,b.x+ux,yb,b.z+uz);
   index.push(j,j+1,j+2,j,j+2,j+3);
  }
  guide.visible=verts.length>0;guide.geometry.dispose();
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(index);
  if(verts.length)geo.computeBoundingSphere();guide.geometry=geo;
 }
 return {root,guide,mark,show};
}
