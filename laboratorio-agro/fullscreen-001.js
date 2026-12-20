// Fullscreen needs a trusted user gesture in a browser tab. The installed
// game's manifest can request the fullscreen display mode at launch.
export function bindAgroFullscreen(doc,button){
 const win=doc.defaultView,root=doc.documentElement;
 const request=root.requestFullscreen??root.webkitRequestFullscreen;
 const enabled=typeof request==='function'&&(doc.fullscreenEnabled??doc.webkitFullscreenEnabled??true);
 const installed=()=>win.matchMedia?.('(display-mode: fullscreen)')?.matches===true;
 const active=()=>!!(doc.fullscreenElement??doc.webkitFullscreenElement)||installed();
 if(!enabled||installed()){button.hidden=true;return;}
 let attempted=false,pending=false;
 const draw=()=>{button.hidden=active()||pending||!attempted;};
 function start(){
  if(pending||active())return;
  attempted=true;pending=true;draw();
  try{Promise.resolve(request.call(root)).catch(()=>{}).finally(()=>{pending=false;draw();});}
  catch{pending=false;draw();}
 }
 function first(e){
  if(attempted||active()||!e.isTrusted||doc.visibilityState==='hidden')return;
  if(e.type==='keydown'&&(e.repeat||/^(Escape|Tab|Alt|Shift|Control|Meta)$/.test(e.key)))return;
  if(win.navigator.userActivation?.isActive===false)return;
  start();
 }
 for(const type of ['pointerup','click','keydown'])doc.addEventListener(type,first,{capture:true,passive:true});
 doc.addEventListener('fullscreenchange',draw);doc.addEventListener('webkitfullscreenchange',draw);
 button.addEventListener('click',start);draw();
}
