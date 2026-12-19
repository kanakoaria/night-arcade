// Use the smaller effect bank first. Keep the PCM version for unsupported decoders.
const foleyRanges={"air0": [0, 640044], "air1": [640044, 1280088], "air2": [1280088, 1920132], "air3": [1920132, 2560176], "break": [2560176, 2632924], "cleave": [2632924, 2688392], "crash": [2688392, 2740020], "crown": [2740020, 2800736], "cut1_0": [2800736, 2834188], "cut1_1": [2834188, 2867640], "cut2_0": [2867640, 2901092], "cut2_1": [2901092, 2934544], "cut3_0": [2934544, 2968508], "cut3_1": [2968508, 3002472], "dissolve": [3002472, 3062036], "draw": [3062036, 3116800], "ebb": [3116800, 3269804], "edge0": [3269804, 3309848], "edge1": [3309848, 3349892], "edge2": [3349892, 3389936], "ember": [3389936, 3426586], "evade": [3426586, 3472774], "flask": [3472774, 3515890], "frost": [3515890, 3608414], "kindle": [3608414, 3656778], "lamp": [3656778, 3827958], "land": [3827958, 3861636], "leap": [3861636, 3889264], "lift": [3889264, 3949852], "page": [3949852, 3972502], "parry": [3972502, 4081794], "passage": [4081794, 4187822], "recover": [4187822, 4259546], "relic": [4259546, 4358790], "rush": [4358790, 4397234], "select": [4397234, 4413790], "shard": [4413790, 4456714], "spark": [4456714, 4486326], "spear": [4486326, 4563490], "stars": [4563490, 4653774], "stone0": [4653774, 4675706], "stone1": [4675706, 4697638], "stone2": [4697638, 4719570], "surge": [4719570, 4786046], "toll": [4786046, 5078314], "veil": [5078314, 5187542], "wardbreak": [5187542, 5243266], "wash": [5243266, 5315758], "wet0": [5315758, 5349082], "wet1": [5349082, 5382406], "wet2": [5382406, 5415730], "wound": [5415730, 5458398]};
async function loadFoley(ac,ready){
 try{
  const packed=ac.decodeAudioData&&document.createElement('audio').canPlayType('audio/mpeg');
  const res=await fetch(packed?'effects.bin':'foley.bin');
  if(!res.ok)throw Error('foley '+res.status);
  const data=await res.arrayBuffer();
  for(const [key,[a,b]] of Object.entries(packed?effectRanges:foleyRanges)){
   ac.decodeAudioData(data.slice(a,b)).then(buf=>ready(key,buf)).catch(e=>console.warn(key,e))
  }
 }catch(e){console.warn(e)}
}
