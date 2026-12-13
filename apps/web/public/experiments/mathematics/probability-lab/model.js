/* Probability lab model: fair coin, fair die and two fair dice.
   DOM-free. Theoretical probabilities are derived by enumerating the sample
   space, never typed in by hand, so the page and the tests share one truth. */
(function(root){
'use strict';
const MAX_TRIALS=10000;

function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;}
function fraction(num,den){const g=gcd(num,den);return {num:num/g,den:den/g,value:num/den,text:num===0?'0':num===den?'1':(num/g)+'/'+(den/g)};}

const dieFaces=[1,2,3,4,5,6];
const MODES={
 coin:{
  label:'Toss one coin',noun:'toss',space:[{key:'H',label:'Head'},{key:'T',label:'Tail'}],
  categories:[{key:'H',label:'H'},{key:'T',label:'T'}],categoryOf:o=>o.key,
  events:[
   {id:'head',label:'Getting a head',test:o=>o.key==='H'},
   {id:'tail',label:'Getting a tail',test:o=>o.key==='T'}]},
 die:{
  label:'Roll one die',noun:'roll',space:dieFaces.map(n=>({key:String(n),face:n,label:String(n)})),
  categories:dieFaces.map(n=>({key:String(n),label:String(n)})),categoryOf:o=>o.key,
  events:[
   {id:'six',label:'Getting a 6',test:o=>o.face===6},
   {id:'even',label:'Getting an even number',test:o=>o.face%2===0},
   {id:'gt4',label:'Getting a number greater than 4',test:o=>o.face>4},
   {id:'prime',label:'Getting a prime number (2, 3 or 5)',test:o=>[2,3,5].includes(o.face)}]},
 twoDice:{
  label:'Roll two dice (sum)',noun:'roll',
  space:dieFaces.flatMap(a=>dieFaces.map(b=>({key:a+','+b,a,b,sum:a+b,label:'('+a+', '+b+')'}))),
  categories:Array.from({length:11},(_,i)=>({key:String(i+2),label:String(i+2)})),categoryOf:o=>String(o.sum),
  events:[
   {id:'sum7',label:'Sum equal to 7',test:o=>o.sum===7},
   {id:'doubles',label:'A double (both dice the same)',test:o=>o.a===o.b},
   {id:'sum12',label:'Sum equal to 12',test:o=>o.sum===12},
   {id:'gt8',label:'Sum greater than 8',test:o=>o.sum>8}]}
};

function mode(id){const m=MODES[id];if(!m)throw new Error('Unknown mode: '+id);return m;}
function event(modeId,eventId){const e=mode(modeId).events.find(x=>x.id===eventId);if(!e)throw new Error('Unknown event: '+eventId);return e;}
/* Classical probability n(E)/n(S) over the equally likely sample space. */
function theoretical(modeId,eventId){const m=mode(modeId),e=event(modeId,eventId);return fraction(m.space.filter(e.test).length,m.space.length);}
function categoryProbabilities(modeId){const m=mode(modeId);return m.categories.map(c=>({...c,...fraction(m.space.filter(o=>m.categoryOf(o)===c.key).length,m.space.length)}));}
function favourableOutcomes(modeId,eventId){const m=mode(modeId),e=event(modeId,eventId);return m.space.filter(e.test).map(o=>o.label);}

/* Random integers in [0,n) from a source of uniform 32-bit integers, using
   rejection so that every value is exactly equally likely. */
function randomIndex(nextUint32,n){const limit=Math.floor(4294967296/n)*n;let x;do{x=nextUint32()>>>0;}while(x>=limit);return x%n;}
/* Deterministic generator for tests and reproducible demonstrations. */
function seeded(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return (t^(t>>>14))>>>0;};}

function createRun(modeId){const m=mode(modeId);return {mode:modeId,outcomes:new Uint8Array(MAX_TRIALS),n:0,counts:Object.fromEntries(m.categories.map(c=>[c.key,0])),last:null};}
function roll(run,nextUint32,k){
 const m=mode(run.mode),todo=Math.max(0,Math.min(Math.floor(k),MAX_TRIALS-run.n));
 for(let i=0;i<todo;i++){const idx=randomIndex(nextUint32,m.space.length);run.outcomes[run.n++]=idx;run.counts[m.categoryOf(m.space[idx])]++;run.last=m.space[idx];}
 return todo;
}
function outcomeAt(run,i){return mode(run.mode).space[run.outcomes[i]];}
function favourableCount(run,eventId,upTo=run.n){const m=mode(run.mode),e=event(run.mode,eventId);let f=0;for(let i=0;i<upTo;i++)if(e.test(m.space[run.outcomes[i]]))f++;return f;}
/* Running relative frequency f/n after each trial (index 0 = after trial 1). */
function runningFrequency(run,eventId){const m=mode(run.mode),e=event(run.mode,eventId),out=new Float64Array(run.n);let f=0;for(let i=0;i<run.n;i++){if(e.test(m.space[run.outcomes[i]]))f++;out[i]=f/(i+1);}return out;}
/* Approximate 95% spread of f/n around p for n trials (normal approximation). */
function spread(p,n){return n>0?2*Math.sqrt(p*(1-p)/n):Infinity;}

function parseNumber(s){s=String(s??'').trim();if(/^\d+\s*\/\s*\d+$/.test(s)){const [a,b]=s.split('/').map(Number);return b>0?a/b:NaN;}return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;}
/* Validates a student's observation against the current run. */
function check(run,eventId,inputs){
 const f=parseNumber(inputs.favourable),truthF=favourableCount(run,eventId);
 if(!Number.isInteger(f)||f!==truthF)return 'favourable';
 const p=parseNumber(inputs.experimental);
 if(!Number.isFinite(p)||Math.abs(p-truthF/run.n)>0.0005+1e-12)return 'experimental';
 return 'ok';
}
function observation(run,eventId){const f=favourableCount(run,eventId),t=theoretical(run.mode,eventId),exp=f/run.n;return {n:run.n,f,experimental:exp,theoretical:t.value,theoreticalText:t.text,difference:Math.abs(exp-t.value)};}

const api={MAX_TRIALS,MODES,gcd,fraction,mode,event,theoretical,categoryProbabilities,favourableOutcomes,randomIndex,seeded,createRun,roll,outcomeAt,favourableCount,runningFrequency,spread,parseNumber,check,observation};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ProbabilityLab=api;
})(this);
