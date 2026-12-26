// Coleta contínua: manter pressionado repete a mesma coleta de um toque, uma unidade por vez.
// O ritmo fica abaixo de toques rápidos, então segurar poupa os dedos sem render mais.
export const holdRules={delay:350,every:220};
// act(): faz uma coleta e devolve false quando não há mais o que coletar.
export function createHold({act,rules=holdRules,later=setTimeout,cancel=clearTimeout}){
 let timer=null,count=0;
 function stop(){if(timer!==null)cancel(timer);timer=null;}
 function start(arg){
  stop();count=0;
  const repeat=()=>{timer=null;if(act(arg)===false)return;count++;timer=later(repeat,rules.every);};
  timer=later(repeat,rules.delay);
 }
 // take: encerra e diz se já repetiu. Nesse caso, soltar não conta como mais um toque.
 function take(){stop();const fired=count>0;count=0;return fired;}
 return {start,stop,take,get active(){return timer!==null;}};
}
