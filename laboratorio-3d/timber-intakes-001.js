// The real connection target is the original lumberyard grid owner and its
// original footprint. Keep this independent of the decorative mesh or roads.
export const TIMBER_TRAVEL=3;
export const TIMBER_LANES=Object.freeze([1,2,3].map(dx=>Object.freeze({
 id:'lumberyard.material-in.'+dx,companyId:'lumberyard',type:'material-input',
 dx,dz:4,dir:TIMBER_TRAVEL,height:.26
})));
export const timberAcceptsSide=(dx,dz,dir)=>dir===TIMBER_TRAVEL&&dz===4&&dx>=1&&dx<=3;
