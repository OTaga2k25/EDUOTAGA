// Ideal lumped-capacitance Newton cooling model; time in minutes.
export const AMBIENT=[15,20,25,30,35], INITIAL=[50,60,70,80], MASSES=[100,150,200];
export const WATER_C=4180, COPPER_C=385, COPPER_MASS=.06, CONDUCTANCE=.65; // illustrative constant W/K
export function setup(ambient,initial,mass){
 if(!AMBIENT.includes(ambient)||!INITIAL.includes(initial)||!MASSES.includes(mass))throw Error('Unsupported setup');
 const capacity=mass/1000*WATER_C+COPPER_MASS*COPPER_C;
 return {ambient,initial,mass,capacity,k:60*CONDUCTANCE/capacity};
}
export function temperature(s,t){
 if(!Number.isFinite(t)||t<0)throw Error('Invalid time');
 return s.ambient+(s.initial-s.ambient)*Math.exp(-s.k*t);
}
export const reading=(s,t)=>Math.round(temperature(s,t)*2)/2;
export function rate(s,t){return s.k*(temperature(s,t)-s.ambient);}
export function logExcess(value,ambient){const d=value-ambient;return Number.isFinite(d)&&d>=2?Math.log(d):null;}
export function fit(rows,ambient){
 const points=rows.map(r=>({x:r.t,y:logExcess(r.T,ambient)})).filter(p=>p.y!==null&&Number.isFinite(p.x));
 if(new Set(points.map(p=>p.x)).size<3)return null;
 const n=points.length,mx=points.reduce((a,p)=>a+p.x,0)/n,my=points.reduce((a,p)=>a+p.y,0)/n;
 const xx=points.reduce((a,p)=>a+(p.x-mx)**2,0);
 const slope=points.reduce((a,p)=>a+(p.x-mx)*(p.y-my),0)/xx;
 return {slope,k:-slope,intercept:my-slope*mx,count:n};
}
