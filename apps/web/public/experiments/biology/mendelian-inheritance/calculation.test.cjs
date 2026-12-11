const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./script.js');
const mono = (r,w) => ({n:r+w,ph:{Round:r,Wrinkled:w}});
test('correct calculation is distinct from agreement with theory', () => {
  const exact = M.checkCalculation('mono',mono(15,5),'3');
  assert.equal(exact.ok,true);
  assert.match(exact.text,/are close to/);
  const far = M.checkCalculation('mono',mono(10,10),'1');
  assert.equal(far.ok,true);
  assert.match(far.text,/differ from/);
  assert.match(far.text,/25.0 percentage points/);
});
test('invalid, reciprocal and unavailable ratios are rejected', () => {
  for (const v of ['', '3abc','Infinity','-3','0.33']) assert.equal(M.checkCalculation('mono',mono(15,5),v).ok,false);
  assert.equal(M.checkCalculation('mono',mono(20,0),'0').ok,false);
  assert.equal(M.checkCalculation('mono',mono(3,1),'3').ok,false);
  assert.equal(M.checkCalculation('mono',mono(0,20),'0').ok,true);
});
test('expected dihybrid count is independent of the actual observed count', () => {
  const t = {n:32,ph:{'Round yellow':9}};
  assert.equal(M.checkCalculation('di',t,'18').ok,true);
  assert.equal(M.checkCalculation('di',t,'9').ok,false);
});
test('all gamete combinations yield the theoretical phenotype and genotype counts', () => {
  for (const mode of ['mono','di']) {
    const draws = M.GAMETES[mode].flatMap(m => M.GAMETES[mode].map(f => ({m,f})));
    const t = M.tally(mode,draws);
    assert.deepEqual(M.PHENO[mode].map(p => t.ph[p]), M.EXPECT[mode]);
    assert.equal(M.maxDeviation(M.PHENO[mode].map(p => t.ph[p]), M.EXPECT[mode]),0);
    if (mode==='mono') assert.deepEqual(t.gt,{RR:1,Rr:2,rr:1});
  }
});
