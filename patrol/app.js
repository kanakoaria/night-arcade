const icons={
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8Q12 12 12 14m0 3h.01',
 cup:'M6 3h12v5q0 7-6 8-6-1-6-8ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-6 4v5m-4 0h8',pause:'M8 5v14M16 5v14',close:'M5 5l14 14M19 5 5 19',
 play:'M4 6l6 6-6 6M13 6l6 6-6 6',skull:'M8 20v-3q-5-1-5-6a9 8 0 0 1 18 0q0 5-5 6v3ZM9 10v2m6-2v2m-3 5v3',
 dash:'M3 5h6l7 7-7 7H3l7-7ZM14 5l7 7-7 7',super:'M14 2 3 14h8l-1 8 11-13h-8Z',charge:'M14 2 3 14h8l-1 8 11-13h-8Z',
 burst:'M5 4v15l5-6m-5 6 11-8m-7-7 2 4m2-5 2 3m3 0 2 4M11 17l7-3m-5 6 7-2',
 cross:'M12 2v6m0 8v6M2 12h6m8 0h6M12 4a8 8 0 1 0 .1 0M12 11v2',
 heart:'M12 21 3 12C-2 3 8 0 12 7 16 0 26 3 21 12Z',
 magnet:'M4 4v10a8 8 0 0 0 16 0V4h-5v10a3 3 0 0 1-6 0V4ZM4 9h5m6 0h5',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
 blade:'M4 3l4 11 5-4ZM21 4l-11 4 4 5ZM20 21l-4-11-5 4ZM3 20l11-4-4-5Z',
 spark:'M12 1 14 9 22 6 16 13 22 18 14 16 12 23 10 15 2 18 8 12 2 6 10 9Z',
 mark:'M2 12h5l3-6 4 12 3-6h5M4 5l2-2m12 0 2 2M4 19l2 2m12 0 2-2',
 up:'M3 12l9-9 9 9M3 21l9-9 9 9',
 drop:'M12 2Q5 11 5 15a7 7 0 1 0 14 0Q19 11 12 2ZM9 15l2 2 4-5'};
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>',dialog=$('dialog'),storage='night.patrol.eclipse.';
function read(k,v){try{return JSON.parse(localStorage.getItem(storage+k))??v}catch{return v}}
function write(k,v){try{localStorage.setItem(storage+k,JSON.stringify(v));return true}catch{return false}}
let historyData=read('records',{}),save=read('save',null),bgVol=read('music',56),fxVol=read('effects',67),warnVol=read('warnings',fxVol?73:0),toastTimer;
active=read('agent',0);hard=read('hard',true);
all('.audio').forEach(b=>b.onclick=audioDialog);
function setHero(n){
 active=n;displayTime=0;
 const h=agents[n];document.documentElement.style.setProperty('--hi',h.color);
 const pc=$('portrait').getContext('2d');pc.clearRect(0,0,1050,590);
 pc.drawImage(plates.souls,...atlas.souls[n],202,0,646,646);
 $('portrait').setAttribute('aria-label',h.name);
 $('no').textContent='NO. '+pad(n+1);$('who').textContent=h.name;$('type').textContent=h.role;
 $('ability').innerHTML='<p><b>'+h.base+'</b>'+h.desc+'</p><p><b>'+h.ult+'</b>'+h.power+'</p>';
 all('.por').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));write('agent',n)
}
function modeUI(){
 all('#modes button').forEach((b,i)=>{b.classList.toggle('on',!!i===hard);b.setAttribute('aria-pressed',!!i===hard)});
 $('start').innerHTML=(save?'全新巡夜':'开始巡夜')+ico('play');$('resume').hidden=!save;
 $('resume').innerText=save?'继续 '+pad(save.stage+1):'继续';
}
function home(){
 displayTime=0;dialog.close();state='home';$('home').hidden=false;$('play').hidden=true;modeUI();setHero(active);resize();syncTrack()
}
function notify(s,time=1.8){
 clearTimeout(toastTimer);$('message').textContent=s;$('message').classList.add('on');toastTimer=setTimeout(()=>$('message').classList.remove('on'),time*1000)
}
function cut(){
 const el=$('cutin');el.querySelector('img').src=agents[G.hero].src;el.querySelector('b').textContent=agents[G.hero].ult;el.classList.remove('go');void el.offsetHeight;el.classList.add('go')
}
let persistent=true;
function checkpoint(){
 let v={};for(const k of ['hero','hard','stage','clock','level','xp','need','count','points','p','lv','mates','rolls','repair','rescued'])v[k]=G[k];
 save=JSON.parse(JSON.stringify(v));persistent=write('save',save);return persistent
}
function startView(){
 const a=agents[G.hero];dialog.close();$('home').hidden=true;$('play').hidden=false;
 $('face').src=a.src;$('codename').textContent=a.name;
 $('mates').innerHTML=G.mates.map(i=>'<img src="'+agents[i].src+'" alt="'+agents[i].name+'">').join('');
 $('chapter').textContent='0'+(G.stage+1)+' / 03'+(G.hard?' · 绝望':'');
 $('cutin').classList.remove('go');resize();updateHUD();checkpoint();syncTrack()
}
function prop(el,v){if(el.textContent!==v)el.textContent=v}
function meter(k,q){const e=$(k).querySelector('i'),w=clamp(q*100,0,100).toFixed(1)+'%';if(e.style.width!==w)e.style.width=w}
function updateHUD(){
 let p=G.p,tt=Math.max(0,Math.ceil(stageTime-G.t)),b=G.boss;
 meter('life',p.hp/baseHP());meter('xp',G.xp/G.need);
 prop($('life').querySelector('span'),p.hp+' / '+baseHP());prop($('level'),'Lv.'+G.level);prop($('counter').lastElementChild,''+G.count);
 prop($('timer'),b?'BOSS':'00:'+pad(tt));
 $('bossbar').hidden=!b;if(b){prop($('bossbar').firstElementChild,lords[G.stage]);meter('bossbar',b.hp/b.max)}
 for(const [k,q,v] of [['dash',1-G.heat/cool(),G.heat>0?G.heat.toFixed(1):'冲刺'],['super',p.energy/100,p.energy>=100?'绝技':Math.floor(p.energy)+'%']]){
 const el=$(k);el.style.setProperty('--p',(q*100).toFixed(1)+'%');el.classList.toggle('ready',q>=1);prop(el.querySelector('b'),v)
 }
 prop($('mission'),G.help>0&&!b?'移动躲避　·　自动开火　·　拾取灵火升级':b?(G.border>0?'远离边缘黑雾　·　迎着红环冲刺':'迎着红环冲刺'):G.cat&&!G.cat.done?'可选救援　·　守在绿圈内 1.6 秒':stages[G.stage]+'　/　等待首领现身')
}
const pressed=new Set();let stick=null;
function clearInput(){pressed.clear();stick=null;$('pad').style.display='none'}
function motion(){
 if(stick)return {x:stick.x,y:stick.y};
 const down=(a,b)=>+(pressed.has(a)||pressed.has(b));
 let x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),y=down('KeyS','ArrowDown')-down('KeyW','ArrowUp'),d=Math.hypot(x,y)||1;return {x:x/d,y:y/d}
}
function track(e){
 if(!stick||stick.id!==e.pointerId)return;
 let x=e.clientX-stick.a,y=e.clientY-stick.b,d=Math.hypot(x,y);
 stick.x=d>6?x/d:0;stick.y=d>6?y/d:0;
 $('pad').firstElementChild.style.transform='translate('+Math.min(41,d)*stick.x+'px,'+Math.min(41,d)*stick.y+'px)'
}
screen.onpointerdown=e=>{
 if(state!=='live')return;
 if(e.button===2){ult();return}
 if(stick||e.button!==0)return;
 screen.setPointerCapture(e.pointerId);stick={a:e.clientX,b:e.clientY,x:0,y:0,id:e.pointerId};
 Object.assign($('pad').style,{display:'block',left:e.clientX+'px',top:e.clientY+'px'});track(e)
};
screen.onpointermove=track;screen.oncontextmenu=e=>e.preventDefault();
screen.onpointerup=screen.onpointercancel=screen.onlostpointercapture=e=>{if(stick&&stick.id===e.pointerId){stick=null;$('pad').style.display='none'}};
for(const [id,cb] of [['dash',dash],['super',ult]]){
 $(id).querySelector('span').innerHTML=ico(id);
 $(id).onpointerdown=e=>{e.preventDefault();cb()};$(id).onclick=e=>{if(e.detail===0)cb()}
}
function show(k,title,html,actions=[],close=null,wide=false){
 clearInput();dialog.className=wide?'wide':'';
 dialog.innerHTML='<div class="topline"><div class="eyebrow">'+k+'</div>'+(close?'<button class="close" aria-label="关闭">'+ico('close')+'</button>':'')+'</div><h2>'+title+'</h2>'+html+(actions.length?'<div class="buttons">'+actions.map(([n],i)=>'<button class="'+(i===actions.length-1?'main':'alt')+'">'+n+'</button>').join('')+'</div>':'');
 all('.buttons button').forEach((b,i)=>b.onclick=()=>{dialog.close();actions[i][1]()});
 if(close)dialog.querySelector('.close').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();if(close)close()};
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function offer(recruit,again=false){
 state=recruit?'recruit':'upgrade';if(recruit)syncTrack();else mix();sfx(again?'shuffle':'level');
 const eligible=(recruit?agents:options).map((_,i)=>i).filter(i=>recruit?i!==G.hero&&!G.mates.includes(i):lv(i)<options[i][3]);
 let pool=eligible.filter(i=>!again||!choices.includes(i));
 if(pool.length<3)pool=eligible.slice();choices=[];
 if(!recruit&&G.p.hp<baseHP()*.4&&pool.includes(2))choices.push(...pool.splice(pool.indexOf(2),1));
 while(choices.length<3&&pool.length)choices.push(...pool.splice(int(0,pool.length),1));
 const cards=choices.map((i,j)=>{
 const a=agents[i],m=options[i],c=recruit?a.color:i===10?lime:i===2||i===11?'#ffa1ad':i===5||i===6?'#c1b1ff':mint;
 const desc=recruit?a.base+' · '+a.desc:i===10?talents[G.hero]:m[2];
 return '<button class="item" style="--c:'+c+'"><span class="sig">'+(recruit?'<img alt="" src="'+a.src+'">':ico(m[0]))+'</span><div><h3>'+(recruit?a.name:m[1])+'</h3><p>'+desc+'</p></div><small>'+(j+1)+'　/　'+(recruit?a.role:'Lv.'+(lv(i)+1)+' / '+m[3])+'</small></button>'
 }).join('');
 const reroll=!recruit&&G.rolls>0&&eligible.length>3;
 show(recruit?'SECTOR CLEAR':'LEVEL UP  /  '+pad(G.level),recruit?'邀请一名搭档':'选一项强化',
 (recruit?'<p>搭档会跟随你自动攻击。进入下一片圣域时回复 '+(G.hard?8:14)+' 点生命。</p>':'')+'<div class="options">'+cards+'</div><div class="topline"><span style="color:#bcc9df">生命 '+G.p.hp+' / '+baseHP()+'</span>'+(reroll?'<button class="alt" id="reroll">换一组 × '+G.rolls+'</button>':'')+'</div>',[],null,true);
 if(reroll)$('reroll').onclick=()=>{G.rolls--;offer(false,true)};
 all('.item').forEach((b,i)=>b.onclick=()=>choose(i))
}
function choose(j){
 if(!['recruit','upgrade'].includes(state)||choices[j]===undefined)return;
 sfx('click');let i=choices[j];dialog.close();
 if(state==='recruit'){G.mates.push(i);nextStage();return}
 G.lv[i]++;if(i===2)heal(16);if(i===5)G.shield=1;if(i===7)feed(25);
 G.inv=Math.max(.42,G.inv);state='live';mix();acc=0
}
function summary(){
 return '<div class="tally"><span>时间 <b>'+pad(Math.floor(G.clock/60))+':'+pad(Math.floor(G.clock%60))+'</b></span><span>击破 <b>'+G.count+'</b></span><span>得分 <b>'+G.points+'</b></span></div><p>已救援 '+G.rescued+' 只小猫　·　'+[G.hero,...G.mates].map(i=>agents[i].name).join('　+　')+'</p>'+G.lv.map((v,i)=>v?'<span class="chip">'+options[i][1]+' ×'+v+'</span>':'').join('')
}
function endRun(win){
 state='result';G.won=win;syncTrack();if(win)G.points+=3000;
 const k=G.hero+'-'+Number(G.hard),r=historyData[k]||{high:0,wins:0,games:0};
 r.games++;if(win)r.wins++;let high=G.points>r.high;r.high=Math.max(r.high,G.points);historyData[k]=r;write('records',historyData);
 save=null;write('save',null);
 show((G.hard?'绝望':'苦修')+'　/　'+(high?'新纪录':'巡夜报告'),win?'零点已过，圣域安全':'止步于'+stages[G.stage],summary()+'<p>'+(win?'三座圣域全部守住，巡夜小队平安归队。':'致命一击来自「'+G.lastCause+'」。'+(G.lastCause==='猩红波纹'?'在光环将要触及时向内冲刺，穿过光环可缩短冷却。':G.lastCause==='黑雾侵蚀'?'黑雾从边缘压进，朝金箭头方向离开。':({'突袭':'避开红色冲锋路径，等猎犬扑空再捡灵火。','近身撕咬':'在包围圈合拢前，朝敌人最少的方向冲刺。','敌方弹幕':'等弹幕逼近再放绝技清场，留一次冲刺穿环。','荆棘封锁':'荆棘生效前离开亮起的长条区域。'}[G.lastCause]||'咒印会预判移动方向，看到预警后及时折返。')))+'</p>',[['返回首页',home],['再来一次',fresh]])
}
function pause(){
 if(state!=='live'||G.finished)return;
 state='paused';mix();const resume=()=>{dialog.close();state='live';mix();acc=0};
 show('PAUSED',stages[G.stage],summary()+'<p>返回首页后可从本关开始时继续，关内进度会重置。'+(persistent?'':'浏览器未允许存档，关掉页面后进度会消失。')+'</p>',[['返回首页',home],['继续巡夜',resume]],resume)
}
function help(){
 const close=()=>dialog.close();
 show('FIELD GUIDE','巡夜指南','<p><strong>守住三座圣域</strong>　每关坚持 48 秒后首领现身。击败它就能过关，并在前两关各招募一名搭档。</p><p><strong>移动</strong>　使用 WASD、方向键或按住画面拖动。武器自动攻击。拾取青色灵火升级，红色药箱可以回血。近敌时，角色身上的金圈标记受击位置。首领现身前在小猫的绿圈内坚持 1.6 秒，可以获得补给和积分。</p><p><strong>冲刺</strong>　按空格可短暂无敌。敌人冲锋或轰炸前会标出红色区域。</p><p><strong>绝技</strong>　能量满后按 E 或鼠标右键，释放绝技并清除弹幕。手机可直接点右下角的按键。</p><p><strong>月蚀</strong>　咒印会预判走位，及时转向。首领会召唤黑雾压缩战场。红色波纹无法用绝技清除，迎着波纹冲刺穿过可缩短冲刺冷却。</p><p>Esc 暂停。每关开始自动保存。绝望模式敌人更多，恢复更少。</p>',[['明白了',close]],close)
}
function records(){
 const close=()=>dialog.close();
 show('PATROL LOG','巡夜战绩','<p>'+(hard?'绝望挑战':'苦修巡夜')+'　·　当前浏览器的记录</p>'+agents.map(a=>{
 let r=historyData[a.id+'-'+Number(hard)];return '<div class="line"><img src="'+a.src+'" alt="">'+a.name+'<b>'+(r?r.high+' 分':'—')+'</b><span>'+(r?r.wins+' 胜 / '+r.games+' 局':'未出战')+'</span></div>'
 }).join(''),[['返回',close]],close)
}
$('pause').onclick=pause;$('controls').lastElementChild.innerHTML=ico('pause');$('counter').innerHTML=ico('skull')+'<b>0</b>';
$('records').innerHTML=ico('cup')+'<span>战绩</span>';$('records').onclick=records;$('help').innerHTML=ico('help')+'<span>玩法</span>';$('help').onclick=help;
$('list').innerHTML=agents.map(h=>'<button class="por" title="'+h.name+'"><img alt="'+h.name+'"></button>').join('');
all('.por').forEach((b,i)=>b.onclick=()=>{sfx('click');setHero(i)});
all('#modes button').forEach((b,i)=>b.onclick=()=>{hard=!!i;write('hard',hard);modeUI();sfx('click')});
$('start').onclick=()=>{sfx('click');if(!save)fresh();else{const cancel=()=>dialog.close();show('NEW PATROL','重新开始？','<p>这会覆盖 '+agents[save.hero].name+' 在第 '+(save.stage+1)+' 关的进度，已记录的战绩会保留。</p>',[['取消',cancel],['开始巡夜',fresh]],cancel)}};
$('resume').onclick=()=>{sfx('click');G=JSON.parse(JSON.stringify(save));active=G.hero;hard=G.hard;setHero(active);beginStage()};
window.addEventListener('keydown',e=>{
 if($('boot')||e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.code;
 if(dialog.open){if(!e.repeat&&/^Digit[1-3]$/.test(k))choose(+k.slice(-1)-1);return}
 if(state==='home'){
 if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();setHero((active+(k==='ArrowRight'?1:5))%6)}
 if(k==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat)$('start').click();return
 }
 if(state!=='live')return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))e.preventDefault();
 if(e.repeat)return;pressed.add(k);
 if(k==='Space'||k==='ShiftLeft')dash();if(k==='KeyE')ult();if(k==='Escape'||k==='KeyP'){e.preventDefault();pause()}
});
window.addEventListener('keyup',e=>pressed.delete(e.code));
window.addEventListener('blur',()=>{clearInput();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('resize',()=>{resize();displayTime=0});

function updatePortraits(){
 setupArt();
 all('.por').forEach((b,i)=>b.querySelector('img').src=agents[i].src)
}
async function initPatrol(){
 $('start').disabled=true;
 await loadStarterArt(plates);
 updatePortraits();
 logo();soundUI();home();$('start').disabled=false;
 requestAnimationFrame(loop);bootDone();
 upgradeArt(plates,name=>{
  if(name==='abbey')displayTime=0;
  if(name==='souls'){
   updatePortraits();
   if(state==='home')setHero(active);
   else if(G)$('face').src=agents[G.hero].src
  }
 })
}
initPatrol().catch(bootFailed)
