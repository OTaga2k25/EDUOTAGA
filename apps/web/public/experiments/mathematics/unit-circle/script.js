(function trigUI(){
 const M=window.TrigLab,$=id=>document.getElementById(id),NS="http://www.w3.org/2000/svg";let rows=[];
 function svg(t,a,txt){const n=document.createElementNS(NS,t);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);if(txt!==undefined)n.textContent=txt;$("apparatus").append(n);}
 const f=n=>n===null?"undefined":Number(n.toFixed(4)).toString();
 function draw(){const a=M.angle(+$("angle").value),x=180+112*a.cos,y=180-112*a.sin;$("angleOut").textContent=a.deg+"°";$("turn").disabled=a.deg>360;$("hud").textContent="θ = "+a.deg+"° · "+(a.quadrant==="Axis"?"On an axis":"Quadrant "+a.quadrant);$("state").textContent="Read the signed horizontal and vertical projections. Round calculated values to two decimals.";const g=$("apparatus");g.replaceChildren();
 svg("circle",{cx:180,cy:180,r:112,fill:"none",stroke:"#93b4c9","stroke-width":2});for(const [x1,y1,x2,y2] of [[35,180,325,180],[180,35,180,325]])svg("line",{x1,y1,x2,y2,stroke:"#9fb8c9"});
 svg("line",{x1:180,y1:180,x2:x,y2:y,stroke:"#f8d78b","stroke-width":3});svg("line",{x1:180,y1:180,x2:x,y2:180,stroke:"#74d5e9","stroke-width":4});svg("line",{x1:x,y1:180,x2:x,y2:y,stroke:"#f7a1bc","stroke-width":4,"stroke-dasharray":"5 3"});svg("circle",{cx:x,cy:y,r:5,fill:"#f8d78b"});
 for(const [tx,ty,t] of [[298,196,"1"],[55,196,"−1"],[187,63,"1"],[187,302,"−1"],[331,184,"x"],[184,29,"y"],[180,347,"θ = "+a.deg+"°"],[180,15,"Unit radius = 1"]])svg("text",{x:tx,y:ty,"text-anchor":"middle"},t);
 const r=35;if(a.t>0){const ex=180+r*a.cos,ey=180-r*a.sin;svg("path",{d:"M 215 180 A 35 35 0 "+(a.t>180?1:0)+" 0 "+ex+" "+ey,fill:"none",stroke:"#f8d78b","stroke-width":1.5});}
 $("readout").textContent="cos θ: "+f(a.cos)+" · sin θ: "+f(a.sin)+" · tan θ: "+f(a.tan);
 }
 function clear(){["sin","cos","tan"].forEach(id=>$(id).value="");$("feedback").textContent="";}
 function set(d){$("angle").value=d;clear();draw();}
 function table(){const t=$("rows");t.replaceChildren();rows.forEach(r=>{const tr=document.createElement("tr");r.forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.append(td);});t.append(tr);});$("delete").disabled=!rows.length;}
 $("angle").addEventListener("input",()=>{clear();draw();});document.querySelectorAll("[data-angle]").forEach(b=>b.addEventListener("click",()=>set(+b.dataset.angle)));$("turn").addEventListener("click",()=>{const d=+$("angle").value;if(d+360<=720)set(d+360);});
 $("record").addEventListener("click",()=>{const a=M.angle(+$("angle").value);if(!["sin","cos","tan"].every(k=>M.check(a[k],$(k).value))){$("feedback").textContent="Check the signs, values and undefined tangent cases.";return;}if(rows.length>=100){$("feedback").textContent="Observation limit reached.";return;}rows.push([a.deg+"°",f(a.rad),f(a.sin),f(a.cos),f(a.tan),a.quadrant]);table();$("feedback").textContent="Correct. Observation recorded.";});
 $("delete").addEventListener("click",()=>{rows.pop();table();$("feedback").textContent="Last observation removed.";});$("reset").addEventListener("click",()=>{rows=[];set(30);table();});draw();table();
})();
