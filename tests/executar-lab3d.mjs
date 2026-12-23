// Executa todos os testes do FABRIK 3D, um processo por arquivo.
// Uso: npm test            (todos)
//      npm test -- vidro   (somente arquivos cujo caminho contém "vidro")
// Situações: APROVADO, REPROVADO e NÃO EXECUTADO (dependência ausente).
// Qualquer situação diferente de APROVADO faz o comando terminar com código 1.
import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const list=(dir,match)=>readdirSync(root+dir).filter(f=>match.test(f)).sort().map(f=>dir+'/'+f);
const filters=process.argv.slice(2);
const files=[...list('laboratorio-3d/tests',/\.mjs$/),...list('tests',/^lab3d-.*\.mjs$/)]
  .filter(f=>!filters.length||filters.some(x=>f.includes(x)));
if(!files.length){console.error('Nenhum teste encontrado.');process.exit(1);}

const results=files.map(file=>{
  const started=Date.now();
  const run=spawnSync(process.execPath,['--test-reporter=tap',file],
    {cwd:root,encoding:'utf8',timeout:180000,maxBuffer:64*1024*1024});
  const output=(run.stdout||'')+(run.stderr||'');
  const missing=output.match(/Cannot find (?:package|module) '([^']+)'[^\n]*/);
  const status=run.status===0?'APROVADO':missing&&output.includes('ERR_MODULE_NOT_FOUND')?'NÃO EXECUTADO':'REPROVADO';
  const skipped=Number(output.match(/^# skipped (\d+)/m)?.[1]||0);
  const seconds=((Date.now()-started)/1000).toFixed(1);
  console.log(`${status.padEnd(13)} ${file} (${seconds} s${skipped?`, ${skipped} subteste(s) ignorado(s)`:''})`);
  if(status!=='APROVADO')console.log(output.trim().split('\n').slice(-60).map(l=>'    '+l).join('\n'));
  return status;
});

const count=s=>results.filter(r=>r===s).length;
console.log(`\nTotal: ${results.length} | Aprovados: ${count('APROVADO')} | Reprovados: ${count('REPROVADO')} | Não executados: ${count('NÃO EXECUTADO')}`);
process.exit(count('APROVADO')===results.length?0:1);
