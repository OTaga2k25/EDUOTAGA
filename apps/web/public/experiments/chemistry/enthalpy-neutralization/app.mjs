import * as M from './model.mjs';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const draw=(p,t,a,v)=>{const e=document.createElementNS(NS,t);for(const [k,x] of Object.entries(a))e.setAttribute(k,String(x));if(v!==undefined)e.textContent=v;p.append(e);return e;};
const num=id=>$(id).value.trim()===''?NaN:Number($(id).value),fmt=(v,d=1)=>v.toFixed(d);
const settings=['acid','base','va','vb','ca','cb','t0','cal'];
let s,time=0,active=false,started=false,complete=false,frameId=null,last=null,rows=[],trial=0;
for(let i=0;i<=60;i+=5){let y=200-i*2.9;draw($('ticks'),'line',{x1:163,x2:i%10===0?172:168,y1:y,y2:y,stroke:'#e4f0f4'});if(i%10===0)draw($('ticks'),'text',{x:174,y:y+3,'font-size':9,fill:'#e4f0f4'},i);}
for(const [id,x] of [['acidTicks',89],['baseTicks',300]])for(let i=0;i<=75;i+=5){const y=217-i*1.35;draw($(id),'line',{x1:x-6,x2:x,y1:y,y2:y,stroke:'#4b6774'});if(i%25===0)draw($(id),'text',{x:x+2,y:y+3,'font-size':8,fill:'#e0edf1'},i);}
function cancel(){if(frameId!==null)cancelAnimationFrame(frameId);frameId=null;last=null;}
function reset(){cancel();s=M.setup($('acid').value,$('base').value,...settings.slice(2).map(num));trial++;time=0;active=started=complete=false;for(const id of ['initial','final','moles','heat','enthalpy'])$(id).value='';$('feedback').textContent='';$('status').textContent='Read initial temperature before mixing.';render();table();}
function render(){const T=M.reading(M.temperature(s,time)),frac=started?Math.min(1,time/10):0;
 $('pair').textContent=s.acid+' + '+s.base;$('clock').textContent=fmt(time)+' s';$('phase').textContent=complete?'Equilibrium':active?'Mixing':started?'Paused':'Ready';
 $('tempRead').textContent=fmt(T)+' °C';$('calRead').textContent=s.cal+' J/K';$('mercury').setAttribute('y',200-T*2.9);$('mercury').setAttribute('height',T*2.9);
 for(const [id,v] of [['acidFill',s.va],['baseFill',s.vb]]){$(id).setAttribute('y',217-v*1.35*(1-frac));$(id).setAttribute('height',v*1.35*(1-frac));}
 const height=(s.va+s.vb)/150*108*frac;$('solution').setAttribute('y',238-height);$('solution').setAttribute('height',height);$('surface').setAttribute('cy',238-height);$('surface').setAttribute('visibility',height>0?'visible':'hidden');
 $('stirrer').setAttribute('transform',active?'translate('+Math.sin(time*7)*2+' 0)':'translate(0 0)');
 for(const id of settings)$(id).disabled=started;
 $('initial').disabled=started;$('mix').disabled=started;$('pause').disabled=!started||complete;$('pause').textContent=active?'Pause mixing':'Resume mixing';
 for(const id of ['final','moles','heat','enthalpy'])$(id).disabled=!complete;
 $('record').disabled=!complete||rows.some(r=>r.trial===trial);graph();
}
function frame(ts){frameId=null;if(!active)return;if(last!==null)time=Math.min(10,time+Math.min(.1,(ts-last)/1000)*5);last=ts;
 if(time>=10){time=10;complete=true;active=false;last=null;$('status').textContent='Mixing complete. Record final temperature and calculate enthalpy.';}render();if(active)frameId=requestAnimationFrame(frame);}
