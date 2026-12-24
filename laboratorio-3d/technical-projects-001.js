// Projetos técnicos: catálogo e registro permanente do que a partida já desbloqueou.
// O catálogo está vazio de propósito: a árvore tecnológica e as receitas de pesquisa ainda
// não foram definidas. Formato de cada entrada: id: {name:'Nome mostrado ao jogador'}.
// O mesmo registro serve ao laboratório e a projetos vendidos pelas empresas.
// ATENÇÃO: os identificadores vão ao save. Retirar um faz saves que o têm serem recusados.
export const technicalProjects=Object.freeze({});

export function createProjects(saved=[],catalog=technicalProjects){
 const known=id=>typeof id==='string'&&Object.hasOwn(catalog,id);
 if(!Array.isArray(saved)||!saved.every(known)||new Set(saved).size!==saved.length)throw Error('Projetos técnicos inválidos');
 const unlocked=new Set(saved);
 return {
  has:id=>unlocked.has(id),
  // Permanente e sem limite de uso. Quem chama já verificou e cobrou o custo.
  unlock(id){if(!known(id)||unlocked.has(id))return false;unlocked.add(id);return true;},
  list:()=>Object.entries(catalog).map(([id,p])=>({id,name:p.name,unlocked:unlocked.has(id)})),
  // undefined sem desbloqueios: saves sem projetos não ganham campo novo.
  snapshot:()=>unlocked.size?[...unlocked]:undefined,
 };
}
// equipment: lista da fabricadora. null é básico; um identificador exige o projeto.
export const equipmentReleased=(equipment,k,projects)=>
 Object.hasOwn(equipment,k)&&(equipment[k]===null||projects.has(equipment[k]));
