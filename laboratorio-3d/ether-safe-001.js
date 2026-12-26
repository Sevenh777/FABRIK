// Cofre do programador: regras puras, sem DOM nem Three.js.
// A senha reúne os três números que já existem no mapa.
export const SAFE_CODE=Object.freeze([7,4,6]);
export const SAFE_DIGITS=SAFE_CODE.length;

export function createEtherSafe(state){
 let opened=false,diary=false;
 if(state!==undefined){
  if(!state||state.version!==1||typeof state.opened!=='boolean'||typeof state.diary!=='boolean'||(state.diary&&!state.opened))
   throw Error('Estado do cofre inválido');
  opened=state.opened;diary=state.diary;
 }
 return {
  status:()=>({opened,diary}),
  // Só grava depois que o jogador abriu o cofre: saves antigos continuam idênticos.
  snapshot:()=>opened?{version:1,opened,diary}:undefined,
  open(code){
   if(opened||!Array.isArray(code)||code.length!==SAFE_DIGITS||!SAFE_CODE.every((n,i)=>code[i]===n))return false;
   return opened=true;
  },
  collect(){
   if(!opened||diary)return false;
   return diary=true;
  }
 };
}

// Disco de 0 a 9: converte a rotação (radianos) no número sob o ponteiro.
export const DIAL_STEP=Math.PI/5;
export const dialNumber=angle=>((Math.round(angle/DIAL_STEP)%10)+10)%10;

// Anotações aprovadas no roteiro. ▒ vira rasura desenhada na página.
export const DIARY_TITLE='Diário do programador';
export const DIARY_PAGES=Object.freeze([
 {day:'Dia 12',text:'Ele aprendeu a perfurar sozinho. Comemoramos até tarde.'},
 {day:'Dia 140',text:'Pedi para reduzirem a extração. Disseram que a meta vem primeiro.'},
 {day:'Dia 203',text:'Fui eu que escrevi o código para ele nunca parar. ▒▒▒▒ me perdoe.'},
 {day:'Última página',text:'Deixei um jeito de desligá-lo. Se alguém religar, por favor, não cometa o ▒▒▒▒▒.'}
].map(Object.freeze));
