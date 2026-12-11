/* E40: acidified oxalate versus permanganate. Pure, deterministic model. */
(function(root){
  'use strict';
  const PIPETTE=20, MOX=.05, MOLAR_MASS=158.034, TICKS=20, CAPACITY=1000;
  function newSample(seed){
    let x=seed>>>0; x=(Math.imul(x,1664525)+1013904223)>>>0;
    return {molarity:(160+Math.floor(x/4294967296*81))/10000};
  }
  function equivalence(s){return 2*MOX*PIPETTE/(5*s.molarity);}
  function endpoint(s, ticks){
    const excess=ticks/TICKS-equivalence(s);
    return excess<=1e-9?'before':excess<=.100000001?'endpoint':'overshoot';
  }
  function parseDecimal(s){
    const v=String(s).trim();
    return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v):NaN;
  }
  function readingCorrect(s,ticks){const v=parseDecimal(s);return Number.isFinite(v)&&v>=0&&v<=50&&Math.abs(v-ticks/TICKS)<.025000001;}
  function concordant(rows){
    const good=rows.filter(r=>r.kind==='accurate'&&r.outcome==='endpoint');
    let best=null;
    for(let i=0;i<good.length;i++)for(let j=i+1;j<good.length;j++){
      const d=Math.abs(good[i].titre-good[j].titre);
      if(d<=2&&(!best||d<best.d))best={d,volume:(good[i].titre+good[j].titre)/(2*TICKS),trials:[good[i].trial,good[j].trial]};
    }
    return best;
  }
  function calculate(volume){
    if(!(volume>0)||!Number.isFinite(volume))return null;
    const molarity=2*MOX*PIPETTE/(5*volume);
    return {molarity,normality:5*molarity,strength:molarity*MOLAR_MASS};
  }
  function calcCorrect(s,expected,tolerance){const v=parseDecimal(s);return Number.isFinite(v)&&Math.abs(v-expected)<=tolerance;}
  const api={PIPETTE,MOX,MOLAR_MASS,TICKS,CAPACITY,newSample,equivalence,endpoint,parseDecimal,readingCorrect,concordant,calculate,calcCorrect};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Redox=api;
})(this);
