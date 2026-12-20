// Vehicle models face local +Z. For a driver facing +Z, physical right is
// local -X; positive Three.js yaw turns the nose toward +X (driver's left).
// Keep this conversion on the shared input boundary, NOT in a model/pivot.
export const vehicleAxes=held=>({
 throttle:Number(held.has('up'))-Number(held.has('down')),
 turn:Number(held.has('left'))-Number(held.has('right'))
});
export const driverRightAngle=(yaw,targetYaw)=>Math.atan2(Math.sin(yaw-targetYaw),Math.cos(yaw-targetYaw));
export const driverLookShift=delta=>-delta;
