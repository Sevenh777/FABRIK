// Orthographic projection: all equal-sized machines share a screen scale.
// CSS pixels make zoom thresholds independent of device pixel ratio.
export function projectedSize(viewHeight,top,bottom,zoom){
  return 2.6*viewHeight*zoom/Math.max(.0001,top-bottom);
}
export function chooseLOD(px,previous,setting){
  if(setting==='off')return 0;
  if(setting==='1')return 1;
  if(setting==='2')return 2;
  if(previous===0){if(px<21)return 2;if(px<64)return 1;return 0;}
  if(previous===1){if(px>80)return 0;if(px<21)return 2;return 1;}
  if(previous===2){if(px>80)return 0;if(px>29)return 1;return 2;}
  return px>=72?0:px>=25?1:2;
}
export function copies(key,level){
  return key==='roller'?8:key==='ore'?(level===1?2:3):1;
}
