// Pequenos movimentos no limite de detalhe não devem piscar grades e acabamentos.
// Reativa no limite original e mantém a malha por mais uma célula ao se afastar.
export function showCompanyDetail(mesh,distance,limit){
 mesh.visible=distance<limit+(mesh.visible?1:0);
 return mesh.visible;
}
