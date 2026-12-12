import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as M from '../apps/web/public/experiments/chemistry/enthalpy-neutralization/model.mjs';
const near=(a,b,t=1e-9)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=t,`${a} != ${b}`);
test('E59: all 2916 setups satisfy stoichiometry and energy balance, and rounded readings validate',()=>{
 for(const acid of Object.keys(M.ACIDS))for(const base of Object.keys(M.BASES))for(const va of M.VOLUMES)for(const vb of M.VOLUMES)for(const ca of M.CONCENTRATIONS)for(const cb of M.CONCENTRATIONS)for(const T of M.TEMPS)for(const cal of M.CALS){
 const s=M.setup(acid,base,va,vb,ca,cb,T,cal),n=Math.min(va*ca,vb*cb)/1000;
 near(s.n,n);near(s.heat,57300*n);near(s.delta,57300*n/(4.18*(va+vb)+cal));
 near(M.temperature(s,0),T);near(M.temperature(s,10),s.peak);near(M.temperature(s,5),(T+s.peak)/2);
 near(M.calculate(s,T,s.peak).enthalpy,-57.3);
 const measured=M.calculate(s,T,M.reading(s.peak));assert.ok(measured.enthalpy<0);
 assert.equal(M.validate(s,T,M.reading(s.peak),Number(n.toFixed(5)),Number(measured.q.toFixed(1)),Number(measured.enthalpy.toFixed(1))),null);
 assert.notEqual(M.validate(s,T,M.reading(s.peak),n,measured.q,-measured.enthalpy),null);
 assert.equal(s.limiting,Math.abs(va*ca-vb*cb)<1e-9?'Neither (stoichiometric)':va*ca<vb*cb?'Acid':'Base');
 }
 const s=M.setup('HCl','NaOH',50,50,.5,.5,25,40);
 near(s.n,.025);near(s.heat,1432.5);near(s.capacity,458);near(M.calculate(s,25,28.1).q,1419.8);assert.equal(M.calculate(s,25,25),null);
});
test('E59: simulated DOM workflow preserves readings and rejects incorrect sign',()=>{
 const base=new URL('../apps/web/public/experiments/chemistry/enthalpy-neutralization/',import.meta.url);
 const html=readFileSync(new URL('index.html',base),'utf8'),source=readFileSync(new URL('app.mjs',base),'utf8');
 class El{constructor(){this.value='';this.children=[];this.textContent='';this.disabled=false;}setAttribute(k,v){this[k]=v;}append(...v){this.children.push(...v);}replaceChildren(...v){this.children=v;}}
 const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
 const doc={getElementById:id=>{assert.ok(els[id],id);return els[id]},createElement:()=>new El(),createElementNS:()=>new El(),createTextNode:x=>x,addEventListener:()=>{}};
 for(const [k,v] of Object.entries({acid:'HCl',base:'NaOH',va:'50',vb:'50',ca:'.5',cb:'.5',t0:'25',cal:'40'}))els[k].value=v;
 let seq=0;const pending=new Map();
 new Function('M','document','requestAnimationFrame','cancelAnimationFrame',source.replace(/^import .*$/m,''))(M,doc,f=>{pending.set(++seq,f);return seq},id=>pending.delete(id));
 const click=id=>els[id].onclick(),frame=t=>{const x=pending.entries().next().value;assert.ok(x);pending.delete(x[0]);x[1](t);};
 assert.ok(els.record.disabled&&els.tempRead.textContent==='25.0 °C');click('mix');assert.equal(pending.size,0);
 els.initial.value='25';click('mix');assert.ok(els.acid.disabled&&pending.size===1);
 frame(0);frame(100);click('pause');assert.ok(!pending.size&&els.record.disabled);click('pause');assert.equal(pending.size,1);
 for(let i=0;pending.size&&i<50;i++)frame(i*100);
 assert.ok(!pending.size&&els.tempRead.textContent==='28.1 °C'&&!els.record.disabled);
 els.final.value='28.1';els.moles.value='.025';els.heat.value='1419.8';els.enthalpy.value='56.8';click('record');assert.equal(els.rows.children.length,0);
 els.enthalpy.value='-56.8';click('record');assert.ok(els.rows.children.length===1&&els.record.disabled);
 click('delete');assert.ok(!els.record.disabled&&!els.rows.children.length);click('record');assert.equal(els.rows.children.length,1);
 click('reset');assert.ok(!els.acid.disabled&&els.record.disabled&&els.rows.children.length===1);click('clear');assert.equal(els.rows.children.length,0);
 assert.match(html,/<a href="https:\/\/otaga\.in\/" target="_blank" rel="noopener noreferrer">/);
});