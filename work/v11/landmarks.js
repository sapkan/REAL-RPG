// Roadside scenes. Anchors are in survey coordinates, offsets are local pixels.
// Coordinates within a scene run along the verge, then away from the road.
function landmarks(){
 const sites=[
 [742,806,'N','The Drovers’ Rest','Milk in the shade. Water for the horses. If Granden is late, leave his place by the fire.',
 'tent -72 82;tent 65 78;lamp -122 18;barrel -114 66;barrel -86 28;fire -6 34;crate 110 34;oak 124 111'],
 [1059,923,'S','The Old Towpath','On the day the bridge opened, the ferryman hauled his boat ashore and went to work collecting tolls.',
 'skiff -71 42;barrel -16 53;lamp -121 16;willow 91 93;rock -112 85;crate 94 19;chest 46 31'],
 [540,1092,'E','The Charcoal Burners','A tally on the board lists each man’s share. One share still goes to the widow of the man who kept the tally.',
 'dead 95 42;stump 45 56;rock -97 92;tent -72 51;fire -4 82;stump 3 129;pine -74 133;crate -17 42'],
 [929,1390,'N','Hollow Ash','Three stones for the winter fever. The fourth is a bench, worn smooth where the shepherd sits every evening.',
 'grave -45 68;grave 0 68;grave 45 68;dead -106 103;fence 74 21;lamp -76 23;bush 91 74;bush -90 50'],
 [1284,592,'N','Saint Orla’s Orchard','One tree for every child born in Applecross. The smallest has a ribbon bearing two names.',
 'pink -99 80;pink -14 96;pink 76 76;fence -103 18;fence -71 18;barrel 104 19;crate 77 15;chest 27 29'],
 [1510,1240,'S','The Sisters’ Bakehouse','Both sisters put their names on every loaf. Last week the clerk came to collect a second tax on each one.',
 'house -57 109;house 96 109;lamp -134 49;crate -80 19;barrel -103 23;barrel 135 17;fence 66 22;fence 98 22'],
 [1940,962,'S','A Tinker’s Measure','The brass scale is chained to the cart. Someone has slipped a little lead under the pan marked KING.',
 'cart 73 58;crate 21 77;barrel 109 42;crate 83 18;maple -100 88;lamp -113 21;chest -55 33'],
 [2229,705,'W','The Honey Road','A beekeeper’s prayer hangs from the eaves. Let them come home heavy and forgive me the taking.',
 'house 5 113;barrel -88 54;barrel -117 54;barrel -60 54;pink 106 112;fence 83 18;fence 115 18;bush 87 62'],
 [2175,1101,'S','The Moth Vigil','By parish custom, a lamp is kept burning here until the last traveller comes home. The oil has been paid for another year.',
 'lamp -115 12;lamp -64 58;bell 0 66;lamp 64 58;lamp 115 12;pink -111 110;pink 111 110;fence 0 122'],
 [2735,1322,'S','The Empty Hunt','The tents are dry. Supper is laid for five. Each of the five bowls holds a single black feather.',
 'tent -75 83;tent 46 80;banner 108 60;fire -32 30;chest 66 20;crate 110 24;pine -131 98;barrel -101 30'],
 [2994,850,'S','The Last Posting House','For letters with no living recipient. The postmaster reads them aloud every All Souls’ Eve.',
 'house -48 112;lamp -130 29;fence 47 17;fence 79 17;cart 83 71;crate -91 20;crate -62 22;maple 147 108'],
 [3137,540,'N','Garden of Quiet Names','Write a name in the dust beneath the bell. The rain will carry it where the king’s clerks cannot follow.',
 'bell 0 106;pink 88 126;pink -88 126;grave -63 54;grave 63 54;lamp -105 22;lamp 105 22;bush -25 66;bush 25 66'],
 [3150,1393,'E','The High Water Mark','The uppermost plank bears the date of the flood. A child has scratched a little boat above it.',
 'skiff -37 58;barrel 58 54;rock 99 47;willow 91 107;willow -103 114;crate -79 38;chest 8 86'],
 [2844,1930,'N','The Reed Cutters','No reeds to be cut while the grey birds are nesting. Someone has crossed out the fine and written PLEASE.',
 'tent -89 83;lamp -132 21;fire -27 44;crate 34 84;skiff 84 34;willow 123 102;barrel -76 20'],
 [2504,2142,'N','Widow’s Crossing','The two houses share a roof fund, a winter larder and a single pair of good boots for going to court.',
 'house -85 104;house 83 104;lamp -162 26;lamp 160 26;barrel 114 18;crate 84 18;fence -116 19;fence -84 19'],
 [2070,1790,'W','The Bell Founder','The parish paid by weight. The founder scratched the names of the melted wedding cups inside the lip of each bell.',
 'bell -76 49;bell -13 72;bell 58 53;cart 121 68;crate 110 18;torch -116 35;chest -71 104;dead 39 129'],
 [1605,2291,'N','The Pilgrim’s Table','Bread for the living. A place left empty for anyone still on the road. Leave the lantern lit.',
 'tent -84 82;fire 0 62;crate -92 24;crate -66 24;lamp 86 25;pine 114 113;fence 71 65;fence 103 65'],
 [922,2340,'S','The Stone Carters','Forty-one rations signed out. The clerk has left the destination blank. A second hand has written FOR THE JOURNEY BACK.',
 'cart -83 68;cart 77 79;crate -106 21;barrel -75 26;lamp 130 34;chest 50 22;rock 16 96;rock 36 113']
 ]
 const savedSeed=seed
 for(const [sx,sy,side,title,text,plan] of sites){
  const horizontal=side==='N'||side==='S'
  const preferred=side==='N'||side==='W'?-1:1
  const layout=('sign 0 0;'+plan).split(';').map(entry=>{
   const [type,u,v]=entry.split(' ')
   return {type,u:+u,v:+v}
  })
  const x0=sx*4,y0=sy*4
  const nearby=things.concat(mobs).filter(o=>Math.abs(o.x-x0)<900&&Math.abs(o.y-y0)<900)
  let chosen
  search:for(const shift of [0,80,-80,160,-160,250,-250,350,-350]){
   for(const direction of [preferred,-preferred]){
    for(let offset=72;offset<=328;offset+=16){
     const group=[]
     for(const {type,u,v} of layout){
      const x=x0+(horizontal?shift+u:direction*(offset+v))
      const y=y0+(horizontal?direction*(offset+v):shift+u)
      const w=type==='house'?74:type==='tent'||type==='skiff'?42:type==='cart'||treeTypes.includes(type)?32:18
      const h=type==='skiff'?16:w
      if(Math.hypot(x-2880,y-1448)<610||solid(x,y,12)||road(x,y)||
         nearby.some(o=>Math.abs(x-o.x)<w+(o.hunt?300:o.label||o.name?116:44)&&Math.abs(y-o.y)<h+(o.hunt?300:o.label||o.name?116:44)))break
      const corners=[[x-w,y],[x+w,y],[x-w,y-h],[x+w,y-h],[x,y-h],[x,y+12]]
      if(corners.some(([a,b])=>road(a,b)||solid(a,b,9)))break
      group.push({type,x,y})
     }
     if(group.length!==layout.length)continue
     chosen=group
     break search
    }
   }
  }
  if(!chosen)continue
  for(const {type,x,y} of chosen){
   if(type==='sign')sign(x/4,y/4,title+'|'+text)
   else if(type==='fire')camp(x/4,y/4)
   else if(type==='chest')chest(x/4,y/4,'coins')
   else add(type,x,y)
  }
 }
 seed=savedSeed
}
