const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
// Faixas livres ou já usadas até as entradas da Expedição, da mais pronta para a menos.
export function introTimberLanes(c,order){
 const origin=c.coords(order.index);
 const lanes=[];
 for(const z of [origin.z,origin.z+1])for(const x of [origin.x,origin.x+2])for(let d=0;d<4;d++){
  if(!c.canConnectInput(c.idx(x,z),d,order.product))continue;
  const [u,v]=dirs[d],p={x:x-3*u,z:z-3*v},store=c.grid[c.idx(p.x,p.z)];
  const path=[p,...[2,1,0].map(n=>({x:x-n*u,z:z-n*v}))];
  if(!c.unlocked(c.idx(p.x,p.z)))continue;
  const belts=path.slice(1,-1).map(q=>c.grid[c.idx(q.x,q.z)]);
  const linked=belts.every(m=>m?.type==='belt'&&m.dir===d);
  const clear=path.slice(1,-1).every((q,i)=>belts[i]?belts[i]?.type==='belt'&&belts[i].dir===d:c.plan('belt',q.x,q.z,d,false,-2).ok);
  if(store?.type==='storage'&&(linked||clear)||!store&&clear&&c.plan('storage',p.x,p.z,d,false,-2).ok){
   lanes.push({x:p.x,z:p.z,dir:d,store,linked,path});
  }
 }
 return lanes.sort((a,b)=>(Number(!!b.store)+2*Number(b.linked))-(Number(!!a.store)+2*Number(a.linked)));
}
export const introTimberLane=(c,order)=>introTimberLanes(c,order)[0]??null;
export function introTimberLesson(c){
 const order=c.firstTimberOrder?.();
 if(!order||order.completed)return null;
 const lane=introTimberLane(c,order),spot=lane&&{x:lane.x,z:lane.z,radius:1};
 const remaining=order.quantity-order.delivered,stock=lane?.store?.stock?.plank||0;
 const step=(title,action,help,target,build)=>({title,action,help,target,build,intro:order,lane});
 if(!order.accepted)return step('Primeira encomenda da TIMBER','Aceite a entrega de 10 tábuas.',
  'A TIMBER retira o lote na Expedição da região inicial. Você não precisa comprar nenhum terreno.','shiplarge');
 if(order.delivered>0||lane?.linked&&lane.store?.export&&stock){
  if(!remaining||stock>=remaining)return step('Entrega · '+order.delivered+' / '+order.quantity,
   'Aguarde a Expedição recolher as tábuas.','Se o contador parar, confira o depósito, a direção da esteira e a saída automática.','shiplarge');
 }
 const missing=Math.max(0,remaining-stock-(c.inv.plank||0)),wood=Math.ceil(missing/2);
 if(wood) return c.inv.wood<wood?step('Reúna madeira','Colete '+(wood-c.inv.wood)+' madeiras para o lote.',
  'Uma madeira rende duas tábuas. Depois disso, guarde madeira para o depósito e as esteiras.','wood'):
  step('Fabrique '+missing+' tábuas','Em Construir → Produtos, toque em Tábua '+wood+' vez(es).',
  'As tábuas ficam no inventário até você guardá-las no depósito.',null,'plank');
 if(!lane)return step('Conecte um depósito à Expedição','Use um depósito com saída automática e leve as tábuas até uma entrada azul.',
  'Se a área estiver ocupada, use outra entrada da Expedição.','shiplarge');
 if(!lane.store)return step('Posicione o depósito','Coloque um Depósito no círculo marcado.',
  'Deixe a saída laranja apontando para a Expedição. O espaço entre os dois é para a esteira.',spot,'storage');
 if(lane.store.dir!==lane.dir)return step('Gire o depósito','Toque no depósito em Interagir e use Girar.',
  'A saída laranja deve apontar para a entrada azul da Expedição.',spot);
 if(!lane.linked)return step('Ligue depósito e Expedição','Toque em Guiar. Comece na saída laranja e termine na entrada azul.',
  'Os dois trechos custam duas madeiras e dois ferros. Confira as setas e confirme em ✓.',spot,'belt');
 if(!lane.store.export)return step('Ative a saída automática','Use Interagir e abra o depósito.',
  'Na linha Saída automática, toque em DESATIVADA para mudar para ATIVADA.',spot);
 return step('Guarde '+remaining+' tábuas no depósito','Chegue perto do depósito no Modo operacional, abra Transferência manual e escolha Tábua.',
  'Toque em Guardar quantidade. Quando as dez tábuas chegarem, a TIMBER paga o lote.',{...spot,visit:true});
}
