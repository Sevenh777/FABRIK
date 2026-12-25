import * as T from 'three';

export function addTrialMarker(scene,p){
 const root=new T.Group(),color=p.kind==='ferrum'?0xd89242:0x93bd65;
 const ring=new T.Mesh(new T.RingGeometry(.42,.72,20).rotateX(-Math.PI*.5),new T.MeshBasicMaterial({color,transparent:true,opacity:.92,depthWrite:false}));
 ring.position.y=.056;root.add(ring);
 const board=document.createElement('canvas');board.width=320;board.height=78;
 const ctx=board.getContext('2d');
 ctx.fillStyle='#192c23';ctx.fillRect(0,0,320,78);
 ctx.lineWidth=6;ctx.strokeStyle=p.kind==='ferrum'?'#dea762':'#abd28a';ctx.strokeRect(3,3,314,72);
 ctx.fillStyle='#fff4d8';ctx.font='bold 29px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(p.sign??(p.kind==='ferrum'?'TROCA DE MINÉRIO':'LOJA AGRÍCOLA'),160,38);
 const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;
 const sign=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
 sign.position.y=1.52;sign.scale.set(3.55,.86,1);root.add(sign);
 root.position.set(p.x,0,p.z);scene.add(root);return root;
}
export function addTrialMill(scene,p){
 const root=new T.Group(),wheel=new T.Group(),parts=[];
 const colors=[0x505b51,0xd1b172,0x375b48,0xb1b7aa,0x2e332b];
 const mats=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.85}));
 function mesh(g,k,x,y,z,parent=root){
  const m=new T.Mesh(g,mats[k]);m.position.set(x,y,z);parts.push(m);parent.add(m);return m;
 }
 const box=(k,x,y,z,w,h,d,parent)=>mesh(new T.BoxGeometry(w,h,d),k,x,y,z,parent);
 const cyl=(k,x,y,z,up,down,h,parent)=>mesh(new T.CylinderGeometry(up,down,h,7),k,x,y,z,parent);
 box(0,0,.046,0,.88,.09,.84);
 for(const x of [-.31,.31])for(const z of [-.28,.28])box(2,x,.28,z,.075,.42,.075);
 box(2,0,.47,0,.66,.18,.53);
 cyl(3,0,.84,0,.30,.11,.38).rotation.y=Math.PI/4;
 box(1,0,1.028,0,.33,.025,.32);
 box(3,0,.42,.325,.25,.12,.20).rotation.x=.2;
 box(1,0,.13,.34,.25,.12,.22);
 wheel.position.set(.36,.52,0);root.add(wheel);
 cyl(4,0,0,0,.14,.14,.037,wheel).rotation.z=Math.PI*.5;
 for(let i=0;i<4;i++)box(1,0,0,0,.045,.25,.027,wheel).rotation.x=i*Math.PI*.25;
 root.position.set(p.x,.027,p.z);scene.add(root);
 return {root,spin:dt=>{wheel.rotation.x=(wheel.rotation.x+dt*8)%(2*Math.PI);},
  dispose(){root.removeFromParent();parts.forEach(m=>m.geometry.dispose());mats.forEach(m=>m.dispose());}};
}
