// Optional holiday discovery. No economy, recipes or movement rules change.
const anchors=[[5,-5],[22,-18],[38,5],[55,-23]];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const valid=(p,W,H)=>p&&[p.x,p.z].every(Number.isFinite)&&p.x>=3&&p.z>=3&&p.x<W-3&&p.z<H-3;
const labels=['Um recado no bosque','Um recado na trilha','O último recado'];
const messages=[
 'Este ano, o SET7 ficou encarregado de uma entrega muito especial. Alguém escondeu o primeiro fragmento da estrela aqui. Guarde-o.',
 'Você está no caminho certo. A tecnologia não substitui a esperança: ajuda a levá-la mais longe. Aqui está o segundo fragmento.',
 'O mundo inteiro é uma oficina, mas hoje a oficina preparou algo diferente. Este é o último fragmento.'
];
export function holidayLayout(W,H,spawn,free,raw=null){
 if(Array.isArray(raw)&&raw.length===4&&raw.every(p=>valid(p,W,H))&&raw.every((p,i)=>raw.every((q,j)=>i===j||Math.hypot(p.x-q.x,p.z-q.z)>4)))return raw.map(({x,z})=>({x,z}));
 const sites=[];
 for(let i=0;i<anchors.length;i++){
  const [dx,dz]=anchors[i],x0=clamp(Math.round(spawn.x+dx),5,W-6),z0=clamp(Math.round(spawn.z+dz),5,H-6);
  let site=null;
  for(let d=0;d<=25&&!site;d++){
   for(let v=-d;v<=d&&!site;v++)for(let u=-d;u<=d&&!site;u++){
    if(Math.max(Math.abs(u),Math.abs(v))!==d)continue;
    const p={x:x0+u,z:z0+v};if(!valid(p,W,H)||sites.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<9))continue;
    if(free(p,i===3?1.7:.65))site=p;
   }
  }
  if(!site)return null;
  sites.push(site);
 }
 return sites;
}
export function holidayDirection(a,b){
 const dx=b.x-a.x,dz=b.z-a.z,angle=Math.atan2(dx,-dz),cardinal=['norte','nordeste','leste','sudeste','sul','sudoeste','oeste','noroeste'];
 return {angle:Math.atan2(dx,dz),direction:cardinal[(Math.round(angle/(Math.PI/4))+8)%8],distance:Math.round(Math.hypot(dx,dz))};
}
export function createHoliday(sites,raw={}){
 let mask=Number.isInteger(raw?.mask)?raw.mask&7:0,opened=raw?.opened===true&&mask===7,badge=opened&&raw?.badge===true;
 const count=()=>Number(!!(mask&1))+Number(!!(mask&2))+Number(!!(mask&4));
 return {sites,get opened(){return opened;},get badge(){return badge;},get count(){return count();},seen:i=>!!(mask&(1<<i)),
  near(x,z,r=1.5){
   let best=-1,dist=Infinity;for(let i=0;i<sites.length;i++){const p=sites[i],d=Math.hypot(x-p.x,z-p.z);if(d<dist&&d<=(i===3?Math.max(r,2.1):r)){best=i;dist=d;}}
   return best;
  },
  inspect(i){
   if(i<0||i>3)return null;
   if(i===3)return {title:opened?'Uma noite especial':'Entrega especial SET7',ready:mask===7,opened,count:count()};
   mask|=1<<i;
   const next=holidayDirection(sites[i],sites[i+1]);
   return {title:labels[i],message:messages[i],hint:'Siga para '+next.direction+', por aproximadamente '+next.distance+' células. A seta dourada aponta o caminho.',count:count()};
  },
  reveal(){if(mask!==7||opened)return false;opened=true;return true;},
  toggleBadge(){if(!opened)return false;badge=!badge;return badge;},
  snapshot:()=>({sites:sites.map(p=>({...p})),mask,opened,badge})
 };
}
