// Lot coordinates use cell centres. The unrotated doorway faces +Z (dir 1).
export const WORKSHOP_SIZE=8;
export const WORKSHOP_CENTER=(WORKSHOP_SIZE-1)/2;
// Base times are seconds. The electric assembler retains its 25% time discount.
export const componentRecipes={
 motoFrame:['Chassi de motocicleta','#577781',20,{steelpipe:6,steelsheet:2}],
 compactEngine:['Motor compacto a combustão','#83929b',30,{bar:4,gear:3,bearing:2,spring:2}],
 tire:['Pneu','#343b40',8,{rubber:3}],
 wheel:['Roda','#becbd2',10,{bar:2,bearing:1}],
 suspension:['Suspensão','#d68c37',12,{steelpipe:2,spring:2}],
 gearbox:['Caixa de transmissão','#899da9',15,{gear:3,bar:2,bearing:1}],
 fuelTank:['Tanque de combustível','#ae4833',10,{steelsheet:3,steelpipe:1}],
 // Industrial batteries are building kits. This smaller battery travels on belts.
 compactBattery:['Bateria compacta','#414b58',8,{steelsheet:1,cuplate:2,rubber:1}],
 wiringKit:['Sistema elétrico','#356875',12,{wire:4,compactBattery:1}],
 dronePropeller:['Hélice','#252b31',8,{plastic:2}],
 droneMotor:['Motor elétrico leve','#a4b5bd',15,{coil:2,bearing:1,bar:1}],
 droneFrame:['Chassi leve','#9caab0',15,{steelpipe:2,steelsheet:2}],
 circuitBoard:['Circuito eletrônico','#347154',12,{plastic:2,wire:2}],
 controlModule:['Módulo de controle','#354757',20,{circuitBoard:2,wire:2}],
 cameraModule:['Módulo de câmera','#33414b',15,{circuitBoard:1,glass:1,plastic:1}]
};
export const motorcycle={id:'trail',name:'Motocicleta de trilha',seconds:60,enabled:true,
 inputs:{motoFrame:1,compactEngine:1,tire:2,wheel:2,suspension:2,gearbox:1,fuelTank:1,wiringKit:1}};
export const dr01={id:'dr01',name:'DR-01 · Drone de Reconhecimento Industrial',seconds:60,enabled:true,product:'dr01',
 inputs:{dronePropeller:4,droneMotor:4,droneFrame:1,controlModule:1,cameraModule:1,compactBattery:1}};
export const workshopCatalog=Object.freeze([
 {id:'motorcycles',name:'Motocicletas',models:[motorcycle]},
 {id:'industrialProducts',name:'Produtos industriais',models:[dr01]}
]);
export const workshopMaterials=new Set([...Object.keys(motorcycle.inputs),...Object.keys(dr01.inputs)]);
// Porta de expedição: uma célula da abertura frontal, rotacionada como E1/E2.
export const workshopOutput=Array.from({length:4},(_,dir)=>{
 let x=3,z=WORKSHOP_SIZE-1;
 for(let i=0;i<(dir+3)%4;i++)[x,z]=[WORKSHOP_SIZE-1-z,x];
 return {x,z};
});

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

// Coordinates relative to the top-left cell. d is the incoming travel direction.
export const workshopInputs=Array.from({length:4},(_,dir)=>[1,6].map(col=>{
 let x=col,z=0;
 for(let i=0;i<(dir+3)%4;i++)[x,z]=[WORKSHOP_SIZE-1-z,x];
 return {x,z,d:dir};
}));
