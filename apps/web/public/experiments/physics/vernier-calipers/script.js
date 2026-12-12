(function(){
'use strict';
const M=Vernier,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',names={external:'External diameter',internal:'Internal diameter',depth:'Depth'};
let sample,rows,gap,zeroChecked,placed,recorded,calibrating,trial;
const mode=()=>$('mode').value,dim=()=>M.dimension(sample,mode(),trial),fmt=t=>(t/10).toFixed(1);
function say(t,k=''){$('status').textContent=t;$('status').dataset.kind=k;}
function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
function clearInputs(){for(const id of ['msr','vsr','observed','corrected'])$(id).value='';$('feedback').textContent='';$('readingAnswer').hidden=true;$('zeroGuide').hidden=true;updateCalc();}
function reset(){sample=M.sample(Math.floor(Math.random()*4294967296));rows=[];gap=0;zeroChecked=false;placed=false;recorded=false;calibrating=true;trial=1;$('mode').value='external';$('zero').value='';clearInputs();say('Empty jaws closed. Read the signed zero error.');render();}
function newPlacement(){placed=false;recorded=false;calibrating=false;gap=0;trial=M.nextTrial(rows,mode());clearInputs();say(trial===null?'All three trials recorded. Choose another measurement.':'Position the specimen for a fresh measurement.');render();}
function touching(){return placed&&trial!==null&&gap===dim();}
function setGap(n){if(!placed||recorded)return;const value=M.limitGap(n,mode(),dim());if(value===null)return;gap=value;clearInputs();render();}
function scale(){
 const ticks=M.indicated(sample,gap),parts=M.split(ticks),start=parts.main-2,x0=24,spacing=28,x=v=>x0+(v-start)*spacing;
 const main=$('mainScale'),ver=$('vernierScale');main.replaceChildren();ver.replaceChildren();
 for(let i=start;i<=start+12;i++){const X=x(i);if(X>377)continue;main.append(el('line',{x1:X,y1:85,x2:X,y2:54,stroke:'#344c5e','stroke-width':1.4}));main.append(el('text',{x:X,y:45,'text-anchor':'middle',fill:'#253b4a','font-size':11},String(i)));}
 const z=x(ticks/10);
 for(let j=0;j<=10;j++){const X=z+j*.9*spacing;ver.append(el('line',{x1:X,y1:89,x2:X,y2:120,stroke:'#344c5e','stroke-width':j===0?2:1.3}));ver.append(el('text',{x:X,y:139,'text-anchor':'middle',fill:'#253b4a','font-size':10},String(j)));}
 ver.append(el('path',{d:'M'+z+' 90 l-4 -8 h8 z',fill:'#a5572b'}));
}
function draw(){
 const g=M.geometry(sample,gap,mode(),dim()),x=g.fixedFace,m=g.movingFace,w=g.innerWidth;
 $('instrument').setAttribute('viewBox','0 0 '+g.viewWidth+' 280');
 $('slider').setAttribute('transform','translate('+g.opening+' 0)');
 // External faces never cross. Knife-edge internal jaws meet at zero;
 // their schematic blade thickness is reduced near closure to keep tips distinct.
 $('fixedInside').setAttribute('d','M80 104L80 80L100 64V42L'+(100+w)+' 64L100 104Z');
 $('movingInside').setAttribute('d','M120 104L120 80L100 64V42L'+(100-w)+' 64L100 104Z');
 const ext=placed&&mode()==='external',inside=placed&&mode()==='internal',depth=placed&&mode()==='depth';
 $('externalArt').setAttribute('opacity',ext?'1':'0');$('internalArt').setAttribute('opacity',inside?'1':'0');$('depthArt').setAttribute('opacity',depth?'1':'0');
 $('solid').setAttribute('width',g.size);$('solidHighlight').setAttribute('d','M'+(x+2)+' 181H'+Math.max(x+2,g.externalEnd-2));
 // A sectioned hollow cylinder: fixed inner wall at x=100, right inner wall at the true diameter.
 $('ring').setAttribute('d','M'+(x-12)+' 31H'+x+'V64H'+(x-12)+'Z M'+g.internalEnd+' 31H'+(g.internalEnd+12)+'V64H'+g.internalEnd+'Z');
 // Depth rod moves to the right from the stationary beam end and reaches the cavity bottom at contact.
 const d=g.depthReference,b=g.depthBottom;
 $('depthCup').setAttribute('d','M'+d+' 85H'+(b+8)+'V162H'+d+'V154H'+b+'V93H'+d+'Z');
 $('rod').setAttribute('d','M'+d+' 124H'+g.depthTip);
 $('depthDatum').setAttribute('d','M'+d+' 84V165');
 $('depthLabel').setAttribute('opacity',depth?'1':'0');
 $('jawLeader').setAttribute('d','M'+(m+12)+' 202L'+(m+24)+' 232H'+(m+49));$('jawLabel').setAttribute('x',m+28);
 const main=$('overviewTicks'),ver=$('smallTicks');main.replaceChildren();ver.replaceChildren();
 for(let i=-1;i<=105;i++){const X=g.mainZero+i*g.mainSpacing;if(X<67||X>417)continue;main.append(el('line',{x1:X,y1:135,x2:X,y2:i%10===0?114:i%5===0?120:127,stroke:'#3b5361','stroke-width':.7}));if(i>=0&&i%10===0)main.append(el('text',{x:X,y:111,'text-anchor':'middle',fill:'#263c48','font-size':8},String(i)));}
 for(let i=0;i<=10;i++){const X=x+i*g.vernierSpacing;ver.append(el('line',{x1:X,y1:137,x2:X,y2:i%5===0?151:146,stroke:'#435c6a','stroke-width':.8}));if(i%5===0)ver.append(el('text',{x:X,y:157,'text-anchor':'middle',fill:'#263c48','font-size':7},String(i)));}
 $('overviewHint').textContent=calibrating?'Empty measuring faces closed.':placed?(touching()?'Measuring faces in contact.':'Adjust until the measuring faces touch.'):'Position the specimen.';
 $('modeLabel').textContent=calibrating?'Zero check':names[mode()];$('trialLabel').textContent=calibrating?'Calibration':trial===null?'Complete':'Trial '+trial+' of 3';
 scale();
}
function updateCalc(){const main=M.decimal($('msr').value),vsr=M.decimal($('vsr').value);$('calcGuide').textContent=Number.isInteger(main)&&Number.isInteger(vsr)&&vsr>=0&&vsr<=9?'Observed = '+main+' + '+vsr+' × 0.1 = '+(main+vsr/10).toFixed(1)+' mm; corrected = '+(main+vsr/10).toFixed(1)+' − ('+fmt(sample.zero)+') = '+fmt(M.corrected(main,vsr,sample.zero))+' mm.':'Observed = MSR + VSR × 0.1 mm; corrected = observed − signed zero error.';}
function render(){
 $('close').disabled=placed&&!recorded;$('zero').disabled=!calibrating||zeroChecked;$('noteZero').disabled=$('zero').disabled;$('mode').disabled=!zeroChecked;
 $('insert').disabled=!zeroChecked||placed||trial===null;$('gap').disabled=!placed||recorded;$('gap').value=gap;$('motion').textContent=placed?'(adjust without forcing)':'';
 document.querySelectorAll('[data-step]').forEach(b=>b.disabled=!placed||recorded);
 $('contact').disabled=!placed||recorded;$('contactState').textContent=!zeroChecked?'Calibrate first.':calibrating?'Select a measurement and position the specimen.':recorded?'Reading recorded.':!placed?'Position a specimen.':touching()?'Contact achieved — read both scales.':mode()==='external'?'Close external jaws gently.':mode()==='internal'?'Expand internal jaws to touch the cavity.':'Extend depth rod to touch the bottom.';
 const ready=zeroChecked&&touching()&&!recorded;for(const id of ['msr','vsr','observed','corrected','record','showReading','calculate'])$(id).disabled=!ready;$('goRecord').hidden=!ready;$('zeroHint').disabled=!calibrating||zeroChecked;$('recordState').textContent=ready?'Read the enlarged scale, then subtract the signed zero error.':recorded?'Measurement recorded. Select the next placement.':'Calibrate and make contact before recording.';$('next').disabled=!recorded||M.nextTrial(rows,mode())===null;$('delete').disabled=!rows.length;
 const body=$('rows');body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [names[r.mode],r.trial,r.main,r.coincidence,fmt(r.observed),fmt(sample.zero),fmt(r.corrected)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
 const means=$('means');means.replaceChildren();for(const m of M.MODES){const d=document.createElement('div');d.className='mean';d.textContent=names[m]+' ('+rows.filter(r=>r.mode===m).length+'/3)';const b=document.createElement('b'),v=M.mean(rows,m);b.textContent=v===null?'—':v.toFixed(1)+' mm';d.append(b);means.append(d);}
 $('result').textContent=rows.length===9?'Nine readings complete. Corrected means are shown above. In this ideal model, repeated placements give the same dimension.':rows.length+' of 9 readings recorded.';draw();
}
$('close').onclick=()=>{if(placed&&!recorded)return;gap=0;placed=false;calibrating=true;recorded=false;zeroChecked=false;$('zero').value='';clearInputs();say('Read signed zero error. When vernier zero is left of main zero, the error is negative.');render();};
$('noteZero').onclick=()=>{if(!calibrating||zeroChecked)return;if(!M.matches($('zero').value,sample.zero)){say('Inspect the scale again. Positive error is to the right of main zero, negative to the left.','error');return;}zeroChecked=true;calibrating=false;newPlacement();say('Zero error '+fmt(sample.zero)+' mm; correction '+fmt(-sample.zero)+' mm. Choose your measurement.','good');render();};
$('zeroHint').onclick=()=>{if(!calibrating||zeroChecked)return;const p=M.split(sample.zero);$('zeroGuide').hidden=false;$('zeroGuide').textContent='MSR '+p.main+' mm + '+p.coincidence+' × 0.1 mm = '+fmt(sample.zero)+' mm. Record this signed error; the correction is '+fmt(-sample.zero)+' mm.';};
$('goRecord').onclick=()=>$('recordSection').scrollIntoView({block:'start',behavior:'smooth'});
for(const id of ['msr','vsr','observed','corrected'])$(id).oninput=()=>{updateCalc();$('feedback').textContent='';};
$('showReading').onclick=()=>{if(!touching()||recorded)return;const p=M.split(M.indicated(sample,gap));$('readingAnswer').hidden=false;$('readingAnswer').textContent='Main scale: '+p.main+' mm; coinciding vernier division: '+p.coincidence+'. Calculate observed and corrected readings.';};
$('calculate').onclick=()=>{if(!touching()||recorded)return;const a=M.decimal($('msr').value),b=M.decimal($('vsr').value),c=M.corrected(a,b,sample.zero);if(c===null){$('feedback').textContent='Enter a whole main-scale reading and a vernier division from 0 to 9.';return;}$('observed').value=fmt(a*10+b);$('corrected').value=fmt(c);updateCalc();$('feedback').textContent='';};
$('mode').onchange=newPlacement;
$('insert').onclick=()=>{if(!zeroChecked||placed||trial===null)return;placed=true;gap=mode()==='external'?Math.min(M.MAX,dim()+60):0;say('Specimen positioned. Adjust the measuring faces to contact.');render();};
$('gap').oninput=()=>setGap(Number($('gap').value));document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>setGap(gap+Number(b.dataset.step)));
$('contact').onclick=()=>{if(placed&&!recorded){setGap(dim());say('Contact established. Read the scale and apply zero correction.','good');}};
$('record').onclick=()=>{if(!touching()||recorded||!zeroChecked)return;const observed=M.indicated(sample,gap),p=M.split(observed),main=M.decimal($('msr').value),vsr=M.decimal($('vsr').value);if(main!==p.main||vsr!==p.coincidence){$('feedback').textContent='Find the whole main-scale mm just left of vernier zero and the coinciding vernier division (0–9).';return;}if(!M.matches($('observed').value,observed)||!M.matches($('corrected').value,M.corrected(main,vsr,sample.zero))){$('feedback').textContent='Observed = MSR + VSR × 0.1 mm. Corrected = observed − signed zero error.';return;}if(rows.some(r=>r.mode===mode()&&r.trial===trial))return;rows.push({mode:mode(),trial,main,coincidence:vsr,observed,corrected:gap});recorded=true;$('feedback').textContent='Measurement recorded. Repeat or select another measurement.';say('Corrected reading saved.','good');render();};
$('next').onclick=()=>{if(recorded)newPlacement();};$('delete').onclick=()=>{if(!rows.length)return;rows.pop();if(zeroChecked)newPlacement();else render();say('Last observation removed.');};
$('reset').onclick=()=>{if(!rows.length||confirm('Clear readings and generate a new instrument?'))reset();};
reset();
})();