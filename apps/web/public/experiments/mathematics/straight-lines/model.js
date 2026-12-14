/* DOM-free straight-line geometry. Coordinates are in mathematical units. */
(function(root){const M=(function makeModel(){
  function analyze(x1,y1,x2,y2){
    if(![x1,y1,x2,y2].every(Number.isFinite))throw new TypeError("Finite coordinates required");
    const dx=x2-x1,dy=y2-y1;
    if(dx===0&&dy===0)return {dx,dy,kind:"coincident",slope:null,intercept:null};
    if(dx===0)return {dx,dy,kind:"vertical",slope:null,intercept:null,x:x1};
    const slope=dy/dx;
    return {dx,dy,kind:dy===0?"horizontal":slope>0?"positive":"negative",slope,intercept:y1-slope*x1};
  }
  function check(state,kind,answer){
    if(state.kind==="coincident")return false;
    if(kind!==state.kind)return false;
    const s=String(answer).trim().toLowerCase();
    if(state.kind==="vertical")return s==="undefined";
    if(!s)return false;
    const parts=s.split("/");
    if(parts.length>2||parts.some(p=>!p.trim()||!Number.isFinite(Number(p))))return false;
    const value=parts.length===2?Number(parts[0])/Number(parts[1]):Number(parts[0]);
    return Number.isFinite(value)&&Math.abs(value-state.slope)<=0.0050000001;
  }
  return {analyze,check};
})();if(typeof module==='object'&&module.exports)module.exports=M;else root.StraightLineLab=M;})(typeof globalThis==='object'?globalThis:this);
