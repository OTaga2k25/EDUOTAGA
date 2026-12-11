const test=require('node:test'),assert=require('node:assert/strict'),M=require('./gravity-model.js');
test('circular orbit energy and angular momentum remain stable',()=>{
 for(const r of [96,126,176,200]){const mu=150000,p={x:0,y:-r,vx:Math.sqrt(mu/r),vy:0},initial=M.elements(p,0,0,mu);for(let i=0;i<12000;i++){M.step(p,0,0,mu,.09);const e=M.elements(p,0,0,mu);assert.ok(Math.abs(e.energy/initial.energy-1)<.0001);assert.ok(Math.abs(e.h/initial.h-1)<1e-10);assert.ok(Math.abs(Math.hypot(p.x,p.y)/r-1)<.001);}}
});
test('escape and distant bound orbit are distinct',()=>{for(const r of [52,74,104]){const mu=120000;for(const f of [.8,.99,1,1.01,1.3]){const p={x:0,y:-r,vx:0,vy:-M.escapeSpeed(mu,r)*f},e=M.elements(p,0,0,mu);assert.ok(f<1?e.energy<0:f>1?e.energy>0:Math.abs(e.energy)<1e-8);}}});
test('geostationary requires prograde circular orbit and matching phase',()=>{const mu=150000,r=176,v=Math.sqrt(mu/r),p={x:0,y:-r,vx:v,vy:0};assert.ok(M.geostationary(p,0,0,mu,r,-Math.PI/2));assert.ok(!M.geostationary({...p,vx:-v},0,0,mu,r,-Math.PI/2));assert.ok(!M.geostationary(p,0,0,mu,r,0));assert.ok(!M.geostationary({...p,vx:v*.9},0,0,mu,r,-Math.PI/2));});
