// Ideal isolated rigid sphere in a Newtonian liquid; SI internally.
export const G=9.81, STEEL=7850, FLUID=1260, MARKS=[.40,.65,.90], TUBE_D=.08;
export const TEMPS={20:1.49,25:.945,30:.612}; // illustrative glycerol properties, not a calibration standard
export const DIAMETERS=[1,1.25,2,2.35,3];
export function setup(diameterMm,temp){
  if(!DIAMETERS.includes(diameterMm)||!Object.hasOwn(TEMPS,temp))throw Error('Unsupported conditions');
  const d=diameterMm/1000, eta=TEMPS[temp], volume=Math.PI*d**3/6, mass=STEEL*volume;
  const vt=(STEEL-FLUID)*G*d*d/(18*eta), tau=mass/(3*Math.PI*eta*d), re=FLUID*vt*d/eta;
  return {diameterMm,temp,d,eta,vt,tau,re,valid:re<=.1,wallRatio:d/TUBE_D};
}
export function motion(s,t){
  if(!Number.isFinite(t)||t<0)throw Error('Invalid time');
  const k=-Math.expm1(-t/s.tau);
  return {v:s.vt*k,z:s.vt*Math.max(0,t-s.tau*k)};
}
export function crossing(s,z){
  if(!Number.isFinite(z)||z<0)throw Error('Invalid depth');
  if(!z)return 0;
  let lo=0,hi=z/s.vt+s.tau*2;
  for(let i=0;i<70;i++){const mid=(lo+hi)/2;if(motion(s,mid).z<z)lo=mid;else hi=mid;}
  return (lo+hi)/2;
}
export function intervals(s){const [a,b,c]=MARKS.map(z=>crossing(s,z));return {a,b,c,ab:b-a,bc:c-b,ac:c-a};}
export function screwGauge(d){const main=Math.floor(d*2)/2;return {main,division:Math.round((d-main)*100),least:.01};}
export function viscosity(diameterMm,timeSec,distanceM=.50){
  if(![diameterMm,timeSec,distanceM].every(x=>Number.isFinite(x)&&x>0))return null;
  const d=diameterMm/1000,v=distanceM/timeSec;
  return (STEEL-FLUID)*G*d*d/(18*v);
}
export function agreement(ab,bc){return Number.isFinite(ab)&&Number.isFinite(bc)&&ab>0&&bc>0&&Math.abs(ab-bc)/((ab+bc)/2)<=.05;}
export function fit(rows,temp){
 const points=rows.filter(r=>r.temp===temp&&r.valid).map(r=>({x:(r.d/2000)**2,y:r.v}));
 if(new Set(points.map(p=>p.x)).size<2)return null;
 const slope=points.reduce((n,p)=>n+p.x*p.y,0)/points.reduce((n,p)=>n+p.x*p.x,0);
 return {slope,eta:2*(STEEL-FLUID)*G/(9*slope)};
}
