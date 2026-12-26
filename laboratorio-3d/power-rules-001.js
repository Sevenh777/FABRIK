// Parâmetros da infraestrutura elétrica. Potência em kW, energia em kWh. Valores provisórios.
// Preços e receitas de construção ficam em economy-001.js e no núcleo.
// Um tick (0,4 s) vale 1/75 h do relógio da partida: 1.800 ticks por dia.
// Escala dos saves anteriores à 0.3.102: 1 unidade de potência = 75 kW, e a carga das
// baterias, gravada em unidades por tick, já é o mesmo número em kWh. O gerador passou de 300 para
// 360 kW, margem para o consumo residual não derrubar fábricas que operavam no limite.
export const dayRules=Object.freeze({ticks:1800,startHour:9,sunrise:6,sunset:18});
export const TICKS_PER_HOUR=dayRules.ticks/24;
export const hourAt=clock=>(dayRules.startHour+clock*24/dayRules.ticks)%24;
// 0 à noite, 1 ao meio-dia.
export function solarFactor(clock){
 const {sunrise,sunset}=dayRules,hour=hourAt(clock);
 return hour>sunrise&&hour<sunset?Math.sin(Math.PI*(hour-sunrise)/(sunset-sunrise)):0;
}

export const powerRules=Object.freeze({
 idleShare:.1, // consumo residual da máquina ociosa, em fração do nominal
 warnShare:.85, // a partir desta fração do limite, amarelo
 reconnectTicks:5, // estabilidade exigida para religar (2 s)
 reserveTicks:25, // com geração insuficiente, a carga das baterias precisa cobrir isto (10 s)
});

// Consumo nominal, com a máquina trabalhando.
export const powerUse=Object.freeze({
 inserter:20,longinserter:40,
 electricfurnace:75,electricsaw:75,workshop:75,droneStation:75,
 electricdrawing:150,electricforming:150,electricassembler:150,electriccrusher:150,electricforest:150,pump:150,well:150,
 electricrolling:225,electricmine:225,oilrig:225,laboratory:225,
 electricsteelworks:300,smartwarehouse:300,electrolyzer:300,reactor:300,fabricator:300,
 electricblast:375,hydrogenfurnace:375,refinery:450,
 maintenance1:150,maintenance2:300,maintenance3:600, // durante os serviços
});

// Componentes da rede. coverage: alcance até as máquinas e entre equipamentos vizinhos;
// reach: distância máxima dos cabos (passos na horizontal + vertical), vale o menor dos dois.
// capacity (postes e subestações): potência máxima do setor alimentado.
// burnTicks: ticks de geração por ponto de combustível (carvão 4, vegetal 3, madeira 2).
// ATENÇÃO: storage e burnTicks também validam o save. Reduzir faz saves serem recusados.
export const powerNodes=Object.freeze({
 generator:{kind:'generator',coverage:3,output:360,burnTicks:4}, // 77 kWh por carvão
 advgenerator:{kind:'generator',coverage:3,output:1200,burnTicks:2}, // 128 kWh por carvão
 solar:{kind:'solar',coverage:3,output:240}, // pico
 battery:{kind:'battery',coverage:3,storage:100,charge:150,discharge:300},
 advbattery:{kind:'battery',coverage:3,storage:600,charge:450,discharge:900},
 pole:{kind:'pole',coverage:3,reach:6,capacity:1500},
 steelpole:{kind:'pole',coverage:3,reach:10,capacity:4500},
 substation:{kind:'pole',coverage:6,reach:10,capacity:15000},
});
for(const rule of Object.values(powerNodes))Object.freeze(rule);
