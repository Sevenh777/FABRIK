// Borrowed machinery stays within the selected experimental plot. No fleet,
// factory or world-collision state is changed.
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function createFarmDrive(plot,tool,work){
 const xmin=plot.x-.27,zmin=plot.z-.27,xmax=plot.x+plot.width-.73,zmax=plot.z+plot.depth-.73;
 let x=plot.x,z=plot.z,dx=0,dz=1,down=false;
 const speed=tool==='harvest'?2.9:3.6;
 const clamp=(a,lo,hi)=>Math.min(hi,Math.max(lo,a));
 return {get x(){return x;},get z(){return z;},get yaw(){return Math.atan2(dx,dz);},get down(){return down;},
  toggle(){down=!down;return down;},
  update(dt,dir){
   if(!DIR[dir]||!Number.isFinite(dt)||dt<=0)return {changed:0,travel:0,full:false};
   [dx,dz]=DIR[dir];
   const step=Math.min(dt,.15)*speed;
   const nx=clamp(x+dx*step,xmin,xmax),nz=clamp(z+dz*step,zmin,zmax);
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
