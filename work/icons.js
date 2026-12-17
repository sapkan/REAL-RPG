const drawGlyph = (() => {
const cache={},colors=["#231827","#743c2f","#be6938","#e99b47","#ffce54","#fff499","#85444b","#f1cb86","#fff3c8","#384566","#6986a0","#a3cfdd","#f4ffff","#811738","#d82e43","#ff6753","#126272","#29bac0","#77fff1","#533c4d"];
return name=>{
if(cache[name])return cache[name];
const cv=document.createElement('canvas'); cv.width=cv.height=18;
const ctx=cv.getContext('2d'), pixels=new Map();
const p=(x,y,k)=>pixels.set((x+1)+(y+1)*18,k);
const r=(x,y,w,h,k)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,k)};
const o=(x,y,a,b,k)=>{for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++)if(i*i/a/a+j*j/b/b<=1.07)p(x+i,y+j,k)};
switch(name){
case'blade':
for(let i=1;i<14;i++){p(i,14-i,i<5?1:12);p(i,15-i,i<5?2:11);p(i+1,15-i,i<5?1:10)}
p(14,1,12);p(13,1,11);for(let i=0;i<7;i++){p(2+i,7+i,4);p(2+i,8+i,1)}
o(5,10,2,2,3);o(5,10,1,1,16);p(5,9,18);r(1,13,2,2,4);break;
case'roll':
for(let i=0;i<3;i++){let x=i*4+1;for(let j=0;j<11;j++)r(x+5-Math.abs(j-5),3+j,2,1,[16,17,18][i])}break;
case'potion':
o(7,10,6,5,10);o(7,9,5,5,11);r(5,2,5,5,11);r(4,3,7,2,12);r(5,0,5,3,1);r(5,0,4,2,3);
o(7,11,5,3,13);o(7,10,4,3,14);r(3,8,9,2,15);r(4,7,2,1,15);r(3,9,2,3,12);p(6,12,15);p(9,11,12);break;
case'bag':
r(5,0,6,4,1);r(6,1,4,2,0);r(1,6,14,7,1);r(2,3,12,11,1);r(3,3,10,10,2);r(3,3,10,4,3);r(4,2,8,2,3);r(4,3,7,1,7);r(3,7,10,2,1);r(4,11,8,1,3);r(6,6,4,4,0);r(7,7,2,2,4);break;
case'book':
r(2,1,12,14,1);r(3,11,11,3,7);r(4,12,10,1,8);r(2,1,12,10,13);r(3,1,1,10,3);r(5,1,9,9,14);r(5,1,9,1,15);o(9,6,3,3,4);o(9,6,2,2,13);p(9,6,5);r(6,12,2,4,14);break;
case'map':
for(let i=0;i<14;i++)r(i+1,2+Math.round(Math.abs(i-4)/3)%3,1,10,i<5?8:i<10?3:7);
for(let i=0;i<10;i++)p(i+2,9+Math.round(Math.sin(i)*2),16);
for(let i=-2;i<3;i++){p(11+i,6+i,14);p(11+i,6-i,14)}break;
case'gear':
r(6,0,4,16,10);r(0,6,16,4,10);for(let x of [2,10])for(let y of [2,10])r(x,y,4,4,10);
o(8,8,6,6,9);o(8,7,6,6,11);o(8,8,4,4,10);o(8,8,3,3,0);o(8,8,2,2,-1);break;
case'sound':case'mute':
r(1,6,5,5,3);for(let i=0;i<6;i++)r(i+3,6-i,1,5+i*2,i===5?4:7);
if(name==='sound'){for(let i=-4;i<=4;i++)p(15-Math.round(i*i/8),8+i,8);r(11,6,1,5,8)}
else for(let i=-2;i<=2;i++){p(13+i,8+i,15);p(13+i,8-i,15)}break;
case'coin':
o(8,8,7,7,1);o(7,7,7,7,4);o(7,7,5,5,2);o(8,8,4,4,3);o(7,7,2,4,4);r(6,5,1,4,5);r(3,2,3,1,5);break;
case'heart':
o(4,5,4,4,13);o(11,5,4,4,13);for(let i=0;i<8;i++)r(i,7+i,16-i*2,1,13);
o(4,5,3,4,14);o(11,5,3,4,14);for(let i=0;i<6;i++)r(i+1,6+i,14-i*2,1,14);r(2,3,4,2,15);r(3,3,2,2,8);break;
case'boots':
for(let i of [0,5]){let y=i?3:1;r(i+4,y,6,10,1);r(i+4,y,4,8,2);r(i+3,y,8,2,3);r(i+3,y+5,6,1,4);r(i+1,y+8,8,3,2);r(i,y+9,4,2,3);r(i,y+11,10,1,19)}break;
case'ring':
o(8,9,6,6,2);o(8,8,6,6,4);o(8,9,4,4,0);o(8,9,3,3,-1);o(8,4,4,4,3);o(8,3,3,3,16);o(8,2,2,2,17);p(7,2,12);break;
case'key':
for(let i=1;i<11;i++){r(i,13-i,2,2,4);p(i+1,15-i,2)}r(2,12,4,3,4);r(5,9,3,3,4);o(11,4,4,4,3);o(11,4,3,3,5);o(11,4,2,2,1);o(11,4,1,1,-1);break;
}
for(const [a,k] of pixels)if(k>=0){ctx.fillStyle=colors[0];ctx.fillRect(a%18-1,Math.floor(a/18)-1,3,3)}
for(const [a,k] of pixels)if(k>=0){ctx.fillStyle=colors[k];ctx.fillRect(a%18,Math.floor(a/18),1,1)}
return cache[name]=cv
}
})();
function icon(c,name,x,y,size){c.save();c.imageSmoothingEnabled=false;c.drawImage(drawGlyph(name),x,y,size,size);c.restore()}
