// Keep direct pages available. Bundle compact menus and game logic in the hall response.
// There are no song files in these entries. Sound is fetched by each game on demand.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
process.chdir(path.join(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').trimEnd();
const pic=buf=>'data:image/webp;base64,'+buf.toString('base64');
const json=x=>JSON.stringify(x).replace(/</g,'\\u003c');
const gameIds=['patrol','tide','astra','pulse-six','fogbound'];
const ready={patrol:'#start:enabled',tide:'#new:enabled',astra:'#roster .card','pulse-six':'#ranklist .song',fogbound:'#menu .primary'};
async function build(name){
 let h=read(name+'/index.html');
 if(name==='astra'){
  h=h.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('astra/style.css')+'</style>')
     .replace(/<script src="game.js[^"]*"><\/script>/,()=>'<script>'+read('astra/game.js')+'</script>');
 }
 if(name==='tide'||name==='patrol'){
  const part=h.match(/const starterArt=(\{.*\});/);
  const art=JSON.parse(part[1]);
  await Promise.all(Object.entries(art).map(async([key,entry])=>{
   const w={ilan:440,ilanAct:504,souls:456,foes:336,abbey:512}[key]||368;
   entry[2]=pic(await sharp(name+'/art/'+key+'.webp').resize(w).webp({quality:60,alphaQuality:65}).toBuffer())
  }));
  h=h.replace(part[0],()=> 'const starterArt='+JSON.stringify(art)+';')
 }
 if(name==='astra'||name==='pulse-six'){
  const faces={};
  await Promise.all(['Claude','DeepSeek','Gemini','GPT','Kimi','Grok'].map(async k=>{
   faces[k]=pic(await sharp('media/mini-'+k+'.webp').resize(138).webp({quality:60}).toBuffer())
  }));
  h=h.replace('<head>',()=>'<head><script>const miniFaces='+JSON.stringify(faces)+'</script>');
  if(name==='astra'){
   h=h.replace("src:'../media/'+name+'.webp'","src:miniFaces[name]");
   h=h.replace('roster();soundButtons();size();requestAnimationFrame(frame);',()=>read('tools/upgrade-astra.js'));
  }else{
   const cover='data:image/svg+xml;base64,'+fs.readFileSync('pulse-six/assets/Kotonoha.svg').toString('base64');
   h=h.replace(/songs\.forEach\(s=>\{s\.image=new Image\(\);s\.thumb=.*?}\);/,()=> "songs.forEach(s=>{s.image=new Image();s.thumb=miniFaces[s.name]||'"+cover+"';s.image.src=s.thumb});");
   h=h.replace("if(!s.image.getAttribute('src'))s.image.src=s.art;","if(!s.full){s.full=new Image();s.full.onload=()=>{s.image=s.full;if(songs[index]===s)$('art').src=$('fog').src=s.full.src};s.full.src=s.art}")
      .replace("$('art').src=$('fog').src=s.art;","$('art').src=$('fog').src=s.image.src;")
      .replace("const res=await fetch(s.mp3);if(!res.ok)throw new Error('HTTP '+res.status);s.buffer=await audio.decodeAudioData(await res.arrayBuffer())","const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),24000);try{const res=await fetch(s.mp3,{signal:controller.signal});if(!res.ok)throw new Error('HTTP '+res.status);s.buffer=await audio.decodeAudioData(await res.arrayBuffer())}finally{clearTimeout(timer)}");
  }
 }
 const connect='<script>(function(){function signal(s){parent.postMessage("arcade:"+s,"*")}document.addEventListener("click",function(e){const a=e.target.closest("a");if(a&&a.getAttribute("href")==="../"){e.preventDefault();signal("home")}},true);function check(){if(document.querySelector("'+ready[name]+'")&&!document.getElementById("boot")){signal("ready")}else setTimeout(check,60)}check()})();</script>';
 h=h.replace('<head>','<head><base href="./'+name+'/">').replace('</body>',()=>connect+'</body>');
 if(name==='fogbound')h=h.replace("location.assign('https://fogbound-duo-","window.top.location.assign('https://fogbound-duo-");
 if(!h.includes('<base ')||!h.includes('arcade:'))throw Error(name);
 console.log(name,Buffer.byteLength(h));
 return '<script type="application/json" id="entry-'+name+'">'+json(h)+'</script>';
}
(async()=>{
 const entries=await Promise.all(gameIds.map(build));
 const text=read('tools/hall.html')
 .replace('<link rel="stylesheet" href="hall.css?v=3">',()=>'<style>'+read('hall.css')+'</style>')
 .replace('<body>','<body><div id="hall">')
 .replace('</footer>',()=>'</footer></div>\n'+read('tools/launch.html')+'\n<script>'+read('tools/launch.js')+'</script>')
 .replace("new URL('./',location.href)","new URL('./?v=play4',location.href)")
 .replace('</body>',()=>entries.join('\n')+'\n</body>');
 fs.writeFileSync('index.html',text+'\n');
 console.log('hall',Buffer.byteLength(text),'gzip',require('node:zlib').gzipSync(text).length)
})().catch(e=>{console.error(e);process.exitCode=1});
