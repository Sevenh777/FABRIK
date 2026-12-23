// Game-scale four-seat side-by-side; local +Z is forward. The wheel mounts
// are shared by the physics and the visual model.
export const UTV=Object.freeze({mass:850,cg:.67,rideHeight:.80,allTerrainDrive:true,wheels:[[-.80,1.12],[.80,1.12],[-.80,-1.12],[.80,-1.12]],tire:.335,rest:.46,mount:-.055,travel:.30,
 inertia:[800,740,230],stiffness:43,compression:6.4,relaxation:7.4,maxForce:9500,topSpeed:21,acceleration:5.8,steerLow:.67,steerHigh:.14,waterLimit:.50,
 hulls:[[0,-.065,0,.48,.23,1.30],[0,.09,1.29,.49,.14,.23],[0,.07,-1.29,.51,.17,.24],[0,.53,-.08,.46,.39,1.02]]});
