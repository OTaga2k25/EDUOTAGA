/* Conic sections model: a double right circular cone cut by a plane.
   DOM-free. Cone: x² + y² = z² tan²α (vertex at the origin, axis along z).
   Plane: n·X = p with n = (−cos β, 0, sin β), so β is the angle between the
   plane and the axis and p is the plane's distance from the vertex.
   Points of the plane: X(s, t) = p·n + s·(sin β, 0, cos β) + t·(0, 1, 0).
   Substituting gives the section in the plane's own coordinates:
   t² = A s² + B s + C (exact; no sampling assumptions). */
(function(root){
'use strict';
const H=1,EPS=1e-9,rad=d=>d*Math.PI/180;

/* NCERT convention: α = semi-vertical angle, β = angle between plane and axis. */
function classify(alphaDeg,betaDeg,p){
 const through=Math.abs(p)<EPS,d=betaDeg-alphaDeg;
 if(through)return Math.abs(d)<EPS?'line':d>0?'point':'pair';
 if(Math.abs(betaDeg-90)<EPS)return 'circle';
 return Math.abs(d)<EPS?'parabola':d>0?'ellipse':'hyperbola';
}
const NAMES={circle:'Circle',ellipse:'Ellipse',parabola:'Parabola',hyperbola:'Hyperbola',point:'A point',line:'A straight line',pair:'A pair of intersecting lines'};
/* e = cos β / cos α for the non-degenerate sections. */
function eccentricity(alphaDeg,betaDeg){const type=classify(alphaDeg,betaDeg,1);if(type==='circle')return 0;if(type==='parabola')return 1;return Math.cos(rad(betaDeg))/Math.cos(rad(alphaDeg));}

function coefficients(alphaDeg,betaDeg,p){
 const a=rad(alphaDeg),b=rad(betaDeg),k2=Math.tan(a)**2,sb=Math.sin(b),cb=Math.cos(b),type=classify(alphaDeg,betaDeg,p);
 let A=k2*cb*cb-sb*sb;if(type==='parabola'||type==='line')A=0;
 const B=Math.abs(p)<EPS?0:2*p*sb*cb*(1+k2),C=Math.abs(p)<EPS?0:p*p*(k2*sb*sb-cb*cb);
 return {A,B,C,type};
}
function toSpace(betaDeg,p,s,t){const b=rad(betaDeg),sb=Math.sin(b),cb=Math.cos(b);return {x:-p*cb+s*sb,y:t,z:p*sb+s*cb};}
function onCone(alphaDeg,P,tol=1e-9){return Math.abs(P.x*P.x+P.y*P.y-(Math.tan(rad(alphaDeg))*P.z)**2)<=tol*Math.max(1,P.z*P.z);}

/* Range of s for which the plane stays near the drawn cone: |z| ≤ H and
   |x| ≤ 1.3 R. Every point of the cone itself has |x| ≤ R, so the x limit
   never cuts the section; it only keeps the drawn plane a sensible size. */
function sRange(alphaDeg,betaDeg,p){
 const b=rad(betaDeg),sb=Math.sin(b),cb=Math.cos(b),R=Math.tan(rad(alphaDeg))*H;let lo=-Infinity,hi=Infinity;
 if(cb>1e-9){lo=(-H-p*sb)/cb;hi=(H-p*sb)/cb;}
 if(sb>1e-9){lo=Math.max(lo,(-1.3*R+p*cb)/sb);hi=Math.min(hi,(1.3*R+p*cb)/sb);}
 return [lo,hi];
}
/* Intervals of s inside the range where t² = q(s) ≥ 0, each flagged where t = 0 at an end. */
function intervals(alphaDeg,betaDeg,p){
 const {A,B,C,type}=coefficients(alphaDeg,betaDeg,p),[L,U]=sRange(alphaDeg,betaDeg,p),q=s=>A*s*s+B*s+C;
 if(type==='point')return [{a:0,b:0,za:true,zb:true}];
 const roots=[];
 if(Math.abs(A)<1e-15){if(Math.abs(B)>1e-15)roots.push(-C/B);}
 else{const disc=B*B-4*A*C;if(disc>=0){const r=Math.sqrt(disc);roots.push((-B-r)/(2*A),(-B+r)/(2*A));}}
 const cuts=[L,...roots.filter(r=>r>L&&r<U).sort((x,y)=>x-y),U],isRoot=s=>roots.some(r=>Math.abs(r-s)<1e-12);
 const out=[];
 for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1];if(b-a<1e-12)continue;if(q((a+b)/2)>=-1e-12)out.push({a,b,za:isRoot(a)||Math.abs(q(a))<1e-12,zb:isRoot(b)||Math.abs(q(b))<1e-12});}
 return out;
}
/* Section as polylines in plane coordinates (s, t). */
function sectionPaths(alphaDeg,betaDeg,p,n=160){
 const {A,B,C,type}=coefficients(alphaDeg,betaDeg,p),q=s=>Math.max(0,A*s*s+B*s+C),paths=[];
 if(type==='point')return [[{s:0,t:0}]];
 for(const iv of intervals(alphaDeg,betaDeg,p)){
  const pts=[];for(let i=0;i<=n;i++){const u=(1-Math.cos(Math.PI*i/n))/2;pts.push(iv.a+(iv.b-iv.a)*u);}
  const up=pts.map(s=>({s,t:Math.sqrt(q(s))})),dn=pts.map(s=>({s,t:-Math.sqrt(q(s))}));
  if(iv.za&&iv.zb)paths.push(up.concat(dn.slice().reverse()));
  else if(iv.za)paths.push(up.slice().reverse().concat(dn.slice(1)));
  else if(iv.zb)paths.push(up.concat(dn.slice(0,-1).reverse()));
  else{paths.push(up);paths.push(dn);}
 }
 return paths;
}
/* Centre, axes, foci and directrices of the section, in plane coordinates. */
function features(alphaDeg,betaDeg,p){
 const {A,B,C,type}=coefficients(alphaDeg,betaDeg,p),e=eccentricity(alphaDeg,betaDeg);
 if(type==='circle'){const r=Math.sqrt(C);return {type,e:0,centre:{s:0,t:0},a:r,b:r,foci:[{s:0,t:0}],directrices:[]};}
 if(type==='parabola'){const v=-C/B,f=B/4;return {type,e:1,vertex:{s:v,t:0},focal:f,foci:[{s:v+f,t:0}],directrices:[{s:v-f}]};}
 if(type==='ellipse'||type==='hyperbola'){
  const s0=-B/(2*A),R=C-B*B/(4*A);
  if(type==='ellipse'){const as=Math.sqrt(R/-A),bt=Math.sqrt(R);const along=as>=bt?'s':'t',a=Math.max(as,bt),b=Math.min(as,bt),c=Math.sqrt(a*a-b*b);
   const foci=along==='s'?[{s:s0-c,t:0},{s:s0+c,t:0}]:[{s:s0,t:-c},{s:s0,t:c}];return {type,e:c/a,centre:{s:s0,t:0},a,b,along,foci,directrices:along==='s'?[{s:s0-a*a/c},{s:s0+a*a/c}]:[]};}
  const along=R<0?'s':'t',a=along==='s'?Math.sqrt(-R/A):Math.sqrt(R),b=along==='s'?Math.sqrt(-R):Math.sqrt(R/A),c=Math.sqrt(a*a+b*b);
  const foci=along==='s'?[{s:s0-c,t:0},{s:s0+c,t:0}]:[{s:s0,t:-c},{s:s0,t:c}];return {type,e:c/a,centre:{s:s0,t:0},a,b,along,foci,directrices:along==='s'?[{s:s0-a*a/c},{s:s0+a*a/c}]:[]};
 }
 return {type,e:null,foci:[],directrices:[]};
}
/* Plane distance from a 0–1 slider. Scaling by sin α keeps the cut on the drawn
   cone (|z| ≤ H) even when the plane is parallel to the axis: p < tan α. */
