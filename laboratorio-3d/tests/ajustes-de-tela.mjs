// Botão da vez e cartão da empresa à vista, aviso abaixo do tutorial e textos conforme o dispositivo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {forDevice} from '../training-script-001.js';

const html=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');
const cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>0&&j>i,a);return html.slice(i,j);};

// cueFocus real da página, com a rolagem registrada.
function cue(guided){
 const {window}=new JSDOM('<button id="fora"></button><dialog open id="d"><div id="b"><button id="x"></button><button id="y"></button></div></dialog>'),document=window.document,log=[];
 window.Element.prototype.getClientRects=()=>[1];
 window.Element.prototype.scrollIntoView=function(o){log.push(this.id+' '+o.block);};
 const run=new Function('document','dlg','body','training',cut('let highlightedFocus=null;','function panelHint(')+';return cueFocus;')
  (document,document.querySelector('#d'),document.querySelector('#b'),{step:{guided}});
 return {run,log,document};
}

test('o botão da vez rola para a vista uma vez, também nas empresas',()=>{
 const shop=cue(undefined);
 shop.run(['#x']);shop.run(['#x']);
 assert.deepEqual(shop.log,['x nearest'],'repetir a mesma indicação não mexe na tela');
 assert(shop.document.querySelector('#x').classList.contains('lessonFocus'));
 shop.run(['#y']);assert.deepEqual(shop.log,['x nearest','y nearest']);
 const guided=cue(true);guided.run(['#x']);assert.deepEqual(guided.log,['x center'],'etapas guiadas continuam centralizando');
 assert.match(html,/#economyBody :is\(button,\[data-company-card\]\)\{scroll-margin:116px 0 10px\}/,'o topo fixo não cobre o botão');
 const out=cue(undefined);out.document.querySelector('#d').open=false;out.run(['#fora']);assert.deepEqual(out.log,[],'fora do painel não rola');
});

test('o mapa mostra o cartão da empresa e o da região',()=>{
 const map=cut('function openRegions(',"document.querySelector('#sideRegions')");
 assert.match(map,/if\(!dlg\.open\)dlg\.showModal\(\);e\?\.scrollIntoView\(\{block:'nearest'\}\)/);
 assert.match(map,/reveal\(body\.querySelector\('\[data-company-card\]'\)\)/);
 assert.match(map,/reveal\(detail\)/);
});

test('textos de câmera e de seleção seguem o dispositivo',()=>{
 const text=kind=>{
  const say=t=>forDevice(t,kind);
  const help=new Function(cut('const viewHelp=','function setTool(')+';return viewHelp;')();
  const label=k=>new Function('say','names','selected',cut('function actionLabel(','function aimAction(')+';return actionLabel();')(say,{furnace:'Fornalha'},k);
  return [say(help),label('inspect'),label('furnace')];
 };
 assert.deepEqual(text('touch'),['1 dedo: mover · 2 dedos: zoom, girar ou inclinar.','Toque para selecionar · Segure para mover','Fornalha · Toque no terreno']);
 for(const kind of ['mouse','pad'])for(const t of text(kind))assert.doesNotMatch(t,/dedo|\btoque\b/i,kind);
});

test('o aviso acompanha a altura do cartão do tutorial',()=>{
 assert.match(html,/#top:not\(\.minimized\) #status\.toast\{position:relative;top:auto;/);
 const info=new JSDOM(html).window.document.querySelector('#info');
 assert.deepEqual([...info.children].slice(0,2).map(e=>e.id),['training','status'],'o aviso vem logo depois do cartão');
});
