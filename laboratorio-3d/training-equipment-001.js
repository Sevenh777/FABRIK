// Etapas do treinamento que dependem de um equipamento comprado. Sem DOM.
const owned=(c,k)=>(c.kit[k]||0)+(c.kit[c.ELECTRIC_UPGRADES[k]]||0)>0;
const names={furnace:'fornalha',mine:'mineradora'};
export const equipmentSteps={6:'furnace',13:'mine',14:'mine'};
// null: o jogador já tem o equipamento, e a etapa segue com a construção.
export function equipmentLesson(c,step){
 const k=equipmentSteps[step];
 if(!k||owned(c,k))return null;
 const name=names[k];
 if(c.canHandBuild(k)){
  // Mapa sem a empresa: o equipamento ainda sai dos materiais.
  const missing=Object.entries(c.C[k]).filter(([a,n])=>c.inv[a]<n).map(([a,n])=>(n-c.inv[a])+' × '+c.I[a][0]);
  if(!missing.length)return null;
  const text='Falta '+missing.join(' e ')+'.';
  return {title:'Reúna materiais para a '+name,action:text,help:'Este mapa não tem quem venda a '+name+'. Ela pode ser feita com materiais do inventário.',prompt:text,target:c.inv.stone<c.C[k].stone?'stone':'furnace',build:null};
 }
 const seller=c.sellerOf(k),gap=Math.max(0,c.companyPrice(seller.key,k,1)-c.getCash());
 const target=seller.key;
 const visit='Toque em Ir à '+seller.name+' para entrar no Modo operacional junto à empresa. Mire na empresa e toque em Inspecionar. ';
 if(gap)return {seller,target,build:null,title:'Faltam R$ '+gap+' para a '+name,
  action:'Venda '+(k==='mine'?'ferro e minérios':'minérios')+' na '+seller.name+'.',
  help:visit+'Em Vender, escolha o que tem no inventário. Ela compra ferro, minério de ferro, carvão, pedra e sucata. Se não bastar, volte à jazida e colete mais.'+(k==='mine'?' O ferro pronto vale mais que o minério.':''),
  prompt:'Faltam R$ '+gap+' · Venda na '+seller.name};
 return {seller,target,build:null,title:'Compre a '+name,action:'Você já tem dinheiro. Compre uma '+name+' na '+seller.name+'.',
  help:visit+'Abra a aba Comprar. O equipamento vai para o inventário e não gasta materiais ao ser construído.',
  prompt:'Compre a '+name+' na '+seller.name};
}
