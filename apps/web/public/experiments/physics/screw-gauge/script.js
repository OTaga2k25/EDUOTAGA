(function(){
'use strict';
const M=Micrometer,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',names={wire:'Wire diameter',sheet:'Sheet thickness'};
let sample,rows,gap,turns,pitchOK,zeroOK,calibrating,placed,recorded,trial;
const mode=()=>$('mode').value,dim=()=>M.dimension(sample,mode(),trial),fmt=n=>(n/100).toFixed(2);
function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
function say(text,kind=''){$('status').textContent=text;$('status').dataset.kind=kind;}
function feedback(text){$('feedback').textContent=text;$('feedback').className=text?'status':'';}
function touch(){return placed&&trial!==null&&gap===dim();}
function values(){return Object.fromEntries(['sleeve','division','observed','corrected'].map(id=>[id,$(id).value]));}
function clearInputs(){for(const id of ['sleeve','division','observed','corrected'])$(id).value='';feedback('');$('readingAnswer').hidden=true;updateCalc();}
function updateCalc(){const a=M.parse($('sleeve').value),b=M.parse($('division').value);$('calculation').textContent=Number.isFinite(a)&&Number.isInteger(b)&&b>=0&&b<50?'Your calculation: '+a.toFixed(2)+' + '+b+' × 0.01 = '+(a+b*.01).toFixed(2)+' mm; corrected = '+(a+b*.01).toFixed(2)+' − ('+fmt(sample.zero)+') = '+(a+b*.01-sample.zero/100).toFixed(2)+' mm.':'Observed = sleeve + division × 0.01 mm. Corrected = observed − signed zero error.';}
function reset(){sample=M.sample(Math.floor(Math.random()*4294967296));rows=[];gap=0;turns=0;pitchOK=false;zeroOK=false;calibrating=false;placed=false;recorded=false;trial=1;$('mode').value='wire';for(const id of ['pitch','lc','zero'])$(id).value='';$('pitchFeedback').textContent='';$('zeroHelp').hidden=true;clearInputs();say('Rotate one full turn to observe pitch.');render();}
function placement(){gap=0;calibrating=false;placed=false;recorded=false;trial=M.nextTrial(rows,mode());clearInputs();say(trial===null?'All three positions recorded. Choose the other specimen.':'Position the specimen for a fresh reading.');render();}
function setGap(n){if(!placed||recorded)return;gap=Math.max(dim(),Math.min(300,Math.round(n)));render();}
function scale(){
 const raw=M.indicated(sample,gap),p=M.split(raw),start=p.sleeve-100,spacing=72,x=v=>20+(v-start)/50*spacing;
 // Thimble edge follows actual fractional sleeve pitch.
 const edge=M.geometry(gap,raw).scaleEdge,s=$('scaleSleeve'),th=$('scaleThimble');s.replaceChildren();th.replaceChildren();
 for(let v=start;v<=p.sleeve;v+=50){const X=x(v),whole=v%100===0;s.append(el('line',{x1:X,y1:93,x2:X,y2:whole?59:121,stroke:'#304a5b','stroke-width':1.4}));s.append(el('text',{x:X,y:whole?50:139,fill:'#203744','font-size':11,'text-anchor':'middle'},(v/100).toFixed(1)));}
 $('sleeveBackground').setAttribute('width',edge-12);$('thimbleBackground').setAttribute('d','M'+(edge+26)+' 12H338V173H'+(edge+26)+'Z');$('scaleBevel').setAttribute('d','M'+edge+' 20L'+(edge+26)+' 12V173L'+edge+' 165Z');
 for(let i=-4;i<=4;i++){const y=93+i*15,d=(p.division+i+50)%50;th.append(el('line',{x1:edge,y1:y,x2:Math.min(337,edge+24),y2:y,stroke:'#304a5b','stroke-width':i===0?2:1.2}));th.append(el('text',{x:Math.min(326,edge+35),y:y+4,fill:'#203744','font-size':11},String(d)));}
 const copy=$('recordScale');if(touch()&&!recorded){copy.replaceChildren(...Array.from($('scale').children,c=>c.cloneNode(true)));for(const node of copy.querySelectorAll('[id]'))node.removeAttribute('id');}
}
function draw(){
 const g=M.geometry(gap,M.indicated(sample,gap)),shift=g.shift;$('moving').setAttribute('transform','translate('+shift+' 0)');
 const specimen=$('specimen');specimen.setAttribute('opacity',placed?'1':'0');specimen.setAttribute('width',placed?dim()*.12:0);specimen.setAttribute('rx',mode()==='wire'?Math.min(5,(dim()??0)*.06):.5);specimen.setAttribute('fill',mode()==='wire'?'#c68b52':'#a4b9c4');
 $('gapLine').setAttribute('d',gap?'M85 177H'+g.face:'');$('gapHint').textContent=gap?'Opening (magnified)':'Faces closed';
 $('spindleLeader').setAttribute('d','M'+(160+shift)+' 118V62H125');$('circularLeader').setAttribute('d','M'+(359+shift)+' 98V32H325');$('thimbleLeader').setAttribute('d','M'+(453+shift)+' 94V66H419');$('ratchetLeader').setAttribute('d','M'+(515+shift)+' 108V48H540');
 const marks=$('collarMarks');marks.replaceChildren();for(let i=-3;i<=3;i++){const y=130+i*7,d=(g.division+i+50)%50;marks.append(el('line',{x1:0,y1:y,x2:13,y2:y,stroke:'#415460','stroke-width':i===0?1.5:.8}));if(d%5===0)marks.append(el('text',{x:15,y:y+2.5,'font-size':6,fill:'#293e49'},String(d)));}
 $('modeLabel').textContent=!pitchOK?'Pitch demonstration':calibrating?'Zero check':names[mode()];$('trialLabel').textContent=!zeroOK?'Calibration':trial===null?'Complete':'Trial '+trial+' of 3';$('artHint').textContent=touch()?'Gentle contact achieved.':placed?'Adjust spindle to contact.':calibrating?'Faces closed.':'Schematic overview';scale();
}
function render(){
 $('turns').textContent=turns;$('travel').textContent=fmt(turns*M.PITCH)+' mm';$('turn').disabled=pitchOK||turns>=3;$('pitch').disabled=pitchOK;$('lc').disabled=pitchOK;$('checkPitch').disabled=pitchOK||turns===0;
 $('close').disabled=!pitchOK||zeroOK;$('zero').disabled=!calibrating||zeroOK;$('zeroHint').disabled=$('zero').disabled;$('noteZero').disabled=$('zero').disabled;$('mode').disabled=!zeroOK;
 $('insert').disabled=!zeroOK||placed||trial===null;$('gap').disabled=!placed||recorded;$('gap').value=gap;document.querySelectorAll('[data-step]').forEach(b=>b.disabled=!placed||recorded);$('ratchet').disabled=!placed||recorded;
 $('contactState').textContent=!zeroOK?'Complete zero calibration.':recorded?'Reading saved.':!placed?'Position the specimen.':touch()?'Gentle contact: read both scales.':'Move spindle toward the specimen without forcing.';
 const ready=zeroOK&&touch()&&!recorded;for(const id of ['sleeve','division','observed','corrected','showReading','calculate','record'])$(id).disabled=!ready;$('finish').hidden=!ready;$('readingHelp').hidden=!ready;
 $('recordState').textContent=ready?'Read both scales, calculate the observed value, then subtract zero error.':recorded?'✓ Measurement recorded. Move to the next position.':'Complete calibration and bring the faces into contact.';
 $('next').disabled=!recorded||M.nextTrial(rows,mode())===null;$('delete').disabled=!rows.length;
 const body=$('rows');body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [names[r.mode],r.trial,fmt(r.sleeve),r.division,fmt(r.observed),fmt(sample.zero),fmt(r.corrected)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
 const means=$('means');means.replaceChildren();for(const m of M.MODES){const d=document.createElement('div');d.className='mean';d.textContent=names[m]+' ('+rows.filter(r=>r.mode===m).length+'/3)';const b=document.createElement('b'),v=M.mean(rows,m);b.textContent=v===null?'—':v.toFixed(2)+' mm';d.append(b);means.append(d);}
 $('result').textContent=rows.length===6?'All six readings complete. Mean corrected wire diameter and sheet thickness are shown above. These are simulated measurements.':rows.length+' of 6 readings recorded.';draw();
}
$('turn').onclick=()=>{if(pitchOK||turns>=3)return;turns++;gap=turns*M.PITCH;say('Axial travel increased by 0.50 mm for one full turn.');render();};
$('checkPitch').onclick=()=>{if(!turns)return;if(!M.matches($('pitch').value,M.PITCH)||!M.matches($('lc').value,1)){$('pitchFeedback').textContent='Pitch = axial travel ÷ turns. Least count = pitch ÷ 50. Try again.';return;}pitchOK=true;$('pitchFeedback').textContent='Correct: pitch 0.50 mm; least count 0.01 mm.';say('Now close the empty measuring faces to find zero error.','good');render();};
$('close').onclick=()=>{if(!pitchOK||zeroOK)return;gap=0;calibrating=true;say('Faces closed. Read the signed zero error.','good');render();};
$('zeroHint').onclick=()=>{if(calibrating&&!zeroOK){$('zeroHelp').hidden=false;const p=M.split(sample.zero);$('zeroHelp').textContent='Sleeve '+fmt(p.sleeve)+' mm + circular division '+p.division+' × 0.01 mm = '+fmt(sample.zero)+' mm. This is the signed zero error.';}};
$('noteZero').onclick=()=>{if(!calibrating||zeroOK)return;if(!M.matches($('zero').value,sample.zero)){say('Check the signed indication at closed faces. Use Show zero hint if needed.','error');return;}zeroOK=true;$('zeroHelp').hidden=true;placement();say('Zero error '+fmt(sample.zero)+' mm; correction '+fmt(-sample.zero)+' mm.','good');};
$('mode').onchange=placement;$('insert').onclick=()=>{if(!zeroOK||placed||trial===null)return;placed=true;gap=Math.min(300,dim()+65);say('Specimen positioned. Turn spindle gently to contact.');render();};
$('gap').oninput=()=>setGap(Number($('gap').value));document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>setGap(gap+Number(b.dataset.step)));$('ratchet').onclick=()=>{if(placed&&!recorded){setGap(dim());say('Contact established. Read and calculate.','good');}};
$('goRecord').onclick=()=>$('recordSection').scrollIntoView({block:'start',behavior:'smooth'});
for(const id of ['sleeve','division','observed','corrected'])$(id).oninput=()=>{updateCalc();feedback('');};
$('showReading').onclick=()=>{if(!touch()||recorded)return;const p=M.split(M.indicated(sample,gap));$('readingAnswer').hidden=false;$('readingAnswer').textContent='Last sleeve graduation '+fmt(p.sleeve)+' mm; aligned circular division '+p.division+'. Now calculate observed and corrected values.';};
$('calculate').onclick=()=>{if(!touch()||recorded)return;const a=M.parse($('sleeve').value),b=M.parse($('division').value);if(!Number.isFinite(a)||a<0||!Number.isInteger(b)||b<0||b>=50){feedback('Enter a valid sleeve reading and circular division first.');return;}const v=a+b*.01;$('observed').value=v.toFixed(2);$('corrected').value=(v-sample.zero/100).toFixed(2);updateCalc();feedback('');};
$('record').onclick=()=>{if(!touch()||recorded||!zeroOK)return;const obs=M.indicated(sample,gap),p=M.split(obs),result=M.evaluate(values(),obs,sample.zero);if(result!=='ok'){feedback({sleeve:'Check the last sleeve mark before the thimble edge, including half-mm marks.',division:'Find the circular division aligned with the orange datum.',observed:'Observed = sleeve + circular division × 0.01 mm.',corrected:'Subtract the signed zero error from the observed reading.'}[result]);return;}if(rows.some(r=>r.mode===mode()&&r.trial===trial))return;rows.push({mode:mode(),trial,sleeve:p.sleeve,division:p.division,observed:obs,corrected:gap});recorded=true;feedback('✓ Recorded '+fmt(gap)+' mm. Choose the next position or specimen.');say('Measurement saved.','good');render();};
$('next').onclick=()=>{if(recorded)placement();};$('delete').onclick=()=>{if(!rows.length)return;rows.pop();placement();say('Last reading removed.');};$('reset').onclick=()=>{if(!rows.length||confirm('Clear readings and generate a new instrument?'))reset();};
for(let i=-7;i<=4;i++){const x=347+i*12;$('sleeveArt').append(el('line',{x1:x,y1:130,x2:x,y2:116,stroke:'#4b6473','stroke-width':1}));if(i>=0)$('sleeveArt').append(el('text',{x,y:112,'font-size':8,'text-anchor':'middle',fill:'#344954'},i));if(x+6<=399)$('sleeveArt').append(el('line',{x1:x+6,y1:130,x2:x+6,y2:140,stroke:'#4b6473','stroke-width':.8}));}reset();
})();