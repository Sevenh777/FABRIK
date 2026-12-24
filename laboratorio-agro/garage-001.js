// Parking is real world-space storage, not a second inventory or a clone.
export const GARAGE_SIZE=Object.freeze({width:28,depth:22});
export const GARAGE_IDS=Object.freeze(['compact','tractor','medium','tracked','combine','truck','bike','raptor','utv','grader','excavator','plane','backhoe']);
export function validGarage(w,s){return !!s&&Number.isInteger(s.x)&&Number.isInteger(s.z)&&s.x>=2&&s.z>=2&&s.x+GARAGE_SIZE.width<=w.W-2&&s.z+GARAGE_SIZE.depth<=w.H-2;}
export function garageContains(site,x,z,pad=0){return !!site&&x>=site.x-.5-pad&&x<=site.x+GARAGE_SIZE.width-.5+pad&&z>=site.z-.5-pad&&z<=site.z+GARAGE_SIZE.depth-.5+pad;}
export function garageBays(site){
 if(!site)return [];
 const list=[];
 for(let col=0;col<6;col++)list.push({id:col,x:site.x+2+col*4,z:site.z+4,yaw:0,plane:false});
 for(let col=0;col<5;col++)list.push({id:6+col,x:site.x+2+col*4,z:site.z+17,yaw:Math.PI,plane:false});
 list.push({id:11,x:site.x+24,z:site.z+17,yaw:Math.PI,plane:true});
 return list;
}
export function locateGarage(w,anchor,clear){
 // One integral mask; candidates cost O(1), only generated once per save.
 const stride=w.W+1,mask=new Uint32Array(stride*(w.H+1));
 for(let z=0;z<w.H;z++){let row=0;for(let x=0;x<w.W;x++){
  row+=clear(w.idx(x,z),x,z)?0:1;mask[(z+1)*stride+x+1]=row+mask[z*stride+x+1];
 }}
 const {width,depth}=GARAGE_SIZE;let best=null,score=Infinity;
 for(let z=3;z+depth<w.H-3;z++)for(let x=3;x+width<w.W-3;x++){
  const n=mask[(z+depth)*stride+x+width]-mask[z*stride+x+width]-mask[(z+depth)*stride+x]+mask[z*stride+x];
  if(n)continue;
  const d=Math.hypot(x+width*.5-anchor.x,z+depth*.5-anchor.z);
  if(d<score){score=d;best={x,z};}
 }
 return best;
}
export function createGarage(site,old=[]){
 const bays=garageBays(site),slots=new Map();
 if(Array.isArray(old))for(const [id,index] of old.filter(Array.isArray)){
  const q=bays[index];
  if(!GARAGE_IDS.includes(id)||!q||q.plane!==(id==='plane')||slots.has(id)||[...slots.values()].includes(index))continue;
  slots.set(id,index);
 }
 return {site,bays,stored:id=>slots.has(id),slot:id=>bays[slots.get(id)],snapshot:()=>[...slots],
  available(id,free){return !GARAGE_IDS.includes(id)||slots.has(id)?null:bays.find(q=>q.plane===(id==='plane')&&![...slots.values()].includes(q.id)&&free(q))??null;},
  park(id,slot,move){if(!slot||slot!==bays[slot.id]||!GARAGE_IDS.includes(id)||slot.plane!==(id==='plane')||slots.has(id)||[...slots.values()].includes(slot.id)||!move(slot))return false;slots.set(id,slot.id);return true;},
  retrieve:id=>slots.delete(id),releaseAll:()=>slots.clear(),
  reconcile(pose){for(const [id,index] of slots){const p=pose(id),q=bays[index];if(!p||Math.hypot(p.x-q.x,p.z-q.z)>.75)slots.delete(id);}}
 };
}
