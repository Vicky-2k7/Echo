function art(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c}
let stone=art(256,256,b=>{
 b.fillStyle='#101a1e';b.fillRect(0,0,256,256)
 for(let j=0;j<8;j++)for(let i=-1;i<3;i++){let u=i*92+j%2*46,v=j*32;b.fillStyle='hsl(192,15%,'+(24+Math.random()*10)+'%)';b.fillRect(u,v,90,30);b.fillStyle='#b1cbd050';b.fillRect(u,v,90,2)}
 for(let i=0;i<27000;i++){b.fillStyle=Math.random()>.5?'#040b1066':'#c6c2aa1c';b.fillRect(Math.random()*256,Math.random()*256,2,Math.random()*6)}
 for(let i of [0,227]){b.fillStyle='#17242a';b.fillRect(i,0,29,256);b.fillStyle='#797361';b.fillRect(i+4,0,2,256);b.fillStyle='#0b1519';b.fillRect(i+20,0,6,256)}
 for(let j of [7,221,242]){b.fillStyle='#101b21';b.fillRect(0,j,256,10);b.fillStyle='#867259';b.fillRect(0,j,256,2)}
})
let ghost=art(160,256,b=>{
 b.shadowBlur=18;b.shadowColor='#a8e9ee';b.fillStyle='#0a0d14'
 b.beginPath();b.moveTo(16,240);b.bezierCurveTo(50,160,12,25,80,12);b.bezierCurveTo(141,25,106,160,153,239);b.fill()
 for(let i=0;i<60;i++){let x=40+Math.random()*80;b.fillStyle='rgba(39,48,60,.54)';b.shadowBlur=0;b.fillRect(x,90,2,Math.random()*150)}
 b.fillStyle='#c0cdbe';b.beginPath();b.ellipse(80,66,21,32,0,0,7);b.fill()
 b.fillStyle='#070b0d';for(let i of [-1,1]){b.beginPath();b.ellipse(80+10*i,60,8,5,-i*.25,0,7);b.fill()}
 // Fractured porcelain and salt-stiff strands under the hood.
 oval(b,'#080b0d',80,83,7,14)
 for(let dir of [-1,1]){
  path(b,'#45423f',80+dir*9,65,80+dir*13,70,80+dir*10,74,80+dir*14,87,80+dir*8,74,80+dir*11,70)
  for(let j=0;j<7;j++){
   let u=80+dir*(20+j*3)
   path(b,'#0a0c12',u,44+j,u+dir*5,65,u+dir*(6+sin(j)*5),122+j*7)
  }
  b.shadowBlur=9;b.shadowColor='#ff602d'
  oval(b,'#ffce91',80+dir*10,60,1.6,2.5);b.shadowBlur=0
  path(b,'#16191c',80+dir*25,98,80+dir*59,121,80+dir*72,171,80+dir*55,158)
  for(let j=0;j<5;j++){
   let u=80+dir*(56+j*4)
   path(b,'#a39981',u,155+j,u+dir*3,162,u-dir*(7+j),199-j*2)
  }
 }
})
function emblem(symbol,col){return art(160,200,b=>{b.shadowColor=col;b.shadowBlur=33;b.fillStyle=col;b.textAlign='center';b.font='110px serif';b.fillText(symbol,80,134);b.fillRect(34,165,92,3)})}
let relic=art(160,200,b=>{b.shadowColor='#ffab32';b.shadowBlur=18;b.fillStyle='#ffca69';b.beginPath();b.moveTo(28,142);b.bezierCurveTo(58,122,32,52,80,52);b.bezierCurveTo(128,52,102,122,132,142);b.fill();b.fillRect(25,143,110,6);b.beginPath();b.arc(80,158,9,0,7);b.fill()}),gate=emblem('Ω','#75dfff'),flame=emblem('♦','#edfaff')
function rect(b,col,...args){b.fillStyle=col;b.fillRect(...args)}
function oval(b,col,u,v,w,h,r=0){b.fillStyle=col;b.beginPath();b.ellipse(u,v,w,h,r,0,2*pi);b.fill()}
function path(b,col,...pts){b.fillStyle=col;b.beginPath();for(let j=0;j<pts.length;j+=2)b.lineTo(pts[j],pts[j+1]);b.closePath();b.fill()}
function label(b,s,x,y,n,col='#f7e1b1',font='Georgia'){b.textAlign='center';b.fillStyle=col;b.font=n+'px '+font;b.fillText(s,x,y)}
function noiseGrain(b,w,h,n){for(let j=0;j<n;j++)rect(b,Math.random()<.5?'#170e0d30':'#f1e9d81a',Math.random()*w,Math.random()*h,1+Math.random()*2,Math.random()*6)}
function boards(windowed){return art(256,256,b=>{
 for(let j=0;j<16;j++){rect(b,j%3?'#785845':'#704a36',0,j*16,256,15);rect(b,'#362821',0,j*16+15,256,1);for(let k=0;k<22;k++)rect(b,'#311d1833',Math.random()*255,j*16+Math.random()*15,Math.random()*120,1)}
 if(windowed){rect(b,'#382f28',44,43,168,154);rect(b,'#151f21',51,51,154,138)
 path(b,'#ffc47d',55,54,91,54,76,141,55,164);path(b,'#da8b4d',163,55,199,55,199,171,179,140)
 for(let j of [60,125,189])rect(b,'#372722',j,45,9,148)
 rect(b,'#453325',48,112,160,9);path(b,'#9ec5ca66',132,54,187,54,166,77,150,64,134, 90)
 for(let j=0;j<4;j++){b.strokeStyle='#d3e6e952';b.beginPath();b.arc(53,53,13+j*10,0,pi/2);b.stroke()}}
 for(let j of [0,244]){rect(b,'#322720',j,0,12,256);rect(b,'#3c2820',0,j,256,12)}
 noiseGrain(b,256,256,13000)
})}
const wood=boards(false),windowTex=boards(true),doorTex=art(256,256,b=>{
 b.drawImage(wood,0,0);rect(b,'#171618',57,20,142,236);rect(b,'#48342a',66,28,124,228)
 for(let j of [34,111])rect(b,'#271d19',75,j,106,70);oval(b,'#ebc574',170,139,8,8)})
