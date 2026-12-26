// Poll once in the render loop. No events are synthesized on the game canvas.
export function stickAxis(v=0){
 const magnitude=Math.abs(v);
 return magnitude<=.18?0:Math.sign(v)*Math.min(1,(magnitude-.18)/.82)**1.4;
}
function navigate(root,step,adjust){
 const controls=[...root.querySelectorAll('button:not(:disabled),summary,select:not(:disabled),input[type=number]:not(:disabled),input[type=checkbox]:not(:disabled),input[type=range]:not(:disabled)')]
  .filter(n=>n.getClientRects().length&&!n.closest('[hidden]'));
 if(!controls.length)return;
 const current=document.activeElement,i=controls.indexOf(current);
 if(adjust&&i>=0){
  if(current.tagName==='SELECT'){
   const j=Math.max(0,Math.min(current.options.length-1,current.selectedIndex+step));
   if(j!==current.selectedIndex){current.selectedIndex=j;current.dispatchEvent(new Event('change',{bubbles:true}));}
   return;
  }
  if(current.type==='number'||current.type==='range'){
   if(step>0)current.stepUp();else current.stepDown();
   for(const name of ['input','change'])current.dispatchEvent(new Event(name,{bubbles:true}));
   return;
  }
 }
 const next=controls[i<0?(step>0?0:controls.length-1):(i+step+controls.length)%controls.length];
 next.focus({preventScroll:true});
 next.scrollIntoView({block:'nearest',inline:'nearest'});
}
export function createGamepad({modal,back,action,motion,connected,held=()=>{}}){
 let index=null,previous=0,repeat=0,lastDirection=0,failed=false,consumeRT=false,holding=false;
 // Só avisa na mudança: um controle parado não interrompe o toque nem o teclado.
 const setHeld=on=>{if(on!==holding)held(holding=on);};
 function reset(){
  setHeld(false);
  if(index!==null)connected(false);
  index=null;consumeRT=false;previous=lastDirection=repeat=0;
 }
 window.addEventListener('blur',reset);
 window.addEventListener('gamepaddisconnected',e=>{if(index===e.gamepad.index)reset();});
 return function poll(dt){
  if(failed||!navigator.getGamepads||document.hidden||!document.hasFocus()){reset();return;}
  let pads;
  try{pads=navigator.getGamepads();}catch{failed=true;reset();return;}
  let pad=index===null?null:pads[index];
  if(!pad?.connected){
   reset();
   for(const p of pads)if(p?.connected&&p.buttons.length>=4){pad=p;break;}
   if(!pad?.connected)return;
  }
  let bits=0;
  for(let i=0;i<Math.min(16,pad.buttons.length);i++)if(pad.buttons[i]?.pressed||pad.buttons[i]?.value>.55)bits|=1<<i;
  if(index===null){index=pad.index;previous=bits;connected(true,pad.mapping==='standard');}
  const pressed=bits&~previous;previous=bits;
  const x=stickAxis(pad.axes[0]),y=stickAxis(pad.axes[1]),rx=stickAxis(pad.axes[2]),ry=stickAxis(pad.axes[3]);
  if(!(bits&128))consumeRT=false;
  const root=modal();
  if(root||!(bits&1))setHeld(false);else if(pressed&1)setHeld(true);
  if(root){
   if(pressed&2){back();return;}
   if(pressed&1){
    const n=document.activeElement;
    if(root.contains(n)&&n.matches('button,summary,input[type=checkbox]'))n.click();
    else navigate(root,1,false);
    return;
   }
   const dir=bits&4096?-1:bits&8192?1:bits&16384?-2:bits&32768?2:
    Math.abs(y)>.46?Math.sign(y):Math.abs(x)>.46?2*Math.sign(x):0;
   repeat-=dt;
   if(dir&&(dir!==lastDirection||repeat<=0)){
    navigate(root,Math.sign(dir),Math.abs(dir)===2);
    repeat=dir===lastDirection ? .13 : .38;
   }
   lastDirection=dir;
   if(ry)root.scrollTop+=ry*dt*480;
   return;
  }
  lastDirection=0;
  // Give cancel priority, and never confirm a placement on the same frame it was staged.
  for(const id of [1,8,9,0,2,3,4,5,7,12,13,14,15]){
   if(pressed&(1<<id)){if(action(id)===true&&id===7)consumeRT=true;return;}
  }
  if(x||y||rx||ry||(bits&192))motion(dt,x,y,rx,ry,!!(bits&1024),Number(!!(bits&64))-Number(!consumeRT&&!!(bits&128)));
 };
}
