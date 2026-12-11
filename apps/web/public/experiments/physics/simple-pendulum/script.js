(function(){
'use strict';
const M=Pendulum,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
let rows,state,elapsed,trial,frame=null,last=0;
const cm=()=>Number($('length').value),mass=()=>Number($('mass').value),amp=()=>Number($('angle').value);
function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
function say(t,k=''){$('status').textContent=t;$('status').dataset.kind=k;}
function feedback(t){$('feedback').textContent=t;$('feedback').className=t?'status':'';}
function cancel(){if(frame!==null)cancelAnimationFrame(frame);frame=null;}
function clear(){cancel();state='idle';elapsed=0;trial=null;for(const id of ['time','period','gravity'])$(id).value='';feedback('');updateCalc();}
function reset(){rows=[];$('length').value='70';$('mass').value='100';$('angle').value='5';$('filterMass').value='100';$('filterAngle').value='5';clear();say('Choose the length, mass and angle, then prepare the pendulum.');render();}
function updateCalc(){const t=M.parse($('time').value),c=M.calculate(cm(),t);$('calculation').textContent=c?'T = '+t.toFixed(2)+' ÷ 10 = '+c.T.toFixed(3)+' s; g = 4π² × '+(cm()/100).toFixed(2)+' ÷ '+c.T.toFixed(3)+'² ≈ '+c.g.toFixed(2)+' m/s².':'T = stopwatch time ÷ 10; g = 4π² × length in metres ÷ T².';}
function draw(){
 const L=cm(),a=state==='idle'?0:M.angle(L,amp(),elapsed),len=L*2.3,x=200+len*Math.sin(a),y=40+len*Math.cos(a);
 $('string').setAttribute('d','M200 40L'+x+' '+y);for(const id of ['bobArt','centre']){$(id).setAttribute('cx',x);$(id).setAttribute('cy',y);}$('bobArt').setAttribute('r',8+Math.sqrt(mass()/50)*2.5);
 const max=amp()*Math.PI/180,r=32;$('arc').setAttribute('d','M200 '+(40+r)+' A32 32 0 0 0 '+(200+r*Math.sin(max))+' '+(40+r*Math.cos(max)));$('angleText').textContent=amp()+'°';
 $('lengthLine').setAttribute('d','M250 40V'+(40+len)+' H260');$('lengthText').setAttribute('y',40+len/2);$('lengthText').textContent=L+' cm';
 $('clock').textContent=(state==='finished'?M.timeReading(L):elapsed).toFixed(2);const n=state==='finished'?10:M.complete(L,elapsed);$('count').textContent=n+' / 10';$('progress').value=Math.min(10,elapsed/M.period(L));
}
function graph(){
 const a=$('axes'),p=$('points');a.replaceChildren();p.replaceChildren();const x=L=>43+L/1.2*290,y=T2=>203-T2/5*174;
 for(let i=0;i<=5;i++){a.append(el('line',{x1:43,y1:y(i),x2:333,y2:y(i),stroke:'#d9e1e6','stroke-width':1}));a.append(el('text',{x:34,y:y(i)+4,'text-anchor':'end',fill:'#40596b','font-size':10},i));}
 for(const L of [0,.2,.4,.6,.8,1,1.2]){a.append(el('text',{x:x(L),y:218,'text-anchor':'middle',fill:'#40596b','font-size':10},L.toFixed(1)));}
 a.append(el('path',{d:'M43 28V203H333',stroke:'#40596b','stroke-width':1.5,fill:'none'}));a.append(el('text',{x:188,y:240,'text-anchor':'middle',fill:'#40596b','font-size':11},'Length L (m)'));a.append(el('text',{x:9,y:14,fill:'#40596b','font-size':11},'T² (s²)'));
 const data=M.summary(rows,Number($('filterMass').value),Number($('filterAngle').value)),known=data.filter(r=>r.n);if(known.length>1)p.append(el('polyline',{points:known.map(r=>x(r.cm/100)+','+y(r.T2)).join(' '),stroke:'#4d7fa6','stroke-width':2,fill:'none'}));for(const r of known){p.append(el('circle',{cx:x(r.cm/100),cy:y(r.T2),r:4.5,fill:'#315b80'}));}
 const n=data.reduce((s,r)=>s+r.n,0);$('result').textContent=n===15?'All 15 matched observations complete. Mean g = '+(known.reduce((s,r)=>s+r.g,0)/known.length).toFixed(2)+' m/s². T² increases approximately linearly with length in the ideal model.':n+' of 15 matched observations recorded. Three repeats at each of five lengths.';
}
function render(){
 const busy=['running','paused','finished'].includes(state),next=M.next(rows,cm(),mass(),amp());
 for(const id of ['length','mass','angle'])$(id).disabled=busy;
 $('prepare').disabled=busy||next===null||state==='ready';$('start').disabled=state!=='ready';$('pause').disabled=!['running','paused'].includes(state);$('pause').textContent=state==='paused'?'Resume':'Pause';$('replay').disabled=!busy;$('skip').disabled=!['running','paused'].includes(state);
 $('trial').textContent=trial?'Trial '+trial.n+' of 3':next?'Trial '+next+' of 3':'Three trials recorded';$('state').textContent={idle:'Not prepared',ready:'Ready to release',running:'Oscillating',paused:'Paused',finished:'Complete'}[state];
 const ready=state==='finished';for(const id of ['time','period','gravity','useTime','calculate','record'])$(id).disabled=!ready;$('finished').hidden=!ready;$('readingHelp').hidden=!ready;$('recordState').textContent=ready?'Enter the stopwatch reading, divide by ten, and calculate gravity. Round T to three decimals and g to two.':'Complete a ten-oscillation run first.';if(ready){$('readLength').textContent=(cm()/100).toFixed(2)+' m';$('readTime').textContent=M.timeReading(cm()).toFixed(2)+' s';}
 $('delete').disabled=!rows.length||busy;const body=$('rows');body.replaceChildren();for(const r of rows){const c=M.calculate(r.cm,r.time),tr=document.createElement('tr');for(const v of [r.cm,r.mass,r.amp+'°',r.n,r.time.toFixed(2),c.T.toFixed(3),c.T2.toFixed(3),c.g.toFixed(2)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}graph();draw();
}
function finish(){cancel();elapsed=M.duration(cm());state='finished';say('Ten complete oscillations. Use the stopwatch reading below.','good');render();}
function advance(dt){elapsed=Math.min(M.duration(cm()),elapsed+dt);if(elapsed>=M.duration(cm()))finish();else draw();}
function loop(now){if(state!=='running')return;const delta=Math.min(.25,Math.max(0,(now-last)/1000));last=now;advance(delta*Number($('speed').value));if(state==='running')frame=requestAnimationFrame(loop);}
function resume(){state='running';last=performance.now();frame=requestAnimationFrame(loop);render();}
for(const id of ['length','mass','angle'])$(id).onchange=()=>{clear();say('New settings selected. Prepare the pendulum.');render();};
$('prepare').onclick=()=>{if(state!=='idle'||M.next(rows,cm(),mass(),amp())===null)return;state='ready';say('Bob displaced to the chosen small angle. Release without a push.');render();};
$('start').onclick=()=>{if(state!=='ready')return;const n=M.next(rows,cm(),mass(),amp());if(n===null)return;trial={cm:cm(),mass:mass(),amp:amp(),n};elapsed=0;say('Timing ten full oscillations.');resume();};
$('pause').onclick=()=>{if(state==='running'){cancel();state='paused';render();}else if(state==='paused')resume();};
$('skip').onclick=()=>{if(['running','paused'].includes(state))advance(M.period(cm()));};
$('replay').onclick=()=>{if(!trial)return;cancel();elapsed=0;for(const id of ['time','period','gravity'])$(id).value='';feedback('');updateCalc();resume();};
$('goRecord').onclick=()=>$('recordSection').scrollIntoView({block:'start',behavior:'smooth'});
$('useTime').onclick=()=>{if(state==='finished'){$('time').value=M.timeReading(cm()).toFixed(2);updateCalc();feedback('');}};
for(const id of ['time','period','gravity'])$(id).oninput=()=>{updateCalc();feedback('');};
$('calculate').onclick=()=>{if(state!=='finished')return;const c=M.calculate(cm(),M.parse($('time').value));if(!c){feedback('Enter a positive stopwatch time first.');return;}$('period').value=c.T.toFixed(3);$('gravity').value=c.g.toFixed(2);updateCalc();feedback('');};
$('record').onclick=()=>{if(state!=='finished'||!trial)return;const result=M.check(cm(),{time:$('time').value,period:$('period').value,gravity:$('gravity').value});if(result!=='ok'){feedback({time:'Read the final stopwatch time for all ten oscillations. Use the displayed reading above.',period:'Period = stopwatch time divided by ten, to three decimals.',gravity:'Use length in metres and g = 4π²L/T². Round to two decimals.'}[result]);return;}if(rows.some(r=>r.cm===trial.cm&&r.mass===trial.mass&&r.amp===trial.amp&&r.n===trial.n))return;const time=M.timeReading(cm());rows.push({...trial,time});clear();say('Observation saved. Prepare another repeat or change length.','good');render();feedback('✓ Reading recorded: '+time.toFixed(2)+' s for ten oscillations.');};
$('delete').onclick=()=>{if(!rows.length||state!=='idle'&&state!=='ready')return;rows.pop();clear();say('Last observation removed.');render();};
$('filterMass').onchange=graph;$('filterAngle').onchange=graph;$('reset').onclick=()=>{if((!rows.length&&state==='idle')||confirm('Clear all observations and reset?'))reset();};
const ruler=$('ruler');ruler.append(el('rect',{x:306,y:36,width:40,height:267,rx:3,fill:'#dbe6ed'}));for(let n=0;n<=110;n+=5){const Y=40+n*2.3;ruler.append(el('line',{x1:306,y1:Y,x2:n%10===0?321:314,y2:Y,stroke:'#455e70','stroke-width':.8}));if(n%10===0)ruler.append(el('text',{x:325,y:Y+3,fill:'#263d4c','font-size':9},n));}reset();
})();