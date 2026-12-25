// Roteiro do treinamento como dados. O texto longo e a leitura de cada etapa ficam em training-002.js,
// na mesma ordem. O save identifica a etapa pelo ID: nunca reaproveite nem renomeie um.
export const SCRIPT_VERSION=1;

// chapter: capítulo do roteiro novo (documento 11) por onde o jogador entra ao migrar.
// lesson: aula da Escola. buy: equipamento comprado antes. build: item do catálogo.
// tool: ferramenta da barra. find: atalhos de busca no painel. belt: ligação guiada.
// quick: instrução curta. Um texto vale para todos os dispositivos, com o verbo adaptado.
export const trainingSteps=[
 {id:'camera-mover',chapter:1,lesson:0,quick:{touch:'Arraste o mapa para explorar',mouse:'Arraste com o botão esquerdo para explorar',pad:'Mova o analógico esquerdo para explorar'}},
 {id:'camera-zoom',chapter:1,lesson:0,quick:{touch:'Abra e feche dois dedos para aproximar',mouse:'Use a roda do mouse para aproximar',pad:'Use RT e LT para aproximar e afastar'}},
 {id:'coletar-madeira',chapter:2,lesson:1,tool:'hand',collect:'madeira',quick:'Toque nos pinheiros'},
 {id:'coletar-pedra',chapter:2,lesson:1,tool:'hand',collect:'pedra',quick:'Toque nas pedras'},
 {id:'coletar-ferro',chapter:2,lesson:1,tool:'hand',collect:'ferro',quick:'Toque no minério de ferro'},
 {id:'coletar-carvao',chapter:2,lesson:1,tool:'hand',collect:'carvão',quick:'Toque no carvão'},
 {id:'montar-fornalha',chapter:3,lesson:2,buy:'furnace',build:'furnace',quick:'Construir → Produção → Fornalha'},
 {id:'fornalha-minerio',chapter:3,lesson:4,tool:'inspect',open:'furnace',find:['coal','iron'],quick:'Interagir → 2 toques na fornalha → Min. ferro +10'},
 {id:'fornalha-carvao',chapter:3,lesson:4,tool:'inspect',open:'furnace',find:['coal'],quick:'Carvão mineral → toque 3 vezes em +1'},
 {id:'primeiro-ferro',chapter:3,lesson:4,find:['coal','iron'],quick:'Aguarde o primeiro ferro'},
 {id:'recolher-ferro',chapter:3,lesson:4,tool:'hand',pickup:true,find:['iron'],quick:'Coletar → toque na fornalha'},
 {id:'reservar-ferro',chapter:4,lesson:4,tool:'hand',pickup:true,find:['iron'],quick:'Recolha mais ferro na fornalha'},
 {id:'engrenagem',chapter:4,lesson:9,build:'gear',quick:'Construir → Produtos → Engrenagem'},
 {id:'comprar-mineradora',chapter:4,lesson:5,buy:'mine',quick:'Compre a mineradora na FERRUM.INC'},
 {id:'montar-mineradora',chapter:4,lesson:5,buy:'mine',build:'mine',quick:'Construir → Extração → Mineradora'},
 {id:'ligar-mineradora',chapter:4,lesson:5,tool:'inspect',open:'mine',find:['coal'],quick:'Interagir → 2 toques na mineradora → Carvão +10'},
 {id:'esteira-fornalha',chapter:4,lesson:5,build:'belt',belt:'feed',find:['wood','furnace','coal'],quick:{touch:'Toque em Guiar para ligar a mineradora à fornalha por esteira',mouse:'Clique em Guiar para ligar a mineradora à fornalha por esteira',pad:'Y → Logística → Esteira, da mineradora à fornalha'}},
 {id:'conferir-linha',chapter:4,lesson:5,find:['coal'],quick:'Minério recebido! Aguarde a produção de ferro.'},
 {id:'esteira-expedicao',chapter:4,lesson:12,build:'belt',belt:'sale',find:['wood','furnace','coal'],quick:{touch:'Toque em Guiar para ligar a fornalha à Expedição',mouse:'Clique em Guiar para ligar a fornalha à Expedição',pad:'Y → Logística → Esteira, da fornalha à Expedição'}},
 {id:'entrega-timber',chapter:5,lesson:13,delivery:true},
];

const swap=(find,replace)=>text=>text.replace(find,replace);
// As instruções são escritas para toque. Aqui muda só o gesto.
const verbs={
 touch:[],
 mouse:[swap(/2 toques/g,'2 cliques'),swap(/\bToque\b/g,'Clique'),swap(/\btoque\b/g,'clique')],
 pad:[
  swap(/^Toque em Interagir para/,'Pressione B para'),
  swap(/^Interagir → 2 toques n([ao]) (\S+) →/,'B → A duas vezes n$1 $2 →'),
  swap(/^Construir →/,'Y →'),
  swap(/([Cc]ada|\bum) toque/g,'$1 aperto de A'),
  swap(/^Toque na engrenagem lateral/,'Pressione A de novo na máquina'),
  swap(/^Coletar → toque/,'Direcional ← → pressione A'),
  swap(/^Localizar → colete/,'Direcional ← para coletar'),
  swap(/Toque duas vezes/g,'Pressione A duas vezes'),
  swap(/toque em ✓/g,'pressione RT'),swap(/confirme em ✓/g,'confirme com RT'),
  swap(/\bToque\b/g,'Pressione A'),swap(/\btoque\b/g,'pressione A')],
};
export function forDevice(text,device='touch'){
 if(text&&typeof text==='object')return text[device]??text.touch;
 return (verbs[device]||[]).reduce((s,change)=>change(s),text||'');
}
