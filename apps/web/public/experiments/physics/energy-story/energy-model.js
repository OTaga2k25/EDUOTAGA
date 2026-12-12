/* DOM-free energy model. All track energies are in consistent model units. */
(function(root){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hydroPower=(eta,rho,g,h,Q)=>eta*rho*g*h*Q;
  function advanceTrack(s,height,scale,loss,min,max,speedScale){
    if(s.stopped)return s;
    const available=Math.max(0,s.total-s.heat-scale*height(s.x));
    const slope=(height(s.x+0.1)-height(s.x-0.1))/0.2;
    let dir=s.dir||1;
    const step=clamp(Math.sqrt(2*available)*speedScale,0.35,5)/Math.hypot(1,slope);
    function candidate(d){
      const x=clamp(s.x+d*step,min,max), distance=Math.hypot(x-s.x,height(x)-height(s.x));
      return {x,heat:s.heat+loss*distance,need:scale*height(x)+s.heat+loss*distance};
    }
    let next=candidate(dir);
    // A resting object must not start moving on a flat track or at a minimum.
    if(available<1e-8){
      const other=candidate(-dir);
      if(next.need>=s.total-1e-9 && other.need>=s.total-1e-9)return {...s,stopped:true};
      if(next.need>=s.total-1e-9){dir=-dir;next=other;}
    }
    if(Math.abs(next.x-s.x)<1e-9){dir=-dir;next=candidate(dir);}
    if(next.need>s.total+1e-9){
      if(available<1e-8){
        dir=-dir;next=candidate(dir);
        if(next.need>s.total+1e-9||Math.abs(next.x-s.x)<1e-9)return {...s,dir,stopped:true};
      }else{
        let lo=0,hi=1;
        for(let k=0;k<35;k++){
          const f=(lo+hi)/2,x=s.x+(next.x-s.x)*f;
          const cost=scale*height(x)+s.heat+loss*Math.hypot(x-s.x,height(x)-height(s.x));
          if(cost<=s.total)lo=f;else hi=f;
        }
        const x=s.x+(next.x-s.x)*lo;
        return {...s,x,dir:-dir,heat:s.heat+loss*Math.hypot(x-s.x,height(x)-height(s.x))};
      }
    }
    return {...s,x:next.x,dir,heat:next.heat};
  }
  function ledger(s,height,scale){
    const pe=scale*height(s.x),ke=Math.max(0,s.total-s.heat-pe);
    return {pe,ke,heat:s.heat,total:pe+ke+s.heat};
  }
  const model={advanceTrack,ledger,hydroPower};
  if(typeof module!=='undefined'&&module.exports)module.exports=model;else root.EnergyModel=model;
})(this);
