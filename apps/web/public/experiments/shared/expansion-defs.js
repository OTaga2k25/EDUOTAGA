/* E48–E54: experiment-specific apparatus, conditions, measurement and interpretation. */
(function(root){
'use strict';
const M=root.ExpansionModel,opts=(a,suffix='')=>a.map(v=>[String(v),String(v)+suffix]),field=(id,label,options,value)=>({id,label,options,value:String(value)}),measure=(label,unit,dp,value)=>({label,unit,dp,value}),round=(n,dp)=>Number(n.toFixed(dp));
const text=(x,y,s,fill='#d8e9e9',size=12,anchor='start')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="'+size+'" text-anchor="'+anchor+'">'+s+'</text>';
const rect=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
const line=(x,y,X,Y,color='#dce9e9',width=1)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+color+'" stroke-width="'+width+'" fill="none"/>';
const axis=(x,y,span,step,labels,dir=-1)=>Array.from({length:span/step+1},(_,i)=>line(x,y+i*step*dir,x+(i%2===0?10:5),y+i*step*dir,'#b4cdd1')+(i%2===0?text(x+14,y+i*step*dir+4,labels(i), '#d8e9e9',10):'')).join('');
const defs={
'potato-osmometer':{
 title:'Potato osmometer',section:'Biology · Plant physiology',number:48,
 fields:[field('inside','Sucrose in potato cavity (% w/v)',opts([0,10,20],'%'),20),field('outside','Sucrose in surrounding liquid (% w/v)',opts([0,10,20],'%'),0),field('live','Potato treatment',[['yes','Fresh potato'],['no','Boiled potato (model control)']],'yes')],
 steps:['Place the peeled potato with a hollow cavity in the dish','Fill the cavity with the selected sucrose solution','Add surrounding solution and mark the initial level'],
 duration:()=>60,action:'Begin osmosis',readLabel:'Change in cavity liquid level',
 hint:'The orange mark is the initial level. Compare the liquid level against it; a fall is negative.',
 formula:'Change in level = final level − initial level. Positive means the cavity level rose.',
 conclusion:'In the fresh-potato model, water moves toward higher effective solute concentration. Boiled tissue is represented as losing selective permeability; actual leakage and tissue structure may alter the result.',
 limits:'Illustrative level changes; the model is not calibrated to a potato cultivar or real time. No exact osmotic pressure can be inferred.',
 result:p=>{const v=round(M.osmometer(+p.inside,+p.outside,60,p.live==='yes'),2);return [measure('Signed change in level','cm',2,v)];},
 display:(p,t,stage)=>{const delta=stage<3?0:M.osmometer(+p.inside,+p.outside,t,p.live==='yes'),y=110-delta*20;let s=rect(22,90,276,136,'#93c8ce','rx="12" opacity=".16" stroke="#a7d6dd"')+rect(26,148,268,75,'#5faabf','rx="5" opacity=".48"')+'<path d="M65 147Q58 200 109 219H213Q262 202 254 147L235 94H85Z" fill="#c5a66a" stroke="#e4c995" stroke-width="2"/><path d="M133 93V168Q159 187 187 168V93" fill="#a5d5d8" stroke="#f3e0ae" stroke-width="3"/>';
 if(stage>=2)s+=rect(136,110,48,58,'#8ed0c4','rx="3" opacity=".7"');s+=rect(150,30,21,152,'#d8eff0','rx="5" opacity=".3" stroke="#d7ecee"')+rect(154,y,13,182-y,'#83c7b1','rx="2"')+line(141,110,185,110,'#f3bf68',2)+axis(184,190,140,10,i=>((i*0.5)-4).toFixed(0));s+=text(25,141,'Surrounding solution')+text(22,241,'Potato tissue')+text(191,106,'Initial mark','#f3bf68')+text(21,20,'Cavity level change: '+delta.toFixed(2)+' cm','#f4db9b');if(t>0&&Math.abs(delta)>.01){const x=delta>0?132:112,X=delta>0?112:132;s+=line(X,180,x,180,'#c0efe5',3)+text(198,192,delta>0?'Water enters cavity':'Water leaves cavity','#c0efe5',10);}return s;},
 live:(p,t,stage)=>stage<3?'Preparing osmometer':M.osmometer(+p.inside,+p.outside,t,p.live==='yes').toFixed(2)+' cm'
},
'plasmolysis':{
 title:'Plasmolysis and deplasmolysis',section:'Biology · Cell biology',number:49,
 fields:[field('salt','Sodium chloride solution (% w/v)',opts([0,0.5,1,2,3],'%'),2),field('wash','Treatment',[['no','Observe salt exposure'],['yes','Expose then wash with water']],'no')],
 steps:['Peel a thin red-onion epidermis','Mount in a drop of water with coverslip','Apply selected solution at the coverslip edge'],
 duration:()=>M.OBSERVATION_SECONDS,action:'Start salt exposure',checkpoint:{time:M.EXPOSURE_SECONDS,count:p=>M.cellCount(M.plasmolysisTrial(+p.salt,M.EXPOSURE_SECONDS,false)),action:p=>p.wash==='yes'?'Record count & wash with water':'Record count & continue salt exposure'},formula:'Percentage plasmolysed = whole-cell count ÷ 12 × 100. Compare the count at 30 s with the final count at 60 s; round percentages to one decimal place.',
 hint:'Count each cell once when its purple protoplast separates from the green cell wall. At 30 s record the salt-exposure count; then wash with water or continue the matched salt-only control.',
 conclusion:'Hypertonic surroundings can draw water out of living cells. Dilution can reverse plasmolysis if the cells remain viable.',
 limits:'Schematic cells and thresholds, not microscope images or measured tissue data. Both treatments have a 30 s salt-exposure checkpoint and a 60 s endpoint in accelerated simulated time. Washing is idealized as gradual recovery, with less shrunken cells recovering sooner and all cells recovered by the endpoint; actual recovery depends on cell viability and conditions.',
 values:(p,t)=>M.plasmolysisTrial(+p.salt,t,p.wash==='yes'),
 result(p){const before=this.checkpoint.count(p),after=M.cellCount(this.values(p,M.OBSERVATION_SECONDS));return [
 {...measure('Plasmolysed at 30 s','cells',0,before),whole:true,checkpoint:true},
 measure('Plasmolysed at 30 s','%',1,round(before/M.CELL_COUNT*100,1)),
 {...measure('Plasmolysed at 60 s','cells',0,after),whole:true},
 measure('Plasmolysed at 60 s','%',1,round(after/M.CELL_COUNT*100,1))
 ];},
 display(p,t,stage){const a=this.values(p,stage<3?0:t);let s=rect(17,18,286,213,'#e9e7c4','rx="12" stroke="#c4d6b9"');for(let i=0;i<12;i++){const x=29+(i%4)*67,y=34+Math.floor(i/4)*62,v=a[i],inset=v>1e-6?4+v*12:1;s+=rect(x,y,62,57,'#e6ead0','rx="3" stroke="#73936d" stroke-width="2"')+rect(x+inset,y+inset,62-2*inset,57-2*inset,'#a65078','rx="5" opacity=".88"')+'<circle cx="'+(x+31)+'" cy="'+(y+28)+'" r="4" fill="#6a3253"/>'; }return s+text(20,248,'12 schematic cells · '+(p.wash==='yes'&&t>30?'Fresh water wash':'Salt exposure'),'#d8e9e9',11);},
 live(p,t,stage){const n=M.cellCount(this.values(p,stage<3?0:t));return n+' / 12 cells plasmolysed';}
},
'chemical-kinetics':{
 title:'Chemical kinetics',section:'Chemistry · Reaction rates',number:50,
 fields:[field('concentration','Thiosulfate concentration after mixing (mol/L)',opts([0.025,0.05,0.075,0.1]),0.05),field('temp','Temperature',opts([15,25,35],' °C'),25)],
 steps:['Place the flask over a black cross','Prepare the selected thiosulfate mixture at the chosen temperature','Set up a fixed acid amount and stopwatch'],
 duration:p=>M.kinetics(+p.concentration,+p.temp),action:'Mix and start stopwatch',
 formula:'Relative rate proxy = 1 / disappearance time (s⁻¹). Keep acid, total volume and optical endpoint constant.',
 hint:'Watch the cross fade as sulfur forms. The endpoint is the moment the cross is no longer distinguishable in this model.',
 conclusion:'At fixed conditions, a shorter disappearance time corresponds to a larger relative rate proxy. Changing concentration or temperature can change reaction speed.',
 limits:'An illustrative inverse-concentration and Q10 = 2 model. It does not establish reaction order or a real rate constant. Real acid–thiosulfate reactions may release sulfur dioxide: use teacher supervision, suitable ventilation and protective equipment.',
 result(p){const t=round(this.duration(p),2);return [measure('Cross disappearance time','s',2,t),measure('Relative rate proxy','s⁻¹',4,round(1/t,4))];},
 display(p,t,stage){const q=stage<3?0:Math.min(1,t/this.duration(p));return rect(49,195,220,43,'#f5f6e8','rx="5"')+'<path d="M137 206L179 225M179 206L137 225" stroke="#142631" stroke-width="5" opacity="'+(1-q)+'"/><path d="M135 26H185V90L264 187Q276 209 251 218H69Q45 209 57 187L135 90Z" fill="#c7e3e4" fill-opacity=".15" stroke="#a9d5d8" stroke-width="2"/><path d="M89 149H230L264 190Q270 202 250 210H71Q51 202 60 190Z" fill="#dfd2a1" opacity="'+(.12+.86*q)+'"/>'+Array.from({length:24},(_,i)=>'<circle cx="'+(83+(i*37)%150)+'" cy="'+(159+(i*19)%41)+'" r="2" fill="#d6c45e" opacity="'+q+'"/>').join('')+text(20,15,'Sulfur turbidity increases with time')+text(21,250,q>=1?'Cross not distinguishable — endpoint':'Cross visibility: '+Math.round((1-q)*100)+'%','#f4db9b',12);},
 live(p,t,stage){return (stage<3?0:t).toFixed(2)+' s · '+(t>=this.duration(p)?'Endpoint':'Cross visible');}
},
'electrochemical-cell':{
 title:'Daniell electrochemical cell',section:'Chemistry · Electrochemistry',number:51,
 fields:[field('zn','Zn²⁺ concentration (mol/L)',opts([0.1,0.5,1]),1),field('cu','Cu²⁺ concentration (mol/L)',opts([0.1,0.5,1]),1),field('bridge','Salt bridge',[['yes','Connected'],['no','Absent (control)']],'yes')],
 steps:['Place zinc in zinc sulfate solution','Place copper in copper sulfate solution','Arrange the selected salt bridge and connect the voltmeter'],
 duration:()=>3,action:'Read open-circuit voltage',formula:'At 25 °C: E = 1.10 − (RT / 2F) ln([Zn²⁺]/[Cu²⁺]). Standard E ≈ 1.10 V.',
 hint:'Connect zinc to the negative voltmeter terminal and copper to the positive terminal. Wait for the final reading. With no salt bridge, this model reports no stable reading, not 0 V.',
 conclusion:'The cell converts chemical energy to electrical energy. Concentration changes alter the ideal open-circuit EMF; a salt bridge supports sustained operation.',
 limits:'Uses ideal concentrations in place of activities and fixed standard potentials. With bridge absent, the simulator shows no stable reading rather than asserting that every real initial voltage is zero.',
 result(p){const v=M.cell(+p.zn,+p.cu,p.bridge==='yes');return [
 {label:'Reading status',unit:'',options:['Stable voltage','No stable reading'],value:v.status},
 v.reading===null?{label:'Open-circuit voltage',unit:'V',value:null,unavailable:true}:{...measure('Open-circuit voltage','V',3,round(v.reading,3))}
 ];},
 tableHeaders:['Reading status','Open-circuit voltage (V)'],
 display(p,t,stage){let s=rect(25,95,108,123,'#c2d5df','rx="9" fill-opacity=".17" stroke="#b5d7de"')+rect(187,95,108,123,'#b4d4e1','rx="9" fill-opacity=".15" stroke="#b5d7de"')+rect(30,136,98,77,'#94c8cb','opacity=".38" rx="3"')+rect(192,136,98,77,'#3a97c8','opacity=".58" rx="3"');
 if(stage>=1)s+=rect(65,75,17,128,'#bac6cd','stroke="#f0f3f3"');if(stage>=2)s+=rect(238,75,17,128,'#c58b5c','stroke="#e9c29e"');if(stage>=3){if(p.bridge==='yes')s+='<path d="M115 163V104Q115 84 135 84H185Q205 84 205 104V163" stroke="#d9d9b2" stroke-width="13" fill="none"/><path d="M115 163V104Q115 84 135 84H185Q205 84 205 104V163" stroke="#8caeb1" stroke-width="4" fill="none"/>';s+='<path d="M74 75V45H127M247 75V45H193" fill="none" stroke="#f2ce91" stroke-width="2"/>'+rect(126,24,68,42,'#203d45','rx="6" stroke="#b1c8ca"')+text(160,50,t>=3?(p.bridge==='yes'?M.cell(+p.zn,+p.cu).reading.toFixed(3)+' V':'—'):'—','#f4db9b',12,'middle');}
 return s+text(48,233,'Zn / Zn²⁺')+text(202,233,'Cu²⁺ / Cu')+text(37,63,'− anode')+text(215,63,'+ cathode')+(stage>=3?text(160,76,p.bridge==='yes'?'Salt bridge':'No bridge','#e9ead1',10,'middle'):'')+text(79,249,p.zn+' mol/L','#b8d6de',10,'middle')+text(241,249,p.cu+' mol/L','#b8d6de',10,'middle');},
 live(p,t,stage){return stage<3?'Not measured':t<3?'Ready / settling…':p.bridge==='yes'?M.cell(+p.zn,+p.cu).reading.toFixed(3)+' V':'No stable reading — voltage unavailable';}
},
'flower-dissection':{
 title:'Flower dissection',section:'Biology · Reproduction in plants',number:52,flower:true,
 fields:[],steps:['Examine the intact Hibiscus-type flower','Place the flower on a dissection tray'],duration:()=>4,action:'Remove next floral whorl',
 dissection:['Remove sepals (calyx)','Remove petals (corolla)','Remove staminal column','Expose pistil and ovary'],
 formula:'Calyx = sepals; corolla = petals; androecium = stamens; gynoecium = carpels.',
 hint:'Follow the dissection from the outside inward. The schematic shows a Hibiscus-type flower, not all flower types.',
 conclusion:'A Hibiscus-type flower has a calyx, corolla, numerous stamens fused into a staminal column, and a pistil with a superior ovary.',
 limits:'Schematic, not a photograph or a species-identification tool. The epicalyx and internal ovary locules are not modeled.',
 result:()=>[measure('Petals in the illustrated intact flower','petals',0,5),{label:'Stamens',unit:'',options:['Fused into a staminal column','Absent','All separate'],value:'Fused into a staminal column'},{label:'Ovary position',unit:'',options:['Superior','Inferior'],value:'Superior'}],
 display(p,t,stage){let s=rect(19,17,282,222,'#29434a','rx="12" stroke="#547378"');const q=Math.floor(t),cx=160,cy=117;if(q<1)for(let i=0;i<5;i++)s+='<ellipse cx="160" cy="52" rx="19" ry="48" fill="#5e8a59" stroke="#87b883" transform="rotate('+(i*72)+' 160 117)"/>';if(q<2)for(let i=0;i<5;i++)s+='<ellipse cx="160" cy="65" rx="37" ry="52" fill="#ce547d" stroke="#e78eac" transform="rotate('+(i*72+36)+' 160 117)"/>';s+='<ellipse cx="160" cy="157" rx="16" ry="22" fill="#78a66c" stroke="#a9cf89"/><path d="M160 157V59" stroke="#d5c391" stroke-width="6"/>';if(q<3){s+='<path d="M160 151V89" stroke="#e3bc72" stroke-width="19"/>';for(let i=0;i<12;i++){const a=i*Math.PI/6,x=160+Math.cos(a)*23,y=102+Math.sin(a)*22;s+=line(160,109,x,y,'#efc682',1.5)+'<ellipse cx="'+x+'" cy="'+y+'" rx="5" ry="3" fill="#f5d35d"/>';}}for(let i=0;i<5;i++){let a=i*2*Math.PI/5;s+='<circle cx="'+(160+Math.cos(a)*9)+'" cy="'+(57+Math.sin(a)*8)+'" r="4" fill="#d85c70"/>';}if(q>=3)s+=line(176,157,222,176,'#c6e6e0')+text(225,180,'Ovary')+line(165,80,222,64,'#c6e6e0')+text(225,68,'Style')+text(178,51,'Stigma','#d8e9e9',10);return s+text(cx,227,q===0?'Intact flower':q===1?'Sepals removed':q===2?'Petals removed':q===3?'Staminal column removed':'Pistil exposed','#f4db9b',12,'middle');},
 live:(p,t)=>['Intact flower','Calyx removed','Corolla removed','Androecium removed','Gynoecium exposed'][Math.floor(t)]||'Dissection complete'
},
'hookes-law':{
 title:"Hooke’s law",section:'Physics · Mechanical properties',number:53,
 fields:[field('k','Spring stiffness (N/m)',opts([10,20,30]),20),field('mass','Added mass (g)',opts([0,50,100,150,200],' g'),100)],
 steps:['Suspend the spring from the stand','Mark its unloaded reference length','Select the load without exceeding the model elastic range'],
 duration:()=>3,action:'Apply load',formula:'F = mg; extension x = F/k. In the linear elastic region, F = kx.',
 hint:'Read extension from the unloaded reference, not total spring length. Convert centimetres to metres to find k.',
 conclusion:'For a fixed ideal spring within its elastic range, extension is proportional to applied force.',
 limits:'Ideal massless spring and static equilibrium, with g = 9.81 m/s². No oscillatory dynamics, hysteresis or permanent deformation. The model only includes loads within the chosen elastic range.',
 result(p){const q=M.hooke(+p.mass,+p.k),x=round(q.extension*100,2);return [measure('Extension from reference','cm',2,x),measure('Applied weight','N',3,round(q.force,3))];},
 display(p,t,stage){const q=M.hooke(+p.mass,+p.k),x=stage<3?0:q.extension*Math.min(1,t/3)*100,yy=111+x*5;let s=rect(35,218,95,12,'#acbbc1','rx="3"')+rect(61,20,7,200,'#adbcc3','rx="2"')+line(65,23,165,23,'#c5d5db',5)+line(160,23,160,34,'#dce9e9',2);let d='M160 34';for(let i=0;i<14;i++)d+='L'+(i%2===0?147:173)+' '+(34+(yy-34)*(i+1)/15);d+='L160 '+yy;s+='<path d="'+d+'" stroke="#d3dfdf" stroke-width="2.3" fill="none"/>'+line(132,111,220,111,'#eac47c',2)+axis(225,111,100,10,i=>(i*2).toFixed(0),1);if(stage>=3&&+p.mass>0&&t>0)s+=rect(138,yy,44,22,'#d0a76d','rx="3" stroke="#ead0a4"')+text(160,yy+15,p.mass+' g','#20373c',10,'middle');return s+text(235,101,'cm')+text(14,245,'Unloaded reference → extension '+x.toFixed(2)+' cm','#f4db9b',12);},
 live(p,t,stage){return (stage<3?0:M.hooke(+p.mass,+p.k).extension*100*Math.min(1,t/3)).toFixed(2)+' cm extension';}
},
'surface-tension':{
 title:'Surface tension by capillary rise',section:'Physics · Mechanical properties',number:54,
 fields:[field('fluid','Liquid',[['water','Water'],['ethanol','Ethanol (virtual only)']],'water'),field('radius','Capillary internal radius (mm)',opts([0.25,0.5,0.75,1],' mm'),0.5)],
 steps:['Fill the beaker with the chosen liquid','Position a clean vertical capillary tube','Mark the outside liquid level as the height reference'],
 duration:()=>5,action:'Observe equilibrium rise',formula:'γ = ρgrh / (2 cos θ). Here θ = 0°, so γ = ρgrh/2. Convert radius and height to metres.',
 hint:'Read the meniscus height above the outside liquid level. Use internal radius, not diameter. Density: water 998 kg/m³; ethanol 789 kg/m³; g = 9.81 m/s².',
 conclusion:'For the same liquid and contact angle, narrower capillaries give a greater rise. Surface tension is obtained from the equilibrium height.',
 limits:'Ideal wetting (zero contact angle), cylindrical tube, negligible reservoir drop and static equilibrium. Water and ethanol properties are approximate room-temperature values. The liquid rise and tube radius are visually exaggerated; no real ethanol handling is required.',
 result(p){const h=round(M.capillary(p.fluid,+p.radius)*1000,1);return [measure('Equilibrium rise','mm',1,h),measure('Surface tension','N/m',3,round(M.gamma(p.fluid,+p.radius,h),3))];},
 display(p,t,stage){const h=stage<3?0:M.capillary(p.fluid,+p.radius)*1000*Math.min(1,t/5),y=185-h*2.3,w=10+Number(p.radius)*7;return rect(43,116,220,110,'#c6e5e8','rx="10" fill-opacity=".12" stroke="#aacdd4"')+rect(47,185,212,36,'#5bafc8','rx="3" opacity=".55"')+rect(151-w/2,22,w,186,'#d6eff1','rx="2" fill-opacity=".2" stroke="#d7ebed" stroke-width="1.5"')+rect(153-w/2,y,w-4,208-y,'#72c5d5','opacity=".78"')+'<path d="M'+(153-w/2)+' '+y+'Q151 '+(y+5)+' '+(149+w/2)+' '+y+'" fill="none" stroke="#d8f2f4"/>'+line(100,185,228,185,'#ecc67d',2)+axis(221,185,161,11.5,i=>(i*5).toFixed(0))+text(235,17,'mm','#d8e9e9',10)+text(23,105,'Capillary tube')+text(24,241,'Outside level = zero · rise '+h.toFixed(1)+' mm','#f4db9b',11);},
 live(p,t,stage){return (stage<3?0:M.capillary(p.fluid,+p.radius)*1000*Math.min(1,t/5)).toFixed(1)+' mm rise';}
}
};
root.ExpansionDefs=defs;
})(this);