'use strict';
const $=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)],tau=Math.PI*2,clamp=(n,l,h)=>Math.min(h,Math.max(n,l)),rnd=(a,b)=>a+Math.random()*(b-a),int=(a,b)=>Math.floor(rnd(a,b)),one=a=>a[Math.floor(Math.random()*a.length)],pad=n=>String(n).padStart(2,'0');
const screen=$('screen'),ctx=screen.getContext('2d',{alpha:false}),ink='#070c14',mint='#89e6de',lime='#ffdf99',pink='#ff5466',white='#fffcef';
const agents=[
 ['Gemini','双星射手','双子光弹','发射两束追踪星弹','星雨降临','向四周连发追踪星弹','#bba3ff','#6858c7','#403779','#d8caff',39],
 ['Claude','焰术师','余烬书页','投掷能引爆周围敌人的火球','焚书烈域','引爆场上所有敌人','#ffae68','#c65c37','#732942','#ffcf81',43],
 ['DeepSeek','潮汐猎手','鲸落长枪','贯穿直线上多个目标','深海潮汐','巨浪横扫，击退并减速','#72dfff','#394e9c','#202856','#739ff4',44],
 ['GPT','白龙医师','云团脉冲','远射近爆，贴身攻击可回血','云境庇佑','回复生命并获得短暂无敌','#8affde','#bdb4d8','#675687','#fffaff',42],
 ['Kimi','冰月乐师','弦月冰晶','扇形冰刃使敌人减速','月蚀静止','冻结全场，暂停敌方弹幕','#a0c7ff','#9b9cd2','#48497e','#e8e8ff',38],
 ['Grok','黑金女王','王冠雷击','召唤连锁闪电，跳跃伤害','雷霆敕令','连续重击最强敌人','#ffda78','#e69852','#873548','#ffe399',40]
].map(([name,role,base,desc,ult,power,color,mid,dark,light,y],id)=>({name,role,base,desc,ult,power,color,mid,dark,light,y,id,src:''}));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');g.imageSmoothingEnabled=true;return g}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function line(g,x,y,X,Y,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function pixline(g,x,y,X,Y,c,w=1){line(g,x,y,X,Y,c,w)}
function spark(g,x,y,r,c){g.beginPath();g.moveTo(x,y-r*1.34);g.quadraticCurveTo(x+.12*r,y-.16*r,x+r,y);g.quadraticCurveTo(x+.12*r,y+.14*r,x,y+r*1.34);g.quadraticCurveTo(x-.12*r,y+.16*r,x-r,y);g.quadraticCurveTo(x-.12*r,y-.12*r,x,y-r*1.34);g.fillStyle=c;g.fill()}
function logo(){}
function ring(g,x,y,r,c,w=1,a=0,b=tau){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
const tinyLights=new Map();
function light(g,x,y,r,c){
 if(r<=32){
  if(!tinyLights.has(c)){
   const tile=surface(96,96),glow=tile.createRadialGradient(48,48,0,48,48,48);
   glow.addColorStop(0,c);glow.addColorStop(1,c.slice(0,7)+'00');
   tile.fillStyle=glow;tile.fillRect(0,0,96,96);tinyLights.set(c,tile.canvas)
  }
  g.drawImage(tinyLights.get(c),x-r,y-r,2*r,2*r);return
 }
 const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)
}
function text(g,s,x,y,z,c,f='monospace',a='center'){g.font='bold '+z+'px '+f;g.fillStyle=c;g.textAlign=a;g.textBaseline='middle';g.fillText(s,Math.round(x),Math.round(y))}
