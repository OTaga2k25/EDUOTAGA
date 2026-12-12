import * as M from './model.mjs';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const draw=(parent,tag,attrs,txt)=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(txt!==undefined)el.textContent=txt;parent.append(el);return el;};
const n=id=>$(id).value.trim()===''?NaN:Number($(id).value),fmt=(x,d=1)=>x.toFixed(d);
let s,time=0,target=0,running=false,last=null,rows=[],frameId=null;
for(const [id,x,base] of [['hotTicks',160,197],['roomTicks',297,212]])for(let i=0;i<=100;i+=5){const y=base-i*1.75;draw($(id),'line',{x1:x,x2:x+(i%20===0?7:4),y1:y,y2:y,stroke:'#e1edf1'});if(i%20===0)draw($(id),'text',{x:x+9,y:y+3,'font-size':8,fill:'#e1edf1'},i);}
function cancelFrame(){if(frameId!==null)cancelAnimationFrame(frameId);frameId=null;}
function reset(){cancelFrame();s=M.setup(n('ambient'),n('initial'),n('mass'));running=false;last=null;time=target=0;rows=[];$('observed').value='';$('estimate').value='';$('feedback').textContent='';$('answer').textContent='';$('status').textContent='Record the initial temperature at time zero.';render();graphs();}
function render(){const T=M.reading(s,time),Y=232-(s.mass/200)*95;
 $('waterBody').setAttribute('y',Y);$('waterBody').setAttribute('height',232-Y);$('waterSurface').setAttribute('cy',Y);
 for(const [id,base,v] of [['hotMercury',197,T],['roomMercury',212,s.ambient]]){$(id).setAttribute('y',base-v*1.75);$(id).setAttribute('height',v*1.75);}
 $('clock').textContent=fmt(time)+' min';$('phase').textContent=running?'Cooling…':time>=60?'Trial complete':time<target?'Paused':'Ready to read';
 $('rate').textContent='Cooling rate '+fmt(M.rate(s,time),2)+' °C/min';$('hotRead').textContent=fmt(T)+' °C';$('roomRead').textContent=fmt(s.ambient)+' °C';
 $('advance').disabled=running||time>=60;$('advance').textContent=time<target?'Resume cooling':'Advance 1 minute';$('pause').disabled=!running;
 $('record').disabled=running||time!==target||rows.some(r=>r.t===time);
 for(const id of ['ambient','initial','mass'])$(id).disabled=running||time>0||rows.length>0;
}
function finish(){time=target;running=false;last=null;$('status').textContent='Read the thermometer at '+fmt(time,0)+' min and record the observation.';render();}
function frame(ts){frameId=null;if(!running)return;if(last!==null)time+=Math.min((ts-last)/1000,.1)*n('speed')/60;last=ts;if(time>=target)finish();else{render();frameId=requestAnimationFrame(frame);}}
$('advance').onclick=()=>{if(running||time>=60)return;if(time===target)target=Math.min(60,time+1);running=true;last=null;$('observed').value='';$('feedback').textContent='';$('status').textContent='Observe the cooling water.';render();frameId=requestAnimationFrame(frame);};
$('pause').onclick=()=>{cancelFrame();running=false;last=null;$('status').textContent='Paused between readings. Resume to reach the next minute.';render();};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)$('pause').onclick();});
$('record').onclick=()=>{if(running||time!==target||rows.some(r=>r.t===time))return;const v=n('observed');if(!Number.isFinite(v)||Math.abs(v-M.reading(s,time))>.001){$('feedback').textContent='Read the thermometer to the nearest 0.5 °C.';return;}rows.push({t:time,T:v});$('feedback').textContent='Reading recorded. Advance one minute for the next observation.';$('estimate').value='';$('answer').textContent='';render();graphs();};
$('reset').onclick=reset;for(const id of ['ambient','initial','mass'])$(id).onchange=reset;
function plot(el,points,opts){el.replaceChildren();const {xmin=0,xmax,ymin,ymax,label,reference,fit}=opts;
 const X=x=>48+(x-xmin)/(xmax-xmin)*290,Y=y=>182-(y-ymin)/(ymax-ymin)*155;
 draw(el,'path',{d:'M48 20V182H338',stroke:'#345058',fill:'none','stroke-width':1.5});
 for(let i=0;i<=4;i++){const x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;draw(el,'text',{x:X(x),y:198,'text-anchor':'middle','font-size':9,fill:'#435b61'},fmt(x,1));draw(el,'text',{x:42,y:Y(y)+3,'text-anchor':'end','font-size':9,fill:'#435b61'},fmt(y,1));draw(el,'line',{x1:48,x2:338,y1:Y(y),y2:Y(y),stroke:'#d6e0e0'});}
 draw(el,'text',{x:193,y:220,'text-anchor':'middle','font-size':11,fill:'#344f58'},'Time (min)');draw(el,'text',{x:12,y:102,transform:'rotate(-90 12 102)','text-anchor':'middle','font-size':10,fill:'#344f58'},label);
 if(reference!==undefined)draw(el,'line',{x1:X(xmin),x2:X(xmax),y1:Y(reference),y2:Y(reference),stroke:'#a66a32','stroke-dasharray':'5 4'});
 if(points.length>1&&!fit)draw(el,'polyline',{points:points.map(p=>X(p.x)+','+Y(p.y)).join(' '),fill:'none',stroke:'#2c7d78','stroke-width':2});
 if(fit&&points.length>1){const a=points[0].x,b=points[points.length-1].x;draw(el,'line',{x1:X(a),y1:Y(fit.intercept+fit.slope*a),x2:X(b),y2:Y(fit.intercept+fit.slope*b),stroke:'#318475','stroke-width':2});}
 for(const p of points)draw(el,'circle',{cx:X(p.x),cy:Y(p.y),r:3.8,fill:'#225c72'});
}
function graphs(){const body=$('rows');body.replaceChildren();for(const r of rows){const log=M.logExcess(r.T,s.ambient),tr=document.createElement('tr');for(const v of [fmt(r.t,0),fmt(r.T),fmt(s.ambient),fmt(r.T-s.ambient),log===null?'Excluded':fmt(log,3)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
 const xmax=Math.max(4,...rows.map(r=>r.t));const logs=rows.map(r=>({x:r.t,y:M.logExcess(r.T,s.ambient)})).filter(p=>p.y!==null),fit=M.fit(rows,s.ambient);
 plot($('curve'),rows.map(r=>({x:r.t,y:r.T})),{xmax,ymin:s.ambient-2,ymax:s.initial+3,label:'Temperature (°C)',reference:s.ambient});
 const fitted=fit&&logs.length?[fit.intercept+fit.slope*logs[0].x,fit.intercept+fit.slope*logs.at(-1).x]:[];
 plot($('graph'),logs,{xmax,ymin:Math.min(0,...logs.map(p=>p.y),...fitted),ymax:Math.max(1,Math.log(s.initial-s.ambient)+.2,...fitted),label:'ln(ΔT / 1 °C)',fit});
 $('check').disabled=!fit||fit.k<=0;
 $('result').textContent=fit?'Fitted slope: '+fmt(fit.slope,4)+' min⁻¹ using '+fit.count+' readings. Cooling constant k is the negative of the slope.':'Record at least three distinct times with excess temperature ≥ 2 °C.';
}
function refresh(){ $('feedback').textContent='';$('estimate').value='';$('answer').textContent='';render();graphs();}
$('delete').onclick=()=>{rows.pop();refresh();};$('clear').onclick=()=>{rows=[];refresh();};
$('check').onclick=()=>{const f=M.fit(rows,s.ambient),v=n('estimate');if(!f||f.k<=0)return;$('answer').textContent=Number.isFinite(v)&&v>0&&Math.abs(v-f.k)<=.00011?'Correct. Estimated k = '+fmt(f.k,4)+' min⁻¹. Ideal model k = '+fmt(s.k,4)+' min⁻¹; rounding affects the measured slope.':'Use the negative of the fitted slope in min⁻¹, to four decimal places.';};
const quiz=[['Cooling is fastest when:',['Excess temperature is greatest','Water reaches room temperature','Time is greatest'],0,'The model gives cooling rate kΔT.'],['The cooling curve approaches:',['0 °C in every room','Room temperature','Initial temperature'],1,'The excess temperature tends to zero.'],['The slope of ln(ΔT / 1 °C) vs time equals:',['k','Initial temperature','−k'],2,'The logarithm is linear in time with slope −k.'],['For fixed conductance, increasing heat capacity makes cooling:',['Slower','Faster','Unchanged'],0,'k is inversely proportional to heat capacity.'],['If time is in minutes, k has units:',['°C','min⁻¹','J/K'],1,'kt must be dimensionless.']];
quiz.forEach(([q,opts,answer,ex],i)=>{const f=document.createElement('fieldset'),l=document.createElement('legend'),feedback=document.createElement('p');l.textContent=q;f.append(l);opts.forEach((option,j)=>{const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='q'+i;input.onchange=()=>feedback.textContent=(j===answer?'Correct. ':'Try again. ')+ex;label.append(input,document.createTextNode(option));f.append(label);});f.append(feedback);$('quiz').append(f);});reset();
