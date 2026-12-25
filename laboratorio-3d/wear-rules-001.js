// Parâmetros de desgaste das máquinas. Valores provisórios; a manutenção definitiva virá depois.
// Integridade de 0 a 1. Um dia de fábrica tem 1.800 ticks (12 minutos).
// A espera do save (fail) é validada por failTicks: reduzir faz saves serem recusados.
import {dayRules} from './power-rules-001.js?v=001';

export const wearRules=Object.freeze({
 // Com a máquina nova, metade do desgaste vem do tempo trabalhado e metade do trabalho realizado.
 timeShare:.5,
 // Esforço dos geradores: acima desta fração da potência, o trabalho desgasta mais, até o máximo.
 effortFrom:.7,effortMax:1.5,
 lossCurve:2.5, // expoente da perda de eficiência: maior, mais concentrada no fim
 useCurve:2, // expoente do aumento de consumo
 critical:.1,worn:.5, // abaixo de 10%, crítica; abaixo de 50%, atenção
 // Falhas só na condição crítica. Intervalo médio, em ticks de trabalho, a 10% e perto de zero.
 failEvery:[450,150],failTicks:50, // para por 20 s
 repairShare:.4, // reparo provisório de 0 a 100%, em fração do preço da máquina
});
// days: dias de trabalho contínuo de 100% a 0, em ritmo pleno. loss: perda máxima de eficiência.
// use: aumento máximo do consumo.
export const wearTiers=Object.freeze({
 conventional:Object.freeze({name:'Convencional',days:80,loss:.5,use:.4}),
 electric:Object.freeze({name:'Elétrica',days:120,loss:.4,use:.35}),
 advanced:Object.freeze({name:'Avançada',days:160,loss:.3,use:.25}),
});
const electric=['pump','well','oilrig','refinery'];
const advanced=['advgenerator','fabricator','electrolyzer','reactor','hydrogenfurnace'];
export const wearTier=type=>advanced.includes(type)?'advanced':electric.includes(type)||type.startsWith('electric')?'electric':'conventional';
export const lifeTicks=type=>wearTiers[wearTier(type)].days*dayRules.ticks;

// Passos de 0,1%: abaixo disso a perda não teria efeito além de atrasar um ciclo curto em um tick.
const step=n=>Math.round(n*1000)/1000;
export const efficiency=(type,h)=>step(1-wearTiers[wearTier(type)].loss*(1-h)**wearRules.lossCurve);
export const consumption=(type,h)=>step(1+wearTiers[wearTier(type)].use*(1-h)**wearRules.useCurve);
// Fração da vida gasta em um tick. work: trabalho feito em relação ao nominal.
export const wearPerTick=(type,work,effort=1)=>(wearRules.timeShare+(1-wearRules.timeShare)*work*effort)/lifeTicks(type);
export const effortOf=load=>1+(wearRules.effortMax-1)*Math.max(0,load-wearRules.effortFrom)/(1-wearRules.effortFrom);
export const failChance=h=>{
 if(h>=wearRules.critical)return 0;
 const [slow,fast]=wearRules.failEvery;return 1/(fast+(slow-fast)*h/wearRules.critical);
};
export const conditionOf=h=>h<=0?'stopped':h<wearRules.critical?'critical':h<wearRules.worn?'worn':'good';
