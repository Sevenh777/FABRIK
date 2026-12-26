// Ajuda por inatividade (P8) e registro local de dúvidas (N18). Sem DOM.
export const helpTimes={cue:8,text:20,offer:45}; // segundos sem agir
// Painéis de leitura: o tempo não corre com eles abertos.
export const readingScreens=['training','school','center','guide','contractHistory','controlGuide','interface','aurora'];
// Instruções de espera: a fábrica trabalha e o jogador não tem o que fazer.
const waiting=/aguarde|a caminho|fundindo|espera|rende|sem parar|aparece aqui em instantes/i;
export const isWaiting=text=>waiting.test(text||'');

// Níveis: 0 nada · 1 repete a indicação · 2 mostra a ajuda · 3 oferece Mostrar onde e Entender.
export function createHelp(){
 let key=null,idle=0,level=0,cues=0;
 return {
  get level(){return level;},
  // Uma ação zera a contagem. A ajuda já mostrada fica até a etapa andar.
  act(){idle=0;cues=0;},
  // key: etapa e progresso atuais. Devolve o que acabou de acontecer: 'cue', 'text', 'offer' ou null.
  tick(dt,now,paused=false){
   if(now!==key){key=now;idle=0;cues=0;level=0;return null;}
   if(paused||!now)return null;
   // Aba em segundo plano ou travada: um intervalo longo não conta como dúvida.
   idle+=Math.min(1,Math.max(0,dt));
   const next=idle>=helpTimes.offer?3:idle>=helpTimes.text?2:idle>=helpTimes.cue?1:0;
   if(next>level){level=next;if(next>1){cues=Math.floor(idle/helpTimes.cue);return next===2?'text':'offer';}}
   if(Math.floor(idle/helpTimes.cue)>cues){cues=Math.floor(idle/helpTimes.cue);return 'cue';}
   return null;
  },
 };
}

// Onde os iniciantes travam. Fica só no aparelho; sair dele depende de exportar à mão.
export const LOG_LIMIT=400,LOG_KEY='fabrik3d-duvidas';
const kinds=['text','offer','where','why','skip','skipChapter','postpone'];
export function createDoubtLog(store){
 let list=[];
 try{const raw=JSON.parse(store?.getItem(LOG_KEY)||'[]');if(Array.isArray(raw))list=raw.filter(e=>e&&typeof e.step==='string'&&kinds.includes(e.kind)&&Number.isFinite(e.min)).slice(-LOG_LIMIT);}catch{}
 const keep=()=>{try{store?.setItem(LOG_KEY,JSON.stringify(list));}catch{}};
 return {
  get size(){return list.length;},
  // min: minutos de jogo. device: toque, mouse ou controle.
  add(step,kind,min,device){if(!step||!kinds.includes(kind))return;list.push({step,kind,min:Math.round(min*10)/10,device});list=list.slice(-LOG_LIMIT);keep();},
  // Resumo por etapa, da que mais travou para a que menos travou.
  summary(){
   const by=new Map();for(const e of list){const s=by.get(e.step)??{step:e.step,total:0};s.total++;s[e.kind]=(s[e.kind]||0)+1;by.set(e.step,s);}
   return [...by.values()].sort((a,b)=>b.total-a.total||a.step.localeCompare(b.step));
  },
  export:version=>JSON.stringify({game:'FABRIK 3D',version,events:list},null,1),
  clear(){list=[];keep();},
 };
}