$('mix').onclick=()=>{if(started)return;if(!Number.isFinite(num('initial'))||Math.abs(num('initial')-M.reading(s.t0))>.049){$('status').textContent='Read the initial thermometer to 0.1 °C before mixing.';return;}started=active=true;last=null;$('status').textContent='Mixing solutions in the ideal insulated calorimeter.';render();frameId=requestAnimationFrame(frame);};
$('pause').onclick=()=>{if(!started||complete)return;if(active){active=false;cancel();}else{active=true;last=null;frameId=requestAnimationFrame(frame);}render();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)$('pause').onclick();});
$('reset').onclick=reset;for(const id of settings)$(id).onchange=reset;
$('record').onclick=()=>{if(!complete||rows.some(r=>r.trial===trial))return;const [a,b,n,q,h]=['initial','final','moles','heat','enthalpy'].map(num);const error=M.validate(s,a,b,n,q,h);if(error){$('feedback').textContent=error;return;}const c=M.calculate(s,a,b);rows.push({trial,...s,...c,initial:a,final:b});$('feedback').textContent='Observation recorded. Reset for a different acid/base pair or quantity.';render();table();};
function table(){const el=$('rows');el.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [r.acid+'/'+r.base,r.va+'/'+r.vb,r.ca+'/'+r.cb,r.cal,fmt(r.initial),fmt(r.final),fmt(r.n,5),fmt(r.q),fmt(r.enthalpy),r.limiting]){const td=document.createElement('td');td.textContent=v;tr.append(td);}el.append(tr);}const avg=rows.length?rows.reduce((a,r)=>a+r.enthalpy,0)/rows.length:null;$('result').textContent=avg===null?'Record at least one experiment.':'Mean measured enthalpy: '+fmt(avg,2)+' kJ/mol water. Ideal model reference: −57.3 kJ/mol. Differences reflect thermometer rounding in this model.';}
function graph(){const el=$('graph');el.replaceChildren();const lo=s.t0-1,hi=Math.max(s.t0+2,s.peak+1),X=t=>48+t/10*290,Y=T=>173-(T-lo)/(hi-lo)*148;
 draw(el,'path',{d:'M48 20V173H338',stroke:'#345058',fill:'none','stroke-width':1.5});for(let i=0;i<=5;i++){draw(el,'text',{x:X(i*2),y:190,'text-anchor':'middle','font-size':9,fill:'#435b61'},i*2);const v=lo+(hi-lo)*i/5;draw(el,'text',{x:42,y:Y(v)+3,'text-anchor':'end','font-size':9,fill:'#435b61'},fmt(v));draw(el,'line',{x1:48,x2:338,y1:Y(v),y2:Y(v),stroke:'#d6e0e0'});}
 draw(el,'text',{x:193,y:210,'text-anchor':'middle','font-size':11,fill:'#344f58'},'Simulated mixing time (s)');draw(el,'text',{x:12,y:99,transform:'rotate(-90 12 99)','text-anchor':'middle','font-size':10,fill:'#344f58'},'Temperature (°C)');
 if(started)draw(el,'line',{x1:X(0),y1:Y(s.t0),x2:X(time),y2:Y(M.temperature(s,time)),stroke:'#318475','stroke-width':2.5});draw(el,'circle',{cx:X(time),cy:Y(M.temperature(s,time)),r:4,fill:'#225c72'});
}
function refresh(){$('feedback').textContent='';render();table();}
$('delete').onclick=()=>{rows.pop();refresh();};$('clear').onclick=()=>{rows=[];refresh();};
const quiz=[['The net ionic equation is:',['H⁺ + OH⁻ → H₂O','Na⁺ + Cl⁻ → NaCl solid','H₂O → H₂ + O₂'],0,'Hydrogen and hydroxide ions form water.'],['The enthalpy of this exothermic reaction is:',['Positive','Negative','Zero'],1,'The system releases heat.'],['When acid and base amounts differ, water formed is determined by:',['The larger amount','Their sum','The limiting reactant'],2,'Both react in a 1:1 ratio.'],['The total heat absorbed includes:',['Solution and calorimeter','Solution only in every experiment','Calorimeter only'],0,'The apparatus also absorbs heat.'],['Enthalpy per mole of water is expressed in:',['J/K','kJ/mol','mol/L'],1,'Divide the reaction heat by moles of water.']];
quiz.forEach(([q,opts,answer,ex],i)=>{const f=document.createElement('fieldset'),l=document.createElement('legend'),feedback=document.createElement('p');l.textContent=q;f.append(l);opts.forEach((o,j)=>{const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='q'+i;input.onchange=()=>feedback.textContent=(j===answer?'Correct. ':'Try again. ')+ex;label.append(input,document.createTextNode(o));f.append(label);});f.append(feedback);$('quiz').append(f);});reset();
