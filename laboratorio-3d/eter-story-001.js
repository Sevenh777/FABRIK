// Narrative progress is independent of company poses, commercial orders and rewards.
// Only current-chapter events count; reading its evidence opens the next chapter.
const chapters = [
 {id:'timber',company:'TIMBER',region:3,kind:'contract',target:1,orderProduct:'plank',
  title:'A primeira clareira',
  brief:'A TIMBER guarda ordens de fornecimento anteriores ao abandono. Conclua uma encomenda para ganhar acesso ao primeiro registro.',
  objective:'Conclua uma encomenda da TIMBER por esteira. A primeira entrega do tutorial também conta.',
  document:'Ordem de fornecimento — instalação prioritária',
  evidence:'Madeira para alojamentos, caixas e acessos. Prazo reduzido pela terceira vez. Destino: Projeto Éter. As estruturas metálicas ficaram a cargo da FERRUM.INC. Uma anotação no verso pergunta por que a área foi interditada antes da retirada das equipes.'},
 {id:'ferrum',company:'FERRUM.INC',region:2,kind:'shipment',product:'steel',target:20,
  title:'Metal além do limite',
  brief:'A FERRUM propõe uma entrega de aço para retomar a triagem de seus registros de produção. O recebimento é pela Expedição da região Ferro.',
  objective:'Entregue 20 unidades de Aço por esteira à Expedição da região Ferro. Outras Expedições não contam.',
  document:'Relatório de fabricação — cargas excepcionais',
  evidence:'Os lotes destinados ao Éter cresceram sem revisão dos limites de carga. Entre as peças aparecem articulações de um minerador de grande porte. O último relatório recomenda reduzir o ritmo. A autorização seguinte manda prosseguir e remete o controle da máquina à VÉRTICE.'},
 {id:'vertice',company:'VÉRTICE',region:8,kind:'contract',target:1,orderProduct:'coil',
  title:'A ordem que permaneceu',
  brief:'A VÉRTICE pode consultar os registros do sistema de controle. Primeiro, conclua uma encomenda de componentes para a empresa.',
  objective:'Aceite e conclua uma encomenda da VÉRTICE pelas três entradas da empresa.',
  document:'Registro de controle — prioridade de extração',
  evidence:'Objetivo principal: maximizar a extração para alimentar o Projeto Éter. Os operadores registraram conflitos entre essa meta e os limites de segurança. Uma autorização humana permitiu continuar. O robô não criou a meta: recebeu permissão para persegui-la. Os registros de consumo da NEXUS podem mostrar até quando operou.'},
 {id:'nexus',company:'PETROQUÍMICA NEXUS',region:7,kind:'contract',target:1,orderProduct:'plastic',
  title:'Depois do primeiro alerta',
  brief:'A NEXUS relaciona seus antigos despachos ao período de operação do Éter. Uma encomenda concluída libera a consulta ao registro.',
  objective:'Aceite e conclua uma encomenda da NEXUS pelas entradas da empresa.',
  document:'Livro de despachos — fornecimento mantido',
  evidence:'O consumo industrial continuou aumentando após o primeiro pedido de interrupção. As autorizações mantiveram o abastecimento por prioridade do projeto. No mesmo período, veículos de transporte de trabalhadores passaram pelo Posto Aurora. O livro do posto pode explicar quem ainda estava na área.'},
 {id:'aurora',company:'POSTO AURORA',region:6,kind:'record',target:1,
  title:'As viagens sem retorno',
  brief:'O livro de passagem do AURORA preserva o relato das equipes. Libere a região e consulte o registro no painel do posto.',
  objective:'Abra o Posto Aurora e consulte o livro de passagem. Não exige combustível.',
  document:'Livro de passagem — última evacuação',
  evidence:'Alguns veículos retornaram vazios. Outros não registraram a volta. Um motorista escreveu que a ordem de evacuar chegou depois de uma nova tentativa de ativação. A assinatura na requisição de energia pertence à INFIN ENERGY. Por trás dos números de produção havia pessoas esperando voltar para casa.'},
 {id:'infin',company:'INFIN ENERGY',region:5,kind:'contract',target:1,orderProduct:'wire',
  title:'A promessa de energia sem fim',
  brief:'A INFIN mantém um registro da ativação do Éter. Conclua uma encomenda para acessar a documentação da unidade.',
  objective:'Aceite e conclua uma encomenda da INFIN ENERGY pelas entradas da empresa.',
  document:'Ata de ativação — testes incompletos',
  evidence:'O Projeto Éter prometia energia sem fim. A ata recomenda adiar a ativação até concluir os testes. A decisão final antecipa o prazo para atender à demanda industrial. A identificação da unidade ainda está na fachada: observe-a. Os relatórios posteriores foram recolhidos pelas equipes de reconstrução da ATLAS.'},
 {id:'atlas',company:'RECONSTRUTORA ATLAS',region:0,kind:'contract',target:1,orderProduct:'brick',
  title:'O que ficou sob os destroços',
  brief:'A ATLAS catalogou os destroços após a catástrofe. Uma encomenda para a reconstrução libera seu relatório de campo.',
  objective:'Aceite e conclua uma encomenda da ATLAS pelas entradas da empresa.',
  document:'Relatório de campo — versão não publicada',
  evidence:'A reconstrução encontrou o minerador destruído e instalações abandonadas. Os registros não apontam uma única falha: metas sem limite, alertas ignorados e uma ativação apressada se somaram. A ATLAS preservou marcas e documentos que ficaram fora do relatório oficial. Observe o pátio, o laboratório e as ruínas. Reconstruir a indústria também significa decidir quais limites você vai respeitar.'}
];
export const ETER_CHAPTERS=Object.freeze(chapters.map(c=>Object.freeze(c)));
export function createEterStory({enabled=true,state}={}){
 let chapter=0,progress=0,read=[];
 if(state!==undefined){
  const fail=()=>{throw Error('Progresso do Projeto Éter inválido');};
  if(!state||state.version!==1||!Number.isInteger(state.chapter)||state.chapter<0||state.chapter>chapters.length||
   !Number.isSafeInteger(state.progress)||state.progress<0||!Array.isArray(state.read)||state.read.length!==state.chapter||
   state.read.some((id,i)=>id!==chapters[i].id)||state.progress>(chapters[state.chapter]?.target??0))fail();
  chapter=state.chapter;progress=state.progress;read=state.read.slice();
 }
 const current=()=>chapters[chapter];
 const ready=()=>!!current()&&progress===current().target;
 function record(kind,id,product){
  const c=current();
  if(!enabled||!c||ready()||kind!==c.kind||id!==c.id||(c.product&&product!==c.product))return false;
  progress++;return true;
 }
 return {
  snapshot:()=>({version:1,chapter,progress,read:read.slice()}),
  status:()=>({enabled,chapter,total:chapters.length,progress,ready:ready(),finished:chapter===chapters.length,
   // Unrecovered evidence and future chapter names never enter the UI payload.
   current:current()?Object.fromEntries(Object.entries(current()).filter(([k])=>ready()||!['evidence','document'].includes(k))):null,
   records:chapters.slice(0,chapter).map(c=>({id:c.id,company:c.company,title:c.document,text:c.evidence}))}),
  record,
  read(id){
   if(!enabled||!ready()||current().id!==id)return false;
   read.push(id);chapter++;progress=0;return true;
  }
 };
}
