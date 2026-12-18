// Each preset is a complete set of renderer options. Changing any option copies
// the active values into a separate slot so a preset never erases the custom mix.
const offOn=[[false,'Não'],[true,'Sim']];
const density=[[0,'Nenhuma'],[.25,'25%'],[.5,'50%'],[.75,'75%'],[1,'100%']];
const detail=[['basic','Baixo'],['balanced','Médio'],['high','Alto'],['ultra','Ultra']];
export const graphicsSections=[
 ['Imagem',[
  ['scale','Resolução 3D',[50,60,65,70,75,80,85,90,95,100,110,125].map(n=>[n/100,n+'%'])],
  ['detail','Esteiras e itens',detail],
  ['terrain','Detalhe do solo',detail],
  ['water','Ondas na água',offOn]
 ]],
 ['Vegetação',[
  ['trees','Árvores decorativas',density],
  ['grass','Vegetação rasteira',density],
  ['reach','Alcance da vegetação',[[.6,'Curto'],[.8,'Médio'],[1,'Longo'],[1.2,'Máximo']]],
  ['wind','Vento',[['basic','Desligado'],['balanced','Leve'],['high','Normal'],['ultra','Forte']]]
 ],'Recursos e obstáculos próximos em primeira pessoa ou na moto continuam visíveis.'],
 ['Céu e atmosfera',[
  ['clouds','Nuvens',[[0,'Sem nuvens'],[1,'Simples'],[2,'Detalhadas']]],
  ['stars','Estrelas',offOn],
  ['fog','Névoa',[[0,'Desligada'],[.7,'Leve'],[1,'Normal'],[1.3,'Densa']]]
 ]],
 ['Luz e sombras',[
  ['operational','Modo operacional',[[0,'Clássica'],[1,'Natural'],[2,'Cinematográfica']]],
  ['lights','Luzes de postes e fornos',offOn],
  ['glow','Brilho das luzes',[[0,'Desligado'],[12,'Médio'],[24,'Alto']]],
  ['shadows','Sombras do sol e da lua',[[0,'Desligadas'],[512,'Só em 1ª pessoa'],[1024,'Altas'],[2048,'Ultra']]],
  ['contact','Sombras de contato',offOn],
  ['ao','Oclusão ambiente',[[0,'Desligada'],[.19,'Leve'],[.28,'Média'],[.36,'Alta']]]
 ],'Os feixes de sol precisam de sombras e névoa. Sem suporte a HDR, a iluminação cinematográfica usa o modo Natural.'],
 ['Efeitos industriais',[
  ['particles','Fumaça, poeira e faíscas',[['off','Desligadas'],...detail]]
 ]]
];
const balanced={
 label:'Equilibrado',scale:.85,detail:'balanced',terrain:'balanced',water:true,
 trees:.75,grass:.5,reach:.8,wind:'balanced',clouds:1,stars:false,fog:1,
 operational:1,lights:true,glow:12,shadows:512,contact:true,ao:.19,particles:'balanced'
};
const high={...balanced,label:'Alto',scale:1,detail:'high',terrain:'high',
 trees:1,grass:1,reach:1,wind:'high',clouds:2,stars:true,shadows:1024,ao:.28,particles:'high'};
const presets={
 basic:{label:'Desempenho máximo',scale:.6,detail:'basic',terrain:'basic',water:false,
  trees:0,grass:0,reach:.6,wind:'basic',clouds:0,stars:false,fog:0,
  operational:0,lights:false,glow:0,shadows:0,contact:false,ao:0,particles:'off'},
 balanced,high,
 ultra:{...high,label:'Qualidade máxima',scale:1.25,detail:'ultra',terrain:'ultra',reach:1.2,
  wind:'ultra',operational:2,glow:24,shadows:2048,ao:.36,particles:'ultra'}
};
const preferenceKey='fabrik.lab.experimental.reconstrucao02b.graphics.v1',customKey='fabrik.lab.experimental.reconstrucao02b.graphics.custom.v1';
export function readGraphics(){
 const custom={...balanced,label:'Personalizado'};
 let preference='balanced';
 try{
  const key=localStorage.getItem(preferenceKey);
  if(key==='auto'||key==='custom'||Object.hasOwn(presets,key))preference=key;
  const saved=JSON.parse(localStorage.getItem(customKey));
  for(const [,rows] of graphicsSections)for(const [id,,choices] of rows){
   if(choices.some(([v])=>v===saved?.[id]))custom[id]=saved[id];
  }
 }catch{}
 return {profiles:{...presets,custom},preference};
}
export function saveGraphics(preference,custom){
 if(preference==='custom')localStorage.setItem(customKey,JSON.stringify(custom));
 localStorage.setItem(preferenceKey,preference);
}
