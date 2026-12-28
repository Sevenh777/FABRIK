// Dados da Central de treinamento (documento 11, seção 9). Sem DOM.
// Aulas da Escola industrial usadas para rever cada capítulo.
export const chapterLessons={1:[0],2:[1],3:[2,4],4:[5],5:[7],6:[13],7:[],8:[9,10],9:[8,7],10:[14,12],11:[3,16]};
export const stateNames={active:'Em andamento',paused:'Feito em parte',done:'Concluído',skipped:'Pulado',new:'Não visto',later:'Não visto',locked:'Não visto',off:'Não aplicável'};
// Um capítulo que ainda está por vir não é adiantado; um que ficou para trás pode ser feito.
export const canStart=state=>['skipped','new','later','paused'].includes(state);
export const tabs=[['chapters','Passo a passo'],['topics','Avançados'],['lessons','Leitura']];
export const summary=list=>list.filter(x=>x.state==='done').length+' / '+list.length;
