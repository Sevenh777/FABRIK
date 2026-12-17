// A venda unitária e a comparação com o preço-base seguem o Mercado industrial.
// sellPrice evita copiar o histórico e os pedidos pendentes para cada produto.
const pageTicks=20; // 8 segundos de simulação
const byChange=(a,b)=>b.delta-a.delta;
const number=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});

export function marketRows(core){
 const groups=[[],[],[]];
 for(const [id,[name,,base]] of Object.entries(core.I)){
  const sell=core.sellPrice(id),delta=100*(sell-base)/base;
  groups[1-Math.sign(delta)].push({id,name,sell,delta});
 }
 const page=Math.floor(core.getClock()/pageTicks);
 const rows=[];
 // Uma vaga por faixa. Se faltar uma faixa, priorizar outros itens estáveis.
 const slots=groups.map(g=>g.length?1:0);
 let free=3-slots.reduce((n,v)=>n+v,0);
 for(const i of [1,0,2]){
  const extra=Math.min(free,groups[i].length-slots[i]);
  slots[i]+=extra;free-=extra;
 }
 groups.forEach((items,i)=>{
  items.sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
  for(let j=0;j<slots[i];j++)rows.push(items[(page*slots[i]+j)%items.length]);
 });
 return rows.sort(byChange);
}

function paint(c,rows,images){
 c.fillStyle='#101719';c.fillRect(0,0,768,450);
 c.textBaseline='middle';
 rows.forEach(({id,name,sell,delta},i)=>{
  const y=75+150*i,sign=Math.sign(delta);
  const tone=sign>0?'#80f4a0':sign<0?'#ff7969':'#c2d3dc';
  if(i){c.fillStyle='#3d4c50';c.fillRect(0,y-76,768,2);}
  c.fillStyle=tone;c.fillRect(0,y-65,8,130);
  const icon=images.get(id);
  if(icon?.naturalWidth){
   c.fillStyle='#465961';c.fillRect(22,y-61,122,122);
   c.shadowColor='#050b10';c.shadowBlur=6;c.shadowOffsetY=3;
   c.drawImage(icon,19,y-64,128,128);
   c.shadowBlur=c.shadowOffsetY=0;c.shadowColor='transparent';
  }
  c.textAlign='left';c.fillStyle='#f2f6f1';c.font='bold 37px sans-serif';
  c.fillText(name,165,y-36,381);
  c.fillStyle='#ffc356';c.font='bold 68px sans-serif';
  c.fillText('R$ '+number.format(sell),163,y+29,381);
  c.fillStyle=tone;c.textAlign='center';
  if(sign){
   c.beginPath();c.moveTo(653,y-33-sign*21);
   c.lineTo(624,y-33+sign*18);c.lineTo(682,y-33+sign*18);c.fill();
  }else c.fillRect(627,y-36,52,9);
  c.font='bold 45px sans-serif';
  c.fillText((sign>0?'+':'')+number.format(delta)+'%',653,y+32,193);
 });
}

// Uma textura para todas as expedições. As miniaturas vêm do mesmo cache
// da loja. O carregamento assíncrono só invalida a tela, nunca os preços.
export function createQuoteBoard(screen){
 let owner,lastTick,rows=[],dirty=false,missing=true;
 const images=new Map();
 return function refresh(core,thumbnail){
  const tick=core.getClock();
  if(core!==owner||lastTick!==tick){
   const next=marketRows(core);
   if(core!==owner||next.length!==rows.length||next.some((r,i)=>r.id!==rows[i].id||r.sell!==rows[i].sell)){
    rows=next;dirty=missing=true;
   }
   owner=core;lastTick=tick;
  }
  if(thumbnail&&missing){
   missing=false;
   for(const {id} of rows){
    if(images.has(id))continue;
    const img=thumbnail(id);
    if(img?.tagName!=='IMG')continue;
    images.set(id,img);
    if(img.complete)dirty=true;
    else img.onload=()=>{if(rows.some(r=>r.id===id))dirty=true;};
   }
  }
  if(!dirty)return;
  paint(screen.ctx,rows,images);
  screen.mat.map.needsUpdate=true;
  dirty=false;
 };
}
