const test=require('node:test'),assert=require('node:assert/strict'),M=require('./model.js');
const near=(a,b,tol=1e-9,msg)=>assert.ok(Math.abs(a-b)<=tol,(msg||'')+` ${a} vs ${b}`);
const dist=(P,Q)=>Math.hypot(P.s-Q.s,P.t-Q.t);
const grid=[];for(let a=15;a<=60;a+=5)for(let b=0;b<=90;b+=5)for(const v of [0.2,0.5,1])grid.push([a,b,M.planeDistance(a,v)]);

test('classification follows the NCERT rule for α and β',()=>{
 assert.equal(M.classify(30,90,0.3),'circle');assert.equal(M.classify(30,60,0.3),'ellipse');assert.equal(M.classify(30,30,0.3),'parabola');
 assert.equal(M.classify(30,10,0.3),'hyperbola');assert.equal(M.classify(30,0,0.3),'hyperbola');
 assert.equal(M.classify(30,60,0),'point');assert.equal(M.classify(30,90,0),'point');assert.equal(M.classify(30,30,0),'line');assert.equal(M.classify(30,10,0),'pair');
});

test('every section point lies on both the cone and the plane',()=>{
 for(const [a,b,p] of grid.concat([[30,30,0],[30,10,0],[45,0,0]]))for(const path of M.sectionPaths(a,b,p,40))for(const pt of path){
  const X=M.toSpace(b,p,pt.s,pt.t),bb=b*Math.PI/180;
  assert.ok(M.onCone(a,X,1e-7),`off cone α=${a} β=${b} p=${p}`);
  near(-Math.cos(bb)*X.x+Math.sin(bb)*X.z,p,1e-12,'off plane');
  assert.ok(Math.abs(X.z)<=M.H+1e-9,'outside drawn cone');
 }
});

test('eccentricity equals cos β ÷ cos α and its range matches the type',()=>{
 for(const [a,b,p] of grid){const f=M.features(a,b,p),e=Math.cos(b*Math.PI/180)/Math.cos(a*Math.PI/180);
  if(f.type==='circle')assert.equal(f.e,0);else if(f.type==='parabola')assert.equal(f.e,1);else near(f.e,e,1e-9,`α=${a} β=${b}`);
  near(M.eccentricity(a,b),f.type==='circle'?0:f.type==='parabola'?1:e,1e-12);
  if(f.type==='ellipse')assert.ok(f.e>0&&f.e<1);if(f.type==='hyperbola')assert.ok(f.e>1);
 }
 near(M.eccentricity(30,60),0.5/Math.cos(Math.PI/6),1e-12);near(M.eccentricity(30,60),0.57735,1e-5);
});

test('focal properties hold for every sampled point',()=>{
 for(const [a,b,p] of grid){const f=M.features(a,b,p);
  for(const path of M.sectionPaths(a,b,p,30))for(const P of path){
   if(f.type==='circle')near(dist(P,f.centre),f.a,1e-9,'circle radius');
   if(f.type==='ellipse')near(dist(P,f.foci[0])+dist(P,f.foci[1]),2*f.a,1e-8,`ellipse α=${a} β=${b}`);
   if(f.type==='hyperbola')near(Math.abs(dist(P,f.foci[0])-dist(P,f.foci[1])),2*f.a,1e-8,`hyperbola α=${a} β=${b}`);
   if(f.type==='parabola')near(dist(P,f.foci[0]),Math.abs(P.s-f.directrices[0].s),1e-9,'parabola focus–directrix');
   // Focus–directrix ratio = e (nearest focus and its directrix).
   if((f.type==='ellipse'||f.type==='hyperbola')&&f.along==='s'){const i=Math.abs(P.s-f.directrices[0].s)<Math.abs(P.s-f.directrices[1].s)?0:1;near(dist(P,f.foci[i])/Math.abs(P.s-f.directrices[i].s),f.e,1e-8,'PF/PD');}
  }
 }
});

