// FABRIK LAB 3D: motor experimental isolado, sem gravar saves.
// productionTick e transportTick sao extraidos, sem alteracoes, de
// js/0.44.11/16-simulacao.js do FABRIK 2D.
export function createFabrik3DCore(options={}){
const W=128,H=128,OFFSET_X=36,OFFSET_Z=35,grid=Array(W*H).fill(null),deposits=[{k:'coal',n:400,max:400,x:36,z:35,w:6,h:6},{k:'iron',n:400,max:400,x:36,z:43,w:6,h:6}];
const fuel={coal:4,charcoal:3,wood:2},R={plate:[{iron:1},1],gear:[{plate:2},1]},waste={},produced={},selfUse={},coalUseNotice=new Map();
let clock=0,beltVisualMoves=new Map(),tutorialIronProduced=false,tutorialIronDelivered=false;
const idx=(x,y)=>x<0||y<0||x>=W||y>=H?-1:y*W+x;
const coords=i=>({x:i%W,z:Math.floor(i/W)});
function near(i,d){if(i<0)return -1;const x=i%W,z=Math.floor(i/W);return idx(x+(d===0?1:d===2?-1:0),z+(d===1?1:d===3?-1:0));}
function side(i,d,f){return near(i,(d+(f?1:3))%4)}
function anchor(i){if(i<0||i>=grid.length)return -1;const m=grid[i];return m?.type==='part'?m.owner:i}
function activeMachineIndices(){const r=[];grid.forEach((m,i)=>{if(m&&m.type!=='part')r.push(i)});return r}
function sum(o){return Object.values(o||{}).reduce((a,b)=>a+(b||0),0)}
function extract(m){return m?.type==='mine'}
function fluidMachine(){return false}
function machineDef(type){return {recipes:type==='furnace'?['plate']:type==='assembler'?['gear']:[],craftTicks:type==='furnace'?6:4}}
function isElectricConsumer(){return false}
function extractionDeposit(i,m){return deposits[m.depositId]}
function recipeInputs(m){return R[m.recipe]?.[0]||{}}
function outputCapacity(){return 8}
function powered(m){return m?.type==='mine'||m?.type==='furnace'||m?.type==='assembler'}
function machineFuelKeys(){return ['coal','charcoal','wood']}
function electricSpeed(){return 1}
function recordMachineEfficiency(){}
function earn(){}
function minePorts(i,d){const right=near(i,0),bottom=near(i,1),corner=near(right,1);return (d===0?[right,corner]:d===1?[bottom,corner]:d===2?[i,bottom]:[i,right]).map(j=>near(j,d)).filter(j=>j>=0)}
function minePort(i,d){return minePorts(i,d)[0]}
function activeMinePorts(i,m){return minePorts(i,m.dir).slice(0,1)}
function accept(i,k,travel,fromArm=false){
 let raw=i;i=anchor(i);const m=grid[i];if(!m||m.type==='part')return false;
 if(m.type==='storage'){if(sum(m.stock)>=100)return false;m.stock[k]=(m.stock[k]||0)+1;return true;}
 // Em uma entrada única, preservar m.turn até transportTick alternar as saídas.
 if(m.type==='split'){if(m.item||travel!==m.dir||!(raw===i||raw===side(i,m.dir,m.flip)))return false;m.item=k;return true;}
 if(m.type==='belt'){if(m.item||(!fromArm&&travel===(m.dir+2)%4))return false;m.item=k;return true;}
 if(m.type==='assembler'){
   const fuelSide=(m.dir+(m.flip?1:3))%4;
   const isFuel=Object.prototype.hasOwnProperty.call(fuel,k);
   if(travel!==m.dir&&!(travel===fuelSide&&isFuel))return false;
 }
 if(!fromArm&&travel===(m.dir+2)%4)return false;
 const ok=(powered(m)&&Object.prototype.hasOwnProperty.call(fuel,k))||(!extract(m)&&!!R[m.recipe]?.[0][k]);
 if(ok&&(m.buf[k]||0)<20){m.buf[k]=(m.buf[k]||0)+1;return true;}return false;
}
function put(x,z,m){const gx=x+OFFSET_X,gz=z+OFFSET_Z,i=idx(gx,gz);if(i<0||grid[i])throw Error('Ocupacao '+gx+','+gz);grid[i]=m;return i}
function machine(type,x,z,dir,depositId=null){const m={type,dir,flip:false,buf:{},out:{},heat:0,t:0,status:'Aguardando',depositId,recipe:type==='furnace'?'plate':type==='assembler'?'gear':null};const owner=put(x,z,m);if(type==='mine')for(const [dx,dz] of [[1,0],[0,1],[1,1]])put(x+dx,z+dz,{type:'part',owner});return m}
let coalMine=null,ironMine=null,furnace=null,assembler=null,storage=null;
if(!options.empty){
coalMine=machine('mine',2,2,0,0);ironMine=machine('mine',2,10,0,1);
furnace=machine('furnace',12,10,0);assembler=machine('assembler',18,10,0);
assembler.flip=true; // Fuel from north; plate input from west.
function belt(x,z,d){put(x,z,{type:'belt',dir:d,item:null})}
for(let x=4;x<=5;x++)belt(x,2,0);
const split={type:'split',dir:0,flip:true,item:null,turn:0,filters:['all','all']};const splitOwner=put(6,2,split);put(6,3,{type:'part',owner:splitOwner});
for(let x=7;x<12;x++)belt(x,2,0);belt(12,2,1);
for(let z=3;z<=4;z++)belt(12,z,1);
const fuelSplit={type:'split',dir:1,flip:false,item:null,turn:0,filters:['all','all']};
const fuelSplitOwner=put(12,5,fuelSplit);put(13,5,{type:'part',owner:fuelSplitOwner});
for(let z=6;z<=9;z++)belt(12,z,1);
for(let x=13;x<=17;x++)belt(x,6,0);
belt(18,6,1);for(let z=7;z<=9;z++)belt(18,z,1);
belt(7,3,0);belt(8,3,1);
for(let z=4;z<=7;z++)belt(8,z,1);
belt(8,8,2);for(let x=7;x>=3;x--)belt(x,8,2);
belt(2,8,1);belt(2,9,1);
for(let x=4;x<=11;x++)belt(x,10,0);
for(let x=13;x<=17;x++)belt(x,10,0);
for(let x=19;x<=23;x++)belt(x,10,0);
storage={type:'storage',dir:0,stock:{},export:false};put(24,10,storage);
}
function productionTick(active) {
  active.forEach((i) => {
    const m = grid[i];
    if (!m || fluidMachine(m) || (!extract(m) && !machineDef(m.type)?.recipes.length)) return;
    let producedHere = 0;
    try {
      if (isElectricConsumer(m) && !m.electricOn) {
        m.status = 'Sem energia';
        return;
      }
      let p = extract(m) ? extractionDeposit(i, m) : null,
        rec = extract(m) ? {} : recipeInputs(m),
        n = extract(m)
          ? Math.min(p?.n || 0, ['electricmine', 'electricforest'].includes(m.type) ? 2 : 1)
          : R[m.recipe][1],
        coalMine = (m.type === 'mine' && p?.k === 'coal') || (m.type === 'forest' && p?.k === 'wood');
      if (coalMine && !Object.keys(fuel).some((k) => (m.buf[k] || 0) > 0) && m.out[p.k]) {
        m.out[p.k]--;
        m.buf[p.k] = 1;
        coalUseNotice.set(m, clock + 4);
      }
      if (sum(m.out) + n + (waste[m.recipe] || 0) > outputCapacity(m)) {
        m.status = 'Saída bloqueada';
        return;
      }
      if (extract(m) && !p?.n) {
        m.status = 'Jazida esgotada';
        return;
      }
      if (!Object.entries(rec).every(([k, n]) => (m.buf[k] || 0) >= n)) {
        m.status = 'Sem matéria-prima';
        return;
      }
      if (powered(m) && !m.heat) {
        let k = machineFuelKeys(m).find((k) => (m.buf[k] || 0) > (rec[k] || 0));
        if (k) {
          m.buf[k]--;
          m.heat = fuel[k];
          if (coalMine && k === p.k) selfUse[k] = (selfUse[k] || 0) + 1;
        } else if (coalMine && p.n > 0) {
          m.heat = fuel[p.k];
          m.selfBurn = true;
        } else {
          m.status = 'Sem combustível';
          return;
        }
      }
      m.status = 'Operando';
      m.t += electricSpeed(m.type);
      if (m.t < machineDef(m.type).craftTicks - 1e-9) return;
      m.t = Math.max(0, m.t - machineDef(m.type).craftTicks);
      if (powered(m)) m.heat--;
      let k = extract(m) ? p.k : m.recipe === 'hsteel' ? 'steel' : m.recipe;
      if (extract(m)) {
        p.n -= n;
        earn('extract');
      }
      for (let [a, b] of Object.entries(rec)) m.buf[a] -= b;
      if (coalMine && m.selfBurn) {
        m.selfBurn = false;
        selfUse[k] = (selfUse[k] || 0) + 1;
      } else m.out[k] = (m.out[k] || 0) + n;
      if (waste[m.recipe]) m.out.slag = (m.out.slag || 0) + waste[m.recipe];
      produced[k] = (produced[k] || 0) + n;
      if (k === 'plate' && ['furnace', 'electricfurnace'].includes(m.type) && m.tutorialBeltIron) {
        m.tutorialBeltIron = false;
        tutorialIronProduced = true;
        earn('gear');
      }
      producedHere = n;
    } finally {
      recordMachineEfficiency(m, producedHere);
    }
  });
}
function transportTick(active = activeMachineIndices()) {
  beltVisualMoves = new Map();
  const occupied = new Set(),
    moves = [];
  active.forEach((i) => {
    const m = grid[i];
    if (!m) return;
    if (m.type === 'dock') {
      if (m.electricOn && m.dockMode === 'unload') {
        for (const p of dockPorts(i, m)) {
          const k = Object.keys(m.stock).find((k) => m.stock[k] > 0 && (m.filter === 'all' || m.filter === k));
          if (k && grid[p.i]?.type === 'belt' && accept(p.i, k, p.d)) m.stock[k]--;
        }
      }
      return;
    }
    let k, s;
    if (['belt', 'split', 'merge', 'tunnel'].includes(m.type)) {
      k = m.item;
      s = 'item';
      if (k) occupied.add(i);
    } else if (['storage', 'warehouse'].includes(m.type) && m.export) {
      k = Object.keys(m.stock).find((k) => m.stock[k] > 0);
      s = 'stock';
    } else if (m.out) {
      k = Object.keys(m.out).find((k) => m.out[k] > 0);
      s = 'out';
    }
    if (k) moves.push([i, k, s]);
  });
  moves.sort((a, b) => {
    const ma = grid[a[0]],
      mb = grid[b[0]];
    const targetA = ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(ma?.type)
        ? minePort(a[0], ma.dir)
        : near(a[0], ma.dir),
      targetB = ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(mb?.type)
        ? minePort(b[0], mb.dir)
        : near(b[0], mb.dir);
    const ia = targetA >= 0 ? anchor(targetA) : -1,
      ib = targetB >= 0 ? anchor(targetB) : -1,
      ta = ia >= 0 ? grid[ia] : null,
      tb = ib >= 0 ? grid[ib] : null;
    if (ia === ib && ta?.type === 'merge') {
      const preferred = ta.turn ? side(ia, ta.dir, ta.flip) : ia;
      return Number(targetB === preferred) - Number(targetA === preferred);
    }
    return 0;
  });
  for (let [i, k, s] of moves) {
    let m = grid[i];
    if (!m || (s === 'item' ? m.item !== k : !(m[s]?.[k] > 0))) continue;
    if (m.type === 'tunnel' && m.role === 'in') {
      let t = grid[m.link];
      if (t?.role === 'out' && !occupied.has(m.link) && !t.item) {
        t.item = k;
        m.item = null;
      }
      continue;
    }
    let ports =
      m.type === 'warehouse'
        ? minePorts(i, m.dir).map((j) => ({ i: j, j: 0 }))
        : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)
          ? activeMinePorts(i, m).map((j) => ({ i: j, j: 0 }))
          : [{ i: near(i, m.dir), j: 0 }];
    if (m.type === 'split') {
      let order = [m.turn, 1 - m.turn].filter((j) => m.filters[j] === 'all' || m.filters[j] === k);
      order.sort((a, b) => Number(m.filters[b] === k) - Number(m.filters[a] === k));
      ports = order.map((j) => ({ i: near(j ? side(i, m.dir, m.flip) : i, m.dir), j }));
    }
    for (let port of ports)
      if (!occupied.has(anchor(port.i)) && accept(port.i, k, m.dir)) {
        const destination = anchor(port.i);
        if (
          destination >= 0 &&
          k === 'iron' &&
          m.type === 'belt' &&
          ['furnace', 'electricfurnace'].includes(grid[destination]?.type)
        ) {
          grid[destination].tutorialBeltIron = true;
          tutorialIronDelivered = true;
          earn('belt');
        }
        if (destination >= 0 && grid[destination]?.type === 'belt')
          beltVisualMoves.set(destination, {
            from:
              m.type === 'split'
                ? port.j
                  ? side(i, m.dir, m.flip)
                  : i
                : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest', 'dock', 'warehouse'].includes(m.type)
                  ? near(port.i, (m.dir + 2) % 4)
                  : i,
            item: k
          });
        if (s === 'item') m.item = null;
        else m[s][k]--;
        if (m.type === 'split') m.turn = 1 - port.j;
        if (!['electricmine', 'electricforest'].includes(m.type) || !m.out[k]) break;
      }
  }
}
function tick(){clock++;const active=activeMachineIndices();productionTick(active);transportTick(active);}
function snapshots(){
 const mines=grid.filter(m=>m?.type==='mine');
 const im=mines.find(m=>m.depositId===1),cm=mines.find(m=>m.depositId===0);
 const fm=grid.find(m=>m?.type==='furnace'),am=grid.find(m=>m?.type==='assembler');
 const stores=grid.filter(m=>m?.type==='storage');
 return {clock,coalExtracted:produced.coal||0,ironExtracted:produced.iron||0,platesProduced:produced.plate||0,gearsProduced:produced.gear||0,
 stored:stores.reduce((acc,m)=>acc+(m.stock.gear||0),0),
 coalRemaining:deposits[0].n,ironRemaining:deposits[1].n,
 fuelIron:im?.heat||0,fuelFurnace:fm?.heat||0,fuelAssembler:am?.heat||0,
 coalToIron:im?.buf.coal||0,coalToFurnace:fm?.buf.coal||0,coalToAssembler:am?.buf.coal||0,ironToAssembler:am?.buf.plate||0,
 coalStatus:cm?.status||'Não instalada',ironStatus:im?.status||'Não instalada',
 furnaceStatus:fm?.status||'Não instalada',assemblerStatus:am?.status||'Não instalada',
 structures:grid.filter(m=>m&&m.type!=='part').length,itemsInTransit:grid.filter(m=>m?.type==='belt'&&m.item).length};
}
const allowedTypes=new Set(['mine','belt','split','furnace','assembler','storage']);
function plan(type,x,z,dir=0,flip=false,ignore=-1){
 if(!allowedTypes.has(type))return {ok:false,reason:'Estrutura indisponível neste teste'};
 if(!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(dir))return {ok:false,reason:'Posição inválida'};
 dir=((dir%4)+4)%4;
 const origin=idx(x,z);if(origin<0)return {ok:false,reason:'Fora do mapa'};
 const cells=[origin];
 if(type==='mine'){for(const [dx,dz] of [[1,0],[0,1],[1,1]])cells.push(idx(x+dx,z+dz));}
 if(type==='split')cells.push(side(origin,dir,flip));
 if(cells.some(i=>i<0||grid[i]&&anchor(i)!==ignore))return {ok:false,reason:'Terreno ocupado ou fora do mapa'};
 let depositId=null;
 if(type==='mine'){
   depositId=deposits.findIndex(d=>cells.some(i=>{const p=coords(i);return p.x>=d.x&&p.x<d.x+d.w&&p.z>=d.z&&p.z<d.z+d.h}));
   if(depositId<0)return {ok:false,reason:'Mineradora precisa estar sobre uma jazida'};
   if(deposits[depositId].n<=0)return {ok:false,reason:'Jazida esgotada'};
 }
 return {ok:true,index:origin,cells,dir,flip,depositId};
}
function build(type,x,z,dir=0,flip=false){
 const check=plan(type,x,z,dir,flip);
 if(!check.ok)return check;
 const m=type==='belt'?{type,dir:check.dir,item:null}:
 type==='split'?{type,dir:check.dir,flip,filters:['all','all'],turn:0,item:null}:
 type==='storage'?{type,dir:check.dir,stock:{},export:false}:
 {type,dir:check.dir,flip,buf:{},out:{},t:0,heat:0,status:'Aguardando',
  depositId:check.depositId,recipe:type==='furnace'?'plate':type==='assembler'?'gear':null};
 grid[check.index]=m;
 for(const i of check.cells.slice(1))grid[i]={type:'part',owner:check.index};
 return {ok:true,index:check.index,type,depositId:check.depositId};
}

