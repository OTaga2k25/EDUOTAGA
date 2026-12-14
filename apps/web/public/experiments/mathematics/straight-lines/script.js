(function ui(){
 const M=window.StraightLineLab,$=id=>document.getElementById(id),ids=["x1","y1","x2","y2"],NS="http://www.w3.org/2000/svg",X=x=>180+17*x,Y=y=>180-17*y;
 const names={positive:"Positive",negative:"Negative",horizontal:"Horizontal",vertical:"Vertical",coincident:"Coincident"};
 let observations=[];
 function svg(parent,tag,attrs,label){const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(label!==undefined)n.textContent=label;parent.append(n);return n;}
 function segment(parent,x1,y1,x2,y2,stroke,width=1,dash){return svg(parent,"line",{x1:X(x1),y1:Y(y1),x2:X(x2),y2:Y(y2),stroke,"stroke-width":width,...(dash?{"stroke-dasharray":dash}:{})});}
 const grid=$("grid");
 for(let i=-9;i<=9;i++){segment(grid,i,-9,i,9,i===0?"#9ab6c8":"#3d5566",i===0?1.5:.6);segment(grid,-9,i,9,i,i===0?"#9ab6c8":"#3d5566",i===0?1.5:.6);if(i!==0&&i%2===0){svg(grid,"text",{x:X(i),y:Y(0)+13,"text-anchor":"middle"},i);svg(grid,"text",{x:X(0)-5,y:Y(i)-3,"text-anchor":"end"},i);}}
 svg(grid,"text",{x:341,y:176},"x");svg(grid,"text",{x:184,y:19},"y");svg(grid,"text",{x:168,y:193},"0");
 function coordinates(){return ids.map(id=>Number($(id).value));}
 function format(n){return Number(n.toFixed(3)).toString();}
 function equation(s,x1,y1){if(s.kind==="vertical")return "x = "+x1;if(s.kind==="horizontal")return "y = "+y1;return "("+s.dx+")(y − ("+y1+")) = ("+s.dy+")(x − ("+x1+"))";}
 function feedback(message,good){$("feedback").textContent=message;$("feedback").dataset.good=String(good);}
 function render(){
   const [x1,y1,x2,y2]=coordinates(),s=M.analyze(x1,y1,x2,y2),g=$("line"),marks=$("marks");
   ids.forEach(id=>$(id+"Out").textContent=$(id).value);
   $("points").textContent="P ("+x1+", "+y1+") · Q ("+x2+", "+y2+")";
   $("delta").textContent="Δx = "+s.dx+" · Δy = "+s.dy;
   $("readX").textContent=s.dx;$("readY").textContent=s.dy;
   $("state").textContent=s.kind==="coincident"?"P and Q coincide: no unique line. Move either point.":"Calculate m from the signed rise and run.";
   $("record").disabled=s.kind==="coincident";
   g.replaceChildren();marks.replaceChildren();
   if(s.kind!=="coincident"){const norm=Math.hypot(s.dx,s.dy),u=s.dx/norm,v=s.dy/norm;segment(g,x1-30*u,y1-30*v,x1+30*u,y1+30*v,"#f8d78b",2.6);segment(g,x1,y1,x2,y1,"#74d5e9",3.2,"5 3");segment(g,x2,y1,x2,y2,"#f7a1bc",3.2,"5 3");}
   function point(x,y,label,color,offset){svg(marks,"circle",{cx:X(x),cy:Y(y),r:5,fill:color,stroke:"#172c3c","stroke-width":1.5});svg(marks,"text",{x:X(x),y:Y(y)+offset,"text-anchor":"middle",class:"point-label"},label);}
   if(s.kind==="coincident")point(x1,y1,"P = Q","#d7eeff",-9);else{point(x1,y1,"P","#74d5e9",-9);point(x2,y2,"Q","#f7a1bc",16);}
 }
 function clearAnswer(){$("kind").value="";$("answer").value="";feedback("",false);}
 function set(values){ids.forEach((id,i)=>$(id).value=values[i]);clearAnswer();render();}
 const presets={positive:[-3,-2,3,4],negative:[-3,4,3,-2],horizontal:[-4,2,4,2],vertical:[2,-4,2,4],coincident:[2,2,2,2]};
 document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>set(presets[b.dataset.preset])));
 ids.forEach(id=>$(id).addEventListener("input",()=>{clearAnswer();render();}));
 $("swap").addEventListener("click",()=>{const [a,b,c,d]=coordinates();set([c,d,a,b]);});
 function drawRows(){
   const body=$("rows");body.replaceChildren();
   observations.forEach((r,i)=>{const tr=document.createElement("tr");[i+1,r.p,r.q,r.dx,r.dy,names[r.kind],r.slope,r.eq].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td);});body.append(tr);});
   const kinds=new Set(observations.map(r=>r.kind));$("progress").textContent=kinds.size===4?"All four line types recorded. Compare the equations and slopes.":kinds.size+" of 4 line types recorded.";
   $("delete").disabled=observations.length===0;
 }
 function record(){
   const [x1,y1,x2,y2]=coordinates(),s=M.analyze(x1,y1,x2,y2);
   if(s.kind==="coincident"){feedback("Choose distinct points first.",false);return;}
   if(!M.check(s,$("kind").value,$("answer").value)){feedback("Not quite. Check the line type and compute Δy ÷ Δx; if Δx = 0, enter undefined.",false);return;}
   if(observations.length>=100){feedback("Observation limit reached. Delete an observation or reset.",false);return;}
   observations.push({p:"("+x1+", "+y1+")",q:"("+x2+", "+y2+")",dx:s.dx,dy:s.dy,kind:s.kind,slope:s.slope===null?"undefined":format(s.slope)+(Math.abs(s.slope-Number(s.slope.toFixed(3)))>1e-10?" (approx.)":""),eq:equation(s,x1,y1)});
   drawRows();feedback("Correct. Observation recorded.",true);
 }
 $("record").addEventListener("click",record);
 $("answer").addEventListener("keydown",e=>{if(e.key==="Enter")record();});
 $("delete").addEventListener("click",()=>{observations.pop();drawRows();feedback("Last observation removed.",true);});
 $("reset").addEventListener("click",()=>{observations=[];set(presets.positive);drawRows();});
 render();drawRows();
})();
