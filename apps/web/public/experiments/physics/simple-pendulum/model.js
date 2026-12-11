/* Ideal small-angle pendulum; SI units, no damping or reaction-time noise. */
(function(root){
'use strict';
const G=9.81,LENGTHS=[30,50,70,90,110],COUNT=10,REPEATS=3;
function period(cm){return Number.isFinite(cm)&&cm>0?2*Math.PI*Math.sqrt(cm/100/G):null;}
function angle(cm,degrees,seconds){const T=period(cm);return T===null?0:degrees*Math.PI/180*Math.cos(2*Math.PI*seconds/T);}
function duration(cm){return COUNT*period(cm);}
function timeReading(cm){return Math.round(duration(cm)*100)/100;}
function complete(cm,seconds){return Math.min(COUNT,Math.floor((seconds+1e-9)/period(cm)));}
function parse(s){return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(s).trim())?Number(s):NaN;}
function calculate(cm,time){if(!Number.isFinite(cm)||cm<=0||!Number.isFinite(time)||time<=0)return null;const T=time/COUNT;return {T,T2:T*T,g:4*Math.PI*Math.PI*(cm/100)/(T*T)};}
function next(rows,cm,mass,amp){for(let n=1;n<=REPEATS;n++)if(!rows.some(r=>r.cm===cm&&r.mass===mass&&r.amp===amp&&r.n===n))return n;return null;}
function summary(rows,mass,amp){return LENGTHS.map(cm=>{const a=rows.filter(r=>r.cm===cm&&r.mass===mass&&r.amp===amp),mean=a.length?a.reduce((sum,r)=>sum+r.time,0)/a.length:null;return {cm,n:a.length,...(mean===null?{T:null,T2:null,g:null}:calculate(cm,mean))};});}
function check(cm,inputs){const t=parse(inputs.time),p=parse(inputs.period),g=parse(inputs.gravity),truth=timeReading(cm);if(!Number.isFinite(t)||Math.abs(t-truth)>1e-7)return 'time';const c=calculate(cm,t);if(!Number.isFinite(p)||Math.abs(p-c.T)>.000501)return 'period';if(!Number.isFinite(g)||Math.abs(g-c.g)>.005001)return 'gravity';return 'ok';}
const api={G,LENGTHS,COUNT,REPEATS,period,angle,duration,timeReading,complete,parse,calculate,next,summary,check};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Pendulum=api;
})(this);