let sprites={tree:art(210,300,b=>{
 path(b,'#423b30',74,300,114,126,100,46,126,124,95,300)
 for(let j=0;j<23;j++){let r=j*2.4,u=105+cos(r)*54,v=75+sin(r)*54
 oval(b,['#243e35','#345340','#5d713d','#1e3832'][j%4],u,v,46,17,r)
 for(let l=0;l<50;l++)oval(b,j%2?'#456442':'#203d32',u+Math.random()*52-26,v+Math.random()*36-18,13,3,r+l)}
}),loot:art(140,112,b=>{
 rect(b,'#53321e',15,23,110,80);for(let j of [18,45,72])rect(b,'#ad7441',14,j,112,23)
 for(let i of [24,99])rect(b,'#392d28',i,16,12,83);rect(b,'#ffc980',61,45,18,20);noiseGrain(b,140,112,1300)}),
 book:art(130,130,b=>{path(b,'#482d1f',7,45,81,11,121,92,42,122);path(b,'#efcd89',17,49,79,20,111,91,47,111);for(let i=0;i<6;i++)path(b,'#935132',29+i*4,50+i*9,79+i*4,30+i*9,80+i*4,33+i*9,30+i*4,52+i*9)}),
 person:art(140,250,b=>{oval(b,'#2f1d16',72,47,33,42);oval(b,'#b07854',71,54,24,30);path(b,'#ad542e',25,195,39,87,87,77,125,177);path(b,'#2e3334',16,237,30,158,110,156,120,244,79,244,69,192,53,238);rect(b,'#d3b479',32,101,72,10)}),
 boat:art(290,160,b=>{path(b,'#673c24',0,69,145,88,290,54,235,148,61,148);path(b,'#d5a36b',0,69,145,88,290,54,270,80,151,100,13,86);rect(b,'#44332a',160,12,6,76);path(b,'#bb5b33',166,12,236,31,166,40)}),
 altar:relic,lamp:flame,camp:art(180,135,b=>{path(b,'#b6854c',0,132,81,12,120,12,180,132);path(b,'#38251e',43,132,80,19,119,132);rect(b,'#543628',78,9,5,126)}),
 stairs:art(90,220,b=>{for(let i of [8,71])rect(b,'#aa8050',i,0,10,220);for(let j=0;j<8;j++)rect(b,'#dda964',12,4+j*28,64,8)}),
 chair:art(112,150,b=>{for(let i of [15,80])rect(b,'#755335',i,10,11,140);rect(b,'#a77d5c',10,13,89,45);rect(b,'#977058',4,84,98,18)}),
 bed:art(210,100,b=>{rect(b,'#42281d',2,10,14,90);rect(b,'#684533',18,60,184,24);rect(b,'#957968',16,35,186,27);oval(b,'#dfbf91',48,35, 30,12)})}
