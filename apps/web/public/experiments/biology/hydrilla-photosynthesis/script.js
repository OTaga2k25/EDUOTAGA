(function(){
'use strict';
const M=Hydrilla,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',steps=['water','carbon','plant','funnel','tube'];
const labels=steps.map(id=>$(id).textContent.replace(/^\d+\. /,''));
const notes=['Beaker filled with water.','Constant carbon supply prepared.','Healthy shoot placed cut end upward.','Inverted funnel positioned.','Water-filled inverted tube placed over funnel. Select the light condition.'];
let sample,stage,rows,state,elapsed,events,tally,trial,adapted=false,token=0,frame=null,last=0;
const dist=()=>Number($('distance').value),on=()=>$('lamp').checked;
function say(text,kind=''){ $('status').textContent=text;$('status').dataset.kind=kind; }
function svg(tag,attrs){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e;}
function cancel(){if(frame!==null)cancelAnimationFrame(frame);frame=null;token++;}
function clearRun(){cancel();elapsed=0;events=[];tally=0;trial=null;state='idle';adapted=false;$('count').value='';$('feedback').textContent='';}
function reset(){clearRun();sample=M.newSample(Math.floor(Math.random()*4294967296));stage=0;rows=[];$('distance').value='10';$('lamp').checked=true;$('auto').checked=false;say('Prepare the apparatus first.');render();}
function draw(){
const d=dist(),lit=on(),actual=M.countAt(events,elapsed);
$('waterArt').setAttribute('opacity',stage>=1?'1':'0');$('plantArt').setAttribute('opacity',stage>=3?'1':'0');$('funnelArt').setAttribute('opacity',stage>=4?'1':'0');$('tubeArt').setAttribute('opacity',stage>=5?'1':'0');
$('beam').setAttribute('opacity',lit?String(.22+.78*M.relativeLight(d)): '0');$('bulb').setAttribute('fill',lit?'#ffe5a1':'#64716f');
$('lampArt').setAttribute('transform','translate('+((40-d)*1.05)+',0)');$('distanceText').textContent=d+' cm (schematic)';
$('gasPocket').setAttribute('height',Math.min(32,actual*.6));
const g=$('bubbles');g.replaceChildren();for(const t of events){const age=elapsed-t;if(age<0||age>3.1)continue;g.append(svg('circle',{cx:237+Math.sin(age*7+t)*2.4,cy:205-age*44,r:2.5+age*.45,fill:'#d6eff2','fill-opacity':'.55',stroke:'#e6faf7','stroke-width':'.7'}));}
$('clock').textContent=Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0')+' / 1:00';$('progress').value=elapsed;$('actual').textContent=actual;$('tally').textContent=tally;$('autoCount').hidden=!$('auto').checked;
}
function render(){
const busy=['adapting','running','paused','finished'].includes(state),next=M.nextRep(rows,dist(),on());
steps.forEach((id,i)=>{const b=$(id);b.disabled=stage!==i||busy;b.classList.toggle('done',stage>i);b.textContent=(stage>i?'✓ ':i+1+'. ')+labels[i];});
$('distance').disabled=busy;$('lamp').disabled=busy;$('adapt').disabled=stage!==5||busy||adapted||next===null;$('start').disabled=!adapted||busy||next===null;
$('pause').disabled=!['running','paused'].includes(state);$('pause').textContent=state==='paused'?'Resume':'Pause';$('replay').disabled=!['running','paused','finished'].includes(state);
$('mark').disabled=state!=='running';$('undo').disabled=!tally||!['running','paused','finished'].includes(state);$('record').disabled=state!=='finished';$('count').disabled=state!=='finished';$('useTally').disabled=state!=='finished';$('delete').disabled=!rows.length||busy;
$('trial').textContent=trial?'Trial '+trial.rep+' of 3':next?'Trial '+next+' of 3':'3 trials recorded';$('intensity').textContent=(100*M.relativeLight(dist(),on())).toFixed(1)+'%';
const body=$('rows');body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [r.on?'On':'Off',r.distance+' cm',r.rep,r.count,r.count.toFixed(1)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
const chart=$('chart');chart.replaceChildren();const means=M.summarize(rows),max=Math.max(1,...means.map(m=>m.mean??0));
for(const m of means){const row=document.createElement('div');row.className='bar-row';const l=document.createElement('span');l.textContent=m.distance+' cm';const track=document.createElement('div');track.className='track';const bar=document.createElement('div');bar.className='bar';bar.style.width=(100*(m.mean??0)/max)+'%';track.append(bar);const val=document.createElement('span');val.className='bar-value';val.textContent=m.mean===null?'— (0/3)':m.mean.toFixed(1)+' ('+m.n+'/3)';row.append(l,track,val);chart.append(row);}
const complete=means.every(m=>m.n===M.REPEATS);
$('conclusion').textContent=complete?'All 12 lit trials complete. In this model, the mean bubble rate changes from '+means[0].mean.toFixed(1)+' per min at 10 cm to '+means[3].mean.toFixed(1)+' at 40 cm. Higher light generally increases apparent photosynthesis until a factor limits it.':means.reduce((s,m)=>s+m.n,0)+' of 12 lit observations recorded. Collect three repeats per distance for a complete comparison.';
const dark=rows.filter(r=>!r.on);$('darkNote').textContent=dark.length?'Dark control: '+dark.length+' trial(s), '+dark.reduce((s,r)=>s+r.count,0)+' total visible bubbles. Zero modeled bubbles does not mean respiration stops.':'Optional: repeat with the lamp off as a dark control.';
draw();
}
function loop(now){if(state!=='running')return;const delta=Math.min(.25,Math.max(0,(now-last)/1000));last=now;elapsed=Math.min(60,elapsed+delta*Number($('speed').value));draw();if(elapsed>=60){frame=null;state='finished';say('One minute completed. Enter the observed bubble count or use your tally.','good');render();return;}frame=requestAnimationFrame(loop);}
function resume(){state='running';last=performance.now();frame=requestAnimationFrame(loop);render();}
function begin(){const rep=M.nextRep(rows,dist(),on());if(!adapted||rep===null)return;trial={distance:dist(),on:on(),rep};events=M.schedule(sample,trial.distance,rep,trial.on);elapsed=0;tally=0;say('Watch the cut end and count each emitted bubble.');resume();}
steps.forEach((id,i)=>$(id).onclick=()=>{if(stage!==i)return;stage++;say(notes[i],'good');render();});
['distance','lamp'].forEach(id=>$(id).onchange=()=>{clearRun();say(M.nextRep(rows,dist(),on())===null?'Three trials already recorded here. Choose another condition.':'New light condition: acclimatize before counting.');render();});
$('adapt').onclick=()=>{if(stage!==5||state!=='idle')return;state='adapting';const own=++token;say('Acclimatizing for five simulated minutes…');render();setTimeout(()=>{if(own!==token)return;adapted=true;state='idle';say('Acclimatization complete. Start the one-minute count.','good');render();},1000);};
$('start').onclick=begin;$('pause').onclick=()=>{if(state==='running'){cancel();state='paused';render();}else if(state==='paused')resume();};
$('replay').onclick=()=>{if(!trial)return;cancel();elapsed=0;tally=0;$('count').value='';$('feedback').textContent='';say('Replaying the same bubble sequence for practice.');resume();};
$('mark').onclick=()=>{if(state==='running'){tally++;draw();$('undo').disabled=false;}};
$('undo').onclick=()=>{tally=Math.max(0,tally-1);draw();$('undo').disabled=!tally;};$('auto').onchange=draw;
$('useTally').onclick=()=>{$('count').value=String(tally);};
$('record').onclick=()=>{if(state!=='finished'||!trial)return;const count=M.parseCount($('count').value);if(count!==events.length){$('feedback').textContent='Count does not match this simulated run. Replay the same trial or use automatic counting.';return;}if(rows.some(r=>r.distance===trial.distance&&r.on===trial.on&&r.rep===trial.rep))return;rows.push({...trial,count});clearRun();say('Observation saved. Acclimatize for the next repeat or select a new distance.','good');render();};
$('delete').onclick=()=>{if(!rows.length)return;rows.pop();clearRun();say('Last observation deleted.','good');render();};
$('reset').onclick=()=>{if(!stage||confirm('Clear all trials and prepare a new plant?'))reset();};
const leaves=$('leaves');for(let i=0;i<11;i++){const y=288-i*6;for(const x of [225,244,260]){leaves.append(svg('ellipse',{cx:x-5,cy:y,rx:9,ry:2.8,fill:i%2?'#6aab50':'#90c96b',transform:'rotate(-30 '+(x-5)+' '+y+')'}));leaves.append(svg('ellipse',{cx:x+5,cy:y-3,rx:9,ry:2.8,fill:'#579845',transform:'rotate(25 '+(x+5)+' '+(y-3)+')'}));}}
reset();
})();