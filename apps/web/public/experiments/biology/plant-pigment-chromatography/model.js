/* Illustrative ascending paper chromatography, distances in cm. */
(function(root){
  const PIGMENTS=[
    {id:'b',name:'Chlorophyll b',color:'Yellow-green',fill:'#91a83c',rf:.28},
    {id:'a',name:'Chlorophyll a',color:'Blue-green',fill:'#31846a',rf:.45},
    {id:'x',name:'Xanthophyll',color:'Yellow',fill:'#e6c33f',rf:.67},
    {id:'c',name:'Carotene',color:'Orange',fill:'#e99129',rf:.9}
  ];
  const MAX_FRONT=9, round=v=>Math.round(v*10)/10;
  function newSample(seed){
    let s=seed>>>0;return PIGMENTS.map(p=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return {...p,rf:p.rf+(s/4294967296-.5)*.06};});
  }
  function frontAt(seconds){return Math.min(MAX_FRONT,MAX_FRONT*Math.sqrt(Math.max(0,seconds)/600));}
  function bands(sample,front){return sample.map(p=>({...p,distance:front*p.rf}));}
  function rf(distance,front){return Number.isFinite(distance)&&Number.isFinite(front)&&front>0&&distance>=0&&distance<=front?distance/front:null;}
  function decimal(v){return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(v).trim())?Number(v):NaN;}
  function reading(v,truth){return Number.isFinite(decimal(v))&&Math.abs(decimal(v)-round(truth))<.051;}
  const api={PIGMENTS,MAX_FRONT,round,newSample,frontAt,bands,rf,decimal,reading};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Chroma=api;
})(this);
