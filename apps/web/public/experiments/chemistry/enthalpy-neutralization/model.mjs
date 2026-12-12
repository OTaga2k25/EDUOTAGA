// Ideal dilute, monoprotic strong-acid / strong-base calorimetry.
export const ACIDS={HCl:'Hydrochloric acid',HNO3:'Nitric acid'};
export const BASES={NaOH:'Sodium hydroxide',KOH:'Potassium hydroxide'};
export const VOLUMES=[25,50,75], CONCENTRATIONS=[.25,.5,1], TEMPS=[20,25,30], CALS=[20,40,60];
export const CP=4.18, DENSITY=1, REFERENCE=-57.3; // J/(g K), g/mL, kJ/mol water
export function setup(acid,base,va,vb,ca,cb,t0,cal){
 if(!Object.hasOwn(ACIDS,acid)||!Object.hasOwn(BASES,base)||!VOLUMES.includes(va)||!VOLUMES.includes(vb)||!CONCENTRATIONS.includes(ca)||!CONCENTRATIONS.includes(cb)||!TEMPS.includes(t0)||!CALS.includes(cal))throw Error('Unsupported conditions');
 const na=ca*va/1000,nb=cb*vb/1000,n=Math.min(na,nb),mass=(va+vb)*DENSITY,capacity=mass*CP+cal;
 const heat=-REFERENCE*1000*n,delta=heat/capacity,peak=t0+delta;
 const limiting=Math.abs(na-nb)<1e-10?'Neither (stoichiometric)':na<nb?'Acid':'Base';
 const salt=(base==='NaOH'?'Na':'K')+(acid==='HCl'?'Cl':'NO3');
 return {acid,base,va,vb,ca,cb,t0,cal,na,nb,n,mass,capacity,heat,delta,peak,limiting,salt};
}
export function reading(T){return Math.round(T*10)/10;}
export function temperature(s,t){
 if(!Number.isFinite(t)||t<0)throw Error('Invalid time');
 // Animated mixing reaches the ideal adiabatic equilibrium at 10 s.
 return s.t0+s.delta*Math.min(1,t/10);
}
export function calculate(s,initial,final){
 if(![initial,final].every(Number.isFinite)||final<=initial||s.n<=0)return null;
 const delta=final-initial,qSolution=s.mass*CP*delta,qCal=s.cal*delta,q=qSolution+qCal;
 return {delta,qSolution,qCal,q,n:s.n,enthalpy:-q/(1000*s.n)};
}
export function validate(s,initial,final,moles,heat,enthalpy){
 const near=(a,b,t)=>Number.isFinite(a)&&Math.abs(a-b)<=t;
 if(!near(initial,reading(s.t0),.049)||!near(final,reading(s.peak),.049))return 'Read both temperatures to the nearest 0.1 °C.';
 const c=calculate(s,initial,final);
 if(!c)return 'Temperature rise must be positive.';
 if(!near(moles,c.n,.000051))return 'Calculate moles of each reactant and use the smaller amount.';
 if(!near(heat,c.q,.51))return 'Heat absorbed is (mass × 4.18 + calorimeter heat capacity) × temperature rise, in joules.';
 if(!near(enthalpy,c.enthalpy,.11))return 'Use −q / (1000 × moles of water) in kJ/mol. The sign is negative for this exothermic reaction.';
 return null;
}
