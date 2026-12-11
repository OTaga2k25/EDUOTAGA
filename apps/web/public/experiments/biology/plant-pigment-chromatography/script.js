(function(){
'use strict';
const M=Chroma,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',steps=['crush','filter','line','spot','dry','repeat','solvent','mount','cover'];
const labels=steps.map(id=>$(id).textContent.replace(/^\d+\. /,''));
const notes=['Leaves ground and pigments extracted.','Extract filtered.','Pencil origin marked.','Small spot applied.','Spot dried.','Concentrated spot prepared.','Solvent added to chamber.','Paper suspended with origin above solvent.','Chamber covered. Start development.'];
let sample,stage,seconds,state,marked,frontReading,rows,timer=null;
function say(t,k=''){ $('status').textContent=t;$('status').dataset.kind=k; }
function svg(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
function reset(){if(timer)clearInterval(timer);timer=null;sample=M.newSample(Math.floor(Math.random()*4294967296));stage=0;seconds=0;state='prep';marked=false;frontReading=null;rows=[];['solventDistance','distance','rf'].forEach(id=>$(id).value='');$('identity').value='';$('feedback').textContent='';say('Start by preparing the extract.');render();}
function draw(){
const f=M.frontAt(seconds),y=d=>340-d*32;
$('paper').setAttribute('opacity',stage>=3?'1':'0');$('origin').setAttribute('opacity',stage>=3?'1':'0');$('spotMark').setAttribute('opacity',stage>=4&&seconds===0?'1':'0');
$('pool').setAttribute('opacity',stage>=7&&state!=='stopped'&&state!=='marked'?'.7':'0');$('lid').setAttribute('opacity',stage>=9&&state!=='stopped'&&state!=='marked'?'1':'0');
$('wet').setAttribute('y',y(f));$('wet').setAttribute('height',380-y(f));$('wet').setAttribute('opacity',seconds>0?'.38':'0');
$('front').setAttribute('d',seconds>0?'M115 '+y(f)+' H193':'');$('marked').setAttribute('d',marked?'M111 '+y(f)+' H197':'');
const g=$('bands');g.replaceChildren();if(seconds>0)for(const b of M.bands(sample,f)){const Y=y(b.distance);g.append(svg('ellipse',{cx:154,cy:Y,rx:24,ry:Math.min(7,2+f*.45),fill:b.fill,opacity:.84}));g.append(svg('ellipse',{cx:154,cy:Y,rx:20,ry:2,fill:b.fill,opacity:.45}));}
$('clock').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');$('runState').textContent={prep:'Preparation',ready:'Ready',running:'Developing',paused:'Paused',stopped:'Paper removed',marked:'Front marked'}[state];
}
function render(){
steps.forEach((id,i)=>{const b=$(id);b.disabled=stage!==i||state!=='prep';b.classList.toggle('done',stage>i);b.textContent=(stage>i?'✓ ':i+1+'. ')+labels[i];});
$('start').disabled=state!=='ready';$('pause').disabled=!['running','paused'].includes(state);$('pause').textContent=state==='paused'?'Resume':'Pause';$('advance').disabled=!['running','paused'].includes(state);$('stop').disabled=!['running','paused'].includes(state)||M.frontAt(seconds)<5;$('mark').disabled=state!=='stopped';
$('noteFront').disabled=!marked||frontReading!==null;$('solventDistance').disabled=$('noteFront').disabled;$('frontNote').textContent=frontReading===null?'':'Recorded solvent front: '+frontReading.toFixed(1)+' cm';
$('record').disabled=frontReading===null||rows.length===4;$('delete').disabled=!rows.length;
const body=$('rows');body.replaceChildren();for(const r of rows){const p=M.PIGMENTS.find(b=>b.id===r.id),tr=document.createElement('tr');for(const v of [p.name,p.color,r.distance.toFixed(1),r.rf.toFixed(2)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
$('result').textContent=rows.length===4?'Four bands recorded. In this simulated solvent system, '+rows.slice().sort((a,b)=>b.rf-a.rf).map(r=>M.PIGMENTS.find(p=>p.id===r.id).name).join(' > ')+' by measured Rf. Different mobilities separate the pigments; Rf depends on conditions.':rows.length+' of 4 pigment observations recorded.';
draw();
}
function tick(n){seconds=Math.min(600,seconds+n);if(seconds===600){state='stopped';if(timer)clearInterval(timer);timer=null;say('Solvent reached the marked stopping limit. Paper removed; mark the front immediately.','good');}render();}
function resume(){state='running';if(timer)clearInterval(timer);timer=setInterval(()=>tick(5),250);render();}
steps.forEach((id,i)=>$(id).onclick=()=>{if(stage!==i||state!=='prep')return;stage++;if(stage===9)state='ready';say(notes[i],'good');render();});
$('start').onclick=()=>{if(state==='ready'){say('Solvent rising by capillary action. Stop once bands are separated.');resume();}};
$('pause').onclick=()=>{if(state==='running'){clearInterval(timer);timer=null;state='paused';render();}else if(state==='paused')resume();};
$('advance').onclick=()=>{if(['running','paused'].includes(state))tick(60);};
$('stop').onclick=()=>{if(!['running','paused'].includes(state)||M.frontAt(seconds)<5)return;clearInterval(timer);timer=null;state='stopped';say('Paper removed. Mark the solvent front before measuring.','good');render();};
$('mark').onclick=()=>{if(state!=='stopped')return;marked=true;state='marked';say('Front marked with pencil. Measure the chromatogram.','good');render();};
$('noteFront').onclick=()=>{if(!marked||frontReading!==null)return;if(!M.reading($('solventDistance').value,M.frontAt(seconds))){$('frontNote').textContent='Check the front against the ruler (nearest 0.1 cm).';return;}frontReading=M.round(M.frontAt(seconds));render();};
$('record').onclick=()=>{if(frontReading===null)return;const id=$('band').value,b=M.bands(sample,M.frontAt(seconds)).find(p=>p.id===id),fb=$('feedback');if(rows.some(r=>r.id===id)){fb.textContent='That pigment is already recorded.';return;}if($('identity').value!==id){fb.textContent='Check the pigment identity against the colour reference.';return;}if(!M.reading($('distance').value,b.distance)){fb.textContent='Measure the centre of the selected band from the origin.';return;}const d=M.round(b.distance),rf=M.rf(d,frontReading),typed=M.decimal($('rf').value);if(rf===null||!Number.isFinite(typed)||typed<0||typed>1||Math.abs(typed-rf)>.005001){fb.textContent='Calculate Rf = measured band distance / measured solvent distance, rounded to two decimals.';return;}rows.push({id,distance:d,rf});fb.textContent='Observation recorded.';$('distance').value='';$('rf').value='';$('identity').value='';render();};
$('delete').onclick=()=>{rows.pop();$('feedback').textContent='Last observation removed.';render();};
$('reset').onclick=()=>{if(stage===0||confirm('Clear the current chromatogram and observations?'))reset();};
const ruler=$('ruler');ruler.append(svg('rect',{x:280,y:27,width:42,height:323,rx:4,fill:'#e6ead7'}));for(let i=0;i<=100;i++){const Y=340-i*3.2;ruler.append(svg('line',{x1:280,y1:Y,x2:i%10===0?296:i%5===0?290:285,y2:Y,stroke:'#385047','stroke-width':.7}));if(i%10===0)ruler.append(svg('text',{x:300,y:Y+3,fill:'#243e32','font-size':10},String(i/10)));}
reset();
})();