/**
 * Instala uma rota de esteiras sobre células ortogonais.
 * Os trechos reaproveitados nunca são sobrescritos; valida tudo antes de construir.
 * Pontos de máquinas no começo/fim do gesto são conexões, não construções.
 */
function buildBeltPath(points,defaultDir=0){
 if(!Array.isArray(points)||!points.length||points.length>256)
   return {ok:false,reason:'Caminho inválido (máximo 256 células)'};
 const cells=[];
 for(const p of points){
  if(!Number.isInteger(p?.x)||!Number.isInteger(p?.z)||idx(p.x,p.z)<0)
   return {ok:false,reason:'Esteira fora do mapa'};
  const old=cells[cells.length-1];
  if(old?.x===p.x&&old?.z===p.z)continue;
  if(old&&Math.abs(old.x-p.x)+Math.abs(old.z-p.z)!==1)
   return {ok:false,reason:'O caminho precisa ligar células vizinhas'};
  if(cells.some(v=>v.x===p.x&&v.z===p.z))
   return {ok:false,reason:'O caminho não pode cruzar a si mesmo'};
  cells.push({x:p.x,z:p.z});
 }
 const dirs=(p,q)=>q.x>p.x?0:q.z>p.z?1:q.x<p.x?2:3;
 const jobs=[];let reused=0;
 let firstEmpty=-1,lastEmpty=-1;
 for(let n=0;n<cells.length;n++){
  const p=cells[n],m=grid[idx(p.x,p.z)];
  if(!m){if(firstEmpty===-1)firstEmpty=n;lastEmpty=n;}
 }
 if(firstEmpty===-1)return {ok:false,reason:'Nenhuma célula vazia para construir'};
 for(let n=0;n<cells.length;n++){
  const p=cells[n],i=idx(p.x,p.z),m=grid[i];
  const dir=n+1<cells.length?dirs(p,cells[n+1]):
    n>0?dirs(cells[n-1],p):((defaultDir%4)+4)%4;
  if(m){
   if(m.type==='belt'){
    if(n+1<cells.length&&m.dir!==dir)
     return {ok:false,reason:'Esteira existente segue outra direção na célula '+p.x+', '+p.z};
    if(n>0&&n===cells.length-1&&dirs(cells[n-1],p)===(m.dir+2)%4)
     return {ok:false,reason:'A última esteira está no sentido contrário'};
    reused++;continue;
   }
   // Permitir começar em mineradoras/estruturas e terminar nelas.
   if(n<firstEmpty||n>lastEmpty){reused++;continue;}
   return {ok:false,reason:'Há uma estrutura bloqueando o caminho em '+p.x+', '+p.z};
  }
  const check=plan('belt',p.x,p.z,dir);
  if(!check.ok)return check;
  jobs.push({x:p.x,z:p.z,dir});
 }
 // Transação: nenhuma alteração de mapa até todas as verificações passarem.
 for(const job of jobs){
  const result=build('belt',job.x,job.z,job.dir);
  if(!result.ok)throw Error('Construção inconsistente no LAB: '+result.reason);
 }
 return {ok:true,built:jobs.length,reused,directions:jobs.map(j=>j.dir)};
}

