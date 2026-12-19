// Three independent buses. No music choice is stored: only the story state selects a cue.
let ac,musicBus,fxBus,warningBus,duck,output,currentTrack=null,request=0,unlocked=false,audioOpen=false;
const cache=new Map(),lastPlay={},assets=typeof embeddedAudio==='undefined'?null:embeddedAudio;
const stems=['gem','flame','lance','cloud','ice','bolt'];
const levels={gem:.34,flame:.36,lance:.34,cloud:.37,ice:.35,bolt:.34,
 ult0:.87,ult1:.84,ult2:.9,ult3:.87,ult4:.87,ult5:.82,click:.56,level:.56,guard:.8,dash:.74,hurt:.98,
 clear:.9,lose:.84,parry:.97,rush:.52,blast:.36,charge:.83,aid:.62,shuffle:.55,ready:.57,
 hit:.25,crit:.38,xp:.25,cat:.74,alarm:1,seal:.98,cross:.92,mark:.75,laser:.87,mist:.81,strike:.43};
const warningKeys=new Set(['seal','cross','charge','mark','laser','mist','alarm','parry']);
const coolSound={hit:.14,crit:.2,xp:.18,charge:.46,rush:.24,mark:.42,laser:.55,strike:.38,blast:.29,seal:.5,cross:.45,mist:2.6,ready:1.25};
const voices=new Set();
function trackName(){
 if(!G||state==='home')return 'menu';
 if(state==='result')return G.won?'victory':'defeat';
 if(state==='recruit')return 'recruit'+G.stage;
 return (G.boss?'boss':'sector')+G.stage
}
const musicFile=name=>'m'+score[name][0]+'.mp3';
let effectsRequest;
function effectsData(){
 if(!effectsRequest)effectsRequest=fetch('effects.bin').then(r=>{if(!r.ok)throw Error('effects');return r.arrayBuffer()}).catch(e=>{effectsRequest=null;throw e});
 return effectsRequest
}
function decode(file){
 if(cache.has(file))return cache.get(file);
 const pending=(async()=>{
  let raw;
  if(assets){
   const binary=atob(assets[file]),bytes=new Uint8Array(binary.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
   raw=bytes.buffer
  }else if(file.endsWith('.wav')){
   const [a,b]=effectRanges[file.slice(0,-4)];
   const all=await effectsData();
   raw=all.slice(a,b)
  }else{
   const res=await fetch('mix/'+file);if(!res.ok)throw Error(file);raw=await res.arrayBuffer()
  }
  return ac.decodeAudioData(raw)
 })();
 cache.set(file,pending);
 pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file)});
 return pending
}
function enableAudio(){
 if(silent)return;
 if(!ac){
  try{
   try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
   ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
   const limiter=ac.createDynamicsCompressor();
   limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=7;limiter.attack.value=.003;limiter.release.value=.16;
   musicBus=ac.createGain();fxBus=ac.createGain();warningBus=ac.createGain();duck=ac.createGain();output=ac.createGain();
   musicBus.gain.value=fxBus.gain.value=warningBus.gain.value=0;
   musicBus.connect(duck).connect(limiter);fxBus.connect(limiter);warningBus.connect(limiter);
   output.gain.value=.74;limiter.connect(output).connect(ac.destination);
   unlocked=true;mix();
   // Avoid downloading the menu cue when the first tap immediately starts a run.
   setTimeout(()=>{if(state==='home'&&!currentTrack)syncTrack()},360);
   if(fxVol||warnVol)for(let key of Object.keys(levels))decode(key+'.wav').catch(()=>{})
  }catch{return}
 }
 if(ac&&ac.state!=='running')ac.resume().catch(()=>{})
}
function smooth(param,value,time){
 param.cancelScheduledValues(ac.currentTime);
 param.setTargetAtTime(value,ac.currentTime,time)
}
function mix(){
 if(!musicBus)return;
 const low=state==='paused'?.28:state==='upgrade'?.48:1;
 smooth(musicBus.gain,document.hidden?0:bgVol*.0086*low,.08);
 smooth(fxBus.gain,document.hidden?0:fxVol*.009,.018);
 smooth(warningBus.gain,document.hidden?0:warnVol*.01,.018)
}
function stopTrack(seconds){
 if(!currentTrack)return;
 const {src,gain,timer}=currentTrack;currentTrack=null;
 clearTimeout(timer);smooth(gain.gain,0,seconds*.22);
 try{src.stop(ac.currentTime+seconds+.04)}catch{}
}
function startScore(name,buffer,looping=false){
 const src=ac.createBufferSource(),gain=ac.createGain(),now=ac.currentTime;
 const fade=looping?1.45:currentTrack?(name.startsWith('boss')?.85:1.2):.35;
 src.buffer=buffer;src.loop=true;src.connect(gain).connect(musicBus);
 gain.gain.value=0;gain.gain.setTargetAtTime(1,now,fade*.29);
 stopTrack(fade);src.start(now);
 const track=currentTrack={src,gain,name,timer:null};
 src.onended=()=>{src.disconnect();gain.disconnect()};
 // Re-enter on a crossfade before the MP3 end. Audio time freezes in background tabs.
 function repeat(){
  if(currentTrack!==track)return;
  const left=now+buffer.duration-1.45-ac.currentTime;
  if(left>.03)track.timer=setTimeout(repeat,left*1000);
  else if(trackName()===name&&bgVol)startScore(name,buffer,true)
 }
 repeat()
}
async function syncTrack(){
 if(!unlocked||silent)return;
 mix();const name=trackName(),ticket=++request;
 if(!bgVol){stopTrack(.24);return}
 if(currentTrack?.name===name)return;
 const file=musicFile(name);
 try{
  const buf=await decode(file);
  if(ticket!==request||trackName()!==name)return;
  startScore(name,buf);
  for(const k of cache.keys())if(k.endsWith('.mp3')&&k!==file)cache.delete(k)
 }catch{if(ticket===request)notify('音乐加载失败，请检查音频设置')}
}
function prepareBoss(){
 if(unlocked&&!silent&&bgVol)decode(musicFile('boss'+G.stage)).catch(()=>{})
}
function sfx(type,source,amount=1){
 if(!unlocked||silent||document.hidden)return;
 const warn=warningKeys.has(type),now=ac.currentTime;
 if(!(warn?warnVol:fxVol)||now-(lastPlay[type]??-9)<(coolSound[type]??.09))return;
 lastPlay[type]=now;
 const dx=source&&G?source.x-G.p.x:0;
 const priority=warn||type.startsWith('ult')||['clear','hurt','lose','guard','ready'].includes(type);
 decode(type+'.wav').then(buffer=>{
  const at=ac.currentTime;
  if(document.hidden||at-now>.23||voices.size>=(priority?16:10))return;
  const src=ac.createBufferSource(),gain=ac.createGain(),bus=warn?warningBus:fxBus;
  src.buffer=buffer;src.connect(gain);
  gain.gain.value=amount*levels[type]/(1+Math.abs(dx)/(warn?1650:415));
  if(stems.includes(type)||type==='hit'||type==='xp')src.playbackRate.value=1+.04*Math.sin(at*19);
  let pan;
  if(dx&&ac.createStereoPanner){
   pan=ac.createStereoPanner();pan.pan.value=clamp(dx/305,-.72,.72);gain.connect(pan).connect(bus)
  }else gain.connect(bus);
  if(warn&&warnVol>0){
   smooth(duck.gain,1-.32*warnVol/100,.026);
   duck.gain.setTargetAtTime(1,at+.27,.15)
  }
  voices.add(src);
  src.onended=()=>{voices.delete(src);src.disconnect();gain.disconnect();pan?.disconnect()};
  src.start()
 }).catch(()=>{})
}
function soundUI(){
 all('.audio').forEach(b=>{b.innerHTML=ico(bgVol||fxVol||warnVol?'sound':'mute');b.title='声音设置';b.setAttribute('aria-label',b.title)})
}
function audioDialog(){
 const playing=state==='live';if(playing)state='audio';audioOpen=true;mix();
 const close=()=>{dialog.close();audioOpen=false;if(playing){state='live';acc=0}mix()};
 const slider=(id,n,v)=>'<label class="row" for="'+id+'">'+n+'<strong id="'+id+'Value">'+v+'%</strong></label><input id="'+id+'" type="range" min="0" max="100" value="'+v+'">';
 const [,scene,artist,title]=score[trackName()];
 show('NOCTURNE　/　SOUND','声音设置',
 '<div class="scoreCard"><small>随剧情切换　·　'+scene+'</small><b>'+title+'</b><span>'+artist+'</span></div>'+
 slider('musicVol','背景音乐',bgVol)+slider('effectsVol','动作音效',fxVol)+slider('warnVol','战斗预警',warnVol)+
 '<p class="audioHint">咒印、冲锋与红环都有独立提示。戴上耳机可以听出冲锋来自哪一侧。</p>',
 [['全部静音',()=>{bgVol=fxVol=warnVol=0;for(let key of ['music','effects','warnings'])write(key,0);soundUI();syncTrack();close()}],['完成',close]],close);
 for(const [id,key] of [['musicVol','music'],['effectsVol','effects'],['warnVol','warnings']]){
  $(id).oninput=e=>{
   const v=+e.target.value;write(key,v);$(id+'Value').textContent=v+'%';
   if(key==='music'){bgVol=v;syncTrack()}
   else{if(key==='effects')fxVol=v;else warnVol=v;mix()}
   soundUI()
  }
 }
 $('effectsVol').onchange=()=>sfx('dash');$('warnVol').onchange=()=>sfx('charge')
}
window.addEventListener('pointerdown',enableAudio,true);window.addEventListener('keydown',enableAudio,true);
document.addEventListener('visibilitychange',()=>{mix();if(ac&&document.hidden)ac.suspend().catch(()=>{});else if(ac&&unlocked)ac.resume().catch(()=>{})});
