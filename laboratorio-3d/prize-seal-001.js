// Selo de prêmio e conquista: um por vez, em fila, por cima do painel aberto. Fecha sozinho ou com
// um toque e não tira o foco de quem está jogando.
export function createSeals({document,window,host,paused=()=>false,onShow=()=>{}}){
 const box=document.createElement('div');box.id='prizeSeal';box.hidden=true;box.setAttribute('role','status');box.setAttribute('aria-live','polite');
 const queue=[];let timer=null,current=null;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 // Um painel modal cobre tudo o que está fora dele: o selo muda de lugar com ele.
 function place(){const h=host();if(box.parentNode!==h)h.append(box);}
 function close(){window.clearTimeout(timer);timer=null;current=null;box.hidden=true;box.replaceChildren();pump();}
 function pump(){
  if(current||!queue.length||paused())return;
  const s=current=queue.shift();
  const medal=el('div','sealMedal'),copy=el('div','sealCopy');for(const i of s.icons?.slice(0,1)??[])medal.append(i);
  copy.append(el('small','',s.caption),el('strong','',s.title));
  if(s.text)copy.append(el('span','',s.text));
  if(s.phrase)copy.append(el('em','','“'+s.phrase+'”'));
  if(s.icons?.length>1){const row=el('div','sealRow');row.append(...s.icons.slice(1));copy.append(row);}
  if(s.prize)copy.append(el('b','sealPrize',s.prize));
  if(s.action){const b=el('button','primary',s.action[0]);b.type='button';b.onclick=e=>{e.stopPropagation();close();s.action[1]();};copy.append(b);}
  box.dataset.tier=s.tier||'prize';box.classList.toggle('big',!!s.big);box.replaceChildren(medal,copy);place();
  box.hidden=false;onShow(s,box);
  timer=window.setTimeout(close,s.big?9000:queue.length>1?2800:4200);
 }
 box.addEventListener('click',close);
 return {box,place,pump,push(s){queue.push(s);pump();},clear(){queue.length=0;if(current)close();},get waiting(){return queue.length+(current?1:0);}};
}
