/* Illustrative baker's yeast fermentation model. No measured strain data. */
(function(root){
'use strict';
const TEMPS=[15,25,35,50],SUGARS=[0,2,5,10],MINUTES=10,REPEATS=3,CAPACITY=50;
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function sample(seed){const r=rng(seed);return {seed:seed>>>0,scale:3.2+.6*r()};}
function valid(t,s){return TEMPS.includes(t)&&SUGARS.includes(s);}
function rate(a,t,s,yeast=true){
 if(!valid(t,s)||!yeast||s===0)return 0;
 const temp={15:.24,25:.65,35:1,50:.08}[t];
 return a.scale*temp*s/(s+2);
}
function volume(a,t,s,rep,minutes,yeast=true){
 if(!valid(t,s)||!Number.isInteger(rep)||rep<1||rep>REPEATS)return null;
 const r=rng((a.seed^Math.imul(t,2654435761)^Math.imul(s+1,1597334677)^Math.imul(rep,2246822519))>>>0);
 const factor=.94+.12*r(),m=Math.max(0,Math.min(MINUTES,minutes));
 // Smooth illustrative lag; gas accumulation after start never decreases.
 return rate(a,t,s,yeast)*factor*(m-.6*(1-Math.exp(-m/.6)));
}
function reading(a,t,s,rep,yeast=true){return Math.round(volume(a,t,s,rep,MINUTES,yeast)*2)/2;}
function nextRep(rows,t,s,yeast){for(let i=1;i<=REPEATS;i++)if(!rows.some(r=>r.t===t&&r.s===s&&r.yeast===yeast&&r.rep===i))return i;return null;}
function parse(v){return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(v).trim())?Number(v):NaN;}
function checkReading(v,target){const n=parse(v);return Number.isFinite(n)&&n>=0&&n<=CAPACITY&&Math.abs(n-target)<.00001;}
function checkObservation(volumeInput,rateInput,target){
 const v=parse(volumeInput),r=parse(rateInput);
 if(!Number.isFinite(v)||v<0||v>CAPACITY)return 'volume-invalid';
 if(!checkReading(volumeInput,target))return 'volume-mismatch';
 if(!Number.isFinite(r)||r<0||Math.abs(r-v/MINUTES)>.005001)return 'rate-mismatch';
 return 'ok';
}
function scaleGeometry(v){const center=Math.max(2,Math.min(48,Math.round(v))),lo=center-2;return {lo,hi:center+2};}
function summary(rows,mode,fixed){const values=mode==='temp'?TEMPS:SUGARS;return values.map(value=>{const a=rows.filter(r=>r.yeast&&(mode==='temp'?r.t===value&&r.s===fixed:r.s===value&&r.t===fixed));const mean=a.length?a.reduce((s,r)=>s+r.volume,0)/a.length:null;return {value,n:a.length,mean,rate:mean===null?null:mean/MINUTES};});}
const api={TEMPS,SUGARS,MINUTES,REPEATS,CAPACITY,sample,rate,volume,reading,nextRep,parse,checkReading,checkObservation,scaleGeometry,summary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Ferment=api;
})(this);