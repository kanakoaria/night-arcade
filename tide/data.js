'use strict';
const $=n=>document.getElementById(n),all=s=>[...document.querySelectorAll(s)],clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),tau=2*Math.PI,rand=(a,b)=>a+(b-a)*Math.random(),pad=n=>String(n).padStart(2,'0');
const C=$('world').getContext('2d'),W=1152,H=648,Y=510,gold='#f4d6a0',teal='#8ce7dd',red='#ff796d',paper='#fff7e0';
const mates=[
 ['Gemini','双星回旋','发出五颗自动寻敌的星芒。',4.6,'#cdb1ff'],
 ['DeepSeek','破浪之枪','向前刺穿一线敌人，大幅削减架势。',4,'#80d5ff'],
 ['Claude','炉心残卷','在最近敌人脚下引发连续三次爆炸。',6.5,'#ffb170'],
 ['GPT','白龙之誓','震开附近敌人，获得一次免伤护盾。',11,'#b3ffdf'],
 ['Kimi','霜雾夜曲','冰封四周的普通敌人，减缓首领行动。',7,'#a6cfff'],
 ['Grok','王冠雷狱','召雷重击最强敌人，对失衡者追加伤害。',7.5,'#ffdc8b']
];
const relics=[['逆流指环','闪避冷却缩短 25%'],['鲸骨护符','生命上限增加 25'],['烧蚀的分针','连斩第三击伤害提升 70%'],['夜光螺','灵契冷却缩短 25%'],['空心铃','斩击命中失衡敌人回复 3 点生命'],['落潮羽','额外一次治愈机会']];
const lore=[
 ['候船簿','最后一条船上坐着二十七人。钟塔只承认二十六人。\n我把自己的名字划掉，船才肯开。'],
 ['潜水员的信','伊澜，你还记得那只猫吗？它从来不等钟响，总在浪来前先跳上窗台。原来潮汐曾有自己的时辰。'],
 ['校时命令','每当潮钟敲响，城中便有一个人的昨天被熔成黄铜。那些金光，原来是我们的记忆。'],
 ['旧日船歌','海底的鲸用骨头记路。它们听见水里有六个声音，反复唱着同一个名字。'],
 ['铸钟人的供词','我做了三枚钟舌，把它们交给守门人。我希望有一天，有人能找到办法，让整座城同时听见真相。'],
 ['留给明天','我的名字是伊澜。若你已经集齐这些字句，说明我们终于能把欠下的时间还给大海。']
];
const bossNames=['缄声司祭 · 塞汀','裂潮兽 · 洛迦','灰烬执政官 · 摩铎','司时者 · 维娅'];
const themes=[['tide','盐雾海岸',81],['reef','沉蓝回廊',33],['kiln','燃灰工坊',75],['eclipse','蚀日钟塔',1]];
const gate=(x,to,at,req=0,y=Y)=>({x,y,to,at,req,k:'gate'}),lamp=x=>({x,y:Y,k:'lamp'}),item=(x,y,k,id)=>({x,y,k,id}),note=(x,y,i)=>item(x,y,'note',i),charm=(x,y,i)=>item(x,y,'charm',i),altar=(x,y)=>item(x,y,'mate',3);
function area(name,zone,col,row,w,base,ledges,objects,mobs=[],boss=-1){
 const blocks=base.map(([x,end])=>({x,y:Y,w:end-x,base:true})).concat(ledges.map(([x,y,w])=>({x,y,w,base:false})));
 return {name,zone,col,row,w,blocks,objects,mobs,boss}
}
const rooms=[
 area('沉船浅滩',0,0,1,2040,[[0,845],[955,1510],[1645,2040]],[[355,308,235],[585,405,165],[1150,405,160],[1320,313,160]],[lamp(166),note(452,510,0),altar(466,308),charm(1410,313,1),gate(1950,1,115)],[[0,703],[1,1145],[3,1800]]),
 area('止潮钟庭',0,1,1,1750,[[0,1750]],[[325,292,260],[780,415,215],[1040,308,182]],[gate(76,0,1875),gate(458,4,130,1,292),lamp(684),gate(901,7,126,2),gate(1310,10,126,3),gate(1654,2,100)]),
 area('悬缆长桥',0,2,1,2290,[[0,540],[700,1030],[1210,1490],[1650,2290]],[[280,396,160],[481,294,146],[860,393,158],[1370,402,190]],[gate(80,1,1575),note(556,294,1),charm(940,393,0),lamp(1930),gate(2200,3,114)],[[3,424],[1,900],[0,1300],[2,1740]]),
 area('无声礼台',0,3,1,1152,[[0,1152]],[],[gate(66,2,2090),lamp(1020)],[],0),
 area('鲸落拱廊',1,1,0,2050,[[0,430],[695,1090],[1310,1550],[1760,2050]],[[710,306,155],[980,206,200],[1450,346,210]],[gate(72,1,458),charm(1090,206,3),note(809,306,3),gate(1976,5,120)],[[1,760],[0,976],[2,1440],[1,1780]]),
 area('泪海藏室',1,0,0,2000,[[0,520],[815,1330],[1570,2000]],[[440,337,180],[744,274,160],[1020,348,160],[1290,260,145]],[gate(70,4,1896),charm(806,274,5),lamp(1730),gate(1920,6,128)],[[0,360],[1,748],[4,1060],[2,1260]]),
 area('潮骨王座',1,-1,0,1152,[[0,1152]],[],[gate(68,5,1829),lamp(1034)],[],1),
 area('锈炉栈道',2,1,2,2220,[[0,445],[830,1320],[1720,2220]],[[864,307,165],[1100,210,155],[1320,350,158]],[gate(82,1,838),note(1175,210,2),gate(2144,8,140)],[[3,365],[2,935],[4,1190],[1,1550],[0,1890]]),
 area('逆转齿轮',2,2,2,2070,[[0,485],[880,1380],[1780,2070]],[[580,337,100],[840,233,150],[1170,334,150],[1585,390,95]],[gate(74,7,2044),charm(925,233,2),note(1250,334,4),lamp(1830),gate(2000,9,110)],[[2,338],[1,642],[4,1050],[3,1270],[1,1630]]),
 area('深炉祭厅',2,3,2,1152,[[0,1152]],[],[gate(64,8,1870),lamp(1030)],[],2),
 area('蚀日阶梯',3,2,0,2240,[[0,453],[824,1250],[1625,2240]],[[374,330,171],[748,294,174],[983,173,163],[1270,333,154],[1565,254,165]],[gate(80,1,1240),charm(1066,173,4),note(1640,254,5),lamp(1945),gate(2160,11,104)],[[3,315],[1,656],[4,995],[2,1155],[1,1430],[3,1778]]),
 area('第十三刻',3,3,0,1152,[[0,1152]],[],[gate(65,10,1980),item(880,Y,'end',0)],[],3)
];
const needText=['','击败缄声司祭，获得二段跳','击败裂潮兽，获得空中闪避','集齐三枚钟舌'];
function objective(){
 if(!S.boss[0])return '从钟庭向右，跨过长桥，击败缄声司祭';
 if(!S.boss[1])return '返回钟庭，二段跳登上左上方的拱门';
 if(!S.boss[2])return '由钟庭中央的门前往燃灰工坊';
 if(!S.boss[3])return '穿过钟庭右侧的金门，登上蚀日钟塔';
 return '抵达第十三刻，选择潮钟的命运'
}
const A={},faces=[],foeRect=[[98,0,319,327],[516,0,499,289],[1077,0,387,330],[26,329,443,280],[514,297,479,327],[1086,329,372,285],[25,613,452,411],[497,625,526,399],[1027,613,504,411]];
const storeKey='tidebell.v1';
function read(k,d){try{return JSON.parse(localStorage.getItem(storeKey+k))??d}catch{return d}}
function write(k,v){try{localStorage.setItem(storeKey+k,JSON.stringify(v));return true}catch{return false}}
let S=null,room,p,idx=0,cam=0,t=0,mode='home',enemies=[],haz=[],fxs=[],attackQueue=0,jumpQueue=0,freeze=0,shake=0,near=null,guardian=null,activeBoss=false,caption=0,autoFace=0,serial=0,story='',toastClock=0,locked=false,jumps=0;
const held=new Set(),has=i=>S.gear.includes(i),hpMax=()=>100+S.boss.filter(Boolean).length*8+(has(1)?25:0),charges=()=>3+Number(has(5)),burn=()=>S.boss.filter(Boolean).length;
const ctx=C;
function save(){if(!write('save',S))toast('浏览器未允许保存，请保持页面打开')}
function toast(msg,d=2){$('toast').textContent=msg;$('toast').classList.add('on');toastClock=d}
function fresh(){
 S={boss:[false,false,false,false],owned:[0,1],equipped:0,notes:[],items:[],gear:[],money:0,lvl:[1,1,1,1,1,1],visited:[],lanterns:[],anchor:[0,166],deaths:0,seconds:0,won:false};
 enter(0,166,true);openStory('退潮之夜','海水停在了午夜。每隔一刻，潮钟就会从城里抹去一个名字。','你是引潮人伊澜。找到三枚钟舌，带六位守誓者登上钟塔。','向右出发　·　靠近发光物按 E 调查')
}
