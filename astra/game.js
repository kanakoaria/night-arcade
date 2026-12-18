'use strict';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],tau=Math.PI*2,clamp=(n,l,h)=>Math.min(h,Math.max(l,n)),pad=n=>String(n).padStart(2,'0'),num=n=>String(n).padStart(6,'0');
const paths={
star:'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8Q12 12 12 14m0 3h.01',
audio:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
pause:'M8 5v14M16 5v14',check:'M5 12l5 5L20 6',plus:'M12 5v14M5 12h14',
fast:'M4 6l7 6-7 6m9-12 7 6-7 6', arrow:'M3 12h18m-7-7 7 7-7 7',
shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6',
split:'M12 21V3m-3 3 3-3 3 3M12 17 3 8m0 4V8h4m5 9 9-9m-4 0h4v4',
pierce:'M3 21 21 3m-8 0h8v8M8 4l2 2m7 7 3 3M4 8l2 2m7 7 3 3',
boom:'M12 1l2.4 7 6.8-4-3.7 7.5 5.5 3-7 1L17 22l-5-4-6 4 1-7-6-1 6-3-4-7 7 4Z',
heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
ice:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3m-6 16 3-3 3 3M3 11l4-2-1-4m12 14-1-4 4-2M6 19l1-4-4-2m18-2-4-2 1-4',
bolt:'M14 2 3 14h8l-1 8 11-13h-8Z',
crown:'M3 6l5 5 4-8 4 8 5-5-2 11H5ZM6 21h12',
target:'M12 4a8 8 0 1 1-.01 0M12 1v6m0 10v6M1 12h6m10 0h6M12 11v2',
repeat:'M20 7H8a5 5 0 1 0 0 10h8a5 5 0 0 0 5-5M16 3l4 4-4 4',
trophy:'M6 3h12v5q0 7-6 8-6-1-6-8ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-6 4v5m-4 0h8'
};
function icon(name){
 if(name==='emblem')return '<svg viewBox="0 0 76 65"><path fill="currentColor" stroke="none" d="M38 0Q40 29 60 32Q40 35 38 65Q36 35 16 32Q36 29 38 0M60 1Q61 9 68 10Q61 11 60 19Q59 11 52 10Q59 9 60 1"/><ellipse cx="38" cy="32" rx="39" ry="9" transform="rotate(-32 38 32)"/><path d="M18 39A21 21 0 0 1 31 12M58 25A21 21 0 0 1 45 52"/></svg>';
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'
}
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const heroes=[
 ['Gemini','#dab1ff','split','散射','双子星芒','额外发射两枚侧弹','发射时向左右各追加 1 枚星弹，适合扫清散落的敌人。',51],
 ['DeepSeek','#7bd9ff','pierce','穿透','深海潜航','穿透首个敌人','每枚星弹穿透首个敌人，再对后排造成伤害。',55],
 ['Claude','#ffb77b','boom','溅射','焰书绽放','击破引发连锁爆炸','击破时对周围一格内的敌人造成 2 点伤害，可连续引爆。',49],
 ['GPT','#a4f5dc','heal','修复','云端庇护','击破后修复星舰','本次只要击破敌人，就能在回合结束时修复 1 点耐久。',48],
 ['Kimi','#bccaff','ice','冻结','弦月凝霜','命中使敌人停留','被命中的敌人本回合停止前进，包括首领。',51],
 ['Grok','#ff9eaf','bolt','强攻','王冠裁决','首击造成双倍伤害','每枚星弹首次撞击造成双倍伤害，擅长击破重甲和首领。',48]
].map(([name,c,i,role,title,short,desc,pos])=>({name,c,i,role,title,short,desc,pos,src:'../pulse-six/assets/'+name+'.webp'}));
const mods=[
 ['split','增幅弹仓','每次出击多发射 1 枚星弹。'],
 ['repeat','引力回环','每枚弹的反弹次数上限增加 4 次。'],
 ['shield','星舰装甲','耐久上限增加 3 点，同时修复 4 点。'],
 ['bolt','极光弹芯','每枚弹首次命中额外造成 1 点伤害。'],
 ['boom','余烬脉冲','击破敌人时，对最近的另一个敌人造成 1 点伤害。'],
 ['heal','再生矩阵','每 3 次出击后修复 1 点耐久。'],
 ['ice','零度力场','每次出击冻结第一个命中的敌人。'],
 ['target','终结协议','命中后只剩 1 点生命的敌人会被直接击破。']
];
const sectors=['晨曦航道','流光星环','赤潮前哨','深蓝裂隙','永夜之核'],tones=['#7dcfff','#9becd6','#ffac86','#b598ff','#ff799f'];
const S='astra.ricochet.v1.',panel=$('panel');
function get(key,def){try{return JSON.parse(localStorage.getItem(S+key)??'null')??def}catch{return def}}
function put(k,v){try{localStorage.setItem(S+k,JSON.stringify(v));return true}catch{return false}}
let selected=get('team',[0,1,2]),saved=get('game',null),best=get('best',0),muted=get('mute',false),mode='hangar',run=null,ac,noise;
const colors=h=>'--pos:'+h.pos+'%;--c:'+h.c;
function roster(){
 $('roster').innerHTML=heroes.map((h,i)=>'<button class="card" style="'+colors(h)+'" title="'+h.desc+'" aria-pressed="'+selected.includes(i)+'"><div class="image"><img src="'+h.src+'" alt=""></div><span class="check">'+(selected.includes(i)?pad(selected.indexOf(i)+1):icon('plus'))+'</span><div class="details"><span class="role">'+icon(h.i)+h.role+'</span><b>'+h.name+'</b><small>'+h.short+'</small></div></button>').join('');
 all('.card').forEach((b,i)=>b.onclick=()=>{
  let n=selected.indexOf(i);
  if(n>=0)selected.splice(n,1);else{if(selected.length===3)selected.shift();selected.push(i)}
  fx('click');roster();if(selected.length===3)put('team',selected)
 });
 $('amount').textContent=selected.length+' / 3';$('high').innerHTML=icon('trophy')+'最高分 '+num(best);
 $('begin').disabled=selected.length!==3;$('begin').innerHTML=(selected.length===3?(saved?'全新出击':'开始出击'):'还需 '+(3-selected.length)+' 人')+icon('arrow');
 $('resume').hidden=!saved;if(saved)$('resume').innerHTML='继续 · '+pad(saved.stage+1)+icon('fast')
}
function soundButtons(){all('.audio').forEach(b=>{b.innerHTML=icon(muted?'mute':'audio');b.title=muted?'开启音效':'关闭音效';b.setAttribute('aria-label',b.title)})}
function wake(){
 if(muted)return;
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{}
}
let lastSnd=0;
function fx(type){
 if(muted)return;wake();if(!ac||!noise)return;
 if(type==='hit'&&ac.currentTime-lastSnd<.035)return;lastSnd=ac.currentTime;
 let [len,freq,volume]=({click:[.04,3200,.08],hit:[.085,2000,.19],pop:[.24,730,.36],shot:[.31,4500,.14],hurt:[.48,410,.52]})[type];
 let s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),t=ac.currentTime;
 s.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(95,t+len);
 g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(g).connect(ac.destination);s.start(t);s.stop(t+len)
}
all('.audio').forEach(b=>b.onclick=()=>{muted=!muted;put('mute',muted);soundButtons();fx('click')});
const W=480,H=672,OX=240,OY=591,STEP=1/180,R=8;
let angle=.15,balls=[],bits=[],flashes=[],labels=[],elapsed=0,combo=0,kills=0,hasHit=false,fast=false,mouse=null,toastId,swipe=0,shake=0;
const perk=k=>run.mods.includes(k), ammo=()=>5+Number(perk(0)),limit=()=>8+(perk(1)?4:0),hero=()=>heroes[run.team[run.pick]],waves=()=>[3,4,4,5,5][run.stage];
function checkpoint(){
 saved=JSON.parse(JSON.stringify(run));put('game',saved)
}
function rng(){run.seed=(Math.imul(run.seed,1664525)+1013904223)>>>0;return run.seed/4294967296}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function spawn(y){
 let s=run.stage,w=run.wave++,boss=(s===2||s===4)&&w===2;
 let cols=shuffle([0,1,2,3,4,5,6]).slice(0,[3,3,4,4,4][s]+(w%3===1?1:0));
 if(!s&&w<=2)cols=[[1,3,5],[0,2,4,6],[1,4,5]][w];
 if(boss)cols=[1,3,5];
 cols.forEach((col,j)=>{
  const big=boss&&col===3,armor=!big&&(s>0||w===2)&&j===0;
  let hp=big?(s===2?22:36):2+s+(rng()>.53?1:0)+(armor?2:0);
  run.enemies.push({x:48+64*col,y,r:big?30:armor?26:24,hp,max:hp,big,armor,id:run.id++,ice:false})
 })
}
function board(){
 run.wave=0;run.enemies=[];run.used=[];run.pick=0;run.offers=null;
 spawn(218);spawn(154);spawn(90);angle=.19;backdrop();ready()
}
function resetAnimation(){balls=[];bits=[];labels=[];flashes=[];shake=0;mouse=null;swipe=0;fast=false;$('cut').classList.remove('play');$('rush').hidden=true;$('notice').classList.remove('on')}
function openBattle(resume){
 panel.close();wake();resetAnimation();$('hangar').hidden=true;$('battle').hidden=false;
 if(resume){
  run=JSON.parse(JSON.stringify(saved));angle=.19;
  if(run.offers){mode='upgrade';hud();upgrade()}else ready()
 }else{
  run={team:selected.slice(),stage:0,turn:1,hp:10,max:10,score:0,mods:[],id:0,seed:Math.random()*4294967295>>>0,bestCombo:0,kills:0};board()
 }
 size();window.scrollTo(0,0)
}
function ready(){
 mode='aim';combo=0;elapsed=0;fast=false;$('rush').hidden=true;
 let target=run.enemies.slice().sort((a,b)=>b.y-a.y||Math.abs(a.x-OX)-Math.abs(b.x-OX))[0];
 angle=Math.atan2(target.x-OX,OY-target.y);
 checkpoint();hud()
}
function hud(){
 const h=hero();
 $('chapter').innerText='SECTOR  '+pad(run.stage+1)+' / 05';
 $('location').innerText=sectors[run.stage];
 $('route').innerHTML=sectors.map((_,i)=>'<i class="'+(i===run.stage?'now':i<run.stage?'done':'')+'"></i>').join('');
 stats();$('turn').textContent='回合 '+pad(run.turn);
 $('relics').innerHTML=Array.from({length:4},(_,i)=>{let m=mods[run.mods[i]];return '<button '+(m?'title="'+m[1]+' · '+m[2]+'"':'disabled')+'>'+icon(m?m[0]:'plus')+'</button>'}).join('');
 all('#relics button').forEach(b=>b.onclick=pause);
 $('crew').style=colors(h);
 $('portrait').innerHTML='<div class="portraitFrame pop"><img src="'+h.src+'" alt=""><b>'+h.name+'</b></div>';
 $('ability').innerHTML='<h3>'+icon(h.i)+h.title+'</h3><p>'+h.desc+'</p>';
 $('team').innerHTML=run.team.map((n,i)=>{let a=heroes[n],used=run.used.includes(i);return '<button class="member '+(used?'spent':'')+'" aria-label="'+a.name+' '+a.desc+'" title="'+a.desc+'" style="'+colors(a)+'" aria-pressed="'+(i===run.pick)+'" '+(used?'disabled':'')+'><img src="'+a.src+'" alt=""><span>'+(used?'已出击':a.name)+'</span></button>'}).join('');
 all('.member').forEach((b,i)=>b.onclick=()=>pick(i));
 $('hint').textContent='拖动瞄准，松开发射。按 1 / 2 / 3 切换队员，三人各出击一次后重新就绪。'
}
function stats(){
 $('score').textContent=num(run.score);$('hp').textContent=Math.max(0,run.hp)+' / '+run.max;
 $('hearts').innerHTML=Array.from({length:run.max},(_,i)=>'<i class="'+(i<run.hp?'lit':'')+'"></i>').join('');
 $('info').style.setProperty('--cyan',run.hp<=3?'#ff8c91':'#98ede8')
}
function pick(i){if(mode!=='aim'||run.used.includes(i)||i===run.pick)return;run.pick=i;fx('click');hud();checkpoint()}
function toast(text){clearTimeout(toastId);$('notice').textContent=text;$('notice').classList.add('on');toastId=setTimeout(()=>$('notice').classList.remove('on'),1400)}
function launch(){
 if(mode!=='aim'||panel.open)return;
 mode='shot';elapsed=0;combo=0;kills=0;hasHit=false;balls=[];fx('shot');
 const n=ammo(),extra=hero().i==='split'?2:0;
 for(let j=0;j<n+extra;j++){
  const a=clamp(angle+(j>=n?(j===n?-.215:.215):0),-1.33,1.33);
  balls.push({x:OX,y:OY,vx:Math.sin(a)*620,vy:-Math.cos(a)*620,delay:j*.099,bounces:0,hits:0,trail:[],skip:null})
 }
 $('rush').innerHTML='加速'+icon('fast');$('rush').hidden=false
}
function burst(x,y,c,n){
 for(let i=0;i<n;i++){
  let a=Math.random()*tau,v=25+Math.random()*175;
  bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.19+Math.random()*.27,c})
 }
 flashes.push({x,y,c,t:.33})
}
function hurt(e,d){
 if(e.hp<=0)return;
 e.hp-=d;e.flash=.14;
 run.score+=10*d;burst(e.x,e.y,hero().c,5);
 if(e.hp>0&&!(perk(7)&&e.hp===1))return;
 e.hp=0;run.kills++;kills++;let reward=(e.big?1200:100)+combo*5;run.score+=reward;labels.push({x:e.x,y:e.y,t:.68,text:'+'+reward});
 burst(e.x,e.y,e.big?'#ffcf65':'#ffa3a0',22);fx('pop');
 if(e.big)toast('首领击破  +'+reward);
 if(hero().i==='boom')for(let other of run.enemies)if(other.hp>0&&Math.hypot(e.x-other.x,e.y-other.y)<94)hurt(other,2);
 if(perk(4)){
  const near=run.enemies.filter(o=>o.hp>0).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];
  if(near){flashes.push({x:e.x,y:e.y,X:near.x,Y:near.y,c:'#ffdf91',t:.29});hurt(near,1)}
 }
}
function cutIn(){
 const el=$('cut'),h=hero();el.style.setProperty('--c',h.c);
 el.querySelector('img').src=h.src;el.querySelector('strong').textContent=h.title;el.querySelector('small').textContent=h.name.toUpperCase()+'  /  10 HIT';
 el.classList.remove('play');void el.offsetWidth;el.classList.add('play')
}
function moveBall(b,dt){
 if(b.delay>0){b.delay-=dt;return}
 b.trail.unshift([b.x,b.y]);if(b.trail.length>14)b.trail.pop();
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(b.y>OY+18){b.dead=true;return}
 if(b.x<17||b.x>463){b.x=clamp(b.x,17,463);b.vx*=-1;b.bounces++;burst(b.x,b.y,hero().c,3)}
 if(b.y<56){b.y=56;b.vy=Math.abs(b.vy);b.bounces++;burst(b.x,b.y,hero().c,3)}
 for(const e of run.enemies){
  if(!e.hp)continue;
  let dx=b.x-e.x,dy=b.y-e.y,d=Math.hypot(dx,dy);
  if(d>=R+e.r){if(b.skip===e.id)b.skip=null;continue}
  if(b.skip===e.id||!d||dx*b.vx+dy*b.vy>=0)continue;
  combo++;if(combo===10)cutIn();run.bestCombo=Math.max(run.bestCombo,combo);
  if(hero().i==='ice'||(!hasHit&&perk(6)))e.ice=true;
  hasHit=true;
  const first=!b.hits++,power=1+(first?Number(hero().i==='bolt')+Number(perk(3)):0);
  hurt(e,power);fx('hit');stats();
  if(first&&hero().i==='pierce'){b.skip=e.id;continue}
  dx/=d;dy/=d;const dot=b.vx*dx+b.vy*dy;
  b.vx-=2*dot*dx;b.vy-=2*dot*dy;b.x=e.x+dx*(R+e.r+.01);b.y=e.y+dy*(R+e.r+.01);b.bounces++;
  break
 }
 if(b.bounces>=limit()){b.dead=true;burst(b.x,b.y,hero().c,4)}
}
function tick(dt){
 if(mode!=='shot')return;
 elapsed+=dt;
 for(const b of balls)if(!b.dead)moveBall(b,dt);
 run.enemies=run.enemies.filter(e=>e.hp>0);balls=balls.filter(b=>!b.dead);
 if(!balls.length||elapsed>7.8||!run.enemies.length){balls=[];endShot()}
}
function endShot(){
 $('rush').hidden=true;
 const heal=(hero().i==='heal'&&kills?1:0)+Number(perk(5)&&run.turn%3===0);
 const before=run.hp;run.hp=Math.min(run.max,run.hp+heal);
 let lost=0;
 for(const e of run.enemies){
  if(!e.ice&&!run.enemies.some(a=>a.x===e.x&&a.y===e.y+64))e.y+=64;e.ice=false;e.flash=0;
  if(e.y>525){lost+=e.big?run.max:e.armor?2:1;burst(e.x,534,'#ff786b',12)}
 }
 run.hp=Math.max(0,run.hp-lost);
 if(lost){fx('hurt');shake=.27;toast('防线被突破   −'+lost+' 耐久')}
 else if(heal&&before<run.max)toast('星舰修复   +'+(run.hp-before));
 else if(combo>=10)toast(combo+' 连击  ·  '+kills+' 击破');
 run.enemies=run.enemies.filter(e=>e.y<=525);
 if(run.wave<waves()&&!run.enemies.some(e=>e.y===90))spawn(90);
 run.used.push(run.pick);if(run.used.length===3)run.used=[];
 run.turn++;stats();
 if(!run.hp)return finish(false);
 run.pick=[1,2,3].map(k=>(run.pick+k)%3).find(i=>!run.used.includes(i));
 if(!run.enemies.length){
  run.score+=run.hp*50+500;stats();
  if(run.stage===4)return finish(true);
  mode='upgrade';run.offers=shuffle(mods.map((_,i)=>i).filter(i=>!perk(i))).slice(0,3);checkpoint();upgrade();return
 }
 ready()
}
function show(k,title,body,actions=[],locked=false){
 panel.innerHTML='<div class="micro">'+k+'</div><h2>'+title+'</h2>'+body+(actions.length?'<div class="row">'+actions.map(([s,cb],i)=>'<button class="'+(i===actions.length-1?'gold':'blue')+'">'+s+'</button>').join('')+'</div>':'');
 panel.querySelectorAll('.row button').forEach((b,i)=>b.onclick=()=>{panel.close();actions[i][1]?.()});
 panel.oncancel=e=>{if(locked)e.preventDefault()};mouse=null;keys.clear();
 if(!panel.open)panel.showModal()
}
function upgrade(){
 const r=run;
 show('SECTOR '+pad(r.stage+1)+'  /  CLEAR','星域突破','<p>进入「'+sectors[r.stage+1]+'」前，选择一项改装。本局剩余星域都会生效。</p>'+r.offers.map(i=>'<button class="choice">'+icon(mods[i][0])+'<span><b>'+mods[i][1]+'</b><small>'+mods[i][2]+'</small></span></button>').join(''),[],true);
 all('.choice').forEach((btn,k)=>btn.onclick=()=>{
  const i=r.offers[k];r.mods.push(i);if(i===2){r.max+=3;r.hp=Math.min(r.max,r.hp+4)}
  panel.close();fx('click');resetAnimation();r.stage++;board()
 })
}
function home(){mode='hangar';$('battle').hidden=true;$('hangar').hidden=false;resetAnimation();roster();size();window.scrollTo(0,0)}
function finish(win){
 mode='end';saved=null;put('game',null);const high=run.score>best;best=Math.max(best,run.score);put('best',best);
 show(win?'MISSION COMPLETE':'MISSION REPORT',win?'穿越永夜':'星舰失守',
 '<p>'+(win?'五片星域已全部收复，星舰顺利返航。':'航行止于「'+sectors[run.stage]+'」。优先拦住靠近红线的敌人。')+'</p>'+
 [['总分'+(high?' · 新纪录':''),num(run.score)],['累计击破',run.kills],['最高连击',run.bestCombo],['出击次数',run.turn-1]].map(([a,b])=>'<div class="data">'+a+'<b>'+b+'</b></div>').join(''),
 [['重新编队',home],['再次出击',()=>{selected=run.team.slice();openBattle(false)}]],true)
}
function help(){
 show('FIELD MANUAL','弹射指南','<p><strong>01　选人</strong>　点击立绘切换队员。编队编号 01 的队员先上场。每人出击一次后休整，三人轮完即可再次出击。</p><p><strong>02　瞄准</strong>　在战场拖动调整弹道，松开连发星弹。向下拖到发射台下方可取消。利用两侧与顶部反弹，一次能命中多个目标。</p><p><strong>03　守线</strong>　敌人身上的数字为生命值，每次出击后前进一格。越过红线会扣 1 点耐久，金色重甲扣 2 点，带王冠的首领突破则直接失败。</p><p><strong>04　改装</strong>　清场后选择一项强化，闯过五片星域即获胜。进度保存在当前浏览器。</p><p>键盘　1 / 2 / 3 换人，← → 瞄准，空格发射或加速，Esc 暂停。</p>',[['知道了']])
}
function pause(){
 if(!['aim','shot'].includes(mode)||panel.open)return;
 show('PAUSED','航行暂停','<p>回合 '+run.turn+'　·　'+sectors[run.stage]+'　·　每枚最多反弹 '+limit()+' 次</p>'+
 (run.mods.map(i=>'<p><strong>'+mods[i][1]+'</strong>　'+mods[i][2]+'</p>').join('')||'<p>通过第一片星域后可以改装星舰。</p>')+'<p>返回编队会保留本回合开始时的进度。</p>',[['返回编队',home],['继续航行']])
}
all('.pause').forEach(b=>b.onclick=pause);all('.help').forEach(b=>b.onclick=help);
$('begin').onclick=()=>saved?show('NEW FLIGHT','重新出击？','<p>将覆盖第 '+(saved.stage+1)+' 星域的航行进度，保留最高分。</p>',[['取消'],['确认出击',()=>openBattle(false)]]):openBattle(false);
$('resume').onclick=()=>openBattle(true);
function speed(){fast=!fast;$('rush').innerHTML=(fast?'还原':'加速')+icon('fast')}
$('rush').onclick=speed;
const field=$('field'),C=field.getContext('2d'),sky=$('sky'),keys=new Set();
function aim(e){
 const r=field.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 if(y>=OY||x<0||x>W||y<0)return false;
 angle=clamp(Math.atan2(x-OX,OY-y),-1.32,1.32);return true
}
field.onpointerdown=e=>{if(mode!=='aim'||e.button!==0||mouse!==null)return;wake();mouse=e.pointerId;field.setPointerCapture(mouse);swipe=aim(e)?1:-1};
field.onpointermove=e=>{if(mode==='aim'&&(e.pointerId===mouse||mouse===null&&e.pointerType==='mouse')){const ok=aim(e);if(mouse!==null)swipe=ok?1:-1}};
field.onpointerup=e=>{if(mouse===e.pointerId){mouse=null;swipe=0;if(aim(e))launch()}};
field.onpointercancel=field.onlostpointercapture=e=>{if(mouse===e.pointerId){mouse=null;swipe=0}};
field.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{
 if(panel.open||mode==='hangar'||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.code;if(['Space','ArrowLeft','ArrowRight','Escape'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(k==='Escape')pause();
 if(k==='Space'){if(mode==='aim')launch();else if(mode==='shot')speed()}
 if(mode==='aim'){
 if(/^Digit[123]$/.test(k))pick(+k.at(-1)-1);
 if(k==='ArrowLeft'||k==='ArrowRight'){keys.add(k);angle=clamp(angle+(k==='ArrowLeft'?-.009:.009),-1.32,1.32)}
 }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',()=>{keys.clear();mouse=null;swipe=0});
function line(g,x,y,X,Y,c,n=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=n;g.stroke()}
function circle(g,x,y,r,fill,edge,l=1){g.beginPath();g.arc(x,y,r,0,tau);if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=l;g.stroke()}}
function glow(g,x,y,r,c){
 let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2)
}
function star(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.moveTo(x,y-r);for(let i=0;i<4;i++){let a=tau*i/4;g.quadraticCurveTo(x+r*.09*(Math.cos(a)+Math.sin(a)),y+r*.09*(Math.sin(a)-Math.cos(a)),x+r*Math.cos(a),y+r*Math.sin(a))}g.fill()
}
function space(g,w,h,outer){
 let n=719;const rand=()=>((n=Math.imul(n,16807)>>>0)/4294967296);
 g.fillStyle=outer?'#060c1f':'#08122b';g.fillRect(0,0,w,h);
 glow(g,w*.28,h*.12,w*.64,'#21498085');glow(g,w*.85,h*.63,w*.5,'#6544a14d');
 if(outer){
 g.save();g.translate(w*.5,h*.52);g.rotate(-.29);
 for(let i=0;i<34;i++)glow(g,(rand()-.5)*w*1.6,(rand()-.5)*h*.4,rand()*h*.46,i%3?'#39549d1d':'#408ed520');
 for(let i=0;i<6;i++){g.beginPath();g.ellipse(0,0,w*(.5+.018*i),h*(.26+.03*i),0,0,tau);g.strokeStyle=i%3?'#7abffe15':'#ffedbb38';g.lineWidth=.8;g.stroke()}
 g.restore();
 for(let i=0;i<12;i++){let x=rand()*w,y=rand()*h*.92;let grad=g.createLinearGradient(x,y,x+130,y-68);grad.addColorStop(0,'#a2e3ff8f');grad.addColorStop(1,'#75bfff00');line(g,x,y,x+130,y-68,grad);circle(g,x,y,1.1,'#fff0c9')}
 }else{
 let col=tones[run.stage];glow(g,230,220,330,col+'20');
 const grad=g.createRadialGradient(-88,-79,2,-81,-84,222);
 grad.addColorStop(0,col+'a3');grad.addColorStop(.24,col+'4d');grad.addColorStop(.65,'#132143');grad.addColorStop(1,'#060e23');
 glow(g,210,150,180,col+'41');
 g.save();g.translate(290,232);g.rotate(-.39);
 circle(g,0,0,129,grad,col+'47');
 g.save();g.beginPath();g.arc(0,0,129,0,tau);g.clip();
 for(let i=0;i<75;i++){
 let y=rand()*240-120;
 g.beginPath();g.ellipse(0,y-52,195,50,0,.18,2.95);g.lineWidth=rand()*5;g.strokeStyle=col+(i%3?'09':'0e');g.stroke()
 }
 const shade=g.createRadialGradient(55,92,126,53,85,220);
 shade.addColorStop(0,'#030a21a1');shade.addColorStop(.27,'#0912256a');shade.addColorStop(.85,col+'23');shade.addColorStop(1,'#ffffffa1');
 circle(g,0,0,130,shade);
 g.shadowColor=col;g.shadowBlur=13;g.beginPath();g.arc(0,0,129,3.25,4.98);g.strokeStyle=col+'99';g.lineWidth=2.4;g.stroke();g.restore();
 for(let i=0;i<20;i++){g.beginPath();g.ellipse(0,0,179+1.8*i,37+.4*i,0,-.56,Math.PI+.56);g.strokeStyle=col+(i%4?'0a':'1e');g.stroke()}
 g.restore();
 for(let y=90;y<530;y+=64)for(let x=48;x<480;x+=64){line(g,x-3,y,x+3,y,'#bddfff38');line(g,x,y-3,x,y+3,'#bddfff38')}
 }
 for(let i=0;i<(outer?w*h/1250:190);i++){
 let x=rand()*w,y=rand()*h;g.globalAlpha=.15+rand()*.8;
 if(i%17)circle(g,x,y,rand()*1.2,'#c0e2ff');
 else{glow(g,x,y,16,'#8fcaff55');star(g,x,y,2+rand()*(outer?6:2),i%2?'#ffedbc':'#c9faff')}
 }g.globalAlpha=1
}
let bg=document.createElement('canvas');bg.width=W*2;bg.height=H*2;
function backdrop(){const g=bg.getContext('2d');g.setTransform(2,0,0,2,0,0);space(g,W,H,false)}
function size(){
 let d=Math.min(devicePixelRatio||1,2);sky.width=innerWidth*d;sky.height=innerHeight*d;
 let g=sky.getContext('2d');g.scale(d,d);space(g,innerWidth,innerHeight,true);
 if(run)backdrop();C.setTransform(2,0,0,2,0,0)
}
window.addEventListener('resize',size)
function txt(str,x,y,size,color='#fff',align='center',font='Arial'){
 C.fillStyle=color;C.font='bold '+size+'px '+font+', "Microsoft YaHei",sans-serif';C.textAlign=align;C.textBaseline='middle';C.fillText(str,x,y)
}
function poly(n,r,rot,fill,stroke,th=1){
 C.beginPath();for(let i=0;i<n;i++){let a=rot+i*tau/n;C.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
 C.closePath();if(fill){C.fillStyle=fill;C.fill()}if(stroke){C.strokeStyle=stroke;C.lineWidth=th;C.stroke()}
}
function enemy(e,t){
 let c=e.ice?'#9bfaff':e.big?'#ef96ff':e.armor?'#ffc96f':'#ff7589',r=e.r;
 C.save();C.translate(e.x,e.y);
 if(e.flash>0)C.scale(1+e.flash*.4,1+e.flash*.4);
 glow(C,0,0,r*1.9,c+'68');
 C.save();C.rotate((e.id%2?-1:1)*.3*t+e.id);
 for(let j=0;j<(e.big?8:4);j++){
 C.rotate(tau/(e.big?8:4));
 C.beginPath();C.moveTo(-6,-r+5);C.lineTo(0,-r-(e.big?6:4));C.lineTo(6,-r+5);C.closePath();C.fillStyle=c;C.fill()
 }C.restore();
 const grad=C.createLinearGradient(0,-r,0,r);grad.addColorStop(0,c);grad.addColorStop(.55,'#241d41');grad.addColorStop(1,c+'b8');
 const sides=e.big?8:e.armor?6:10;
 poly(sides,r,0,grad,c,1.7);poly(sides,r-4,0,e.flash>.07?c:'#251831','#0b1025',1.5);
 circle(C,0,0,r-7,'#14152c',c+'65');
 C.beginPath();C.arc(0,0,r-3,-Math.PI/2,-Math.PI/2+tau*e.hp/e.max);C.strokeStyle='#fff8e1';C.lineWidth=2;C.stroke();
 txt(e.hp,0,1,e.big?23:21);
 if(e.big){C.fillStyle='#ffe19c';C.beginPath();for(const [x,y] of [[-10,-29],[-13,-39],[-5,-35],[0,-42],[5,-35],[13,-39],[10,-29]])C.lineTo(x,y);C.closePath();C.fill()}
 if(e.ice){poly(6,r+4,0,'#8ae8ff30','#b4f8ff',2);star(C,-17,-17,9,'#fff')}
 C.restore()
}
function preview(a,c,alpha=1){
 let x=OX,y=OY,vx=Math.sin(a),vy=-Math.cos(a),pierce=hero().i==='pierce',skip=-1;
 C.save();C.globalAlpha=alpha;C.setLineDash([2,9]);C.lineCap='round';
 for(let k=0;k<3;k++){
 let dx=vx>0?(463-x)/vx:vx<0?(17-x)/vx:Infinity,dy=vy<0?(56-y)/vy:vy>0?(OY+18-y)/vy:Infinity;
 let d=Math.min(dx,dy),hit;
 for(let e of run.enemies){
  if(e.id===skip)continue;
  let u=e.x-x,v=e.y-y,b=u*vx+v*vy,det=b*b-u*u-v*v+(R+e.r)**2;
  if(det<0)continue;const z=b-Math.sqrt(det);
  if(z>.001&&z<d){d=z;hit=e}
 }
 let X=x+vx*d,Y=y+vy*d;
 line(C,x,y,X,Y,k?c:'#fffcde',k?2.2:3.2);
 C.setLineDash([]);circle(C,X,Y,4,c,'#fff');C.setLineDash([2,9]);
 if(hit){
  skip=hit.id;
  if(pierce)pierce=false;
  else{
   let u=(X-hit.x)/(R+hit.r),v=(Y-hit.y)/(R+hit.r),dot=vx*u+vy*v;
   vx-=2*dot*u;vy-=2*dot*v
  }
 }else if(dx<dy)vx=-vx;else if(vy<0)vy=-vy;else break;
 x=X;y=Y;C.globalAlpha*=.56
 }
 C.restore()
}
function paint(t){
 const c=hero().c;
 C.drawImage(bg,0,0,W,H);
 C.save();
 if(shake>0)C.translate(Math.sin(t*110)*shake*10,0);
 for(let i=0;i<22;i++){let x=(i*71.2)%W,y=H-(t*8+i*37)%H;C.globalAlpha=.35+.3*Math.sin(t*2+i);star(C,x,y,4,c)}C.globalAlpha=1;
 for(let x of [8,472]){
 line(C,x,49,x,545,'#5fbbec4d',4);
 for(let i=0;i<8;i++)line(C,x,51+i*62,x,108+i*62,'#89d9ffb0',1.5)
 }
 C.fillStyle='#071125e6';C.fillRect(0,0,W,47);
 line(C,8,47,472,47,'#95e0ff91',2);
 const remain=waves()-run.wave;
 txt('第 '+run.turn+' 回合',22,25,15,'#e0efff','left');
 txt(remain?'增援 '+remain+' 波':'最后一波',240,25,15,remain?'#ffe3a5':'#89eee7');
 txt('剩余 '+run.enemies.length,458,25,15,'#e0efff','right');
 for(const e of run.enemies)enemy(e,t);
 C.fillStyle='#071125df';C.fillRect(0,544,W,128);
 const danger=run.enemies.some(e=>e.y>=470);
 let grad=C.createLinearGradient(0,500,0,544);grad.addColorStop(0,'#ff516700');grad.addColorStop(1,danger?'#ff516765':'#ff51671e');C.fillStyle=grad;C.fillRect(8,500,464,44);
 C.setLineDash([15,5]);line(C,8,544,472,544,danger?'#ff696c':'#ff9c9ac2',danger?3:1.5);C.setLineDash([]);
 txt(danger?'即将突破':'防御线',22,564,13,'#ffa1a8','left');
 const count=ammo()+(hero().i==='split'?2:0);
 txt('× '+count,458,564,16,c,'right');
 if(mode==='aim'){
  if(swipe!==-1){
   if(hero().i==='split')for(let off of [-.215,.215])preview(clamp(angle+off,-1.33,1.33),c,.34);
   preview(angle,c);
  }
  C.save();C.translate(OX,OY);C.rotate(angle);
  poly(3,11,-Math.PI/2,c);C.fillStyle=c;C.beginPath();C.moveTo(0,-46);C.lineTo(8,-33);C.lineTo(-8,-33);C.fill();C.restore()
 }
 glow(C,OX,OY,62,c+'7a');circle(C,OX,OY,31,'#0d1834',c,1.5);
 C.save();C.translate(OX,OY);C.rotate(t*.42);poly(6,27,0,c+'3b',c);C.restore();
 star(C,OX,OY,21,c);star(C,OX,OY,12,'#ffffff');
 if(mode==='shot'){
  txt(combo+' HIT',21,610,24,combo>=10?'#ffdc82':c,'left');
  txt('击破 '+kills,21,639,14,'#bad0ea','left');
 }else if(mode==='aim'){
  txt(swipe<0?'松开取消':swipe?'松开发射':'拖动瞄准   ·   松开发射',OX,646,16,swipe<0?'#ffb6bf':'#d2e6fc')
 }
 C.globalCompositeOperation='lighter';
 for(const b of balls){
  if(b.delay>0)continue;
  for(let i=1;i<b.trail.length;i++){
   let p=b.trail[i-1],q=b.trail[i];C.globalAlpha=1-i/b.trail.length;line(C,p[0],p[1],q[0],q[1],c,11*C.globalAlpha)
  }
  C.globalAlpha=1;glow(C,b.x,b.y,21,c+'b9');circle(C,b.x,b.y,R,c);circle(C,b.x,b.y,5.5,'#ffffff')
 }
 for(let p of bits){C.globalAlpha=clamp(p.t*3,0,1);star(C,p.x,p.y,3+p.t*9,p.c)}
 for(let p of flashes){C.globalAlpha=p.t*2.7;if(p.X)line(C,p.x,p.y,p.X,p.Y,p.c,2);else circle(C,p.x,p.y,9+(.33-p.t)*83,null,p.c,2)}
 C.globalCompositeOperation='source-over';C.shadowColor='#020718';C.shadowBlur=6;
 for(const p of labels){C.globalAlpha=Math.min(1,p.t*3.4);txt(p.text,p.x,p.y,17,'#ffe3ac')}
 C.restore()
}
let last=0,acc=0;
function frame(ts){
 const dt=Math.max(0,Math.min(.05,(ts-last)/1000));last=ts;
 if(mode!=='hangar'&&!panel.open){
  if(mode==='aim')angle=clamp(angle+(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*1.05*dt,-1.32,1.32);
  acc+=dt*(fast?3:1);while(acc>=STEP){tick(STEP);acc-=STEP}
  for(const e of run.enemies)if(e.flash>0)e.flash-=dt;
  for(const p of bits){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}
  for(const p of flashes)p.t-=dt;
  for(const p of labels){p.y-=dt*52;p.t-=dt}labels=labels.filter(p=>p.t>0);
  bits=bits.filter(p=>p.t>0);flashes=flashes.filter(p=>p.t>0);shake=Math.max(0,shake-dt);
  paint(ts/1000)
 }
 requestAnimationFrame(frame)
}
roster();soundButtons();size();requestAnimationFrame(frame);
