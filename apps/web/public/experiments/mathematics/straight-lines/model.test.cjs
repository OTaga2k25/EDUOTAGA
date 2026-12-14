const assert=require('node:assert/strict');
const M=require('./model.js');
const verify=function verify(M,assert){
  let count=0;
  for(let x1=-8;x1<=8;x1++)for(let y1=-8;y1<=8;y1++)for(let x2=-8;x2<=8;x2++)for(let y2=-8;y2<=8;y2++){
    const s=M.analyze(x1,y1,x2,y2),r=M.analyze(x2,y2,x1,y1);
    assert(s.kind===r.kind,"point-order classification");
    if(x1===x2&&y1===y2){assert(s.kind==="coincident"&&!M.check(s,"coincident","0"),"coincident");}
    else if(x1===x2){assert(s.kind==="vertical"&&s.slope===null&&s.x===x1&&M.check(s,"vertical","undefined")&&!M.check(s,"vertical","0"),"vertical");}
    else {
      const m=(y2-y1)/(x2-x1),kind=y1===y2?"horizontal":m>0?"positive":"negative";
      assert(s.kind===kind&&Math.abs(s.slope-m)<1e-12&&Math.abs(s.slope-r.slope)<1e-12,"slope and sign");
      assert(Math.abs(s.slope*x1+s.intercept-y1)<1e-10&&Math.abs(s.slope*x2+s.intercept-y2)<1e-10,"both points on line");
      assert(M.check(s,kind,m.toFixed(2))&&M.check(s,kind,(y2-y1)+"/"+(x2-x1))&&!M.check(s,kind,""),"answer validation");
    }
    count++;
  }
  assert(!M.check(M.analyze(0,0,1,1),"positive","1/0"),"zero denominator");
  assert(!M.check(M.analyze(0,0,1,1),"negative","1"),"wrong classification");
  assert(!M.check(M.analyze(0,0,1,1),"positive","2"),"wrong answer");
  return count;
};
console.log(verify(M,assert.ok)+' coordinate combinations passed');
