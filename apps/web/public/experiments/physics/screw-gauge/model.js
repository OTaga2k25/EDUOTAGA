/* Ideal micrometer: pitch 0.50 mm, 50 thimble divisions, LC 0.01 mm.
   All internal lengths are integer hundredths of a millimetre. */
(function(root){
'use strict';
const PITCH=50,DIVISIONS=50,LC=.01,MAX=2500,MODES=['wire','sheet'];
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function sample(seed){const r=rng(seed),zero=Math.floor(r()*11)-5,wire=60+Math.floor(r()*91),sheet=20+Math.floor(r()*61);return {zero,wire:[wire,wire,wire+Math.floor(r()*3)-1],sheet:[sheet,sheet+Math.floor(r()*3)-1,sheet+Math.floor(r()*3)-1]};}
function dimension(s,mode,n){return MODES.includes(mode)&&Number.isInteger(n)&&n>=1&&n<=3?s[mode][n-1]:null;}
function split(ticks){const sleeve=Math.floor(ticks/PITCH)*PITCH;return {sleeve,division:ticks-sleeve};}
function indicated(s,gap){return gap+s.zero;}
function corrected(sleeve,division,zero){return Number.isInteger(sleeve)&&sleeve%PITCH===0&&Number.isInteger(division)&&division>=0&&division<DIVISIONS?sleeve+division-zero:null;}
function parse(v){const s=String(v).trim().replace(/^−/,'-');return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;}
function matches(v,ticks){const n=parse(v);return Number.isFinite(n)&&Math.abs(n-ticks/100)<.000001;}
function nextTrial(rows,mode){for(let n=1;n<=3;n++)if(!rows.some(r=>r.mode===mode&&r.trial===n))return n;return null;}
function mean(rows,mode){const a=rows.filter(r=>r.mode===mode);return a.length?a.reduce((s,r)=>s+r.corrected,0)/a.length/100:null;}
function geometry(gap,raw){const shift=gap*.12,p=split(raw);return {shift,face:85+shift,edge:347+shift,scaleEdge:164+p.division*1.44,division:p.division};}
function evaluate(values,ticks,zero){const p=split(ticks);if(!matches(values.sleeve,p.sleeve))return 'sleeve';if(parse(values.division)!==p.division)return 'division';if(!matches(values.observed,ticks))return 'observed';if(!matches(values.corrected,ticks-zero))return 'corrected';return 'ok';}
const api={PITCH,DIVISIONS,LC,MAX,MODES,sample,dimension,split,indicated,corrected,parse,matches,nextTrial,mean,geometry,evaluate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Micrometer=api;
})(this);