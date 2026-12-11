(function(){
  'use strict';
  const M=Redox,$=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
  const prep=['rinse','fill','bubble','pipette','acid','warm'];
  const labels=['Rinse glassware correctly','Fill burette with KMnO₄','Clear air from the jet','Pipette oxalic acid','Add dilute H₂SO₄','Warm to 55 °C'];
  const fmt=t=>(t/M.TICKS).toFixed(2);
  let sample,rows,trial,stage,reading,initial,added,swirled,recorded,swirling,token=0;
  let message='',kind='';
  function say(t,k=''){message=t;kind=k;$('status').textContent=t;$('status').dataset.kind=k;}
  function clearCalc(){['molarity','normality','strength'].forEach(id=>$(id).value='');$('calcFeedback').textContent='';$('answer').hidden=true;}
  function freshTrial(){
    token++;stage=0;reading=0;initial=null;added=0;swirled=true;recorded=false;swirling=false;trial=rows.length?Math.max(...rows.map(r=>r.trial))+1:1;
    $('initial').value='';$('final').value='';say('Start by rinsing the glassware.');render();
  }
  function newSample(){sample=M.newSample(Math.floor(Math.random()*4294967296));rows=[];clearCalc();freshTrial();}
  function node(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
  function fullTicks(){
    const g=$('fullTicks');for(let i=0;i<=50;i++){const y=23+i*3.48;g.append(node('line',{x1:133,y1:y,x2:i%10===0?145:139,y2:y,stroke:'#c0d4e7','stroke-width':.7}));if(i%10===0)g.append(node('text',{x:148,y:y+3,class:'sv-small'},String(i)));}
  }
  function draw(){
    const filled=stage>=2,y=23+reading/M.CAPACITY*174;
    const bl=$('buretteLiquid');bl.setAttribute('y',y);bl.setAttribute('height',Math.max(0,197-y));bl.setAttribute('opacity',filled?'.95':'0');
    $('airBubble').setAttribute('opacity',stage===2?'1':'0');
    const g=$('zoomTicks');g.replaceChildren();
    const center=Math.max(5,Math.min(995,Math.round(reading/2)*2)),top=center-5,bottom=center+5;
    // 0.1 mL minor marks (2 ticks); 0.05 mL is halfway between marks.
    const yy=t=>70+(t-top)*17.4;
    for(let t=top;t<=bottom;t++){if(t<0||t>1000||t%2!==0)continue;const Y=yy(t);g.append(node('line',{x1:267,y1:Y,x2:t%10===0?285:278,y2:Y,stroke:'#c9d9e9','stroke-width':1}));g.append(node('text',{x:288,y:Y+3,class:'sv-small'},(t/20).toFixed(1)));}
    const Y=yy(reading),liquid=$('zoomLiquid');liquid.setAttribute('d',filled?'M225 '+Y+' Q245 '+(Y+8)+' 266 '+Y+' V243 H225 Z':'');liquid.setAttribute('opacity',filled?'.95':'0');
    $('eyeLine').setAttribute('d',filled?'M211 '+Y+' H274':'');
    const result=M.endpoint(sample,added),visible=stage>=4,unstable=added>0&&!swirled;
    const fl=$('flaskLiquid');fl.setAttribute('opacity',visible?'.94':'0');fl.setAttribute('y',Math.max(303,345-added/40));fl.setAttribute('height',80);fl.setAttribute('fill',unstable?'#b46cc9':result==='endpoint'?'#f5c7d8':result==='overshoot'?'#cc3679':'#edf4f3');
    $('temp').textContent=stage>=6?'55 °C': '25 °C';
    $('appearance').textContent=!visible?'Empty':unstable?'Mixing needed':result==='endpoint'?'Faint pink':result==='overshoot'?'Deep pink':'Colourless';
  }
  function render(){
    prep.forEach((id,i)=>{const b=$(id);b.disabled=stage!==i||recorded;b.classList.toggle('done',stage>i);b.textContent=(stage>i?'✓ ':i+1+'. ')+labels[i];});
    $('trialLabel').textContent='Trial '+trial+' · '+(rows.some(r=>r.kind==='rough')?'Accurate':'Rough');
    $('initial').disabled=stage<6||initial!==null||recorded;$('noteInitial').disabled=$('initial').disabled;
    $('initialNote').textContent=initial===null?'':'Noted: '+fmt(initial)+' mL';
    document.querySelectorAll('[data-add]').forEach(b=>b.disabled=initial===null||recorded||swirling||reading+Number(b.dataset.add)>M.CAPACITY);
    $('swirl').disabled=initial===null||added===0||swirled||swirling||recorded;
    $('final').disabled=initial===null||!swirled||added===0||recorded||swirling;
    $('record').disabled=$('final').disabled;
    $('nextTrial').disabled=stage===0||swirling;
    $('endpointHint').textContent=initial===null?'Complete preparation and note the upper meniscus.':recorded?'Trial recorded. Prepare a new aliquot.':swirling?'Swirling and waiting…':!swirled?'Swirl and wait to see whether the colour persists.':added===0?'Begin adding titrant.':M.endpoint(sample,added)==='before'?'Colourless after mixing. Continue titrating.':M.endpoint(sample,added)==='endpoint'?'Faint pink persists — stop and record.':'Deep pink: overshot. Record as excluded or repeat.';
    const body=$('rows');body.replaceChildren();for(const r of rows){const tr=document.createElement('tr');for(const v of [r.trial+' · '+r.kind,fmt(r.initial),fmt(r.final),fmt(r.titre),r.outcome==='endpoint'?'Faint pink':r.outcome==='overshoot'?'Overshot · excluded':'Incomplete']){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
    const c=M.concordant(rows);$('concordance').textContent=c?'Concordant trials '+c.trials.join(' & ')+' · mean '+c.volume.toFixed(3)+' mL':rows.some(r=>r.kind==='rough')?'Repeat with accurate trials. Two accepted titres must agree within 0.10 mL.':'Record the rough trial first.';
    $('concordance').classList.toggle('good',!!c);$('check').disabled=!c;$('reveal').disabled=!c;$('deleteRow').disabled=!rows.length||swirling;
    $('conclusion').textContent=c?'Concordant titre obtained. Use it to estimate molarity, normality and strength. The colour endpoint is slightly beyond equivalence.':'Complete the rough and two concordant accurate trials to determine the unknown concentration.';
    draw();
  }
  prep.forEach((id,i)=>$(id).addEventListener('click',()=>{
    if(stage!==i||recorded)return;stage++;
    if(id==='fill')reading=2+Math.floor(Math.random()*21);
    if(id==='bubble')reading+=6;
    say(['Glassware conditioned: burette with KMnO₄, pipette with oxalic acid, flask with water.','Burette filled. Remove the trapped air before measuring.','Jet is filled; no trapped air.','20.00 mL standard oxalic acid transferred.','Acidified with sufficient dilute sulfuric acid.','Mixture warmed to 55 °C. Read the initial upper meniscus.'][i],'good');render();
  }));
  $('noteInitial').addEventListener('click',()=>{if(stage!==6||initial!==null)return;if(!M.readingCorrect($('initial').value,reading)){say('Read the upper meniscus carefully. Estimate halfway between the 0.1 mL marks if needed.','error');return;}initial=reading;say('Initial reading noted. Begin titration.','good');render();});
  document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>{const n=Number(b.dataset.add);if(initial===null||recorded||swirling||reading+n>M.CAPACITY)return;reading+=n;added+=n;swirled=false;clearCalc();say('Permanganate added. Swirl to see the final colour.');const d=$('drop');if(d.animate)d.animate([{opacity:1,transform:'translateY(0px)'},{opacity:0,transform:'translateY(80px)'}],{duration:340});render();}));
  $('swirl').addEventListener('click',()=>{if(swirling||swirled||!added||recorded)return;swirling=true;const own=++token;say('Swirling the mixture and simulating the persistence check.');render();setTimeout(()=>{if(own!==token)return;swirling=false;swirled=true;const e=M.endpoint(sample,added);say(e==='before'?'Colour disappears after mixing. Continue adding carefully.':e==='endpoint'?'Faint pink persists for the simulated 30 seconds. Record the final reading.':'Deep pink persists: too much permanganate. Repeat for an accurate trial.',e==='endpoint'?'good':e==='overshoot'?'warn':'');render();},650);});
  $('record').addEventListener('click',()=>{if(recorded||initial===null||!swirled||swirling||!added)return;const outcome=M.endpoint(sample,added);if(outcome==='before'){say('Endpoint has not been reached. Continue titration.','error');return;}if(!M.readingCorrect($('final').value,reading)){say('Final reading does not match the upper meniscus. Read the scale again.','error');return;}rows.push({trial,kind:rows.some(r=>r.kind==='rough')?'accurate':'rough',initial,final:reading,titre:added,outcome});recorded=true;clearCalc();say(outcome==='endpoint'?'Trial recorded. Prepare the next trial.':'Overshot trial recorded but excluded from the mean.','good');render();});
  $('nextTrial').addEventListener('click',()=>{if(!recorded&&stage>0&&!confirm('Discard this unfinished trial?'))return;freshTrial();});
  $('deleteRow').addEventListener('click',()=>{if(!rows.length)return;rows.pop();clearCalc();freshTrial();say('Last recorded trial deleted.','warn');});
  $('newSample').addEventListener('click',()=>{if((rows.length||stage>0)&&!confirm('Clear all readings and generate a new unknown?'))return;newSample();});
  $('check').addEventListener('click',()=>{const c=M.concordant(rows);if(!c)return;const a=M.calculate(c.volume),checks=[M.calcCorrect($('molarity').value,a.molarity,.00006),M.calcCorrect($('normality').value,a.normality,.00015),M.calcCorrect($('strength').value,a.strength,.011)];$('calcFeedback').textContent=checks.every(Boolean)?'Correct! All three calculated values agree with your observed titre.':'Check: '+['molarity','normality','strength'].map((s,i)=>s+(checks[i]?' ✓':' — revise')).join('; ');});
  $('reveal').addEventListener('click',()=>{const c=M.concordant(rows);if(!c)return;const a=M.calculate(c.volume);$('answer').hidden=false;$('answer').textContent='From your concordant mean '+c.volume.toFixed(3)+' mL: '+a.molarity.toFixed(4)+' M, '+a.normality.toFixed(4)+' N, '+a.strength.toFixed(2)+' g/L. Simulated true concentration: '+sample.molarity.toFixed(4)+' M.';});
  fullTicks();newSample();
})();
