const fixed=1/120,sign=n=>n<0?-1:1;
function spawn(kind,x,boss=-1){
 const b=room.blocks.find(b=>b.base&&b.x<=x&&b.x+b.w>=x)||{x:0,w:room.w};
 const hp=boss>=0?[1660,2420,3070,4280][boss]:[65,46,86,110,158][kind]*(1+room.zone*.19);
 return {kind,x,start:x,y:Y,hp,max:hp,boss,dir:-1,brace:0,dizzy:0,blink:0,slow:0,wind:0,move:0,pace:0,fury:3.7,cd:boss>=0?1.35:.8+rand(0,.6),left:b.x+23,right:b.x+b.w-23,pattern:0,flinch:0,phase:1,plan:'',target:0}
}
function enter(id,x,rest=false){
 const old=p;idx=id;room=rooms[id];mode='play';$('title').hidden=true;document.body.classList.add('playing');$('modal').close();release();caption=2.35;
 enemies=room.mobs.map(([k,x])=>spawn(k,x));haz=[];fxs=[];guardian=null;shake=attackQueue=jumpQueue=autoFace=freeze=0;near=null;
 p={x,y:Y,vx:0,vy:0,f:idx===0||x<room.w*.55?1:-1,hp:rest?hpMax():old.hp,med:rest?charges():old.med,cd:rest?[0,0,0,0,0,0]:old.cd,combo:0,swing:0,delay:0,link:0,inv:.72,hurt:0,dash:0,cool:0,air:false,twice:false,ground:true,coyote:.09,walk:0,still:0,landing:0,cast:0,ritual:0,heal:0,shield:!rest&&old.shield,safe:x,parry:0};
 cam=clamp(x-W*.4,0,room.w-W);activeBoss=room.boss>=0&&!S.boss[room.boss];
 if(activeBoss){enemies.push(spawn([6,7,4,8][room.boss],860,room.boss));p.f=1}
 if(!S.visited.includes(id))S.visited.push(id);
 const l=room.objects.find(o=>o.k==='lamp');
 if(l&&!activeBoss&&!S.lanterns.includes(id)&&Math.abs(l.x-x)<100){S.lanterns.push(id);S.anchor=[idx,l.x]}
 syncMusic();save();interactions()
}
function visible(o){
 return !((o.k==='mate'&&S.owned.includes(o.id))||(o.k==='note'&&S.notes.includes(o.id))||(o.k==='charm'&&S.items.includes(o.id))||(activeBoss&&['lamp','end'].includes(o.k)))
}
function interactions(){
 near=room.objects.find(o=>visible(o)&&Math.abs(p.x-o.x)<65&&Math.abs(p.y-o.y)<39&&p.ground);
 $('use').style.visibility=near?'visible':'hidden'
}
function verb(o){
 if(o.k==='gate')return activeBoss?'钟门封锁':!o.req||S.boss[o.req-1]?'前往 '+rooms[o.to].name:'封印 · '+rooms[o.to].name;
 return {lamp:'休息与传送',note:'拾取遗书',charm:'拾取遗物',mate:'缔结白龙契约',end:'敲响潮钟'}[o.k]
}
function interact(){
 if(!near||mode!=='play'||p.hurt>0)return;
 const o=near;
 if(o.k==='gate'){
  if(activeBoss)return toast('击败守门人，才能打开钟门');
  if(o.req&&!S.boss[o.req-1])return toast(needText[o.req]);
  sfx('passage');enter(o.to,o.at);return
 }
 if(o.k==='lamp'){
  if(!S.lanterns.includes(idx))S.lanterns.push(idx);S.anchor=[idx,o.x];enter(idx,o.x,true);sfx('lamp');restMenu();return
 }
 if(o.k==='end'){ending();return}
 if(o.k==='note'){S.notes.push(o.id);S.money+=14;openStory('潮痕手记　'+S.notes.length+' / 6',...lore[o.id],'潮砂 +14')}
 if(o.k==='charm'){
  S.items.push(o.id);let now=S.gear.length<2;if(now){S.gear.push(o.id);if(o.id===1)p.hp+=25;if(o.id===5)p.med++}
  openStory('寻获遗物',...relics[o.id],now?'已自动佩戴':'在契约页更换遗物')
 }
 if(o.k==='mate'){S.owned.push(3);S.equipped=3;openStory('白龙契约','GPT · 白龙之誓','「我记得你，伊澜。钟声只带走了人们的记忆，没有带走我的。」','召唤可以震退敌人，抵挡下一次伤害')}
 sfx(o.k==='note'?'page':'relic');save();interactions()
}
function burst(x,y,c,n=9){
 for(let i=0;i<n;i++){let a=rand(0,tau),v=rand(32,215);fxs.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a)-36,c,s:rand(1,3),t:rand(.15,.46)})}
}
function float(x,y,msg,c=gold){fxs.push({x,y,msg,vy:-45,vx:0,c,t:.7})}
function circle(x,y,r,c){fxs.push({x,y,r,c,t:.38,vx:0,vy:0})}
function death(){
 if(mode!=='play')return;S.deaths++;save();sfx('ebb');show('death','THE TIDE RETURNS','潮水带走了你','<p>倒下 '+S.deaths+' 次。已获得的遗物、契约和潮砂全部保留。</p><p>'+tip()+'</p>',[['返回标题',home],['从灯火重生',()=>enter(...S.anchor,true)]])
}
function tip(){return room.boss>=0?['司祭抬杖后，跳过贴地的波纹。利用空隙贴近连斩。','巨兽俯身蓄力时，朝它冲刺，转身追击。','避开炉火标记。护甲失衡时，召唤契灵连续输出。','空中躲过低矮光弹，落地立刻闪避。优先打断她的架势。'][room.boss]:'空中也能挥剑。看见金色灯火就按 E 休息并登记传送点。'}
function hurt(d,from){
 if(p.hp<=0||mode!=='play')return;
 if(p.inv>0){
  if(p.dash>0&&p.parry===0){p.parry=1;p.cool=.12;for(let i=0;i<6;i++)p.cd[i]=Math.max(0,p.cd[i]-1.6);float(p.x,p.y-95,'破浪',teal);sfx('parry');freeze=.046}
  return
 }
 if(p.shield){p.shield=false;p.inv=.75;circle(p.x,p.y-33,75,teal);sfx('wardbreak');return}
 p.hp=Math.max(0,p.hp-d);p.hurt=.21;p.vx=sign(p.x-from)*230;p.vy=-145;p.inv=.94;p.heal=p.swing=p.cast=0;shake=.17;freeze=.062;
 burst(p.x,p.y-36,red,17);if(!p.hp)death();else sfx('wound')
}
function winBoss(e){
 const b=e.boss;activeBoss=false;S.boss[b]=true;haz=[];sfx('toll');shake=.3;
 let k=[2,4,5][b];if(k!=null){S.owned.push(k);S.equipped=k}
 p.hp=hpMax();p.med=charges();p.inv=2;p.vx=0;p.cd.fill(0);
 const l=room.objects.find(o=>o.k==='lamp');
 if(l){if(!S.lanterns.includes(idx))S.lanterns.push(idx);S.anchor=[idx,l.x]}
 const title=['回声踏空 · 二段跳','破潮 · 空中闪避','金钟舌 · 最终门扉','最后一声钟'][b];
 openStory(b===3?'司时者已败':'钟舌 '+(b+1)+' / 3　·　契约 '+mates[k][0],title,[
 '钟声替你托住了脚步。跳起后再按一次跳跃，可以到达钟庭的高台。原路上的高处也藏着未曾遇见的人。',
 '你能在空中闪避一次了。回到止潮钟庭，从中央的门进入工坊。长沟尽头，记得把闪避留到第二跳之后。',
 '铜、银、金三枚钟舌归位。回到止潮钟庭，穿过右侧金门。书页背面的名字，只剩最后一个字。',
 '司时者放下了手中的钥匙。她指着大钟，轻声叫出了你的名字。向右走，做出最后的决定。'
 ][b],l?'靠近右侧灯火按 E，可传送回止潮钟庭':'靠近大钟按 E');
 syncMusic();save()
}
function strike(e,d,posture,color=gold){
 if(e.hp<=0||mode!=='play')return;
 let v=Math.round(d*(e.dizzy>0?1.5:1));
 e.hp-=v;e.blink=.095;burst(e.x,e.y-height(e)*.56,color,7);
 float(e.x+rand(-13,13),e.y-height(e)-12,v,color);
 if(e.hp<=0){
  burst(e.x,e.y-48,gold,20);let amount=e.boss>=0?90:[4,4,6,7,10][e.kind];S.money+=amount;
  if(e.boss>=0)winBoss(e);else sfx('dissolve',e.x,.72);return
 }
 if(e.dizzy<=0){
  e.brace+=posture;
  if(e.brace>=(e.boss>=0?184+e.boss*41:28+e.kind*8)){
   if(e.plan==='leap')e.y=Y;e.wind=e.move=e.brace=0;e.cd=.54;e.dizzy=e.boss>=0?1.04:.76;float(e.x,e.y-height(e)-40,'失衡',teal);sfx('break',e.x,.9)
  }else if(e.boss<0&&e.kind<4&&!e.wind&&!e.move){e.flinch=.15;e.x=clamp(e.x+sign(e.x-p.x)*10,e.left,e.right)}
 }
}
function height(e){return e.boss>=0?[180,135,165,196][e.boss]:[64,46,88,65,108][e.kind]}
function attack(){
 p.combo=p.link>0?p.combo%3+1:1;p.link=.68;
 const n=p.combo;p.swing=.255;p.delay=n===3?.41:.245;attackQueue=0;
 sfx(take('cut'+n+'_',2),p.x+65*p.f,.84);let hit=false,hitX;
 for(let e of enemies){
  let dx=(e.x-p.x)*p.f;
  if(dx< -32||dx>111+height(e)*.24+(n===3?22:0)||p.y-91>e.y||p.y+9<e.y-height(e))continue;
  if(e.dizzy>0&&has(4))p.hp=Math.min(hpMax(),p.hp+3);
  strike(e,[0,17,21,has(2)?61:36][n]+burn()*2,n===3?24:12);hit=true;hitX=e.x
 }
 if(hit){freeze=.042;shake=.055;if(mode==='play')sfx(n===3?'cleave':take('edge',3),hitX,.83)}
}
function summon(){
 const i=S.equipped,a=mates[i];
 if(p.ritual>0||p.cd[i]>0||p.hurt>0||p.dash>0||p.heal>0)return;
 const targets=enemies.filter(e=>e.hp>0&&Math.abs(e.x-p.x)<550).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
 if(!targets.length&&i!==3)return toast('范围内没有敌人',1);
 const target=i===5?targets.slice().sort((a,b)=>b.hp-a.hp)[0]:targets[0];
 if(target)p.f=sign(target.x-p.x);
 p.cd[i]=a[3]*(has(3)?.75:1);p.cast=.25;p.ritual=1.1;
 const c=a[4],power=1+(S.lvl[i]-1)*.33;
 guardian={x:p.x-p.f*44,y:p.y-64,f:p.f,i,t:.85};sfx(['stars','spear','kindle','veil','frost','crown'][i],i===5?target.x:p.x);
 if(i===0||i===2){
 for(let j=0;j<(i===0?5:3);j++)haz.push({type:'spirit',who:i,owner:true,target:i===0?targets[j%targets.length]:target,x:p.x,y:p.y-65,t:.18+j*.135,life:.9,amount:(i===0?15:39)*power})
 }else if(i===1){
  for(let e of targets)if((e.x-p.x)*p.f>=-22&&Math.abs(p.y-e.y)<169)strike(e,71*power,60,c);
  fxs.push({x:p.x,y:p.y-46,t:.29,c,vx:0,vy:0,beam:p.f})
 }else if(i===3||i===4){
  circle(p.x,p.y-52,i===3?165:325,c);if(i===3)p.shield=true;
  for(let e of targets)if(Math.abs(p.x-e.x)<(i===3?165:325)){
   if(i===4)e.slow=3;else if(e.boss<0)e.x=clamp(e.x+sign(e.x-p.x)*100,e.left,e.right);
   strike(e,(i===3?32:54)*power,28,c)
  }
 }else{
  fxs.push({x:target.x,y:target.y,vx:0,vy:0,c,t:.33,lightning:true});strike(target,(target.dizzy>0?155:103)*power,37,c)
 }
}
function enemyShot(e,y,v,vy=0,r=10){haz.push({type:'shot',x:e.x,y,v,vy,r,life:5})}
function mark(x,delay,r=46){haz.push({type:'pillar',x,y:Y,t:delay,r,life:delay+.25})}
function plan(e){
 let b=e.boss,k=e.kind;
 e.dir=sign(p.x-e.x);
 e.plan=b>=0?[['wave','rain','rush','fan'],['rush','leap','wave','rush'],['rain','fan','rush','rain'],['fan','leap','rain','rush','wave']][b][e.pattern++%[4,4,4,5][b]]
 :['bite','swoop','orb','rush','smash'][k];
 e.wind=({wave:.76,rain:.75,rush:.63,leap:.89,fan:.69,bite:.42,swoop:.6,orb:.74,smash:.7})[e.plan]*(e.phase===2?.85:1);
 e.target=clamp(p.x+p.vx*.26,70,room.w-70);e.origin=e.x;
 sfx(['wave','orb','fan','rain'].includes(e.plan)?'surge':'draw',e.x,b>=0?1.32:.68)
}
function perform(e){
 const harder=e.phase===2,k=e.plan,d=e.dir;
 if(k==='bite'||k==='smash'){
  if(Math.abs(e.x-p.x)<(k==='bite'?74:113)&&Math.abs(e.y-p.y)<85)hurt(k==='bite'?13:23,e.x);
  burst(e.x+d*45,e.y-20,red);circle(e.x+d*45,e.y-35,46,red)
 }else if(k==='orb'){
  const v=(p.y-38-(e.y-60))/Math.max(.38,Math.abs(e.x-p.x)/238);enemyShot(e,e.y-60,d*238,clamp(v,-175,175))
 }else if(k==='rush'||k==='swoop'){e.move=k==='rush'?(e.boss>=0?.62:.38):.55}
 else if(k==='leap'){e.move=.69}
 else if(k==='rain'){for(let j=-2;j<=2;j++)mark(e.target+j*166,.69+Math.abs(j)*.15,harder?54:41);if(harder)mark(p.x,1.47,48)}
 else if(k==='wave'){for(let j of [-1,1]){enemyShot(e,Y-19,j*283,0,18);if(harder)enemyShot(e,Y-18,j*174,0,14)}}
 else {for(let j of [-1,1])for(let n=-2;n<=2;n++)enemyShot(e,Y-90,j*(harder?288:237),n*50,10)}
 e.cd=e.boss>=0?(harder?.52:.9):rand(1.4,1.88);
 const cue={bite:'rush',rush:'rush',swoop:'rush',smash:'crash',wave:'wash',orb:'shard',fan:'shard',leap:'rush'}[k];
 if(cue)sfx(cue,e.x,e.boss>=0?1:.68)
}
function foeStep(e,dt){
 if(e.hp<=0)return;
 e.blink-=dt;e.dizzy-=dt;e.flinch-=dt;e.slow-=dt;
 if(e.slow>0){if(e.boss<0)return;dt*=.74}
 if(e.dizzy>0||e.flinch>0)return;
 const b=e.boss,dx=p.x-e.x,d=Math.abs(dx);
 if(b>=0&&e.phase===2&&(e.fury-=dt)<0){
  e.fury=[4.5,3.9,3.45,3.2][b];
  if(b===0||b===3){
   const from=p.x<room.w/2?12:room.w-12;
   haz.push({type:'crest',x:from,y:Y-20,v:from<100?316:-316,vy:0,r:17,life:4.8,wait:.82})
  }
  if(b!==0){
   const at=clamp(p.x+p.vx*.4,115,room.w-115);
   for(let j=-1;j<=1;j++)mark(at+192*j,.82+Math.abs(j)*.28,46)
  }
 }
 if(b>=0&&e.hp<=e.max*.5&&e.phase===1){
  e.phase=2;mark(e.x,.93,102);toast(bossNames[b]+'　·　逆潮');circle(e.x,e.y-64,210,red);mark(p.x,1.05);shake=.16
 }
 if(e.wind>0){e.wind-=dt;if(e.wind<=0)perform(e);return}
 if(e.move>0){
  e.move-=dt;
  if(e.plan==='leap'){
   let u=1-Math.max(0,e.move)/.69;e.x=e.origin+(e.target-e.origin)*u;e.y=Y-236*Math.sin(u*Math.PI);
   if(e.move<=0){e.y=Y;shake=.21;sfx('crash',e.x);for(let j of [-1,1])enemyShot(e,Y-17,j*263,0,14)}
  }else{
   e.x=clamp(e.x+dt*e.dir*(b>=0?790:482),e.left,e.right);
   if(e.plan==='swoop')e.y+=clamp(Y-e.y,-4,4)
  }
  if(Math.abs(e.x-p.x)<(b>=0?69:44)&&p.y>=e.y-height(e)*.67&&p.y-68<=e.y)hurt(b>=0?27:16,e.x);
  return
 }
 if(e.kind===1)e.y=Y-51+Math.sin(t*3+e.start)*18;
 if(d>565&&b<0)return;
 e.dir=sign(dx);e.cd-=dt;
 const range=b>=0?990:[59,259,413,244,94][e.kind];
 if(e.cd<=0&&d<range&&(e.kind!==0&&e.kind!==4||p.y>e.y-90)){plan(e);return}
 if(d>(b>=0?119:Math.min(140,range*.68)))e.x=clamp(e.x+dt*e.dir*(b>=0?112:62+e.kind*8),e.left,e.right);
 if(b>=0&&e.cd>0){
   e.pace+=dt;
   if(e.pace>=(e.phase===2?1.6:2.7)){
    e.pace=0;
    if(d<140)mark(e.x,.7,93);
    else mark(p.x+p.vx*.22,.94,61)
   }
 }
}
function hazardStep(a,dt){
 a.life-=dt;
 if(a.type==='crest'&&a.wait>0){a.wait-=dt;if(a.wait<=0)sfx('wash',a.x);return}
 if(a.type==='spirit'){
  a.t-=dt;const q=a.target;
  if(!q||q.hp<=0){a.life=0;return}
  let x=q.x,y=q.y-height(q)*.55;
  if(a.who===0){const k=clamp(dt/Math.max(.001,a.t),0,1);a.x+=(x-a.x)*k;a.y+=(y-a.y)*k}
  else{a.x=x;a.y=y}
  if(a.t<=0){a.life=0;sfx(a.who===2?'ember':'spark',x,a.who===2?.7:.53);circle(x,y,a.who===2?84:32,mates[a.who][4]);for(let e of enemies)if(e===q||a.who===2&&Math.abs(e.x-x)<87)strike(e,a.amount,9,mates[a.who][4])}
 }else if(a.type==='pillar'){
  a.t-=dt;if(a.t<=0&&!a.sounded){a.sounded=true;sfx('crash',a.x,.66)}
  if(a.t<=0&&Math.abs(p.x-a.x)<a.r+10)hurt(20,a.x)
 }else{
  a.x+=dt*a.v;a.y+=dt*a.vy;
  if(Math.abs(p.x-a.x)<a.r+12&&Math.abs(p.y-36-a.y)<a.r+29){hurt(17,a.x);a.life=0}
 }
}
function jump(){
 if(p.ground||p.coyote>0){p.coyote=0;p.ground=false}
 else if(S.boss[0]&&!p.twice){p.twice=true;circle(p.x,p.y,39,teal)}
 else return;
 p.vy=-674;jumpQueue=0;burst(p.x,p.y,teal,6);sfx(p.twice?'lift':'leap',p.x,.78)
}
function input(k){
 if(mode!=='play')return;
 if(k==='use')return interact();
 if(k==='swap'){S.equipped=S.owned[(S.owned.indexOf(S.equipped)+1)%S.owned.length];toast(mates[S.equipped][1],.95);sfx('select');return}
 if(k==='jump')jumpQueue=.15;
 if(k==='attack')attackQueue=.17;
 if(k==='spirit')summon();
 if(k==='heal'&&p.med&&p.hp<hpMax()&&p.heal<=0&&p.hurt<=0&&p.dash<=0){p.heal=.45;p.swing=0;sfx('flask')}
 if(k==='dash'&&p.hurt<=0&&p.cool<=0&&(p.ground||S.boss[1]&&!p.air)){
  if(!p.ground)p.air=true;
  p.dash=.185;p.cool=has(0)?.48:.64;p.inv=.245;p.parry=0;p.heal=p.swing=0;
  if(held.has('left')!==held.has('right'))p.f=held.has('left')?-1:1;
  p.vy=0;sfx('evade',p.x+88*p.f,.86)
 }
}
function step(dt){
 if(mode!=='play')return;
 if(freeze>0){freeze-=dt;return}
 t+=dt;S.seconds+=dt;caption-=dt;shake-=dt;
 if(guardian&&(guardian.t-=dt)<=0)guardian=null;
 for(let k of ['inv','cast','ritual','swing','cool','delay','link','hurt','dash','coyote'])p[k]-=dt;
 for(let i=0;i<6;i++)p.cd[i]=Math.max(0,p.cd[i]-dt);
 const dx=Number(held.has('right'))-Number(held.has('left'));
 if(p.heal>0&&(p.heal-=dt)<=0){p.hp=Math.min(hpMax(),p.hp+43);p.med--;sfx('recover');circle(p.x,p.y-32,72,teal);float(p.x,p.y-95,'+43',teal)}
 if(p.ground)p.coyote=.092;
 if(p.dash>0){p.vx=p.f*882;burst(p.x-p.f*20,p.y-32,teal,1)}
 else if(p.hurt<=0){
  if(dx&&(p.swing<.11||p.delay<=0))p.f=dx;
  const goal=dx*(p.heal>0?64:p.ground&&p.swing>.1?221:316);p.vx+=clamp(goal-p.vx,-dt*3250,dt*3250);
  if(jumpQueue>0&&p.heal<=0)jump();
  if((held.has('attack')||attackQueue>0)&&p.delay<=0&&p.heal<=0){attack();if(mode!=='play')return}
 }
 jumpQueue-=dt;attackQueue-=dt;
 let old=p.y;const prevX=p.x,grounded=p.ground,fallSpeed=p.vy;
 p.x=clamp(p.x+dt*p.vx,18,room.w-18);if(p.dash<=0)p.vy=Math.min(p.vy+dt*1690,930);
 p.y+=p.vy*dt;p.ground=false;
 for(let b of room.blocks){
  if(p.vy>=0&&p.x>=b.x-9&&p.x<=b.x+b.w+9&&old<=b.y+.01&&p.y>=b.y){
   p.y=b.y;p.vy=0;p.ground=true;p.twice=p.air=false;
   if(b.base&&p.x>b.x+18&&p.x<b.x+b.w-18)p.safe=p.x;
   break
  }
 }
 if(p.ground)p.walk+=Math.abs(p.vx)*dt/40;
 groundSound(grounded,fallSpeed,Math.abs(p.x-prevX));
 p.landing=(!grounded&&p.ground&&fallSpeed>380)?.09:Math.max(0,p.landing-dt);
 p.still=p.ground&&Math.abs(p.vx)<=44&&p.swing<=0&&p.cast<=0&&p.hurt<=0&&p.heal<=0?p.still+dt:0;
 if(p.y>H+50){p.inv=-1;p.shield=false;p.dash=0;p.x=p.safe;p.y=Y;p.vy=p.vx=0;hurt(17,p.x+30);p.vx=0;p.vy=0}
 if(mode!=='play')return;
 for(let e of enemies){foeStep(e,dt);if(mode!=='play')return}
 for(let a of haz){hazardStep(a,dt);if(mode!=='play')return}
 haz=haz.filter(a=>a.life>0);enemies=enemies.filter(e=>e.hp>0);
 for(let f of fxs){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.s)f.vy+=610*dt}
 fxs=fxs.filter(f=>f.t>0);
 cam=clamp(cam+(p.x+p.f*92-W*.5-cam)*(1-Math.exp(-5*dt)),0,room.w-W);
 interactions()
}
