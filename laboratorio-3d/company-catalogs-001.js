// Catálogos comerciais das empresas do FABRIK 3D. Os preços ficam em economy-001.js.
// orders: produtos das encomendas. buys: o que a empresa compra do jogador (também é a
// lista de encomendas quando orders não existe). sells: o que ela vende no local.
// ATENÇÃO: orders e buys validam o save, e a ordem define a progressão das encomendas.
// Retirar um produto faz saves com encomendas dele serem recusados.
const list=(...keys)=>Object.freeze(keys);
export const companyCatalogs=Object.freeze({
 // Madeira.
 timber:Object.freeze({
  orders:list('plank','crate','woodbeam','plywood','woodpanel','woodspool','pallet','industrialcrate'),
  buys:list('wood','plank','crate','pallet','woodbeam','plywood','woodpanel','woodspool','industrialcrate'),
  sells:list('forest','saw','electricforest','electricsaw'),
 }),
 // Mineração e siderurgia. Compra minério bruto, mas só encomenda metal processado.
 ferrum:Object.freeze({
  orders:list('plate','cuplate','sheet','cusheet','pig','steel','bar','steelwire','steelsheet','dri'),
  buys:list('iron','copper','coal','stone','limestone','crushed','plate','cuplate','sheet','cusheet','dri','pig','steel','bar','steelsheet','steelwire','scrap'),
  sells:list('mine','furnace','crusher','blast','steelworks','rolling','drawing','forming',
   'electricmine','electricfurnace','electriccrusher','electricblast','electricsteelworks','electricrolling','electricdrawing','electricforming','hydrogenfurnace','mechanicalKit'),
 }),
 // Automação e montagem.
 vertice:Object.freeze({
  buys:list('coil','motor','terminal','bearing','circuitBoard','droneMotor','controlModule'),
  sells:list('circuitBoard','controlModule','belt','tunnel','split','merge','inserter','longinserter','assembler','electricassembler','fabricator','laboratory','workshop','droneStation','electricalKit','advancedKit'),
 }),
 // Energia.
 infin:Object.freeze({
  buys:list('wire','terminal','coil','compactBattery','wiringKit','circuitBoard','controlModule'),
  sells:list('generator','pole','battery','solar','steelpole','substation','advgenerator','advbattery'),
 }),
 // Petroquímica e fluidos.
 nexus:Object.freeze({
  buys:list('plastic','rubber'),
  sells:list('pump','pipe','underpipe','tank','vent','oilrig','refinery','reactor','electrolyzer'),
 }),
 // Construção e armazenamento.
 atlas:Object.freeze({
  buys:list('brick','quicklime','bolt','steelsheet','steelpipe','beam','structure','nut','washer','pallet','industrialcrate'),
  sells:list('storage','warehouse','silo','smartwarehouse','industrialtank'),
 }),
 // Combustíveis. O diesel é fluido, sem preço cadastrado, e fica fora.
 aurora:Object.freeze({buys:list(),sells:list('gasoline')}),
});

// Fabricação manual: componentes simples e estruturas passivas, sem motor nem mecanismo.
// Os demais equipamentos são comprados na empresa que os vende, e os demais produtos saem
// das máquinas. Equipamento sem vendedor no mapa continua podendo ser feito à mão.
export const handmade=Object.freeze({
 items:list('gear','wire','plank','crate'),
 structures:list('belt','tunnel','storage','pole','pipe','underpipe'),
});
