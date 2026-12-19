// Generate presentation sizes and a single indexed sound-effect cache per game.
// Run with sharp installed and ffmpeg in PATH (or pass its location as argv[2]).
const fs=require('fs'),path=require('path'),sharp=require('sharp'),{execFileSync}=require('child_process');
process.chdir(path.resolve(__dirname,'..'));
const sizes=[
 ['tide/art/tide.webp','coast',1200,77],
 ['tide/art/ilanAct.webp','keeper',1510,79],
 ['patrol/art/abbey.webp','abbey',660,71],
 ['patrol/art/souls.webp','team',840,78],
 ['harbor.png','harbor',760,80],['astra/battle.jpg','fleet',840,80]
];
for(const f of fs.readdirSync('pulse-six/assets').filter(n=>n.endsWith('.webp'))){
 sizes.push(['pulse-six/assets/'+f,'mini-'+f.slice(0,-5),220,72],['pulse-six/assets/'+f,f.slice(0,-5),552,82])
}
for(const game of ['patrol','tide']){
 for(const f of fs.readdirSync(game+'/art')){
  if(!f.endsWith('.webp'))continue;
  const n=f.slice(0,-5),scale={souls:1152,foes:900,ilan:1152,ilanAct:1332,floor:1280};
  if(game==='tide'&&['souls','foes'].includes(n))continue;
  sizes.push([game+'/art/'+f,'hd-'+n,scale[n]||1504,scale[n]?83:81])
 }
}
async function images(){
 fs.mkdirSync('media',{recursive:true});
 await Promise.all(sizes.map(async([src,n,width,quality])=>{
  let img=sharp(src);
  if(n==='keeper')img=img.extract({left:0,top:0,width:420,height:444});
  await img.resize({width,withoutEnlargement:true}).webp({quality,alphaQuality:84,effort:5}).toFile('media/'+n+'.webp')
 }))
}
function pack(game,entries){
 const parts=[],index={};let len=0;
 const tmp=path.join(require('os').tmpdir(),'night-arcade-'+process.pid+'-'+game+'.mp3');
 for(const [key,wav] of entries){
  execFileSync(process.argv[2]||'ffmpeg',['-v','error','-f','wav','-i','pipe:0','-map_metadata','-1','-ac','1','-ar','32000','-b:a','96k','-y',tmp],{input:wav});
  const data=fs.readFileSync(tmp);fs.unlinkSync(tmp);
  index[key]=[len,len+data.length];parts.push(data);len+=data.length
 }
 fs.writeFileSync(game+'/effects.bin',Buffer.concat(parts));
 fs.writeFileSync(game+'/effects.js','const effectRanges='+JSON.stringify(index)+';\n');
 console.log(game,parts.length,len)
}
const patrol='patrol/mix/';
const pcm=fs.readFileSync('tide/foley.bin');
const cues=JSON.parse(fs.readFileSync('tide/foley.js','utf8').match(/const foleyRanges=(.*?);/)[1]);
images().catch(e=>{console.error(e);process.exitCode=1});
pack('patrol',fs.readdirSync(patrol).filter(f=>f.endsWith('.wav')).map(f=>[f.slice(0,-4),fs.readFileSync(patrol+f)]));
pack('tide',Object.entries(cues).map(([k,[a,b]])=>[k,pcm.subarray(a,b)]));
