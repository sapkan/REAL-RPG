// Every coordinate is a world pixel. Object footprints and ground masks are shared by movement, route planning and painting.
const WW=15360,HH=11264,TAU=Math.PI*2,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
let seed=812640
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const int=n=>Math.floor(rand()*n),sin=Math.sin,cos=Math.cos,clamp=(x,a,b)=>Math.min(b,Math.max(x,a))
const canvas=(w,h)=>{let v=document.createElement('canvas');v.width=w;v.height=h;return v}
const trails=[
 [24,940,570,1120,592,1310,592,1430,673],
 [24,750,1300,930,1390,1340,1390,1460,1270],
 [22,850,2015,1040,1940,1440,1940,1508,1920],
 [42,720,316,720,432,699,538,606,632,624,752,775,817,898,923,1360,923,1470,910,1580,1050,1790,1070,1876,957,2090,970,2180,1110,2460,1090,2570,1000,2810,965,3020,835,3240,900,3300,1070,3150,1240,3150,1790,2960,1930,2800,1930,2660,2090,2450,2160,2220,2040,2070,2010,1970,2180,1730,2250,1460,2340,820,2340,680,2250,450,2250,408,2410,540,2500],
 [28,700,488,844,457,942,505,930,700,830,855],
 [25,608,670,450,653,352,800,378,959,540,1010,760,975,898,923],
 [24,538,1010,531,1170,719,1280,899,1190,898,923],
 [32,1320,923,1370,1130,1460,1270,1670,1270,1790,1070],
 [23,1430,881,1530,705,1700,640,1870,720,1876,957],
 [28,2070,970,2120,803,2230,703,2400,840,2570,1000],
 [28,2130,1060,2070,1270,2070,1840,2070,2010],
 [22,2460,1090,2580,1290,2830,1330,3010,1410,3150,1240],
 [25,2980,882,2870,628,2990,528,3310,540,3460,687,3380,850,3240,900],
 [22,3300,1070,3510,1160,3480,1390,3220,1490,3150,1510],
 [26,3150,1790,3370,1880,3390,2140,3260,2300,2990,2250,2960,1930],
 [29,2670,2090,2680,2320,2450,2450,2240,2390,2220,2040],
 [26,1970,2180,1750,1940,1510,1920,1450,2080,1460,2340],
 [25,1460,2340,1600,2500,1830,2450,1730,2250],
 [26,820,2340,925,2170,810,2020,585,2030,467,2250],
 [26,680,2250,725,2430,540,2500],
 [24,720,1280,735,1520,540,1660,340,1550,380,1390,530,1170],
 [24,1480,887,1420,660,1500,475,1720,500,1700,640],
 [28,2070,1800,2290,1810,2580,1850,2800,1930]
]
// Convert the cartographer's control points to the survey grid. Roads keep
// their human scale. The coarse ink mask only steers foliage and ground wear.
for(const r of trails)for(let i=1;i<r.length;i++)r[i]*=4
trails.push(
 [30,2880,1448,3020,1470,3248,1812,3300,1980,2796,2152],
 [25,2424,2528,2268,2976,2496,3008],
 [23,3860,3692,3896,3736],[26,5440,3692,5792,3380,5880,3640],
 [21,6460,4312,6320,4200],[24,7160,4280,7680,3924,7504,3828],
 [22,8360,3880,8480,3628,8660,3870],[25,9704,4324,10480,3992,11376,3736],
 [23,12080,3340,12520,3628,12960,3600,13524,4172,13200,4280],
 [20,12440,5152,12600,4960],[21,13240,2160,13468,2396,13840,2748],
 [26,12600,7160,12748,7280,13500,7520],[21,10760,8216,10640,8360],
 [22,8880,8160,8968,8452],[23,6920,9000,7200,8800,7400,8960],
 [21,3280,9360,3372,9120,3190,8920],[27,1632,9640,1584,9560,1800,9008],
 [20,2160,10000,2332,10000,2720,9000],
 [22,4250,2430,3600,1950,3350,1830],[19,2920,5120,3096,4070],
 [22,8970,7200,9920,7610,10760,8216],[21,5590,8000,5560,9150],
 [20,8870,9550,7580,9580,6920,9000],[20,4720,9330,5300,9250,5840,9360]
)
const roads=canvas(WW/8,HH/8),rc=roads.getContext('2d',{willReadFrequently:true})
rc.scale(.125,.125);rc.lineJoin='round';rc.lineCap='round'
function trace(g,r){g.beginPath();for(let i=1;i<r.length;i+=2)g.lineTo(r[i],r[i+1]);g.stroke()}
for(let r of trails){rc.lineWidth=r[0]*2;trace(rc,r)}
function clearing(x,y,w,h){rc.beginPath();rc.ellipse(x*4,y*4,w,h,0,0,TAU);rc.fill()}
for(let a of [[719,373,125,58],[816,446,65,41],[590,744,70,48],[947,914,72,75],[1450,910,125,90],[1730,1070,136,101],[2090,960,84,76],[2460,1080,90,74],[2810,957,86,57],[3160,1260,106,82],[2060,2000,115,97],[1500,2330,130,85],[682,2250,105,102],[445,2250,129,105],[540,2500,116,70]])clearing(...a)
clearing(720,361,138,103)
const roadInk=rc.getImageData(0,0,WW/8,HH/8).data
roads.width=1
const road=(x,y)=>roadInk[((y>>3)*(WW>>3)+(x>>3))*4+3]>90
const riverX=y=>4640+268*sin(y*.0015)+88*sin(y*.00425),riverY=x=>6460+152*sin(x*.00225)+88*sin(x*.00425)
const bridges=[592,1390,1940,923,2340].map(y=>[riverX(y*4),y*4,1]).concat([8280,12600].map(x=>[x,riverY(x),0]))
const pools=[[681,1051,112,51],[1638,793,78,50],[2950,1145,91,64],[2360,1960,93,66],[3180,2075,94,80],[1580,2125,93,60],[660,1475,62,74]].map(([x,y,w,h])=>[x*4,y*4,w*3.3,h*3.3])
function depth(x,y){
 let f=61+10*sin(y/73)-Math.abs(x-riverX(y))
 if(x>4440)f=Math.max(f,59+8*sin(x/38)-Math.abs(y-riverY(x)))
 for(let i=0;i<pools.length;i++){
  const a=pools[i],dx=x-a[0],dy=y-a[1]
  if(Math.abs(dx)<a[2]+45&&Math.abs(dy)<a[3]+45)f=Math.max(f,(1-(dx/a[2])**2-(dy/a[3])**2)*a[3]/2)
 }
 return f+sin(x*.082+y*.057)*2+sin(y*.18+x*.08)
}
function bridgeAt(x,y,pad=0){for(let [a,b,e] of bridges)if(Math.abs(x-a)<(e?114:34-pad)&&Math.abs(y-b)<(e?34-pad:114))return true;return false}
function zone(x,y){
 if(x<riverX(y))return y<2340?'Thornwall Gate':y<4480?'Milkweed Road':y<7280?'The Old Weald':'Cinder Quarry'
 if(y>riverY(x))return x>10880?'The Floodlands':x>7600?'Reedwater':'The Bellworks'
 if(x<9040)return y<2924?'Applecross':'Willowbrook'
 return x<12240?'Briarwood':'The Crooked Parish'
}
const biome=(x,y)=>x<riverX(y)?(y>7200?4:0):y>riverY(x)?x<7560?4:3:x<8960?0:x<12200?1:2
const things=[],points={},mobs=[],shrines=[],chests=[],signs=[],camps=[],sidelines=[]
const sizes={house:[66,72],forge:[66,72],mill:[66,72],tent:[38,35],fire:[10,9],lamp:[5,8],well:[22,21],cart:[29,22],grave:[10,10],shrine:[17,16],banner:[4,6],fence:[16,7],chest:[13,12],bell:[19,15],barrel:[10,13],crate:[12,15],rock:[12,9],bush:[11,8],stump:[10,8],sign:[6,7],torch:[5,6],wall:[16,19],keep:[650,400]}
const treeTypes=['oak','pine','willow','maple','dead','pink']
const scenery=new Set([...treeTypes,'bush','rock','stump'])
const cell=64,cols=WW/cell,buckets=[]
function add(type,x,y,extra={}){
 const o={type,x,y,seed:int(6000),...extra}
 let [w,h]=o.person||o.flat?[0,0]:sizes[type]||[9,6]
 if(w){o.l=x-w;o.r=x+w;o.u=y-h;o.b=y+(type==='keep'?0:2)
 for(let j=Math.max(0,(o.u-12)>>6);j<=(o.b+12)>>6;j++)for(let i=Math.max(0,(o.l-12)>>6);i<=(o.r+12)>>6;i++)(buckets[i+j*cols]??=[]).push(o)}
 things.push(o);return o
}
function solid(x,y,r=7){
 if(typeof G!=="undefined"&&G.below)return Below.blocked(x,y,r)
 if(x<912+r||x>14448-r||y<1348||y>10416-r)return true
 if(!bridgeAt(x,y,r)&&depth(x,y)>-r)return true
 const objects=buckets[(x>>6)+(y>>6)*cols];if(!objects)return false
 for(let o of objects)if(x>o.l-r&&x<o.r+r&&y>o.u-4&&y<o.b+4)return true
 return false
}
function move(a,dx,dy){
 const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/3)||1
 const record=a===p&&G.pet==='Bilbo'&&buddy?.type==='Bilbo'
 for(let i=0;i<n;i++){
  const startY=a.y
  if(!solid(a.x+dx/n,a.y))a.x+=dx/n
  if(!solid(a.x,a.y+dy/n))a.y+=dy/n
  if(record){
   // Remember the X-first corner when it would cut across an obstacle.
   const last=buddy.trail.at(-1)||buddy
   if(solid((last.x+a.x)/2,(last.y+a.y)/2))bilboStep(a.x,startY)
   bilboStep(a.x,a.y)
  }
 }
}
function clear(a,b){let n=Math.ceil(dist(a,b)/4);for(let i=1;i<=n;i++)if(solid(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
const site=(type,x,y,extra)=>add(type,x*4,y*4,extra)
function poi(id,type,x,y,label,person=false,extra={}){return points[id]=site(type,x,y,{id,label,person,...extra})}
function friend(n,x,y,id=n,label=n){return poi(id,n,x,y,label,true)}
// Keep old chest numbers stable when retiring the roadside coin caches.
let cacheNumber=0
function chest(x,y,reward){
 const n=cacheNumber++
 if(reward==='coins'&&![7,10,11,13].includes(n))return
 chests.push(site('chest',x,y,{label:'Open chest',reward,key:'ch'+n}))
}
function shrine(x,y,name){shrines.push(site('shrine',x,y,{label:name,name,key:'wy'+shrines.length}))}
function sign(x,y,text){signs.push(site('sign',x,y,{text,label:'Read sign'}))}
function camp(x,y){camps.push(site('fire',x,y,{label:'Rest at fire'}))}
function line(type,x,y,n,dx=32,dy=0){for(let i=0;i<n;i++)add(type,x*4+i*dx,y*4+i*dy)}
function mob(name,x,y,pack=''){mobs.push({name,x,y,pack,id:name==='Warden'?'Warden':'m'+mobs.length})}
function pack(x,y,names,id=''){const q=points[id]
 const ox=q?q.x+clamp((x*4-q.x)*.3,-65,65):x*4
 const oy=q?q.y+clamp((y*4-q.y)*.3,32,78):y*4
 names.split(' ').forEach((n,i)=>mob(n,ox+(i%3-1)*39,oy+(i%2)*42,id))}
function plant(type,...xy){for(let i=0;i<xy.length;i+=2)site(type,xy[i],xy[i+1])}
// The north gate and the roadside camp
site('keep',720,336)
friend('Granden',812,453)
poi('mother','seal',720,348,'The gate seal',false,{flat:true})
camp(858,460);site('tent',910,418);shrine(535,455,'Thornwall')
line('fence',485,510,4);line('fence',898,545,4)
plant('lamp',656,391,783,392,630,564,507,810,974,874,1271,878)
plant('barrel',597,374,610,387,895,443,942,422,582,472);plant('crate',610,371,585,379,928,441,895,429)
plant('bush',631,357,576,386,811,363,834,355,562,475,620,514,864,527,935,512)
plant('oak',485,406,551,395,454,500,481,587,542,605,614,636,899,658,968,596,983,461,970,387,1021,423)
plant('maple',526,548,927,594);plant('pine',480,545,1009,555);plant('stump',574,542,831,582)
plant('rock',559,521,596,511,833,359,575,451,881,544)
sign(759,565,'Southwest · Milkweed Road|East across the ford · Willowbrook|West · Wayfarer camp')
poi('cart','cart',567,744,'Granden’s milk cart');plant('crate',545,775,527,760);site('barrel',599,711)
friend('Dobby',974,934);pack(889,905,'Hound Hound','Dobby')
line('fence',316,715,3);site('tent',352,790);camp(412,831)
chest(313,852,'hare');pack(364,898,'Hound Hound')
chest(908,676,'coins');chest(491,1246,'thorn');pack(563,1190,'Hound Knight')
plant('grave',364,1430,397,1435,430,1431,500,1620,555,1625)
chest(336,1530,'wolf');pack(422,1470,'Wisp Wisp Scribe')
sign(1003,973,'Willowbrook across the water|South · Old Weald|Follow the current to Cinder Quarry')
// Village, north orchards and forest
poi('mill','mill',1448,840,'Mill press');plant('barrel',1365,835,1348,850,1513,862)
line('fence',1289,960,4);plant('house',1660,977,1825,861,1970,834,1918,1180,1431,1232,1703,1195,1530,612,1811,610)
friend('Bilbo',1615,1078);friend('Izzy',1920,981)
poi('forge','forge',2120,903,'Izzy’s forge');pack(2090,960,'Scribe Knight','forge')
shrine(1756,1035,'Willowbrook');camp(1802,1109);sign(1544,986,'South · Willowbrook square|North · Applecross|East · Forge lane')
plant('crate',1714,998,1690,994,1969,963,2205,908,1455,1267)
plant('barrel',1714,1017,1936,855,1970,978,2173,930,2190,932,1814,1200)
plant('lamp',1548,1063,1822,1010,1955,902,1862,1171,1867,800,1493,730,1387,967,2138,1160)
line('fence',1486,1152,5);line('fence',1902,877,4)
plant('pink',1611,931,1789,1208,1361,1129,1570,743,1905,717,1566,557,1350,633)
chest(1640,499,'ember');pack(1560,519,'Wisp Hound Scribe')
chest(1700,1315,'coins');chest(2250,690,'oak');pack(2212,740,'Knight Knight')
friend('Sprinks',2426,1081);camp(2480,1120);site('tent',2480,1044)
poi('cards','crate',2620,998,'Sprinks’ chest');friend('Cokie',2844,934)
sign(2270,1060,'East · Briarwood and the parish|South · Reedwater bridge')
pack(2758,968,'Wisp Wisp Knight','Cokie')
plant('maple',2320,1188,2500,977,2711,904,2900,1027,2640,1345)
chest(2705,1273,'frost');pack(2680,1288,'Scribe Wisp Hound')
shrine(2950,820,'Briarwood');friend('Nodles',3130,907)
poi('well','well',3381,1043,'Wishing well')
plant('house',3065,757,3292,812,3490,1023,3530,1305)
plant('lamp',3058,859,3246,969,3217,1240,3196,1475)
line('fence',3260,870,6);line('fence',3100,1170,5)
chest(3486,1380,'coins');pack(3454,1260,'Hound Hound Knight')
friend('Mystery',3110,1288);poi('grave','grave',3367,599,'Mother’s grave')
for(let y of [490,569,650])for(let x of [3060,3125,3190,3255])site('grave',x,y+int(10))
plant('dead',3374,558,3170,467,3477,625,3492,813,3380,980)
pack(3350,648,'Wisp Scribe Knight','grave');chest(2915,573,'coins')
sign(3110,1451,'Across the bridge · Lanternbound camp|North · Parish graves')
// Reed marshes
friend('Granden',3187,1820,'lantern','Ada');plant('tent',3270,1814,3330,1900,3440,1882)
camp(3249,1854);plant('banner',3140,1846,3332,1818,3385,1883)
shrine(2970,1892,'Reedwater')
friend('Sprinks',2690,2054,'ferry','Fen');plant('willow',2780,1990,2700,1850,2575,2106,2582,2270,2962,2226,3372,2337)
plant('barrel',2680,2006,2710,2010,2740,2023)
friend('Izzy',2242,2113,'rebel','Kit');camp(2172,2100);site('tent',2163,2058)
pack(2410,2162,'Knight Knight Scribe','rebel')
chest(3230,2310,'coins');chest(2390,2454,'coins');pack(2460,2382,'Scribe Scribe Hound')
sign(2021,1911,'North · Willowbrook|West · Silence the bells before you enter the quarry')
poi('bell','bell',1800,2200,'Quarry alarm');plant('bell',1747,2200,1853,2200)
pack(1710,2254,'Knight Wisp Scribe','bell')
line('fence',1713,2152,5);plant('banner',1700,2183,1905,2183)
chest(1480,1960,'coins');pack(1570,1936,'Knight Wisp Hound')
shrine(1418,2302,'The Bellworks');camp(1348,2386);plant('lamp',1284,2298,1095,2298,897,2299)
sizes.jail=[67,58];poi('jail','jail',843,2274,'Quarry cells')
sizes.jail=[67,58]
plant('crate',916,2254,757,2270,766,2254)
plant('torch',773,2295,922,2295,553,2165,375,2165,381,2340,604,2423,470,2423)
line('wall',306,2110,12);line('wall',289,2130,14,0,23);line('wall',307,2430,5)
line('wall',671,2050,7);line('wall',657,2104,4,0,23);line('wall',658,2333,5,0,23)
line('wall',755,2490,7);plant('dead',734,2180,688,2084,329,2120,918,2450)
poi('Warden','arena',455,2252,'The Warden',false,{flat:true});mob('Warden',1820,9008)
poi('ledger','chest',396,2390,'Warden’s ledger');friend('Randios',583,2500)
shrine(703,2478,'Cinder Quarry');chest(805,2010,'coins');pack(842,2080,'Knight Scribe Hound','jail')
// Wild margins and wildlife. Clear play lanes around all authored locations.
const villagers=['lantern','ferry','rebel','Randios']
villagers.forEach(id=>points[id].type=points[id].label)
plant('bell',3429,584)
sizes.skiff=[32,8]
const critters=[]
const rabbitLife=12
const livingRabbits=()=>G.below?[]:critters.filter(o=>o.type==='Hare'&&o.hp>0)
// A second, coarse index is used for painting. Collision footprints stay in
// the fine grid, so distant groves never add to local movement or draw costs.
const blocks=new Map()
function indexLand(){
 blocks.clear()
 for(const o of things){
  const id=(o.x>>8)+(o.y>>8)*128
  if(!blocks.has(id))blocks.set(id,[])
  blocks.get(id).push(o)
 }
}
function vicinity(x,y,w,h,pad=176){
 const near=[]
 for(let j=(y-pad)>>8;j<=(y+h+pad)>>8;j++)for(let i=(x-pad)>>8;i<=(x+w+pad)>>8;i++){
  const list=blocks.get(i+j*128)
  if(list)near.push(...list)
 }
 const castle=things[0]
 if(castle.type==='keep'&&Math.abs(castle.x-x-w/2)<w/2+700&&y<castle.y+20&&!near.includes(castle))near.push(castle)
 return near
}
function wild(){
 // Gate forecourt and the little drovers' trade around the exit.
 add('skiff',10600,8048)
 for(const [n,dx,dy] of [['lamp',-63,55],['lamp',64,55],['crate',-100,58],['barrel',-116,60],['oak',-168,95],['maple',165,66],['tent',230,102],['barrel',186,113],['fire',170,129],['pine',-214,149],['bush',-182,150],['maple',-127,180],['oak',-194,230],['pine',-260,72],['oak',320,90],['rock',-142,150],['lamp',-62,197],['oak',242,272],['bush',269,282]]){
   if(!solid(2880+dx,1344+dy))add(n,2880+dx,1344+dy,n==='fire'?{label:'Rest at fire'}:{})
 }
 // Optional patrols watch side paths in pairs, with room to go around.
 const safe=things.filter(o=>o.label||o.person||o.type==='house').concat(mobs)
 for(const [u,v,pair] of [
 [458,683,'Hound'],[739,858,'Hound Hound'],[864,1082,'Wisp'],[678,1443,'Wisp Scribe'],
 [924,1390,'Knight Hound'],[1290,870,'Knight'],[1550,705,'Hound Hound'],[1845,1228,'Wisp'],
 [2280,1021,'Knight Scribe'],[2430,834,'Scribe Wisp'],[2561,1307,'Knight Hound'],[2910,637,'Wisp Wisp'],
 [3022,1214,'Scribe'],[3280,1188,'Knight Hound'],[3368,793,'Wisp Scribe'],[3138,1471,'Knight Scribe'],
 [3195,1713,'Knight Wisp'],[3445,2048,'Hound Scribe'],[3120,2275,'Knight Hound'],[2912,1879,'Scribe Wisp'],
 [2551,2212,'Hound Knight'],[2335,1889,'Wisp Scribe'],[2116,1500,'Hound Knight'],
 [2048,2195,'Knight Scribe'],[1915,1955,'Hound Hound'],[1680,2412,'Wisp Hound'],
 [1565,2307,'Knight Wisp'],[1256,2299,'Scribe Knight'],[975,2348,'Hound Knight'],[672,2238,'Scribe Knight'],
 [528,2419,'Wisp Hound'],[510,1862,'Hound Scribe'],[860,1810,'Wisp Wisp']
 ]){
  const a={x:u*4,y:v*4}
  if(!solid(a.x,a.y,20)&&!safe.some(o=>dist(o,a)<(o.hunt?325:180)))pack(u,v,pair)
 }
 const preserve=safe.concat(mobs,[{x:2880,y:1448}])
 const fields=[
 ['oak','oak','pine','maple','oak','bush','rock','stump'],
 ['maple','pine','oak','maple','bush','maple','rock'],
 ['dead','pine','oak','rock','stump','bush','pine'],
 ['willow','willow','bush','oak','rock','stump'],
 ['dead','rock','rock','pine','rock','stump']]
 for(let y=970;y<10800;y+=32)for(let x=445;x<14920;x+=38){
   const X=x+int(31),Y=y+int(24),border=X<912||X>14448||Y>10416||Y<1348
   if(Math.abs(X-2880)<648&&Y<1350||Math.abs(X-2880)<335&&Y<1610)continue
   const density=.145+.14*sin(X*.024+Y*.007)+.17*sin(Y*.028-X*.01)+.09*sin(Y*.044)+.12*cos(X*.0067+Y*.008)
   if(border?rand()>.66:rand()>density||road(X,Y)||road(X,Y-32)||road(X-14,Y)||road(X+14,Y)||bridgeAt(X,Y,-26)||solid(X,Y,15))continue
   if(!border&&preserve.some(o=>Math.abs(o.x-X)<61&&Y>o.y-45&&Y<o.y+115))continue
   const arr=fields[biome(X,Y)]
   add(arr[int(arr.length)],X,Y)
 }
 for(const [trail,r] of trails.entries())for(let i=1;i<r.length;i+=4){
  const x=r[i]+int(90)-45,y=r[i+1]+int(90)-45
  if(!solid(x,y)&&y>1350){
   const type=x>5200&&x<8900&&y<6000?'Hen':'Hare'
   const animal={type,x,y,homeX:x,homeY:y,dir:int(3),wait:0,wild:true}
   if(type==='Hare'){
    const id=trail+':'+i
    Object.assign(animal,{id,hp:G.rabbitRespawns?.[id]?0:rabbitLife,max:rabbitLife})
   }
   critters.push(animal)
  }
 }
}
