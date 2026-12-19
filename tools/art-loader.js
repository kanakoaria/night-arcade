// Atlas coordinates stay in native pixels so game physics and crops are unchanged.
function loadBitmap(src,ms){
 return new Promise((resolve,reject)=>{
  const im=new Image();
  const timer=setTimeout(()=>{im.onload=im.onerror=null;im.removeAttribute('src');reject(Error('Image timeout'))},ms);
  im.onload=()=>{clearTimeout(timer);resolve(im)};
  im.onerror=()=>{clearTimeout(timer);reject(Error('Image unavailable'))};
  im.src=src
 })
}
async function loadStarterArt(target){
 await Promise.all(Object.entries(starterArt).map(async([name,[width,height,url]])=>{
  try{
   const preview=await loadBitmap(url,3500);
   const canvas=document.createElement('canvas');
   canvas.width=width;canvas.height=height;
   const context=canvas.getContext('2d');
   context.imageSmoothingQuality='high';
   context.drawImage(preview,0,0,width,height);
   target[name]=canvas
  }catch{
   target[name]=await loadBitmap('art/'+name+'.webp',7500)
  }
 }))
}
function upgradeArt(target,changed){
 const todo=new Set(Object.keys(starterArt));
 const busy=new Set();
 async function upgrade(name){
  if(busy.has(name)||!todo.has(name))return;
  busy.add(name);
  try{
   const full=await loadBitmap('art/'+name+'.webp',18000);
   const [width,height]=starterArt[name];
   if(full.naturalWidth!==width||full.naturalHeight!==height)return;
   target[name]=full;todo.delete(name);changed(name)
  }catch{
   // The embedded canvas remains usable even if a request stalls or fails.
  }finally{busy.delete(name)}
 }
 function run(){for(const name of todo)upgrade(name)}
 if(navigator.connection?.saveData)return;
 window.addEventListener('online',run);
 setTimeout(run,40);
 setTimeout(run,24000)
}
