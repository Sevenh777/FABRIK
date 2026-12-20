// Agro-only surface hazards derived from the saved road layout, not world collisions.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const blend=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{const q=clamp(t);return q*q*(3-2*q);};
const hash=(x,z)=>((Math.imul(x+763,374761393)^Math.imul(z+437,668265263))>>>0)%997/997;
export function placeRoadMud(w,spawn,limit=5){
 const spine=new Set(w.publicRoads.spine),marked=w.publicRoads.sites??[],candidates=[];
 for(const i of spine){
  const {x,z}=w.coords(i),d=dist({x,z},spawn);
  if(d<13||marked.some(p=>dist(p,{x,z})<8))continue;
  for(const axis of ['x','z']){
   const coord=(l,s)=>axis==='z'?w.idx(x+s,z+l):w.idx(x+l,z+s);
   let safe=true;
   for(let l=-5;l<=5&&safe;l++){
    if(!spine.has(coord(l,0))){safe=false;break;}
    for(let s=-1;s<=1;s++)if(w.waterAt(coord(l,s))||w.publicRoads.buildings[coord(l,s)]||
      w.grid[coord(l,s)]||w.land[coord(l,s)]!=null||w.protectedCells.has(coord(l,s))||s!==0&&spine.has(coord(l,s))){safe=false;break;}
   }
   if(safe){const side=hash(x,z)<.5?-1:1,offset=side*.29;
    candidates.push({id:i,x:x+(axis==='z'?offset:0),z:z+(axis==='x'?offset:0),
     roadX:x,roadZ:z,axis,side,halfLength:2.25+hash(z,x)*.60,halfWidth:.77+hash(x+1,z)*.10,d});
   }
  }
 }
 candidates.sort((a,b)=>a.d-b.d||a.id-b.id);
 const placed=[];
 for(const p of candidates){if(placed.length>=limit)break;if(placed.every(q=>dist(q,p)>25))placed.push(p);}
 return placed;
}
export function mudCoordinates(p,along,cross){
 return p.axis==='z'?{x:p.x+cross,z:p.z+along}:{x:p.x+along,z:p.z+cross};
}
export function mudStrength(p,x,z){
 const along=p.axis==='z'?z-p.z:x-p.x,cross=p.axis==='z'?x-p.x:z-p.z;
 const r=Math.hypot(along/p.halfLength,cross/p.halfWidth);
 return 1-smooth((r-.22)/.78);
}
export function roadMudAt(patches,x,z){
 for(const p of patches){
  if(Math.abs(p.x-x)>3||Math.abs(p.z-z)>3)continue;
  const strength=mudStrength(p,x,z);
  if(strength>0)return {patch:p,strength};
 }
 return null;
}
// Reversing always regains grip. It never teleports or clears physical obstacles.
// The latch only lasts for the current patch; it is not a saved vehicle state.
export function createMudTraction(patches,kind){
 let patch=null,bogTime=0,reverseTime=0,stuck=false,recovering=false;
 return {step(p,dt,throttle,load=0){
  const hit=roadMudAt(patches,p.x,p.z);
  if(!hit||hit.patch!==patch){patch=hit?.patch??null;bogTime=reverseTime=0;stuck=recovering=false;}
  if(!hit)return {throttle,spin:0,state:''};
  const depth=hit.strength,t=clamp(dt,0,.10),drive=Math.abs(throttle),speed=Math.abs(p.speed??0);
  const weight=clamp(load/(kind==='compact'?24:32));
  const prone=kind==='truck'||kind==='compact'&&load>=12;
  const deep=depth>=blend(.88,.75,weight);
  const losingGrip=depth>blend(.72,.57,weight)&&speed<blend(1.10,1.62,weight);
  if(prone&&!recovering&&throttle>.15&&(deep||losingGrip)){
   bogTime+=t;if(bogTime>=(deep?.115:.24))stuck=true;
  }else if(!stuck)bogTime=Math.max(0,bogTime-t*2);
  if(stuck&&throttle<-.13){
   reverseTime+=t;
   if(reverseTime>=.70){stuck=false;recovering=true;}
  }else if(stuck)reverseTime=Math.max(0,reverseTime-t);
  if(stuck&&throttle>=0)return {throttle:0,spin:drive*t*2.3,state:'stuck',stop:true,depth};
  const discount=stuck?.66:recovering?.29:kind==='truck'?blend(.51,.63,weight):kind==='compact'?blend(.27,.58,weight):.23;
  return {throttle:throttle*(1-depth*discount),spin:drive*t*depth*(stuck?1.50:.54),
   state:stuck?'reverse':recovering?'freeing':depth>.38?'slip':'',depth};
 }};
}
export const mudStatusText={
 slip:'Rodas patinando na lama.',
 stuck:'Atolado! Endireite o volante e segure a ré.',
 reverse:'Segure a ré para ganhar tração.',
 freeing:'Tração recuperada. Saia da lama.'
};
