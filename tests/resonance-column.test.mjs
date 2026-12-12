import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../apps/web/public/experiments/physics/resonance-column/model.mjs';
const near=(a,b,t=1e-9)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=t,`${a} != ${b}`);
test('E56 all 60 frequency-temperature-radius combinations',()=>{
 for(const f of M.FREQUENCIES)for(const T of M.TEMPERATURES)for(const r of M.RADII){
 const s=M.setup(f,T,r);
 near(s.l1+s.e,s.lambda/4);near(s.l2+s.e,3*s.lambda/4);
 assert.ok(s.l1>.05&&s.l2<1.15);
 const c=M.calculate(f,s.l1*100,s.l2*100);
 near(c.v,s.v);near(c.e,s.e);near(c.lambda,s.lambda);
 assert.ok(M.readPeak(s,Math.round(s.l1*1000)/10,1));assert.ok(M.readPeak(s,Math.round(s.l2*1000)/10,2));
 assert.ok(!M.readPeak(s,s.l1*100,2));
 near(M.response(s,s.l1*100),1);near(M.response(s,s.l2*100),.82);
 assert.ok(M.response(s,(s.l1+s.l2)*50)<.1);
 }
});
test('E56 independent reference, invalid inputs and graph slope',()=>{
 const c=M.calculate(512,15,48.5);near(c.lambda,.67);near(c.v,343.04);near(c.e,.0175);
 assert.equal(M.calculate(512,30,20),null);assert.equal(M.calculate(0,15,48.5),null);
 assert.ok(M.speed(35)>M.speed(15));
 const rows=M.FREQUENCIES.map(f=>{const s=M.setup(f,25,1.5);return {f,T:25,a:s.l1*100,b:s.l2*100}});
 near(M.fit(rows,25).v,M.speed(25));assert.equal(M.fit(rows,20),null);assert.equal(M.fit([rows[0],rows[0]],25),null);
});