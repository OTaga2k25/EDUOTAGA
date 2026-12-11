(function(){
'use strict';
const M=Ferment,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',steps=['mix','bath','adapt','connect'],labels=steps.map(id=>$(id).textContent.replace(/^\d+\. /,''));
let sample,stage,rows,state,elapsed,trial,timer=null,last=0;
const t=()=>Number($('temp').value),s=()=>Number($('sugar').value),yeast=()=>$('yeast').checked;
function say(text,kind=''){$('status').textContent=text;$('status').dataset.kind=kind;}
function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
function cancel(){if(timer!==null)cancelAnimationFrame(timer);timer=null;}
function clearRun(){cancel();stage=0;state='idle';elapsed=0;trial=null;$('volume').value='';$('rate').value='';$('feedback').textContent='';}
function reset(){clearRun();sample=M.sample(Math.floor(Math.random()*4294967296));rows=[];$('temp').value='35';$('sugar').value='5';$('yeast').checked=true;$('mode').value='temp';fixedOptions();say('Select conditions and prepare the mixture.');render();}
function fixedOptions(){const mode=$('mode').value,sel=$('fixed');sel.replaceChildren();for(const v of mode==='temp'?M.SUGARS:M.TEMPS){const o=document.createElement('option');o.value=v;o.textContent=v+(mode==='temp'?'%':' °C');sel.append(o);}sel.value=mode==='temp'?'5':'35';$('fixedLabel').firstChild.nodeValue=mode==='temp'?'Fixed glucose':'Fixed temperature';}
function draw(){
 const v=trial?(state==='finished'?M.reading(sample,trial.t,trial.s,trial.rep,trial.yeast):M.volume(sample,trial.t,trial.s,trial.rep,elapsed,trial.yeast)):0;
 $('waterBath').setAttribute('opacity',stage>=2?'1':'0');$('mixture').setAttribute('opacity',stage>=1?'.9':'0');$('mixture').setAttribute('fill',yeast()?'#c8ad73':'#dbe4d3');$('bathTemp').textContent=t()+'°';$('connection').setAttribute('opacity',stage>=4?'1':'0');$('syringe').setAttribute('opacity',stage>=4?'1':'0');
 $('gas').setAttribute('width',v/50*143);$('plungerHead').setAttribute('x',192+v/50*143);$('plungerRod').setAttribute('d','M'+(199+v/50*143)+' 107H351');
 const z=$('zoomTicks');z.replaceChildren();const center=Math.max(2,Math.min(48,Math.round(v))),lo=center-2,hi=center+2;
 for(let n=lo*2;n<=hi*2;n++){const val=n/2,x=203+(val-lo)*36;z.append(el('line',{x1:x,y1:209,x2:x,y2:n%2===0?223:218,stroke:'#dceae1','stroke-width':1}));if(n%2===0)z.append(el('text',{x,y:237,'text-anchor':'middle',fill:'#dceae1','font-size':10},String(val)));}
 $('cursor').setAttribute('d',stage>=4?'M'+(203+(v-lo)*36)+' 207V242':'');
 const b=$('bubbles');b.replaceChildren();if(trial&&state==='running'&&M.rate(sample,trial.t,trial.s,trial.yeast)>0){const n=Math.min(8,Math.ceil(M.rate(sample,trial.t,trial.s,trial.yeast)*2));for(let i=0;i<n;i++){const age=(elapsed*12+i/n)%1;b.append(el('circle',{cx:65+(i*19)%65,cy:268-age*25,r:2.2,fill:'#f3dfaa','fill-opacity':.65,stroke:'#f6e5ba','stroke-width':.6}));}}
 const sec=Math.floor(elapsed*60);$('clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' / 10:00';$('progress').value=elapsed;
}
function render(){
 const busy=['running','paused','finished'].includes(state),next=M.nextRep(rows,t(),s(),yeast());
 for(const id of ['temp','sugar','yeast'])$(id).disabled=busy;
 steps.forEach((id,i)=>{const b=$(id);b.disabled=busy||stage!==i||next===null;b.classList.toggle('done',stage>i);b.textContent=(stage>i?'✓ ':i+1+'. ')+labels[i];});
 $('start').disabled=busy||stage!==4||next===null;$('pause').disabled=!['running','paused'].includes(state);$('pause').textContent=state==='paused'?'Resume':'Pause';$('advance').disabled=!['running','paused'].includes(state);$('replay').disabled=!busy;
 $('volume').disabled=state!=='finished';$('rate').disabled=$('volume').disabled;$('record').disabled=$('volume').disabled;$('delete').disabled=!rows.length||busy;
 $('trial').textContent=trial?'Trial '+trial.rep+' of 3':next?'Trial '+next+' of 3':'3 trials recorded';
 const body=$('rows');body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [r.yeast?'Yes':'No',r.t+' °C',r.s+'%',r.rep,r.volume.toFixed(1),(r.volume/10).toFixed(2)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
 const mode=$('mode').value,values=M.summary(rows,mode,Number($('fixed').value)),max=Math.max(.1,...values.map(v=>v.rate??0)),chart=$('chart');chart.replaceChildren();
 for(const v of values){const row=document.createElement('div');row.className='barrow';const name=document.createElement('span');name.textContent=v.value+(mode==='temp'?' °C':'%');const track=document.createElement('div');track.className='track';const bar=document.createElement('div');bar.className='bar';bar.style.width=(100*(v.rate??0)/max)+'%';track.append(bar);const val=document.createElement('span');val.className='value';val.textContent=v.rate===null?'— (0/3)':v.rate.toFixed(2)+' ('+v.n+'/3)';row.append(name,track,val);chart.append(row);}
 const complete=values.every(v=>v.n===3);$('conclusion').textContent=complete?'All 12 matched trials recorded. '+(mode==='temp'?'Compare temperature-dependent gas evolution; the modeled yeast performs best around 35 °C when glucose is available.':'Compare glucose-dependent gas evolution; the model saturates as glucose increases.')+' These are simulated results.':values.reduce((n,v)=>n+v.n,0)+' of 12 matched experimental readings. Keep the chosen fixed condition unchanged.';
 const c=rows.filter(r=>!r.yeast);$('controlsNote').textContent=c.length?'No-yeast control: '+c.length+' observation(s), '+c.reduce((a,r)=>a+r.volume,0).toFixed(1)+' mL total modeled gas.':'Optional: compare a no-yeast control at matched conditions.';
 draw();
}
function finish(){cancel();elapsed=10;state='finished';say('Ten minutes complete. Read the syringe scale and calculate mL/min.','good');render();}
function loop(now){if(state!=='running')return;const delta=Math.min(.25,Math.max(0,(now-last)/1000));last=now;elapsed=Math.min(10,elapsed+delta*.5);if(elapsed>=10){finish();return;}draw();timer=requestAnimationFrame(loop);}
function resume(){state='running';last=performance.now();timer=requestAnimationFrame(loop);render();}
steps.forEach((id,i)=>$(id).onclick=()=>{if(stage!==i||state!=='idle'||M.nextRep(rows,t(),s(),yeast())===null)return;stage++;say(['Selected glucose and yeast mixture prepared.','Flask placed in the selected water bath.','Temperature equilibrated (accelerated simulation).','Gas syringe connected and zeroed. Start the run.'][i],'good');render();});
for(const id of ['temp','sugar','yeast'])$(id).onchange=()=>{clearRun();say(M.nextRep(rows,t(),s(),yeast())===null?'Three trials already recorded. Choose another condition.':'New condition selected. Prepare a fresh mixture.');render();};
$('start').onclick=()=>{const rep=M.nextRep(rows,t(),s(),yeast());if(stage!==4||state!=='idle'||rep===null)return;trial={t:t(),s:s(),yeast:yeast(),rep};elapsed=0;say('Gas collection started. Observe the syringe.');resume();};
$('pause').onclick=()=>{if(state==='running'){cancel();state='paused';render();}else if(state==='paused')resume();};
$('advance').onclick=()=>{if(!['running','paused'].includes(state))return;elapsed=Math.min(10,elapsed+1);if(elapsed>=10)finish();else render();};
$('replay').onclick=()=>{if(!trial)return;cancel();elapsed=0;$('volume').value='';$('rate').value='';$('feedback').textContent='';resume();};
$('record').onclick=()=>{if(state!=='finished'||!trial)return;const truth=M.reading(sample,trial.t,trial.s,trial.rep,trial.yeast),v=M.parse($('rate').value);if(!M.checkReading($('volume').value,truth)){$('feedback').textContent='Read the plunger edge to the nearest 0.5 mL.';return;}if(!Number.isFinite(v)||Math.abs(v-truth/10)>.005001){$('feedback').textContent='Average rate = observed gas volume divided by ten minutes.';return;}if(rows.some(r=>r.t===trial.t&&r.s===trial.s&&r.yeast===trial.yeast&&r.rep===trial.rep))return;rows.push({...trial,volume:truth});clearRun();say('Observation saved. Prepare a fresh repeat or change conditions.','good');render();};
$('delete').onclick=()=>{if(!rows.length||state!=='idle')return;rows.pop();clearRun();say('Last observation removed.');render();};$('mode').onchange=()=>{fixedOptions();render();};$('fixed').onchange=render;$('reset').onclick=()=>{if((!rows.length&&stage===0)||confirm('Clear observations and generate a new yeast sample?'))reset();};
for(let i=0;i<=50;i+=5){const x=192+i/50*143;$('scale').append(el('line',{x1:x,y1:87,x2:x,y2:95,stroke:'#dceae1','stroke-width':.8}));if(i%10===0)$('scale').append(el('text',{x,y:83,'text-anchor':'middle',fill:'#dceae1','font-size':8},String(i)));}
reset();
})();