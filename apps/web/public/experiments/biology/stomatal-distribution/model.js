/* Schematic, seeded epidermal fields; distances are illustrative. */
(function(root){
const TYPES={dicot:{name:'Hibiscus-type dicot',shape:'Kidney-shaped',upper:[5,9],lower:[17,23]},grass:{name:'Grass-type monocot',shape:'Dumbbell-shaped',upper:[12,18],lower:[12,18]}},SURFACES=['upper','lower'],AREA=Math.PI*.25**2;
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function field(seed,type,surface,n){
 if(!TYPES[type]||!SURFACES.includes(surface)||!Number.isInteger(n)||n<1||n>3)return null;
 const r=rng((seed^Math.imul(n,2654435761)^(type==='grass'?0x55aa7654:0x292d5531)^(surface==='upper'?0x8912af48:0x4e379df1))>>>0),[lo,hi]=TYPES[type][surface],count=lo+Math.floor(r()*(hi-lo+1)),sites=[];
 for(let y=60;y<=300;y+=40)for(let x=60;x<=300;x+=40)if(Math.hypot(x-180,y-180)<=132)sites.push({x,y});
 for(let i=sites.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[sites[i],sites[j]]=[sites[j],sites[i]];}
 return {type,surface,n,shape:TYPES[type].shape,stomata:sites.slice(0,count).map((p,i)=>({id:i,x:p.x+(r()-.5)*4,y:p.y+(r()-.5)*4,angle:type==='grass'?0:Math.round(r()*180),open:r()>.2}))};
}
function nextField(rows,type,surface){for(let n=1;n<=3;n++)if(!rows.some(r=>r.type===type&&r.surface===surface&&r.n===n))return n;return null;}
function parseCount(v){return /^\d+$/.test(String(v).trim())&&Number.isSafeInteger(Number(v))?Number(v):null;}
function density(count){return count/AREA;}
function summary(rows,type,surface){const a=rows.filter(r=>r.type===type&&r.surface===surface);const mean=a.length?a.reduce((s,r)=>s+r.count,0)/a.length:null;return {n:a.length,mean,density:mean===null?null:density(mean)};}
const api={TYPES,SURFACES,AREA,field,nextField,parseCount,density,summary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Stomata=api;
})(this);