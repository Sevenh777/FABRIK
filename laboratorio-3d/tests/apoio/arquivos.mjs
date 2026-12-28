// Lista de conferência dos arquivos do jogo, gravada em construcao-01.html (#labFiles): endereço de cada
// módulo carregado na abertura e o começo do seu SHA-256; core é o do código da função do núcleo. Refazer depois de mudar qualquer módulo:
//   node tests/apoio/arquivos.mjs
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createFabrik3DCore} from '../../fabrik-regiao-043.js';

export const page=new URL('../../construcao-01.html',import.meta.url);
export const listTag=/(<script type="application\/json" id="labFiles">)([^<]*)(<\/script>)/;
const specifiers=/^\s*(?:import|export)\b[^'";]*?(?:from\s*)?['"](\.{1,2}\/[^'"]+)['"]/gm;
const short=x=>createHash('sha256').update(x).digest('hex').slice(0,12);
export function fileList(html=readFileSync(page,'utf8')){
 const map=JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports,root=new URL('./',page),remap={};
 for(const [k,v] of Object.entries(map))if(k.startsWith('.'))remap[new URL(k,root).href]=new URL(v,root).href;
 const files={},visit=(code,from)=>{
  for(const [,s] of code.matchAll(specifiers)){
   const raw=new URL(s,from).href,url=remap[raw]??raw,key=url.slice(root.href.length);if(files[key])continue;
   const bytes=readFileSync(new URL(url.split('?')[0]));files[key]=short(bytes);
   visit(bytes.toString('utf8'),url);
  }
 };
 for(const [,code] of html.matchAll(/<script type="module">(.*?)<\/script>/gs))visit(code,root.href);
 return {core:short(String(createFabrik3DCore)),files:Object.fromEntries(Object.entries(files).sort(([a],[b])=>a<b?-1:1))};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const html=readFileSync(page,'utf8'),files=fileList(html);
 writeFileSync(page,html.replace(listTag,(_,a,b,c)=>a+JSON.stringify(files)+c));console.log(Object.keys(files.files).length+' arquivos na lista');
}
