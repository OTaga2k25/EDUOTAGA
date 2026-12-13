(function(){
'use strict';
const M=window.ConicLab,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',rad=d=>d*Math.PI/180,PHI=rad(20);
const el={alpha:$('alpha'),beta:$('beta'),dist:$('dist'),view:$('view'),alphaOut:$('alphaOut'),betaOut:$('betaOut'),distOut:$('distOut'),viewOut:$('viewOut'),compare:$('compare'),status:$('status'),hudAngles:$('hudAngles'),hudNote:$('hudNote'),scene:$('scene'),shape:$('shape'),readA:$('readA'),readB:$('readB'),readV:$('readV'),typeInput:$('typeInput'),eInput:$('eInput'),record:$('record'),feedback:$('feedback'),rows:$('rows'),del:$('delete'),gAxes:$('gAxes'),gCurve:$('gCurve'),gPts:$('gPts'),result:$('result'),reset:$('reset')};
let rows=[];

function svg(tag,attrs,parent,text){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n;}
function clear(n){while(n.firstChild)n.firstChild.remove();}
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
function state(){const alpha=Number(el.alpha.value),beta=Number(el.beta.value),v=Number(el.dist.value);return {alpha,beta,v,p:M.planeDistance(alpha,v),view:Number(el.view.value)};}
function relation(a,b){return b===a?'β = α':b>a?'β > α':'β < α';}

function drawScene(st){
 const g=el.scene;clear(g);const H=M.H,R=Math.tan(rad(st.alpha))*H,th=rad(st.view),cx=190,cy=128;
 const S=Math.min(165/R,108/(H*Math.cos(PHI)+R*Math.sin(PHI)));
 const P=q=>{const xr=q.x*Math.cos(th)-q.y*Math.sin(th),yr=q.x*Math.sin(th)+q.y*Math.cos(th);return [cx+S*xr,cy-S*(q.z*Math.cos(PHI)+yr*Math.sin(PHI))];};
 svg('text',{x:12,y:16,class:'ttl'},g,'DOUBLE CONE & CUTTING PLANE');
 svg('line',{x1:P({x:0,y:0,z:-1.12*H})[0],y1:P({x:0,y:0,z:-1.12*H})[1],x2:P({x:0,y:0,z:1.12*H})[0],y2:P({x:0,y:0,z:1.12*H})[1],stroke:'#6f8798','stroke-dasharray':'4 4'},g);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,top=P({x:R*Math.cos(a),y:R*Math.sin(a),z:H}),bot=P({x:-R*Math.cos(a),y:-R*Math.sin(a),z:-H});svg('line',{x1:top[0],y1:top[1],x2:bot[0],y2:bot[1],stroke:'#4d6f86','stroke-width':.8},g);}
 for(const z of [H,-H]){const ring=[];for(let i=0;i<=64;i++){const a=i*Math.PI/32;ring.push(P({x:R*Math.cos(a),y:R*Math.sin(a),z}));}svg('polyline',{points:pts(ring),fill:'none',stroke:'#8fb1c6','stroke-width':1.3},g);}
 // Cutting plane, limited to the height of the drawn cone.
 const [L,U]=M.sRange(st.alpha,st.beta,st.p),T=R*1.15,c=[[L,-T],[U,-T],[U,T],[L,T]].map(([s,t])=>P(M.toSpace(st.beta,st.p,s,t)));
 svg('polygon',{points:pts(c),fill:'#f1cf89','fill-opacity':.2,stroke:'#f1cf89','stroke-opacity':.7,'stroke-width':1},g);
 const type=M.classify(st.alpha,st.beta,st.p);
 if(type==='point')svg('circle',{cx:cx,cy:cy,r:5,fill:'#ffd36e'},g);
 else for(const path of M.sectionPaths(st.alpha,st.beta,st.p))svg('polyline',{points:pts(path.map(q=>P(M.toSpace(st.beta,st.p,q.s,q.t)))),fill:'none',stroke:'#ffd36e','stroke-width':2.8,'stroke-linejoin':'round'},g);
 svg('circle',{cx:cx,cy:cy,r:2.5,fill:'#fff'},g);svg('text',{x:cx+6,y:cy-5},g,'vertex');
 const tip=P({x:0,y:0,z:H});svg('text',{x:tip[0]+R*S+8,y:tip[1]+4},g,'upper nappe');const foot=P({x:0,y:0,z:-H});svg('text',{x:foot[0]+R*S+8,y:foot[1]+4},g,'lower nappe');
}
function drawShape(st){
 const g=el.shape;clear(g);const type=M.classify(st.alpha,st.beta,st.p),f=M.features(st.alpha,st.beta,st.p),X0=15,X1=365,Y0=270,Y1=425;
 svg('line',{x1:10,y1:258,x2:370,y2:258,stroke:'#36536a'},g);svg('text',{x:12,y:276,class:'ttl'},g,'TRUE SHAPE IN THE CUTTING PLANE');
 let curves;
 if(type==='circle'||type==='ellipse'){const ring=[];for(let i=0;i<=120;i++){const u=i*Math.PI/60;ring.push({s:f.centre.s+f.a*Math.cos(u),t:f.b*Math.sin(u)});}curves=[ring];}
 else if(type==='point')curves=[[{s:0,t:0}]];
 else curves=M.sectionPaths(st.alpha,st.beta,st.p);
 const all=curves.flat().concat(f.foci||[]);if(f.vertex)all.push(f.vertex);if(type==='parabola')all.push({s:f.directrices[0].s,t:0});
 let smin=Math.min(...all.map(q=>q.s)),smax=Math.max(...all.map(q=>q.s)),tmin=Math.min(...all.map(q=>q.t)),tmax=Math.max(...all.map(q=>q.t));
 const pad=Math.max(smax-smin,tmax-tmin)*0.08||0.1;smin-=pad;smax+=pad;tmin-=pad;tmax+=pad;
 const sc=Math.min((X1-X0)/(smax-smin),(Y1-Y0-8)/(tmax-tmin)),ox=(X0+X1)/2-sc*(smin+smax)/2,oy=(Y0+8+Y1)/2+sc*(tmin+tmax)/2;
 const Q=q=>[ox+sc*q.s,oy-sc*q.t];
 svg('line',{x1:X0,y1:Q({s:0,t:0})[1],x2:X1,y2:Q({s:0,t:0})[1],stroke:'#36536a','stroke-dasharray':'2 4'},g);
 if(type==='parabola'){const d=Q({s:f.directrices[0].s,t:0})[0];svg('line',{x1:d,y1:Y0+10,x2:d,y2:Y1,stroke:'#9ec3d6','stroke-dasharray':'5 4'},g);svg('text',{x:d+4,y:Y1-4},g,'directrix');}
 if(type==='point'){const c=Q({s:0,t:0});svg('circle',{cx:c[0],cy:c[1],r:5,fill:'#ffd36e'},g);}
 else for(const c of curves)svg('polyline',{points:pts(c.map(Q)),fill:'none',stroke:'#ffd36e','stroke-width':2.4,'stroke-linejoin':'round'},g);
 (f.foci||[]).forEach((F,i,arr)=>{const q=Q(F);svg('circle',{cx:q[0],cy:q[1],r:3.6,fill:'#7cc4dd',stroke:'#0f2232'},g);const left=(f.centre&&F.s<f.centre.s-1e-9);svg('text',{x:q[0]+(left?-6:6),y:q[1]-7,class:'lbl','text-anchor':left?'end':'start'},g,type==='circle'?'C (= F)':arr.length>1?'F'+(i+1):'F');});
}
function drawGraph(st){
 clear(el.gAxes);clear(el.gCurve);clear(el.gPts);const X0=40,X1=345,Y0=205,Y1=15,EMAX=2.1,X=b=>X0+(X1-X0)*b/90,Y=e=>Y0-(Y0-Y1)*e/EMAX;
 svg('rect',{x:X0,y:Y1,width:X(st.alpha)-X0,height:Y0-Y1,fill:'#f7e3e3'},el.gAxes);svg('rect',{x:X(st.alpha),y:Y1,width:X1-X(st.alpha),height:Y0-Y1,fill:'#e3eef7'},el.gAxes);
 svg('text',{x:(X0+X(st.alpha))/2,y:Y1+14,'text-anchor':'middle',fill:'#8a3b3b'},el.gAxes,'hyperbola');svg('text',{x:(X(st.alpha)+X1)/2,y:Y1+14,'text-anchor':'middle',fill:'#2f5f86'},el.gAxes,'ellipse');
 svg('line',{x1:X0,y1:Y0,x2:X1,y2:Y0,stroke:'#9aabb8'},el.gAxes);svg('line',{x1:X0,y1:Y0,x2:X0,y2:Y1,stroke:'#9aabb8'},el.gAxes);
 for(const b of [0,15,30,45,60,75,90])svg('text',{x:X(b),y:Y0+14,'text-anchor':'middle'},el.gAxes,b+'°');
 for(const e of [0,0.5,1,1.5,2])svg('text',{x:X0-5,y:Y(e)+3,'text-anchor':'end'},el.gAxes,String(e));
 svg('text',{x:(X0+X1)/2,y:238,'text-anchor':'middle'},el.gAxes,'Plane angle with axis β');svg('text',{x:10,y:(Y0+Y1)/2,'text-anchor':'middle',transform:'rotate(-90 10 '+(Y0+Y1)/2+')'},el.gAxes,'e');
 svg('line',{x1:X0,y1:Y(1),x2:X1,y2:Y(1),stroke:'#c58f1c','stroke-dasharray':'5 3'},el.gAxes);
 svg('line',{x1:X(st.alpha),y1:Y0,x2:X(st.alpha),y2:Y1,stroke:'#c58f1c','stroke-dasharray':'2 3'},el.gAxes);
 const curve=[];for(let b=0;b<=90;b+=0.5)curve.push([X(b),Y(Math.cos(rad(b))/Math.cos(rad(st.alpha)))]);svg('polyline',{points:pts(curve),fill:'none',stroke:'#315b80','stroke-width':2},el.gCurve);
 svg('circle',{cx:X(90),cy:Y(0),r:4,fill:'#315b80'},el.gCurve);svg('text',{x:X(st.alpha)+5,y:Y(1)-6,fill:'#8a6414',stroke:'#fff','stroke-width':3,'paint-order':'stroke'},el.gCurve,'parabola (β = α, e = 1)');svg('text',{x:X(90)-8,y:Y(0)-6,'text-anchor':'end',fill:'#315b80',stroke:'#fff','stroke-width':3,'paint-order':'stroke'},el.gCurve,'circle (e = 0)');
 const mine=rows.filter(r=>r.alpha===st.alpha&&r.e!==null);for(const r of mine)svg('circle',{cx:X(r.beta),cy:Y(r.e),r:4.5,fill:'#e07a2f',stroke:'#fff','stroke-width':1.5},el.gPts);
 if(st.p>0)svg('circle',{cx:X(st.beta),cy:Y(M.eccentricity(st.alpha,st.beta)),r:6,fill:'none',stroke:'#0f2232','stroke-width':1.6},el.gPts);
 el.result.textContent='For α = '+st.alpha+'°, e = 1 exactly at β = '+st.alpha+'°; e > 1 for smaller β and e < 1 for larger β. The ring marks the current cut'+(mine.length?'; orange dots are your '+mine.length+' recorded observation'+(mine.length>1?'s':'')+' for this α.':'.');
}
function update(){
 const st=state(),type=M.classify(st.alpha,st.beta,st.p);
 el.alphaOut.textContent=st.alpha+'°';el.betaOut.textContent=st.beta+'°';el.distOut.textContent=st.p.toFixed(2);el.viewOut.textContent=st.view+'°';
 el.hudAngles.textContent='α = '+st.alpha+'°, β = '+st.beta+'°';
 const iv=st.p>0?M.intervals(st.alpha,st.beta,st.p):[],cut=(type==='ellipse'&&!(iv.length===1&&iv[0].za&&iv[0].zb))||(type==='hyperbola'&&M.sectionPaths(st.alpha,st.beta,st.p).length<2);
 el.hudNote.textContent=st.p===0?'Plane through the vertex':cut?'Part of the section lies beyond the drawn cone':'';
 el.compare.textContent='β = '+st.beta+'°, α = '+st.alpha+'°  →  '+relation(st.alpha,st.beta)+(st.beta===90?' (plane ⟂ axis)':'')+'\nPlane through vertex: '+(st.p===0?'yes':'no');
 el.compare.style.whiteSpace='pre-line';
 el.readA.textContent=st.alpha+'°';el.readB.textContent=st.beta+'°';el.readV.textContent=st.p===0?'Yes':'No';
 el.eInput.disabled=st.p===0;if(st.p===0)el.eInput.value='';
 drawScene(st);drawShape(st);drawGraph(st);
}
function renderRows(){clear(el.rows);rows.forEach((r,i)=>{const tr=document.createElement('tr');for(const v of [i+1,r.alpha+'°',r.beta+'°',r.rel,r.vertex?'Yes':'No',M.NAMES[r.type],r.e===null?'—':r.e.toFixed(2)]){const td=document.createElement('td');td.textContent=v;tr.append(td);}el.rows.append(tr);});el.del.disabled=!rows.length;}
function recordObservation(){
 const st=state(),res=M.check(st.alpha,st.beta,st.p,{type:el.typeInput.value,e:el.eInput.value});
 if(res==='type'){el.feedback.textContent=el.typeInput.value?'That is not the section for these angles. Compare β with α, check whether the plane passes through the vertex, and look at the true shape.':'Choose the section you obtained.';return;}
 if(res==='e'){el.feedback.textContent='Check e: calculate cos '+st.beta+'° ÷ cos '+st.alpha+'° and give it to 2 decimal places.';return;}
 if(rows.some(r=>r.alpha===st.alpha&&r.beta===st.beta&&r.vertex===(st.p===0))){el.feedback.textContent='You have already recorded these angles. Change α or β first.';return;}
 const type=M.classify(st.alpha,st.beta,st.p),e=st.p===0?null:M.eccentricity(st.alpha,st.beta);
 rows.push({alpha:st.alpha,beta:st.beta,rel:relation(st.alpha,st.beta),vertex:st.p===0,type,e});
 el.feedback.textContent='Correct: '+M.NAMES[type].toLowerCase()+(e===null?'.':', e = '+e.toFixed(2)+'.');el.typeInput.value='';el.eInput.value='';renderRows();drawGraph(st);
}
for(const b of document.querySelectorAll('[data-preset]'))b.addEventListener('click',()=>{const set=M.preset(b.dataset.preset,Number(el.alpha.value),Number(el.dist.value));
 if('beta' in set)el.beta.value=set.beta;el.dist.value=set.v;
 el.status.textContent='Set: '+b.textContent+'. Look at the section, then name it in the record step.';update();});
for(const r of [el.alpha,el.beta,el.dist,el.view])r.addEventListener('input',()=>{if(r!==el.view)el.status.textContent='Look at the section, then name it in the record step.';update();});
el.record.addEventListener('click',recordObservation);
el.del.addEventListener('click',()=>{rows.pop();renderRows();drawGraph(state());el.feedback.textContent='Most recent observation deleted.';});
el.reset.addEventListener('click',()=>{rows=[];renderRows();el.alpha.value=30;el.beta.value=60;el.view.value=25;el.dist.value=0.8;el.feedback.textContent='';el.status.textContent='Observations cleared.';update();});
update();renderRows();
})();
