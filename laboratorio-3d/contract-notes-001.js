// Textos das encomendas comuns. Só apresentação: não vão para o save nem mudam as condições.
// Servem a qualquer produto da empresa, lote e prazo; por isso não citam nenhum deles.
const list=(...texts)=>Object.freeze(texts);
export const contractNotes=Object.freeze({
 timber:list(
  'Pedido de rotina da serraria.','Para repor o estoque do pátio.','Um cliente da região pediu e nós repassamos a você.',
  'Encomenda da oficina, para o trabalho da semana.','O estoque baixou e ainda temos pedidos na fila.'),
 ferrum:list(
  'Reposição do estoque da usina.','Pedido regular. O padrão é o de sempre.','Para atender à carteira de clientes do mês.',
  'Complemento da nossa produção.','Lote para o pátio de expedição.'),
 vertice:list(
  'Para a linha de montagem.','Reposição do almoxarifado.','Peças para a oficina de automação.',
  'Pedido de rotina da montagem.','Para atender aos clientes desta semana.'),
 infin:list(
  'Reposição do almoxarifado de energia.','Material para a manutenção da rede.','Pedido de rotina da equipe de campo.',
  'Para novas ligações de clientes.','Estoque para as próximas instalações.'),
 nexus:list(
  'Reposição de estoque.','Pedido comercial de rotina.','Para revenda na região.',
  'Um cliente pediu, nós compramos.','Lote para o depósito.'),
 atlas:list(
  'Material para uma obra em andamento.','Reposição do canteiro.','Pedido padrão da obra. Confira as medidas.',
  'Para o almoxarifado central.','Lote previsto no cronograma da obra.'),
});
// Sempre o mesmo texto para a mesma encomenda.
export function contractNote(key,serial){
 const texts=contractNotes[key];return texts?texts[(serial*7+3)%texts.length]:'';
}
