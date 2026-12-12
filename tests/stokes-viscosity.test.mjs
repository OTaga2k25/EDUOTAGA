import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../apps/web/public/experiments/physics/stokes-viscosity/model.mjs';
const near=(a,b,t=1e-8)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=t,`${a} != ${b}`);
test('E55: all 15 conditions reproduce three gate depths, equal intervals and viscosity',()=>{
 for(const temp of [20,25,30])for(const d of M.DIAMETERS){
  const s=M.setup(d,temp),i=M.intervals(s);
  near(M.motion(s,0).z,0);near(M.motion(s,0).v,0);
  near(M.motion(s,i.a).z,.4);near(M.motion(s,i.b).z,.65);near(M.motion(s,i.c).z,.9);
  near(i.ab,i.bc);near(M.viscosity(d,i.ac),s.eta);assert.ok(M.agreement(i.ab,i.bc));
  near(M.motion(s,i.a).v,s.vt);assert.equal(s.valid,s.re<=.1);
 }
});
test('E55: independent force balance, scaling, validity and instrument reading',()=>{
 near(M.setup(2,25).vt,6590*9.81*4e-6/(18*.945));near(M.setup(2,25).vt/M.setup(1,25).vt,4);
 assert.equal(M.setup(3,30).valid,false);assert.equal(M.setup(1,20).valid,true);
 assert.ok(M.setup(2,20).vt<M.setup(2,30).vt);near(M.screwGauge(1.25).division,25);near(M.screwGauge(2.35).division,35);
 assert.equal(M.viscosity(2,0),null);assert.equal(M.agreement(1,1.2),false);
 const rows=[1,1.25,2].map(d=>({temp:25,d,v:M.setup(d,25).vt,valid:true}));
 near(M.fit(rows,25).eta,.945);assert.equal(M.fit(rows,20),null);assert.equal(M.fit([rows[0],rows[0]],25),null);
});