function removeAt(x,z){
 const i=idx(x,z),root=anchor(i),m=grid[root];
 if(!m||m.type==='part')return {ok:false,reason:'Não há estrutura aqui'};
 const p=coords(root),cells=plan(m.type,p.x,p.z,m.dir,m.flip,true);
 // Remoção deve sempre liberar todas as células, mesmo com a jazida esgotada.
 grid[root]=null;
 for(let j=0;j<grid.length;j++)if(grid[j]?.type==='part'&&grid[j].owner===root)grid[j]=null;
 return {ok:true,type:m.type};
}
function rotateAt(x,z){
 const root=anchor(idx(x,z)),m=grid[root];
 if(!m||m.type==='part')return {ok:false,reason:'Não há estrutura aqui'};
 const p=coords(root),d=(m.dir+1)%4;
 const check=plan(m.type,p.x,p.z,d,!!m.flip,root);
 if(!check.ok)return check;
 for(let j=0;j<grid.length;j++)if(grid[j]?.type==='part'&&grid[j].owner===root)grid[j]=null;
 m.dir=d;
 for(const j of check.cells.slice(1))grid[j]={type:'part',owner:root};
 return {ok:true,dir:d};
}
function flipAt(x,z){
 const root=anchor(idx(x,z)),m=grid[root];
 if(!m||!['split','assembler'].includes(m.type))return {ok:false,reason:'Só divisor e montadora permitem espelhar'};
 const p=coords(root),check=plan(m.type,p.x,p.z,m.dir,!m.flip,root);
 if(!check.ok)return check;
 for(let j=0;j<grid.length;j++)if(grid[j]?.type==='part'&&grid[j].owner===root)grid[j]=null;
 m.flip=!m.flip;
 for(const j of check.cells.slice(1))grid[j]={type:'part',owner:root};
 return {ok:true,flip:m.flip};
}
function inspectAt(x,z){const j=anchor(idx(x,z)),m=grid[j];return m?{...m,index:j,position:coords(j)}:null;}
return {grid,W,H,OFFSET_X,OFFSET_Z,coords,idx,deposits,tick,snapshots,build,buildBeltPath,removeAt,rotateAt,flipAt,inspectAt,plan,
 coalMine,ironMine,furnace,assembler,storage,getMoves:()=>beltVisualMoves,
 stopCoal:()=>{deposits[0].n=0},restoreCoal:()=>{deposits[0].n=400}};
}
