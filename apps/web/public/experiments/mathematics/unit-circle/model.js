(function(root){const M=(function trigModel(){
 const EPS=1e-12;
 function angle(deg){if(!Number.isFinite(deg))throw Error("Invalid angle");const t=((deg%360)+360)%360;const r=t*Math.PI/180;const clean=x=>Math.abs(x)<EPS?0:Math.abs(x-1)<EPS?1:Math.abs(x+1)<EPS?-1:x;const sin=clean(Math.sin(r)),cos=clean(Math.cos(r));return {deg,t,rad:deg*Math.PI/180,sin,cos,tan:cos===0?null:sin/cos,quadrant:t%90===0?"Axis":String(Math.floor(t/90)+1)};}
 function check(target,answer){const s=String(answer).trim().toLowerCase();if(target===null)return s==="undefined";if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return false;return Math.abs(Number(s)-target)<=.0050000001;}
 return {angle,check};
})();if(typeof module==='object'&&module.exports)module.exports=M;else root.TrigLab=M;})(typeof globalThis==='object'?globalThis:this);
