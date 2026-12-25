// Capítulo C07 — Manutenção (documento 11). Só leitura do estado: kits e serviço são os do jogo.
import {view} from './training-chapters-001.js?v=005';
import {lineTrouble} from './training-lines-001.js?v=003';
import {has,lab,leave,onMap,gather,insideAt,any,byButton,enter} from './training-logistics-001.js?v=003';

const percent=n=>Math.floor(n*100+1e-6)+'%';
const cond=(w,i)=>{if(i==null||i<0)return null;const {x,z}=w.core.coords(i);return w.core.conditionAt(x,z);};
const services=w=>w.core.counters().services?.manual||0;
// Máquina da lição: a que já tem ordem manual, a fornalha da linha ou, sem ela, a mais gasta.
export function unit(w){
 const c=w.core,mine=c.maintenance.orders().find(o=>o.mode==='manual');if(mine)return mine.index;
 const f=view(w).lines?.furnace;if(f!=null&&cond(w,f))return f;
 const worn=c.machineConditions().sort((a,b)=>a.integrity-b.integrity)[0];return worn?.index??null;
}
const now=w=>cond(w,unit(w));
const kit=w=>now(w)?.kit??'mechanicalKit';
const kindOf=w=>{const t=w.core.grid[unit(w)]?.type;return t==='mine'||t==='electricmine'?'mine':t==='assembler'?'assembler':'furnace';};
const recipe=w=>w.core.maintenance.kits[kit(w)].emergency;
const stocked=w=>has(w,kit(w))>=1||!!now(w)?.order||services(w)>0;
const lack=w=>Object.entries(recipe(w)).find(([k,n])=>has(w,k)<n);
const reach=w=>w.core.maintenance.rules.manualReach;
const spot=w=>{const i=unit(w);if(i==null)return null;return {...w.core.coords(i),radius:1.4};};
const name=k=>({mine:'mineradora',assembler:'montadora',furnace:'fornalha'})[k];
const opened=w=>view(w).screen==='machine'&&view(w).open===unit(w);
const card=text=>w=>insideAt(kindOf(w),unit(w),text,'')(w);
const none=w=>unit(w)==null?'Nenhuma máquina instalada: construa a fornalha de novo':null;
const order=w=>{const c=now(w),need=c.need,own=has(w,c.kit);return c.integrity>=1?'Ainda em 100%: espere alguns segundos de produção':!own?'Falta kit: faça 10 em Condição industrial → Kits':need>own?'Toque em Só 1 kit':'Toque em Manutenção manual';};

const c07=s=>({chapter:7,lesson:4,legacy:19,skill:'Manutenção',fresh:true,guided:true,item:'mechanicalKit',tool:'inspect',panel:any,find:['furnace','iron','wood'],target:spot,...s});
const panel=s=>c07({open:'condition',target:undefined,...s});
// No Modo operacional, até o alcance do serviço manual.
const beside=text=>w=>{
 const c=now(w),v=view(w),o=c?.order;
 if(!c)return none(w);
 if(!o||o.mode!=='manual')return v.visiting?v.screen?lab:leave:card(order)(w);
 if(o.status==='parts')return v.visiting?leave:'Falta '+w.core.I[c.kit][0].toLowerCase()+': faça mais em Condição industrial → Kits';
 if(!v.visiting)return v.screen?lab:enter;
 if(v.screen)return lab;
 if(o.status==='service')return text(o);
 return v.mark&&v.mark.distance>reach(w)?'Ande até a '+name(kindOf(w))+' · '+Math.round(v.mark.distance)+' m '+v.mark.side:v.mark?'Encoste na '+name(kindOf(w))+' e espere':'Volte ao mapa, toque em Localizar e entre de novo';
};
const finished=w=>services(w)>0&&now(w)?.order?.mode!=='manual';

