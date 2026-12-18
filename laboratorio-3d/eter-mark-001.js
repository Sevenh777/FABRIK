// Símbolo do Projeto Éter: hexágono, dois triângulos entrelaçados e o raio.
// Fonte única da identidade visual, usada pelo painel institucional e pela
// entrada do laboratório. Com R = 92 o traço é idêntico ao do painel original.
const PI=Math.PI;
const BOLT=[[10,-44],[-20,6],[-1,6],[-12,46],[22,-9],[3,-9]];

export const ETER_INK='#efe9cf';
export const ETER_CORE='#4d6158';

// g: contexto 2D de canvas. ink: cor do traço. core: disco atrás do raio.
export function paintEterMark(g,cx,cy,R,ink=ETER_INK,core=ETER_CORE){
 const k=R/92;
 const hex=Array.from({length:6},(_,i)=>[cx+R*Math.cos(-PI/2+i*PI/3),cy+R*Math.sin(-PI/2+i*PI/3)]);
 g.strokeStyle=ink;g.lineWidth=7*k;g.lineJoin='round';
 for(const ids of [[0,1,2,3,4,5],[0,2,4],[1,3,5]]){
  g.beginPath();ids.forEach((n,i)=>i?g.lineTo(...hex[n]):g.moveTo(...hex[n]));g.closePath();g.stroke();
  g.lineWidth=5*k;
 }
 g.fillStyle=core;g.beginPath();g.arc(cx,cy,R*.43,0,2*PI);g.fill();
 g.fillStyle=ink;g.beginPath();
 BOLT.forEach(([x,y],i)=>i?g.lineTo(cx+x*k,cy+y*k):g.moveTo(cx+x*k,cy+y*k));
 g.closePath();g.fill();
}
