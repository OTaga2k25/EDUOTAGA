(function(){'use strict';
const source=document.querySelector('.pin-area,.pollen-workbench,.genetics-workbench');if(!source)return;
const visual=source.querySelector(':scope > .stage,:scope > .bench'),panel=source.querySelector(':scope > .panel');if(!visual||!panel)return;
const pollen=source.classList.contains('pollen-workbench'),mq=matchMedia('(max-width:999px) and (orientation:portrait)');
const shell=document.createElement('section'),top=document.createElement('div'),controls=document.createElement('div'),tip=document.createElement('p');
shell.className='legacy-live';shell.setAttribute('aria-label','Live apparatus and controls');top.className='legacy-visual';controls.className='legacy-controls';controls.tabIndex=0;controls.setAttribute('aria-label','Scroll apparatus controls');tip.className='legacy-tip';tip.textContent='Apparatus stays visible. Scroll controls here; scroll outside for observations and theory.';
shell.append(top,controls,tip);const moves=[];let active=false;
function move(node,parent){if(!node)return;const mark=document.createComment('original location');node.before(mark);moves.push({node,mark});parent.append(node);}
function resize(){if(!active)return;let h=window.visualViewport?.height||innerHeight;try{if(parent!==window)h=parent.visualViewport?.height||parent.innerHeight||h;}catch{}h=Math.max(330,Math.min(760,Math.floor(h-100)));shell.style.setProperty('--legacy-height',h+'px');shell.style.setProperty('--legacy-art',Math.max(105,Math.min(260,Math.floor(h*(pollen?.32:.39))))+'px');}
function mount(){if(active)return;active=true;source.insertBefore(shell,source.firstChild);if(pollen){move(visual.querySelector('.pollen-hud'),top);move(visual.querySelector('svg'),top);move(panel,controls);move(visual,controls);}else{move(visual,top);move(panel,controls);}resize();window.dispatchEvent(new Event('resize'));}
function unmount(){if(!active)return;active=false;for(const {node,mark} of moves.reverse())mark.replaceWith(node);moves.length=0;shell.remove();window.dispatchEvent(new Event('resize'));}
function sync(){mq.matches?mount():unmount();}
if(mq.addEventListener)mq.addEventListener('change',sync);else mq.addListener(sync);window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);try{if(parent!==window)parent.visualViewport?.addEventListener('resize',resize);}catch{}
window.addEventListener('pagehide',()=>{try{if(parent!==window)parent.visualViewport?.removeEventListener('resize',resize);}catch{}});sync();
})();