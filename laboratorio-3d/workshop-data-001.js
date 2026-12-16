// Lot coordinates use cell centres. The unrotated doorway faces +Z (dir 1).
export const WORKSHOP_SIZE=8;
export const WORKSHOP_CENTER=(WORKSHOP_SIZE-1)/2;
export const workshopCatalog=Object.freeze([
 {id:'motorcycles',name:'Motocicletas',models:[]}
]);

export function workshopCells(x,z){
 return Array.from({length:WORKSHOP_SIZE**2},(_,i)=>({
  x:x+i%WORKSHOP_SIZE,z:z+Math.floor(i/WORKSHOP_SIZE)
 }));
}

const anchors={assembly:[0,-.75],storage:[2.55,-2.8],exit:[0,3.25]};
const forward=[[1,0],[0,1],[-1,0],[0,-1]];
export function workshopPoint({x,z,dir},key){
 const [u,v]=anchors[key],[dx,dz]=forward[dir];
 return {x:x+WORKSHOP_CENTER+u*dz+v*dx,z:z+WORKSHOP_CENTER-u*dx+v*dz};
}

// Local wall and equipment envelopes [left, back, right, front]. The apron
// and centre aisle are reserved for building, but traversable on foot.
const obstacles=[
 [-3.92,-3.92,3.92,-3.68],
 [-3.92,-3.68,-3.65,2.26],[3.65,-3.68,3.92,2.26],
 [-3.92,2,-2,2.30],[2,2,3.92,2.30],
 [-3.7,-3.68,-2.98,1.78],[2.98,-3.68,3.7,1.78],
 [-2.98,-3.68,2.98,-3.04]
];
export function workshopBlocked(origin,dir,x,z,r){
 const [dx,dz]=forward[dir];
 x-=origin.x+WORKSHOP_CENTER;z-=origin.z+WORKSHOP_CENTER;
 const u=x*dz-z*dx,v=x*dx+z*dz;
 for(const [left,back,right,front] of obstacles){
  const a=Math.max(left-u,0,u-right),b=Math.max(back-v,0,v-front);
  if(a*a+b*b<r*r)return true;
 }
 return false;
}
