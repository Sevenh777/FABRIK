// Independent fixed-step factory simulation; no access to official game or saves.
export const TICK=400, SIZE=2.75, DIR=[[0,1],[1,0],[0,-1],[-1,0]];
export const TYPES=['miner','belt','furnace','assembler','storage'];
export const MATERIALS=['ore','iron','gear'];
export const NAMES={miner:'Mineradora',belt:'Esteira',furnace:'Fornalha',assembler:'Montadora',storage:'Depósito',ore:'Minério',iron:'Ferro',gear:'Engrenagem'};
const recipe={miner:[null,'ore',4],furnace:['ore','iron',6],assembler:['iron','gear',4]};
export const key=(x,z)=>x+','+z;
const cap=4;
export class Factory{
  constructor(lines=1){this.reset(lines);}
  reset(lines=1){
    if(!Number.isInteger(lines)||lines<1||lines>1000)throw Error('Carga inválida (1–1000 linhas)');
    this.lines=lines;this.width=16;this.height=lines*3+2;this.cells=new Map();this.deposits=new Set();this.tick=0;this.total={ore:0,iron:0,gear:0,stored:0};this.discarded=0;
    for(let z=1;z<this.height-1;z+=3){
      for(const x of [1,2])this.deposits.add(key(x,z));
      this.place('miner',2,z,1);
      for(const x of [3,4,6,7,9,10])this.place('belt',x,z,1);
      this.place('furnace',5,z,1);this.place('assembler',8,z,1);this.place('storage',11,z,1);
    }
  }
  inside(x,z){return Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<this.width&&z<this.height;}
  get(x,z){return this.cells.get(key(x,z));}
  place(type,x,z,dir=1){
    if(!TYPES.includes(type)||!this.inside(x,z)||this.get(x,z)||!Number.isInteger(dir)||dir<0||dir>3)return false;
    if(type==='miner'&&!this.deposits.has(key(x,z)))return false;
    this.cells.set(key(x,z),{type,x,z,dir,input:0,output:0,progress:0,item:null,from:null,stock:{ore:0,iron:0,gear:0},state:'idle'});return true;
  }
  remove(x,z){
    const c=this.get(x,z);if(!c)return false;
    this.discarded+=c.input+c.output+(c.item?1:0)+Object.values(c.stock).reduce((a,b)=>a+b,0)+(c.progress>0&&recipe[c.type]?.[0]?1:0);
    return this.cells.delete(key(x,z));
  }
  rotate(x,z){const c=this.get(x,z);if(!c||c.type==='storage')return false;c.dir=(c.dir+1)%4;return true;}
  target(c){const [dx,dz]=DIR[c.dir];return this.get(c.x+dx,c.z+dz);}
  step(){
    this.tick++;
    // One proposal per source; receiving capacity is evaluated before any transfer.
    // This avoids order-dependent multi-cell jumps and cross-belt leakage.
    const claims=new Map();
    for(const c of this.cells.values()){
      if(c.type==='belt')c.from=null;
      const item=c.type==='belt'?c.item:(c.output>0?recipe[c.type]?.[1]:null);
      if(!item)continue;
      const d=this.target(c);if(!d)continue;
      if(d.type==='belt'?!d.item:d.type==='storage'?true:recipe[d.type]?.[0]===item&&d.input<cap){
        const k=key(d.x,d.z);if(!claims.has(k))claims.set(k,{c,d,item});
      }
    }
    for(const {c,d,item} of claims.values()){
      if(c.type==='belt'){c.item=null;c.from=null;}else c.output--;
      if(d.type==='belt'){d.item=item;d.from=[c.x,c.z];}
      else if(d.type==='storage'){d.stock[item]++;this.total.stored++;}
      else d.input++;
    }
    for(const c of this.cells.values()){
      const r=recipe[c.type];if(!r)continue;
      const [input,output,duration]=r;
      if(c.output>=cap){c.state='blocked';continue;}
      if(c.progress===0&&input&&c.input===0){c.state='idle';continue;}
      if(c.progress===0&&input)c.input--;
      c.state='running';c.progress++;
      if(c.progress>=duration){c.progress=0;c.output++;this.total[output]++;}
    }
  }
  summary(){
    const stock={ore:0,iron:0,gear:0};let running=0,items=0,blocked=0;
    for(const c of this.cells.values()){
      if(c.type==='storage')for(const m of MATERIALS)stock[m]+=c.stock[m];
      if(c.item)items++;if(c.state==='running')running++;if(c.state==='blocked')blocked++;
    }
    return {stock,running,items,blocked,structures:this.cells.size,tick:this.tick};
  }
}
