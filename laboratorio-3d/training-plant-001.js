// Posições guiadas de C08 e C09 (documento 11, seção 5): montadora, braço com depósito de carvão, gerador,
// mineradora de carvão, postes e fornalha de cobre. Só lê o núcleo. Reconhece o que o jogador já construiu
// e calcula o que falta. Cada parte só é calculada quando alguém pergunta.
const steps=[[1,0],[0,1],[-1,0],[0,-1]];
// Saída e corpo da mineradora 2 × 2, por direção (iguais aos de guide-positions-001.js).
const minePorts=[[2,0],[0,2],[-1,0],[0,-1]];
const minerBody=[[0,0],[1,0],[0,1],[1,1]];
export const plantRules={
 nearShip:20,   // distância máxima da montadora solta até a Expedição
 nearFurnace:14,// distância máxima da fornalha de cobre até a fornalha
 nearHand:20,   // sem lugar para a mineradora de carvão: gerador perto da fornalha, abastecido à mão
 coalBelts:3,   // esteiras, no máximo, entre a mineradora de carvão e o gerador
 region:4,      // região Inicial
};
const isAssembler=t=>t==='assembler'||t==='electricassembler',isFurnace=t=>t==='furnace'||t==='electricfurnace';
const isMine=t=>t==='mine'||t==='electricmine';
const far=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.z-b.z));
const walk=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
const lazy=make=>{let done=false,value;return ()=>{if(!done){value=make();done=true;}return value;};};

