import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {MECA_SAW,sawContact,createSawDrive} from '../meca-saw-001.js';
import {createMecaArms} from '../meca-grip-001.js';
import {createMeca} from '../meca-model-001.js';
import {createMecaDrive} from '../meca-001.js';
import {createSandboxTrees} from '../sandbox-trees-001.js';
test('serra só toca o tronco na zona radial exposta e na altura do disco',()=>{
 const trunk=(x,z,y0=-.6,y1=.6)=>sawContact({x,y:y0,z},{x,y:y1,z},.09);
 assert(trunk(0,.64));assert(trunk(.44,.44));assert(!trunk(0,-.65));assert(!trunk(0,1.3));assert(!trunk(0,.64,1.2,2));assert(!trunk(0,0));
});
test('motor tem inércia, contato mantido corta; perda de contato e motor desligado não cortam',()=>{
 const d=createSawDrive();assert(!d.contact(3,.1));d.toggle();
 for(let i=0;i<10;i++)d.update(.05);assert(d.speed>.72);const angle=d.angle;d.update(.05);assert.notEqual(d.angle,angle);
 assert(!d.contact(3,.1));assert(!d.contact(null,.1));
 let cut=false;for(let i=0;i<10;i++){if(d.contact(3,.06)){cut=true;break;}}assert(cut);
 d.stop(true);assert(!d.active&&!d.speed);assert(!d.contact(3,.1));
});
test('S-01 ocupa o mesmo engate sem duplicar ferramenta; pivô, disco e estado persistido',()=>{
 const g=createMecaArms(),m=createMeca(new T.Scene()),p={x:0,z:0,yaw:0},d=createMecaDrive(p,()=>true,()=>0);
 g.equipSaw(true);assert.equal(g.attachment,'saw');assert(!g.equipped);
 g.arms[1].lift=0;m.render(p,d.frame(),g,()=>0);assert(m.saw.root.visible&&!m.claw.root.visible);assert(m.connections[0].userData.implements.includes('saw'));const c=m.saw.disc.getWorldPosition(new T.Vector3());assert(c.y<.8&&c.y>0);
 const before=m.saw.spinner.rotation.y;g.saw.toggle();for(let i=0;i<18;i++)g.update(.05,[]);m.render(p,d.frame(),g);assert.notEqual(m.saw.spinner.rotation.y,before);
 const re=createMecaArms(g.snapshot());assert.equal(re.attachment,'saw');assert(!re.saw.active);assert.equal(re.saw.speed,0);
 assert(g.equip(true));m.render(p,d.frame(),g);assert(m.claw.root.visible&&!m.saw.root.visible&&!g.saw.active);
});
test('corte registra exatamente a mesma árvore, anima queda e mantém identidade no save',()=>{
 const w={W:16,H:16,idx:(x,z)=>x>=0&&z>=0&&x<16&&z<16?z*16+x:-1},t=createSandboxTrees(w);
 const q={id:w.idx(3,3),i:3,j:3,x:3,z:3,r:.1,sx:1,sy:1,sz:1};
 t.register(q);assert(!t.cut(q.id,0,()=>false));assert(t.cut(q.id,1));assert(!t.cut(q.id,1));
 assert.equal(t.fallen.get(q.id).age,0);t.tick(2);assert(t.fallen.get(q.id).age>1.15);assert.equal(t.snapshot()[0][0],q.id);
 const r=createSandboxTrees(w,t.snapshot());r.register(q);assert(r.isFallen(q.id));
});
