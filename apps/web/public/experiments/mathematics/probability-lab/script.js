(function(){
'use strict';
const M=window.ProbabilityLab,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const el={mode:$('mode'),event:$('event'),space:$('space'),favourable:$('favourable'),theory:$('theory'),newRun:$('newRun'),status:$('status'),modeName:$('modeName'),lastText:$('lastText'),outcome:$('outcome'),caption:$('caption'),bars:$('bars'),trials:$('trials'),hits:$('hits'),ratio:$('ratio'),progress:$('progress'),announce:$('announce'),recordState:$('recordState'),readN:$('readN'),readEvent:$('readEvent'),readP:$('readP'),favInput:$('favInput'),expInput:$('expInput'),useCounter:$('useCounter'),record:$('record'),feedback:$('feedback'),rows:$('rows'),del:$('delete'),gAxes:$('gAxes'),gBand:$('gBand'),gLine:$('gLine'),result:$('result'),reset:$('reset')};
const tries=[...document.querySelectorAll('[data-k]')];
let run=null,runNo=0,rows=[];

/* Uniform 32-bit integers from the browser's cryptographic generator. */
const rng=(()=>{const buf=new Uint32Array(1024);let i=buf.length;const fallback=M.seeded((Date.now()^0x9E3779B9)>>>0);
 return ()=>{if(!(window.crypto&&crypto.getRandomValues))return fallback();if(i>=buf.length){crypto.getRandomValues(buf);i=0;}return buf[i++];};})();

function svg(tag,attrs,parent,text){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n;}
function clear(n){while(n.firstChild)n.firstChild.remove();}
const fmt=x=>Number.isFinite(x)?x.toFixed(3):'—';
const modeId=()=>el.mode.value,eventId=()=>el.event.value;

function fillEvents(keep){const m=M.mode(modeId());clear(el.event);for(const e of m.events){const o=document.createElement('option');o.value=e.id;o.textContent=e.label;el.event.append(o);}if(keep&&m.events.some(e=>e.id===keep))el.event.value=keep;}
function describe(){
 const m=M.mode(modeId()),t=M.theoretical(modeId(),eventId()),fav=M.favourableOutcomes(modeId(),eventId());
 el.space.textContent=modeId()==='twoDice'?'36 ordered pairs (a, b), a and b from 1 to 6':'{ '+m.space.map(o=>o.label).join(', ')+' }';
 el.favourable.textContent='{ '+fav.join(', ')+' }';
 el.theory.textContent='n(S) = '+m.space.length+', n(E) = '+fav.length+'\nP(E) = '+fav.length+'/'+m.space.length+(t.text!==fav.length+'/'+m.space.length?' = '+t.text:'')+' ≈ '+t.value.toFixed(3);
 el.theory.style.whiteSpace='pre-line';el.modeName.textContent=m.label;
}
function newRun(message){run=M.createRun(modeId());runNo++;el.status.textContent=message||'New run '+runNo+' started. Perform trials with the buttons.';el.status.dataset.kind='';update(false);}

function drawOutcome(){
 const g=el.outcome;clear(g);const last=run.last,mid=190,cap=t=>{el.caption.textContent=t;};cap('');
 const face=(x,y,s,n)=>{svg('rect',{x,y,width:s,height:s,rx:s*.16,fill:'#f7f3ea',stroke:'#d9c79c','stroke-width':2},g);const q=s/4,pos={1:[[2,2]],2:[[1,1],[3,3]],3:[[1,1],[2,2],[3,3]],4:[[1,1],[3,1],[1,3],[3,3]],5:[[1,1],[3,1],[2,2],[1,3],[3,3]],6:[[1,1],[3,1],[1,2],[3,2],[1,3],[3,3]]}[n];for(const [a,b] of pos)svg('circle',{cx:x+a*q,cy:y+b*q,r:s*.085,fill:'#243441'},g);};
 if(!last){svg('text',{x:mid,y:80,'text-anchor':'middle',class:'sv'},g,'Press ×1 to perform the first trial');return;}
 if(run.mode==='coin'){const head=last.key==='H';svg('circle',{cx:mid,cy:72,r:54,fill:head?'#e7c66f':'#c9ced3',stroke:head?'#f6e3a6':'#e6eaed','stroke-width':4},g);svg('circle',{cx:mid,cy:72,r:44,fill:'none',stroke:head?'#b58a2f':'#8a949c','stroke-width':1.5},g);svg('text',{x:mid,y:86,'text-anchor':'middle','font-size':40,'font-weight':800,fill:'#3a2f1a'},g,head?'H':'T');cap(head?'Head':'Tail');}
 else if(run.mode==='die'){face(mid-50,22,100,last.face);cap('Face '+last.face);}
 else{face(mid-102,27,90,last.a);face(mid+12,27,90,last.b);cap(last.a+' + '+last.b+' = '+last.sum);}
}
function drawBars(){
 const g=el.bars;clear(g);g.setAttribute('class','bars');const m=M.mode(run.mode),cats=M.categoryProbabilities(run.mode),e=M.event(run.mode,eventId());
 const inE=c=>{const outs=m.space.filter(o=>m.categoryOf(o)===c.key);return outs.length>0&&outs.every(e.test);};
 const rel=cats.map(c=>run.n?run.counts[c.key]/run.n:0),top=Math.min(1,Math.ceil(Math.max(...rel,...cats.map(c=>c.value*1.6))*20)/20);
 const x0=34,x1=366,y0=330,h=145,w=(x1-x0)/cats.length;
 svg('line',{x1:x0,y1:y0,x2:x1,y2:y0,stroke:'#6f8798'},g);svg('line',{x1:x0,y1:y0-h,x2:x1,y2:y0-h,stroke:'#36536a','stroke-dasharray':'3 3'},g);
 svg('text',{x:x0-4,y:y0-h+4,'text-anchor':'end'},g,top.toFixed(2));svg('text',{x:x0-4,y:y0+4,'text-anchor':'end'},g,'0');
 svg('text',{x:x0,y:178},g,'Relative frequency of each '+(run.mode==='twoDice'?'sum':'outcome'));
 cats.forEach((c,i)=>{const x=x0+i*w,bh=h*rel[i]/top,bw=Math.max(6,w*.62),bx=x+(w-bw)/2,ty=y0-h*c.value/top;
  svg('rect',{x:bx,y:y0-bh,width:bw,height:bh,rx:2,fill:inE(c)?'#7cc4dd':'#4a6a82'},g);
  svg('line',{x1:bx-3,y1:ty,x2:bx+bw+3,y2:ty,stroke:'#f1cf89','stroke-width':2.5},g);
  svg('text',{x:x+w/2,y:y0+14,'text-anchor':'middle'},g,c.label);});
}
function drawGraph(){
 clear(el.gAxes);clear(el.gBand);clear(el.gLine);const p=M.theoretical(run.mode,eventId()).value;
 if(run.n<10){el.result.textContent='Perform at least 10 trials to see the graph.';el.result.dataset.kind='';return;}
 const X0=42,X1=345,Y0=205,Y1=15,N=Math.max(10,run.n),L=Math.log10(N),ymax=Math.min(1,Math.ceil(Math.max(2*p,p+M.spread(p,10))*10)/10);
 const X=i=>X0+(X1-X0)*Math.log10(i)/L,Y=v=>Y0-(Y0-Y1)*Math.min(v,ymax)/ymax;
 const defs=svg('defs',{},el.gAxes),clip=svg('clipPath',{id:'plotClip'},defs);svg('rect',{x:X0,y:Y1,width:X1-X0,height:Y0-Y1},clip);
 svg('line',{x1:X0,y1:Y0,x2:X1,y2:Y0,stroke:'#9aabb8'},el.gAxes);svg('line',{x1:X0,y1:Y0,x2:X0,y2:Y1,stroke:'#9aabb8'},el.gAxes);
 for(let t=1;t<=N;t*=10){svg('line',{x1:X(t),y1:Y0,x2:X(t),y2:Y0+4,stroke:'#9aabb8'},el.gAxes);svg('text',{x:X(t),y:Y0+15,'text-anchor':'middle'},el.gAxes,String(t));}
 for(const v of [0,ymax/2,ymax])svg('text',{x:X0-5,y:Y(v)+3,'text-anchor':'end'},el.gAxes,v.toFixed(2));
 svg('text',{x:(X0+X1)/2,y:240,'text-anchor':'middle'},el.gAxes,'Number of trials n (log scale)');
 svg('text',{x:10,y:(Y0+Y1)/2,'text-anchor':'middle',transform:'rotate(-90 10 '+(Y0+Y1)/2+')'},el.gAxes,'f ÷ n');
 const samples=[];for(let i=1;i<=run.n;i=i<100?i+1:Math.ceil(i*1.02))samples.push(i);if(samples[samples.length-1]!==run.n)samples.push(run.n);
 const up=samples.map(i=>X(i).toFixed(1)+','+Y(Math.min(1,p+M.spread(p,i))).toFixed(1)),lo=samples.slice().reverse().map(i=>X(i).toFixed(1)+','+Y(Math.max(0,p-M.spread(p,i))).toFixed(1));
 svg('polygon',{points:up.concat(lo).join(' '),fill:'#c9e2ee',opacity:.75,'clip-path':'url(#plotClip)'},el.gBand);
 svg('line',{x1:X0,y1:Y(p),x2:X1,y2:Y(p),stroke:'#c58f1c','stroke-width':1.6,'stroke-dasharray':'5 3'},el.gBand);
 const pLabel=svg('text',{x:X1-2,y:Y(p)+14,'text-anchor':'end',fill:'#7a5810',stroke:'#fff','stroke-width':3,'paint-order':'stroke','font-weight':700},el.gLine,'P(E) = '+M.theoretical(run.mode,eventId()).text);
 const freq=M.runningFrequency(run,eventId());
 svg('polyline',{points:samples.map(i=>X(i).toFixed(1)+','+Y(freq[i-1]).toFixed(1)).join(' '),fill:'none',stroke:'#315b80','stroke-width':1.8,'clip-path':'url(#plotClip)'},el.gLine);
 el.gLine.append(pLabel);const clipped=samples.some(i=>freq[i-1]>ymax);if(clipped)svg('text',{x:X0+4,y:Y1+10,fill:'#60717e'},el.gAxes,'↑ early values above '+ymax.toFixed(2)+' are off the top');
 const o=M.observation(run,eventId()),inside=o.difference<=M.spread(p,run.n);
 el.result.textContent='After '+o.n+' trials, f ÷ n = '+fmt(o.experimental)+' and P(E) = '+o.theoreticalText+' ≈ '+fmt(o.theoretical)+'. The difference is '+fmt(o.difference)+(inside?', inside the typical band.':', outside the typical band. That happens now and then by chance; perform more trials and watch again.');
 el.result.dataset.kind=inside?'good':'';
}
function update(spin){
 const o=run.n?M.observation(run,eventId()):null;
 el.trials.textContent=run.n;el.hits.textContent=o?o.f:0;el.ratio.textContent=o?fmt(o.experimental):'—';el.progress.value=run.n;
 el.lastText.textContent=run.last?'Last: '+(run.mode==='coin'?run.last.label:run.mode==='die'?run.last.face:run.last.label+', sum '+run.last.sum):'No trials yet';
 for(const b of tries)b.disabled=run.n>=M.MAX_TRIALS;
 drawOutcome();drawBars();drawGraph();
 if(spin&&!matchMedia('(prefers-reduced-motion: reduce)').matches){el.outcome.classList.remove('spin');void el.outcome.getBoundingClientRect();el.outcome.classList.add('spin');}
 el.readN.textContent=run.n;el.readEvent.textContent=M.event(run.mode,eventId()).label;el.readP.textContent=M.theoretical(run.mode,eventId()).text;
 el.recordState.textContent=run.n?'Run '+runNo+': '+run.n+' trials. Enter f and f ÷ n for the event, then record.':'Perform some trials first.';el.recordState.dataset.kind=run.n?'good':'';
 el.record.disabled=!run.n;el.useCounter.disabled=!run.n;
}
function perform(k){const done=M.roll(run,rng,k);if(!done){el.status.textContent='This run has reached '+M.MAX_TRIALS+' trials. Start a new run to continue.';return;}
 el.status.textContent=done===1?'One '+M.mode(run.mode).noun+' performed.':done+' '+M.mode(run.mode).noun+'s performed.';el.status.dataset.kind='';
 if(done===1)el.announce.textContent='Outcome: '+el.lastText.textContent.replace('Last: ','');
 update(done===1);}

function renderRows(){clear(el.rows);rows.forEach((r,i)=>{const tr=document.createElement('tr');for(const v of [i+1,r.mode,r.event,r.n,r.f,fmt(r.exp),r.ptext+' ≈ '+fmt(r.p),fmt(r.diff)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}el.rows.append(tr);});el.del.disabled=!rows.length;}
function recordObservation(){
 if(!run.n)return;const res=M.check(run,eventId(),{favourable:el.favInput.value,experimental:el.expInput.value});
 if(res==='favourable'){el.feedback.textContent='f must be the number of trials in which E happened. Check the counter, or recount the favourable outcomes.';return;}
 if(res==='experimental'){el.feedback.textContent='Check f ÷ n: divide '+el.favInput.value.trim()+' by '+run.n+' and give the answer to 3 decimal places (or as a fraction).';return;}
 if(rows.some(r=>r.runNo===runNo&&r.eventId===eventId()&&r.n===run.n)){el.feedback.textContent='This reading is already recorded. Perform more trials first.';return;}
 const o=M.observation(run,eventId());rows.push({runNo,eventId:eventId(),mode:M.mode(run.mode).label,event:M.event(run.mode,eventId()).label,n:o.n,f:o.f,exp:o.experimental,p:o.theoretical,ptext:o.theoreticalText,diff:o.difference});
 el.feedback.textContent='Recorded: n = '+o.n+', f = '+o.f+', f ÷ n = '+fmt(o.experimental)+'.';el.favInput.value='';el.expInput.value='';renderRows();
}

el.mode.addEventListener('change',()=>{fillEvents();describe();newRun('New run '+(runNo+1)+' started for “'+M.mode(modeId()).label+'”. Recorded observations are kept.');});
el.event.addEventListener('change',()=>{describe();update(false);el.status.textContent='Event changed. The '+run.n+' trials of this run are recounted for the new event.';});
el.newRun.addEventListener('click',()=>newRun());
for(const b of tries)b.addEventListener('click',()=>perform(Number(b.dataset.k)));
el.useCounter.addEventListener('click',()=>{el.favInput.value=String(M.favourableCount(run,eventId()));el.expInput.focus();});
el.record.addEventListener('click',recordObservation);
el.del.addEventListener('click',()=>{rows.pop();renderRows();el.feedback.textContent='Most recent observation deleted.';});
el.reset.addEventListener('click',()=>{rows=[];renderRows();el.feedback.textContent='';el.mode.value='coin';fillEvents();describe();runNo=0;newRun('Observations cleared. New run 1 started.');});

fillEvents();describe();newRun('Choose an experiment and an event, then perform trials.');renderRows();
})();
