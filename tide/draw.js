const image=(im,...args)=>C.drawImage(im,...args);
function rect(x,y,w,h,c){C.fillStyle=c;C.fillRect(x,y,w,h)}
function line(x,y,X,Y,c,w=1){C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.moveTo(x,y);C.lineTo(X,Y);C.stroke()}
function dot(x,y,r,c){C.fillStyle=c;C.beginPath();C.arc(x,y,r,0,tau);C.fill()}
function ring(x,y,r,c,w=1,a=0,b=tau){C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.arc(x,y,r,a,b);C.stroke()}
function shape(c,...v){C.beginPath();C.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)C.lineTo(v[i],v[i+1]);C.closePath();C.fillStyle=c;C.fill()}
function jewel(x,y,s,c){shape(c,x-s,y,x,y-s*1.4,x+s,y,x,y+s*1.4)}
function glow(x,y,r,c){let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)}
function shade(x,y,w,h,a,b){let g=C.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)}
function text(s,x,y,size,c=paper,align='center',family='Georgia, SimSun, serif'){
 C.save();C.font='600 '+size+'px '+family;C.fillStyle=c;C.shadowColor='#050912';C.shadowBlur=5;C.shadowOffsetY=1;C.textAlign=align;C.textBaseline='middle';C.fillText(s,x,y);C.restore()
}
function emblem(x,y,size,c){
 C.save();C.translate(x,y);C.scale(size/40,size/40);
 ring(0,0,38,c,.8);ring(0,0,31,c,.7);
 for(let j=0;j<8;j++){C.rotate(tau/8);line(0,-40,0,-26,c,.9);jewel(0,-32,2,c)}
 shape(c,0,-35,3,-4,23,0,3,4,0,35,-3,4,-23,0,-3,-4);C.restore()
}
function background(ms){
 const home=!p;
 const zone=home?0:room.zone;
 const m=home?.5:cam/Math.max(1,room.w-W);
 const w=home?W:W*1.14,h=w*.5625;
 image(A[themes[zone][0]],-m*(w-W),-(h-H)*.42,w,h);
 shade(0,0,W,H,'#03091120',home?'#050d17b6':'#020c18a8');
 if(!home)shade(0,260,W,327,'#00000000','#07101968');
 for(let i=0;i<84;i++){
 let x=(i*177.1+ms*(5+i%8))%W,y=H-((i*63.2+ms*(6+i%11))%H);
 C.globalAlpha=.32+.24*Math.sin(ms+i*43);dot(x,y,.55+i%4*.41,zone===2?'#ffb872':paper)
 }C.globalAlpha=1;
 if(home){
 let d=C.createLinearGradient(0,0,W,0);d.addColorStop(0,'#030e1cd6');d.addColorStop(.58,'#03112700');rect(0,0,W,H,d);return}
 for(let i=0;i<7;i++){
 let x=i*318-((cam*.45+66)%318)-40;let y=385+(i%4)*33;
 rect(x,y,38,585-y,'#0b1b29a1');rect(x-4,y,46,8,'#0c1d2dbe');rect(x+6,y-17,9,17,'#10232da3');
 if(i%2===0)for(let j=0;j<28;j++){let a=j/28;line(x+38+280*a,y+5+Math.sin(a*Math.PI)*24,x+38+280*(a+1/28),y+5+Math.sin((a+1/28)*Math.PI)*24,'#0b162396',2)}
 }
}
function block(b){
 const {x,y,w}=b,h=b.base?H-y:24;
 if(x+w<cam||x>cam+W)return;
 shade(x,y,w,h,'#243743','#040a12');
 if(b.base){
 for(let i=0;i<w-4;i+=76){
 let k=Math.min(w-i,76);
 rect(x+i+1,y+12,k-3,27,'#13202a');line(x+i+2,y+13,x+i+k-3,y+13,'#344751');
 if(k>50){
 let X=x+i+37;
 for(let j of [-1,1]){line(X+19*j,y+20,X+6*j,y+31,'#946e4754',1);line(X+19*j,y+30,X+6*j,y+19,'#946e4754',1)}
 jewel(X,y+25,5,'#91765466');line(X-29,y+43,X+29,y+43,'#7b684368',1)
 }
 rect(x+i,y+45,3,100,'#020810');
 if(k>50){ring(x+i+37,y+92,29,'#49545d52',2,Math.PI,tau);line(x+i+8,y+92,x+i+8,H,'#49545d52',2);line(x+i+66,y+92,x+i+66,H,'#49545d52',2)}
 }
 }else{
 for(let u of [x+12,x+w-12]){shape('#0a1724',u-10,y+21,u+10,y+21,u,y+48);jewel(u,y+30,3,gold)}
 line(x,y+21,x+w,y+21,'#b1a17a')
 }
 for(let i=0;i<w;i+=29){let j=Math.min(27,w-i);rect(x+i,y,j,8,i%4?'#47555a':'#627178');line(x+i,y+1,x+i+j,y+1,'#cfbb8c',1.6)}
 for(let i=7;i<w-10;i+=19){
 if(i%9<3){
 let X=x+i; for(let k=0;k<5;k++){
 let u=Math.sin(X+k*2.7)*9,v=7+Math.abs(Math.sin(X*k+28))*14;
 line(X,y,X+u,y-v,'#132c2b',1);
 if(k%2===0)shape('#a7b8b388',X+u,y-v+2,X+u-2,y-v-6,X+u+1,y-v-4,X+u+3,y-v-7)
 }}

 let X=x+i,a=3+7*Math.abs(Math.sin(X*45.61));line(X,y,X+5*Math.sin(t+X),y-a,'#13232d',1.4);
 if(i%3===1){line(X,y,X+9,y-a,'#28393c',2);dot(X+9,y-a,1.9,i%2?'#bda376':'#d4ebdc')}
 if(i%7===2){for(let j=0;j<24;j++){let x0=X+Math.sin(j*.31)*5,y0=y+j*2.3;line(x0,y0,x0+Math.cos(j*.31),y0+3,'#28433e',1.7);if(j%3===0)shape('#29423f',x0,y0,x0+(j%2?-8:8),y0-2,x0,y0+8)}}
 }
}
function building(o){
 if(!visible(o))return;
 let {x,y,k}=o,isGate=k==='gate',open=!o.req||S.boss[o.req-1];
 if(x<cam-150||x>cam+W+150)return;
 if(isGate||k==='end'){
 let c=open&&!activeBoss?gold:'#ea857e';
 C.save();C.translate(x,y);
 C.fillStyle='#071120cd';C.beginPath();C.moveTo(-44,0);C.lineTo(-44,-85);C.quadraticCurveTo(-42,-119,0,-148);C.quadraticCurveTo(42,-119,44,-85);C.lineTo(44,0);C.fill();
 for(let s of [-1,1]){
 let X=s*46;rect(X-8,-101,16,102,'#101a22');rect(X-11,-19,22,19,'#293944');rect(X-11,-111,22,12,'#2b3b49');
 line(X,-108,X,-16,'#b39c6e',1.2);
 C.lineWidth=3;C.strokeStyle='#c4ad85';C.beginPath();C.moveTo(X,-98);C.quadraticCurveTo(X,-117,0,-151);C.stroke();
 shape('#192732',X-9,-110,X+9,-110,X,-157);jewel(X,-131,3,c)
 }
 glow(0,-59,81,c+'47');emblem(0,-71,26,c);
 if(!open){line(-42,-114,41,-24,'#d06a67',2);line(42,-114,-41,-24,'#d06a67',2)}
 C.restore();text(isGate?rooms[o.to].name:'潮汐之钟',x,y-171,15,c)
 }else if(k==='lamp'){
 rect(x-17,y-7,34,7,'#39404a');rect(x-9,y-13,18,6,'#776244');
 line(x,y-12,x,y-101,'#d1b477',3);ring(x,y-70,19,'#ffc481',2);
 glow(x,y-70,60,'#ffb54c94');jewel(x,y-70+Math.sin(t*3)*3,9,'#ffcf6e');jewel(x,y-70,4,whiteInk);
 for(let i=0;i<6;i++)dot(x+10*Math.sin(t+i*6.9),y-80-(i*11+t*19)%50,1.1,'#ffd49c');
 text('灯火',x,y-126,14,gold)
 }else{
 let yy=y-32+Math.sin(t*3+x)*5,c=k==='note'?paper:k==='mate'?teal:gold;
 glow(x,yy,48,c+'99');jewel(x,yy,9,c);ring(x,yy,16,c,1.3,0,tau);
 if(k==='mate')image(A.souls,0,512,512,512,x-50,yy-74,100,100)
 }
}
const whiteInk='#fffdf0';
// Atlas regions in source pixels, followed by ground pivot and display scale.
// Each pivot follows the body weight rather than the midpoint of the trailing veil.
const poses=[
 [12,14,286,335,179,344,.345], [354,7,309,278,549,279,.34],
 [745,1,264,345,887,340,.34], [1082,66,341,281,1284,341,.334],
 [23,380,293,308,193,681,.346], [382,381,265,307,550,680,.346],
 [743,380,303,305,925,675,.346], [1120,381,273,307,1281,680,.346],
 [0,699,326,370,177,1054,.354], [342,739,380,323,509,1053,.35],
 [691,782,415,282,871,1051,.347], [1106,743,325,320,1258,1052,.35],
 [31,4,347,430,235,427,.266], [487,7,350,426,675,427,.269],
 [941,4,281,429,1126,426,.269], [1371,112,359,320,1575,420,.269],
 [7,480,405,404,234,871,.27], [464,439,376,369,674,809,.269],
 [903,497,323,382,1107,868,.266], [1321,449,449,428,1536,869,.269]
];
function ilanPose(i){
 const [u,v,w,h,ax,ay,s]=poses[i];
 C.save();C.scale(s,s);C.translate(-ax,-ay);
 // The thrust's blade ends above the next frame's veil.
 if(i===9||i===10){
  C.beginPath();
  if(i===9){C.moveTo(u,v);C.lineTo(722,v);C.lineTo(722,845);C.lineTo(667,845);C.lineTo(667,1062);C.lineTo(u,1062)}
  else{C.moveTo(726,v);C.lineTo(1106,v);C.lineTo(1106,1064);C.lineTo(u,1064);C.lineTo(u,846);C.lineTo(726,846)}
  C.closePath();C.clip()
 }
 image(i<12?A.ilan:A.ilanAct,u,v,w,h,u,v,w,h);C.restore()
}
function poseIndex(){
 if(mode==='death'||mode==='rest')return 15;
 if(p.hurt>0)return 16;
 if(p.dash>0)return 3;
 if(p.heal>0)return 14;
 if(p.cast>0)return 13;
 if(p.swing>0){
  const f=1-p.swing/.255;
  if(p.combo===2)return f<.17?11:f<.46?9:19;
  return f<.2?8:f<.82?(p.combo===3?10:9):11
 }
 if(!p.ground)return p.vy<-138?1:p.vy<143?17:2;
 if(p.landing>0)return 18;
 if(Math.abs(p.vx)>44)return 4+Math.floor(p.walk*40/42.5)%4;
 return p.still>3.5&&p.still%6>4.25?12:0
}
function bladeTrail(f,n){
 // Taper from a cold silver edge through translucent sea-green pigment.
 const up=n===2,heavy=n===3;
 const progress=clamp((f-.07)/.78,0,1);
 const end=up?.58-progress*1.72:-1.17+progress*1.82;
 const sweep=(up?-1:1)*Math.min(progress*3,1.44);
 C.save();C.translate(10,-52);
 C.globalAlpha*=Math.min(1,progress*6,Math.max(0,.9-f)*4);
 const radius=heavy?129:99;
 // Link the painted weapon tip to the leading edge of the cut.
 if(f>.2&&f<.82){
  const tip=up&&f>=.46?[59,-58]:heavy?[70,-10]:[63,-25];
  const tx=radius*Math.cos(end),ty=radius*.57*Math.sin(end);
  const edge=C.createLinearGradient(...tip,tx,ty);
  edge.addColorStop(0,'#fffdeac9');edge.addColorStop(1,'#bbefef33');
  C.beginPath();C.moveTo(...tip);C.quadraticCurveTo(tx,tip[1],tx,ty);
  C.quadraticCurveTo(tx-8,tip[1]+4,...tip);C.fillStyle=edge;C.fill();
  glow(...tip,11,'#fffddaa6')
 }
 function brush(offset,width,color){
  C.beginPath();
  for(let k=0;k<=48;k++){
   const a=k<=24?k/24:2-k/24,theta=end-a*sweep;
   const r=radius+offset-12*a-(k>24?width*Math.sin(Math.PI*a)**.8:0);
   const x=r*Math.cos(theta),y=r*.57*Math.sin(theta);
   if(!k)C.moveTo(x,y);else C.lineTo(x,y)
  }
  C.closePath();C.fillStyle=color;C.fill()
 }
 brush(0,24,'#91ece434');brush(-1,10,'#bce9e977');brush(0,3.8,'#fffee9');brush(5,1.25,'#fff2bfca');brush(-15,1,'#c3fffa80');
 const x=radius*Math.cos(end),y=radius*.57*Math.sin(end);
 glow(x,y,21,'#e2fbff91');
 for(let j=1;j<=7;j++){
  const a=end-j*sweep/7,r=radius-8+Math.sin(j*21)*14;
  jewel(Math.cos(a)*r,Math.sin(a)*r*.57,1+(j%3)*.42,'#fff5d7c5')
 }
 C.restore()
}
function body(){
 const i=poseIndex(),dash=i===3,air=!p.ground;
 C.save();C.translate(p.x,p.y);C.scale(p.f,1);
 C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';
 if(!air){C.fillStyle='#02070aa8';C.beginPath();C.ellipse(0,1,32,4,0,0,tau);C.fill()}
 const aura=['#b4e5e9','#9acfee','#ffc192','#ffe2bc'][room.zone];
 glow(-6,-57,72,aura+'38');
 if(dash){
  for(let j=2;j>0;j--){
   C.save();C.translate(-j*26,0);C.globalAlpha=.22/j;ilanPose(3);C.restore()
  }
  for(let j=0;j<6;j++){
   const y=-13-j*11;
   shape('#cdf8fc50',-114-22*Math.sin(j*7+t),y,-15,y-1.4,12,y,-15,y+1.4)
  }
 }
 if(p.inv>0&&Math.cos(t*43)<0)C.globalAlpha=.78;
 ilanPose(i);
 if(i===13||i===14){
  const x=i===13?36:6,y=i===13?-103:-75,col=i===13?mates[S.equipped][4]:teal;
  glow(x,y,28,col+'a5');jewel(x,y,3,whiteInk)
 }
 if(p.swing>0&&p.cast<=0)bladeTrail(clamp(1-p.swing/.255,0,1),p.combo);
 C.restore();
 if(p.shield||p.heal>0){glow(p.x,p.y-50,65,'#63ffdb5b');ring(p.x,p.y-50,57,teal,1.3)}
}