export const maintenanceSteps=[
 panel({id:'C07-01',skill:'Inspeção',title:'Abra Condição industrial',action:'Na engrenagem, abra Condição industrial.',help:'Toda máquina se desgasta com o uso. Este painel mostra o estado da fábrica inteira.',quick:'Engrenagem → Condição industrial',focus:['#industryCondition','#close'],
  prompt:w=>view(w).screen==='condition'?'Este é o painel da condição industrial':view(w).screen?lab:view(w).visiting?leave:{touch:'Engrenagem → Condição industrial',mouse:'Engrenagem → Condição industrial',pad:'Engrenagem → Condição industrial'},read:w=>+(view(w).screen==='condition')}),
 panel({id:'C07-02',skill:'Inspeção',title:'Encontre a fornalha',action:'Na lista de máquinas, toque em Ver na fornalha e abra a ficha dela.',help:'A lista mostra só o desgaste escolhido em Integridade. Qualquer desgaste mostra todas.',quick:'Abra a ficha da fornalha',
  open:w=>view(w).screen==='condition'?null:'condition',target:spot,focus:w=>view(w).screen==='condition'?view(w).below===1?['[data-condition=machines]:not(.active)','[data-service="'+unit(w)+'"]']:['[data-condition=machines]:not(.active)','[data-below]']:[],
  prompt:w=>none(w)??(view(w).screen==='condition'?now(w).integrity>=1?'Ainda sem desgaste: espere alguns segundos de produção':view(w).below===1?'Máquinas → '+(kindOf(w)==='furnace'?'Fornalha':'primeira da lista')+' → Ver':'Em Integridade, escolha Qualquer desgaste':card('Esta é a ficha da máquina')(w)),read:w=>+opened(w)}),
 c07({id:'C07-03',skill:'Desgaste',title:'Leia quantos kits ela pede',action:'Na ficha da máquina, toque na linha dos kits.',help:'Abaixo de 100% já é possível fazer manutenção. O desgaste reduz o ritmo e aumenta o consumo aos poucos.',quick:'Toque na linha dos kits',field:'kits',focus:['[data-field=kits]'],
  prompt:w=>none(w)??(now(w).integrity>=1&&!now(w).order?'Ainda em 100%: espere alguns segundos de produção':card('Integridade '+percent(now(w).integrity)+' · toque na linha Para 100%')(w)),read:w=>+(view(w).read==='kits'||!!now(w)?.order||services(w)>0)}),
 c07({id:'C07-04',lesson:1,skill:'Extração',title:'Colete o material do kit',action:'Junte 12 minérios de ferro e 4 madeiras.',help:'É a receita de emergência: só usa o que se coleta à mão. Numa montadora, o kit sai bem mais barato.',item:'iron',tool:'hand',quick:'Colete minério e madeira',
  target:w=>stocked(w)?undefined:lack(w)?.[0]??'iron',prompt:onMap(w=>{const [k,n]=lack(w)??['iron',12];return gather(w,k,has(w,k),n);}),read:w=>+(stocked(w)||!lack(w))}),
 panel({id:'C07-05',skill:'Fabricação de kits',title:'Faça 10 kits à mão',action:'Em Condição industrial → Kits, toque em Fazer 10 à mão.',help:'Os kits ficam no inventário. Só é gasto o que a máquina precisar.',quick:'Condição industrial → Kits → Fazer 10 à mão',
  target:w=>lack(w)?.[0],tool:w=>lack(w)?'hand':'inspect',open:w=>lack(w)||view(w).screen==='condition'?null:'condition',focus:w=>view(w).screen==='condition'?['[data-condition=kits]:not(.active)','[data-craft='+kit(w)+']']:['#industryCondition','#close'],
  prompt:w=>{const m=lack(w);return m?onMap(gather(w,m[0],has(w,m[0]),m[1]))(w):view(w).screen==='condition'?'Kits → '+w.core.I[kit(w)][0]+' → Fazer 10 à mão':byButton('Ver condição',w);},read:w=>+stocked(w)}),
 c07({id:'C07-06',title:'Peça a manutenção manual',action:'Na ficha da máquina, toque em Manutenção manual.',help:'Se ela pedir mais kits do que você tem, use Só 1 kit. Cancelar devolve o que não foi usado.',quick:'Peça a manutenção manual',
  focus:w=>opened(w)?now(w)?.need>has(w,kit(w))?['[data-service=single]','[data-service=manual]']:['[data-service=manual]']:[],prompt:w=>none(w)??card(order)(w),read:w=>+(now(w)?.order?.mode==='manual'||services(w)>0)}),
 c07({id:'C07-07',title:'Chegue perto da máquina',action:'Entre no Modo operacional e fique ao lado da máquina.',help:'O serviço manual exige você a até '+2.5.toLocaleString('pt-BR')+' células. A caixa de ferramentas é permanente.',quick:'Chegue perto da máquina',focus:['#visitModeButton','#close'],
  near:(l,x,w)=>unit(w),prompt:beside(()=>'Serviço iniciado'),read:w=>+(now(w)?.order?.status==='service'||finished(w))}),
 c07({id:'C07-08',title:'Espere o serviço terminar',action:'Fique perto até o serviço terminar.',help:'Afastar-se pausa o serviço, mas não perde o que já foi feito.',quick:'Fique perto até terminar',near:(l,x,w)=>unit(w),focus:['#visitModeButton','#close'],
  prompt:beside(o=>'Em serviço · '+percent(o.integrity)+' → '+percent(o.goal)+' · '+o.seconds+' s'),read:w=>+finished(w)}),
 c07({id:'C07-09',skill:'Desgaste',title:'Confira a integridade',action:'Abra a ficha da máquina e veja a integridade nova.',help:'Ela volta a cair com o uso. Fazer a manutenção cedo gasta menos kits de cada vez.',quick:'Abra a ficha e confira a integridade',
  prompt:w=>none(w)??(view(w).visiting&&!view(w).screen?{touch:'Volte ao mapa ou mire nela e toque duas vezes em Interagir',mouse:'Volte ao mapa ou mire nela e pressione E duas vezes',pad:'Volte ao mapa ou mire nela e pressione A duas vezes'}:view(w).visiting?lab:card('Esta é a ficha da máquina')(w)),read:w=>+opened(w)}),
 c07({id:'C07-10',lesson:4,skill:'Operação',title:'Veja a linha trabalhando',action:'Volte ao mapa e confira se a mineradora e a fornalha estão operando.',help:'Se uma parou, a instrução diz qual e por quê. Reponha carvão se for preciso.',item:'coal',line:'feed',panel:any,quick:'Volte ao mapa e confira a linha',
  tool:w=>lineTrouble(w.core,view(w).lines,'feed')?.machine&&!has(w,'coal')?'hand':'inspect',target:w=>{const t=lineTrouble(w.core,view(w).lines,'feed');return t?.machine&&!has(w,'coal')&&t.text.includes('combustível')?'coal':t?.at?{...t.at,radius:1.4}:'furnace';},focus:['[data-feed=coal] [data-n="10"]'],
  prompt:w=>{const v=view(w),t=lineTrouble(w.core,v.lines,'feed');if(v.visiting)return v.screen?lab:leave;if(!t)return v.screen?lab:'A linha está operando';return t.text.includes('combustível')&&!has(w,'coal')?gather(w,'coal',0,20):t.text;},
  read:w=>+(!view(w).visiting&&!view(w).screen&&!lineTrouble(w.core,view(w).lines,'feed'))}),
];

