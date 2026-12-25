// Coleta contínua: manter pressionado repete a coleta comum. Cada repetição é uma chamada igual à de
// um toque, com o mesmo rendimento e a mesma jazida. O ritmo fica abaixo do de toques seguidos.
export const holdRules={delay:.35,every:.25}; // segundos

// collect(ponto): tenta uma coleta e devolve se deu certo. depositAt(ponto): há jazida coletável ali?
export function createHoldCollect({collect,depositAt}){
 let now=null;
 return {
  // aim(): ponto atual sob o dedo, o ponteiro ou a mira; null quando saiu do mapa.
  start(aim){now={aim,wait:holdRules.delay,count:0};},
  // Devolve quantas unidades saíram nesta pressão. Maior que zero: soltar não coleta mais uma.
  stop(){const n=now?.count??0;now=null;return n;},
  get active(){return !!now;},
  update(dt){
   if(!now)return;
   now.wait-=dt;
   if(now.wait>0)return;
   now.wait=holdRules.every; // quadro atrasado não vira coleta em dobro
   const p=now.aim();
   if(!p||!depositAt(p))return;
   const press=now;
   if(collect(p))press.count++;else if(now===press)now.wait=Infinity; // jazida vazia: um aviso só
  }
 };
}
