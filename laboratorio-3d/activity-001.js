// Contadores do núcleo: quantas vezes cada coisa já aconteceu na partida. Só crescem, são gravados
// com a fábrica e não influenciam a simulação. O treinamento compara a contagem antes e depois.
// Produção, vendas e reputação já têm registro próprio e não se repetem aqui.
export const activityKinds=['collected','crafted','bought','built','delivered','energized','blackouts','serviced'];

const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);

// allowed: {contador:[chaves aceitas]}, usado só para conferir o save.
export function createActivity(allowed){
 const counts=Object.fromEntries(activityKinds.map(k=>[k,{}]));
 return {
  add(kind,key,n=1){counts[kind][key]=(counts[kind][key]||0)+n;},
  read:()=>Object.fromEntries(activityKinds.map(k=>[k,{...counts[k]}])),
  // null enquanto nada aconteceu: a partida nova não ganha um campo vazio.
  snapshot(){
   const used=activityKinds.filter(k=>Object.keys(counts[k]).length);
   return used.length?Object.fromEntries(used.map(k=>[k,{...counts[k]}])):null;
  },
  restore(raw,fail){
   if(!plain(raw))fail();
   for(const [kind,values] of Object.entries(raw)){
    if(!activityKinds.includes(kind)||!plain(values))fail();
    for(const [key,n] of Object.entries(values))if(!allowed[kind].includes(key)||!Number.isSafeInteger(n)||n<0)fail();
    counts[kind]={...values};
   }
  }
 };
}
