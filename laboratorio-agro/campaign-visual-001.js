import * as T from 'three';

// Small roadside cooperative counter; the marked service area stays free.
export function addCampaignCounter(scene,p){
 const group=new T.Group();group.name='Balcão da Loja de Veículos';
 const wood=new T.MeshStandardMaterial({color:0x8b6342,roughness:.9});
 const steel=new T.MeshStandardMaterial({color:0x486348,roughness:.7});
 const canvas=new T.MeshStandardMaterial({color:0xd9b276,roughness:1});
 function box(m,x,y,z,w,h,d){
  const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);group.add(q);
 }
 box(steel,0,.06,0,.95,.12,.89);
 box(wood,0,.45,0,.81,.71,.67);
 box(wood,0,.83,0,.95,.10,.88);
 for(const x of [-.37,.37])box(steel,x,1.16,-.32,.055,.75,.055);
 box(steel,0,1.55,-.15,1.01,.06,.78);
 box(canvas,-.22,.95,0,.25,.16,.22);box(canvas,.12,.94,-.15,.22,.13,.27);
 group.position.set(p.x,0,p.z);scene.add(group);
}
export function makeHandTools(camera){
 const wood=new T.MeshStandardMaterial({color:0x987049,roughness:.8});
 const steel=new T.MeshStandardMaterial({color:0x747d77,roughness:.52});
 const canvas=new T.MeshStandardMaterial({color:0xc6a574,roughness:1});
 const root=new T.Group(),tools={};root.visible=false;camera.add(root);
 function add(group,g,m,x,y,z){
  const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);group.add(mesh);return mesh;
 }
 for(const name of ['plow','seed','harvest']){
  const pivot=new T.Group();root.add(pivot);tools[name]=pivot;
  if(name==='seed'){
   add(pivot,new T.SphereGeometry(.105,8,6),canvas,0,.08,0).scale.set(.83,1,.62);
   add(pivot,new T.CylinderGeometry(.046,.026,.055,8),canvas,0,.18,0);
  }else{
   const long=name==='plow';
   add(pivot,new T.CylinderGeometry(.018,.022,long?.48:.24,7),wood,0,long?.20:.11,0);
   const head=add(pivot,new T.BoxGeometry(long?.22:.14,.038,long?.10:.044),steel,
    long?0:-.03,long?.45:.243,-.02);
   if(!long){
    head.rotation.z=.35;
    const tip=add(pivot,new T.BoxGeometry(.044,.13,.039),steel,-.104,.216,-.02);tip.rotation.z=-.43;
   }
  }
 }
 return {use(name,swing){
  root.visible=!!tools[name];if(!root.visible)return;
  for(const [key,p] of Object.entries(tools))p.visible=key===name;
  root.position.set(.28,-.32-.055*swing,-.57);
  root.rotation.set(.42+.7*swing,0,-.57+.25*swing);
 }};
}
