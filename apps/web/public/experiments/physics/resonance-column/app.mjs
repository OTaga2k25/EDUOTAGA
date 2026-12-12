import * as M from './model.mjs';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const draw=(parent,tag,attrs,txt)=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(txt!==undefined)el.textContent=txt;parent.append(el);return el;};
const n=id=>$(id).value.trim()===''?NaN:Number($(id).value), fmt=(v,d=1)=>v.toFixed(d);
let s,a=null,b=null,rows=[],trial=0,active=false,muted=true,timeout=null,ctx=null,osc=null,gain=null;
const y=L=>69+2.1*L;
for(let i=0;i<=120;i+=5){draw($('ticks'),'line',{x1:166,x2:i%10===0?179:173,y1:y(i),y2:y(i),stroke:'#6b5638'});if(i%20===0)draw($('ticks'),'text',{x:186,y:y(i)+3,fill:'#d7e7ec','font-size':9},i);}
function silence(){if(osc){try{osc.stop();osc.disconnect();}catch{}osc=null;}if(gain){gain.disconnect();gain=null;}}
function sound(){if(!active||muted){silence();return;}try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('No Web Audio');ctx??=new Audio();if(ctx.state==='suspended'){const current=ctx;current.resume().catch(()=>{if(ctx===current){muted=true;silence();render();}});}if(!osc){osc=ctx.createOscillator();gain=ctx.createGain();osc.type='sine';gain.gain.value=0;osc.connect(gain);gain.connect(ctx.destination);osc.start();}osc.frequency.setTargetAtTime(s.f,ctx.currentTime,.02);gain.gain.setTargetAtTime(.055*M.response(s,n('length')),ctx.currentTime,.035);}catch{muted=true;silence();}}
function stop(){active=false;clearTimeout(timeout);timeout=null;silence();render();}
function render(){const L=n('length'),Y=y(L),r=active?M.response(s,L):0;
 $('tubeWater').setAttribute('y',Y);$('tubeWater').setAttribute('height',Math.max(0,325-Y));$('surface').setAttribute('cy',Y);$('reservoir').setAttribute('transform','translate(0 '+(Y-15)+')');$('hose').setAttribute('d','M134 329V338Q134 345 148 345H222Q237 345 237 332V'+(Y+21));
 $('bracket').setAttribute('d','M105 69h-6V'+Y+'h6');$('airText').setAttribute('y',(69+Y)/2+3);
 $('forkLabel').textContent=s.f+' Hz';$('lengthLabel').textContent=fmt(L)+' cm';$('soundLabel').textContent=active?'Fork vibrating':'Fork at rest';$('loudness').value=r;$('strength').textContent=Math.round(100*r)+'%';$('mute').textContent=muted?'Sound off · tap to enable':'Sound on · tap to mute';$('mute').setAttribute('aria-pressed',String(!muted));
 $('waves').replaceChildren();
 if(active&&r>.5){let path='';for(let i=0;i<=60;i++){const z=L*i/60;const displacement=13*r*Math.sin(2*Math.PI*(L-z)/100/s.lambda);path+=(i?'L':'M')+(134+displacement).toFixed(2)+' '+y(z).toFixed(2)+' ';}draw($('waves'),'path',{d:path,fill:'none',stroke:'#ffe5a0','stroke-width':1.8});draw($('waves'),'circle',{cx:134,cy:Y,r:2,fill:'#ffe5a0'});}
 $('captured').textContent='L₁ '+(a===null?'—':fmt(a)+' cm')+' · L₂ '+(b===null?'—':fmt(b)+' cm');
 $('first').disabled=!active||rows.some(row=>row.trial===trial);$('second').disabled=!active||a===null||rows.some(row=>row.trial===trial);$('record').disabled=a===null||b===null||rows.some(row=>row.trial===trial);
 if(active&&!muted&&gain&&ctx)gain.gain.setTargetAtTime(.055*r,ctx.currentTime,.035);
}
function clearInputs(){for(const id of ['lambda','velocity','correction'])$(id).value='';$('feedback').textContent='';}
function reset(){trial++;active=false;clearTimeout(timeout);timeout=null;silence();s=M.setup(n('freq'),n('temp'),n('radius'));a=b=null;$('length').value='5';clearInputs();$('status').textContent='Strike the fork, then increase the air column length.';render();graph();}
$('strike').onclick=()=>{active=true;clearTimeout(timeout);timeout=setTimeout(()=>{stop();$('status').textContent='Fork has stopped. Strike again to continue.';},45000);sound();render();$('status').textContent='Adjust water level and locate a loudness maximum.';};
$('mute').onclick=()=>{muted=!muted;sound();render();};
$('length').oninput=render;
function step(delta){$('length').value=fmt(Math.max(5,Math.min(115,n('length')+delta)));render();}
$('minus').onclick=()=>step(-.1);$('plus').onclick=()=>step(.1);
function capture(order){if(!active||rows.some(row=>row.trial===trial)||order===2&&a===null)return;const L=n('length');if(!M.readPeak(s,L,order)){ $('status').textContent='Not the '+(order===1?'first':'second')+' resonance maximum. Adjust the water level in smaller steps.';return;}if(order===1){a=L;b=null;}else{if(L<=a){$('status').textContent='Second resonance must be beyond the first.';return;}b=L;}clearInputs();$('status').textContent=order===1?'First resonance captured. Increase the air column length to find the next peak.':'Both lengths captured. Calculate wavelength, speed and end correction.';render();}
$('first').onclick=()=>capture(1);$('second').onclick=()=>capture(2);
$('reset').onclick=reset;for(const id of ['freq','temp','radius'])$(id).onchange=reset;
$('record').onclick=()=>{if(a===null||b===null||rows.some(r=>r.trial===trial))return;const c=M.calculate(s.f,a,b);if(!c)return;const close=(x,y,t)=>Number.isFinite(x)&&Math.abs(x-y)<=t;let error='';if(!close(n('lambda'),c.lambda,.0011))error='Check wavelength: twice the difference of the lengths in metres.';else if(!close(n('velocity'),c.v,.15))error='Check speed: frequency × wavelength. Use unrounded wavelength.';else if(!close(n('correction'),c.e*100,.011))error='Check end correction in centimetres: (L₂ − 3L₁)/2.';if(error){$('feedback').textContent=error;return;}rows.push({trial,f:s.f,T:s.T,r:s.rCm,a,b,...c});$('feedback').textContent='Observation recorded. Reset for another trial or change the fork.';render();graph();};
function graph(){const body=$('rows');body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const value of [r.f,r.T,r.r,fmt(r.a),fmt(r.b),fmt(r.lambda,3),fmt(r.v,1),fmt(r.e*100,2)]){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}body.append(tr);}
 const el=$('graph');el.replaceChildren();const points=rows.filter(r=>r.T===s.T),X=x=>48+x/4.3*290,Y=z=>182-z/.8*156;
 draw(el,'path',{d:'M48 20V182H338',stroke:'#345058',fill:'none','stroke-width':1.5});
 for(let i=0;i<=4;i++){draw(el,'text',{x:X(i),y:197,'text-anchor':'middle','font-size':10,fill:'#435b61'},i);draw(el,'text',{x:42,y:Y(i*.2)+3,'text-anchor':'end','font-size':9,fill:'#435b61'},fmt(i*.2,1));draw(el,'line',{x1:48,x2:338,y1:Y(i*.2),y2:Y(i*.2),stroke:'#d6e0e0'});}
 draw(el,'text',{x:193,y:220,'text-anchor':'middle','font-size':11,fill:'#344f58'},'1/f (ms)');draw(el,'text',{x:12,y:102,transform:'rotate(-90 12 102)','text-anchor':'middle','font-size':10,fill:'#344f58'},'L₂ − L₁ (m)');
 const fit=M.fit(rows,s.T);if(fit){const end=Math.min(4.3,.8/(fit.slope/1000));draw(el,'line',{x1:X(0),y1:Y(0),x2:X(end),y2:Y(fit.slope*end/1000),stroke:'#318475','stroke-width':2});}
 for(const r of points)draw(el,'circle',{cx:X(1000/r.f),cy:Y((r.b-r.a)/100),r:4,fill:'#225c72'});
 const avg=M.mean(points.map(r=>r.v));$('result').textContent=avg===null?'Record readings at '+s.T+' °C.':('Mean speed at '+s.T+' °C: '+fmt(avg,1)+' m/s. '+(fit?'Graph-derived speed: '+fmt(fit.v,1)+' m/s.':'Use two different frequencies at the same temperature for the graph fit.'));}
