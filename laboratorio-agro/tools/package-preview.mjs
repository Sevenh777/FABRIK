// Package only the Lab and its visual dependency graph, never the factory app.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
const out=path.resolve(process.argv[2]),three=path.resolve(process.argv[3]),rapier=path.resolve(process.argv[4]??path.join(root,'node_modules/@dimforge/rapier3d-compat'));
if(!process.argv[2]||!process.argv[3])throw Error('Usage: node --experimental-vm-modules tools/package-preview.mjs dist path/to/three-0.160.1');
const seen=new Set();
function copy(rel){
 if(seen.has(rel))return;
 if(!/^(laboratorio-agro|laboratorio-3d|vendor\/three-0\.160\.1)\//.test(rel)||rel.split('/').includes('..'))throw Error('Unsafe dependency '+rel);
 if(/fabrik-regiao|(?:^|\/)construcao-\d|market|training|expedicao|drone|smart-warehouse/.test(rel))throw Error('Industrial dependency '+rel);
 seen.add(rel);
 const src=rel.startsWith('vendor/')?path.join(three,rel.slice('vendor/three-0.160.1/'.length)):path.join(root,rel);
 const dest=path.join(out,rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(src,dest);
 if(!rel.endsWith('.js'))return;
 const mod=new vm.SourceTextModule(fs.readFileSync(src,'utf8'));const deps=mod.dependencySpecifiers??mod.moduleRequests.map(x=>x.specifier);
 for(const spec of deps){
  const specPath=spec.replace(/\?.*$/,'');
  if(specPath==='@dimforge/rapier3d-compat'){
   const dir=path.join(out,'vendor','rapier3d-compat-0.19.3');
   fs.mkdirSync(dir,{recursive:true});
   fs.copyFileSync(path.join(rapier,'rapier.mjs'),path.join(dir,'rapier.mjs'));
   fs.copyFileSync(path.join(root,'laboratorio-agro/licenses/RAPIER.txt'),path.join(dir,'LICENSE.txt'));
  }else if(specPath==='three')copy('vendor/three-0.160.1/build/three.module.min.js');
  else if(specPath.startsWith('three/addons/'))copy('vendor/three-0.160.1/examples/jsm/'+specPath.slice('three/addons/'.length));
  else if(specPath.startsWith('.'))copy(path.posix.normalize(path.posix.join(path.posix.dirname(rel),specPath)));
  else throw Error('Unexpected browser import '+specPath);
 }
}
for(const filename of ['index.html','agro.css','mapa-fabrik.json','agro.js','agro.webmanifest','agro-icon.svg','raptor-rigidbody-001.js','trail-bike-rigid-001.js'])copy('laboratorio-agro/'+filename);
const page=path.join(out,'laboratorio-agro/index.html');
const html=fs.readFileSync(page,'utf8');
fs.writeFileSync(page,html.replace('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js','../vendor/three-0.160.1/build/three.module.min.js')
 .replace('https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/','../vendor/three-0.160.1/examples/jsm/')
 .replace('https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.19.3/rapier.mjs','../vendor/rapier3d-compat-0.19.3/rapier.mjs'));
fs.writeFileSync(path.join(out,'index.html'),'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./laboratorio-agro/"><title>FABRIK Agro Sandbox</title><a href="./laboratorio-agro/">Abrir FABRIK Agro Sandbox</a></html>');
console.log(seen.size+' arquivos verificados; nenhum módulo de simulação industrial.');
