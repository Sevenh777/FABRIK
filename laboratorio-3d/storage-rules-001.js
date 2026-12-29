// Parâmetros do armazenamento industrial. Valores provisórios, a calibrar.
// Sólidos ocupam unidades de volume (UV) e fluidos, litros (1 unidade do sistema de fluidos = 1 L).
// Só há números inteiros: capacidade, volume e estoque nunca acumulam erro de arredondamento.
// Preços ficam em economy-001.js, receitas no núcleo, energia em power-rules-001.js, desgaste em
// wear-rules-001.js. Reduzir capacidade ou aumentar volume não invalida saves: o excedente fica
// guardado e só as entradas param.

// kind: general (vários produtos), bulk (um granel por vez) ou fluid (um fluido por vez).
// flow: unidades (ou litros) por minuto de jogo, na entrada e na saída, somando esteiras e braços. Uma
// esteira cheia leva 75 por minuto. lanes: no inteligente, a vazão é de cada porta, com mecanismo próprio.
// configurable: portas, reserva, limite e distribuição ajustáveis. next: evolução no lugar.
// drain: litros por tick ao esvaziar um reservatório.
const freeze=o=>{for(const v of Object.values(o))Object.freeze(v);return Object.freeze(o);};
export const depots=freeze({
 storage:{kind:'general',size:1,capacity:400,flow:[150,150],configurable:false,next:'warehouse'},
 warehouse:{kind:'general',size:2,capacity:16000,flow:[225,200],configurable:true,next:'smartwarehouse'},
 smartwarehouse:{kind:'general',size:4,capacity:120000,flow:[75,75],lanes:3,configurable:true,next:null},
 silo:{kind:'bulk',size:2,capacity:40000,flow:[225,200],configurable:true,next:null},
 tank:{kind:'fluid',size:1,capacity:100,flow:[3000,3000],configurable:false,next:'industrialtank',drain:20},
 industrialtank:{kind:'fluid',size:2,capacity:5000,flow:[9000,9000],configurable:true,next:null,drain:100},
});
export const isDepotType=type=>Object.hasOwn(depots,type);
export const isTankType=type=>depots[type]?.kind==='fluid';
export const isSolidDepotType=type=>isDepotType(type)&&!isTankType(type);

export const storageRules=Object.freeze({
 reach:3, // distância máxima do jogador até a borda, na transferência manual, em células
 priorities:Object.freeze([1,2,3]),defaultPriority:2, // prioridade das saídas: 3 é a mais alta
});
// Reserva simples do Depósito: quanto fica de cada produto quando a saída automática está ligada.
// Um depósito novo não guarda nada; keepStart é o valor ensinado no tutorial.
export const keepChoices=Object.freeze([0,20,50,100]),keepStart=20,keepRoom=0.9; // keepRoom: ocupação a partir da qual a reserva cede
// Alertas, em % da ocupação. 0 desliga o nível. Um produto abaixo da própria reserva também avisa.
export const alertDefaults=Object.freeze({on:true,low:0,critical:0,full:95});

// Volume de cada produto, em UV. Todo produto que circula em esteira precisa estar aqui: o núcleo
// não abre se faltar algum.
const volumes={
 1:'wire steelwire bolt nut washer nail staple rivet spring terminal coil gasoline circuitBoard dronePropeller',
 2:'plate cuplate sheet cusheet steelsheet bar glass plank gear rubber plastic copperpipe bearing controlModule cameraModule droneMotor mechanicalKit electricalKit advancedKit',
 4:'wood stone coal charcoal copper iron limestone gravel crushed slag sand limepowder quicklime scrap dri brick pig steel oil motor shaft piston industrialvalve housing steelpipe woodbeam plywood woodpanel compactBattery wiringKit',
 6:'gearbox woodspool suspension droneFrame',
 8:'crate pallet tire wheel fuelTank',
 10:'beam reinforcedcrate compactEngine',
 12:'industrialcrate motoFrame dr01',
 20:'structure',
 40:'chassis truckcab dieselengine',
};
// Kits de equipamentos, encaixotados: pelo tamanho da estrutura.
const kitVolumes={
 16:'furnace saw crusher assembler rolling drawing forming blast steelworks inserter longinserter generator electricfurnace electricsaw electriccrusher electricassembler electricrolling electricdrawing electricforming electricblast electricsteelworks pump tank vent refinery reactor solar battery steelpole electrolyzer hydrogenfurnace',
 24:'split merge',
 40:'mine forest electricmine electricforest oilrig advbattery advgenerator substation warehouse silo industrialtank maintenance1 maintenance2 maintenance3',
 120:'smartwarehouse',
};
export const itemVolume=Object.freeze(Object.fromEntries([volumes,kitVolumes].flatMap(table=>
 Object.entries(table).flatMap(([uv,keys])=>keys.split(' ').map(k=>[k,Number(uv)])))));
// Produtos a granel, os únicos aceitos no silo.
export const bulkProducts=Object.freeze(['stone','coal','charcoal','copper','iron','limestone','gravel','crushed','slag','sand','limepowder','quicklime','dri']);
