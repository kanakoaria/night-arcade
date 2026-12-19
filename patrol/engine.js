const WW=780,HH=510,stageTime=48,step=1/90,stages=['沉钟回廊','荆棘圣堂','月蚀祭坛'],lords=['缄默司祭','剥月之狼','堕天圣女'];
const options=[
 ['burst','疾风祷文','攻击频率提升 14%，队友同步生效。',4],
 ['cross','绯红圣印','所有武器的伤害提升 16%。',5],
 ['heart','白蔷薇','生命上限增加 10，立即回复 16 点。',4],
 ['dash','羽毛靴','移速增加 7%，冲刺冷却缩短 0.15 秒。',3],
 ['magnet','引魂灯','拾取范围扩大 45%，额外获得 10% 经验。',3],
 ['shield','月光庇护','每隔一段时间格挡一次伤害，升级缩短间隔。',3],
 ['blade','环绕飞刃','增加一片自动旋转的近战飞刃。',4],
 ['charge','烛火契约','绝技充能加快 20%，立即补充 25% 能量。',3],
 ['spark','雷鸣步','冲刺结束时释放电弧，伤害周围的敌人。',3],
 ['mark','裂痕之眼','暴击率提升 8%，暴击伤害为两倍。',4],
 ['up','圣器觉醒','',3],
 ['drop','生命之契','每击破 24 个敌人，回复 2 点生命。',3]
];
const talents=['额外发射一颗星弹。','爆炸范围扩大 26%，冲击力增强。','增加一道并行的贯穿水枪。','脉冲范围扩大 16%，治疗量提升。','冰刃增加两枚，扩大攻击角度。','闪电额外跳跃两次，单体伤害增加。'];
let G=null,state='home',active=0,hard=false,choices=[],acc=0,tickId=0,silent=false,stopped=false;
const player=()=>G.p,lv=i=>G.lv[i]||0,dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),dir=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),vec=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d}),inside=(p,m=10)=>{p.x=clamp(p.x,m,WW-m);p.y=clamp(p.y,m,HH-m)};
const difficulty=()=>G.hard?1.58:1.18,baseHP=()=>100+10*lv(2),cool=()=>2.48-lv(3)*.15;
function fresh(){
 G={hero:active,hard,stage:0,t:0,clock:0,level:1,xp:0,need:6,count:0,points:0,p:{x:WW/2,y:HH/2,hp:100,facing:1,energy:45},repair:0,lv:options.map(()=>0),mates:[],rolls:3,rescued:0};
 beginStage()
}
function beginStage(){
 clearInput();
 Object.assign(G,{t:0,delay:.08,group:0,boss:null,finished:0,inv:1.6,shield:lv(5)?1:0,recover:0,heat:0,dash:0,dx:1,dy:0,moving:false,freeze:0,rush:0,slash:0,barrage:0,chain:0,shake:0,foes:[],shots:[],bad:[],items:[],fx:[],texts:[],hazards:[],fire:[.3,.5,.7],blades:0,steps:0,elite:0,help:5,flash:0});
 Object.assign(G.p,{x:WW/2,y:HH/2});G.camera={x:G.p.x,y:G.p.y};G.cat=null;G.patrol=11;G.lasers=[];G.seals=[];G.hunt=4;G.siege=0;G.omen=0;G.border=0;G.vx=G.vy=0;G.lastCause="";
 tickId=0;acc=0;state='live';startView();notify('0'+(G.stage+1)+'  /  '+stages[G.stage]+'　·　守住 48 秒',2.4)
}
function effect(type,x,y,c,life,r=0,extra={}){
 if(G.fx.length>370)G.fx.shift();
 G.fx.push({type,x,y,c,life,max:life,r,...extra})
}
function spray(p,c,n=6,scale=1){
 for(let i=0;i<n;i++){let a=rnd(0,tau),speed=rnd(20,100)*scale;effect('dust',p.x,p.y,c,rnd(.13,.4),int(1,3),{vx:Math.cos(a)*speed,vy:Math.sin(a)*speed})}
}
function pulse(p,r,c,t=.3){effect('circle',p.x,p.y,c,t,r)}
function arc(a,b,c){effect('arc',a.x,a.y,c,.16,0,{X:b.x,Y:b.y,zig:int(-8,9)})}
function popup(p,s,c){if(G.texts.length>48)G.texts.shift();G.texts.push({x:p.x+rnd(-5,5),y:p.y-12,c,s,life:.52})}
function heal(a){
 let p=G.p,old=p.hp;p.hp=Math.min(baseHP(),p.hp+a);if(old<p.hp)popup(p,'+'+(p.hp-old),mint)
}
function feed(a){const old=G.p.energy;G.p.energy=Math.min(100,G.p.energy+a*(1+.2*lv(7)));if(old<100&&G.p.energy>=100&&state==='live'&&!G.finished)sfx('ready')}
function nearest(p,d=390,ignore){
 let target=null;
 for(const e of G.foes){if(e.hp<=0||e.wait>0||ignore?.includes(e))continue;let n=(p.x-e.x)**2+(p.y-e.y)**2;if(n<d*d){target=e;d=Math.sqrt(n)}}
 return target
}
function spawn(kind,pt){
 const s=G.stage,hpFactor=(1+s*.68+G.t/145)*difficulty();
 const [hp,r,v,hit]=[[16,7,34,13],[11,5,62,10],[34,9,24,14],[54,10,29,18],[76,12,22,19]][kind]||[[790,1510,2540][s],21,20,19];
 let a=rnd(0,tau),p=pt;
 for(let j=0;!pt&&j<15;j++){
  p=vec(G.p,a,rnd(128,191));inside(p,20);
  if(dist(p,G.p)>110)break;a+=2.4
 }
 let max=Math.round(hp*(kind===5?difficulty():hpFactor));
 let e={...p,kind,id:++tickId,r,hp:max,max,v:v*(1+s*.12)*(G.hard?1.28:1.09),hit,cd:rnd(1.2,2.8),offset:rnd(0,tau),wait:kind===5?1:.52,blink:0,slow:0,wind:0,charge:0,pattern:0,bump:0,blade:0};
 G.foes.push(e);if(kind===5)G.boss=e;return e
}
function wave(){
 let n=3+G.stage+Number(G.hard)+Math.floor(G.t/17)+(G.hard?1:0);
 if(!G.group)n=6+G.stage;
 if(G.boss)n=G.stage+2;
 for(let i=0;i<n&&G.foes.length<85;i++){
 let u=Math.random(),k=0;
 if(u<.25&&G.t>2)k=1;
 else if(u<.42&&G.t>6)k=2;
 else if(u<.56&&(G.t>13||G.stage>0))k=3;
 else if(u<.61&&G.stage>0)k=4;
 if(!G.group){
  spawn(k,vec(G.p,i*tau/n+.15,114))
 }else if(i===0&&G.group%2&&G.t>3){
 const pt={x:G.p.x+G.vx*1.52+rnd(-35,35),y:G.p.y+G.vy*1.52+rnd(-35,35)};
 inside(pt,22);
 if(dist(pt,G.p)>82){spawn(3,pt);continue}
 }
 spawn(k)
 }
 G.group++;G.delay=G.boss?3.1:(1.78-.34*(G.t/stageTime))*(G.hard?.81:.92)
}
function damage(e,d,c,crit=true){
 if(!e||e.hp<=0||e.wait>0)return;
 let big=crit&&Math.random()<(.05+lv(9)*.08);
 let v=Math.max(1,Math.round(d*(1+.16*lv(1))*(big?2:1)));
 e.hp-=v;e.blink=.09;
 if(big||e.kind===5||G.foes.length<22){
 const recent=G.texts.find(f=>f.mob===e.id&&f.life>.21);
 if(recent){recent.s+=v;recent.c=big?lime:recent.c}
 else{popup(e,v,big?lime:white);const label=G.texts[G.texts.length-1];label.mob=e.id;label.y=e.y-e.r-9}
 }
 spray(e,c,2,.62);sfx(big?'crit':'hit',e);
 if(e.hp>0)return;
 G.count++;G.points+=[10,12,25,35,40,600][e.kind]*(G.stage+1);feed(.92);
 if(lv(11)&&G.count%24===0)heal(lv(11)*2);
 spray(e,c,e.kind===5?45:8);pulse(e,e.r*2,c,.23);
 if(e.kind===5){
 G.finished=1.15;G.shake=.32;G.bad=[];G.hazards=[];G.points+=G.p.hp*3;pulse(e,155,lime,.7);sfx('clear');return
 }
 G.items.push({x:e.x,y:e.y,u:e.kind>=2?3:1});
 if(G.count%(G.hard?90:60)===0)G.items.push({x:e.x+9,y:e.y,u:-1})
}
function take(d,reason="近身撕咬"){
 if(G.inv>0||G.finished>0||G.p.hp<=0)return;
 if(G.shield){G.shield=0;G.recover=24-lv(5)*4;G.inv=.46;pulse(G.p,32,mint);sfx('guard');return}
 G.p.hp=Math.max(0,G.p.hp-Math.round(d*(G.hard?1.3:1.08)));G.lastCause=reason;G.inv=G.hard?.48:.61;G.flash=.22;G.shake=.13;
 popup(G.p,'−'+Math.round(d*(G.hard?1.3:1.08)),pink);sfx(G.p.hp?'hurt':'lose');
 if(!G.p.hp)endRun(false)
}
function area(p,r,d,c,slow=0,push=0){
 pulse(p,r,c);
 for(const e of G.foes){
 if(e.hp<=0||dist(e,p)>e.r+r)continue;
 damage(e,d,c);
 if(slow)e.slow=Math.max(e.slow,slow);
 if(push&&e.kind!==5){Object.assign(e,vec(e,dir(p,e),push));inside(e)}
 }
}
function fire(p,a,id,d,speed=240,extra={}){
 G.shots.push({x:p.x,y:p.y,id,d,a,speed,r:id===1?5:3,ttl:1.55,hits:[],...extra})
}
function attack(i,p,slot){
 const t=nearest(p,222);if(!t)return .12;
 const a=dir(p,t), k=slot?0:lv(10),c=agents[i].color,power=slot?.47:1;
 if(!slot){G.p.facing=t.x>G.p.x?1:-1;sfx(['gem','flame','lance','cloud','ice','bolt'][i],t)}
 if(i===0){
 for(let j=0;j<2+k;j++)fire(p,a+(j-(1+k)*.5)*.23,i,10*power,222,{target:t})
 }else if(i===1){
 fire(p,a,i,31*power,201,{range:Math.min(1.4,dist(p,t)/201+.03),blast:37+10*k})
 }else if(i===2){
 for(let j=0;j<=k;j++)fire(vec(p,a+Math.PI/2,9*(j-k*.5)),a,i,21*power,320,{pierce:true,r:5})
 }else if(i===3){
 const r=83+14*k;
 if(dist(p,t)>r+8){
  fire(p,a,i,19*power,205,{target:t});
 }else{area(p,r,20*power,c);effect('nova',p.x,p.y,c,.34,r);if(!slot&&G.p.hp<baseHP()&&G.clock-G.repair>=5){heal(1+Math.floor(k/2));G.repair=G.clock}}
 }else if(i===4){
 for(let j=-2-k;j<=2+k;j++)fire(p,a+j*.15,i,8*power,212,{ttl:1.25,ice:true})
 }else{
 let q=t,b=p,hit=[];
 for(let j=0;j<3+k*2&&q;j++){arc(b,q,c);damage(q,(20+k*3)*power,c);hit.push(q);b=q;q=nearest(q,105,hit)}
 }
 return [.45,.68,.47,.72,.62,.72][i]/(1+lv(0)*.14)*(slot?1.4:1)
}
function ult(){
 if(state!=='live'||G.finished||G.p.energy<99.99)return;
 let p=G.p,c=agents[G.hero].color;G.p.energy=0;G.inv=Math.max(G.inv,.75);G.bad=[];G.hazards=[];G.shake=.2;pulse(p,250,c,.6);sfx('ult'+G.hero);cut();
 switch(G.hero){
 case 0:G.barrage=28;G.chain=0;break;
 case 1:for(const e of G.foes){pulse(e,32,c,.45);damage(e,e.kind===5?200:66,c,false)}break;
 case 2:area(p,800,105,c,4,92);effect('wave',p.x,p.y,c,.65,300);break;
 case 3:heal(22);G.inv=3;area(p,178,78,c);break;
 case 4:G.freeze=2.8;area(p,620,48,c);break;
 case 5:G.barrage=10;G.chain=0;break
 }
}
function dash(){
 if(state!=='live'||G.heat>0||G.finished)return;
 const {x,y}=motion();
 if(x||y){G.dx=x;G.dy=y}
 G.dash=.16;G.heat=cool();G.inv=Math.max(.28,G.inv);sfx('dash')
}
function partner(i){return vec(G.p,G.clock*.97+i*Math.PI,25)}
function actions(dt){
 let p=G.p,m=motion();G.moving=!!(m.x||m.y);
 if(G.moving&&G.dash<=0){G.dx=m.x;G.dy=m.y;if(m.x)p.facing=Math.sign(m.x)}
 let speed=89*(1+.07*lv(3)),dashNow=G.dash>0;
 p.x+=(dashNow?G.dx*460:m.x*speed)*dt;p.y+=(dashNow?G.dy*460:m.y*speed)*dt;inside(p,12);
 if(dashNow){
 G.dash-=dt;if(G.steps%3===0)effect('ghost',p.x,p.y,agents[G.hero].color,.19,0,{dir:p.facing});
 if(G.dash<=0&&lv(8))area(p,70,30*lv(8),mint)
 }
 G.inv-=dt;G.heat=Math.max(0,G.heat-dt);feed(dt*1.32);
 if(lv(5)&&!G.shield){G.recover-=dt;if(G.recover<=0)G.shield=1}
 for(let i=0;i<=G.mates.length;i++){
  G.fire[i]-=dt;
  if(G.fire[i]<=0)G.fire[i]=attack(i?G.mates[i-1]:G.hero,i?partner(i-1):p,i)
 }
 if(G.barrage&&((G.chain-=dt)<=0)){
 let e=G.hero===5?G.foes.reduce((a,b)=>b.hp>0&&b.wait<=0&&(!a||a.hp<b.hp)?b:a,null):nearest(p,600);
 if(e){
 if(G.hero===5){if(G.barrage%3===1)sfx('bolt',e,1.16);arc({x:e.x+13,y:e.y-135},e,lime);area(e,35,29,lime)}
 else fire(p,G.barrage*2.4,0,13,286,{target:e,ult:true});
 G.barrage--;G.chain=G.hero===5?.14:.066
 }else G.barrage=0
 }
 for(let i=0;i<lv(6);i++){
 let b=vec(p,G.clock*3.4+tau*i/lv(6),42);
 for(let e of G.foes)if(e.hp>0&&e.blade<=0&&dist(e,b)<e.r+7){damage(e,16,lime);e.blade=.21}
 }
}
function bullets(dt){
 for(let b of G.shots){
 b.ttl-=dt;
 if(b.id===0||b.id===3){
 if(!b.target||b.target.hp<=0)b.target=nearest(b,300);
 if(b.target){
 let a=dir(b,b.target)-b.a,max=(b.ult?13:7.5)*dt;
 b.a+=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-max,max)
 }}
 b.x+=Math.cos(b.a)*dt*b.speed;b.y+=Math.sin(b.a)*dt*b.speed;
 if(b.id===1&&((b.range-=dt)<=0)){sfx('blast',b);area(b,b.blast,b.d,agents[1].color,0,4+lv(10)*2);b.ttl=0;continue}
 for(let e of G.foes){
 if(e.hp<=0||e.wait>0||b.hits.includes(e.id)||Math.abs(b.x-e.x)>b.r+e.r||dist(b,e)>b.r+e.r)continue;
 if(b.id===1){sfx('blast',b);area(b,b.blast,b.d,agents[1].color,0,5+lv(10)*2)}
 else damage(e,b.d,agents[b.id].color);
 if(b.ice)e.slow=2;
 if(!b.pierce){b.ttl=0;break}b.hits.push(e.id)
 }
 }
 G.shots=G.shots.filter(b=>b.ttl>0&&b.x>=-8&&b.x<WW+8&&b.y>=-8&&b.y<HH+8)
}
function missile(p,a,v,r=3){G.bad.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r,life:5.2})}
function mark(p,r){sfx('mark',p);G.hazards.push({x:p.x,y:p.y,r,t:1.34})}
function seal(at,delay=.95){
 G.seals.push({x:at.x,y:at.y,t:-delay,r:0,speed:G.hard?98:85})
}
function hunt(dt){
 if(G.freeze>0)return;
 let p=G.p,h=G.hard,s=G.stage;
 const motionNow=motion();
 G.vx+=(motionNow.x*89-G.vx)*dt*6;G.vy+=(motionNow.y*89-G.vy)*dt*6;
 if(G.boss){
  G.siege+=dt;
  if(G.siege>=3&&G.siege-dt<3)sfx('mist');
  G.border=clamp((G.siege-3)*(h?10:7.5),0,h?144:115);
  if(G.border>0&&(p.x<G.border||p.x>WW-G.border||p.y<G.border||p.y>HH-G.border))take(10,"黑雾侵蚀");
 }
 if((G.hunt-=dt)<=0){
  G.hunt=(h?4.3:5.8)-s*.4-(G.boss?.7:0);
  const d=1.18,dx=G.vx*d,dy=G.vy*d;
  const at={x:p.x+dx,y:p.y+dy};inside(at,8);
  mark(p,31);
  mark(at,h?51:44);
  if(h||s>0){
   const a=Math.atan2(dy,dx);
   mark(vec(at,a+Math.PI*.5,58),35);
   mark(vec(at,a-Math.PI*.5,58),35)
  }
  if(h&&G.boss)mark(vec(at,Math.atan2(dy,dx),63),32)
 }
 for(let f of G.seals){
  if(f.t<-.85&&f.t+dt>=-.85)sfx('seal',f);
  if(f.t<0&&f.t+dt>=0)sfx('cross',f);
  f.t+=dt;f.r=Math.max(0,f.speed*f.t);
  if(f.t>0&&Math.abs(dist(p,f)-f.r)<6&&!f.hit){
   f.hit=true;
   if(G.inv>0&&G.heat>cool()-.29){G.heat=Math.max(0,G.heat-1.35);feed(9);popup(p,'破环',mint);sfx('parry')}
   else take(20,"猩红波纹")
  }
 }
 G.seals=G.seals.filter(f=>f.r<430);
}
function bossMove(e){
 const p=G.p,s=G.stage,n=e.pattern++%3;
 if(n===0){seal(e);if(e.hp<e.max*.5)seal(e,1.82);notify('猩红波纹　·　迎着光环冲刺',1.2)}
 if(n===2&&s===2)for(let j=0;j<12;j++)missile(e,G.clock+tau*j/12,72,4);
 e.cd=[2.32,2.06,1.81][s]*(e.hp<e.max*.5?.78:1);let a=dir(e,p);
 if((s===1&&n!==1)||(s===2&&n===2)){e.wind=.78;sfx('charge',e);e.aim=dir(e,{x:p.x+G.vx*.66,y:p.y+G.vy*.66});return}
 if(n===1){
 mark(p,37+s*4);
 for(let j=0;j<s+2;j++)mark(vec(p,j*2.3+G.clock,66),30);
 return
 }
 let k=11+s*5;
 for(let j=0;j<k;j++)missile(e,j*tau/k+a,72+s*9,4);
 if(s===2)for(let j=-2;j<3;j++)missile(e,a+j*.22,94,3)
}
function enemies(dt){
 const p=G.p;
 for(let i=0;i<G.foes.length;i++){
 let e=G.foes[i];if(e.hp<=0)continue;
 e.blink-=dt;e.blade-=dt;e.wait-=dt;if(e.wait>0||G.freeze>0)continue;
 let a=dir(e,p),d=dist(e,p),v=e.v;
 e.slow-=dt;e.cd-=dt;
 if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.charge=.43;sfx('rush',e)};continue}
 if(e.charge>0){e.charge-=dt;v=e.kind===5?370:253;a=e.aim}
 else{
 if(e.kind===1)a=dir(e,{x:p.x+G.vx*.46,y:p.y+G.vy*.46})+Math.sin(G.clock*4+e.offset)*.48;
 if(e.kind===4&&e.cd<=0){e.cd=3.3;for(let z=0;z<8;z++)missile(e,z*tau/8,52)}
 if(e.kind===2){if(d<112)v=d<76?-12:0;if(e.cd<=0&&d<229){e.cd=rnd(2.15,3.1);let aim=dir(e,{x:p.x+G.vx*.77,y:p.y+G.vy*.77});missile(e,aim,83);if(G.hard)missile(e,a,72)}}
 if(e.kind===3&&e.cd<=0&&d<144){e.cd=3.35;e.wind=.65;sfx('charge',e,.77);e.aim=dir(e,{x:p.x+G.vx*.6,y:p.y+G.vy*.6})}
 if(e.kind===5){if(d>124)v*=3.1;if(e.cd<=0)bossMove(e);if(d<85&&G.stage!==1)v=6}
 }
 if(e.slow>0)v*=.45;
 e.x+=dt*Math.cos(a)*v;e.y+=dt*Math.sin(a)*v;
 for(let j=0;j<i;j++){
 const b=G.foes[j],dx=e.x-b.x,dy=e.y-b.y,r=(b.r+e.r)*.9;
 if(Math.abs(dx)>r||Math.abs(dy)>r)continue;
 const z=Math.hypot(dx,dy)||.01;
 if(z>=r)continue;
 let f=(r-z)/z*.24;
 if(b.kind!==5){b.x-=dx*f;b.y-=dy*f;inside(b,b.r)}
 if(e.kind!==5){e.x+=dx*f;e.y+=dy*f}
 }
 inside(e,e.r);
 if(d<e.r+6)take(e.hit,e.charge>0?"突袭":"近身撕咬");
 }
 if(G.freeze>0)return;
 for(let b of G.bad){
 b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
 if(dist(p,b)<b.r+6){take(13,"敌方弹幕");b.life=0}
 }
 G.bad=G.bad.filter(b=>b.life>0&&b.x>=0&&b.x<WW&&b.y>=0&&b.y<HH);
 for(let a of G.hazards)if((a.t-=dt)<=0){sfx('strike',a);if(dist(a,p)<a.r+4)take(18,"预判咒印");pulse(a,a.r,pink);spray(a,pink,12)}
 G.hazards=G.hazards.filter(a=>a.t>0)
}
function gain(i){if(i.u<0)heal(11);else G.xp+=i.u*(1+lv(4)*.1)}
function sideMission(dt){
 const p=G.p;
 if(!G.cat&&G.t>6){
  const a=G.stage*2.12+.57;
  G.cat={x:WW/2+Math.cos(a)*133,y:HH/2+Math.sin(a)*108,charge:0,done:false};
  notify('发现受困的小猫　·　靠近绿圈救援',2.4)
 }
 const cat=G.cat;
 if(cat&&!cat.done&&!G.boss){
  cat.charge=clamp(cat.charge+(dist(cat,p)<39?dt:-dt*.3),0,1.6);
  if(cat.charge>=1.6){
   cat.done=true;G.rescued++;G.points+=850;G.xp+=10;feed(35);heal(15);pulse(cat,75,lime);spray(cat,lime,22);sfx('cat');
   notify('救援成功　+850 分　·　恢复生命和能量')
  }
 }
 hunt(dt);if(!G.stage||G.freeze>0)return;
 if((G.patrol-=dt)<0){
   G.patrol=(G.hard?5.4:8.8)-(G.boss?1.6:0);
   if(G.stage===2)for(let j=-1;j<2;j++)mark({x:p.x+j*64,y:p.y+j*38},32);
   else{
    sfx('laser');const vertical=G.group%2===0;
    for(let j=-1;j<2;j++)G.lasers.push({vertical,v:(vertical?p.x:p.y)+j*86,t:1.55})
   }
 }
 for(let l of G.lasers){
  if(l.t>0&&l.t<=dt)sfx('strike');l.t-=dt;
  if(l.t<0&&l.t>-.22&&Math.abs((l.vertical?p.x:p.y)-l.v)<13)take(16,"荆棘封锁")
 }
 G.lasers=G.lasers.filter(l=>l.t>-.22)
}
function collect(dt){
 for(let i of G.items){
 let d=dist(i,G.p);if(d<12){gain(i);i.done=true;sfx(i.u<0?'aid':'xp')}
 else if(d<(46+21*lv(4))||i.pull){i.pull=true;Object.assign(i,vec(i,dir(i,G.p),dt*232))}
 }
 G.items=G.items.filter(i=>!i.done)
}
function tick(dt){
 if(state!=='live')return;
 G.clock+=dt;G.steps++;G.freeze-=dt;G.shake-=dt;G.flash-=dt;G.help-=dt;
 for(let f of G.fx){f.life-=dt;if(f.type==='dust'){f.x+=dt*f.vx;f.y+=dt*f.vy}}
 G.fx=G.fx.filter(f=>f.life>0);
 for(let p of G.texts){p.life-=dt;p.y-=dt*21}
 G.texts=G.texts.filter(f=>f.life>0);
 if(G.finished>0){
 G.finished-=dt;
 if(G.finished<=0){
 G.items.forEach(gain);G.items=[];if(G.stage===2){endRun(true);return}
 G.mates.length<2?offer(true):nextStage()
 }return
 }
 if(G.t<43&&G.t+dt>=43&&typeof prepareBoss==='function')prepareBoss();
 G.t=Math.min(stageTime,G.t+dt);
 if(!G.boss&&G.t>=stageTime){spawn(5);G.delay=2.4;notify('警报　/　'+lords[G.stage]);sfx('alarm');syncTrack()}
 if((G.delay-=dt)<=0)wave();
 sideMission(dt);if(state!=='live')return;actions(dt);bullets(dt);G.foes=G.foes.filter(e=>e.hp>0);
 if(!G.finished)enemies(dt);
 if(state!=='live')return;
 collect(dt);
 if(!G.finished&&G.xp>=G.need&&G.lv.some((v,i)=>v<options[i][3])){G.xp-=G.need;G.level++;G.need=5+G.level*3;offer(false)}
}
function nextStage(){G.stage++;heal(G.hard?8:14);feed(18);beginStage()}