const parchment=art(940,520,b=>{
 let bg=b.createRadialGradient(470,241,10,470,240,525);bg.addColorStop(0,'#f5d89c');bg.addColorStop(.78,'#d2ad69');bg.addColorStop(1,'#905a30');rect(b,bg,0,0,940,520)
 noiseGrain(b,940,520,21000)
 for(let j=0;j<6;j++){rect(b,'#5f361a23',j*157,0,3,520);rect(b,'#fff1c333',j*157+3,0,3,520)}
 b.strokeStyle='#724220';b.lineWidth=2;b.strokeRect(15,14,910,491)
})
sprites.frame=art(126,146,b=>{
 rect(b,'#4d3128',6,7,113,133);rect(b,'#bb9156',11,11,103,122);rect(b,'#e1cfa0',16,17,93,110);rect(b,'#695b46',21,23,83,96)
 for(let j of [-1,1,0]){let u=62+j*21,v=j?44:67;oval(b,'#392f28',u,v,12,16);oval(b,'#c0a476',u,v+2,9,11);path(b,'#342d25',u-16,114,u-8,v+15,u+9,v+15,u+16,114)}
 path(b,'#e1cfa0',23,40,102,49,34,48);noiseGrain(b,126,146,900)})
sprites.table=art(220,164,b=>{
 for(let i of [18,177])rect(b,'#3f291d',i,82,15,82)
 path(b,'#9a6c4c',6,82,37,50,186,50,214,82);rect(b,'#45291b',6,82,208,17);rect(b,'#d6b889',58,68,62,9);rect(b,'#263f39',135,31,19,41);rect(b,'#35554b',140,16,9,22)
 oval(b,'#d6ab73',54,54,12,17);rect(b,'#513529',39,67,32,5)})
sprites.crate=sprites.loot
sprites.stove=art(140,198,b=>{rect(b,'#282425',53,0,28,118);rect(b,'#362a24',15,83,111,105);rect(b,'#181314',22,101,97,57);for(let j=0;j<14;j++)oval(b,j%2?'#ae4e2a':'#f7a264',33+j*5.8,146,4,Math.random()*23+4,.22)})
sprites.brass=art(140,190,b=>{
 oval(b,'#191a1d',70,170,63,13);rect(b,'#47362a',32,122,76,46);rect(b,'#906445',21,114,98,12)
 b.shadowColor='#ffbc55';b.shadowBlur=16;b.strokeStyle='#ffcf68';b.lineWidth=8
 b.beginPath();b.arc(64,32,18,0,pi*2);b.stroke();rect(b,'#ffda79',60,49,9,56);rect(b,'#ffda79',68,79,13,7);rect(b,'#ffda79',68,95,18,8)
})
sprites.lens=art(180,180,b=>{
 path(b,'#253738',14,177,28,144,64,136,79,88,101,88,116,136,152,144,166,177)
 b.shadowBlur=21;b.shadowColor='#ffc059'
 oval(b,'#ecb74d',90,71,52,56);oval(b,'#58462b',90,71,45,49)
 oval(b,'#55c1c9',90,71,39,43);oval(b,'#b7ffec',78,58,22,11,-.81)
})
sprites.bubbles=art(120,220,b=>{
 b.strokeStyle='#aefff3';b.lineWidth=3
 for(let j=0;j<18;j++){b.beginPath();b.arc(60+sin(j*7)*38,j*12+8,4+j%7,0,2*pi);b.stroke()}
})
sprites.root=art(200,320,b=>{
 b.drawImage(sprites.tree,0,0,200,297)
 for(let i=-3;i<=3;i++)path(b,'#dcd5bd',90,280,100+i*14,90,109,257,100+i*29,312)
 b.shadowBlur=25;b.shadowColor='#ffac24';oval(b,'#fff4b3',100,277,17,18)
})
