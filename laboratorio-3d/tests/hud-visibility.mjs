import assert from 'node:assert/strict';
import test from 'node:test';
import {bindHudVisibility} from '../hud-visibility-001.js';

function setup(){
 const classes=new Set(),events={},state={allow:true,focusRestore:0,focusBack:0,hideCalls:0};
 const button={hidden:true,focus(){state.focusRestore++;},addEventListener:(type,fn)=>events[type]=fn};
 const controller=bindHudVisibility({
  root:{classList:{toggle:(name,next)=>next?classes.add(name):classes.delete(name)}},
  restore:button,shortcutTarget:{addEventListener:(type,fn)=>events[type]=fn},
  canShortcut:()=>state.allow,returnFocus:()=>({focus(){state.focusBack++;}}),onHide:()=>state.hideCalls++
 });
 function press(extra={}){
  let prevented=false;events.keydown({code:'KeyH',preventDefault(){prevented=true;},...extra});return prevented;
 }
 return {controller,button,classes,events,state,press};
}

test('o HUD começa visível, pode ser ocultado e volta pelo botão',()=>{
 const {controller,button,classes,events,state}=setup();
 assert(!controller.hidden&&button.hidden&&!classes.has('hudHidden'));
 controller.hide();controller.hide();
 assert(controller.hidden&&!button.hidden&&classes.has('hudHidden'));
 assert.equal(state.focusRestore,1);assert.equal(state.hideCalls,1);
 events.click();
 assert(!controller.hidden&&button.hidden&&!classes.has('hudHidden'));
 assert.equal(state.focusBack,1);
 assert.equal(setup().controller.hidden,false,'reabrir começa sempre com o HUD visível');
});
test('H alterna só durante o jogo; não interfere com campos, atalhos ou diálogos',()=>{
 const {controller,press,state}=setup();
 assert(press());assert(controller.hidden);
 for(const event of [{repeat:true},{isComposing:true},{ctrlKey:true},{metaKey:true},{altKey:true},{shiftKey:true},
  {defaultPrevented:true},{code:'KeyG'},{target:{closest:()=>({id:'shopSearch'})}}])assert(!press(event));
 state.allow=false;assert(!press());assert(controller.hidden);
 state.allow=true;assert(press());assert(!controller.hidden);
});
