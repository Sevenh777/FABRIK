import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createCoopApi} from '../coop/server.mjs';

const schema=readFileSync(new URL('../coop/drizzle/0001_agro_coop.sql',import.meta.url),'utf8');
const config={width:192,height:192,starter:{x:99,z:95,width:4,depth:6}};
export function coopHarness(){
 const sqlite=new DatabaseSync(':memory:');sqlite.exec(schema);
 const DB={prepare(source){
  return {bind(...values){
   return {first:async()=>sqlite.prepare(source).get(...values)??null,
    run:async()=>({meta:{changes:sqlite.prepare(source).run(...values).changes}})};
  }};
 },async batch(stmts){
  // SQLite mimics D1 batch transaction; yield only after the transaction ends.
  sqlite.exec('BEGIN');
  try{const results=stmts.map(s=>s.run());sqlite.exec('COMMIT');return await Promise.all(results);}
  catch(e){sqlite.exec('ROLLBACK');throw e;}
 }};
 let t=1700000000000;
 const api=createCoopApi(config,{now:()=>t});
 const response=(who,op,data={},opts={})=>api(new Request('https://coop.example/coop-api/'+op,{method:'POST',body:JSON.stringify(data),
   headers:{...(who&&{'oai-authenticated-user-id':who}),origin:'https://coop.example',...opts}}),{DB});
 const invoke=async (...args)=>{const r=await response(...args);
  return {status:r.status,...await r.json()};
 };
 return {sqlite,invoke,response,DB,advance:ms=>{t+=ms;}};
}