function planeDistance(alphaDeg,v){return Math.max(0,Math.min(1,v))*0.9*Math.sin(rad(alphaDeg));}
/* Quick settings. The hyperbola preset uses β = α/4 at distance ≤ 0.8 so both
   branches (both nappes) are visible for every α from 15° to 60°. */
function preset(name,alphaDeg,v){
 const keep=v>0?v:0.8;
 switch(name){
  case 'circle':return {beta:90,v:keep};
  case 'ellipse':return {beta:Math.round((alphaDeg+90)/2),v:keep};
  case 'parabola':return {beta:alphaDeg,v:keep};
  case 'hyperbola':return {beta:Math.round(alphaDeg/4),v:Math.min(keep,0.8)};
  case 'vertex':return {v:0};
 }
 throw new Error('Unknown preset: '+name);
}
/* Checks a student's observation: conic type and e to 2 decimal places. */
function check(alphaDeg,betaDeg,p,inputs){
 const type=classify(alphaDeg,betaDeg,p);if(inputs.type!==type)return 'type';
 if(['point','line','pair'].includes(type))return 'ok';
 const e=Number(String(inputs.e??'').trim());if(String(inputs.e??'').trim()===''||!Number.isFinite(e)||Math.abs(e-eccentricity(alphaDeg,betaDeg))>0.005+1e-12)return 'e';
 return 'ok';
}
const api={H,planeDistance,preset,classify,NAMES,eccentricity,coefficients,toSpace,onCone,sRange,intervals,sectionPaths,features,check};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ConicLab=api;
})(this);
