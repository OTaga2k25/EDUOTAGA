import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as M from '../apps/web/public/experiments/physics/stokes-viscosity/model.mjs';

test('E55: measurement, timing, observation and graph interaction state',()=>{
 const base=new URL('../apps/web/public/experiments/physics/stokes-viscosity/',import.meta.url);
 const html=readFileSync(new URL('index.html',base),'utf8');
 const source=readFileSync(new URL('app.mjs',base),'utf8');
 class El{
  constructor(){this.value='';this.children=[];this.textContent='';this.disabled=false;this.hidden=false;}
  setAttribute(k,v){this[k]=v;}
  append(...v){this.children.push(...v);}
  replaceChildren(...v){this.children=v;}
 }
 const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
 const doc={getElementById:id=>{assert.ok(els[id],'Missing '+id);return els[id];},createElement:()=>new El(),createElementNS:()=>new El(),createTextNode:x=>x};
 els.diameter.value='2';els.temp.value='25';els.playback.value='20';
 const raf=[];
 new Function('M','document','requestAnimationFrame',source.replace(/^import .*$/m,''))(M,doc,fn=>raf.push(fn));
 const click=id=>els[id].onclick();
 const set=(id,value)=>{els[id].value=String(value);els[id].onchange?.();};
 function fill(d,t){
  const i=M.intervals(M.setup(d,t));els.measured.value=String(d);
  els.readAB.value=i.ab.toFixed(2);els.readBC.value=i.bc.toFixed(2);
  els.estimate.value=M.viscosity(d,Number(els.readAB.value)+Number(els.readBC.value)).toFixed(3);
 }
 assert.equal(els.record.disabled,true);
 click('start');assert.equal(els.diameter.disabled,true);
 raf.shift()(1000);raf.shift()(1100);assert.equal(els.phase.textContent,'Settling');
 click('pause');assert.ok(!els.start.disabled&&els.pause.disabled);
 click('start');click('skip');assert.equal(els.record.disabled,false);
 fill(2,25);els.measured.value='2.01';click('record');assert.ok(els.rows.children.length===0&&els.feedback.textContent.includes('screw gauge'));
 fill(2,25);click('record');assert.ok(els.rows.children.length===1&&els.record.disabled);
 click('delete');assert.ok(els.rows.children.length===0&&!els.record.disabled);
 click('record');assert.equal(els.rows.children.length,1);
 set('diameter',1.25);click('start');click('skip');fill(1.25,25);click('record');assert.ok(els.rows.children.length===2&&els.result.textContent.includes('Graph-derived'));
 set('temp',30);set('diameter',3);click('start');click('skip');assert.ok(els.record.disabled&&els.status.textContent.includes('exceeds'));
 click('clear');assert.ok(els.rows.children.length===0&&els.record.disabled);
 set('diameter',1);assert.ok(els.measured.value===''&&els.ab.textContent==='—');
});
