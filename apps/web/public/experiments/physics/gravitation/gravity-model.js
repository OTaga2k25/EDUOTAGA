/* Ideal Newtonian two-body model, with consistent simulation units. */
(function(root){
  function acceleration(x,y,mu){const r=Math.max(1,Math.hypot(x,y)),k=-mu/(r*r*r);return {x:k*x,y:k*y};}
  function step(p,cx,cy,mu,dt){
    const a=acceleration(p.x-cx,p.y-cy,mu);
    p.vx+=a.x*dt/2;p.vy+=a.y*dt/2;
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    const b=acceleration(p.x-cx,p.y-cy,mu);
    p.vx+=b.x*dt/2;p.vy+=b.y*dt/2;
    return Math.hypot(p.x-cx,p.y-cy);
  }
  function elements(p,cx,cy,mu){
    const x=p.x-cx,y=p.y-cy,r=Math.hypot(x,y),v2=p.vx*p.vx+p.vy*p.vy;
    const energy=v2/2-mu/r,h=x*p.vy-y*p.vx;
    const ecc=Math.sqrt(Math.max(0,1+2*energy*h*h/(mu*mu)));
    const peri=h*h/(mu*(1+ecc)),a=energy<0?-mu/(2*energy):Infinity;
    return {energy,h,ecc,peri,a,apo:energy<0?a*(1+ecc):Infinity};
  }
  const escapeSpeed=(mu,r)=>Math.sqrt(2*mu/r);
  function geostationary(p,cx,cy,mu,geo,angle){
    const e=elements(p,cx,cy,mu),r=Math.hypot(p.x-cx,p.y-cy);
    const phase=Math.atan2(Math.sin(Math.atan2(p.y-cy,p.x-cx)-angle),Math.cos(Math.atan2(p.y-cy,p.x-cx)-angle));
    return e.energy<0&&e.h>0&&e.ecc<.025&&Math.abs(e.a/geo-1)<.015&&Math.abs(r/geo-1)<.03&&Math.abs(phase)<.15;
  }
  const model={step,elements,escapeSpeed,geostationary};
  if(typeof module!=='undefined'&&module.exports)module.exports=model;else root.GravityModel=model;
})(this);
