// Visual phases use the same saved planting tick and 60 s harvest gate.
export const WHEAT_PHASES=Object.freeze([
 Object.freeze({id:'sown',tick:0,label:'Semeado',color:'#b78760',detail:'Linhas finas e marcas de sementes'}),
 Object.freeze({id:'sprout',tick:20,label:'Broto',color:'#a8d45d',detail:'Folhas baixas e verde vivo'}),
 Object.freeze({id:'medium',tick:50,label:'Crescimento médio',color:'#74b755',detail:'Folhas mais altas e tufos verdes'}),
 Object.freeze({id:'full',tick:80,label:'Crescimento total',color:'#729642',detail:'Trigo alto, com espigas ainda verdes'}),
 Object.freeze({id:'ripening',tick:110,label:'Amadurecendo',color:'#c4a556',detail:'Espigas verdes e douradas misturadas'}),
 Object.freeze({id:'ripe',tick:150,label:'Pronto para colher',color:'#efc76c',detail:'Espigas douradas e colheita liberada'})
]);
export const SOIL_PHASES=Object.freeze({
 raw:Object.freeze({id:'raw',label:'Solo neutro',color:'#a88d6c',detail:'Terra compacta, clara e sem sulcos'}),
 prepared:Object.freeze({id:'prepared',label:'Solo arado',color:'#875937',detail:'Terra escura com sulcos largos'}),
 planting:Object.freeze({...WHEAT_PHASES[0],id:'planting',label:'Semeando'})
});
export const FIELD_LOOKUP=Object.freeze({...SOIL_PHASES,...Object.fromEntries(WHEAT_PHASES.map(p=>[p.id,p]))});
export const WHEAT_MATURE_TICKS=WHEAT_PHASES.at(-1).tick;
export function wheatStage(plot,clock){
 if(plot.plantedAt===null)return plot.cover.includes('2')?'planting':plot.cover.includes('0')?'raw':'prepared';
 const age=clock-plot.plantedAt;
 for(let i=WHEAT_PHASES.length-1;i>0;i--)if(age>=cropTick(WHEAT_PHASES[i],plot))return WHEAT_PHASES[i].id;
 return 'sown';
}
export function nextWheatChange(p,t){
 if(p.plantedAt===null)return Infinity;
 for(const stage of WHEAT_PHASES){
  const due=p.plantedAt+cropTick(stage,p);if(due>t)return due;
 }
 return Infinity;
}

export const CROPS=Object.freeze({wheat:'Trigo',canola:'Canola',corn:'Milho'});
const CROP_TICKS=Object.freeze({wheat:150,canola:180,corn:225});
export const cropTicks=p=>{
 const base=CROP_TICKS[p.crop]??WHEAT_MATURE_TICKS;
 return p.fertilized>0&&p.fertilized>=Math.ceil(p.area*.5)?Math.ceil(base*.85):base;
};
export const cropName=p=>CROPS[p.crop]??CROPS.wheat;
const cropTick=(stage,p)=>Math.ceil(stage.tick*cropTicks(p)/WHEAT_MATURE_TICKS);
export const stockText=counts=>Object.entries(CROPS).filter(([id])=>counts?.[id]).map(([id,name])=>name+': '+counts[id]).join(' · ');
