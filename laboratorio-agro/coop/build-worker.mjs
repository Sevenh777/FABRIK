import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
const [assets,output,project]=process.argv.slice(2);
if(!assets||!output||!project?.startsWith('appgprj_'))throw Error('Usage: build-worker.mjs <static-assets> <dist> <Sites project ID>');
const here=path.dirname(fileURLToPath(import.meta.url)),agro=path.dirname(here);
const read=p=>fs.readFileSync(p,'utf8');
const map=JSON.parse(read(path.join(agro,'mapa-fabrik.json')));
const config={width:map.width,height:map.height,starter:{...map.starter,width:4,depth:6}};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json',
 '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.txt':'text/plain; charset=utf-8'};
const packed={};
function add(relative=''){
 for(const f of fs.readdirSync(path.join(assets,relative),{withFileTypes:true})){
  const p=path.posix.join(relative,f.name);
  if(f.isDirectory()){add(p);continue;}
  if(!f.isFile()||/(?:^|\/)\./.test(p))continue;
  const blob=fs.readFileSync(path.join(assets,p));
  packed['/'+p]=[mime[path.extname(p)]??'application/octet-stream',gzipSync(blob).toString('base64')];
 }
}
add();
for(const required of ['/index.html','/laboratorio-agro/index.html','/laboratorio-agro/agro.js','/laboratorio-agro/coop-client-001.js','/laboratorio-agro/trail-bike-rigid-001.js','/vendor/rapier3d-compat-0.19.3/rapier.mjs']){
 if(!Object.hasOwn(packed,required))throw Error('Missing asset: '+required);
}
const crop=read(path.join(agro,'crop-stages-001.js')).replace(/^export /gm,'');
const farm=read(path.join(agro,'agriculture-001.js')).replace(/^import .*;\n/gm,'').replace(/^export \{.*\};\n/gm,'').replace(/^export /gm,'');
const api=read(path.join(here,'server.mjs')).replace(/^import .*;\n/gm,'').replace(/^export /gm,'');
const js=crop+'\n'+farm+'\n'+api+'\nconst assets='+JSON.stringify(packed)+';\nconst api=createCoopApi('+JSON.stringify(config)+');\n'+String.raw`
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname.startsWith('/coop-api/')){
  try{return await api(request,env);}catch(error){console.error(error?.message);return json({error:'O servidor está ocupado. Tente de novo.'},503);}
 }
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Método indisponível.',{status:405});
 const key=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname;
 if(!Object.hasOwn(assets,key))return new Response('Página não encontrada.',{status:404});
 const [type,gzip]=assets[key];
 const headers={'content-type':type,'cache-control':/html|javascript|css/.test(type)?'private, max-age=0, must-revalidate':'private, max-age=600',
  'x-content-type-options':'nosniff'};
 if(request.method==='HEAD')return new Response(null,{headers});
 const bytes=Uint8Array.from(atob(gzip),c=>c.charCodeAt(0));
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),{headers});
}};
`;
const manifest={project_id:project,d1:'DB'};
fs.mkdirSync(path.join(output,'server'),{recursive:true});
fs.mkdirSync(path.join(output,'.openai'),{recursive:true});
fs.writeFileSync(path.join(output,'.openai','hosting.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(output,'server','index.js'),js);
fs.cpSync(path.join(here,'drizzle'),path.join(output,'drizzle'),{recursive:true});
console.log(Object.keys(packed).length+' bundled assets; '+Buffer.byteLength(js)+' Worker bytes.');
