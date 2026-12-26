import test from 'node:test';import assert from 'node:assert/strict';
import {makeSoilRelief} from '../agriculture-visual-001.js';
test('soil worked in 3D has rounded ridges, real normals and periodic edges',()=>{
 for(const kind of ['tilled','sown']){
  const g=makeSoilRelief(kind),p=g.attributes.position,n=g.attributes.normal;
  assert(g.boundingBox.max.y-g.boundingBox.min.y>(kind==='tilled'?.05:.02));
  assert(g.boundingBox.max.y<.09);
  assert(Array.from(n.array).some((v,i)=>i%3===0&&Math.abs(v)>.1));
  for(let y=0;y<=8;y++)assert(Math.abs(p.getY(y*25)-p.getY(y*25+24))<1e-6);
  for(let x=0;x<=24;x++)assert(Math.abs(p.getY(x)-p.getY(x+8*25))<1e-6);
  g.dispose();
 }
});
