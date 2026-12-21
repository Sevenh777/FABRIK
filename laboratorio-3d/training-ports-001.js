const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
// Read the same exposed faces that the route planner and transporter use.
export function tutorialPorts(core,p,{kind=null,side=null}={}){
 const m=p&&core.inspectAt(p.x,p.z);
 if(!m||['belt','pipe','underpipe','pump','pole','battery','solar'].includes(m.type))return [];
 const seen=new Set([m.index]),ports=[];
 for(const i of seen){
  const {x,z}=core.coords(i);
  for(let d=0;d<4;d++){
   const [dx,dz]=dirs[d],j=core.idx(x+dx,z+dz);
   if(j<0)continue;
   const cell=core.grid[j];
   if(j===m.index||cell?.type==='part'&&cell.owner===m.index){seen.add(j);continue;}
   if(side&&(side.x!==x||side.z!==z||side.d!==d))continue;
   if(kind!=='in'&&core.canConnectOutput(i,d))ports.push({x,z,d,kind:'out'});
   if(kind!=='out'&&core.canConnectInput(i,(d+2)%4))ports.push({x,z,d,kind:'in'});
  }
 }
 return ports;
}
export function guideTutorialPorts(core,path){
 if(path?.length<2)return [];
 const a=path[0],b=path.at(-1);
 const side=(p,q)=>({...p,d:dirs.findIndex(([x,z])=>p.x+x===q.x&&p.z+z===q.z)});
 return [...tutorialPorts(core,a,{kind:'out',side:side(a,path[1])}),
  ...tutorialPorts(core,b,{kind:'in',side:side(b,path.at(-2))})];
}
