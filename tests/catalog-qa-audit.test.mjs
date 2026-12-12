import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../',import.meta.url)), pub=resolve(root,'apps/web/public');
const read=p=>readFileSync(resolve(root,p),'utf8');
const require=createRequire(import.meta.url);
test('All catalog entries resolve to an existing HTML page with valid local script references and quiz options',()=>{
 const data=JSON.parse(read('apps/web/data/experiments.json')), subjects=JSON.parse(read('apps/web/data/subjects.json')), cats=JSON.parse(read('apps/web/data/categories.json'));
 assert.ok(data.length>=59);
 assert.equal(new Set(data.map(e=>e.id)).size,data.length);
 assert.equal(new Set(data.map(e=>e.slug)).size,data.length);
 for(const e of data){
  assert.ok(cats.some(c=>c.id===e.categoryId),e.slug+' category');
  assert.ok(subjects.some(s=>s.id===e.subjectId&&s.categoryId===e.categoryId),e.slug+' subject');
  const entry=resolve(pub,'experiments',e.categoryId,e.slug,e.simulationEntry);
  assert.ok(existsSync(entry),e.slug+' entry missing');
  const html=readFileSync(entry,'utf8');
  assert.match(html,/<html\b/i,e.slug);
  for(const m of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)/gi)){
   const src=m[1];if(/^(?:[a-z]+:|\/\/)/i.test(src))continue;
   const clean=decodeURIComponent(src.split(/[?#]/)[0]);
   const target=clean.startsWith('/')?resolve(pub,'.'+clean):resolve(dirname(entry),clean);
   assert.ok(existsSync(target),e.slug+' missing script '+src);
  }
  for(const q of e.quiz){
   assert.ok(q.question.trim()&&q.explanation.trim(),e.slug+' '+q.id);
   assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);
   assert.equal(q.options.filter(o=>o.id===q.correctOptionId).length,1,e.slug+' '+q.id);
  }
 }
});
test('E04 immutable reversal actually appends every code point, preserving input',()=>{
 const {buildSteps}=require('../apps/web/public/experiments/computer/reversestring/js/reverse-string.js');
 for(const w of ['','a','hello','Ab C',' a ','A😀b','<>&','racecar']){
  const a=buildSteps(w),chars=Array.from(w);
  assert.equal(a.length,2*chars.length+2);assert.equal(a[0].output,'');
  assert.equal(a.at(-1).output,chars.reverse().join(''));assert.equal(a.at(-1).line,5);
  assert.equal(a.filter(s=>s.line===4).length,chars.length);
  const added=a.filter(s=>s.line===4);added.forEach((s,i)=>assert.equal(Array.from(s.output).length,i+1));
 }
});
test('E03 and E05 safely escape custom input; palindrome mismatch counted once',()=>{
 for(const [slug,file] of [['reversearray','reverse-array.js'],['palindromechecker','palindrome-checker.js']]){
  const s=read('apps/web/public/experiments/computer/'+slug+'/js/'+file);
  assert.match(s,/escapeHTML\(ch\)/);assert.match(s,/subtitle\.textContent/);
  const helper=s.split('\n').find(l=>l.startsWith('const escapeHTML'));
  const escape=new Function(helper+';return escapeHTML')();assert.equal(escape('<&>"\''),'&lt;&amp;&gt;&quot;&#39;');
  if(slug==='palindromechecker'){
   const line=s.split('\n').find(l=>l.startsWith('function checksUpTo'));
   const count=new Function('STEPS',line+';return checksUpTo')([{type:'compare'},{type:'mismatch'}]);
   assert.equal(count(1),1);
  }
 }
});
test('E06 a flat track and minimum cannot move an object from rest; energy conserved',()=>{
 const E=require('../apps/web/public/experiments/physics/energy-story/energy-model.js');
 for(const loss of [0,.1,1])for(const height of [()=>0,x=>(x-50)**2/100]){
  const s={x:50,total:0,heat:0,dir:1};const z=E.advanceTrack(s,height,1,loss,0,100,.2);
  assert.equal(z.x,50);assert.equal(z.stopped,true);
 }
 const h=x=>(x-50)**2/100;let s={x:10,total:16,heat:0,dir:1};
 for(let i=0;i<1000;i++){s=E.advanceTrack(s,h,1,.01,0,100,.2);assert.ok(Math.abs(E.ledger(s,h,1).total-16)<1e-7);}
});
test('E06 and E07 simulation clocks are independent of normal display refresh rate',()=>{
 for(const [path,name] of [['physics/energy-story/script.js','fixedFrameSteps'],['physics/gravitation/index.html','fixedPhysicsFrames']]){
  const src=read('apps/web/public/experiments/'+path);
  const line=src.split('\n').find(l=>l.includes('function '+name+'()'));
  assert.ok(line,path);const factory=new Function(line+';return '+name)();
  const count=hz=>{const clock=factory();let n=0;for(let i=0;i<=hz*10;i++)n+=clock(i*1000/hz);return n;};
  assert.ok(Math.abs(count(60)-count(120))<=1,path);
  assert.ok(Math.abs(count(30)-600)<=1,path);
 }
});
test('E08 physical signal protection rejects missing ground, reversed shifter and excessive source voltage',()=>{
 const src=read('apps/web/public/experiments/electronics/ESP_Prototyping/app.js');
 const helper=src.slice(src.indexOf('function protectionValid('),src.indexOf('function hasPullup('));
 const ground={hasGnd:true},lv={has3v3:true},hv={hasVin:true};
 const valid=new Function('nets',helper+';return protectionValid')({of:k=>({'d:GND':ground,'s:GND':ground,'s:LV':lv,'s:HV':hv}[k])});
 const d={via:{id:'d',type:'divider'},viaKind:'divin',n:{}},s={via:{id:'s',type:'shifter'},viaKind:'hvx',n:{}};
 assert.equal(valid(d,'analog',5),true);assert.equal(valid(d,'dout',6),false);assert.equal(valid(s,'dout',5),true);
 assert.equal(valid({...s,viaKind:'lvx'},'dout',5),false);assert.equal(valid(s,'analog',5),false);assert.equal(valid(null,'analog',5),false);
 ground.hasGnd=false;assert.equal(valid(d,'analog',5),false);ground.hasGnd=true;hv.hasVin=false;assert.equal(valid(s,'dout',5),false);
});
