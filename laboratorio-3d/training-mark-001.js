// Marca da lição de caminhada: célula alcançável a pé, à distância pedida, de preferência à frente e em linha reta.
// free(x,z): o jogador cabe neste ponto. front: direção para onde ele olha.
export function walkMark({x,z},free,distance,front={x:0,z:-1}){
 const sx=Math.round(x),sz=Math.round(z),key=(a,b)=>a+','+b,seen=new Set([key(sx,sz)]),queue=[[sx,sz]];
 const straight=(a,b)=>{const n=Math.ceil(Math.hypot(a-x,b-z)*2);for(let i=1;i<n;i++)if(!free(x+(a-x)*i/n,z+(b-z)*i/n))return false;return true;};
 let best=null,score=Infinity;
 for(let q=0;q<queue.length;q++){
  const [a,b]=queue[q],dx=a-x,dz=b-z,d=Math.hypot(dx,dz);
  if(d>1){
   const side=1-(dx*front.x+dz*front.z)/d,s=Math.abs(d-distance)+side*2;
   // Contornar um obstáculo só vale se não houver caminho direto.
   if(s<score&&(s+6<score||straight(a,b))){score=s;best={x:a,z:b};}
  }
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const k=key(a+i,b+j);
   if(seen.has(k)||Math.hypot(a+i-x,b+j-z)>distance+1||!free(a+i/2,b+j/2)||!free(a+i,b+j))continue;
   seen.add(k);queue.push([a+i,b+j]);
  }
 }
 return best;
}
// Onde desenhar a seta de um alvo: sobre ele, se estiver à vista, ou na borda, girada para ele.
// p: ponto projetado (x e y de -1 a 1; z>1 quando está atrás da câmera).
export function edgeArrow(p,margin=.8){
 const back=p.z>1,x=back?-p.x:p.x,y=back?-p.y:p.y;
 if(!back&&Math.abs(x)<=margin&&Math.abs(y)<=margin)return {x,y,seen:true,angle:0};
 const k=margin/Math.max(Math.abs(x),Math.abs(y),1e-6);
 return {x:x*k,y:y*k,seen:false,angle:Math.atan2(-y,x)};
}
