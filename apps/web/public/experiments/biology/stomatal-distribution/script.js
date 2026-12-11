(function(){
'use strict';
const M=Stomata,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',steps=['peel','mount','cover','insert'];
const labels=steps.map(id=>$(id).textContent.replace(/^\d+\. /,'')),notes=['Thin epidermal peel removed.','Peel mounted in water.','Coverslip lowered.','Slide on stage. Adjust fine focus.'];
let seed,stage,rows,current,marks,recorded,target;
const type=()=>$('type').value,surface=()=>$('surface').value;
function say(t){$('status').textContent=t;}
function el(tag,attrs){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);return n;}
function focused(){return stage===4&&current&&Math.abs(Number($('focus').value)-target)<=7;}
function cellPattern(){
 const g=$('cells');g.replaceChildren();
 for(const vertical of [true,false])for(let a=0;a<=360;a+=40){
  let d=vertical?'M'+a+' 0':'M0 '+a;
  if(type()==='grass')d+=vertical?' V360':' H360';
  else for(let b=0;b<360;b+=40)d+=vertical?' Q'+(a+8)+' '+(b+10)+' '+a+' '+(b+20)+' T'+a+' '+(b+40):' Q'+(b+10)+' '+(a-7)+' '+(b+20)+' '+a+' T'+(b+40)+' '+a;
  g.append(el('path',{d,stroke:'#96ad78','stroke-width':1.3,fill:'none'}));
 }
}
function chooseField(){
 const n=M.nextField(rows,type(),surface());current=n===null?null:M.field(seed,type(),surface(),n);marks=new Set();recorded=false;target=current?25+((seed+current.n*17+(surface()==='lower'?19:0))%51):50;
 $('focus').value='50';$('count').value='';$('shape').value='';$('feedback').textContent='';buildStomata();
}
function buildStomata(){
 cellPattern();const group=$('stomata');group.replaceChildren();if(!current)return;
 for(const s of current.stomata){
  const g=el('g',{class:'stoma',transform:'translate('+s.x+' '+s.y+') rotate('+s.angle+')',role:'button',tabindex:'-1','aria-label':'Mark stomatal structure','aria-pressed':'false','data-id':s.id});
  g.append(el('circle',{class:'target',r:16}));
  if(type()==='grass'){
   for(const side of [-1,1]){
    const x=side*6;
    g.append(el('path',{d:'M'+(x-3)+' -12 Q'+(x+5)+' -14 '+(x+4)+' -7 L'+(x+1)+' -3 L'+(x+1)+' 3 L'+(x+4)+' 7 Q'+(x+5)+' 14 '+(x-3)+' 12 Q'+(x-6)+' 7 '+(x-2)+' 3 V-3 Q'+(x-6)+' -7 '+(x-3)+' -12Z',fill:'#719d62',stroke:'#456c46','stroke-width':.8}));
   }
  }else{
   const gap=s.open?3:1;
   g.append(el('path',{d:'M-'+gap+' -11 C-15 -9 -15 9 -'+gap+' 11 C-8 5 -8 -5 -'+gap+' -11Z',fill:'#739f66',stroke:'#456c46','stroke-width':.9}));
   g.append(el('path',{d:'M'+gap+' -11 C15 -9 15 9 '+gap+' 11 C8 5 8 -5 '+gap+' -11Z',fill:'#739f66',stroke:'#456c46','stroke-width':.9}));
  }
  g.append(el('ellipse',{cx:0,cy:0,rx:s.open?2.4:.7,ry:7,fill:'#344e30'}));
  for(const x of [-7,7])for(const y of [-5,4])g.append(el('circle',{cx:x,cy:y,r:1,fill:'#d6e3a7'}));
  function toggle(){if(!focused()||recorded)return;if(marks.has(s.id))marks.delete(s.id);else marks.add(s.id);refreshMarks();}
  g.addEventListener('click',toggle);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});group.append(g);
 }
}
function refreshMarks(){for(const g of $('stomata').children){const active=marks.has(Number(g.dataset.id));g.classList.toggle('selected',active);g.setAttribute('aria-pressed',String(active));g.setAttribute('tabindex',focused()&&!recorded?'0':'-1');}$('tally').textContent=marks.size;$('clearMarks').disabled=!marks.size||recorded;}
function draw(){
 const grass=type()==='grass';$('dicotArt').setAttribute('opacity',grass?'0':'1');$('grassArt').setAttribute('opacity',grass?'1':'0');$('slideLabel').textContent=surface()==='upper'?'Upper':'Lower';$('peelArt').setAttribute('opacity',stage>=2?'1':'0');$('coverArt').setAttribute('opacity',stage>=3?'1':'0');
 const val=Number($('focus').value);$('focusValue').textContent=val;$('field').setAttribute('opacity',stage===4&&current?'1':'0');$('blur').setAttribute('stdDeviation',Math.max(0,(Math.abs(val-target)-7)/5));$('focusState').textContent=!current?'All fields done':stage!==4?'No slide':focused()?'In focus':'Adjust focus';
 $('fieldLabel').textContent=current?'Field '+current.n+' of 3':'All 3 fields recorded';refreshMarks();
}
function render(){
 steps.forEach((id,i)=>{const b=$(id);b.disabled=stage!==i||!current;b.classList.toggle('done',stage>i);b.textContent=(stage>i?'✓ ':i+1+'. ')+labels[i];});
 $('focus').disabled=stage!==4||!current||recorded;$('autoFocus').disabled=$('focus').disabled;
 $('count').disabled=!focused()||recorded;$('shape').disabled=$('count').disabled;$('record').disabled=$('count').disabled;$('useMarks').disabled=$('count').disabled;$('next').disabled=!recorded||M.nextField(rows,type(),surface())===null;
 $('delete').disabled=!rows.length;const body=$('rows');body.replaceChildren();
 for(const r of rows){const tr=document.createElement('tr');for(const v of [M.TYPES[r.type].name,r.surface,r.n,r.count,M.TYPES[r.type].shape,M.density(r.count).toFixed(1)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}body.append(tr);}
 const summaries=Object.keys(M.TYPES).flatMap(t=>M.SURFACES.map(s=>({type:t,surface:s,...M.summary(rows,t,s)}))),max=Math.max(1,...summaries.map(s=>s.mean??0));const chart=$('chart');chart.replaceChildren();
 for(const s of summaries){const row=document.createElement('div');row.className='barrow';const name=document.createElement('span');name.textContent=(s.type==='dicot'?'Dicot':'Grass')+' '+s.surface;const track=document.createElement('div');track.className='track';const bar=document.createElement('div');bar.className='bar '+s.surface;bar.style.width=(100*(s.mean??0)/max)+'%';track.append(bar);const v=document.createElement('span');v.className='value';v.textContent=s.mean===null?'— (0/3)':s.density.toFixed(1)+'/mm² ('+s.n+'/3)';row.append(name,track,v);chart.append(row);}
 const [du,dl,gu,gl]=summaries;$('result').textContent=summaries.every(s=>s.n===3)?'All 12 fields recorded. Modeled dicot: upper '+du.density.toFixed(1)+', lower '+dl.density.toFixed(1)+' stomata/mm². Modeled grass: upper '+gu.density.toFixed(1)+', lower '+gl.density.toFixed(1)+' stomata/mm². Actual species may differ.':rows.length+' of 12 fields recorded. Complete three fields per surface for both leaf types.';draw();
}
function select(){stage=0;chooseField();say(current?'Prepare the selected epidermal peel.':'All three fields recorded. Select another surface or leaf.');render();}
steps.forEach((id,i)=>$(id).onclick=()=>{if(stage!==i||!current)return;stage++;say(notes[i]);render();});
['type','surface'].forEach(id=>$(id).onchange=select);
$('focus').oninput=render;$('autoFocus').onclick=()=>{$('focus').value=String(target);render();};
$('clearMarks').onclick=()=>{marks.clear();refreshMarks();};$('useMarks').onclick=()=>{$('count').value=String(marks.size);};
$('record').onclick=()=>{if(!focused()||recorded||!current)return;const n=M.parseCount($('count').value);if(n!==current.stomata.length){$('feedback').textContent='Check your count: each guard-cell pair counts as one stoma.';return;}if($('shape').value!==current.shape){$('feedback').textContent='Compare bean-like and dumbbell-like guard cells.';return;}if(rows.some(r=>r.type===current.type&&r.surface===current.surface&&r.n===current.n))return;rows.push({type:current.type,surface:current.surface,n:current.n,count:n});recorded=true;$('feedback').textContent='Field recorded. '+(M.nextField(rows,type(),surface())===null?'Choose another surface or leaf.':'Move to the next field.');say('Observation saved.');render();};
$('next').onclick=()=>{if(!recorded||M.nextField(rows,type(),surface())===null)return;chooseField();stage=4;say('New field on the same slide. Refocus and count.');render();};
$('delete').onclick=()=>{if(!rows.length)return;rows.pop();select();say('Last observation removed.');};
function reset(){seed=Math.floor(Math.random()*4294967296);rows=[];$('type').value='dicot';$('surface').value='upper';select();}
$('reset').onclick=()=>{if(!rows.length||confirm('Clear observations and generate new leaf samples?'))reset();};reset();
})();