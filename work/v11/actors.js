// Hand-plotted sprites. Each frame is composed in local, integer pixel coordinates.
var actor = (() => {
 const cache=new Map()
 const colors={
 Ada:'4a1e2c 842f27 b85224 ea9425 ffd858',
 Fen:'182837 203f46 2c6060 569078 a6c07c',
 Kit:'30162b 49172f 7a173a b1233a f25135',
 Randios:'201b43 3d3069 605091 8677bf c0b5ff',
 Hen:'49333b 7a4f4a a38a7d cdb69c e8d9ba',
 Hare:'383038 56443d 80654f ac8970 cab193',
 Hero:'0b2935 094857 0f7879 1fa78b 77e4b4',
 Granden:'421c29 71212a ac3a29 e5682e ffb752',
 Mystery:'231734 37205d 58338d 815abf c48dee',
 GateCat:'2c1914 47291d 6c4831 976846 bc925e',
 Izzy:'471936 782146 af2b4a e44a4e ff9079',
 Sprinks:'1e3030 34542d 6d862f a9c939 e9ef7a',
 Nodles:'172449 203e76 2e65ad 469edf 8adbff',
 Scribe:'281831 4a254d 703162 a94575 e88590',
 Knight:'222039 373751 565976 8794aa c6d7df',
 Warden:'2d172c 501634 8f203d cc2e41 ff7041',
 Hound:'1d1c26 302a34 4f4149 725761 93756c',
 Bilbo:'592231 8b3729 c25623 e99432 ffc767',
 Dobby:'352038 61312b 965331 c48349 f8b95d',
 Cokie:'413042 805b57 bc9283 e9c29b fff5cf',
 Wisp:'182244 265282 289aba 5af4df fffff3'
 }
 const palettes={}
 for(let name in colors){
 let [A,B,C,D,E]=colors[name].split(' ')
 const entries={A,B,C,D,E,'#':'181427',z:'2b1a28',p:'582734',q:'98412c',s:'ca6443',f:'f79959',u:'ffcd87',i:'ffe1a2',w:'fffcde',g:'ffca45',y:'d57d1b',o:'93431d',t:'543132',d:'80412d',h:'ad6033',b:'d88a39',r:'7d122f',R:'c42334',F:'f64a33',Z:'ff9662',j:'37324a',v:'58597a',m:'8c99b0',l:'c8d7d6',k:'66ffe2',a:'3cbbb4'}
 palettes[name]=Object.fromEntries(Object.entries(entries).map(([n,v])=>[n,'#'+v]))
 }
 const costumes={
  Granden:['#c06548','#812e26','#351a20','#b99964','#d6cec0','#6f625c'],
  Ada:['#ca9759','#86572e','#492b26','#d8b479','#674327','#291e20'],
  Fen:['#77967c','#375950','#202a2e','#c5a775','#986943','#442931'],
  Kit:['#bd5140','#732735','#291e26','#c39758','#af492e','#4d241e'],
  Randios:['#9b94ae','#594c71','#231f34','#dfc89b','#d8cdbb','#827d7e'],
  Izzy:['#a24945','#702a31','#2e1e25','#cdaa6d','#b1582c','#5a261e'],
  Sprinks:['#9a9f65','#56613b','#202a2b','#c1a869','#c8ac70','#764726'],
  Nodles:['#7098a8','#39586a','#1a2632','#b38b53','#d7cbad','#6c676c'],
  Knight:['#9fabad','#56636b','#1b242e','#ba9262','#737e87','#262630'],
  Scribe:['#836571','#482939','#211522','#c49a65','#372931','#131421'],
  Warden:['#ad5540','#782b25','#251924','#dbaf68','#827765','#241918']
 }
 const models={}
 // The gate detail wear the guards' livery with their hands free for the cart.
 costumes.Porter=costumes.Knight
 palettes.Porter=palettes.Knight
 // Ink and wash miniatures. Art coordinates are half a world unit, anchored at the heel.
 function surface(name,close){
  // One drawing, with a new camera position for dialogue and the status bar.
  const cv=document.createElement('canvas')
  cv.width=cv.height=close?360:160
  const g=cv.getContext('2d')
  if(close){
   const [span,y]={Dobby:[77,48],Mystery:[50,40],Bilbo:[58,43],Cokie:[56,45],Nodles:[36,67],Warden:[43,73],Ada:[37,74],Sprinks:[38,74],Granden:[39,73]}[name]||[36,73]
   const z=cv.width/span
   g.setTransform(z,0,0,z,180,180+y*z)
  }else g.translate(80,104)
  return cv
 }
 function miniature(name,side,back,step,bob,wind,swing,close=false,blink=false){
  const cv=surface(name,close)
  const g=cv.getContext('2d')
  g.lineJoin=g.lineCap='round'
  const [lit,mid,low,trim,hair,shade]=costumes[name],ink='#231629'
  name=models[name]||name
  const elder=name==='Granden',fen=name==='Fen',witch=name==='Scribe',nun=name==='Randios',fox=name==='Nodles',scholar=name==='Sprinks',smith=name==='Izzy',kit=name==='Kit',lady=name==='Ada'
  const boss=name==='Warden',plate=boss||name==='Knight'||name==='Porter',hood=elder||witch||nun
  const thrust=Math.sin(swing*Math.PI/10)
  const metal='#ccb386',bronze='#795131'
  function wash(a,b,c,d,...stops){
   const v=g.createLinearGradient(a,b,c,d)
   stops.forEach((s,i)=>v.addColorStop(i/(stops.length-1),s))
   return v
  }
  function paint(p,fill,line=ink,w=1.55){
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}
  }
  function shape(d,fill,line,w){paint(new Path2D(d),fill,line,w)}
  function line(d,c=ink,w=1.15){shape(d,null,c,w)}
  function oval(x,y,a,b,c,stroke=null,w=1){
   const p=new Path2D();p.ellipse(x,y,a,b,0,0,Math.PI*2);paint(p,c,stroke,w)
  }
  const coat=wash(-17,-33,16,-27,lit,mid,mid,low)
  const leather=wash(-8,-17,6,-6,'#99704e','#593929','#2b1c20')
  const steel=wash(-15,-62,12,-45,'#d6d0b8','#77838a','#414d59','#26303a','#636265')
  const skin=lady?wash(-9,-6,12,5,'#d79f6f','#955332','#572d25'):fox?wash(-8,-6,11,8,'#b7bd8f','#828d65','#39433d'):wash(-9,-7,11,8,'#f5d099','#cf9270','#804331')
  const strands=wash(-8,-15,8,10,hair,shade)
  oval(0,-1,18,4,'#10141c60')
  g.scale(side?.84:1,1)
  // Boots, bindings and split hose.
  for(const sign of [-1,1]){
   g.save()
   g.translate(sign*(side?3:6)+(side?step*sign*9:0),-Math.max(0,sign*step*4))
   if(sign<0&&!side)g.scale(-1,1)
   shape('M-6 -44 L5 -44 L5 -29 L4 -14 L-4 -13 L-6 -27Z','#332a2b')
   line('M-4 -30 L4 -27 L-2 -24','#756253')
   shape('M-5 -23 L5 -22 L4 -7 L9 -4 L9 -1 L-5 -1 L-4 -8Z',plate?steel:leather)
   line('M-4 -3 L8 -3 M-4 -7 L3 -8',ink,1.6)
   line('M-4 -18 L4 -19 M-4 -10 L4 -11','#b38a5e',1.1)
   shape('M-6 -24 L5 -23 L6 -20 L-6 -19Z',plate?steel:'#534034',ink,1)
   line('M-4 -22 L4 -21 M-1 -6 L5 -5','#dbb477',.9)
   g.restore()
  }
  g.translate(side?-1:0,bob*.85+(fox?4:nun?1:0))
  g.scale(plate?1.07:lady||kit||smith||nun?.82:.9,fox?.96:1)
  const wave=wind?3:0
  // Wind-torn tabard and mantle. Points and holes break up the bottom edge.
  shape('M-12 -68 Q-20 -56 -19 -38 L-'+(22+wave)+' -12 L-18 -16 L-19 -9 L-13 -13 L-8 -10 L-6 -14 L1 -11 L9 -12 L13 -9 L16 -15 L20 -12 Q14 -38 17 -58 L10 -68Z',wash(-19,-47,7,-13,mid,low,ink))
  line('M-17 -45 L-20 -18 M-14 -40 L-16 -22 M13 -38 L17 -18',mid,1.65)
  shape('M-12 -65 L-16 -59 L-10 -47 L-14 -27 L-6 -25 L-1 -23 L3 -27 L9 -24 L15 -28 L10 -48 L15 -61 L8 -66Z',coat)
  shape('M-12 -65 L1 -62 L-3 -50 L-10 -47 L-16 -59Z',lit,null)
  shape('M1 -62 L8 -66 L15 -61 L10 -48 L-3 -50Z',mid,null)
  shape('M-10 -47 L-3 -50 L-1 -23 L-6 -25 L-14 -27Z',mid,null)
  shape('M-3 -50 L10 -48 L15 -28 L9 -24 L3 -27 L-1 -23Z',low,null)
  line('M-13 -29 L-3 -27 M5 -27 L13 -29',trim,1)
  shape('M-7 -45 L-12 -30 L-6 -33 L-3 -42 L2 -29 L5 -33 L5 -45Z',low,null)
  if(plate){
   shape('M-13 -63 L0 -68 L13 -63 L10 -47 L0 -43 L-11 -46Z',steel)
   for(let k=0;k<3;k++)line('M-11 '+(-54+k*4)+' L0 '+(-51+k*4)+' L11 '+(-54+k*4),ink,1.6)
   line('M-8 -61 L-10 -56 L-3 -55 M-9 -51 L-2 -49','#ddd4bb')
  }
  shape('M-11 -66 L8 -45 L12 -49 L-6 -68Z',leather,ink,1)
  line('M-8 -65 L9 -47','#ba9168',.9)
  shape('M-12 -47 Q0 -44 11 -48 L12 -42 L-12 -42Z',leather,ink,1.2)
  shape('M-3 -46 L3 -46 L3 -42 L-3 -42Z','#51362e',trim,1.4)
  line('M0 -44 L4 -44',metal,1)
  shape('M-14 -44 L-7 -43 L-7 -36 Q-11 -32 -15 -36Z',leather)
  line('M-13 -41 L-10 -39 L-7 -40',metal,1)
  if(smith||nun||lady||witch||scholar){
   shape('M-8 -42 L7 -42 L13 -14 L3 -15 L2 -12 L-12 -14Z',wash(-9,-38,11,-29,nun?'#d3c8b0':smith?'#a67855':lit,smith?'#513633':low))
   line('M-10 -17 L10 -17 M-4 -39 L-7 -21 M3 -40 L7 -25',trim,.85)
   line('M-1 -36 L-3 -23 L-1 -27 L1 -18 M6 -30 L10 -20','#31212d8c',1.6)
  }
  g.translate(0,-13)
  for(let sign of [-1,1]){
   g.save();g.scale(sign,1)
   shape('M9 -50 Q17 -51 18 -39 L20 -26 L13 -24 L10 -35Z',coat)
   shape('M12 -34 L19 -36 L20 -27 L13 -26Z',plate?steel:leather,ink,1)
   line('M12 -33 L19 -35 M13 -28 L19 -30',trim,.9)
   line('M14 -46 L16 -39 L13 -36',lit,1.35)
   oval(16,-24,3.3,4.5,witch||plate?low:skin,ink,1.25)
   line('M15 -24 L18 -25 M15 -22 L18 -23','#533431',1)
   if(plate){
    shape('M8 -50 L15 -55 L21 -51 L23 -44 L12 -40Z',steel)
    shape('M8 -50 L15 -55 L21 -51 L15 -46Z','#a9afad',null)
    shape('M15 -46 L21 -51 L23 -44 L12 -40Z','#4d5b68',null)
    line('M11 -44 L20 -47 M12 -42 L20 -45',metal,.9)
    shape('M11 -43 L21 -46 L22 -41 L13 -38Z',steel,ink,1.2)
   }
   g.restore()
  }
  if(back){
   shape('M-15 -49 Q0 -59 15 -49 L17 -10 L11 -12 L8 -9 L0 -10 L-12 -7 L-18 -12Z',coat)
   line('M-16 -14 Q0 -10 15 -14 M-6 -42 Q0 -35 6 -42 L0 -29Z',trim,1.3)
   line('M-8 -44 L-13 -18 M8 -37 L14 -14 M-3 -26 L-5 -12',low,2.1)
  }
  if(plate&&name!=='Porter'){
   g.save()
   g.translate(17,-24);g.rotate(.25+thrust*1.72)
   shape('M-2 -5 L-3 -26 L0 -38 L3 -26 L2 -5Z',wash(-3,0,3,0,'#fff6d6','#a2afaf','#414e55'))
   line('M0 -32 L0 -7','#d9cfb5',.95)
   shape('M-7 -8 L6 -8 L7 -5 L-7 -5Z',bronze,ink,1)
   line('M-5 -7 L5 -7',metal,1)
   g.restore()
   if(!back){
    shape('M-24 -41 L-15 -44 L-6 -41 L-7 -26 L-15 -18 L-23 -26Z',wash(-23,-42,-6,-22,lit,low),ink,2)
    line('M-22 -39 L-15 -42 L-8 -39 L-9 -28 L-15 -21 L-21 -28Z',trim)
    shape('M-19 -34 L-15 -40 L-12 -35 L-15 -25Z',trim,ink,.9)
   }
  }else   if(elder||fen||witch){
   const s=wind?1:0
   shape('M15 12 L18 -46 Q10 -59 19 -65 Q30 -67 26 -56 L23 -57 Q25 -64 19 -61 Q15 -59 21 -48 L18 12Z',wash(14,-38,21,-37,'#c5803f','#7c4228','#431f24'),ink,1.7)
   line('M16 10 L19 -42 M17 -51 Q10 -63 22 -64','#c59863',1.25)
   line('M17 -42 L21 -41 M17 -40 L21 -39 M16 -14 L19 -13',trim,1.6)
   oval(21,-56+s,2.7,3.5,trim,ink)
   oval(20,-57+s,1,1.5,'#fffcd3')
   oval(16,-24,3,3.5,witch?mid:'#b9805a',ink)
  }else if(scholar||nun||fox){
   shape('M10 -39 L21 -36 L19 -23 L8 -27Z','#ead29c','#47202a',2)
   line('M11 -35 L18 -33 M11 -32 L17 -30 M10 -29 L14 -28','#906349')
  }else if(smith||kit){
   shape('M16 -28 L19 -48 L23 -48 L19 -28Z',leather)
   shape('M12 -50 L25 -48 L29 -44 L22 -45 L21 -41 L11 -43Z',wash(13,-51,18,-43,'#fffde7','#8193a1','#373043'))
  }else{
   shape('M-16 -27 L-20 -19 L-12 -19Z',null,ink)
   shape('M-22 -19 L-10 -19 L-12 -7 L-20 -7Z',wash(-17,-18,-16,-9,'#f4842e','#fff68b','#ff9c36'),ink,2)
   line('M-21 -16 L-11 -16 M-17 -19 L-16 -8',bronze)
  }
  shape('M-6 -61 L6 -61 L7 -50 L-6 -50Z',skin)
  shape('M-9 -56 L-17 -52 L-20 -46 L-12 -47 L-5 -43 L0 -44 L7 -46 L18 -48 L16 -52 L7 -56 Q0 -50 -9 -56Z',wash(-12,-55,10,-42,lit,mid,low))
  line('M-17 -49 L-12 -50 L-4 -46 L2 -46 L15 -50',trim,1)
  line('M-10 -53 L-4 -49 L4 -48 M7 -52 L13 -52',low,1)
  oval(-5,-47,2.6,2.6,metal,ink)
  oval(-5,-47,1.4,1.4,low,bronze)
  g.translate(side?3:0,-63)
  if(plate){
   const iron=wash(-10,-10,9,2,'#a49780','#56616b','#3b424c','#17212c','#4a4c52')
   shape('M-10 -1 Q-10 -13 0 -13 Q10 -13 10 -1 L9 8 L0 12 L-9 8Z',iron)
   line('M-11 -3 L-1 -5 L10 -3',ink,2.5)
   line('M-9 -4 L-1 -6 L9 -4',metal,1)
   if(!back){
    if(side)g.translate(3,0)
    shape('M-8 -2 L0 -1 L8 -2 L7 1 L0 3 L-7 1Z','#0c0d10',ink,1)
    line('M-5 0 L-2 1 M3 1 L6 0','#ec6c39',1.3)
    shape('M-8 2 L0 4 L8 2 L7 9 L0 12 L-7 9Z',iron,ink,1)
    for(let i=-4;i<=4;i+=2)line('M'+i+' 5 l0 3',ink,1)
    line('M0 -11 L0 4','#aa9f86',1.6)
   }
   if(boss){
    shape('M-11 -4 L-13 -16 L-7 -10 L-5 -15 L0 -10 L4 -17 L8 -10 L12 -16 L10 -4 L0 -6Z',wash(-10,-17,9,-5,'#ecdb9a','#876034','#4a2a21'))
    line('M-9 -6 L0 -8 L9 -6',trim,1.3)
   }
   return cv
  }
  g.scale(.49,.58)
  if(hood){
   shape('M-16 12 Q-23 4 -17 -11 Q-13 -22 1 -23 Q16 -22 18 -4 L17 12 Q1 18 -16 12Z',wash(-15,-21,14,9,lit,mid,mid,low))
   line('M-16 -1 Q-13 -21 1 -21',lit,2)
   if(back){
    line('M-12 0 Q-4 5 1 13 L14 0',low,2)
    line('M-10 -2 Q-4 2 1 10',lit,1.1)
    return cv
   }
   shape('M-15 10 Q-16 -9 0 -15 Q16 -9 15 10 Q6 17 -15 10Z',ink,trim,1.35)
  }else{
   if(lady){oval(-3,-17,9,8,strands,ink,2);line('M-10 -14 L5 -14',trim,2)}
   oval(0,-1,16,17,strands,ink,1.7)
  }
  if(side)g.translate(3,0)
  if(!back&&!witch){
   if(!hood){
    for(let sign of [-1,1]){
     g.save();g.scale(sign,1)
     shape(fox?'M10 -4 L24 -8 Q21 2 11 4Z':'M11 -4 Q18 -7 14 2 L10 4Z',skin,ink,1.2)
     oval(13,0,1,1.8,'#9b4439')
     if(kit||smith||lady)oval(13,4,1.5,2,trim,ink)
     g.restore()
    }
   }
   // Broad facial planes sit under the linework, with a narrow bridge and jaw.
   shape('M-12 -3 L-9 -10 L-3 -14 L5 -13 L11 -8 L12 -2 L10 6 L6 11 L0 14 L-7 11 L-11 5Z',skin,ink,1.15)
   shape('M-11 -3 L-4 -8 L-2 0 L-7 5 L-11 3Z','#f6cfaa35',null)
   shape('M-2 -1 L2 -4 L5 4 L1 7 L-4 4Z','#f9d1a24a',null)
   shape('M9 -4 L12 -2 L10 6 L5 10 L1 7 L5 4Z','#4223273a',null)
   shape('M-10 4 L-4 6 L1 10 L0 14 L-7 11Z','#5b323130',null)
   shape('M-11 -4 Q-4 -4 3 -9 Q9 -5 11 0 L11 -10 L-10 -11Z','#60323666',null)
   for(let sign of [-1,1]){
    if(side&&sign===1)continue
    g.save();if(side)g.translate(7,0);g.scale(sign,1)
    shape('M1 -3 L10 -5 L8 0 L2 2Z','#53312ab5',null)
    line('M2 -1 L8 -2',ink,1.55)
    if(!blink){
     line('M3 -.4 L7 -1','#cab195',1)
     oval(5,-.8,.88,.94,ink)
     oval(4.75,-1.2,.31,.24,'#dfcbb1')
    }
    line('M4 2 L9 .4 M8 3 L9 5','#7b4439',.95)
    line('M2 -3 L8 -5 L10 -4',elder?'#b6ab98':shade,2.5)
    if(scholar){oval(6,0,4,3,'#9ae9f328',ink,2);oval(6,0,4,3,null,trim,1)}
    g.restore()
   }
   if(side){g.save();g.translate(6,0)}
   line('M0 -2 L2 4 L-1 5','#784438',1.15)
   line('M-4 8 L0 7 L4 8','#552b2b',1.6)
   if(side)g.restore()
   if(fox&&!side)oval(6,0,4,4,ink,trim)
  }
  if(witch){
   for(let sign of [-1,1]){line('M'+(sign*3)+' 0 l'+(sign*5)+' -1','#d98a58',1.55)}
   line('M-10 6 Q0 11 10 6 L0 13Z',lit,1.5)
   shape('M-4 -12 L0 -16 L4 -12 L0 -7Z',trim)
  }
  if((fen||elder)&&!back){
   if(side){g.save();g.translate(4,0);g.scale(.78,1)}
   const beard=wash(-6,5,4,20,hair,elder?'#c9c9c7':'#81432f',shade)
   shape('M-12 1 Q-6 8 0 5 Q6 8 11 1 L10 12 L7 11 Q5 20 -1 22 L-2 18 L-5 20 L-8 13 L-10 15Z',beard,ink,1.35)
   shape('M0 4 Q6 3 9 9 Q4 9 0 7 Q-4 10 -9 9 Q-6 3 0 4',hair,shade,1)
   line('M-7 11 L-5 15 M-2 10 L-1 17 M5 10 L3 14',hair,1.2)
   oval(.2,4,2.7,1.8,'#dd8155','#a35139',.8)
   if(side)g.restore()
  }
  if(nun||elder){
   shape('M-12 4 L-13 -7 L-4 -13 L2 -13 Q-5 -6 -9 -6Z',hair,shade,1)
   shape('M2 -13 Q14 -9 12 5 L9 -5Z',hair,shade,1)
  }
  if(side&&!back&&!witch){
   shape('M-12 -8 Q-8 -6 -8 1 L-11 7 L-15 3Z',strands,shade,.9)
   oval(-7,1,2.5,3,skin,ink,.8)
  }
  if(!hood){
   if(!back){
    shape('M-14 2 Q-21 -17 -5 -18 L5 -20 L2 -17 Q16 -18 14 -3 L9 -6 L11 -2 Q4 -4 2 -10 Q-4 -3 -10 -3 L-8 -7Z',strands,ink,1.45)
    line('M-14 -7 Q-12 -13 -5 -15 M-9 -7 Q-4 -10 -2 -13 M5 -13 L10 -8',hair,1.6)
   }else line('M-9 -12 Q-14 -2 -9 5 M-5 -9 Q-8 2 0 10 M3 -10 Q0 1 8 7',hair)
   if(smith||lady){
    for(let i=0;i<6;i++)oval(-12+(i%2)*2,1+i*3,3.5,3.3,strands,ink,.9)
    line('M-13 15 L-8 14',trim,2)
   }
   if(fen||scholar||fox){
    const tone=fen?'#97724a':mid
    shape(fen?'M-20 -6 L-2 -23 Q0 -24 3 -22 L21 -6 Q0 -1 -20 -6Z':'M-16 -7 Q-15 -22 3 -22 Q14 -21 19 -13 L12 -15 L16 -7Z',wash(-12,-21,13,-7,fen?'#c6aa73':lit,tone,fen?'#854328':low))
    line('M-15 -8 Q1 -5 15 -8',trim,1.7)
    if(fen)for(let i=-12;i<=12;i+=4)line('M0 -21 L'+i+' -8','#8e512577',1)
    if(scholar)shape('M-10 -10 Q-20 -16 -15 -24 Q-9 -21 -10 -10Z','#ffeabc')
   }
  }
  return cv
 }
 // Companions use the same half-unit art grid and heel pivot as human travellers.
 function companion(name,side,back,step,bob,wind,swing,flip,close=false,blink=false){
  const cv=surface(name,close)
  const c=cv.getContext('2d'),brown=name==='GateCat',cat=name==='Mystery'||brown,bear=name==='Dobby',pup=name==='Bilbo',french=name==='Cokie'
  c.lineJoin=c.lineCap='round'
  const ink='#14131c',white='#eee7d6',glint='#ddd1b3'
  function paint(p,f,s=ink,w=1.8){
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
  }
  const path=(d,...args)=>paint(new Path2D(d),...args)
  const line=(d,s=ink,w=1.25)=>path(d,null,s,w)
  function oval(x,y,a,b,f,s=null,w){
   let p=new Path2D();p.ellipse(x,y,a,b,0,0,2*Math.PI);paint(p,f,s,w)
  }
  function shade(x,y,u,v,...colors){
   const g=c.createLinearGradient(x,y,u,v)
   colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
   return g
  }
  const dark='#121222',cool='#45465b',warm='#dfb17c',cocoa='#c99066'
  const coat=(y)=>brown?shade(-13,y-16,5,y+16,'#b58960','#89603e','#583822','#38221d'):french?shade(-10,y-11,9,y+18,'#ffda9c','#ce8c52','#90482c','#462220'):pup?shade(-12,y-13,9,y+17,'#fffdf5','#fffbed','#d0c2bc','#938898'):shade(-13,y-16,5,y+16,'#5a596a','#292b3e','#141626','#0e0c18')
  const caramel=y=>shade(-13,y-10,2,y+14,'#ffe4b9','#dfac75','#ae7050')
  const bone=shade(0,0,0,12,white,'#e1d9d6')
  const irises=shade(0,-5,0,6,'#393025',cat?'#84935b':'#90643b',cat?'#b7bf82':'#c3975b')
  const w=cat?13:bear?26:17,h=cat?12:bear?19:15
  const base=-h-(cat?11:bear?7:9)+bob
  oval(0,-1,w+4,4,'#14112538')
  function tail(){
   c.save();c.translate(side?-w+2:back?0:-w+4,base+2)
   c.rotate(wind?(cat?.15:.27):-.19)
   if(french)oval(0,0,6,6,coat(-9),ink,2)
   else if(cat){
    const curve='M0 1 C-24 6 -32 -8 -26 -26 Q-24 -35 -31 -37'
    line(curve,ink,13);line(curve,brown?'#64432c':'#242436',10)
    line('M-22 1 Q-37 -8 -27 -30',brown?'#9c734f':'#6e6982',1.35)
   }else if(bear){
    path('M2 4 Q-15 4 -13 -11 L-10 -8 Q-8 -20 4 -11 Q10 -5 2 4',coat(-7))
   }else{
    line('M2 1 Q-14 -2 -17 -18',ink,7)
    line('M2 1 Q-14 -2 -17 -18',white,3.9)
   }
   c.restore()
  }
  if(pup)c.scale(.94,1)
  if(brown)c.scale(.7,.71)
  if(french&&!close)c.scale(.81,.79)
  if(!back&&!close)tail()
  function leg(i,far){
   let stride=i*(far?-step:step)
   let x=side?i*(w-5)+stride*4+(far?-3:2):i*(w*.56+(far?4:0))
   let y=(far?-5:0)-Math.max(0,stride*4)
   c.save();c.translate(x,y)
   if(!side)c.scale(i,1)
   const size=cat?.63:bear?1.08:.8
   c.scale(size,1)
   path('M-7 -23 L1 -28 L7 -20 L4 -8 L8 -4 L7 -1 L2 1 L-5 0 L-7 -4 L-5 -8Z',far?(pup?'#a59796':brown?'#513423':dark):brown?coat(-10):shade(-6,-18,6,-4,...(pup?['#e3cbb3','#f6ede1','#af9991']:['#464045','#211f28','#100f14'])),ink,1.2)
   if(cat||pup)path('M-5 -6 L0 -9 L4 -7 L8 -4 L7 -1 L2 1 L-5 0 L-7 -3Z',brown?'#785234':bone,ink,.8)
   else path('M-6 -13 L0 -10 L-1 -15 L6 -10 L6 -4 Q0 -9 -6 -6Z','#36374a',null)
   line('M1 -1 L1 -3 M5 -1 L4 -3',bear?'#887969':'#907977')
   c.restore()
  }
  for(let i of [-1,1])leg(i,true)
  c.save();c.translate(0,base);c.scale(w+(side?(pup?9:5):0),h)
  const body=brown?shade(-.4,-.8,.6,.75,'#a57956','#785131','#442a22'):french?shade(-.4,-.8,.6,.75,'#d2a373','#976342','#4c2b28'):pup?shade(-.4,-.8,.6,.75,'#f4eddf','#d2c4b6','#827781'):shade(-.4,-.8,.6,.75,'#54515e','#30313e','#15141c')
  path('M-1 -.08 L-.71 -.7 L-.16 -1 L.59 -.76 L.99 -.19 L.86 .59 L.46 .86 L-.42 .98 L-.84 .58Z',body,null)
  path('M-.71 -.7 L-.16 -1 L.59 -.76 L.24 -.24 L-.3 -.31Z',pup?'#fff5df65':'#b2acbc38',null)
  path('M-.3 -.31 L.24 -.24 L.46 .86 L-.42 .98 L-.84 .58Z',pup?'#806b6136':'#080a163c',null)
  path('M.59 -.76 L.99 -.19 L.86 .59 L.46 .86 L.24 -.24Z',pup?'#ab958344':'#04050d55',null)
  c.restore()
  if(pup){
   c.save();c.translate(side?-4:0,base)
   path('M-16 -9 L-10 -15 L-3 -13 L1 -6 L-1 1 L-8 5 L-15 0Z',caramel(0),null)
   path('M2 -11 L7 -14 L10 -9 L6 -5 L1 -7Z',warm,null)
   path('M9 -1 L15 -3 L16 3 L12 7 L7 4Z',cocoa,null)
   c.restore()
  }
  for(let i of [-1,1])leg(i,false)
  if(back)tail()
  const headX=(side?w-1:0)+Math.round(4*Math.sin(swing*Math.PI/10))
  const headY=(cat?-41:bear?-50:-43)+bob*2+(side?3:0)
  c.translate(headX,headY)
  if(cat){
   for(let i of [-1,1]){
     c.save();c.scale(i,1)
     path('M0 4L13 1Q17 11 22 12L16 13L21 20L15 17L15 26L9 22L5 29L0 26Z',coat(17))
     line('M6 12Q15 16 16 18M13 9L17 11 M5 16L10 20','#625868',1.1)
     c.restore()
    }
   if(!brown){
    line('M-8 15 Q1 24 9 14','#eac35a',1.35)
    if(!back)path('M2 19 A4 4 0 1 0 5 24 Q-2 25 2 19Z','#ffdc71',ink,1)
   }
  }else if(bear){
   path('M-22 7 Q0 17 22 7 L21 20 Q9 25 -1 34 L-21 20Z',shade(-12,14,4,30,'#ce5936','#852219','#470d16'))
   line('M-19 18 Q-11 20 0 31 L14 22','#fe8e63',1.15)
   path(wind?'M-16 15 L-35 17 L-30 21 L-33 25 L-15 19Z':'M-16 15 L-30 19 L-26 22 L-29 28 L-15 19Z','#962921')
  }else{
   path('M-17 7 Q0 13 16 8 L16 16 Q0 22 -16 16Z',french?'#921f25':'#1d4c48')
   line('M-14 13 Q-3 17 14 13','#bb8648',2)
   if(!back)oval(0,19,3,3.5,'#ffc457',ink,1)
  }
  c.rotate((wind?1:-1)*(pup?.023:cat?.018:.012))
  c.scale(cat?.92:bear?.94:side?.84:.91,cat?.98:side&&!bear?.93:1)
  for(let i of [-1,1]){
   c.save();c.scale(i,1)
   if(bear){
    c.rotate(wind?.033:-.034)
    path('M9 -15 L20 -21 L26 -16 L30 -6 L32 6 L27 12 L22 13 L15 -5Z',coat(0),ink,1.45)
    line('M13 -17Q24 -20 28 -5L32 4 M25 -8L24 6','#716570',1.35)
   }else if(cat){
    path('M3 -11 L15 -22 L16 -13 L13 0Z',coat(-8),ink,1.25)
    path('M7 -9 L14 -18 L12 -5Z','#735b64',null)
   }else if(french){
    path('M5 -11 L11 -24 L17 -28 L21 -23 L20 -15 L17 -7 L14 -3Z',coat(-14),ink,1.4)
    path('M11 -11 L16 -23 L18 -19 L15 -8Z','#895c4c',null)
   }else{
    c.rotate(wind?.09:0)
    path('M8 -12 L15 -19 L22 -16 L25 -9 L19 -8 L17 -3 L11 -6Z',i===flip?caramel(-12):coat(-12),ink,1.2)
    path('M13 -9 L16 -15 L21 -13 L17 -11 L16 -7Z','#a37a73','#673c44',.65)
   }
   c.restore()
  }
  if(bear){
   path('M-22 -4 Q-22 -19 -10 -19 L-14 -22 L-3 -21 L-5 -25 L4 -21 L9 -23 L8 -20 Q20 -19 22 -5 L27 1 L23 1 L29 10 L24 8 L26 15 L19 12 L17 18 L11 16 L7 20 L-9 19 L-15 16 L-19 18 L-20 13 L-26 16 L-24 10 L-29 11 L-23 2 L-27 2Z',coat(-1))
   for(let i of [-1,1]){
    c.save();c.scale(i,1)
    path('M14 -14Q22 -12 23 4L26 11Q22 19 17 10L14 -1Z',shade(16,-8,24,16,'#171624','#494050','#161420'),ink,1.25)
    line('M11 -17 Q18 -15 20 -8 M19 3 L22 7 M13 8 L15 12','#706875',1.25)
    c.restore()
   }
   line('M-16 -13 Q-13 -17 -5 -17 L-8 -20 L2 -17','#888599',1.45)
  }else if(cat){
   path('M-17 -1 L-13 -10 L-6 -14 L2 -15 L11 -11 L16 -4 L17 2 L13 7 L6 11 L0 14 L-8 11 L-14 7Z',coat(0),ink,1.2)
   path('M-13 -10 L-6 -14 L2 -15 L-1 -7 L-9 -3 L-17 -1Z',brown?'#c99c6985':'#9495a985',null)
   path('M-9 -3 L-1 -7 L2 -1 L-5 4Z',brown?'#91604086':'#5d627686',null)
   path('M2 -1 L8 -4 L4 5 L0 14 L-5 4Z',brown?'#a8755042':'#9aa0ab42',null)
   path('M2 -15 L11 -11 L16 -4 L8 -4 L-1 -7Z',brown?'#d19f6a48':'#92909848',null)
   path('M-17 -1 L-9 -3 L-5 4 L0 14 L-8 11 L-14 7Z',brown?'#81593570':'#68687570',null)
   path('M8 -4 L16 -4 L17 2 L13 7 L6 11 L4 5Z',brown?'#40251b87':'#17192287',null)
  }else{
   path('M-19 -2 L-16 -11 L-8 -16 L5 -16 L14 -13 L19 -5 L20 4 L15 11 L7 15 L-8 15 L-17 10 L-21 5Z',coat(-3),ink,1.35)
   if(french){path('M-15 -6 Q0 1 15 -6 L15 10 Q0 23 -15 10Z','#493030',null)}
   c.save();c.scale(-flip,1)
   if(!french)path(side?'M-18 -2 Q-19 -18 -7 -16 Q2 -15 -1 -10 C3 -7 7 1 1 5 Q-8 7 -18 -2Z':'M-18 -2 Q-19 -18 -7 -16 Q0 -15 -3 -9 C-5 -5 0 1 -8 5 C-13 9 -20 4 -18 -2Z',caramel(-4),null)
   c.restore()
   path('M-16 -11 L-8 -16 L5 -16 L0 -8 L-10 -3 L-19 -2Z',pup?'#fffbed8c':'#edc3915e',null)
   path('M0 -8 L5 -16 L14 -13 L19 -5 L10 -3Z',pup?'#bbae9d55':'#57332939',null)
   path('M-19 -2 L-10 -3 L-6 5 L-8 15 L-17 10 L-21 5Z',pup?'#a68d7b44':'#693f3a48',null)
   path('M10 -3 L19 -5 L20 4 L15 11 L7 15 L6 5Z',pup?'#93837e49':'#39232d55',null)
  }
  if(bear){
   path('M-20 -9 L-12 -19 L4 -21 L1 -10 L-8 -5 L-25 4Z','#91828a43',null)
   path('M4 -21 L17 -17 L24 -7 L16 -3 L1 -10Z','#88798639',null)
   path('M-25 4 L-8 -5 L-5 7 L0 16 L-17 14Z','#69636d50',null)
  }
  if(back)return cv
  if(side)c.translate(cat?6:bear?11:8,0)
  const eyeX=cat?6:bear?10:8
  for(let i of [-1,1]){
   if(side&&i===1)continue
   c.save();c.scale(i,1);c.translate(eyeX,-2);if(!cat)c.scale(.9,.84)
   if(blink){line('M-4 -1Q0 1 4 -1',ink,1.8);c.restore();continue}
   if(cat){
    path('M-4 0 L-2 -2 L3 -2.8 L4.5 -.7 L1 1.8 L-2 2Z',irises,ink,1)
    path('M.25 -2 L1.05 -.4 L.25 1.65 L-.4 0Z',ink,null)
    line('M-4 -.2 L-2 -2 L3 -2.8',ink,.85)
   }else{
    path('M-3.7 .25 L-2.5 -1.45 L1.2 -2.05 L3.3 -.8 L2.35 1.3 L-1.9 1.5Z',ink,null)
    oval(.15,-.05,1.56,1.42,irises)
    oval(.18,-.17,.84,1.1,ink)
    line(bear?'M-4 -4 L-.6 -5.4 L4 -4.5':'M-3 -4 L.5 -5.1 L3.6 -4.1',bear?'#807779':'#795c47',1)
   }
   oval(cat?-.8:-.35,-.82,.46,.36,glint)
   c.restore()
  }
  if(side)c.translate(cat?3:bear?8:4,0)
  if(bear)c.translate(0,2)
  if(cat){
   path('M-5 4 L-2 2 L0 5 L2 2 L5 4 L3 7 L0 8 L-3 7Z',bone,null)
   path('M-2.6 2 Q0 .5 2.6 2 L0 5Z',white,ink,.7)
   line('M0 5 L0 7','#775965',.85)
   for(let i of [-1,1]){
    c.save();c.scale(i,1)
    line('M4 5 L18 3 M4 6 L17 8 M5 7 L13 11','#f9ebcba0',.8)
    c.restore()
   }
  }else{
   path('M-10 5 L0 7 L10 5 L7 10 L0 12 L-7 10Z',ink,null)
   for(let i of [-1,1]){
    c.save();c.scale(i,1)
    const muzzleWidth=bear?13:11
    path('M0 2 L7 2 L'+muzzleWidth+' 6 L8 10 L2 9Z',french?'#43363a':bear?'#62585d':bone,ink,.7)
    path('M7 2 L'+muzzleWidth+' 6 L8 10 L4 9Z',french?'#2b232c':bear?'#453d48':'#aaa09578',null)
    c.restore()
   }
   if(bear)c.scale(1.14,1.12)
   path('M-6 2 L-3 0 L3 0 L6 2 L4 5 L0 7 L-4 5Z',shade(0,0,0,6,'#494750','#121018'),ink,1.1)
   path('M-3 1 L1 1 L3 2 L-2 2.4Z','#8e858a',null)
   oval(-3.2,3.6,1.3,1,'#080611');oval(3.2,3.6,1.3,1,'#080611')
   line('M0 7 L0 9')
  }
  return cv
 }
 const pets=new Set(['Dobby','Mystery','Bilbo','Cokie','GateCat'])
 function make(name,side,back,step,bob,wind,swing,flip){
 if(pets.has(name))return companion(name,side,back,step,bob,wind,swing,flip)
 if(costumes[name])return miniature(name,side,back,step,bob,wind,swing)
 const w=80,cv=document.createElement('canvas');cv.width=cv.height=w
 const cc=cv.getContext('2d'),pixels=Array(w*w),pal=palettes[name]
 // Quantize local coordinates before turning them into flat array offsets.
 // A fractional row would otherwise wrap the body into a different column.
 function rect(x,y,width,height,key){
  const left=Math.max(0,Math.round(x)+40)
  const right=Math.min(w,Math.round(x)+40+width)
  const top=Math.round(y)+52
  if(right<=left)return
  for(let row=Math.max(0,top);row<Math.min(w,top+height);row++){
   pixels.fill(key,row*w+left,row*w+right)
  }
 }
 function art(x,y,rows){
  const left=Math.round(x)+40
  let row=Math.round(y)+52
  for(const line of rows.split('/')){
   if(row>=0&&row<w){
    for(let i=Math.max(0,-left);i<Math.min(line.length,w-left);i++){
     if(pal[line[i]])pixels[row*w+left+i]=line[i]
    }
   }
   row++
  }
 }
 function ln(x,y,u,v,key,size=1){
 let dist=Math.max(Math.abs(x-u),Math.abs(y-v),1)
 for(let i=0;i<=dist;i++)rect(Math.round(x+(u-x)*i/dist),Math.round(y+(v-y)*i/dist),size,size,key)
 }
 const hero=name==='Hero',knight=name==='Knight',boss=name==='Warden',grim=name==='Scribe'||name==='Mystery',wizard=name==='Granden'
 const bite=swing?Math.round(3*Math.sin(swing*Math.PI/9)):0
 if(name==='Hare'){
 const leap=step?bob*2:0,ear=wind?1:0
 art(-7,leap-8,'w..EEE/iwEDDDDD/uuDDCDDDD/.DDCCCDDD/.DCBCCDEE/.CCCCCEEE/..BBttEE/..DDE.EE')
 art(0,leap-11,'..EDDD/.EDDCDD/DDDC#DDE/DDDC#Diu/.DCEEii/..EEuu')
 art(-2+ear,leap-17,wind?'D..D/DC.DD/DfCDD/.DCfD/.DCfD/..DCD/..CDC':'.D..D/.DC.DD/.DfCDD/.DfCfD/..DCfD/..DCCD/...CDC')
 if(step){art(-7,leap-2,'DDC/EE');art(4,leap-2,'DE/.EE')}
 }else if(name==='Hen'){
 const peck=bob&&wind&&!step
 art(-3,-3,'y...y/y...y/og..og')
 art(-7,-10+bob,'E/EED..EEE/.DEDDEEEEE/.DEEEEEEEDD/..DEEDDEEED/..DDDDEEEDD/...DDDEEDD/....CCCCC')
 art(0+(peck?3:1),-14+bob+(peck?6:0),'..F.F/.FFFFF/.RRRRR/.EEEEE/.EEE#Eg/.DEE#gy/.DEEEy/..DDRF/....r')
 if(step)rect(step*2,-3,2,2,'g')
 }else if(name==='Wisp'){
 const y=-18+bob*2
 art(-8,y,'.........D/...E....DD/...DC..EDD...D/...DDCDDDD..DD/..DDDEEDDDDDD./..DDEEEEEDDD../.DDEEEEEEEEDD./CDEEABEEABEEDC/CDEEAAEEAAEEDC/CDDEAAEEAAEDDC/.CDEEEEEEEDDC/..CDDEEEEDDC/...CDDDDDDC/....CCDDDC/.....CCDDC/.......CDC/........DC/.......C')
 rect(-9,y+2,1,2,'D');rect(wind?7:9,y+11,1,2,'E')
 }else if(['Dobby','Bilbo','Cokie','Hound'].includes(name)){
 const retriever=name==='Bilbo',dog=name==='Cokie',wolf=name==='Hound'
 const height=retriever?1:dog?0:2
 const Y=-14-height+bob
 for(const [i,x] of [-9,-5,2,6].entries()){
 let foot=step*(i%2?1:-1)
 let fx=x+(side?foot*2:0)
 rect(fx,-7-height,4,6+height-Math.max(0,foot),'B')
 art(fx,-4-Math.max(0,foot),'BCCB/BDDC/CAAA/BAAA')
 }
 if(!back)art(-15,Y+(wind?1:-1),retriever?'....DDD/...DEDD/..DDEDC/.DDEDC/.DEEDC/DEEDC/DDDC/CDB/CB':'.CC/.DED/..CDC/..BCCC/...BCCB')
 art(-10,Y,'....DDDDDDDDDD/...DDEEEEDDDDDC/..DDDDDDCCCCCCCB/.DCCCCCCCCCCCCCBB/DCCCCCCCCCCDBCCCB/DCCCCCCCCCBDBCCCCB/CCCBCCCCCCBDBCCCCB/BCCBBCCCCCBBCCBCCB/BCCCBCCCCBBBCCBBBB/.BBCBBBBBBBBBBBBB/..BBABBBBBBBBBBA/....AAAAAAAAA')
 if(retriever)art(-11,Y+(wind?-1:1),'DDD/EEED/DEEDC/.DEDDC/..DDDCB')
 const X=(side?6:1)+bite,YH=Y-(retriever?10:dog?7:9)
 if(!back){
 art(X-6,YH+12,'rFFFFFFRRRRr/rRRRRRRRRrrr/.rrrrrggyr/.....ygwg/......gy')
 }
 if(retriever){
 art(X-11,YH-1,'..DDDD........DDDD/.DDEEDC......CDEEDC/DDDDDDCC....CCDDDDDC')
 }else if(wolf||dog){
 art(X-8,YH-3,'D.............C/DC...........CC/DCC.........CCC/CBCB.......CCBC/CBpBB.....CBpBB/CBqpCB...CBpqBC/CBqpBBCCCCBBqBC')
 }else{
 art(X-10,YH-1,'.DDDD.........DDDD/DDEEDC.......CDEEDC/DEtqDC.......CDqtDC/DCqpBC.......CBpqDC/CBCBBC.......CBBCBC/.BCCB.........BCCB')
 }
 art(X-8,YH,'.....DDDDDD/....DEEEEDDD/...DDDDDDDDDC/..DDDDDDDDCCCC/.DDDDCCCCCCCCCC/.DCCCCCCCCCCCCB/DCCCBCCCCCCCCCCB/DCCBBCCCCCCCCCCB/CCCBBCCCCCCCCCCB/BCCBCCCCCCCCCCCB/BCCCCCCCCCCCCCBB/.BCCCCCCCCCCCBB/.BBCCCCCCCCBBB/...BBBBBBBBB/.....AAAAA')
 if(!back){
 let face=X+(side?2:0)
 if(name==='Dobby'){
 art(X-10,YH+6,'DDC/DDCB/CDCB/CBCB/CBBCB/CBBCBB/BBBCBCB/..BBB')
 art(X+6,YH+6,'CCDB/CCDB/CCDB/CBCB/CBBCB/BBBCB/BCBB/B')
 }
 art(face-6,YH+5,wolf?'BBBA.....AAA/AFFABB..BAFA/AAZAB...AZAA/BAAAB...BAAB/..BBBAAAAAB/...BBA##AA/...BwA##wB/....wAAAw':'DDDD....DDDD/..##....##../..w#.EE.#w../..##iwwi##../..iwwwwwii../.iww####wwi/.iuwz##zwwi/..uuiziiuu/....iuuu')
 if(dog){
 art(face-1,YH+12,'pRRp/.FF/.FR')
 art(X-8,YH-3,'.....jvmmvj/...jvvmmvvvj/.jvvvmmmmvvvj/jvvvmmmmvvvjjj/jvvvvvvvjjjjjj/.jjjjjjjjjjjj/..rrrrrrrrrr')
 }
 if(wolf)art(X-7,YH,'...F..C/...RF...DC/....R...CDC/..CCRR..BCD')
 }
 if(retriever){
   art(X-11,YH+1,'..DDDD/.DDEEDC/DDDDDC/DDDDCC/DDDDCB/DCDDCB/DCDDCB/DCCDCB/CCCCB/BCCCB/BCCB/.BB')
   art(X+6,YH+1,'DDDD/DDEDC/DDDCCB/CDDDCB/CDDCCB/CCCDCB/BCCDCB/BCCDCB/.BCCCB/.BCCB/..BB')
   if(!back){art(X-1,YH+12,'pRRp/.FF/.FR');art(X-1,YH,'EE/EE/ED/DD')}
 }
 if(back)art(-4,Y+4,'..DDDD/.DEEEED/DEEDDDDC/DDDCCCCB/CCCBBCB/.BBBBB')
 }else{
 const y=bob+Math.round(bite/2)
 // Boots and separate trouser folds.
 for(let i of [-1,1]){
 let leg=i*step, x=i*(side?2:3)-2+(side?leg*3:0),fy=-5-Math.max(0,leg*2)
 ln(i*3-2,-9,x,fy,'j',4)
 art(x,fy,back?'dhtt/tddt/tttt/zzzz/####':'hbbdt/ttdt/tddt./tdhdt/zzzzz')
 }
 // Cape silhouette, lining and shoulder folds.
 art(-9,y-18,'.....CCCCCCCC/....CDDDDDDDCC/...CDCCCCCCCCCB/..CDCCBCBBCCCCB/..CCBBBCBABBCCC/.BCCAABCBAABBCBB/.BCCABBCBAABBCCB/.BCCABBCBAABBCCB/BCCAABBCBAAABBCCB/BCCAABBCBAAABBCCB/BCBAABBCBAAABBCCB/BBBAABBCBAAABBBCCB/BAAAABBBBAAABABBB/BA..BAABA...A..AB/A....A..........A')
 if(hero&&step)art(-11,y-11,'..BB/..BCB/.BCCB/BCCBA/CBBA/BBA/AA')
 if(!back){
 art(-5,y-17,'BDDDDCCCCC/BCDDCCCCCB/BCjjCvvCCB/ACvvlvjjCA/ABjllvjjBA/ABvlvjjjBA/ABlvjjjjBA/ttdtttttdt/dddhggdhdt/ttttyytttt/BCBCCCBBBA/BBAABBAAAB')
 art(-5,y-16,'td/.th/..th/...th/....th/.....th/......th/.......td')
 }else{art(-5,y-15,'CCCDCCCCB/CDCDCCBCB/CCBDCCBCB/CCBDCCBCB/CCBDCCBCC/CBBDCCBBC/CBBDCCBBC/CBBDCCBBC/CBBDCCBBC/BBBCBBBBB')}
 if(grim||wizard||name==='Ada'||name==='Randios')art(-6,y-12,'BBDCDCCCCCBB/BBDCDCCCCCBB/BCBCDCCBCCCB/BCBCDCCBCCCB/BCBCDCCBCCCB/BCBCDCCBCCCB/BCBCDCCBBCCB/BCBCDCCBBCCB/Bgyyyyyyyyyg/BBAAAAAAAABB')
 if(wizard||grim||name==='Nodles'){
 ln(-12,-22+y,-12,-1,'t',2);ln(-10,-22+y,-12,-2,'h')
 art(-15,y-30,wizard?'...gwy/..gwwgy/.yg..og/.g...gy/.gyyggo/..yggt/...dt':'...gy/..gkky/.ygwwg/.ygkag/..yago/..ogy/...dt')
 }
 for(let i of [-1,1]){
 let x=i*7-2,fy=y-9+(side&&step?i*step:0)
 if(i===1)x+=bite
 art(x,y-16,'BCCCB/CDDDC/DDEDC/CDDCB/CCBBA/BBBAA/ABBA')
 art(x,fy,'thht/tdtt/sffs/ssft/ptt')
 }
 if(name==='Ada')art(-12,y-10,'...ttt/..t..t/.oyyyyo/..ouug/..gwig/..gwig/..gygg/.otttto')
 if(name==='Fen'){
 ln(-10,y-24,-11,-1,'d',2);ln(-10,y-24,-11,-1,'b')
 art(-12,y-31,'.hbbh/hbbbhd/hbbhdd/hbbhdd/hbbhdd/hbbhdd/.hbbd/..hd')
 }
 if(name==='Kit')art(5,y-11,'FFFF/RRRRR/....FR/.....R/....R')
 if(name==='Randios')art(-10,y-11,'ttttt/twwut/tuuut/tuuut/ttttt')
 if(hero){
 let sx=9+bite,sy=y-6
 if(swing){
 let an=-2.2+3.7*swing/9,dx=Math.cos(an),dy=Math.sin(an)
 let ux=Math.round(sx+13*dx),uy=Math.round(sy+13*dy)
 ln(sx,sy,ux,uy,'m',2);ln(sx,sy,ux,uy,'w')
 ln(sx-Math.round(dy*2),sy+Math.round(dx*2),sx+Math.round(dy*2),sy-Math.round(dx*2),'g')
 }else art(sx-1,sy-9,'...w/..wl/..wl/..wm/.wlm/.wlm/.wm/.wm/ygwy/.tt/.ty')
 }
 if(knight||boss){
 ln(10+bite,y-20,10+bite,-4,'v',2)
 art(8+bite,y-25,'..w/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/.mwl/gywgy/.tgt')
 art(-11,y-15,'...gg/...gg/.ggDDgg/gDDDDCCg/gDDCDCCg/gCCggCCg/gCggggCg/yCggggCy/oyCggCyo/.oyCCyo/..oyyo/...oo')
 }
 if(hero){
 let tail=wind?-1:1
 art(-12,y-18+tail,'RR...RRRRR/.FRRRRFFRR/..RFFRRRrr/.RRRrrr/rrr')
 art(-8,y-20,'RRRFFFFFFFFFFFFR/RFFFFFFFZZZFFRRR/rRRRFFFFFFRRRRr/.rRRRRRRRRRRrr/..rrrRRRRRrrr/....rrrrrr')
 }else art(-7,y-19,'CDDDDDDDDDDDCC/BCCCCCCCCCCCCC/ABBBBBBBBBBBBA/.....yggo/......gy')
 const X=(side?1:0)+Math.floor(bite/2),Y=y-32
 art(X-8,Y,'.....ttttttt/...ttddddddtt/..tddddddddddt/.tddddddddddddt/.tddddddddddddt/tddddddddddddddt/tddddddddddddddt/tddddddddddddddt/tddddddddddddddt/tddddddddddddddt/.tddddddddddddd/.tddddddddddddt/..ttddddddddtt/....tttttttt')
 if(!back&&!grim&&!knight&&!boss){
 let face=X+(side?2:0)
 art(face-7,Y+5,'..ssssssssss/.ssffffffffff/.sffuuuuuuuuf/ssffuuuuuuuuff/ssffuuuuuuuuff/ssffuuuuuuuuff/.sffuuuuuuuuf/..sffuuuufff/...ssfffffs/.....ssss')
 art(face-5,Y+8,side?'......tttt/.......##/.......#w/.......##/.......ff':'ttt....ttt/.##....##/.#w....#w/.##....##/.ff....ff')
 if(hero){
 if(swing)art(face-4,Y+8,'tt....tt/.t....t')
 if(!side)art(X+6,Y+8,'...u/..uu/.ufu/ffs/ss')
 art(X-11,Y+8,'u/uu/ufu/.fsf/..ss')
 }
 }
 if(name==='Ada'){
 art(X-8,Y-5,'.....dhhhd/....dhbbhhd/....qhhhdhd/.....qdqdd/...ggggggggg/..bhhhhhhddhd/.hbdddhhhhddhd/hbhhdhhdhdhddhd/hhhhdhddhddhdhdd/dhhdhddtdddhddtd/ddhdhdt..tddhddd/dhdhdt....ttdhdd/dhdd........tddd/dhd..........tdd/dtd..........tdd/dtd...........td/g..............g')
 if(back)art(X-7,Y+6,'hdhhdhdhhdhdhd/dhddhdhddhdhdd/hdhhdhhddhdhdh/dhddhddhhdhdhd/hddhdhhdhdhdhd/dhdhdhhddhdhdh/tddddddddddddt/..tttttttttt')
 }else if(name==='Kit'){
 art(X-9,Y-3,'....F...F..F/.....FF.FFFFR/...FFFFFFFRRRR/..RRFFFRRRrrrRr/.FRRFRRRrrrRRRRr/.RRRRrrrRRRRFFRRr/RRRrrrRRRRFFFRRRrr/rrrRRRRFFFRRRRrrrj/RRRRFFFRRRRrrrrjjj/RRRRRRRRRrrr..jjjv/RRRRRRrrr......jjj/RRRRrr.........jjj/rrr.............jj/rr..............jg/r................g')
 if(back)art(X-7,Y+6,'RRRrrrrrrrjjjj/rrrrrrrjjjjjjj/rrrjjjjjjjjjjj/jjjjjjjjjjjjjj/jjjjjjjjjjjjjj/jjjjjjjjjjjjjj/jjjjjjjjjjjjjj')
 }else if(name==='Fen'){
 art(X-11,Y-2,'.........bgb/........bhbbh/.......bbhgghh/.....hbbhbbhbhhh/....bhbbhgbbhhbhh/...hbbbhbhhbhhbhhh/..hbbbgbbhhbhhbhhhh/.bbbgbbhbhhbhhbhhbhh/gggggggggbbbbbbbbbbbbh/hhddhddhddhddhddhddhdd')
 if(!back)art(X-7,Y+11,'td...........dt/dhd..thhht..dhd/tdhhdhhhhhhdhd/tddhhhttthhhdd/..tdhhhhdhhd/....tdhhdhd/......tdhd')
 }else if(name==='Randios'){
 art(X-9,Y-3,'........w/......EwwwE/....DEEEwEEDD/...DEEEEEEEDDC/..DEDDDDDDDDDDC/.DEDDDDDDCCCCCCC/.DDDDDDCCCBBBBBC/CDDDlllwwwwwllBCD/CDDlllwwwlllmlBCD/CBDllwwlllmm.mlBC/CBDlmllmm...mlmBC/CBllm.......lmmBC/CBll........lmmBC/CBml........lmmBC/CBml........lmlBC/CBmm........mmlBC/CBmm.........mmBC/CBg..........gBBC')
 if(back)art(X-6,Y+4,'DDDDDDCCCCCC/DDDDDDCCCCCC/DDDDDDCCCCCC/DDDDDDCCCCCC/CDDDDCCCCCCC/CCCCCCCCCCCC/CCCCCCCCCCCC/CCCCCCCCCCCC/BBBBBBBBBBBB/BBBBBBBBBBBB')
 }else if(hero||name==='Izzy'||name==='Sprinks'){
 const hair=back?'...tdhhhht/...dhbbhhdtt/.tdhhhhhhdhddt/tdhhhddhhhhdddt/.dhhdddhdhhdddt/dhhdddddhdhhdddt/dhddhdddhdhddddd/dddhddhdhdhdddtt/tdddddhdhdhdddtt/tddtdhddhdhdddtt/.tdtdddddtdtdtt/.ttdddtdtdttddt/t.ttdttdttt.ttdt/..tt.t.tt.t...t':'....thht.......h/..tdhhbbhhddthh/tdhhbbbhhhdhhhdt/.dhbbhhhdhhhddtt/dhbhhhdhhbbhhdddt/hhhhdhhbbhhhdhddt/hhddhhhhhhddhhdtt/dddhhdhhdddhhdttt/tdhhddhdt.ddt..dt/tdhdtdtt..dt...dt/.ddtt.t........t/.tt/..t'
 for(const [i,row] of hair.split('/').entries()){
 let pattern=name==='Izzy'?row.replaceAll('h','F').replaceAll('b','Z').replaceAll('d','R').replaceAll('t','r'):name==='Sprinks'?row.replaceAll('h','u').replaceAll('b','i').replaceAll('d','b'):row
 art(X-8+(i<3&&wind?1:0),Y-1+i,pattern)
 }
 if(name==='Izzy'){
 art(X-8,Y+6,'yggo/RFFR/rRFR/.rRRr/.RFRr/RFFR/RFR/rRR/gy/RFr/rRr')
 if(!back)art(X-6,Y+13,'g......rR')
 }
 if(name==='Sprinks'){
 if(!back)art(X-7+(side?2:0),Y+7,'.gggg....gggg/gwlmlg..gwlmlg/gljvmgyygmjvmg/gmjvmg..gmjvmg/.gggg....gggg')
 art(X-9,Y-2,'....DCCDDDDCCB/...CDDDDEDDDCCC/..CDDDDDEDDCCCCB/.CDDDDEDDDCCCCCB/CDDDDDDDDCCCCCCCB/CCCCCCCCCBBBBBBBBB/BBBBBBBBBAAAAAAAAA')
 }
 }else if(wizard||name==='Nodles'){
 art(X-8,Y-2,'.....llwwll/..mllwwwwwlll/.mllwwwwllwlll/.llwwwwllwwlllm/llwwllllwwllmlmm/llwlllwwlllmlmmm/lllllwwllmm..mmm/llmlllmml....mmm/lmmlmm.......lmv/mmml.........lmv/.mm...........mv/.mv...........mv/.mv...........mv')
 if(wizard&&!back)art(X-7,Y+11,'ll...........l/lwl..lllll..ll/mlwwwwllwwwwwl/.llwwl..lwwllm/.mllwwllwwwlm/..mlwwwwllmm/...mllwllmm/....mlmlmm/.....mlmm/......mm')
 if(name==='Nodles'){
 art(X-10,Y-4,'..........Eg/.........DDCC/........EDDCCC/......DDDDDCCCC/.....DDDCCCCCCC/...DDDDCCCCCCCB/..CDDDCCCCCCBBB/.yyyyyyyyyyyyyyy/gggggggggggggggggg/BBBBBBBBBBBBBBBBBBB')
 if(!back)rect(X+2,Y+9,4,3,'#')
 }
 if(back)art(X-7,Y+6,'lllmlllllllmmm/llmllllllllmmm/lmmlllllllmmlm/mmmlmlmlllmmlm/mmmlmlmlllmmlm/.mmlmmlmmlmmm/.mmlmmlmmlmmm/..mm.mmm.mmm')
 }else if(grim){
 art(X-9,Y-2,'.......DDDD/.....CDDEEDCC/....CDDDDDDDCC/...CDDDCCCCCCCB/..CDDDCCCCCCCCCB/.CDDDDCCCBBBBBBB/.CDDCCBBBBAABBBBB/CDDCCBAAAAAAABBBB/CDCCBAA#####AABBBB/CDCBBA#######AABBB/CCBBA#########AABB/CCBA##########AABB/CBBA##########AABB/CBBA##########AABB/CBAA##########AABB/BBAA##########AAAB/BBAAA########AAAAB/BAAAAAAAAAAAAAAAAB')
 if(!back)art(X-4+(side?2:0),Y+9,name==='Mystery'?'kk.....kk/ak.....ak':'FF.....FF/.R.....R')
 else art(X-6,Y+4,'CCCCCCCCCBBB/CCCCCCCCCBBB/CCCCCCCCCBBB/CCCCCCCCCBBB/CCCCCCCCCBBB/BCCCCCCCCBBB/BCCCCCCCBBBB/BBCCCCCBBBBB/BBBCCCBBBBBB/BBBBBBBBBBBB')
 if(name==='Scribe')art(X+4,Y,'...w/..wl/.wwm/.wl/ll/l')
 }else{
 art(X-8,Y-1,'.....DDDDDD/...DDDEEEDDDD/..DDDEEEEDDDCC/.DDDEEDDDDCCCCC/.DDEDDDDDCCCCCC/DDEDDDDCCCCCCCCB/DEDDDDCCCCCCBBBB/DDCCCCCCCCBBBBBB/EEEEEEDDDDDDDDCC/BBBBBBBBBBBBBBBA/BA############AB/BA############AB/BA############AB/CBBAAAAAAAAAABBB/.CBDCDCDCDCDCBB/..CBCCCCCCCBBB/...BBBBBBBBBB')
 if(back)rect(X-6,Y+9,12,4,'C')
 else art(X-5+(side?1:0),Y+9,'RR......RR/.FF....FF/..R....R')
 if(knight)art(X-8,Y-3,'rRRRRFFFR/.rRRRFFR/....rRRR/.....rRR')
 if(boss)art(X-10,Y-2,'g........gg........g/yg......gwwg......gy/yg......gwwg......gy/.gg....ggwwgg....gg/.ygg..gggggggg..ggy/.ygwgggggRRgggggwgy/..ygggggRZZRgggggy/..yyyyyyyRRyyyyyyy/..oooooooooooooooo')
 }
 }
 // One-pixel contour around each opaque island.
 for(let i=0;i<pixels.length;i++){
 let key=pixels[i]
 if(!key&&(pixels[i+1]||pixels[i-1]||pixels[i-w]||pixels[i+w]))key='#'
 if(key){cc.fillStyle=pal[key];cc.fillRect(i%w,Math.floor(i/w),1,1)}
 }
 return cv
 }
 function actor(c,name,x,y,t=0,moving=false,dir=0,attack=0,gait){
 if(!palettes[name])name='Hero'
 const dx=Math.cos(dir),dy=Math.sin(dir),side=Math.abs(dx)>.79,back=dy<-.58
 const phase=Math.floor(t*12)%4
 const curve=gait===undefined?[0,1,0,-1][phase]:Math.sin(gait*2*Math.PI)
 // Ink sprites support smaller stride poses. Pixel sprites use integer geometry.
 const levels=costumes[name]||pets.has(name)?4:1
 const step=moving?Math.round(curve*levels)/levels:0
 const bob=-.45*Math.abs(step)
 const wind=Math.sin(t*(moving?14:5))>0,swing=attack>0?Math.min(9,1+Math.floor(attack*9)):0
 const mirrored=dx<-.20
 const flip=name==='Bilbo'&&mirrored&&!side?1:-1
 let key=[name,side,back,step,bob,wind,swing,flip].join(',')
 if(!cache.has(key)){
  if(cache.size>800)cache.delete(cache.keys().next().value)
  const art=make(name,side,back,step,bob,wind,swing,flip)
  cache.set(key,art.width===160?HiBit.bake(art,72):art)
 }
 const z=name==='Warden'?1.45:1
 c.save();c.translate(x,y)
 c.fillStyle='#15163158'
 const sw=Math.round((name==='Wisp'||name==='Hare'||name==='Hen'||name==='GateCat'?6:10)*z)
 c.fillRect(-sw,-1,sw*2,2);c.fillRect(1-sw,-2,sw*2-2,1);c.fillRect(1-sw,1,sw*2-2,1);c.fillRect(4-sw,-3,sw*2-8,1);c.fillRect(4-sw,2,sw*2-8,1)
 c.imageSmoothingEnabled=false
 if(mirrored)c.scale(-1,1)
 c.drawImage(cache.get(key),-Math.round(40*z),-Math.round(52*z),Math.round(80*z),Math.round(80*z))
 c.restore()
 }
 actor.bust=(who,blink)=>{
  const art=pets.has(who)
   ?companion(who,false,false,0,0,0,0,-1,true,blink)
   :costumes[who]?miniature(who,false,false,0,0,0,0,true,blink):null
  return art?HiBit.bake(art,56):null
 }
 actor.resident=(name,model,cloth)=>{
   models[name]=model
   palettes[name]=palettes[model]
   costumes[name]=[...cloth,...costumes[model].slice(cloth.length)]
 }
 return actor
})();
