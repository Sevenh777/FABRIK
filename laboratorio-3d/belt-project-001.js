// Validate all surface and underground terminals before spending any materials.
export function beltProject(core,lines,commit=false){
 const occupied=new Set(),checks=[];let reason='',reused=0,beltCount=0,tunnelCount=0;
 for(const {path,dir} of lines){
  const check=core.previewBeltPath(path,dir);checks.push(check);
  if(!check.ok){reason ||= check.reason;continue;}
  reused+=check.reused;beltCount+=check.beltCount;tunnelCount+=check.tunnels.length*2;
  for(const i of check.occupied){if(occupied.has(i)){check.ok=false;reason ||= 'Linhas sobrepostas';}occupied.add(i);}
 }
 const built=occupied.size,need=core.sandbox?0:Math.max(0,beltCount-(core.kit.belt||0)),costs={};
 for(const [type,count] of [['belt',beltCount],['tunnel',tunnelCount]])for(const [k,v] of Object.entries(core.C[type]))costs[k]=(costs[k]||0)+v*Math.max(0,count-(core.kit[type]||0));
 if(!core.sandbox&&Object.entries(costs).some(([k,v])=>(core.inv[k]||0)<v))reason ||= 'Materiais insuficientes para o projeto';
 const ok=!!built&&!reason;
 if(commit&&ok)for(const {path,dir} of lines){const r=core.buildBeltPath(path,dir);if(!r.ok)throw Error(r.reason);}
 return {ok,reason,built,need,reused,checks,costs,tunnelCount};
}