function enemyDraw(e){
 const h=height(e),[x,y,w,v]=foeRect[e.kind],size=w/v*h,yy=e.y+((e.kind<3||e.kind===6||e.kind===8)?Math.sin(t*2+e.start)*4:0);
 C.save();C.translate(e.x,yy);C.scale(e.dir*(e.kind===7?-1:1),1);
 if(e.wind>0){glow(0,-h*.44,h*.94,'#ff3f449c');jewel(0,-h-18,7,red)}
 if(e.blink>0)C.filter='brightness(2.2)';
 if(e.dizzy>0)C.rotate(.24);
 image(A.foes,x,y,w,v,-size/2,-h,size,h);C.restore();
 if(e.slow>0)ring(e.x,e.y-h*.5,h*.55,teal);
 if(e.dizzy>0)text('失衡',e.x,yy-h-23,14,teal);
 if(e.boss<0&&e.hp<e.max){rect(e.x-26,yy-h-13,52,4,'#130d17');rect(e.x-26,yy-h-13,52*e.hp/e.max,3,red)}
}
function danger(){
 for(let e of enemies)if(e.wind>0){
 if(e.plan==='rush'||e.plan==='swoop'){
 const end=clamp(e.x+e.dir*(e.boss>=0?490:214),e.left,e.right);
 rect(e.x,Y-46,end-e.x,45,'#f3324243');line(e.x,Y-4,end,Y-4,red,2)
 }else if(e.plan==='leap'){glow(e.target,Y,80,'#ff4444bd');line(e.target-62,Y,e.target+62,Y,red,4)}
 else if(e.boss>=0)text(({rain:'落焰',fan:'散射',wave:'地潮'})[e.plan]||'',e.x,e.y-height(e)-47,16,red)
 }
 for(let a of haz){
 if(a.type==='crest'&&a.wait>0){
  const direction=Math.sign(a.v);line(a.x,Y-14,a.x+direction*225,Y-14,'#ffd79d',3);
  text(direction>0?'地潮  ▶':'◀  地潮',a.x+direction*126,Y-60,16,red);continue
 }
 if(a.type==='pillar'){
  let hot=a.t<=0;shade(a.x-a.r,100,a.r*2,Y-100,'#ff443300',hot?'#ff7068ee':'#f82e432e');line(a.x-a.r,Y,a.x+a.r,Y,red,hot?7:4);
  if(hot)line(a.x,122,a.x,Y,'#ffcd8d',8);else jewel(a.x,Y-a.t*90,6,red)
 }else{let c=a.owner?mates[a.who][4]:red;glow(a.x,a.y,31,c+'bb');dot(a.x,a.y,a.r||7,c);dot(a.x,a.y,a.r?a.r*.55:3,whiteInk)}
 }
}
function effects(){
 if(guardian){let {x,y,f,i,t:l}=guardian;
 C.save();C.translate(x,y);C.scale(f,1);C.globalAlpha=Math.min(.91,l*2);
 glow(0,-42,112,mates[i][4]+'71');image(A.souls,i%3*512,Math.floor(i/3)*512,512,512,-72,-119,144,144);C.restore()}
 for(let q of fxs){C.save();C.globalAlpha=clamp(q.t*4,0,1);
 if(q.msg)text(q.msg,q.x,q.y,17,q.c);
 else if(q.beam){line(q.x,q.y,q.x+q.beam*550,q.y,q.c,14);line(q.x,q.y,q.x+q.beam*550,q.y,whiteInk,4)}
 else if(q.lightning){let x=q.x;for(let y=q.y;y>0;y-=45){let X=x+rand(-27,27);line(x,y,X,y-45,q.c,6);line(x,y,X,y-45,whiteInk,2);x=X}}
 else if(q.r)ring(q.x,q.y,q.r*(1-q.t/.39),q.c,2);else jewel(q.x,q.y,q.s,q.c);
 C.restore()}
}
function hud(){
 const h=mates[S.equipped],b=enemies.find(e=>e.boss>=0&&e.hp>0);
 C.save();let z=innerWidth<800?1.23:1;C.scale(z,z);
 shade(0,0,400,108,'#06111abc','#09132400');
 dot(51,51,33,'#111824');C.save();ring(51,51,32,h[4],2);C.clip();image(faces[S.equipped],19,19,64,64);C.restore();
 ring(51,51,36,gold,1);if(Math.max(p.cd[S.equipped],p.ritual)>0){dot(51,51,32,'#07111cb8');text(Math.ceil(Math.max(p.cd[S.equipped],p.ritual)),51,51,21)}
 text(h[0]+'  ·  '+h[1],102,26,15,paper,'left');
 rect(99,43,193,12,'#161321');rect(101,45,189*p.hp/hpMax(),8,'#cf5055');line(101,45,101+189*p.hp/hpMax(),45,'#ffc1a1',2);
 text(p.hp+' / '+hpMax(),288,47,12,paper,'right');
 for(let i=0;i<charges();i++){jewel(106+i*18,71,6,i<p.med?teal:'#445464')}
 text('潮砂  '+S.money,205,71,14,gold,'left');C.restore();
 if(b){
 let x=W*.338,w=W*.324;
 text(bossNames[b.boss]+(b.phase===2?'  ·  逆潮':''),W/2,27,18,paper);
 rect(x-2,44,w+4,13,'#100913');rect(x,46,w*b.hp/b.max,8,red);rect(x,58,w*clamp(b.brace/(184+b.boss*41),0,1),3,teal);jewel(x,50,6,gold);jewel(x+w,50,6,gold)
 }
 if(caption>0&&!b){C.globalAlpha=clamp(caption,0,1);text(room.name.split('').join('　'),W/2,143,29);line(475,172,677,172,'#ead9a5b3');jewel(576,172,4,gold);C.globalAlpha=1}
 if(near){let x=clamp(near.x-cam,110,W-110),y=near.y-202;
 rect(x-95,y-16,190,32,'#080e19dd');text('E　'+verb(near),x,y,15,gold)}
 if(!b&&!document.body.classList.contains('mobile')){
 let msg=idx===0?'A / D　移动　　 空格　跳跃　　 J　连斩　　 K　闪避　　 L　召唤　　 E　调查':objective();
 text(msg,W/2,H-34,16,'#e3dbca')
 }
}
function draw(ms){
 C.setTransform(C.canvas.width/W,0,0,C.canvas.height/H,0,0);
 background(ms);
 if(!p)return;
 C.save();C.translate(-cam+(shake>0?rand(-3,3):0),shake>0?rand(-2,2):0);
 for(let b of room.blocks)block(b);
 for(let o of room.objects)building(o);
 danger();for(let e of enemies)if(e.hp>0&&Math.abs(e.x-cam-W/2)<W*.71)enemyDraw(e);
 effects();body();
 for(let i=0;i<12;i++){let y=596+Math.sin(t*2+i)*3+i*4;line(cam,y,cam+W,y,'#4b99a71a',4)}
 shade(cam,585,W,63,'#0a172187','#020810f0');C.restore();
 hud()
}