// tools: own, follow, lineTo e near de training-lines-001.js.
export function readPlant(c,l,{own,follow,lineTo}){
 const at=i=>c.coords(i),cell=(p,d,n=1)=>({x:p.x+steps[d][0]*n,z:p.z+steps[d][1]*n}),id=p=>c.idx(p.x,p.z),here=p=>c.grid[id(p)];
 // Células de carvão ainda livres na região: uma sempre sobra para a coleta manual.
 const openCoal=lazy(()=>c.deposits.filter(d=>d.k==='coal'&&d.n&&d.cells.some(i=>c.regionAt(i)?.id===plantRules.region)).flatMap(d=>d.cells.filter(i=>!c.grid[i])));
 const keepsCoal=used=>!openCoal().length||openCoal().some(i=>!used.includes(i));
 const fits=(type,p,dir=0)=>id(p)>=0&&!here(p)&&keepsCoal([id(p)])&&c.plan(type,p.x,p.z,dir,false,-2).ok;
 // Quadrados cada vez maiores em volta de um ponto.
 function around(p,from,to,test){
  for(let r=from;r<=to;r++)for(let z=p.z-r;z<=p.z+r;z++)for(let x=p.x-r;x<=p.x+r;x++)if(far({x,z},p)===r&&test({x,z}))return {x,z};
  return null;
 }
 const alone=p=>steps.every((_,d)=>id(cell(p,d))>=0&&!here(cell(p,d)));
 const main=()=>l.furnace===null?null:at(l.furnace);

 // Montadora de C08. inLine: já está entre a fornalha e a Expedição.
 // line: célula reta da rota onde ela cabe; belt: esteira que ainda ocupa essa célula.
 const gear=lazy(()=>{
  const list=own(c,m=>isAssembler(m.type)),inLine=(l.sale?.linked&&l.sale.via||[]).find(i=>list.includes(i));
  const index=inLine??list.find(i=>c.grid[i].recipe==='gear')??list[0]??null;
  let line=null;
  if(inLine===undefined){
   const cells=l.sale?.path?.slice(1,-1)||[];
   for(let i=2;i<cells.length-2;i++){
    const a=here(cells[i-1]),m=here(cells[i]),b=here(cells[i+1]);
    if(a?.type!=='belt'||b?.type!=='belt'||a.dir!==b.dir||m&&(m.type!=='belt'||m.dir!==a.dir))continue;
    const spot={x:cells[i].x,z:cells[i].z,dir:a.dir,belt:m?id(cells[i]):null};
    if(!m){line=spot;break;} // a esteira já saiu: é aqui
    line??=spot;
   }
   // Linha curta: serve qualquer trecho em que o ferro entra reto por trás e segue em frente.
   const all=l.sale?.path||[];
   for(let i=1;!line&&i<all.length-1;i++){
    const a=here(all[i-1]),m=here(all[i]),next=Number.isInteger(a?.dir)&&cell(all[i],a.dir);
    if(!next||a.type!=='belt'&&a.type!=='storage'||m&&m.type!=='belt'||id(cell(all[i-1],a.dir))!==id(all[i])||id(next)!==id(all[i+1]))continue;
    line={x:all[i].x,z:all[i].z,dir:a.dir,belt:m?id(all[i]):null};
   }
  }
  const ship=l.ship<0?main():at(l.ship),place=index!==null||!ship?null:around(ship,2,plantRules.nearShip,p=>fits('assembler',p)&&alone(p)&&!onRoute(p));
  return {index,inLine:inLine!==undefined,line,place:place&&{...place,dir:0}};
 });
 const planned=lazy(()=>new Set([l.sale?.linked?null:l.sale?.path,l.timber?.linked?null:l.timber?.path].flatMap(p=>p||[]).map(id)));
 const onRoute=p=>planned().has(id(p));

 // Depósito de carvão → braço → fornalha (ou montadora, se a fornalha não tiver lado livre).
 const arm=lazy(()=>{
  const arms=own(c,m=>m.type==='inserter'),g=gear().index,copper=l.furnace,targets=[copper,g,...own(c,m=>isFurnace(m.type)||isAssembler(m.type))].filter((i,n,a)=>i!==null&&a.indexOf(i)===n&&!c.ELECTRIC_BASE[c.grid[i].type]);
  let best=null;
  targets.forEach((target,n)=>{
   const p=at(target);
   for(let d=0;d<4;d++){
    const a=cell(p,d),b=cell(p,d,2),ia=id(a),ib=id(b);if(ia<0||ib<0)continue;
    const dir=(d+2)%4,ma=c.grid[ia],mb=c.grid[ib];
    const armed=ma?.type==='inserter'&&ma.dir===dir,stored=mb?.type==='storage'&&ib!==l.depot.store&&ib!==l.storeTarget;
    // Braço na célula certa, mas virado: falta girar.
    const astray=ma?.type==='inserter'&&!armed;
    if(!(armed||astray||fits('inserter',a,dir)&&!onRoute(a))||!(stored||fits('storage',b,dir)&&!onRoute(b)))continue;
    const score=(armed?8:0)+(stored?4:0)+(astray?1:0)-n*.01;
    if(!best||score>best.score)best={score,target,arm:armed?ia:null,turn:astray?{...a,dir}:null,armPlace:{...a,dir},depot:stored?ib:null,depotPlace:{...b,dir}};
   }
  });
  return {target:null,arm:null,turn:null,armPlace:null,depot:null,depotPlace:null,...best,loose:arms.find(i=>i!==best?.arm)??null};
 });

 const coalMines=()=>own(c,m=>isMine(m.type)&&c.deposits[m.depositId]?.k==='coal');
 // Encaixes da mineradora de carvão com esteira reta até o gerador. to: gerador já construído.
 function coalSpots(to){
  const list=[];
  for(const d of c.deposits){
   if(d.k!=='coal'||!d.n||!d.cells.some(i=>c.regionAt(i)?.id===plantRules.region))continue;
   const seen=new Set();
   for(const i of d.cells)for(const [ox,oz] of minerBody){
    const m={x:at(i).x-ox,z:at(i).z-oz},key=id(m);if(key<0||seen.has(key))continue;seen.add(key);
    if(to&&walk(m,to)>plantRules.coalBelts+4)continue;
    const body=new Set(minerBody.map(([x,z])=>c.idx(m.x+x,m.z+z)));
    if(d.cells.every(j=>body.has(j)||c.grid[j]))continue; // sobra carvão para a coleta manual
    for(let dir=0;dir<4;dir++){
     const plan=c.plan('mine',m.x,m.z,dir,false,-2);if(!plan.ok||c.deposits[plan.depositId].k!=='coal')continue;
     const port={x:m.x+minePorts[dir][0],z:m.z+minePorts[dir][1]};
     for(let n=1;n<=plantRules.coalBelts;n++){
      if(!fits('belt',cell(port,dir,n-1),dir))break;
      const g=cell(port,dir,n);
      if(to?g.x!==to.x||g.z!==to.z||!c.canConnectInput(id(to),dir):!fits('generator',g,dir)||onRoute(g))continue;
      if(!keepsCoal([...body,...Array.from({length:n},(_,k)=>id(cell(port,dir,k))),id(g)]))continue;
      list.push({mine:{...m,dir},generator:{...g,dir},belts:n});
     }
    }
   }
  }
  return list;
 }
 const power=lazy(()=>{
  const gens=own(c,m=>m.type==='generator'),mines=coalMines(),f=main();
  // Mineradora que já alcança um gerador, ou que ainda pode alcançar.
  for(const mine of mines)for(const g of gens)if(follow(c,mine)?.end===g)return {generator:g,place:null,mine,minePlace:null,line:lineTo(c,mine,[g]),byHand:false};
  const generator=gens[0]??null;
  if(generator!==null){
   for(const mine of mines){const line=lineTo(c,mine,gens);if(line?.path)return {generator:line.target,place:null,mine,minePlace:null,line,byHand:false};}
   const spot=mines.length?null:coalSpots(at(generator)).sort((a,b)=>a.belts-b.belts)[0];
   return {generator,place:null,mine:mines[0]??null,minePlace:spot?.mine??null,line:null,byHand:!spot};
  }
  // O par mais perto do braço: menos postes.
  const goal=arm().armPlace??f,options=goal?coalSpots(null):[];
  // Ao alcance direto do gerador não haveria poste a ensinar: esses lugares ficam por último.
  const cost=o=>{const n=far(o.generator,goal);return n<=c.powerNodes.generator.coverage?1000:n;};
  options.sort((a,b)=>cost(a)-cost(b)||a.belts-b.belts);
  if(options.length)return {generator:null,place:options[0].generator,mine:null,minePlace:options[0].mine,line:null,byHand:false};
  const g=f&&around(f,4,plantRules.nearHand,p=>fits('generator',p)&&alone(p)&&!onRoute(p));
  return {generator:null,place:g&&{...g,dir:0},mine:null,minePlace:null,line:null,byHand:true};
 });

 // Postes que faltam entre a rede do gerador e o braço. linked: já estão na mesma rede.
 const poles=lazy(()=>{
  const g=power().generator,a=arm().arm;
  if(g===null||a===null)return {linked:false,list:null};
  const net=c.powerNetworks().byNode;
  if(net.has(a)&&net.get(a)===net.get(g))return {linked:true,list:[]};
  const {coverage,reach}=c.powerNodes.pole,goal=at(a),G=at(g),busy=new Set(minerSpace());
  const built=own(c,m=>m.type==='pole').filter(i=>net.has(i)&&net.get(i)===net.get(g));
  const from=new Map(),queue=[],add=(p,prev)=>{const i=id(p);if(i<0||from.has(i)||busy.has(i)||!fits('pole',p))return;from.set(i,prev);queue.push(p);};
  for(const i of built){from.set(i,null);queue.push({...at(i),done:true});}
  if(!built.length)for(let r=1;r<=coverage;r++)for(let z=-r;z<=r;z++)for(let x=-r;x<=r;x++)if(Math.max(Math.abs(x),Math.abs(z))===r)add({x:G.x+x,z:G.z+z},null);
  for(let n=0;n<queue.length;n++){
   const p=queue[n];
   if(!p.done&&far(p,goal)<=coverage){const list=[];for(let q=p;q&&!q.done;q=from.get(id(q)))list.unshift({x:q.x,z:q.z,dir:0});return {linked:false,list};}
   for(let z=-reach;z<=reach;z++)for(let x=Math.abs(z)-reach;x<=reach-Math.abs(z);x++)add({x:p.x+x,z:p.z+z},p);
  }
  return {linked:false,list:null};
 });
 // Células guardadas para o que ainda será construído.
 function minerSpace(){
  const p=power(),list=[];
  if(p.minePlace){for(const [x,z] of minerBody)list.push(c.idx(p.minePlace.x+x,p.minePlace.z+z));const d=p.minePlace.dir;for(let n=0;n<plantRules.coalBelts;n++)list.push(c.idx(p.minePlace.x+minePorts[d][0]+steps[d][0]*n,p.minePlace.z+minePorts[d][1]+steps[d][1]*n));}
  for(const q of p.line?.linked?[]:p.line?.path||[])list.push(id(q));
  return list;
 }
 // Segunda fornalha, para o cobre: fora da linha do ferro e dos lugares dos postes.
 const copper=lazy(()=>{
  const list=own(c,m=>isFurnace(m.type)).filter(i=>i!==l.furnace),index=list.find(i=>c.grid[i].recipe==='cuplate')??list.find(i=>!follow(c,i)?.end)??null;
  if(index!==null||!main())return {index,place:null};
  const busy=new Set([...(poles().list||[]).map(id),...minerSpace()]);
  const place=around(main(),2,plantRules.nearFurnace,p=>!busy.has(id(p))&&!onRoute(p)&&fits('furnace',p)&&alone(p));
  return {index:null,place:place&&{...place,dir:0}};
 });
 return {get gear(){return gear();},get arm(){return arm();},get power(){return power();},get poles(){return poles();},get copper(){return copper();}};
}
