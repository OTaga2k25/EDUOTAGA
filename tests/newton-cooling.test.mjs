import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as M from '../apps/web/public/experiments/physics/newton-cooling/model.mjs';
const near=(a,b,t=1e-9)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=t,`${a} != ${b}`);
test('E57: cooling physics and fitted slopes across all 60 setups',()=>{
 for(const A of M.AMBIENT)for(const I of M.INITIAL)for(const mass of M.MASSES){
  const s=M.setup(A,I,mass);
  near(M.temperature(s,0),I);near(M.temperature(s,Math.LN2/s.k),A+(I-A)/2);
  near(M.rate(s,0),s.k*(I-A));assert.ok(M.temperature(s,20)<M.temperature(s,10));
  assert.ok(M.temperature(s,60)>A);near(M.reading(s,0),I);
  assert.ok(M.rate(s,20)<M.rate(s,0));
  const times=[0,1,2,5,10];
  near(M.fit(times.map(t=>({t,T:M.temperature(s,t)})),A).k,s.k);
  assert.ok(Math.abs(M.fit(times.map(t=>({t,T:M.reading(s,t)})),A).k-s.k)<.008);
 }
 near(M.setup(25,70,150).k,39/(.15*4180+.06*385));
 assert.ok(M.setup(25,70,100).k>M.setup(25,70,200).k);
 assert.equal(M.logExcess(25,25),null);assert.equal(M.logExcess(26.5,25),null);
 near(M.logExcess(27,25),Math.log(2));
 assert.equal(M.fit([{t:0,T:70},{t:1,T:65}],25),null);
});
test('E57: simulated DOM recording, pause/resume and graph answer workflow',()=>{
 const base=new URL('../apps/web/public/experiments/physics/newton-cooling/',import.meta.url);
 const source=readFileSync(new URL('app.mjs',base),'utf8'),html=readFileSync(new URL('index.html',base),'utf8');
 class El{constructor(){this.value='';this.children=[];this.textContent='';this.disabled=false;}setAttribute(k,v){this[k]=v;}append(...v){this.children.push(...v);}replaceChildren(...v){this.children=v;}}
 const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
 const doc={getElementById:id=>{assert.ok(els[id],id);return els[id]},createElement:()=>new El(),createElementNS:()=>new El(),createTextNode:x=>x,addEventListener:()=>{}};
 els.ambient.value='25';els.initial.value='70';els.mass.value='150';els.speed.value='120';
 let seq=0;const pending=new Map();
 new Function('M','document','requestAnimationFrame','cancelAnimationFrame',source.replace(/^import .*$/m,''))(M,doc,f=>{pending.set(++seq,f);return seq},id=>pending.delete(id));
 const click=id=>els[id].onclick();
 const frame=t=>{const x=pending.entries().next().value;assert.ok(x);pending.delete(x[0]);x[1](t);};
 function finish(){let i=0;while(pending.size&&i<100)frame(i++*100);assert.equal(pending.size,0);}
 function record(){els.observed.value=els.hotRead.textContent.split(' ')[0];click('record');}
 assert.ok(els.hotRead.textContent==='70.0 °C'&&!els.record.disabled);
 els.observed.value='69';click('record');assert.equal(els.rows.children.length,0);
 record();assert.ok(els.rows.children.length===1&&els.record.disabled);
 click('advance');frame(0);frame(100);click('pause');assert.ok(!pending.size&&els.record.disabled);
 click('advance');assert.equal(pending.size,1);finish();assert.equal(els.clock.textContent,'1.0 min');
 record();click('advance');finish();record();assert.ok(els.rows.children.length===3&&!els.check.disabled);
 const s=M.setup(25,70,150),rs=[0,1,2].map(t=>({t,T:M.reading(s,t)}));
 els.estimate.value=M.fit(rs,25).k.toFixed(4);click('check');assert.match(els.answer.textContent,/^Correct/);
 click('delete');assert.ok(els.rows.children.length===2&&!els.record.disabled);record();assert.equal(els.rows.children.length,3);
 click('reset');assert.ok(els.rows.children.length===0&&els.clock.textContent==='0.0 min'&&!els.mass.disabled);
});