/* Direct vernier: 10 vernier divisions = 9 main-scale mm divisions. */
(function(root){
'use strict';
const MODES=['external','internal','depth'],TRIALS=3,LC=.1,MAX=800;
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function sample(seed){const r=rng(seed);return {seed:seed>>>0,zero:Math.floor(r()*7)-3,external:180+Math.floor(r()*121),internal:310+Math.floor(r()*101),depth:420+Math.floor(r()*161)};}
function dimension(s,mode,trial){if(!MODES.includes(mode)||!Number.isInteger(trial)||trial<1||trial>3)return null;return s[mode];}
function indicated(s,gap){return gap+s.zero;}
function split(ticks){const main=Math.floor(ticks/10);return {main,coincidence:ticks-main*10};}
function corrected(main,coincidence,zero){if(!Number.isInteger(main)||!Number.isInteger(coincidence)||coincidence<0||coincidence>9)return null;return main*10+coincidence-zero;}
function decimal(v){const s=String(v).trim();return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;}
function matches(v,ticks){const n=decimal(v);return Number.isFinite(n)&&Math.abs(n-ticks/10)<.00001;}
function nextTrial(rows,mode){for(let i=1;i<=3;i++)if(!rows.some(r=>r.mode===mode&&r.trial===i))return i;return null;}
function mean(rows,mode){const a=rows.filter(r=>r.mode===mode);return a.length?a.reduce((n,r)=>n+r.corrected,0)/a.length/10:null;}
const api={MODES,TRIALS,LC,MAX,sample,dimension,indicated,split,corrected,decimal,matches,nextTrial,mean};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Vernier=api;
})(this);