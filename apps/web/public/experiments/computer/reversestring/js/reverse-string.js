/* Out-of-place reversal: input never changes, output grows one character at a time. */
(function(){
function buildSteps(input){
 const chars=Array.from(input),steps=[{line:2,index:-1,output:''}];let output='';
 for(let i=chars.length-1;i>=0;i--){steps.push({line:3,index:i,output});output+=chars[i];steps.push({line:4,index:i,output});}
 steps.push({line:5,index:-1,output});return steps;
}
if(typeof module!=='undefined'&&module.exports){module.exports={buildSteps};return;}
const $=id=>document.getElementById(id);
let input='hello world',steps=buildSteps(input),step=0,timer=null,speed=1;
const code=['def reverse_string(s):','    new_s = ""','    for i in range(len(s) - 1, -1, -1):','        new_s += s[i]','    return new_s'];
function tiles(host,chars,active=-1){
 host.replaceChildren();
 chars.forEach((ch,i)=>{const t=document.createElement('div');t.className='tile '+(i===active?'r':'idle');const c=document.createElement('span');c.className='ch';c.textContent=ch===' '?'␣':ch;const idx=document.createElement('span');idx.className='idx';idx.textContent=String(i);t.append(c,idx);host.append(t);});
}
function stop(){if(timer!==null)clearInterval(timer);timer=null;$('btnPlay').textContent='Play Auto';}
function render(){const s=steps[step];tiles($('inputTiles'),Array.from(input),s.index);tiles($('outputTiles'),Array.from(s.output));$('outputText').textContent=JSON.stringify(s.output);
 $('stepnum').textContent='Step '+(step+1)+' / '+steps.length;$('pbar').style.width=(step/(steps.length-1)*100)+'%';
 $('steplabel').textContent=({2:'Create empty output',3:'Read next input character',4:'Append to new string',5:'Return new string'})[s.line];
 const ch=Array.from(input)[s.index];$('stepdesc').textContent=s.line===2?'The input remains unchanged.':s.line===3?'Read index '+s.index+' ('+JSON.stringify(ch)+').':s.line===4?'Append '+JSON.stringify(ch)+' to the output.': 'Return '+JSON.stringify(s.output)+'. The source string has not changed.';
 $('fact').textContent='Output characters: '+Array.from(s.output).length+' / '+Array.from(input).length+'. Output storage grows linearly with input length.';
 $('codeLines').replaceChildren();code.forEach((line,i)=>{const d=document.createElement('div');d.className='cline '+(i+1===s.line?'active':'');d.textContent=(i+1)+'  '+line;$('codeLines').append(d);});
 $('plainText').textContent=$('stepdesc').textContent;$('btnStep').disabled=step===steps.length-1;if(step===steps.length-1)stop();}
 function advance(){if(step<steps.length-1)step++;render();}
 $('btnStep').onclick=()=>{stop();advance();};$('btnPlay').onclick=()=>{if(timer!==null){stop();return;}if(step===steps.length-1){step=0;render();}timer=setInterval(advance,950/speed);$('btnPlay').textContent='Pause';};
 $('btnSpeed').onclick=()=>{const was=timer!==null;stop();speed=speed===1?2:speed===2?0.5:1;$('btnSpeed').textContent='Speed '+speed+'×';if(was)$('btnPlay').click();};
 $('btnReset').onclick=()=>{stop();step=0;render();};$('btnLoadCustom').onclick=()=>{const value=$('customWordInput').value;if(Array.from(value).length>11){$('inputStatus').textContent='Use at most 11 Unicode code points.';return;}stop();input=value;steps=buildSteps(input);step=0;$('inputStatus').textContent='Loaded '+Array.from(input).length+' characters; case and spaces preserved.';render();};
 $('customWordInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('btnLoadCustom').click();});
 $('btnQuiz1').onclick=()=>{$('quizFeedback1').textContent=$('quizInput1').value.trim()==='10'?'Correct. The output has 10 character positions.':'Try again: the result has the same length as its input.';};
 $('quizSelect2').onchange=()=>{$('quizFeedback2').textContent=$('quizSelect2').value==='C'?'Correct. Start at index N−1.':'Read from the end of the source.';};
 $('quizSelect3').onchange=()=>{$('quizFeedback3').textContent=$('quizSelect3').value==='B'?'Correct. The new output needs O(N) storage.':'The result is a separate string of length N.';};
 render();
})();
