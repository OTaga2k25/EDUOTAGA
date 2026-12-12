(function(){
'use strict';
const M=ExpansionModel,D=ExpansionDefs[document.body.dataset.experiment],$=id=>document.getElementById(id);
if(!D)throw Error('Unknown experiment');
let state='idle',stage=0,time=0,frame=null,last=0,records=[],params={},current='setup';
const fieldNodes={},inputs=[];let checkpointCount=null,reviewStage=null;
const fmt=m=>m.unavailable?'— (not measured)':typeof m.value==='number'?m.value.toFixed(m.dp)+(m.unit?' '+m.unit:''):m.value;
function node(tag,content,cls){const n=document.createElement(tag);if(content!=null)n.textContent=content;if(cls)n.className=cls;return n;}
function btn(text,handler,cls){const b=node('button',text,cls);b.type='button';b.addEventListener('click',handler);return b;}
for(const f of D.fields){const l=node('label',f.label),s=node('select');s.id='param-'+f.id;s.setAttribute('aria-label',f.label);for(const [v,t] of f.options){const o=node('option',t);o.value=v;s.append(o);}s.value=f.value;fieldNodes[f.id]=s;l.append(s);$('fields').append(l);s.addEventListener('change',()=>{clear(false);message('Condition changed. Prepare a fresh trial.');});}
function readParams(){return Object.fromEntries(Object.entries(fieldNodes).map(([k,n])=>[k,n.value]));}
function key(p){return JSON.stringify(p);}
function repeats(p){return records.filter(r=>key(r.params)===key(p)).length;}
function message(t){$('status').textContent=t;}
function feedback(t){$('feedback').textContent=t;$('feedback').className=t?'status':'';}
function selectTab(k,focus=false){current=k;for(const n of ['setup','operate','record']){$('tab-'+n).setAttribute('aria-selected',String(n===k));$('tab-'+n).tabIndex=n===k?0:-1;$('panel-'+n).hidden=n!==k;}if(focus)$('tab-'+k).focus({preventScroll:true});$('panels').scrollTop=0;}
const tabnames=['setup','operate','record'];tabnames.forEach((k,i)=>{const b=$('tab-'+k);b.addEventListener('click',()=>selectTab(k));b.addEventListener('keydown',e=>{let j=i;if(e.key==='ArrowLeft')j=(i+2)%3;else if(e.key==='ArrowRight')j=(i+1)%3;else if(e.key==='Home')j=0;else if(e.key==='End')j=2;else return;e.preventDefault();selectTab(tabnames[j],true);});});
const steps=D.steps.map((s,i)=>{const b=btn((i+1)+'. '+s,()=>{if(state!=='idle'||stage!==i)return;stage++;message(stage===D.steps.length?'Preparation complete. Open Operate.':'Step complete. Continue preparation.');if(stage===D.steps.length){state='ready';selectTab('operate');}render();});$('steps').append(b);return b;});
function cancel(){if(frame!==null)cancelAnimationFrame(frame);frame=null;}
function clear(tab=true){cancel();state='idle';stage=0;time=0;checkpointCount=null;reviewStage=null;if(D.flower)$('reviewStage').value='5';if(D.checkpoint){$('checkpointInput').value='';$('checkpointFeedback').textContent='';}params=readParams();inputs.length=0;$('measurementFields').replaceChildren();$('answers').hidden=true;feedback('');if(tab)selectTab('setup');render();}
function draw(){
 const visualTime=D.flower&&reviewStage!==null?reviewStage:time;$('art').innerHTML=D.display(params,visualTime,stage);$('readout').textContent=D.live(params,visualTime,stage);$('time').textContent=D.flower?'Step '+Math.floor(visualTime)+' / '+D.duration(params):(state==='finished'?D.duration(params):time).toFixed(1)+' s';
 $('progress').max=D.duration(params);$('progress').value=time;
}
function buildInputs(){inputs.length=0;$('measurementFields').replaceChildren();for(const [i,m] of D.result(params).entries()){const l=node('label',m.label+(m.unit?' ('+m.unit+')':''));let n;if(m.unavailable){n=node('input');n.value='Not measured';n.readOnly=true;n.setAttribute('aria-label',m.label+' unavailable');}else if(m.options){n=node('select');const o=node('option','Select answer');o.value='';n.append(o);for(const t of m.options){const o=node('option',t);o.value=t;n.append(o);}}else{n=node('input');n.inputMode=m.whole?'numeric':'decimal';n.placeholder=m.whole?(D.flower?'Whole number':'Whole number (0–12)'):'Enter to '+m.dp+' decimal place'+(m.dp===1?'':'s');if(m.checkpoint&&checkpointCount!==null){n.value=String(checkpointCount);n.readOnly=true;}}n.id='answer-'+i;n.addEventListener('input',()=>feedback(''));l.append(n);$('measurementFields').append(l);inputs.push(n);} $('answers').hidden=true;}
function finish(){cancel();time=D.duration(params);state='finished';buildInputs();message('Observation complete. Record the readings.');render();selectTab('record');}
function advance(dt){
 const next=Math.min(D.duration(params),time+dt);
 if(D.checkpoint&&checkpointCount===null&&next>=D.checkpoint.time){
  cancel();time=D.checkpoint.time;state='checkpoint';message('Count the cells at 30 seconds before continuing.');render();selectTab('operate');return;
 }
 time=next;if(time>=D.duration(params)-1e-9)finish();else draw();
}
function loop(now){if(state!=='running')return;const dt=Math.min(.2,Math.max(0,(now-last)/1000));last=now;advance(dt*Number($('speed').value));if(state==='running')frame=requestAnimationFrame(loop);}
function resume(){state='running';last=performance.now();frame=requestAnimationFrame(loop);render();}
function render(){
 const done=D.flower?1:3,full=repeats(params)>=done;
 for(const n of Object.values(fieldNodes))n.disabled=['running','paused','checkpoint','finished','recorded'].includes(state);
 steps.forEach((b,i)=>{b.disabled=state!=='idle'||stage!==i||full;b.classList.toggle('done',stage>i);b.textContent=(stage>i?'✓ ':i+1+'. ')+D.steps[i];});
 $('setupNext').disabled=state==='idle'||full;
 $('start').disabled=full||!(state==='ready'||(D.flower&&state==='running'));
 $('start').textContent=D.flower?(D.dissection[Math.floor(time)]||'Dissection complete'):D.action;if(D.flower){$('reviewPanel').hidden=!['finished','recorded'].includes(state);$('operationNote').textContent=D.stages[Math.floor(time)]+' · '+(D.dissection[Math.floor(time)]?'Next: '+D.dissection[Math.floor(time)]:'Dissection complete. Review the stages in Record.');}
 $('pause').hidden=D.flower;$('advance').hidden=D.flower;$('speedLabel').hidden=D.flower;$('pause').disabled=!['running','paused'].includes(state);$('pause').textContent=state==='paused'?'Resume':'Pause';$('advance').disabled=!['running','paused'].includes(state);$('replay').disabled=!['running','paused','checkpoint','finished'].includes(state);$('replay').hidden=D.flower;
 $('record').disabled=state!=='finished';$('show').disabled=state!=='finished';$('fill').disabled=state!=='finished';$('next').disabled=state!=='recorded';$('recordState').textContent=state==='finished'?(D.tableHeaders?'Classify the final reading and enter the voltage only if a stable reading exists.':'Use the final visual and readout, then enter your observation.'):state==='recorded'?'✓ Saved. Choose Next trial or return to Setup.':'Complete the operation first.';for(const n of inputs)n.disabled=state!=='finished';
 if(D.checkpoint){$('checkpointPanel').hidden=state!=='checkpoint';$('checkpointContinue').textContent=D.checkpoint.action(params);$('checkpointSnapshot').hidden=checkpointCount===null;$('checkpointSnapshot').textContent=checkpointCount===null?'':'Saved at 30 s: '+checkpointCount+' / 12 cells ('+(checkpointCount/12*100).toFixed(1)+'%).';}
 $('state').textContent={idle:'Preparing',ready:'Ready',running:'Running',paused:'Paused',checkpoint:'Count at 30 s',finished:'Complete',recorded:'Recorded'}[state];$('trial').textContent=full?'Condition complete':'Trial '+(repeats(params)+1)+' / '+done;
 $('setupStatus').textContent=full?'Maximum repeats recorded for this condition. Change conditions or reset observations.':stage+' / '+D.steps.length+' preparation steps complete.';
 $('remove').disabled=!records.length||['running','paused','checkpoint','finished'].includes(state);draw();renderTable();
}
function describe(p){return D.fields.map(f=>f.label.split(' (')[0]+': '+(f.options.find(o=>o[0]===p[f.id])?.[1]||p[f.id])).join(' · ')||'Hibiscus-type flower';}
function renderTable(){
 $('rows').replaceChildren();for(const [i,r] of records.entries()){const tr=node('tr');for(const v of [i+1,describe(r.params),...r.values.map(fmt)])tr.append(node('td',v));$('rows').append(tr);}
 $('summary').textContent=records.length?records.length+' observation'+(records.length===1?'':'s')+' recorded. Compare matched conditions; change one factor at a time.':'No observations recorded yet.';
 const lab=document.body.dataset.experiment;
 const graphSpecs={
  'hookes-law':{filter:r=>r.params.k===params.k,x:r=>r.values[0].value/100,y:r=>r.values[1].value,xlabel:'Extension (m)',ylabel:'Applied force (N)'},
  'chemical-kinetics':{filter:r=>r.params.temp===params.temp,x:r=>+r.params.concentration,y:r=>r.values[1].value,xlabel:'Thiosulfate (mol/L)',ylabel:'Relative rate (s⁻¹)'},
  'surface-tension':{filter:r=>r.params.fluid===params.fluid,x:r=>1/(+r.params.radius),y:r=>r.values[0].value,xlabel:'1 / radius (mm⁻¹)',ylabel:'Rise (mm)'}
 };
 if(lab==='electrochemical-cell'){
  const svg=$('graph');svg.replaceChildren();
  const valid=records.filter(r=>r.values[0].value==='Stable voltage'&&Number.isFinite(r.values[1].value));
  const controls=records.filter(r=>r.values[0].value==='No stable reading').length;
  $('summary').textContent=records.length+' observations: '+valid.length+' stable voltage readings; '+controls+' no-bridge controls. Controls are excluded from the voltage graph, never plotted as zero.';
  svg.hidden=!valid.length;if(svg.hidden)return;
  const ns='http://www.w3.org/2000/svg',e=(tag,attrs,t)=>{const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(t!=null)n.textContent=t;return n;};
  const log=r=>Math.log10(+r.params.zn/+r.params.cu),x=q=>48+(q+1)/2*256,y=v=>177-(v-1.06)/.08*140;
  svg.append(e('text',{x:8,y:14,'font-size':11,fill:'#36525c'},'Open-circuit voltage (V)'));
  for(const n of [1.06,1.08,1.10,1.12,1.14]){svg.append(e('path',{d:'M48 '+y(n)+'H304',stroke:'#d7e3e3',fill:'none'}));svg.append(e('text',{x:40,y:y(n)+3,'font-size':10,'text-anchor':'end',fill:'#36525c'},n.toFixed(2)));}
  for(const n of [-1,-.5,0,.5,1])svg.append(e('text',{x:x(n),y:194,'font-size':10,'text-anchor':'middle',fill:'#36525c'},String(n)));
  svg.append(e('path',{d:'M48 37V177H304',stroke:'#61747a',fill:'none'}));
  for(const r of valid)svg.append(e('circle',{cx:x(log(r)),cy:y(r.values[1].value),r:4,fill:'#315f64'}));
  svg.append(e('text',{x:176,y:211,'font-size':10,'text-anchor':'middle',fill:'#36525c'},'log₁₀([Zn²⁺]/[Cu²⁺]) · 25 °C'));
  return;
 }
 if(lab==='plasmolysis'){
  const svg=$('graph');svg.replaceChildren();svg.hidden=!records.length;if(svg.hidden)return;
  const ns='http://www.w3.org/2000/svg',e=(tag,attrs,t)=>{const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(t!=null)n.textContent=t;return n;};
  const shown=records.slice(-6),y=n=>177-n/12*130,w=264/shown.length,bw=Math.min(18,(w-6)/2);
  svg.append(e('text',{x:8,y:13,'font-size':11,fill:'#36525c'},'Plasmolysed cells (out of 12)'));
  for(const n of [0,3,6,9,12]){svg.append(e('path',{d:'M40 '+y(n)+'H310',stroke:'#d7e3e3',fill:'none'}));svg.append(e('text',{x:33,y:y(n)+3,'text-anchor':'end','font-size':10,fill:'#36525c'},n));}
  svg.append(e('rect',{x:45,y:23,width:9,height:9,fill:'#a65078'}),e('text',{x:58,y:31,'font-size':10,fill:'#36525c'},'30 s'),e('rect',{x:105,y:23,width:9,height:9,fill:'#5a9091'}),e('text',{x:118,y:31,'font-size':10,fill:'#36525c'},'60 s'));
  for(const [i,r] of shown.entries()){const x=43+i*w+w/2;for(const [j,n] of [r.values[0].value,r.values[2].value].entries()){const X=x+(j-1)*bw;svg.append(e('rect',{x:X,y:y(n),width:bw-2,height:177-y(n),fill:j?'#5a9091':'#a65078'}));svg.append(e('text',{x:X+(bw-2)/2,y:y(n)-3,'text-anchor':'middle','font-size':9,fill:'#36525c'},n));}svg.append(e('text',{x,y:193,'text-anchor':'middle','font-size':9,fill:'#36525c'},(records.indexOf(r)+1)+(r.params.wash==='yes'?' W':' S')));}
  svg.append(e('text',{x:175,y:211,'font-size':10,'text-anchor':'middle',fill:'#36525c'},'Trial · W = washed, S = salt-only'));
  $('summary').textContent=records.length+' observations recorded. Compare paired 30 s and 60 s counts at the same salt concentration.';
  return;
 }
 const spec=graphSpecs[lab];
 if(spec){
  const samples=records.filter(spec.filter),svg=$('graph');svg.replaceChildren();svg.hidden=!samples.length;if(svg.hidden)return;
  const ns='http://www.w3.org/2000/svg',e=(tag,attrs,t)=>{const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(t!=null)n.textContent=t;return n;};
  const maxX=Math.max(1e-9,...samples.map(spec.x))*1.12,maxY=Math.max(1e-9,...samples.map(spec.y))*1.15;
  const x=v=>47+v/maxX*258,y=v=>177-v/maxY*140;
  svg.append(e('path',{d:'M47 31V177H305',stroke:'#61747a',fill:'none'}));
  for(let i=0;i<=4;i++){const a=maxX*i/4,b=maxY*i/4;svg.append(e('path',{d:'M47 '+y(b)+'H305',stroke:'#e1e9e8',fill:'none'}));svg.append(e('text',{x:42,y:y(b)+3,'text-anchor':'end','font-size':9,fill:'#36525c'},b.toPrecision(2)));svg.append(e('text',{x:x(a),y:191,'text-anchor':'middle','font-size':9,fill:'#36525c'},a.toPrecision(2)));}
  svg.append(e('text',{x:6,y:14,'font-size':10,fill:'#36525c'},spec.ylabel));svg.append(e('text',{x:176,y:211,'text-anchor':'middle','font-size':10,fill:'#36525c'},spec.xlabel));
  for(const row of samples)svg.append(e('circle',{cx:x(spec.x(row)),cy:y(spec.y(row)),r:4,fill:'#315f64'}));
  $('summary').textContent=records.length+' observations recorded. Graph shows '+samples.length+' matched observations for the current fixed condition.';
  return;
 }
 const data=records.filter(r=>typeof r.values[0].value==='number');const svg=$('graph');svg.hidden=!data.length||D.flower;svg.replaceChildren();if(svg.hidden)return;
 const ns='http://www.w3.org/2000/svg',el=(tag,a,t)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);if(t!=null)n.textContent=t;return n;};
 const shown=data.slice(-12),v=shown.map(r=>r.values[0].value),min=Math.min(0,...v),max=Math.max(0,...v),range=max-min||1,y=n=>174-(n-min)/range*137,w=264/shown.length;
 svg.append(el('path',{d:'M40 27V174H310 M40 '+y(0)+'H310',stroke:'#61747a',fill:'none'}));svg.append(el('text',{x:7,y:14,'font-size':10,fill:'#36525c'},shown[0].values[0].label+' ('+shown[0].values[0].unit+')'));
 shown.forEach((r,i)=>{const n=v[i],x=43+i*w,b=y(0),h=Math.abs(y(n)-b);svg.append(el('rect',{x,y:Math.min(b,y(n)),width:Math.max(2,w-5),height:Math.max(1,h),class:'bar'}));svg.append(el('text',{x:x+(w-5)/2,y:n>=0?Math.max(24,y(n)-4):Math.min(190,y(n)+12),'font-size':9,'text-anchor':'middle',fill:'#36525c'},n.toFixed(r.values[0].dp)));svg.append(el('text',{x:x+(w-5)/2,y:199,'font-size':9,'text-anchor':'middle',fill:'#36525c'},records.indexOf(r)+1));});svg.append(el('text',{x:175,y:215,'font-size':10,'text-anchor':'middle',fill:'#36525c'},'Observation number (last 12)'));
}
if(D.checkpoint){
 $('checkpointHint').onclick=()=>{if(state==='checkpoint')$('checkpointFeedback').textContent='The microscope shows '+D.checkpoint.count(params)+' plasmolysed cells out of 12.';};
 $('checkpointContinue').onclick=()=>{if(state!=='checkpoint')return;const expected=D.checkpoint.count(params);if(!M.wholeCount($('checkpointInput').value,expected)){$('checkpointFeedback').textContent='Count the separated purple protoplasts. Enter the correct whole number from 0 to 12.';return;}checkpointCount=Number($('checkpointInput').value);$('checkpointFeedback').textContent='';message(params.wash==='yes'?'Count saved. Fresh water wash started.':'Count saved. Continuing matched salt exposure.');resume();};
}
if(D.flower){$('reviewStage').onchange=()=>{if(['finished','recorded'].includes(state)){reviewStage=Number($('reviewStage').value);draw();}};}
$('setupNext').onclick=()=>selectTab('operate');$('start').onclick=()=>{if(D.flower){if(state!=='ready'&&state!=='running')return;state='running';advance(1);if(state!=='finished')render();}else if(state==='ready'){time=0;resume();}};
$('pause').onclick=()=>{if(state==='running'){cancel();state='paused';render();}else if(state==='paused')resume();};
$('advance').onclick=()=>{if(['running','paused'].includes(state))advance(Math.max(1,D.duration(params)/10));};
$('replay').onclick=()=>{if(!['running','paused','checkpoint','finished'].includes(state))return;cancel();time=0;checkpointCount=null;if(D.checkpoint){$('checkpointInput').value='';$('checkpointFeedback').textContent='';}inputs.length=0;$('measurementFields').replaceChildren();feedback('');resume();};
$('show').onclick=()=>{if(state!=='finished')return;$('answers').textContent='Expected reading: '+D.result(params).map(m=>m.label+' = '+fmt(m)).join('; ');$('answers').hidden=false;};
$('fill').onclick=()=>{if(state!=='finished')return;D.result(params).forEach((m,i)=>inputs[i].value=m.unavailable?'Not measured':typeof m.value==='number'?m.value.toFixed(m.dp):m.value);feedback('Readings entered. Check your calculation before recording.');};
$('record').onclick=()=>{if(state!=='finished')return;const a=D.result(params);for(let i=0;i<a.length;i++){const m=a[i],v=inputs[i].value;if(m.unavailable?false:m.options?v!==m.value:m.whole?!M.wholeCount(v,m.value):!M.equal(v,m.value,m.dp)){feedback((m.whole?(D.flower?'Enter the correct whole-number count. ':'Enter the correct whole-cell count from 0 to 12. '):'')+'Check '+m.label.toLowerCase()+'. '+D.formula+' Use Show expected reading if needed.');return;}}if(repeats(params)>=(D.flower?1:3))return;records.push({params:{...params},values:a,...(D.checkpoint?{checkpointCount}: {})});state='recorded';$('answers').hidden=true;message('Observation saved.');feedback('✓ Observation recorded.');render();};
$('next').onclick=()=>clear();$('remove').onclick=()=>{if(records.length&&!['running','paused','checkpoint','finished'].includes(state)){records.pop();clear();}};
$('reset').onclick=()=>{if(records.length&&!confirm('Clear all recorded observations?'))return;records=[];clear();};
$('showSetup').onclick=()=>{$('workspace').scrollIntoView({block:'start',behavior:'smooth'});selectTab('setup');};
$('formula').textContent=D.formula;$('hint').textContent=D.hint;$('conclusion').textContent=D.conclusion;$('limits').textContent=D.limits;$('operationNote').textContent=D.hint;
const headings=D.tableHeaders||D.result(readParams()).map(m=>m.label+(m.unit?' ('+m.unit+')':''));for(const heading of headings)$('headings').append(node('th',heading));
function size(){let h=window.visualViewport?.height||innerHeight;try{if(parent!==window)h=parent.visualViewport?.height||parent.innerHeight||h;}catch{}h=Math.max(330,Math.min(760,Math.floor(h-100)));$('workspace').style.setProperty('--lab-height',h+'px');$('workspace').style.setProperty('--art-height',Math.max(105,Math.min(255,Math.floor(h*.38)))+'px');}
window.addEventListener('resize',size);window.visualViewport?.addEventListener('resize',size);try{if(parent!==window)parent.visualViewport?.addEventListener('resize',size);}catch{}window.addEventListener('pagehide',()=>{cancel();try{if(parent!==window)parent.visualViewport?.removeEventListener('resize',size);}catch{}});
clear();size();
})();