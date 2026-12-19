roster();soundButtons();size();requestAnimationFrame(frame);
for(const hero of heroes){
 const source=hero.src,full=new Image();
 full.onload=()=>{
  hero.src=full.src;
  document.querySelectorAll('img').forEach(img=>{if(img.getAttribute('src')===source)img.src=hero.src})
 };
 full.src='../media/'+hero.name+'.webp'
}
