const test=require('node:test'), assert=require('node:assert/strict'), M=require('./energy-model.js');
test('coaster and skatepark energy budgets and thermal monotonicity',()=>{
 const coaster=x=>150*Math.exp(-Math.pow((x-110)/95,2))+118*Math.exp(-Math.pow((x-400)/85,2))+62*Math.exp(-Math.pow((x-640)/80,2));
 const skate=x=>0.0024*Math.pow(x-420,2);
 for(const [height,scale,loss,min,max,speed,x] of [[coaster,9,0,24,816,.025,111],[coaster,9,0,24,816,.025,170],[skate,1.4,0,158,682,.3,190],[skate,1.4,.084,158,682,.3,190],[skate,1.4,.196,158,682,.3,650]]){
  let s={x,dir:x>420?-1:1,heat:0,total:scale*height(x)};
  for(let i=0;i<6000;i++){const prev=s;s=M.advanceTrack(s,height,scale,loss,min,max,speed);const e=M.ledger(s,height,scale);assert.ok(Math.abs(e.total-s.total)<1e-6);assert.ok(s.heat>=prev.heat);assert.ok(s.x>=min&&s.x<=max);}
 }
});
test('hydro output has consistent SI units',()=>{assert.equal(M.hydroPower(.78,1000,9.81,50,.0002),76.518);assert.equal(M.hydroPower(.78,1000,9.81,0,.0002),0);});
