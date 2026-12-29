// Máquinas que pararam por falta de combustível. Só conta quem já trabalhou: a recém-colocada e
// ainda vazia não é um problema. Só lê o núcleo. Sem DOM.
export function createFuelAlert(){
 let core=null,worked=new WeakSet(),stopped=new Set(),list=[];
 return {
  // Devolve quantas pararam desde a última consulta. O que já estava parado ao abrir conta uma vez.
  scan(c){
   const first=core!==c;if(first){core=c;worked=new WeakSet();stopped=new Set();}
   const now=new Set();let fresh=0;list=[];
   for(let i=0;i<c.grid.length;i++){
    const m=c.grid[i];if(!m?.buf)continue;
    if(/^(Operando|Gerando)/.test(m.status||''))worked.add(m);
    else if(m.status==='Sem combustível'&&(first||worked.has(m))&&c.unlocked(i)){worked.add(m);now.add(m);list.push(i);if(!stopped.has(m))fresh++;}
   }
   stopped=now;return fresh;
  },
  get list(){return list;},
 };
}
