const test=require('node:test'),assert=require('node:assert/strict'),M=require('./model.js');

test('theoretical probabilities match independently hand-counted values',()=>{
 // Expected values written by hand from the sample spaces, not from the model.
 const expected={coin:{head:'1/2',tail:'1/2'},die:{six:'1/6',even:'1/2',gt4:'1/3',prime:'1/2'},twoDice:{sum7:'1/6',doubles:'1/6',sum12:'1/36',gt8:'5/18'}};
 for(const [m,events] of Object.entries(expected))for(const [e,text] of Object.entries(events))assert.equal(M.theoretical(m,e).text,text,m+'/'+e);
 assert.equal(M.mode('twoDice').space.length,36);
 assert.deepEqual(M.favourableOutcomes('twoDice','sum7'),['(1, 6)','(2, 5)','(3, 4)','(4, 3)','(5, 2)','(6, 1)']);
 assert.deepEqual(M.favourableOutcomes('die','prime'),['2','3','5']);
 assert.equal(M.favourableOutcomes('twoDice','gt8').length,10);
});

test('two-dice sum distribution is triangular, peaks at 7 and sums to 1',()=>{
 const probs=M.categoryProbabilities('twoDice'),ways=[1,2,3,4,5,6,5,4,3,2,1];
 assert.deepEqual(probs.map(p=>p.key),['2','3','4','5','6','7','8','9','10','11','12']);
 probs.forEach((p,i)=>assert.ok(Math.abs(p.value-ways[i]/36)<1e-15,p.key));
 for(const m of ['coin','die','twoDice'])assert.ok(Math.abs(M.categoryProbabilities(m).reduce((s,p)=>s+p.value,0)-1)<1e-12);
 assert.equal(M.theoretical('twoDice','sum7').value,Math.max(...probs.map(p=>p.value)));
});

test('complement rule holds for every event',()=>{
 for(const [id,m] of Object.entries(M.MODES))for(const e of m.events){
  const notE=m.space.filter(o=>!e.test(o)).length/m.space.length;
  assert.ok(Math.abs(M.theoretical(id,e.id).value+notE-1)<1e-15);
 }
});

test('random index is exactly uniform: rejection removes modulo bias',()=>{
 // Feed every residue class just below the rejection limit and check equal counts.
 for(const n of [2,6,36]){
  const limit=Math.floor(4294967296/n)*n,seen=new Array(n).fill(0);
  for(let x=limit-n*50;x<limit;x++)seen[M.randomIndex(()=>x,n)]++;
  assert.ok(seen.every(c=>c===50),'n='+n);
  // A value at or above the limit must be rejected and the next one used.
  // (For n = 2, 2^32 divides evenly, so nothing needs rejecting.)
  const vals=[4294967295,7];let i=0;const got=M.randomIndex(()=>vals[i++],n);
  if(limit<4294967296){assert.equal(got,7%n);assert.equal(i,2);}else{assert.equal(got,4294967295%n);assert.equal(i,1);}
 }
});

test('seeded runs pass a chi-square goodness-of-fit test for fairness',()=>{
 // Critical values at the 0.1% level: df=1 → 10.83, df=5 → 20.52, df=10 → 29.59.
 const crit={coin:10.83,die:20.52,twoDice:29.59};
 for(const seed of [1,2,3,42,2026])for(const m of Object.keys(crit)){
  const run=M.createRun(m);assert.equal(M.roll(run,M.seeded(seed),M.MAX_TRIALS),M.MAX_TRIALS);
  let chi=0;for(const c of M.categoryProbabilities(m)){const exp=c.value*run.n;chi+=(run.counts[c.key]-exp)**2/exp;}
  assert.ok(chi<crit[m],`${m} seed ${seed} chi²=${chi.toFixed(2)}`);
 }
 // The same test must catch a coin that lands heads 55% of the time.
 const base=M.seeded(3),biased=()=>{const x=base();return x<0.1*4294967296?(x&~1)>>>0:x;};
 const run=M.createRun('coin');M.roll(run,biased,M.MAX_TRIALS);
 const chi=((run.counts.H-5000)**2+(run.counts.T-5000)**2)/5000;
 assert.ok(chi>crit.coin,'biased coin not detected, chi²='+chi.toFixed(2));
});

