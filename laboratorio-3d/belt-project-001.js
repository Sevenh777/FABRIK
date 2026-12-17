// Revalida o projeto inteiro no mesmo evento da confirmação. As linhas
// só compartilham máquinas e esteiras já instaladas, nunca obras novas.
export function beltProject(core,lines,commit=false){
 const occupied=new Set(),checks=[];
 let reason='',reused=0;
 for(const {path,dir} of lines){
  const check=core.previewBeltPath(path,dir);
  checks.push(check);
  if(!check.ok){reason ||= check.reason;continue;}
  reused+=check.reused;
  for(const p of path){
   const i=core.idx(p.x,p.z);
   if(core.grid[i])continue;
   if(occupied.has(i)){
    check.ok=false;
    reason ||= 'Linhas sobrepostas em '+p.x+', '+p.z;
   }
   occupied.add(i);
  }
 }
 const built=occupied.size,need=core.sandbox?0:Math.max(0,built-(core.kit.belt||0));
 for(const [key,n] of Object.entries(core.C.belt)){
  if((core.inv[key]||0)<need*n)reason ||= 'Materiais insuficientes para '+built+' esteiras';
 }
 const ok=!!built&&!reason;
 if(commit&&ok){
  for(const {path,dir} of lines)core.buildBeltPath(path,dir);
 }
 return {ok,reason,built,need,reused,checks};
}