function refresh(){ $('feedback').textContent='';render();graph();}
$('delete').onclick=()=>{rows.pop();refresh();};$('clear').onclick=()=>{rows=[];refresh();};
const quiz=[['At the water surface, air displacement has a:',['Node','Maximum','Random value'],0,'The water surface approximates a closed end.'],['The effective first resonant length is:',['λ/2','λ/4','λ'],1,'A closed-open tube has a quarter-wave fundamental.'],['Why use two resonances?',['Change the frequency','Avoid measuring time','Cancel the common end correction'],2,'Subtracting L₁ from L₂ cancels e.'],['If temperature rises, sound speed in dry air generally:',['Increases','Decreases','Stays exactly fixed'],0,'The approximate speed varies as the square root of absolute temperature.'],['The SI unit of sound speed is:',['Hz','m/s','Pa'],1,'Speed is distance per time.']];
quiz.forEach(([q,opts,answer,ex],i)=>{const f=document.createElement('fieldset'),l=document.createElement('legend'),feedback=document.createElement('p');l.textContent=q;f.append(l);opts.forEach((option,j)=>{const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='q'+i;input.onchange=()=>feedback.textContent=(j===answer?'Correct. ':'Try again. ')+ex;label.append(input,document.createTextNode(option));f.append(label);});f.append(feedback);$('quiz').append(f);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);reset();
