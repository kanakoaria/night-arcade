// A normal link remains available for opening in a new tab or without JavaScript.
(()=>{
 const byId=id=>document.getElementById(id);
 const hall=byId('hall'),stage=byId('stage'),waiting=byId('waiting'),hint=byId('hint');
 const direct=byId('direct'),back=byId('cancelLaunch');
 const heading=document.title;
 const titles={tide:'潮钟遗誓',patrol:'零点巡夜',astra:'星轨弹射','pulse-six':'星律回响',fogbound:'雾港余生'};
 let gameFrame=null,deadline,selection,lastLink,epoch=0;
 function dismiss(){
  ++epoch;
  clearTimeout(deadline);
  if(gameFrame)gameFrame.remove();
  gameFrame=null;selection=null;stage.hidden=true;
  hall.inert=false;document.documentElement.classList.remove('in-game');document.title=heading;
  if(lastLink)lastLink.focus({preventScroll:true})
 }
 function goHome(){
  if(history.state?.arcadeGame&&history.state.fromHall)history.back();
  else{history.replaceState(null,'',location.pathname+location.search);dismiss()}
 }
 back.onclick=goHome;
 function error(){
  hint.textContent='加载时间较长，可以继续等待或直接打开游戏。';
  direct.hidden=false
 }
 function openGame(name){
  if(gameFrame||selection)dismiss();
  const id=++epoch;
  selection=name;
  const link=document.querySelector('main a[href="./'+name+'/"]');
  lastLink=link;
  hall.inert=true;stage.hidden=false;waiting.hidden=false;direct.hidden=true;
  document.documentElement.classList.add('in-game');
  direct.href=link.href+'?entry=direct';
  document.title=titles[name]+' · 夜航游戏厅';
  hint.textContent='正在打开《'+titles[name]+'》…';
  back.focus({preventScroll:true});
  deadline=setTimeout(error,8000);
  function mount(){
   if(id!==epoch)return;
   try{
    const source=JSON.parse(byId('entry-'+name).textContent);
    const frame=document.createElement('iframe');
    frame.title=titles[name];frame.allow='autoplay; fullscreen';frame.allowFullscreen=true;
    frame.srcdoc=source;
    gameFrame=frame;stage.appendChild(frame);
   }catch(e){error();console.warn(e)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount()
 }
 function fromAddress(){
  const name=location.hash.slice(1);
  if(Object.hasOwnProperty.call(titles,name))openGame(name);
  else dismiss()
 }
 window.addEventListener('popstate',fromAddress);
 window.addEventListener('message',e=>{
  if(!gameFrame||e.source!==gameFrame.contentWindow||e.origin!==location.origin)return;
  if(e.data==='arcade:home')goHome();
  if(e.data==='arcade:ready'){
   clearTimeout(deadline);waiting.hidden=true;gameFrame.focus();
   gameFrame.contentWindow.focus()
  }
 });
 for(const name of Object.keys(titles)){
  const link=document.querySelector('main a[href="./'+name+'/"]');
  link.addEventListener('click',e=>{
   if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!('srcdoc' in HTMLIFrameElement.prototype))return;
   try{history.pushState({arcadeGame:name,fromHall:true},'','#'+name)}
   catch{return}
   e.preventDefault();openGame(name)
  })
 }
 if(location.hash)fromAddress()
})();
