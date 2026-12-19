// Session-only presentation state: the save and rendering preferences are unrelated.
export function bindHudVisibility({root,restore,shortcutTarget,canShortcut,returnFocus,onHide}){
 let hidden=false;
 function set(next){
  if(hidden===next)return;
  hidden=next;
  root.classList.toggle('hudHidden',hidden);
  restore.hidden=!hidden;
  if(hidden){onHide?.();restore.focus({preventScroll:true});}
  else returnFocus?.()?.focus({preventScroll:true});
 }
 restore.addEventListener('click',()=>set(false));
 shortcutTarget.addEventListener('keydown',event=>{
  if(event.code!=='KeyH'||event.repeat||event.defaultPrevented||event.isComposing||
   event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||
   event.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')||!canShortcut())return;
  event.preventDefault();set(!hidden);
 });
 return {get hidden(){return hidden;},hide:()=>set(true),show:()=>set(false)};
}
