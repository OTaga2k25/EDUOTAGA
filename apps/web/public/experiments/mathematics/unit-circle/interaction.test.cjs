const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
function mount(slug){
 const dir=path.resolve(__dirname,'../'+slug),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 class El {
  constructor(){this.value='';this.textContent='';this.dataset={};this.children=[];this.listeners={};this.disabled=false;this.attrs={};}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
  fire(name){for(const fn of this.listeners[name]||[])fn({key:'Enter'});}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(k,v){this.attrs[k]=String(v);}
 }
 const ids=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new El()]));
 const $=id=>{assert.ok(ids.has(id),'Missing id '+id);return ids.get(id);};
 const angles=[...html.matchAll(/data-angle="([^"]+)"/g)].map(m=>Object.assign(new El(),{dataset:{angle:m[1]}}));
 const values=[...html.matchAll(/data-values="([^"]+)"/g)].map(m=>Object.assign(new El(),{dataset:{values:m[1]}}));
 const presets=[...html.matchAll(/data-preset="([^"]+)"/g)].map(m=>Object.assign(new El(),{dataset:{preset:m[1]}}));
 if(slug==='unit-circle')$('angle').value='30';
 if(slug==='statistics-lab')$('data').value='2, 4, 4, 6, 9';
 if(slug==='straight-lines') ['x1','y1','x2','y2'].forEach((id,i)=>$(id).value=[-3,-2,3,4][i]);
 const document={getElementById:$,createElement:()=>new El(),createElementNS:()=>new El(),querySelectorAll:s=>s==='[data-angle]'?angles:s==='[data-values]'?values:presets};
 const context=vm.createContext({document});context.window=context;
 for(const file of ['model.js','script.js'])vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),context,{filename:slug+'/'+file});
 return {$,angles,values,presets};
}
test('E63: record, angle changes, undefined tangent, turn limit and reset',()=>{
 const {$,angles}=mount('unit-circle');
 const answer=(s,c,t)=>{$('sin').value=s;$('cos').value=c;$('tan').value=t;$('record').fire('click');};
 answer('.50','.87','.58');assert.equal($('rows').children.length,1);
 angles.find(e=>e.dataset.angle==='90').fire('click');assert.equal($('sin').value,'');answer('1','0','0');assert.equal($('rows').children.length,1);answer('1','0','undefined');assert.equal($('rows').children.length,2);
 $('angle').value=400;$('angle').fire('input');assert.equal($('turn').disabled,true);
 $('angle').value=360;$('angle').fire('input');$('turn').fire('click');assert.equal(Number($('angle').value),720);assert.equal($('turn').disabled,true);
 $('delete').fire('click');assert.equal($('rows').children.length,1);$('reset').fire('click');assert.equal($('rows').children.length,0);assert.equal(Number($('angle').value),30);
});
test('E64: valid answers, stale data protection, invalid data, presets and reset',()=>{
 const {$,values}=mount('statistics-lab');
 const answer=(m,med,sd)=>{$('mean').value=m;$('median').value=med;$('sd').value=sd;$('record').fire('click');};
 answer('5','4','2.37');assert.equal($('rows').children.length,1);
 $('data').value='1,2';$('data').fire('input');assert.equal($('record').disabled,true);answer('5','4','2.37');assert.equal($('rows').children.length,1);
 $('data').value='bad';$('apply').fire('click');assert.equal($('record').disabled,true);
 values.find(e=>e.dataset.values==='5, 5, 5, 5').fire('click');assert.equal($('record').disabled,false);answer('5','5','0');assert.equal($('rows').children.length,2);
 $('delete').fire('click');assert.equal($('rows').children.length,1);$('reset').fire('click');assert.equal($('rows').children.length,0);
});
test('E62: correct and wrong answers, coincident points, vertical line and swap',()=>{
 const {$,presets}=mount('straight-lines');
 function record(k,v){$('kind').value=k;$('answer').value=v;$('record').fire('click');}
 record('positive','2');assert.equal($('rows').children.length,0);record('positive','1');assert.equal($('rows').children.length,1);
 presets.find(e=>e.dataset.preset==='coincident').fire('click');assert.equal($('record').disabled,true);
 presets.find(e=>e.dataset.preset==='vertical').fire('click');record('vertical','undefined');assert.equal($('rows').children.length,2);
 $('swap').fire('click');record('vertical','undefined');assert.equal($('rows').children.length,3);
 $('delete').fire('click');assert.equal($('rows').children.length,2);$('reset').fire('click');assert.equal($('rows').children.length,0);
});