test('counts, favourable totals and running frequency agree with a recount',()=>{
 const run=M.createRun('twoDice'),rng=M.seeded(7);M.roll(run,rng,1);M.roll(run,rng,10);M.roll(run,rng,989);
 assert.equal(run.n,1000);
 assert.equal(Object.values(run.counts).reduce((a,b)=>a+b,0),1000);
 for(let s=2;s<=12;s++){let c=0;for(let i=0;i<run.n;i++)if(M.outcomeAt(run,i).sum===s)c++;assert.equal(run.counts[String(s)],c);}
 let f=0;for(let i=0;i<run.n;i++)if(M.outcomeAt(run,i).sum===7)f++;
 assert.equal(M.favourableCount(run,'sum7'),f);
 const freq=M.runningFrequency(run,'sum7');assert.equal(freq.length,1000);assert.ok(Math.abs(freq[999]-f/1000)<1e-15);
 assert.deepEqual(run.last,M.outcomeAt(run,999));
});

test('law of large numbers: relative frequency settles near p',()=>{
 for(const seed of [11,12,13,14,15]){
  const run=M.createRun('die');M.roll(run,M.seeded(seed),M.MAX_TRIALS);
  const o=M.observation(run,'six');
  // 4 standard errors at n = 10000 is about 0.0149; a correct generator stays well inside.
  assert.ok(o.difference<2*M.spread(1/6,run.n),`seed ${seed} diff ${o.difference}`);
 }
 assert.ok(Math.abs(M.spread(0.5,100)-0.1)<1e-15);assert.equal(M.spread(0.5,0),Infinity);
});

test('trial limit is enforced and a new run starts empty',()=>{
 const run=M.createRun('coin'),rng=M.seeded(5);
 assert.equal(M.roll(run,rng,9995),9995);assert.equal(M.roll(run,rng,1000),5);assert.equal(M.roll(run,rng,1),0);assert.equal(run.n,M.MAX_TRIALS);
 assert.equal(M.roll(run,rng,-3),0);
 const fresh=M.createRun('coin');assert.equal(fresh.n,0);assert.equal(fresh.counts.H+fresh.counts.T,0);assert.equal(fresh.last,null);
});

test('student checking accepts correct decimals or fractions and rejects mistakes',()=>{
 const run=M.createRun('coin');M.roll(run,M.seeded(99),50);
 const f=M.favourableCount(run,'head'),p=f/run.n;
 assert.equal(M.check(run,'head',{favourable:String(f),experimental:p.toFixed(3)}),'ok');
 assert.equal(M.check(run,'head',{favourable:String(f),experimental:f+'/50'}),'ok');
 assert.equal(M.check(run,'head',{favourable:String(f+1),experimental:p.toFixed(3)}),'favourable');
 assert.equal(M.check(run,'head',{favourable:'',experimental:p.toFixed(3)}),'favourable');
 assert.equal(M.check(run,'head',{favourable:String(f),experimental:(p+0.01).toFixed(3)}),'experimental');
 assert.equal(M.check(run,'head',{favourable:String(f),experimental:'abc'}),'experimental');
 assert.ok(Number.isNaN(M.parseNumber('3/0')));assert.equal(M.parseNumber(' 7 / 28 '),0.25);assert.ok(Number.isNaN(M.parseNumber('-0.5')));
 assert.equal(M.fraction(6,36).text,'1/6');assert.equal(M.fraction(0,6).text,'0');assert.equal(M.fraction(6,6).text,'1');
});

test('unknown modes and events fail loudly',()=>{
 assert.throws(()=>M.mode('dice3'));assert.throws(()=>M.theoretical('die','seven'));
});
