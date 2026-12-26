// Vehicle models face local +Z. For a driver facing +Z, physical right is
// local -X; positive Three.js yaw turns the nose toward +X (driver's left).
// Keep this conversion on the shared input boundary, NOT in a model/pivot.
export const vehicleAxes=(held,analog=null)=>({
 throttle:analog?.throttleHeld?analog.throttle:Number(held.has('up'))-Number(held.has('down')),
 turn:analog?.steeringHeld?-analog.steering:Number(held.has('left'))-Number(held.has('right'))
});
export const driverRightAngle=(yaw,targetYaw)=>Math.atan2(Math.sin(yaw-targetYaw),Math.cos(yaw-targetYaw));
export const driverLookShift=delta=>-delta;
