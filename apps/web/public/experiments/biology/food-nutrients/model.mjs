// Qualitative idealized prepared extracts, not nutritional composition data.
export const samples={
 water:{label:'Distilled water (negative control)',starch:0,sugar:0,protein:0,lipid:0},
 starch:{label:'Starch solution (control)',starch:1,sugar:0,protein:0,lipid:0},
 glucose:{label:'Glucose solution (control)',starch:0,sugar:3,protein:0,lipid:0},
 sucrose:{label:'Pure sucrose solution',starch:0,sugar:0,protein:0,lipid:0},
 albumin:{label:'Albumin solution (control)',starch:0,sugar:0,protein:1,lipid:0},
 oil:{label:'Vegetable oil (control)',starch:0,sugar:0,protein:0,lipid:1},
 unknownA:{label:'Unknown food extract A',starch:1,sugar:1,protein:0,lipid:0},
 unknownB:{label:'Unknown food extract B',starch:0,sugar:2,protein:1,lipid:1},
 unknownC:{label:'Unknown food extract C',starch:1,sugar:0,protein:1,lipid:0}
};
export const tests={
 starch:{label:'Iodine · starch',steps:['Add iodine solution','Mix'],negative:['Yellow-brown','#a86b23'],positive:['Blue-black','#15233e']},
 sugar:{label:'Benedict’s · reducing sugars',steps:['Add Benedict’s reagent','Warm in virtual water bath','Cool tube'],negative:['Blue','#398ed0'],positive:['Brick-red precipitate','#ab3b24']},
 protein:{label:'Biuret · protein',steps:['Add prepared Biuret reagent','Mix'],negative:['Blue','#398ed0'],positive:['Violet','#8248ac']},
 lipid:{label:'Ethanol emulsion · lipids',steps:['Add ethanol','Mix extract','Transfer extract to water'],negative:['Clear, no emulsion','#d9f0f4'],positive:['Milky-white emulsion','#f3f2e8']}
};
export function outcome(sample,test){
 if(!Object.hasOwn(samples,sample)||!Object.hasOwn(tests,test))throw Error('Unknown setup');
 const level=samples[sample][test], positive=level>0;
 let [label,color]=positive?tests[test].positive:tests[test].negative;
 if(test==='sugar'&&positive){[label,color]=[['Green precipitate','#72a745'],['Orange precipitate','#e58a30'],tests.sugar.positive][level-1];}
 return {positive,label,color,cloudy:test==='lipid'&&positive,precipitate:test==='sugar'&&positive};
}
export function nextStep(test,stage,action){
 if(!Object.hasOwn(tests,test)||!Number.isInteger(stage)||stage<0||stage>=tests[test].steps.length)return null;
 return action===tests[test].steps[stage]?stage+1:null;
}
export function interpret(sample,test,stage,observation,conclusion){
 if(stage!==tests[test]?.steps.length)return {ok:false,reason:'Complete the test before interpreting.'};
 const result=outcome(sample,test);
 if(observation!==result.label)return {ok:false,reason:'Compare the observed colour or appearance with your selection.'};
 if(conclusion!==(result.positive?'detected':'not-detected'))return {ok:false,reason:'Check whether this observation is positive or negative.'};
 return {ok:true,result};
}
