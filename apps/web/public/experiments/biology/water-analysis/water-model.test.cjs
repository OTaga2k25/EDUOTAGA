const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('./script.js');
test('water sample pH, transparency and visible organisms remain consistent', () => {
  for (let seed = 0; seed < 500; seed++) {
    const samples = W.newSet(seed);
    assert.equal(samples.length, 3);
    for (const [i, s] of samples.entries()) {
      const spec = W.SAMPLES[i];
      assert.equal(s.k, spec.k);
      assert.ok(s.pH >= spec.pH[0] && s.pH <= spec.pH[1]);
      assert.ok(s.vis >= spec.tdepth[0] && s.vis <= spec.tdepth[1]);
      assert.ok(W.visible(s, 0));
      assert.equal(W.visible(s, W.CYL), i === 0);
      assert.ok(s.items.every(item => spec.org.includes(item.k) && Number.isFinite(item.x) && Number.isFinite(item.y)));
      for (let depth = 0.5; depth <= W.CYL; depth += 0.5) {
        assert.ok(W.contrast(s, depth) <= W.contrast(s, depth - 0.5));
      }
    }
  }
});
