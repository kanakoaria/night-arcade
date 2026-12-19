// Only change the drawing buffer. The simulation and pointer coordinates use logical units.
let drawCap=Infinity;
let frameCost=0,windowFrames=0,slowWindows=0;
function adjustDrawing(elapsed,rescale,canvas){
 if(document.hidden||elapsed<=0||elapsed>240)return;
 frameCost+=elapsed;
 if(++windowFrames<45)return;
 const mean=frameCost/windowFrames;
 frameCost=windowFrames=0;
 slowWindows=mean>25?slowWindows+1:0;
 if(slowWindows>=2&&drawCap>550000){
  const pixels=canvas.width*canvas.height;
  drawCap=Math.max(550000,Math.min(drawCap===Infinity?1650000:1050000,Math.floor(pixels*.72)));
  if(drawCap>=pixels)drawCap=550000;
  slowWindows=0;
  rescale();
 }
}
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
   const full=await loadBitmap('../media/hd-'+name+'.webp',18000);
   const [width,height]=starterArt[name];
   if(Math.abs(full.width/full.height-width/height)>.01)return;
   if(['souls','foes','ilan','ilanAct'].includes(name)){
    // Preserve atlas coordinates for animations and portraits.
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const g=canvas.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(full,0,0,width,height);
    target[name]=canvas
   }else target[name]=full;
   todo.delete(name);changed(name)
  }catch{
   // The embedded canvas remains usable even if a request stalls or fails.
  }finally{busy.delete(name)}
 }
 function run(){for(const name of todo)upgrade(name)}
 if(navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType))return;
 window.addEventListener('online',run);
 setTimeout(run,40);
 setTimeout(run,24000)
}
