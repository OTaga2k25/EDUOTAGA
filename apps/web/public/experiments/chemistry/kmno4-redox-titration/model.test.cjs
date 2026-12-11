const test=require('node:test'),assert=require('node:assert/strict'),M=require('./model.js');
test('random unknowns have attainable endpoints and accurate calculated strength',()=>{
 for(let seed=0;seed<1000;seed++){
  const s=M.newSample(Math.imul(seed+1,2654435761)),eq=M.equivalence(s);
  assert.ok(eq>=16&&eq<=26);
  const t=Math.floor(eq*20+1e-8)+1;
  assert.equal(M.endpoint(s,t-1),'before');
  assert.equal(M.endpoint(s,t),'endpoint');
  assert.equal(M.endpoint(s,t+3),'overshoot');
  assert.ok(t+28<1000);
  const a=M.calculate(t/20);
  assert.ok(Math.abs(a.molarity/s.molarity-1)<.004);
  assert.equal(a.strength,a.molarity*M.MOLAR_MASS);
  assert.ok(M.readingCorrect((t/20).toFixed(2),t));
 }
});
test('rough and overshot trials excluded; only concordant accurate titres count',()=>{
 const r=(trial,kind,titre,outcome='endpoint')=>({trial,kind,titre,outcome});
 const rows=[r(1,'rough',400),r(2,'accurate',401,'overshoot'),r(3,'accurate',400)];
 assert.equal(M.concordant(rows),null);
 assert.equal(M.concordant([...rows,r(4,'accurate',403)]),null);
 assert.equal(M.concordant([...rows,r(4,'accurate',402)]).volume,20.05);
});
test('numeric entry and balanced calculation',()=>{
 assert.ok(!M.readingCorrect('20abc',400));
 assert.ok(!M.readingCorrect('',0));
 assert.ok(!M.readingCorrect('-1',0));
 assert.equal(M.calculate(0),null);
 const a=M.calculate(20);assert.equal(a.molarity,.02);assert.equal(a.normality,.1);
 assert.ok(Math.abs(a.strength-3.16068)<1e-8);
});
