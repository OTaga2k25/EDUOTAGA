/* Illustrative Hydrilla bubble-count model; not calibrated biological data. */
(function(root){
'use strict';
const DISTANCES=[10,20,30,40], DURATION=60, REPEATS=3;
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function newSample(seed){const r=rng(seed);return {seed:seed>>>0,capacity:42+8*r()};}
function relativeLight(distance,on=true){return on&&DISTANCES.includes(distance)?(10/distance)**2:0;}
function expectedRate(sample,distance,on=true){const I=relativeLight(distance,on);return sample.capacity*I/(I+.20);}
function schedule(sample,distance,rep,on=true){
 if(!DISTANCES.includes(distance)||!Number.isInteger(rep)||rep<1||rep>REPEATS)return [];
 const r=rng((sample.seed^Math.imul(distance,2654435761)^Math.imul(rep,1597334677))>>>0);
 const n=Math.max(0,Math.round(expectedRate(sample,distance,on)*(0.92+.16*r())));
 return Array.from({length:n},(_,i)=>(i+.2+.6*r())*DURATION/n);
}
function countAt(events,t){return events.filter(v=>v<=Math.min(DURATION,Math.max(0,t))).length;}
function parseCount(v){const s=String(v).trim();return /^\d+$/.test(s)&&Number.isSafeInteger(Number(s))?Number(s):null;}
function summarize(rows){return DISTANCES.map(distance=>{const selected=rows.filter(r=>r.distance===distance&&r.on);const mean=selected.length?selected.reduce((s,r)=>s+r.count,0)/selected.length:null;return {distance,n:selected.length,mean};});}
function nextRep(rows,distance,on){for(let i=1;i<=REPEATS;i++)if(!rows.some(r=>r.distance===distance&&r.on===on&&r.rep===i))return i;return null;}
const api={DISTANCES,DURATION,REPEATS,newSample,relativeLight,expectedRate,schedule,countAt,parseCount,summarize,nextRep};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Hydrilla=api;
})(this);