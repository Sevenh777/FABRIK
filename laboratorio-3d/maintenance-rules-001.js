// Parâmetros da manutenção industrial. Valores provisórios, a calibrar.
// Os preços dos kits saem do custo das receitas (pricing.componentMargin, em economy-001.js); o das
// estações, de machinePrices. Projetos ficam em projectRules e a energia, em power-rules-001.js.
// ATENÇÃO: restore, capacity e perItem também validam o save. Reduzir faz saves serem recusados.
import {wearTier} from './wear-rules-001.js?v=002';

export const maintenanceRules=Object.freeze({
 manualReach:2.5, // distância máxima do jogador até a borda da máquina, em células
 dispatchTicks:5, // intervalo da distribuição das ordens entre as estações (2 s)
 scanTicks:25, // cada estação confere as máquinas do alcance neste intervalo (10 s)
 historyTicks:450, // amostra do histórico de desgaste: um quarto de dia
 historyWeight:.3, // peso da amostra mais nova na média
 preventiveLimits:Object.freeze([.2,.9]), // faixa permitida para o percentual automático
 predictiveDays:Object.freeze([1,30]),
});
// Um kit por categoria de desgaste. restore: integridade que cada unidade devolve. seconds: duração
// de uma unidade na manutenção manual. inputs: receita das montadoras. emergency: fabricação manual,
// só com recursos coletados à mão ou com outros kits, para uma fábrica parada nunca ficar sem saída.
// Ela custa mais que a receita normal e nunca pode render lucro na venda.
export const serviceKits=Object.freeze({
 mechanicalKit:{name:'Kit mecânico',color:'#d8a33c',tier:'conventional',restore:.25,seconds:15,
  craftSeconds:6,inputs:{gear:1,plate:1},emergency:{iron:12,wood:4}},
 electricalKit:{name:'Kit elétrico',color:'#4b8fd0',tier:'electric',restore:.25,seconds:24,
  craftSeconds:10,inputs:{wire:4,terminal:2,coil:1},emergency:{copper:18,iron:6,wood:4}},
 advancedKit:{name:'Kit avançado',color:'#8c6fd6',tier:'advanced',restore:.25,seconds:36,
  craftSeconds:16,inputs:{circuitBoard:1,bearing:1,coil:1},emergency:{mechanicalKit:2,electricalKit:3}},
});
for(const kit of Object.values(serviceKits)){Object.freeze(kit.inputs);Object.freeze(kit.emergency);Object.freeze(kit);}
const kitByTier=Object.fromEntries(Object.entries(serviceKits).map(([k,v])=>[v.tier,k]));
export const kitFor=type=>kitByTier[wearTier(type)];

// reach: células além da borda da estação. slots: atendimentos simultâneos. speed: ritmo em relação
// à manutenção manual. capacity: kits guardados; perItem: limite de cada kit.
export const stationRules=Object.freeze({
 maintenance1:Object.freeze({name:'Estação de Manutenção MK1',reach:8,slots:1,speed:1,capacity:60,perItem:20,next:'maintenance2'}),
 maintenance2:Object.freeze({name:'Estação de Manutenção MK2',reach:14,slots:2,speed:1.5,capacity:120,perItem:40,next:'maintenance3'}),
 maintenance3:Object.freeze({name:'Estação de Manutenção MK3',reach:22,slots:4,speed:2.25,capacity:240,perItem:80,next:null}),
});
export const isStationType=type=>Object.hasOwn(stationRules,type);

// Categorias da seleção em lote e das prioridades.
export const maintenanceCategories=Object.freeze({
 energy:'Energia',extraction:'Extração',production:'Produção',fluids:'Fluidos',stations:'Estações',
});
const fluids=['refinery','reactor','electrolyzer','hydrogenfurnace'];
const extraction=['mine','forest','electricmine','electricforest','oilrig','pump','well'];
export const maintenanceCategory=type=>isStationType(type)?'stations':['generator','advgenerator'].includes(type)?'energy':
 extraction.includes(type)?'extraction':fluids.includes(type)?'fluids':'production';
export const priorityNames=Object.freeze(['Baixa','Normal','Alta']);
