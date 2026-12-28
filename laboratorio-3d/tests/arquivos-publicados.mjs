// A lista de conferência da página corresponde aos módulos do repositório.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileList,listTag,page} from './apoio/arquivos.mjs';

test('lista de conferência em dia (se falhar: node tests/apoio/arquivos.mjs)',()=>{
 const html=readFileSync(page,'utf8'),saved=JSON.parse(html.match(listTag)[2]),now=fileList(html);
 assert.deepEqual(saved,now);
 const names=Object.keys(now.files).map(k=>k.split('?')[0]);
 for(const f of ['fabrik-regiao-043.js','economy-001.js','trends-001.js','variety-001.js','training-path-001.js'])assert(names.includes(f),f);
 assert(names.length>100,String(names.length));
});
test('a conferência termina antes de o save ser lido',()=>{
 const html=readFileSync(page,'utf8'),wait=html.indexOf('\nawait window.labFilesReady(createCore);');
 assert(wait>0&&wait<html.indexOf('let core=readSavedCore();')&&wait<html.indexOf('localStorage.getItem(SAVE_KEY)'));
});
