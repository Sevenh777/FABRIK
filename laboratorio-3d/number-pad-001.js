// Teclado numérico do jogo: no toque, substitui o teclado do aparelho, que cobre a tela.
// Com mouse e teclado físico, os campos continuam sendo digitados normalmente.
// Regras de digitação, sem DOM. min e max: limites do campo, ou NaN quando não existem.
export function pressKey(text,key,{max=NaN,fresh=false}={}){
 if(key==='back')return fresh?'':text.slice(0,-1);
 if(key==='max')return String(max);
 const next=String(Number((fresh?'':text)+key));
 return max>=0&&Number(next)>max?String(max):next.slice(0,9);
}
export function finalValue(text,{min=NaN,max=NaN}={}){
 let n=Math.floor(Number(text)||0);
 if(min>n)n=min;if(max<n)n=max;
 return String(n);
}
const limit=text=>text===''||text==null?NaN:Number(text);
const isField=e=>e instanceof HTMLInputElement&&e.type==='number'&&!e.disabled&&!e.readOnly;

export function createNumberPad(){
 const pad=document.createElement('dialog');pad.id='numberPad';
 pad.innerHTML='<strong></strong><output></output><small></small><div class="padKeys"></div><div class="padActions"><button type="button" data-key="cancel">Cancelar</button><button type="button" data-key="ok">OK</button></div>';
 const [title,screen,hint,keys]=pad.children;
 for(const [key,label,name] of [...'123456789'].map(n=>[n,n]).concat([['back','⌫','Apagar'],['0','0'],['max','Máx.','Quantidade máxima']])){
  const b=document.createElement('button');b.type='button';b.dataset.key=key;b.textContent=label;if(name)b.setAttribute('aria-label',name);keys.append(b);
 }
 document.body.append(pad);
 let field=null,text='',before='',fresh=true,live=false,range={};
 function write(value){
  if(!field?.isConnected)return;
  field.value=value;
  for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}));
 }
 const draw=()=>{screen.textContent=text||'0';};
 function open(input){
  if(pad.open)return;
  field=input;before=text=input.value;fresh=true;
  range={min:limit(input.min),max:limit(input.max)};
  // Na compra e na venda o total acompanha a digitação; nos ajustes, só vale o OK.
  live=!!input.closest('.qtyRow');
  title.textContent=input.getAttribute('aria-label')||'Quantidade';
  const top='max' in input.dataset;
  hint.textContent=top?'Máximo: '+range.max:'';hint.hidden=!top;
  keys.querySelector('[data-key=max]').disabled=!top;
  const card=input.closest('.storeCard');card?.scrollIntoView({block:innerWidth>innerHeight?'center':'start'});
  const at=(card??input).getBoundingClientRect();
  pad.dataset.side=at.left+at.width/2<innerWidth/2?'right':'left';
  draw();pad.showModal();
 }
 function close(save){
  if(!pad.open)return;
  const value=save&&(text!==''||live)?finalValue(text,range):before;
  pad.close();
  if(field&&(field.value!==value||save&&!live))write(value);
  field=null;
 }
 function press(key){
  if(key==='ok'||key==='cancel'){close(key==='ok');return;}
  text=pressKey(text,key,{max:range.max,fresh});fresh=false;draw();
  if(live&&text)write(text);
 }
 pad.addEventListener('click',e=>{
  const key=e.target.closest('[data-key]')?.dataset.key;
  if(key)press(key);else if(e.target===pad)close(true); // tocar fora confirma
 });
 pad.addEventListener('cancel',e=>{e.preventDefault();close(false);});
 pad.addEventListener('keydown',e=>{
  const key=/^\d$/.test(e.key)?e.key:e.key==='Backspace'?'back':null;
  e.stopPropagation();
  if(key){e.preventDefault();press(key);}
 });
 let touch=false;
 document.addEventListener('pointerdown',e=>{
  touch=e.pointerType!=='mouse';
  if(isField(e.target))e.target.inputMode=touch?'none':'numeric';
 },true);
 // Sem foco no campo, o teclado do aparelho não abre.
 document.addEventListener('mousedown',e=>{if(touch&&isField(e.target))e.preventDefault();},true);
 document.addEventListener('click',e=>{if(touch&&e.detail&&isField(e.target))open(e.target);},true);
 return {open,close,element:pad};
}
