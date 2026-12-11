/* Opt-in responsive workbench. Move existing nodes, never clone active SVGs or controls.
   Original event handlers, state and desktop ordering survive layout changes. */
(function(){
'use strict';
const marker=document.querySelector('script[data-live-lab]');
if(!marker)return;
const source=document.querySelector('.workbench'),bench=source?.querySelector('.bench'),setup=source?.querySelector('.card'),record=document.querySelector('[data-live-record]');
if(!source||!bench||!setup||!record)return;
const kind=marker.dataset.liveLab,precision=kind==='precision',titration=source.querySelector('.titration');
const art=bench.querySelector('svg'),scale=precision?bench.querySelector('#scale'):null;
if(!art)return;
const mq=matchMedia('(max-width:760px)'),moves=[],tabs={},panels={},views={};
let active=false,current='setup',selectedView='instrument',outer=null;
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const shell=make('section','live-lab');shell.id='liveWorkstation';shell.setAttribute('aria-label','Live experiment workstation');
const visual=make('div','live-visual '+(kind==='biology'?'live-biology':kind==='chemistry'?'live-chemistry':''));
const heading=make('div','live-heading'),title=make('span','','Live experiment'),viewBar=make('div','live-views');heading.append(title,viewBar);visual.append(heading);
const tabBar=make('div','live-tabs');tabBar.setAttribute('role','tablist');tabBar.setAttribute('aria-label','Experiment steps');
const scroll=make('div','live-panels');scroll.tabIndex=0;scroll.setAttribute('aria-label','Scroll experiment controls');
const tip=make('p','live-tip','Scroll the controls below the visual. Switch tabs to prepare, operate or record.');
shell.append(visual,tabBar,scroll,tip);
const launch=make('button','live-launch','Open live experiment ↓');launch.type='button';launch.addEventListener('click',()=>shell.scrollIntoView({block:'start',behavior:'smooth'}));
source.before(launch,shell);
function button(label,fn){const b=make('button','',label);b.type='button';b.addEventListener('click',fn);return b;}
function chooseView(which){if(!scale)return;selectedView=which;art.toggleAttribute('hidden',which==='scale');scale.toggleAttribute('hidden',which!=='scale');for(const k in views)views[k].setAttribute('aria-pressed',String(k===which));}
if(scale){views.instrument=button('Instrument',()=>chooseView('instrument'));views.scale=button('Scale',()=>chooseView('scale'));viewBar.append(views.instrument,views.scale);}
function chooseTab(key,focus=false){
 if(!panels[key])return;current=key;for(const name in panels){panels[name].hidden=name!==key;tabs[name].setAttribute('aria-selected',String(name===key));tabs[name].tabIndex=name===key?0:-1;}scroll.scrollTop=0;
 if(scale&&key==='record')chooseView('scale');
 if(focus)tabs[key].focus({preventScroll:true});
}
const names=['setup','operate','record'];
for(const [i,name] of names.entries()){
 const tab=button(['Setup','Operate','Record'][i],()=>chooseTab(name));tab.id='live-tab-'+name;tab.setAttribute('role','tab');tab.setAttribute('aria-controls','live-panel-'+name);
 tab.addEventListener('keydown',e=>{let j=i;if(e.key==='ArrowRight')j=(i+1)%3;else if(e.key==='ArrowLeft')j=(i+2)%3;else if(e.key==='Home')j=0;else if(e.key==='End')j=2;else return;e.preventDefault();chooseTab(names[j],true);});
 const panel=make('div','live-panel');panel.id='live-panel-'+name;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);
 tabs[name]=tab;panels[name]=panel;tabBar.append(tab);scroll.append(panel);
}
const nextSetup=button('Continue to operation →',()=>chooseTab('operate'));nextSetup.className='live-next';
const nextOperate=button('Continue to recording →',()=>chooseTab('record'));nextOperate.className='live-next';
const backRecord=button(precision?'Return to measurement':'Return to setup / next trial',()=>chooseTab(precision?'operate':'setup'));backRecord.className='live-next';
const operateHint=make('p','note','Switch between Instrument and Scale to see the effect while adjusting.');
const measurement=make('div','card live-measurement');
function move(node,to){if(!node)return;const at=document.createComment('live-workbench original location');node.before(at);moves.push({node,at});to.append(node);}
function viewportHeight(){
 try{if(window.parent!==window)return window.parent.visualViewport?.height||window.parent.innerHeight||window.innerHeight;}catch{}
 return window.visualViewport?.height||window.innerHeight;
}
function size(){
 if(!active)return;
 // Embedded inline documents are auto-sized by their host: use host viewport rather than iframe document height.
 const h=Math.max(340,Math.min(760,Math.floor(viewportHeight()-96)));
 shell.style.setProperty('--lab-height',h+'px');shell.style.setProperty('--lab-art-height',Math.max(106,Math.min(250,Math.floor(h*.37)))+'px');
}
function mount(){
 if(active)return;active=true;
 move(setup,panels.setup);panels.setup.append(nextSetup);
 if(precision){const divider=setup.querySelectorAll('.kicker')[1];if(divider){const nodes=[];for(let n=divider;n;n=n.nextSibling)nodes.push(n);panels.operate.append(measurement);for(const n of nodes)move(n,measurement);}}
 // Keep HUD and readings visible with the real apparatus; other controls stay in the operate panel.
 const hud=bench.querySelector('.hud,.bench-head');move(hud,visual);
 move(art,visual);art.classList.add('live-art');
 if(scale){move(scale,visual);scale.classList.add('live-art');}
 const clock=bench.querySelector('.clock');move(clock,visual);
 const meter=bench.querySelector('.meter');move(meter,visual);
 move(bench,panels.operate);if(titration)move(titration,panels.operate);
 if(precision)panels.operate.append(operateHint);
 panels.operate.append(nextOperate);
 move(record,panels.record);panels.record.append(backRecord);
 source.classList.add('live-source');source.hidden=true;
 chooseTab(current);chooseView(selectedView);size();
}
function unmount(){
 if(!active)return;active=false;
 for(const {node,at} of moves.reverse()){at.replaceWith(node);}moves.length=0;
 source.hidden=false;source.classList.remove('live-source');art.classList.remove('live-art');art.removeAttribute('hidden');if(scale){scale.classList.remove('live-art');scale.removeAttribute('hidden');}
 for(const n of [nextSetup,nextOperate,backRecord,operateHint,measurement])n.remove();
}
function sync(){if(mq.matches)mount();else unmount();}
mq.addEventListener?mq.addEventListener('change',sync):mq.addListener(sync);
window.addEventListener('resize',size);window.visualViewport?.addEventListener('resize',size);
try{if(window.parent!==window)window.parent.visualViewport?.addEventListener('resize',size);}catch{}
window.addEventListener('pagehide',()=>{try{if(window.parent!==window)window.parent.visualViewport?.removeEventListener('resize',size);}catch{}});
// Route existing completion buttons to the Record tab without changing their original desktop handler.
document.addEventListener('click',e=>{
 if(!active)return;const b=e.target.closest('button');if(!b)return;
 if(b.id==='goRecord'){e.preventDefault();e.stopImmediatePropagation();chooseTab('record');return;}
 if(precision&&['close','zeroHint','noteInitial','showReading'].includes(b.id)){queueMicrotask(()=>chooseView('scale'));}
 if(precision&&['turn','insert'].includes(b.id)){queueMicrotask(()=>chooseView('instrument'));}
 if(precision&&['ratchet','contact'].includes(b.id)){queueMicrotask(()=>chooseView('scale'));}
 if(precision&&b.id==='noteZero'){queueMicrotask(()=>{if(!document.getElementById('mode')?.disabled){chooseTab('operate');chooseView('instrument');}});}
 if(b.id==='next'){queueMicrotask(()=>{chooseTab(precision||document.getElementById('scope')?'operate':'setup');if(precision)chooseView('instrument');});}
 if(['nextTrial','reset','newSample'].includes(b.id)){queueMicrotask(()=>chooseTab('setup'));}
},true);
sync();
})();