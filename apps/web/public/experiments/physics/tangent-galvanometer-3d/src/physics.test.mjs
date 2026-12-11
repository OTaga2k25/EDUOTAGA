import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as P from './physics.mjs';
test('zero alignment gives zero mean and signed pointer offsets',()=>{
 for(let seed=0;seed<200;seed++){
  const s=P.newSetup(seed), r=P.pointerReadings(s,50,0,0,1);
  assert.equal(r.t1+r.t2,0); assert.ok(r.t1>=0&&r.t2<=0);
 }
});
test('aligned direct and reverse readings agree and recover field',()=>{
 for(let seed=0;seed<200;seed++){
  const s=P.newSetup(seed);
  for(const n of P.TURNS) for(let i=1;i<=100;i++){
   const I=i/100, a=P.pointerReadings(s,n,I,0,1), b=P.pointerReadings(s,n,I,0,-1), m=(a.t1+a.t2+b.t1+b.t2)/4;
   assert.equal(a.t1,b.t1); assert.equal(a.t2,b.t2);
   if(m>=30&&m<=60) assert.ok(Math.abs(P.BHfrom(n,P.reductionFactor(I,m),s.r)/s.BH-1)<.012);
  }
 }
});
