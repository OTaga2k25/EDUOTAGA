// Lengths in metres unless explicitly marked cm; dry-air approximation.
export const FREQUENCIES=[256,320,384,512], TEMPERATURES=[15,20,25,30,35], RADII=[1,1.5,2];
export const speed=T=>331.3*Math.sqrt((273.15+T)/273.15);
export const endCorrection=rCm=>.006*rCm; // 0.6 times radius in metres
export function setup(f,T,rCm){
 if(!FREQUENCIES.includes(f)||!TEMPERATURES.includes(T)||!RADII.includes(rCm))throw Error('Unsupported setup');
 const v=speed(T),lambda=v/f,e=endCorrection(rCm);
 return {f,T,rCm,v,lambda,e,l1:lambda/4-e,l2:3*lambda/4-e};
}
export function response(s,Lcm){
 const L=Lcm/100;
 // Phenomenological peaks, not a calibrated sound-pressure model.
 const peaks=[s.l1,s.l2,5*s.lambda/4-s.e];
 return Math.max(.045,...peaks.map((p,i)=>(1-.18*i)/(1+((L-p)/.006)**2)));
}
export function readPeak(s,Lcm,order){
 if(![1,2].includes(order)||!Number.isFinite(Lcm)||Lcm<5||Lcm>115)return false;
 return Math.abs(Lcm/100-(order===1?s.l1:s.l2))<=.00301;
}
export function calculate(f,aCm,bCm){
 if(![f,aCm,bCm].every(Number.isFinite)||f<=0||aCm<=0||bCm<=aCm)return null;
 const lambda=2*(bCm-aCm)/100;
 return {lambda,v:f*lambda,e:(bCm-3*aCm)/200};
}
export function mean(values){return values.length?values.reduce((a,b)=>a+b,0)/values.length:null;}
export function fit(rows,T){
 const p=rows.filter(r=>r.T===T).map(r=>({x:1/r.f,y:(r.b-r.a)/100}));
 if(new Set(p.map(a=>a.x)).size<2)return null;
 const slope=p.reduce((n,a)=>n+a.x*a.y,0)/p.reduce((n,a)=>n+a.x*a.x,0);
 return {slope,v:2*slope};
}
