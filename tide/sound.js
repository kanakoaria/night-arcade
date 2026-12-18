// Gameplay bus is independent of the HTML music player. All distances are world pixels.
let ac,fxBus,fxOutput,air,previewTimer,previewAir=false;
let fxVolume=read('fx',48),ambVolume=read('amb',read('fx',48)===0?0:20);
const fxbuf={},lastSound={},takes={},voices=new Set();
function take(group,count){
 const i=takes[group]??0;
 takes[group]=(i+1)%count;
 return group+i
}
function soundStart(){
 if(!ac){
  const Context=window.AudioContext||window.webkitAudioContext;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(Context)try{ac=new Context({latencyHint:'interactive'})}catch{}
  if(ac){
   fxBus=ac.createGain();fxOutput=ac.createGain();
   const comp=ac.createDynamicsCompressor();
   comp.threshold.value=-14;comp.knee.value=9;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.15;
   fxBus.connect(comp).connect(fxOutput).connect(ac.destination);
   fxOutput.gain.value=.69;fxBus.gain.value=fxVolume/100;
   loadFoley(ac,(k,buf)=>{
    fxbuf[k]=buf;
    if(k.startsWith('air'))mixSfx()
   });
  }
 }
 if(ac&&(ac.state==='suspended'||ac.state==='interrupted'))ac.resume().catch(()=>{});
 if(loaded&&!playing)syncMusic()
}
function fadeParam(param,value,time){
 param.cancelScheduledValues(ac.currentTime);
 param.setTargetAtTime(value,ac.currentTime,time)
}
function mixSfx(){
 if(!fxBus)return;
 const hidden=document.hidden;
 fadeParam(fxBus.gain,hidden?0:fxVolume/100,.012);
 if(mode!=='music'){previewAir=false;clearTimeout(previewTimer)}
 const zone=p?room.zone:0,key='air'+zone;
 const audible=!hidden&&ambVolume>0&&(mode==='play'||previewAir);
 if(air&&(!audible||air.key!==key)){
  const fade=hidden?.01:audible?.28:.07;
  fadeParam(air.node.gain,0,fade);
  air.src.stop(ac.currentTime+fade*6);air=null
 }
 if(!audible||!fxbuf[key])return;
 if(!air){
  const src=ac.createBufferSource(),node=ac.createGain();
  node.gain.value=0;src.buffer=fxbuf[key];src.loop=true;
  src.connect(node).connect(fxOutput);
  src.onended=()=>{src.disconnect();node.disconnect()};
  src.start(0,ac.currentTime%src.buffer.duration);
  air={src,node,key}
 }
 fadeParam(air.node.gain,ambVolume*.01*(activeBoss?.55:1),previewAir?.05:.32)
}
function airSample(){
 clearTimeout(previewTimer);previewAir=true;mixSfx();
 previewTimer=setTimeout(()=>{previewAir=false;mixSfx()},2300)
}
const intervals={draw:.23,surge:.27,wash:.17,crash:.19,break:.14,dissolve:.19,spark:.105,ember:.11,select:.14,toll:1.35,shard:.13};
const priorities=new Set(['parry','wardbreak','toll','ebb','wound','break','draw','surge','recover']);
function sfx(k,x=p?.x,level=1){
 if(!fxBus||!fxbuf[k]||!fxVolume||document.hidden)return;
 const now=ac.currentTime,dx=p?x-p.x:0;
 if(Math.abs(dx)>1050||now-(lastSound[k]??-5)<(intervals[k]??.07))return;
 const high=priorities.has(k);
 if(voices.size>=10&&!high)return;
 if(voices.size>=13)return;
 lastSound[k]=now;
 const src=ac.createBufferSource(),g=ac.createGain();
 src.buffer=fxbuf[k];
 if(!['toll','lamp','parry','relic','select'].includes(k))src.playbackRate.value=.975+Math.random()*.05;
 g.gain.value=level/(1+(dx/635)**2);
 src.connect(g);
 let pan;
 if(dx&&ac.createStereoPanner){
  pan=ac.createStereoPanner();pan.pan.value=clamp(dx/640,-.72,.72);
  g.connect(pan).connect(fxBus)
 }else g.connect(fxBus);
 voices.add(src);
 src.onended=()=>{voices.delete(src);src.disconnect();g.disconnect();pan?.disconnect()};
 src.start()
}
function groundSound(wasGrounded,dy,travel){
 if(!p.ground||p.dash>0||p.hurt>0){p.stride=0;return}
 if(!wasGrounded&&dy>210){
  sfx('land',p.x,Math.min(.86,dy/840));
  if(room.zone<2&&p.y===Y)sfx(take('wet',3),p.x,.34);
  p.stride=0;return
 }
 p.stride=(p.stride||0)+travel;
 if(p.stride>=85){
  p.stride%=85;
  sfx(take(room.zone<2&&p.y===Y?'wet':'stone',3),p.x,p.swing>0?.28:.48)
 }
}