test('hyperbolas cut both nappes; ellipses, circles and parabolas cut one',()=>{
 for(const [a,b,p] of grid){const type=M.classify(a,b,p),zs=M.sectionPaths(a,b,p,30).flat().map(P=>M.toSpace(b,p,P.s,P.t).z);
  assert.ok(zs.length>1,`nothing drawn α=${a} β=${b} p=${p}`);
  if(type==='hyperbola'){
   // The two vertices (t = 0) lie on opposite nappes, even if one is beyond the drawn cone.
   const {A,B,C}=M.coefficients(a,b,p),r=Math.sqrt(B*B-4*A*C),z=s=>M.toSpace(b,p,s,0).z;
   assert.ok(z((-B-r)/(2*A))*z((-B+r)/(2*A))<0,`hyperbola α=${a} β=${b}`);
   assert.ok(zs.some(z=>z>1e-6),'upper branch visible');
  }else assert.ok(zs.every(z=>z>-1e-9),`${type} α=${a} β=${b} p=${p}`);}
 // With the plane parallel to the axis both branches are on screen.
 for(let a=15;a<=60;a+=5){const p=M.planeDistance(a,1),zs=M.sectionPaths(a,0,p).flat().map(P=>M.toSpace(0,p,P.s,P.t).z);assert.ok(zs.some(z=>z>0)&&zs.some(z=>z<0),'α='+a);}
});

test('closed curves are closed and open curves reach the edge of the cone',()=>{
 const ell=M.sectionPaths(30,60,0.3);assert.equal(ell.length,1);const e=ell[0];near(e[0].s,e[e.length-1].s,1e-12);near(e[0].t,e[e.length-1].t,1e-6);
 const par=M.sectionPaths(30,30,0.3);assert.equal(par.length,1);near(Math.abs(M.toSpace(30,0.3,par[0][0].s,par[0][0].t).z),M.H,1e-9);
 assert.equal(M.sectionPaths(30,10,0.3).length,2);
 assert.deepEqual(M.sectionPaths(30,60,0),[[{s:0,t:0}]]);
});

test('student checking',()=>{
 assert.equal(M.check(30,60,0.3,{type:'ellipse',e:'0.58'}),'ok');assert.equal(M.check(30,60,0.3,{type:'ellipse',e:'0.577'}),'ok');
 assert.equal(M.check(30,60,0.3,{type:'hyperbola',e:'0.58'}),'type');assert.equal(M.check(30,60,0.3,{type:'ellipse',e:'0.60'}),'e');
 assert.equal(M.check(30,60,0.3,{type:'ellipse',e:''}),'e');assert.equal(M.check(30,30,0.3,{type:'parabola',e:'1'}),'ok');
 assert.equal(M.check(30,90,0.3,{type:'circle',e:'0'}),'ok');assert.equal(M.check(30,10,0,{type:'pair'}),'ok');
});

test('each preset gives its conic, fully visible where geometry allows',()=>{
 for(let a=15;a<=60;a++)for(const v of [0.3,0.8,1]){
  for(const name of ['circle','ellipse','parabola','hyperbola']){const set=M.preset(name,a,v),p=M.planeDistance(a,set.v);assert.equal(M.classify(a,set.beta,p),name,`${name} α=${a}`);}
  const h=M.preset('hyperbola',a,v);assert.equal(M.sectionPaths(a,h.beta,M.planeDistance(a,h.v)).length,2,'both branches α='+a+' v='+v);
  const c=M.preset('circle',a,v),iv=M.intervals(a,c.beta,M.planeDistance(a,c.v));assert.ok(iv.length===1&&iv[0].za&&iv[0].zb,'closed circle');
  assert.equal(M.classify(a,M.preset('ellipse',a,v).beta,0),'point');
 }
 assert.equal(M.preset('vertex',30,0.8).v,0);assert.equal(M.preset('circle',30,0).v,0.8);assert.throws(()=>M.preset('spiral',30,1));
});
