/* Illustrative school laboratory models. SI units internally where indicated. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),G=9.81,R=8.314462618,F=96485.33212;
const liquids={water:{gamma:.072,density:998},ethanol:{gamma:.022,density:789}};
function osmometer(inside,outside,time,live=true){return live?(inside-outside)*.16*(1-Math.exp(-clamp(time,0,60)/17)):0;}
function plasmolysis(salt,time,washed=false){const thresholds=[.45,.55,.65,.75,.85,.95,1.05,1.15,1.25,1.35,1.45,1.55];const dose=clamp(salt,0,3)*(1-Math.exp(-clamp(time,0,60)/9));return thresholds.map(v=>washed?0:clamp((dose-v)/1.3,0,1));}
const EXPOSURE_SECONDS=30,OBSERVATION_SECONDS=60,CELL_COUNT=12;
function plasmolysisTrial(salt,time,wash=false){
 const t=clamp(time,0,OBSERVATION_SECONDS);
 if(!wash||t<=EXPOSURE_SECONDS)return plasmolysis(salt,t);
 // Illustrative recovery: smaller initial shrinkage recovers sooner, within the 30 s wash interval.
 return plasmolysis(salt,EXPOSURE_SECONDS).map(v=>v*Math.max(0,1-(t-EXPOSURE_SECONDS)/(12+18*v)));
}
function cellCount(values){return values.filter(v=>v>1e-6).length;}
function wholeCount(input,target,max=CELL_COUNT){
 const s=String(input).trim();
 return /^\d+$/.test(s)&&Number.isSafeInteger(Number(s))&&Number(s)>=0&&Number(s)<=max&&Number(s)===target;
}
function kinetics(concentration,temp){return 36/(concentration/0.1*Math.pow(2,(temp-25)/10));}
function cell(zn,cu,bridge=true,connected=true){
 if(!Number.isFinite(zn)||!Number.isFinite(cu)||zn<=0||cu<=0)return {emf:null,reading:null,status:'Invalid concentration'};
 const emf=1.10-R*298.15/(2*F)*Math.log(zn/cu);
 return {emf,reading:bridge&&connected?emf:null,status:!connected?'Not connected':bridge?'Stable voltage':'No stable reading'};
}
function hooke(mass,k){const force=mass/1000*G;return {force,extension:force/k};}
function capillary(fluid,radius){const l=liquids[fluid],r=radius/1000;return 2*l.gamma/(l.density*G*r);}
function gamma(fluid,radius,height){return liquids[fluid].density*G*(radius/1000)*(height/1000)/2;}
function number(s){const v=String(s).trim();return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v):NaN;}
function equal(s,target,dp){const v=number(s);return Number.isFinite(v)&&Math.abs(v-target)<=.5*10**(-dp)+1e-9;}
const api={G,liquids,osmometer,plasmolysis,plasmolysisTrial,cellCount,wholeCount,EXPOSURE_SECONDS,OBSERVATION_SECONDS,CELL_COUNT,kinetics,cell,hooke,capillary,gamma,number,equal};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ExpansionModel=api;
})(this);