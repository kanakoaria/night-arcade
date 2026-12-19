let vw=0,vh=0,last=0,prevMode='',displayTime=0;
const plates={},portraits=[],atlas={};
function resize(){
 const w=innerWidth,h=innerHeight,s=state==='home'?1:Math.max(Math.min(w/276,h/340),w/705,h/600);
 vw=w/s;vh=h/s;
 const d=Math.min(1.65,devicePixelRatio||1,2304/w,2000/h,Math.sqrt(drawCap/(w*h)));
 screen.width=Math.round(w*d);screen.height=Math.round(h*d);
 ctx.setTransform(screen.width/vw,0,0,screen.height/vh,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
}
function homeArt(t){
 const g=ctx,w=vw,h=vh,im=plates.abbey,scale=Math.max(w/im.width,h/im.height);
 const small=w<h;g.drawImage(im,(w-scale*im.width)*(small?.28:.4),(h-scale*im.height)*.4,im.width*scale,im.height*scale);
 let q=g.createLinearGradient(0,h*.26,0,h);
 q.addColorStop(0,'#050c1400');q.addColorStop(.6,small?'#06101ee0':'#04081335');q.addColorStop(1,'#050a14e6');
 rect(g,0,0,w,h,q);
 for(let j=0;j<48;j++){
 let x=((j*.6367*w+t*(j%5+1))%w)+Math.sin(j+t*.36)*14,y=h-((h*.7112*j+t*(6+j%10))%h);
 g.save();g.translate(x,y);g.rotate(j+t*.62);g.globalAlpha=.25+.2*Math.sin(j+t);
 g.fillStyle=j%3?'#fce6bc':'white';g.beginPath();g.ellipse(0,0,1+j%5,1.2,0,0,tau);g.fill();g.restore()
 }
}
// Render frequently reused character tiles once at their actual on-screen resolution.
const spriteCache=new WeakMap();
function sprite(n,id,x,y,h,flip=1,opacity=1){
 const g=ctx,s=atlas[n][id];const [u,v,w,H]=s,a=w/H*h;
 g.save();g.translate(x,y);g.scale(flip,1);g.globalAlpha=opacity;
 const source=plates[n],size=Math.min(H,Math.ceil(h*screen.height/vh)),key=id+':'+size;
 let tiles=spriteCache.get(source);
 if(!tiles){tiles=new Map();spriteCache.set(source,tiles)}
 let tile=tiles.get(key);
 if(!tile){
  const layer=surface(Math.max(1,Math.round(w*size/H)),Math.max(1,size));
  layer.imageSmoothingQuality='high';tile=layer.canvas;
  layer.drawImage(source,u,v,w,H,0,0,tile.width,tile.height);
  if(tiles.size>=40)tiles.clear();
  tiles.set(key,tile)
 }
 g.drawImage(tile,-a/2,-h/2,a,h);g.restore()
}
function setupArt(){
 atlas.souls=agents.map((a,i)=>[i%3*512,Math.floor(i/3)*512,512,512]);
 atlas.foes=[[98,0,319,327],[516,0,499,289],[1077,0,387,330],[26,329,443,280],[514,297,479,327],[1086,329,372,285],[25,613,452,411],[497,625,526,399],[1027,613,504,411]];
 const offsets=[[253,87],[777,80],[1284,80],[306,579],[754,581],[1296,590]];
 for(let a of agents){
  let [x,y]=offsets[a.id],g=surface(200,200);
  g.fillStyle='#232336';g.fillRect(0,0,200,200);
  g.drawImage(plates.souls,x-86,y-68,172,172,0,0,200,200);
  a.src=g.canvas.toDataURL('image/png');a.y=36;
 }
}
function drawAgent(p,id,scale=1,face=1,pose=0,alpha=1){
 const g=ctx,y=p.y-4+Math.sin(G.clock*4+id)*1.2;
 sprite('souls',id,p.x,y,scale*54,face,alpha)
}
function mob(e,t){
 const g=ctx,k=e.kind,c=k===5?'#f39a9a':pink,r=e.r,x=e.x,y=e.y;
 if(e.wait>0){ring(g,x,y,r+e.wait*10,c+'ae',.8);spark(g,x,y,3,white);return}
 let h=[23,14,32,23,34,64][k];
 g.beginPath();g.ellipse(x,y+r,r,.32*r,0,0,tau);g.fillStyle='#0704149f';g.fill();
 if(k===5){
  light(g,x,y,54,'#f247665c');ring(g,x,y,30,'#ffb09589',.7);ring(g,x,y,34,'#ffb0955a',1);
  for(let j=0;j<10;j++){let b=vec(e,t*.32+j*tau/10,32);spark(g,b.x,b.y,2,'#eecba3')}
 }
 if(k!==5)light(g,x,y,h*.66,'#ad1e383e');
 sprite('foes',k===5?k+1+G.stage:k,x,y-2+Math.sin(e.offset+t*4)*1.4,h,(G.p.x<x? -1:1)*(k===5&&G.stage===1?-1:1));
 if(e.hp<e.max&&k!==5){line(g,x-r,y+r+2,x+r,y+r+2,'#0a0d13',1.5);line(g,x-r,y+r+2,x-r+2*r*e.hp/e.max,y+r+2,c,1)}
 if(e.slow>0||G.freeze>0)ring(g,x,y,r+2,'#a6f3ffbe',1.25);
 if(e.blink>0)light(g,x,y,r*1.35,'#fffbd7ae')
}
function ground(g,t){
 const q=G.stage;
 g.drawImage(plates.floor,0,0,WW,HH);
 rect(g,0,0,WW,HH,['#04122248','#26082557','#21133351'][q]);
 if(G.boss){rect(g,0,0,WW,HH,'#5b0a1848');light(g,WW/2,HH/2,240,'#c618203a')}
 const b=G.border;
 if(b>0){
 const fog='#350818bf';
 rect(g,0,0,WW,b,fog);rect(g,0,HH-b,WW,b,fog);rect(g,0,b,b,HH-b*2,fog);rect(g,WW-b,b,b,HH-b*2,fog);
 }
 for(let i=0;i<2;i++){let d=b+i*3;g.strokeStyle=b?'#fa6a73bd':'#f3ce8a96';g.lineWidth=i?.5:1;g.strokeRect(d,d,WW-d*2,HH-d*2)}
 for(let f of G.seals){
  if(f.t<=0){ring(g,f.x,f.y,10-f.t*13,'#ffe2ab',1);spark(g,f.x,f.y,5,'#fdcd97');continue}
  ring(g,f.x,f.y,f.r,'#ff224355',11);
  ring(g,f.x,f.y,f.r,'#ff3964',3);ring(g,f.x,f.y,f.r,'#ffedbd',1.1);
  for(let j=0;j<24;j++){let p=vec(f,t*.3+j*tau/24,f.r);spark(g,p.x,p.y,3,'#ffe9d3')}
 }
}
function rain(g,t,n){
 for(let i=0;i<n;i++){
 let x=(i*73+t*8)%vw,y=vh-((i*113+t*11)%vh);
 g.fillStyle=i%3?'#eadcff4e':'#fdd08260';g.beginPath();g.ellipse(x,y,.5,1.6,t*.7+i,0,tau);g.fill()
 }
}

function pointArrow(p,label,c){
 let a=dir(G.camera,p),x=p.x-G.camera.x,y=p.y-G.camera.y;
 if(Math.abs(x)<vw/2-10&&Math.abs(y)<vh/2-20)return;
 let d=Math.min((vw*.5-20)/Math.abs(Math.cos(a)),(vh*.5-50)/Math.abs(Math.sin(a)));
 let v=vec(G.camera,a,d);
 ctx.save();ctx.translate(v.x,v.y);ctx.rotate(a);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,5);ctx.lineTo(-4,-5);ctx.fill();ctx.restore();
 text(ctx,label,v.x,v.y-10,9,c)
}
function playArt(dt){
 const g=ctx,t=G.clock,p=G.p,hue=agents[G.hero].color,cam=G.camera;
 const adjust=1-Math.exp(-dt*9);
 let x=clamp(p.x,vw*.5-57,WW-vw*.5+57),y=clamp(p.y,vh*.5-78,HH-vh*.5+78);
 cam.x+=(x-cam.x)*adjust;cam.y+=(y-cam.y)*adjust;
 let shake=!reduced&&G.shake>0?Math.ceil(G.shake*14):0;
 rect(g,0,0,vw,vh,'#080b14');
 if(cam.x<vw/2||cam.x>WW-vw/2||cam.y<vh/2||cam.y>HH-vh/2){
  g.globalAlpha=.26;g.drawImage(plates.abbey,0,0,vw,vh);g.globalAlpha=1
 }
 g.save();g.translate(Math.round(vw*.5-cam.x+rnd(-shake,shake)),Math.round(vh*.5-cam.y+rnd(-shake,shake)));
 ground(g,t);
 const neon=[mint,'#ffb459','#bc91ff'][G.stage];
 for(let i=0;i<10;i++){
 let x=(i*137+27)%WW,y=(i*81+133)%HH;
 if(Math.abs(x-cam.x)>vw*.5+70||Math.abs(y-cam.y)>vh*.5+70)continue;
 let rad=(i*3+t*12)%16;
 ring(g,x,y,rad,neon+(rad<8?'19':'09'),.5)
 }
 for(let s of G.lasers){
 const vertical=s.vertical,off=Math.max(1,s.t*8),w=s.t>0?1:15;
 if(vertical){
  rect(g,s.v-10,0,20,HH,'#fa346036');rect(g,s.v-(s.t>0?off:w/2),0,w,HH,pink);rect(g,s.v+off,0,1,HH,'#ffcc96')
 }else{
  rect(g,0,s.v-10,WW,20,'#fa346036');rect(g,0,s.v-(s.t>0?off:w/2),WW,w,pink);rect(g,0,s.v+off,WW,1,'#ffcc96')
 }
}
if(G.cat&&!G.cat.done&&!G.boss){
 const q=G.cat,x=q.x,y=q.y;
 dot(g,x,y,39,'#46ffc320');ring(g,x,y,39,'#64efbead',1);
 ring(g,x,y,39,lime,3,-Math.PI/2,tau*q.charge/1.6-Math.PI/2);
 light(g,x,y,26,'#76ffd77a');
 sprite('foes',5,x,y,26);
 text(g,'救援',x,y-21+Math.sin(t*4)*1.5,10,lime,'sans-serif');pointArrow(q,'救援',lime)
}
for(let a of G.hazards){
 dot(g,a.x,a.y,a.r,'#f51f503f');ring(g,a.x,a.y,a.r,pink,1.4);ring(g,a.x,a.y,a.r*a.t/1.34,'#ffbd8e',1.8);text(g,'!',a.x,a.y,12,white)
 }
 for(let e of G.foes)if(e.wind>0){
 let v=vec(e,e.aim,e.kind===5?160:110);
 line(g,e.x,e.y,v.x,v.y,'#ff28574a',e.r*2);line(g,e.x,e.y,v.x,v.y,'#ff7086',1.5)
 }
 for(let item of G.items){
 if(Math.abs(item.x-cam.x)>vw/2+16||Math.abs(item.y-cam.y)>vh/2+16)continue;
 let x=item.x,y=item.y+Math.sin(t*4+item.x)*1.3;
 if(item.u<0){light(g,x,y,11,'#ff445e87');dot(g,x,y,5,'#be3045');ring(g,x,y,5,lime,.7);line(g,x-3,y,x+3,y,white);line(g,x,y-3,x,y+3,white)}
 else{let c=item.u>1?lime:mint;light(g,x,y,6,c+'83');spark(g,x,y,item.u>1?3.7:2.3,c);dot(g,x,y,.66,white)}
 }
 for(let e of G.foes)if(Math.abs(e.x-cam.x)<vw/2+42&&Math.abs(e.y-cam.y)<vh/2+42)mob(e,t);
 for(let f of G.fx){
 let a=f.life/f.max,u=1-a;
 g.globalAlpha=Math.min(1,a*1.7);
 if(f.type==='circle')ring(g,f.x,f.y,f.r*(1-a*a),f.c,1+a);
 else if(f.type==='dust')rect(g,f.x,f.y,f.r,f.r,f.c);
 else if(f.type==='ghost')drawAgent(f,G.hero,.73,f.dir,1,a*.45);
 else if(f.type==='arc'){
 let X=(f.X+f.x)/2+f.zig,Y=(f.Y+f.y)/2-f.zig;
 for(let c of [f.c,white]){line(g,f.x,f.y,X,Y,c,c===white?1:3);line(g,X,Y,f.X,f.Y,c,c===white?1:3)}
 }else if(f.type==='nova'){for(let j=0;j<10;j++){let v=vec(f,j*tau/10+u*.4,f.r*u);spark(g,v.x,v.y,3,f.c)}}
 else if(f.type==='wave'){for(let j=0;j<8;j++)ring(g,f.x,f.y,Math.max(0,u*340-j*5),'#59cfff8c',3)}
 g.globalAlpha=1
 }
 for(let b of G.shots){
 let c=agents[b.id].color,trail=vec(b,b.a,b.id===2?-23:-10);
 line(g,b.x,b.y,trail.x,trail.y,c+'a6',b.id===2?5:3);light(g,b.x,b.y,9,c+'92');
 if(b.id===1){dot(g,b.x,b.y,5,c);dot(g,b.x,b.y,3,white)}else spark(g,b.x,b.y,3,white)
 }
 for(let i=0;i<lv(6);i++){let a=t*3.4+tau*i/lv(6);ring(g,p.x,p.y,42,lime,3,a-.38,a);let v=vec(p,a,42);spark(g,v.x,v.y,4,white)}
 for(let i=0;i<G.mates.length;i++){let v=partner(i);light(g,v.x,v.y,13,agents[G.mates[i]].color+'50');drawAgent(v,G.mates[i],.43,p.facing)}
 dot(g,p.x,p.y,11,'#07081766');light(g,p.x,p.y,25,hue+'45');
 drawAgent(p,G.hero,.86,p.facing,G.moving?Math.floor(t*10)%4:0,G.inv>0&&Math.sin(t*29)>.4?.65:1);
 // Mark the exact player centre when a precise dodge matters.
 if(G.boss||G.foes.some(e=>dist(e,p)<45)||G.bad.some(b=>dist(b,p)<50)){
  ring(g,p.x,p.y,6,'#130d1ebf',1.9);ring(g,p.x,p.y,6,G.inv>0?mint:'#ffebb2',.8);
  dot(g,p.x,p.y,2,'#111329');spark(g,p.x,p.y,3,white)
 }
 if(G.shield||G.inv>.4)ring(g,p.x,p.y,19+Math.sin(t*4),G.shield?mint:lime,1.5);
 const cy=p.y-32+Math.sin(t*5);pixline(g,p.x-3,cy-3,p.x,cy,lime,2);pixline(g,p.x,cy,p.x+3,cy-3,lime,2);
 for(let b of G.bad){if(Math.abs(b.x-cam.x)>vw/2+12||Math.abs(b.y-cam.y)>vh/2+12)continue;light(g,b.x,b.y,9,'#f5466899');dot(g,b.x,b.y,b.r+1,'#ff2958');dot(g,b.x,b.y,b.r-1,'#ffe2ae')}
 for(let b of G.texts){g.globalAlpha=clamp(b.life*4,0,1);text(g,b.s,b.x+1,b.y+1,9,ink);text(g,b.s,b.x,b.y,9,b.c);g.globalAlpha=1}
 if(G.boss&&G.boss.hp>0)pointArrow(G.boss,'BOSS',pink);
 g.restore();rain(g,t,vw*(drawCap<Infinity?.028:.065));
 if(G.border>0&&(p.x<G.border||p.x>WW-G.border||p.y<G.border||p.y>HH-G.border)){
  const a=dir(p,{x:WW/2,y:HH/2});
  g.save();g.translate(vw/2+p.x-cam.x,vh/2+p.y-cam.y);g.rotate(a);g.translate(30,0);
  line(g,-6,-4,0,0,lime,2);line(g,-6,4,0,0,lime,2);g.restore()
 }
 if(G.flash>0||G.freeze>0){
 g.strokeStyle=G.flash>0?'#ff38618c':'#9bf4ff70';g.lineWidth=7;g.strokeRect(0,0,vw,vh);
 if(G.freeze>0)rect(g,0,0,vw,vh,'#4cafff25')
 }
}
let lastHUD=0;
function loop(time){
 if(state==='live'&&prevMode==='live')adjustDrawing(time-last,resize,screen);
 let dt=Math.min(.069,Math.max(0,(time-last)*.001));last=time;
 if(state==='home'){if(!reduced||prevMode!=='home'||displayTime===0){displayTime+=dt;homeArt(displayTime)}}
 else if(state==='live'){
 acc+=dt;while(acc>=step&&state==='live'){acc-=step;tick(step)}
 playArt(dt);if(state==='live'&&time-lastHUD>=33){updateHUD();lastHUD=time}
 }else if(prevMode!==state)playArt(0);
 prevMode=state;requestAnimationFrame(loop)
}
