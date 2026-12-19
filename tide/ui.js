const dlg=$('modal'),audio=new Audio();
let volume=read('vol',48),playing='',quiet=false,loaded=false;
const excerpts={1:1,2:2,12:12,19:19,33:33,75:75,78:78,79:79,81:'sector0',82:'boss'};
function autoSong(){
 if(!p)return 79;if(S.won&&mode==='epilogue')return 19;
 if(activeBoss)return [78,12,2,82][room.boss];
 return themes[room.zone][2]
}
const songTitles={"1": "花の唄", "2": "I beg you", "12": "Fallen", "19": "エウテルペ", "33": "The Witch’s Breath", "75": "The cathedral which burns", "78": "Madism", "79": "Main theme PianoVer", "81": "Harmonious", "82": "Lilith"};
function mix(){mixSfx();audio.volume=volume*.0085*(mode==='play'||mode==='music'||!p?1:.46)}
function syncMusic(){
 if(!loaded)return;
 const n=autoSong(),id='scene'+n;
 mix();
 if(playing===id)return;
 audio.pause();playing=id;audio.loop=true;
 audio.src='audio/'+excerpts[n]+'.mp3';
 audio.play().catch(()=>{if(playing===id)playing=''});
}
function show(state,label,title,inner,actions=[],exit=null,wide=false){
 release();mode=state;mix();dlg.className=wide?'wide':'';
 dlg.innerHTML='<div class="head"><span class="eyebrow">'+label+'</span>'+(exit?'<button class="close" aria-label="关闭">×</button>':'')+'</div><h2>'+title+'</h2>'+inner+(actions.length?'<div class="buttons">'+actions.map(([a])=>'<button>'+a+'</button>').join('')+'</div>':'');
 all('.buttons button').forEach((b,i)=>b.onclick=()=>{dlg.close();actions[i][1]()});
 if(exit)dlg.querySelector('.close').onclick=exit;
 dlg.oncancel=e=>{e.preventDefault();if(exit)exit()};
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function close(){dlg.close();mode=p?'play':'home';release();mix();syncMusic()}
function music(){
 const slider=(id,label,v)=>'<label class="line">'+label+'<input type="range" id="'+id+'" aria-label="'+label+'" value="'+v+'"></label>';
 show('music','SOUND','声音设置','<div id="soundPanel"><div class="player">场景配乐 · 节选<br><strong>'+songTitles[autoSong()]+'</strong></div>'+slider('volume','音乐',volume)+slider('fx','音效',fxVolume)+slider('amb','环境',ambVolume)+'</div>',[['返回',close]],close);
 $('volume').oninput=e=>{volume=+e.target.value;write('vol',volume);mix()};
 $('fx').oninput=e=>{fxVolume=+e.target.value;write('fx',fxVolume);mixSfx()};
 $('fx').onchange=()=>sfx('cut1_0');
 $('amb').oninput=e=>{ambVolume=+e.target.value;write('amb',ambVolume);airSample()};
}
function openStory(tag,title,body,foot){
 show('story',tag,title,'<p>'+body+'</p><hr><p class="small">'+foot+'</p>',[['继续',close]],close)
}
function guide(){
 show('guide','CONTROLS','守潮手记','<p><strong>A / D 或左右键</strong>　移动。空格或 W 跳跃。发光的门、遗物、灯火旁按 E 互动。</p><p><strong>J 连斩</strong>　按住自动衔接三段。<strong>K 闪避</strong>　短暂无敌，穿过攻击可恢复召唤冷却。R 消耗一瓶药恢复 43 点生命，受击会打断。</p><p><strong>L 召唤　Q 切换</strong>　每次召唤间隔至少 1.1 秒，各契灵另有独立冷却。蓝色架势条蓄满，敌人失衡并承受额外伤害。Tab 管理契约，M 查看地图。</p><p>前两位首领分别解锁二段跳和空中闪避。靠近灯火按 E 可休息、登记重生点和传送。Esc 暂停。手机建议横屏。</p>',[['明白了',close]],close)
}
function home(){
 dlg.close();release();p=null;S=null;activeBoss=false;mode='home';document.body.classList.remove('playing');$('title').hidden=false;$('continue').hidden=!read('save',null);
 if(ac)syncMusic()
}
function pause(){
 show('pause','PAUSE',room.name,'<p>'+objective()+'</p><p class="small">钟舌 '+Math.min(3,burn())+' / 3　·　遗书 '+S.notes.length+' / 6　·　倒下 '+S.deaths+' 次</p><p>返回标题后从最近一次登记的灯火继续。</p>',[['返回标题',()=>{save();home()}],['继续',close]],close)
}
function atlas(){
 const lines=[],links=new Set();
 const xy=i=>[10+(rooms[i].col+1)*20,17+rooms[i].row*33];
 const grid=rooms.map((r,i)=>{
 const [x,y]=xy(i),seen=S.visited.includes(i),known=seen||r.objects.some(o=>o.k==='gate'&&S.visited.includes(o.to));
 if(!known)return '';
 for(let o of r.objects)if(o.k==='gate'&&seen){
 let [u,v]=xy(o.to),k=[i,o.to].sort().join('-');
 if(!links.has(k)){links.add(k);lines.push('<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+(o.req&&!S.boss[o.req-1]?'#b86962':'#bfad84')+'" stroke-width=".55"/>')}
 }
 const secrets=r.objects.some(o=>['mate','charm','note'].includes(o.k)&&visible(o));
 return '<div class="node '+(idx===i?'current':!seen?'unknown':'')+'" style="top:'+y+'%;left:'+x+'%">'+(known?r.name:'？')+'<small>'+(seen?(S.lanterns.includes(i)?'灯火 ':'')+(r.boss>=0?(S.boss[r.boss]?'已破':'守门人'):secrets?'有遗留':'已探索'):'未抵达')+'</small></div>'
 }).join('');
 show('atlas','CARTOGRAPHY','潮城舆图','<p>'+objective()+'</p><div id="plan"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+lines.join('')+'</svg>'+grid+'</div><p class="small">金框为当前位置，红线为尚未解封的路。点亮灯火后可在灯火间传送。</p>',[['返回',close]],close,true)
}
function restMenu(){
 show('rest','BEACON　/　'+room.name,'灯火长明','<canvas aria-hidden="true" id="prayer" width="359" height="320" style="float:right;width:min(32%,135px);margin:0 0 10px 12px;filter:drop-shadow(0 0 12px #a1e6eb33)"></canvas><p>生命和药瓶已补满，附近的敌人也已复苏。此处已登记为重生点。</p><h3>传送到其他灯火</h3><div class="route" style="clear:both">'+S.lanterns.filter(i=>i!==idx).map(i=>'<button class="plain" data-to="'+i+'">'+rooms[i].name+'</button>').join('')+'</div><p class="small">'+objective()+'</p>',[['契约',gear],['起身',close]],close);
 $('prayer').getContext('2d').drawImage(A.ilanAct,...poses[15].slice(0,4),0,0,359,320);
 draw(t);
 all('[data-to]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.to;S.anchor=[i,rooms[i].objects.find(o=>o.k==='lamp').x];sfx('passage');enter(...S.anchor,true)
 })
}
function gear(){
 const j=S.equipped,h=mates[j],price=35*S.lvl[j];
 show('gear','OATHS   ·   潮砂 '+S.money,'守誓者','<div class="slots">'+mates.map(([n,title],i)=>'<button data-mate="'+i+'" class="slot '+(i===j?'on':'')+'" '+(S.owned.includes(i)?'':'disabled')+'><img alt="" src="'+faces[i].src+'"><div>'+n+'<small>'+(S.owned.includes(i)?title+' '+S.lvl[i]:'尚未结契')+'</small></div></button>').join('')+'</div><div class="line"><span>'+h[2]+' <small>冷却 '+(h[3]*(has(3)?.75:1)).toFixed(1)+' 秒</small></span><button id="up" class="plain" '+(S.money<price||S.lvl[j]>=4?'disabled':'')+'>'+(S.lvl[j]===4?'已满级':'强化 · '+price+' 潮砂')+'</button></div><hr><h3>遗物　'+S.gear.length+' / 2</h3><div class="loadout">'+S.items.map(i=>'<button class="plain '+(has(i)?'chosen':'')+'" data-relic="'+i+'">'+(has(i)?'◇ ':'')+relics[i][0]+'<small>　'+relics[i][1]+'</small></button>').join('')+'</div><p class="small">'+(S.items.length?'点击已佩戴的遗物可卸下。':'寻找悬浮的金色晶石，最多同时佩戴两件。')+'</p>',[['遗书 '+S.notes.length+'/6',journal],['返回',close]],close,true);
 all('[data-mate]').forEach(b=>b.onclick=()=>{S.equipped=+b.dataset.mate;sfx('select');save();gear()});
 all('[data-relic]').forEach(b=>b.onclick=()=>{
 let n=+b.dataset.relic;
 if(has(n))S.gear=S.gear.filter(i=>i!==n);else if(S.gear.length<2)S.gear.push(n);else return;
 p.hp=Math.min(p.hp,hpMax());p.med=Math.min(p.med,charges());save();gear()
 });
 $('up').onclick=()=>{if(S.money>=price&&S.lvl[j]<4){S.money-=price;S.lvl[j]++;sfx('relic');save();gear()}}
}
function journal(){
 show('journal','LETTERS','遗书',lore.map(([n,b],i)=>S.notes.includes(i)?'<h3>'+n+'</h3><p>'+b+'</p>':'<p class="small">第 '+(i+1)+' 页　·　未寻回</p>').join(''),[['返回契约',gear]],gear)
}
function ending(){
 const whole=S.notes.length===6;
 show('ending','THE THIRTEENTH HOUR','欠下的时间','<p>潮钟的深处传来二十七个心跳。你终于想起，自己曾是那艘船上多出来的人。</p><p>'+(whole?'字迹拼成了最后的誓辞。你可以交还记忆，也能留下这座城。':'敲碎潮钟可以解放所有记忆，却会让城市沉没。找齐六封遗书，还有别的选择。')+'</p>',[['继续寻访',close],['敲碎潮钟',()=>epilogue(false)],...(whole?[['改写誓辞',()=>epilogue(true)]]:[])],close)
}
function epilogue(good){
 sfx('toll');S.won=true;save();show('epilogue',good?'ENDING Ⅱ':'ENDING Ⅰ',good?'潮水有名':'钟沉之日','<p>'+(good?'你念出了自己的名字。大海不再需要那多出来的一个人。第二天，码头上挂起了二十七盏灯。':'铜片在海底发亮，潮水淹没了街巷。清晨，远航的人们第一次梦到了故乡。')+'</p><hr><p>遗书 '+S.notes.length+'/6　·　契约 '+S.owned.length+'/6　·　倒下 '+S.deaths+' 次</p><p class="small">可继续探索旧地，并再次来到此处。</p>',[['返回标题',home],['继续探索',close]],close);syncMusic()
}
const mapKey={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyK:'dash',ShiftLeft:'dash',KeyJ:'attack',KeyE:'use',KeyL:'spirit',KeyR:'heal',KeyQ:'swap',KeyM:'atlas',Tab:'gear',Escape:'pause'};
const ptr=new Map();
function release(){held.clear();ptr.clear();all('.down').forEach(b=>b.classList.remove('down'));attackQueue=jumpQueue=0}
function act(k){
 if(!loaded||dlg.open)return;
 if(['pause','music','guide','gear','atlas'].includes(k))return ({pause,music,guide,gear,atlas})[k]();
 held.add(k);input(k)
}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(!loaded)return;
 if(e.repeat){if(mapKey[e.code])e.preventDefault();return}
 if(dlg.open){
  if(e.code==='Escape'){e.preventDefault();if(mode!=='death')close()}
  if((e.code==='KeyE'||e.code==='Space'||e.code==='Enter')&&mode==='story'){e.preventDefault();close()}
  if((mode==='gear'&&e.code==='Tab')||(mode==='atlas'&&e.code==='KeyM')){e.preventDefault();close()}
  return
 }
 if(!p){if(e.code==='Enter'&&e.target.tagName!=='BUTTON')($('continue').hidden?$('new'):$('continue')).click();return}
 let k=mapKey[e.code];if(k){e.preventDefault();act(k)}
});
window.addEventListener('keyup',e=>held.delete(mapKey[e.code]));
all('[data-btn]').forEach(b=>{
 // Complete the tap before opening a dialog under the finger.
 if(b.dataset.btn==='use'){b.onclick=()=>{if(!dlg.open)input('use')};return}
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);ptr.set(e.pointerId,b.dataset.btn);b.classList.add('down');act(b.dataset.btn)};
 b.onpointercancel=b.onlostpointercapture=b.onpointerup=e=>{let k=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(![...ptr.values()].includes(k)){held.delete(k);b.classList.remove('down')}}
});
all('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act));
$('continue').onclick=()=>{S=read('save',null);if(S)enter(...S.anchor,true)};
$('new').onclick=()=>{if(!loaded)return;if(read('save',null))show('new','NEW VOYAGE','重新启航？','<p>将替换上一段旅程的进度。</p>',[['保留存档',close],['重新启航',fresh]],close);else fresh()};
function onBlur(){release();if(mode==='play')pause()}
window.addEventListener('blur',onBlur);
document.addEventListener('visibilitychange',()=>{mixSfx();if(document.hidden){onBlur();quiet=!audio.paused;audio.pause()}else if(quiet)audio.play().catch(()=>{})});
window.addEventListener('keydown',soundStart,true);window.addEventListener('pointerdown',soundStart,true);
function fit(){
 const d=Math.min(2,devicePixelRatio||1);
 const w=clamp(Math.floor(Math.max(innerWidth,innerHeight*W/H)*d),drawCap<Infinity?960:1152,Math.min(2304,Math.floor(Math.sqrt(drawCap*W/H))));
 C.canvas.width=w;C.canvas.height=Math.round(w*H/W);
 document.body.classList.toggle('mobile',navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches||innerWidth<900)
}
let last=0,acc=0;
function frame(now){
 if(mode==='play')adjustDrawing(now-last,fit,C.canvas);
 let dt=clamp((now-last)/1000,0,.055);last=now;
 if(mode==='play'){acc+=dt;while(acc>=fixed){step(fixed);acc-=fixed}}
 if((toastClock-=dt)<=0)$('toast').classList.remove('on');
 if(!dlg.open||mode==='story'||mode==='death'||mode==='epilogue')draw(now*.001);
 requestAnimationFrame(frame)
}
function updateFaces(){
 faces.length=0;
 for(let [x,y] of [[253,87],[777,80],[1284,80],[306,579],[754,581],[1296,590]]){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=150;
 canvas.getContext('2d').drawImage(A.souls,x-86,y-68,172,172,0,0,150,150);
 let f=new Image();f.src=canvas.toDataURL();faces.push(f)
 }
}
async function init(){
 await loadStarterArt(A);
 updateFaces();
 loaded=true;$('new').textContent='新的旅程';$('new').disabled=false;
 fit();window.addEventListener('resize',fit);home();requestAnimationFrame(frame);
 bootDone();
 upgradeArt(A,name=>{if(name==='souls')updateFaces()})
}
init().catch(bootFailed)
