const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../fabrik-0.12.0-dev.html'),'utf8');
test('v10 snapshot contains market state',()=>{
 assert.match(html,/function snapshot\(\)\{return JSON\.stringify\(\{version:10,/);
 assert.match(html,/clock,market:market\.snapshot\(\)/);
});
test('v10 validator recognizes v8 and v9 and rejects dynamic market state',()=>{
 assert.match(html,/\[8,9,10\]\.includes\(s\.version\)/);
 assert.match(html,/if\(s\.version===9\|\|s\.version===10\)/);
 assert.match(html,/if\(Object\.keys\(m\.multipliers\)\.length\|\|Object\.keys\(m\.carry\)\.length\|\|m\.pending\.length\)fail/);
});
test('legacy save backup is written before first v10 autosave',()=>{
 const start=html.indexOf('function autosave()');const end=html.indexOf("$('saveOriginal')",start);
 assert.ok(start>=0&&end>start);
 const body=html.slice(start,end);
 assert.ok(body.indexOf("localStorage.setItem('fabrik0103-backup-v9',previous)")<body.indexOf("localStorage.setItem('fabrik0103',raw)"));
});
test('loading and starting a new game reset inert market state',()=>{
 assert.match(html,/function applySave\(s\)\{market\.restore\(s\.market\|\|/);
 assert.match(html,/function init\(\)\{market\.restore\(/);
});
