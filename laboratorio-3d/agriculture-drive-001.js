// Borrowed machinery stays within the plot and, only for the combine, the
// validated delivery apron. No fleet, factory or collision state is altered.
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const rect=(x,z,width,depth)=>({x,z,width,depth});
const bounds=r=>[[r.x-.27,r.x+r.width-.73],[r.z-.27,r.z+r.depth-.73]];
export function chooseFarmDock(p,free){
 const e=p.x+p.width,s=p.z+p.depth,options=[];
 if(p.depth>=2)options.push([rect(e,s-2,2,2),rect(e-1,s-2,3,2)],[rect(p.x-2,p.z,2,2),rect(p.x-2,p.z,3,2)]);
 if(p.width>=2)options.push([rect(e-2,s,2,2),rect(e-2,s-1,2,3)],[rect(p.x,p.z-2,2,2),rect(p.x,p.z-2,2,3)]);
 for(const [a,approach] of options)if(free(a))return {...a,approach,centerX:a.x+.5,centerZ:a.z+.5,external:true};
 const a=rect(e-1,s-1,1,1);
 return {...a,approach:null,centerX:a.x,centerZ:a.z,external:false};
}
export function atFarmDock(d,x,z){
 return !!d&&Number.isFinite(x)&&Number.isFinite(z)&&Math.max(Math.abs(x-d.centerX),Math.abs(z-d.centerZ))<=(d.external?.79:.49);
}
export function createFarmDrive(plot,tool,work,dock=null){
 const b=bounds(plot),a=tool==='harvest'&&dock?.approach?bounds(dock.approach):null;
 let x=plot.x,z=plot.z,dx=0,dz=1,down=false;
 const speed=tool==='harvest'?2.9:3.6;
 const includes=(v,[lo,hi])=>v>=lo-1e-7&&v<=hi+1e-7;
 function stepAxis(axis,from,cross,amount){
  const normal=includes(cross,b[1-axis]),apron=a&&includes(cross,a[1-axis]);
  let lo,hi;
  if(normal&&apron){lo=Math.min(b[axis][0],a[axis][0]);hi=Math.max(b[axis][1],a[axis][1]);}
  else if(normal){[lo,hi]=b[axis];}
  else if(apron){[lo,hi]=a[axis];}
  else return from;
  return Math.min(hi,Math.max(lo,from+amount));
 }
 return {get x(){return x;},get z(){return z;},get yaw(){return Math.atan2(dx,dz);},get down(){return down;},
  get docked(){return atFarmDock(dock,x,z);},
  toggle(){down=!down;return down;},
  update(dt,dir){
   if(!Object.hasOwn(DIR,dir)||!Number.isFinite(dt)||dt<=0)return {changed:0,travel:0,full:false};
   [dx,dz]=DIR[dir];
   const step=Math.min(dt,.15)*speed;
   const nx=dx?stepAxis(0,x,z,dx*step):x,nz=dz?stepAxis(1,z,x,dz*step):z;
   const travel=Math.hypot(nx-x,nz-z);
   let changed=0,full=false;
   if(down&&travel>0){
    const n=Math.ceil(travel/.19);
    for(let i=0;i<=n;i++){
     const r=work(x+(nx-x)*i/n,z+(nz-z)*i/n,dx,dz);
     changed+=r.changed??0;full||=!!r.full;
    }
   }
   x=nx;z=nz;return {changed,travel,full};
  }
 };
}
