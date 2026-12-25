// Parâmetros da manutenção industrial. Valores provisórios, a calibrar.
// Os preços dos kits saem do custo das receitas (pricing, em economy-001.js), com o mesmo
// multiplicador de compra das máquinas que atendem; o das estações, de machinePrices. Projetos ficam em projectRules e a energia, em power-rules-001.js.
// ATENÇÃO: capacity e perItem também validam o save. Reduzir faz saves serem recusados.
import {wearTier} from './wear-rules-001.js?v=003';

export const maintenanceRules=Object.freeze({
 manualReach:2.5, // distância máxima do jogador até a borda da máquina, em células
 dispatchTicks:5, // intervalo da distribuição das ordens entre as estações (2 s)
 scanTicks:25, // cada estação confere as máquinas do alcance neste intervalo (10 s)
 historyTicks:450, // amostra do histórico de desgaste: um quarto de dia
 historyWeight:.3, // peso da amostra mais nova na média
 preventiveLimits:Object.freeze([.2,.9]), // faixa permitida para o percentual automático
 predictiveDays:Object.freeze([1,30]),
});
// Um kit por categoria de desgaste. fullSeconds: duração da recuperação integral na manutenção
// manual. inputs: receita das montadoras. batch: unidades por fabricação, na montadora ou à mão.
// emergency: fabricação manual, só com recursos coletados à mão ou com outros kits, para uma fábrica
// parada nunca ficar sem saída. Custa mais que a receita normal e nunca pode render lucro na venda.
export const serviceKits=Object.freeze({
 mechanicalKit:{name:'Kit mecânico',color:'#d8a33c',tier:'conventional',fullSeconds:60,
  craftSeconds:6,batch:10,inputs:{gear:1,plate:1},emergency:{iron:12,wood:4}},
 electricalKit:{name:'Kit elétrico',color:'#4b8fd0',tier:'electric',fullSeconds:96,
  craftSeconds:10,batch:2,inputs:{wire:4,terminal:2,coil:1},emergency:{copper:18,iron:6,wood:4}},
 advancedKit:{name:'Kit avançado',color:'#8c6fd6',tier:'advanced',fullSeconds:144,
  craftSeconds:16,batch:4,inputs:{circuitBoard:1,bearing:1,coil:1},emergency:{mechanicalKit:10,electricalKit:8}},
});
// Kits da recuperação integral de cada máquina, conforme o porte e a complexidade. Referência
// provisória: com kits comprados, entre 40% e 70% do preço de compra da máquina (repairShare).
// tests/manutencao.mjs confere a faixa: rever a tabela ao mudar preços de máquinas ou receitas de kits.
export const repairShare=Object.freeze([.4,.7]);
export const fullKits=Object.freeze({
 // Mecânico
 mine:6,forest:6,furnace:2,assembler:12,saw:6,crusher:6,blast:30,steelworks:32,rolling:22,drawing:19,
 forming:19,generator:44,
 // Elétrico
 pump:2,oilrig:12,refinery:29,maintenance1:13,electricfurnace:3,electricblast:4,electricsteelworks:4,
 electricrolling:3,electricdrawing:3,electricforming:3,electricassembler:3,electricsaw:2,
 electriccrusher:2,electricmine:2,electricforest:2,
 // Avançado
 advgenerator:11,reactor:4,electrolyzer:4,hydrogenfurnace:5,fabricator:2,smartwarehouse:5,maintenance2:22,maintenance3:31,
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
 energy:'Energia',extraction:'Extração',production:'Produção',fluids:'Fluidos',storage:'Armazenamento',stations:'Estações',
});
const fluids=['refinery','reactor','electrolyzer','hydrogenfurnace'];
const extraction=['mine','forest','electricmine','electricforest','oilrig','pump','well'];
export const maintenanceCategory=type=>isStationType(type)?'stations':['generator','advgenerator'].includes(type)?'energy':
 extraction.includes(type)?'extraction':fluids.includes(type)?'fluids':type==='smartwarehouse'?'storage':'production';
export const priorityNames=Object.freeze(['Baixa','Normal','Alta']);
