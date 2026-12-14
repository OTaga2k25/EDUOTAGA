import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import * as D from '../apps/web/public/experiments/physics/convex-lens-displacement-3d/src/physics.mjs';
import * as L from '../apps/web/public/experiments/physics/liquid-lens-refractive-index-3d/src/physics.mjs';
import * as P from '../apps/web/public/experiments/physics/prism-minimum-deviation-3d/src/physics.mjs';
import * as C from '../apps/web/public/experiments/physics/concave-lens-combination-3d/src/physics.mjs';
import * as G from '../apps/web/public/experiments/physics/glass-slab-microscope-3d/src/physics.mjs';
import * as T from '../apps/web/public/experiments/physics/tangent-galvanometer-3d/src/physics.mjs';
import * as S from '../apps/web/public/experiments/physics/sonometer-tension-3d/src/physics.mjs';
import * as M from '../apps/web/public/experiments/physics/concave-mirror-3d/src/physics.mjs';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const E=require('../apps/web/public/experiments/shared/expansion-model.js');
const near=(a,b,t=1e-9)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=t, a+' != '+b);
const deg=Math.PI/180;
test('Independent optical conjugate and focal distance checks',()=>{
 let cases=0;
 for(let seed=1;seed<=100;seed++){
  for(const core of [D,C,M]){
   const {f}=core.newLens(seed);
   for(const u of [f-1,f,f+.1,1.5*f,2*f,3*f]){
    const v=core.imageDistance(f,u);
    if(u<=f)assert.equal(v,null);else {near(1/u+1/v,1/f);near(core.focalLength(u,v),f);}
    cases++;
   }
  }
  const {f}=D.newLens(seed);
  for(const distance of [3*f,4*f,4*f+1,5*f,6*f]){
   const p=D.conjugates(f,distance);
   if(distance<4*f)assert.equal(p.length,0);else if(distance===4*f)assert.equal(p.length,1);else {assert.equal(p.length,2);near(p[0]+p[1],distance);near(p[0]*p[1],distance*f);near(D.fDisplacement(distance,p[1]-p[0]),f);}
   cases++;
  }
  const pair=C.newPair(seed);near(1/pair.F,1/pair.f1+1/pair.f2);near(C.concaveF(pair.f1,pair.F),pair.f2);
  const l=L.newSetup(seed);const F=L.combinedF(l);near(L.imageHeight(F,F),F);near(L.indexFrom(l.R,L.fLiquidFrom(l.f1,F)),l.liq.n);assert.ok(L.atNoParallax(F,F));
  const g=G.newGlass(seed);for(let k=0;k<3;k++){const r1=G.markReading(g),r2=G.imageReading(g,k),r3=G.topReading(g,k);assert.ok(r1<r2&&r2<r3);near(G.indexFrom(r1,r2,r3),g.n);}
  cases+=5;
 }console.log(cases+' optical reference cases');
});
test('Prism refraction agrees with Snell law and geometric exit face',()=>{
 let cases=0;
 for(let k=0;k<=36;k++){const n=1.48+.005*k;
  const i=Math.asin(n/2)/deg;near(P.indexFrom(P.minDeviation(n)),n);near(P.analytic(n,i).delta,P.minDeviation(n));
  for(let a=30;a<=75;a++){
   const x=P.analytic(n,a),r=P.trace(n,a);assert.equal(x.tir,r.tir);near(Math.sin(a*deg),n*Math.sin(x.r1*deg));near(x.r1+x.r2,60);
   if(!x.tir){near(n*Math.sin(x.r2*deg),Math.sin(x.e*deg));near(x.delta,r.deltaDeg,1e-8);const [,v,b]=r.verts;const d={x:b.x-v.x,y:b.y-v.y};const t=((r.exit.x-v.x)*d.x+(r.exit.y-v.y)*d.y)/(d.x*d.x+d.y*d.y);assert.ok(t>=-1e-9&&t<=1+1e-9);}
   cases++;
  }
 }console.log(cases+' prism cases');
});
test('Independent magnetic and sonometer reference checks',()=>{
 let cases=0;
 for(let seed=1;seed<=100;seed++){const g=T.newSetup(seed),s=S.newSession(seed);
  for(const n of T.TURNS)for(const I of [.1,.3,.7,1]){const b=(4*Math.PI*1e-7)*n*I/(2*g.r);near(T.needleAzimuth(g,n,I,0,1),Math.atan(b/g.BH)/deg);near(T.needleAzimuth(g,n,I,0,-1),-Math.atan(b/g.BH)/deg);const th=T.needleAzimuth(g,n,I,0,1);near(T.BHfrom(n,T.reductionFactor(I,th),g.r),g.BH);cases++;}
  for(const n of [0,1,2,3,4])for(const f of S.KNOWN_FORKS){const tension=(.5+.5*n)*9.8;near(S.tension(n),tension);const expected=100*Math.sqrt(tension/S.MU)/(2*f);assert.ok(Math.abs(S.resonanceL(s,f,n)-expected-s.endCorr)<=.060000001);cases++;}
 }console.log(cases+' magnetic/string cases');
});
test('Independent equilibrium and solution chemistry reference checks',()=>{
 let cases=0;for(const k of [10,20,30])for(const grams of [0,50,100,150,200]){const q=E.hooke(grams,k);near(q.force,grams*.00981);near(q.extension*k,q.force);cases++;}
 for(const fluid of ['water','ethanol'])for(const r of [.25,.5,.75,1]){const h=E.capillary(fluid,r);near(E.liquids[fluid].density*9.81*Math.PI*(r/1000)**2*h,2*Math.PI*(r/1000)*E.liquids[fluid].gamma);near(E.gamma(fluid,r,h*1000),E.liquids[fluid].gamma);cases++;}
 for(const zn of [.1,.5,1])for(const cu of [.1,.5,1]){near(E.cell(zn,cu).reading,1.10-.02957967484*Math.log10(zn/cu),1e-6);assert.equal(E.cell(zn,cu,false).reading,null);cases++;}
 for(const c of [.025,.05,.075,.1])for(const temp of [15,25,35]){near(E.kinetics(c,temp)*c*2**((temp-25)/10),3.6);cases++;}
 console.log(cases+' equilibrium/chemistry cases');
});
test('Shipped optics ray expressions stay finite at the focal plane and converge correctly',()=>{
 const variants=[
 ['convex-lens-displacement-3d',/let C=new Dt\(ft,Gt\+\(\(Gt-de-4\)\/W\.u-\(Gt-de\)\/W\.f\)\*\(ft-Tt\),0\);/,'W','de','Gt','ft','Tt'],
 ['concave-lens-combination-3d',/let ht=new gt\(Pt,st\+\(\(st-ue-4\)\/Et\.u-\(st-ue\)\/Et\.f\)\*\(Pt-it\),0\);/,'Et','ue','st','Pt','it'],
 ['concave-mirror-3d',/let ue=\(te-fe-4\)\/Et\.u-\(te-fe\)\/Et\.f,Pe=rt-It>0\?rt-It:40,Ge=new gt\(rt-Pe,te\+ue\*Pe,Bo\);/,'Et','fe','te','It','rt']
 ];
 let cases=0;
 for(const [id,pattern] of variants){
  const root=new URL('../apps/web/public/experiments/physics/'+id+'/',import.meta.url);
  const bundle=readFileSync(new URL('script.js',root),'utf8');new Script(bundle);const match=bundle.match(pattern);assert.ok(match,id+' deployed geometry expression missing');
  const source=readFileSync(new URL('src/scene.mjs',root),'utf8');const expression=source.match(/const slope = (.*);/)[1];
  const slope=new Function('ly','AX','PH','S','return '+expression);
  for(let f=10;f<=22;f+=.5)for(const u of [f-.1,f,f+.1,1.5*f,2*f,3*f]){
   const slopes=[-4,0,4].map(h=>slope(h+12,12,{OBJ_H:4},{u,f}));
   assert.ok(slopes.every(Number.isFinite));if(u===f)slopes.forEach(x=>near(x,-4/f));
   else{const v=1/(1/f-1/u);slopes.forEach((x,i)=>near([-4,0,4][i]+x*v,-4*v/u,1e-8));}
   cases++;
  }
 }console.log(cases+' focal-plane geometry cases');
});