// Confere se uma máquina do FABRIK 3D está registrada em todos os pontos necessários. Só lê.
//   node .claude/skills/nova-maquina-3d/scripts/verificar.mjs <chave> [outra...]
//   node .claude/skills/nova-maquina-3d/scripts/verificar.mjs --todas
import {readFileSync} from 'node:fs';

const lab=new URL('../../../../laboratorio-3d/',import.meta.url),load=f=>import(new URL(f,lab));
const args=process.argv.slice(2);
if(!args.length){console.error('Informe a chave da máquina, ou --todas.');process.exit(2);}
const html=readFileSync(new URL('construcao-01.html',lab),'utf8');
let c,companyCatalogs,handmade,eco,powerUse,powerNodes,fullKits,itemVolume;
try{
 let core;
 [core,{companyCatalogs,handmade},eco,{powerUse,powerNodes},{fullKits},{itemVolume}]=await Promise.all(
  ['fabrik-regiao-043.js','company-catalogs-001.js','economy-001.js','power-rules-001.js','maintenance-rules-001.js','storage-rules-001.js'].map(load));
 c=core.createFabrik3DCore({size:192,empty:true});
}catch(e){
 console.error('FALTA  o jogo não abre: '+e.message+'\n  '+(e.stack.split('\n').find(l=>/\.js:\d/.test(l))||'').trim()
  +'\n  Causas comuns: volume ausente em storage-rules-001.js, ou N e C declarados depois do laço de recipes.fabricator.');
 process.exit(1);
}

const line=start=>html.split('\n').find(l=>l.includes(start))||'';
const menu=line('const machineCategories=').replaceAll('DOCK.type',"'droneStation'");
const quoted=(text,k)=>text.includes("'"+k+"'");
const stations=Object.keys(c.maintenance.stations),equipment=eco.fabricatorRules.equipment;

function check(k){
 const out=[],need=(ok,text)=>ok||out.push(['FALTA',text]),warn=(ok,text)=>ok||out.push(['AVISO',text]);
 need(c.TYPES.includes(k),'TYPES do núcleo');
 if(!c.TYPES.includes(k))return out;
 const base=c.ELECTRIC_BASE[k],upgrade=!!base;
 need(c.N[k],'nome em N');
 need(c.C[k]&&Object.keys(c.C[k]).length,'custo de construção em C');
 for(const a of Object.keys(c.C[k]||{}))need(c.I[a],'item '+a+', usado no custo');
 need(Number.isFinite(eco.machinePrices[k])||upgrade&&Number.isFinite(eco.machinePrices[base]),'preço em machinePrices');
 const seller=Object.entries(companyCatalogs).find(([,s])=>s.sells.includes(k))?.[0];
 need(seller||Object.hasOwn(equipment,k)||handmade.structures.includes(k),'forma de obter: sells, fabricadora ou estrutura manual');
 if(Object.hasOwn(equipment,k)){
  need(itemVolume[k]>0,'volume do kit em kitVolumes');
  const p=equipment[k];need(p===null||eco.projectRules[p],'projeto técnico '+p);
 }else if(!handmade.structures.includes(k))warn(false,'não é produzida na fabricadora (só compra)');
 if(eco.exclusiveEquipment[k])need(seller,'vendedor, porque exige reputação');
 for(const p of c.recipes[k]||[]){
  need(c.R[p],'receita R de '+p);
  need(c.I[p]||c.N[p],'produto '+p);
  need(itemVolume[p]>0||!c.I[p],'volume de '+p);
 }
 need(upgrade||quoted(menu,k)||powerNodes[k]||stations.includes(k),'categoria em machineCategories');
 const wears=c.wearsType({type:k});
 need(!wears||fullKits[k]>0,'kits em fullKits, porque desgasta');
 warn(wears||!(c.recipes[k]?.length),'produz, mas não desgasta');
 warn(!(c.recipes[k]?.length)||powerUse[k]>0||c.wearsType({type:k}),'sem consumo em powerUse');
 return out;
}

let missing=0;
for(const k of args.includes('--todas')?c.TYPES:args){
 const out=check(k),bad=out.filter(o=>o[0]==='FALTA').length;missing+=bad;
 if(args.includes('--todas')&&!out.length)continue;
 console.log((bad?'✗ ':'✓ ')+k+(c.N[k]?' — '+c.N[k]:''));
 for(const [level,text] of out)console.log('  '+level+'  '+text);
}
console.log(missing?missing+' registro(s) ausente(s).':'Nenhum registro ausente. Modelo, portas e saves dependem dos testes e do jogo aberto.');
process.exit(missing?1:0);
