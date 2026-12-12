import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as M from '../apps/web/public/experiments/biology/food-nutrients/model.mjs';
test('E58 all 36 sample-test combinations, result interpretation and step ordering',()=>{
 const expected={"water":[0,0,0,0],"starch":[1,0,0,0],"glucose":[0,3,0,0],"sucrose":[0,0,0,0],"albumin":[0,0,1,0],"oil":[0,0,0,1],"unknownA":[1,1,0,0],"unknownB":[0,2,1,1],"unknownC":[1,0,1,0]},labels=[["Yellow-brown","Blue-black"],["Blue","Green precipitate","Orange precipitate","Brick-red precipitate"],["Blue","Violet"],["Clear, no emulsion","Milky-white emulsion"]];
 for(const [sample,levels] of Object.entries(expected))for(const [i,key] of ['starch','sugar','protein','lipid'].entries()){
  const o=M.outcome(sample,key),steps=M.tests[key].steps,level=levels[i],c=o.positive?'detected':'not-detected';
  assert.equal(o.positive,level>0);assert.equal(o.label,labels[i][level]);assert.equal(o.cloudy,i===3&&level>0);assert.equal(o.precipitate,i===1&&level>0);
  assert.equal(M.interpret(sample,key,0,o.label,c).ok,false);assert.equal(M.interpret(sample,key,steps.length,o.label,c).ok,true);
  assert.equal(M.interpret(sample,key,steps.length,o.label,o.positive?'not-detected':'detected').ok,false);assert.equal(M.interpret(sample,key,steps.length,'wrong','detected').ok,false);
  for(const [j,step] of steps.entries()){assert.equal(M.nextStep(key,j,step),j+1);assert.equal(M.nextStep(key,j,'wrong'),null);}
 }
});
test('E58 DOM workflow blocks incomplete tests, validates results and supports observation editing',()=>{
 const base=new URL('../apps/web/public/experiments/biology/food-nutrients/',import.meta.url);
 const html=readFileSync(new URL('index.html',base),'utf8'),app=readFileSync(new URL('app.mjs',base),'utf8');
 class El{constructor(){this.value='';this.children=[];this.textContent='';this.disabled=false;}setAttribute(k,v){this[k]=v;}append(...v){this.children.push(...v);}replaceChildren(...v){this.children=v;}}
 const els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
 const doc={getElementById:id=>{assert.ok(els[id],id);return els[id]},createElement:()=>new El(),createElementNS:()=>new El(),createTextNode:x=>x};
 new Function('M','document',app.replace(/^import .*$/m,''))(M,doc);
 const click=id=>els[id].onclick(),set=(id,v)=>{els[id].value=v;els[id].onchange?.();};
 assert.ok(els.record.disabled);click('record');assert.equal(els.rows.children.length,0);
 for(const key of Object.keys(M.tests)){set('test',key);for(let i=0;i<M.tests[key].steps.length;i++)els.steps.children[i].onclick();assert.equal(els.record.disabled,false);
 const o=M.outcome('unknownA',key);els.observation.value=o.label;els.conclusion.value=o.positive?'not-detected':'detected';click('record');assert.equal(els.record.disabled,false);
 els.conclusion.value=o.positive?'detected':'not-detected';click('record');assert.equal(els.record.disabled,true);}
 assert.ok(els.rows.children.length===4&&els.report.textContent.includes('4/4'));click('delete');assert.ok(els.rows.children.length===3&&!els.record.disabled);
 click('record');assert.equal(els.rows.children.length,4);click('clear');assert.equal(els.rows.children.length,0);click('reset');assert.ok(els.record.disabled);
});