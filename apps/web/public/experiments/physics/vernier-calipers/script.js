(function(){
'use strict';
const M=Vernier,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',names={external:'External diameter',internal:'Internal diameter',depth:'Depth'};
let sample,rows,gap,zeroChecked,placed,recorded,calibrating,trial;
const mode=()=>$('mode').value,dim=()=>M.dimension(sample,mode(),trial),fmt=t=>(t/10).toFixed(1);
function say(t,k=''){$('status').textContent=t;$('status').dataset.kind=k;}
function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
function clearInputs(){for(const id of ['msr','vsr','observed','corrected'])$(id).value='';$('feedback').textContent='';}
function reset(){sample=M.sample(Math.floor(Math.random()*4294967296));rows=[];gap=0;zeroChecked=false;placed=false;recorded=false;calibrating=true;trial=1;$('mode').value='external';$('zero').value='';clearInputs();say('Empty jaws closed. Read the signed zero error.');render();}
function newPlacement(){placed=false;recorded=false;calibrating=false;gap=0;trial=M.nextTrial(rows,mode());clearInputs();say(trial===null?'All three trials recorded. Choose another measurement.':'Position the specimen for a fresh measurement.');render();}
function touching(){return placed&&trial!==null&&gap===dim();}
function setGap(n){if(!placed||recorded)return;const d=dim();gap=Math.max(0,Math.min(M.MAX,Math.round(n)));if(mode()==='external')gap=Math.max(d,gap);else gap=Math.min(d,gap);render();}
function scale(){
 const ticks=M.indicated(sample,gap),parts=M.split(ticks),start=parts.main-2,x0=24,spacing=28,x=v=>x0+(v-start)*spacing;
 const main=$('mainScale'),ver=$('vernierScale');main.replaceChildren();ver.replaceChildren();
 for(let i=start;i<=start+12;i++){const X=x(i);if(X>377)continue;main.append(el('line',{x1:X,y1:85,x2:X,y2:54,stroke:'#344c5e','stroke-width':1.4}));main.append(el('text',{x:X,y:45,'text-anchor':'middle',fill:'#253b4a','font-size':11},String(i)));}
 const z=x(ticks/10);
 for(let j=0;j<=10;j++){const X=z+j*.9*spacing;ver.append(el('line',{x1:X,y1:89,x2:X,y2:120,stroke:'#344c5e','stroke-width':j===0?2:1.3}));ver.append(el('text',{x:X,y:139,'text-anchor':'middle',fill:'#253b4a','font-size':10},String(j)));}
 ver.append(el('path',{d:'M'+z+' 90 l-4 -8 h8 z',fill:'#a5572b'}));
}
function draw(){
 const offset=gap/10*3.2;$('slider').setAttribute('transform','translate('+offset+' 0)');
 $('externalArt').setAttribute('opacity',placed&&mode()==='external'?'1':'0');$('internalArt').setAttribute('opacity',placed&&mode()==='internal'?'1':'0');$('depthArt').setAttribute('opacity',placed&&mode()==='depth'?'1':'0');
 const w=(dim()??0)/10*3.2;$('solid').setAttribute('width',w);
 const outer=53+w+12;$('ring').setAttribute('d','M41 68H'+outer+'V119H41Z M53 77H'+(53+w)+'V110H53Z');
 const end=378,depthW=(dim()??0)/10*1.2;$('depthCup').setAttribute('d','M'+(end-depthW)+' 183V237H'+end+'V183');$('rod').setAttribute('d','M'+end+' 207H'+(end-gap/10*1.2)); // Schematic depth inset; scale carries true reading.
 $('overviewHint').textContent=calibrating?'Empty measuring faces closed.':placed?(touching()?'Measuring faces in contact.':'Adjust the opening until contact.'):'Position the specimen.';
 $('modeLabel').textContent=calibrating?'Zero check':names[mode()];$('trialLabel').textContent=calibrating?'Calibration':trial===null?'Complete':'Trial '+trial+' of 3';
 scale();
}
function render(){
 $('close').disabled=placed&&!recorded;$('zero').disabled=!calibrating||zeroChecked;$('noteZero').disabled=$('zero').disabled;$('mode').disabled=!zeroChecked;
 $('insert').disabled=!zeroChecked||placed||trial===null;$('gap').disabled=!placed||recorded;$('gap').value=gap;$('motion').textContent=placed?'(adjust without forcing)':'';
 document.querySelectorAll('[data-step]').forEach(b=>b.disabled=!placed||recorded);
 $('contact').disabled=!placed||recorded;$('contactState').textContent=!zeroChecked?'Calibrate first.':calibrating?'Select a measurement and position the specimen.':recorded?'Reading recorded.':!placed?'Position a specimen.':touching()?'Contact achieved — read both scales.':mode()==='external'?'Close external jaws gently.':mode()==='internal'?'Expand internal jaws to touch the cavity.':'Extend depth rod to touch the bottom.';
 for(const id of ['msr','vsr','observed','corrected','record'])$(id).disabled=!zeroChecked||!touching()||recorded;$('next').disabled=!recorded||M.nextTrial(rows,mode())===null;$('delete').disabled=!rows.length;
 const body=$('rows');body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [names[r.mode],r.trial,r.main,r.coincidence,fmt(r.observed),fmt(sample.zero),fmt(r.corrected)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
 const means=$('means');means.replaceChildren();for(const m of M.MODES){const d=document.createElement('div');d.className='mean';d.textContent=names[m]+' ('+rows.filter(r=>r.mode===m).length+'/3)';const b=document.createElement('b'),v=M.mean(rows,m);b.textContent=v===null?'—':v.toFixed(1)+' mm';d.append(b);means.append(d);}
 $('result').textContent=rows.length===9?'Nine readings complete. Corrected means are shown above. In this ideal model, repeated placements give the same dimension.':rows.length+' of 9 readings recorded.';draw();
}
$('close').onclick=()=>{if(placed&&!recorded)return;gap=0;placed=false;calibrating=true;recorded=false;zeroChecked=false;$('zero').value='';clearInputs();say('Read signed zero error. When vernier zero is left of main zero, the error is negative.');render();};
$('noteZero').onclick=()=>{if(!calibrating||zeroChecked)return;if(!M.matches($('zero').value,sample.zero)){say('Inspect the scale again. Positive error is to the right of main zero, negative to the left.','error');return;}zeroChecked=true;calibrating=false;newPlacement();say('Zero error '+fmt(sample.zero)+' mm; correction '+fmt(-sample.zero)+' mm. Choose your measurement.','good');render();};
$('mode').onchange=newPlacement;
$('insert').onclick=()=>{if(!zeroChecked||placed||trial===null)return;placed=true;gap=mode()==='external'?Math.min(M.MAX,dim()+60):0;say('Specimen positioned. Adjust the measuring faces to contact.');render();};
$('gap').oninput=()=>setGap(Number($('gap').value));document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>setGap(gap+Number(b.dataset.step)));
$('contact').onclick=()=>{if(placed&&!recorded){setGap(dim());say('Contact established. Read the scale and apply zero correction.','good');}};
$('record').onclick=()=>{if(!touching()||recorded||!zeroChecked)return;const observed=M.indicated(sample,gap),p=M.split(observed),main=M.decimal($('msr').value),vsr=M.decimal($('vsr').value);if(main!==p.main||vsr!==p.coincidence){$('feedback').textContent='Find the whole main-scale mm just left of vernier zero and the coinciding vernier division (0–9).';return;}if(!M.matches($('observed').value,observed)||!M.matches($('corrected').value,M.corrected(main,vsr,sample.zero))){$('feedback').textContent='Observed = MSR + VSR × 0.1 mm. Corrected = observed − signed zero error.';return;}if(rows.some(r=>r.mode===mode()&&r.trial===trial))return;rows.push({mode:mode(),trial,main,coincidence:vsr,observed,corrected:gap});recorded=true;$('feedback').textContent='Measurement recorded. Repeat or select another measurement.';say('Corrected reading saved.','good');render();};
$('next').onclick=()=>{if(recorded)newPlacement();};$('delete').onclick=()=>{if(!rows.length)return;rows.pop();if(zeroChecked)newPlacement();else render();say('Last observation removed.');};
$('reset').onclick=()=>{if(!rows.length||confirm('Clear readings and generate a new instrument?'))reset();};
for(let i=0;i<=80;i++){const x=40+i*4;$('overviewTicks').append(el('line',{x1:x,y1:133,x2:x,y2:i%10===0?145:139,stroke:'#4b626e','stroke-width':.8}));if(i%10===0)$('overviewTicks').append(el('text',{x,y:157,'text-anchor':'middle',fill:'#263c48','font-size':8},String(i)));}
for(let i=0;i<=10;i++)$('smallTicks').append(el('line',{x1:53+i*3.6,y1:153,x2:53+i*3.6,y2:162,stroke:'#435c6a','stroke-width':.8}));reset();
})();