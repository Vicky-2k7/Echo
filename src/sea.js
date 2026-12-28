// Coordinates in metres along a coastal channel. The departure save stays intact until docking.
let sea=null
const helm=new Map()
function sail(n){
 if(rescue||!S.box||n!==P.i+1||!islands[n])return
 release();helm.clear();active=false;mode='sea';save()
 let sign=(n+P.i)%2?1:-1
 sea={n,heave:0,heaveV:0,roll:0,u:0,z:0,v:0,turn:0,t:0,length:108+min(4,abs(n-P.i))*12,dock:sign*6,
 rocks:[[0,35],[-sign*9,60],[sign*8,87]],hit:0,wash:0}
 $('menu').hidden=$('hud').hidden=true;$('helm').hidden=false
 $('helm').classList.toggle('port',!!pref.lefty)
 last=performance.now();drawSea()
}
function stopSea(){
 helm.clear();$('helm').hidden=true
 show('anchor','Engine idle','Your last save is on '+I[0]+'.',[['Keep sailing',()=>{last=performance.now();mode='sea';$('menu').hidden=true;$('helm').hidden=false}],['Return to shore',()=>{sea=null;play()}]])
}
for(let el of document.querySelectorAll('#helm [data-steer]')){
 el.onpointerdown=e=>{if(mode!=='sea')return;holdPointer(el,e);helm.set(e.pointerId,el.dataset.steer)}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>helm.delete(e.pointerId)
}
$('anchor').onclick=stopSea
function pilot(dt){
 if(innerWidth<innerHeight)return stopSea()
 let s=sea,held=[...helm.values()],has=k=>Number(held.includes(k))
 s.t+=dt;s.hit-=dt;s.wash-=dt
 let rudder=has('right')-has('left')
 s.turn+=(rudder*6-s.turn)*(1-Math.exp(-dt*4))
 s.v=limit(s.v+dt*(has('brake')?-13:has('ahead')?4:-2.6),0,9)
 let drift=.46*sin(s.t*.88+s.n)*s.v/9
 s.u=limit(s.u+(s.turn+drift)*dt,-16,16)
 s.z=min(s.length,s.z+s.v*dt)
 for(let [u,z] of s.rocks)if(hypot(u-s.u,z-s.z)<2.7){
  s.z=z-3;s.v=0;s.hit=1.8;buzz(36);sound(139,.39,.18,38)
 }
 swell.step(s,dt)
 if(s.wash<=0)wakeWash(s,drift)
 if(s.z>=s.length-1&&abs(s.dock-s.u)<2.6){
  if(s.v>2){s.v=max(0,s.v-dt*11);return drawSea()}
  $('helm').hidden=true;helm.clear();if(P.unlocked<s.n){P.unlocked=s.n;if(P.bag.key)give('key',-1);award('Open sea')}
  P.i=s.n;sea=null;P.stamina=100;ttl=gesture=blink=stun=cool=hurt=0;torch=false;P.layer=0;pose(...start);buildWorld()
  grace=13;panic=0;huntIn=25;checkpoint();play();if(P.i===2){ttl=0;return show('district','Pier Nine',I[2]+'<br><br>Get through the north gate. Sprinting draws the dead. Use Pulse if surrounded.',[['Enter street',play]])}
  if(P.i>=3)return show('arrival',levelName(P.i),isle.arrival,[['Land',play]])
  note(I[0]+' · '+islandLead()[0],6);return
 }
 drawSea()
}
function drawSea(){
 let s=sea,b=ctx,t=s.t,h=H*(.34-(pref.shake?s.heave*.024:0)),r=s.length-s.z
 vista(b,W,H,t,h/H,.94)
 function proj(u,z){
  let f=H*1.11/(z-s.z+8)
  return [W*.5+(u-s.u)*f,h+(3.42-.39*swell.height(u,z,t))*f,f]
 }
 let [dx,dy,k]=proj(s.dock,s.length)
 b.save();b.translate(dx,dy);b.scale(k,k)
 oval(b,'#173c3a',0,-.8,35,1.35)
 for(let i=-10;i<=10;i++){
  let tall=4+sin(i*84+s.n)*1.8,q=i*2.9
  if(s.n===2){
   rect(b,'#1c222c',q-1.42,-2*tall,2.8,tall*2)
   for(let j=2;j<tall*2;j+=1.1)rect(b,j%2<1?'#cf693d':'#354047',q-.67,-j,.92,.51)
  }else if(s.n===4){
   path(b,'#43485b',q-6,0,q,-2.4*tall,q+6,0)
   path(b,'#c5bcb2',q-1.2,-1.92*tall,q,-2.4*tall,q+1.2,-1.92*tall)
  }else if([7,9].includes(s.n)){
   rect(b,'#524034',q-.54,-tall,.99,tall)
   rect(b,'#ae8051',q-.86,-tall,1.65,.38)
  }else b.drawImage(sprites.tree,q-2,-tall-1,4,tall)
 }
 if(s.n===3){
  rect(b,'#72311f',-5,-5.3,10,4.3)
  for(let i=0;i<3;i++)path(b,'#312731',-7+i,-5-i*1.67,0,-7.6-i*1.67,7-i,-5-i*1.67)
  for(let i of [-2,2])oval(b,'#ffbe62',i,-3.9,.27,.49)
 }
 if(s.n===9){
  b.strokeStyle='#dfae58';b.lineWidth=.49;b.beginPath();b.arc(0,-3,6,pi,pi*2);b.stroke()
 }
 path(b,'#885d40',-2,-.65,2,-.65,2.6,0,-2.6,0)
 for(let j of [-1,1]){rect(b,'#422f28',j*2.45-.14,-2,.28,2);oval(b,'#ffcf67',j*2.45,-2,.26,.31)}
 b.restore()
 // Broken dock-light reflections ride the same incoming swell.
 for(let i=0;i<15;i++)for(let sign of [-1,1]){
  let f=i/15,glint=swell.height(sign*2+i*.3,s.z,t)
  rect(b,'#ffd17d55',dx+(sign*2.4+glint*2)*k,dy+f*k*2.4,k*(.08+.24*f),1.1)
 }
 for(let [u,z] of s.rocks.slice().reverse()){
  if(z<s.z-3)continue
  let [cx,cy,f]=proj(u,z)
  b.save();b.translate(cx,cy);b.scale(f,f)
  oval(b,'#d8ecea99',0,0,2.4+.18*sin(t*4),.29)
  for(let j=0;j<10;j++){
   let d=j*.395-2,v=-1.64*(1-d*d*.226)+.19*sin(j*95+u)
   path(b,j%3===0?'#344945':j%2?'#253333':'#23312e',d,0,d,v,d+.4,v+.06,d+.42,0)
   path(b,'#808579',d,v,d+.3,v+.05,d+.29,v+.11)
  }
  path(b,'#556363',-2,0,-1,-1.4,.4,-1.8,-.25,-.66)
  rect(b,'#ff8354',-.08,-2.75,.16,1.1);oval(b,'#ffc396',0,-2.75,.19,.19)
  b.restore()
 }
 b.save();b.translate(W/2,H*(.81-.085*s.heave));b.rotate(s.roll);b.scale(H/330,H/330)
 for(let i=-1;i<=1;i+=2)for(let j=0;j<24;j++){
  let d=(t*64+j*7)%93
  oval(b,'#dcffff66',i*(33+d*.48+sin(j*8)*8),d-7,1+s.v*.46,s.v*.45)
 }
 for(let i of [-1,1])for(let j=0;j<4;j++){
  let d=j*2
  path(b,j%2?'#673d23':'#442920',i*(43-d),19+d,i*(32-d),-27,0,-72,0,-65,i*(32-d),-22,i*(43-d),29+d)
 }
 path(b,'#341f1a',-43,18,-32,-28,0,-71,32,-28,43,18,34,38,-34,38)
 path(b,'#c38a51',-43,18,-32,-28,0,-71,32,-28,43,18)
 path(b,'#573a2c',-36,14,-26,-27,0,-62,26,-27,36,14)
 for(let j=0;j<9;j++){
  let z=-49+j*7,width=12+j*2.7
  rect(b,j%2?'#76492d':'#513121',-width,z,2*width,6)
 }
 for(let i of [-1,1]){
  path(b,'#f5c886',i*43,18,i*32,-28,0,-71,i*30,-27)
  for(let j=0;j<6;j++)oval(b,'#242529',i*(20+j*3),-40+j*9,1,1.4)
 }
 for(let j=0;j<3;j++)rect(b,'#ae7649',-18-j*6,-37+j*21,36+j*12,6)
 rect(b,'#14252a',-13,13,26,31);rect(b,'#9f4730',-11,18,22,4);b.restore()
 let diff=s.dock-s.u,near=s.rocks.find(([u,z])=>z>s.z&&z-s.z<25&&abs(s.u-u)<3.4)
 let hint=s.hit>0?'Rock strike · Steer clear, then hold Ahead':near?'Reef ahead · Steer around the red light':r<20?abs(diff)>2.5?'Dock '+(diff>0?'right →':'← left')+' · '+Math.ceil(abs(diff))+' m':'Between the lights · Slow to dock':s.z<8?'Hold Ahead • steer around red lights':'Aim for the two gold lights'
 if(s.n===6||s.n===8){rect(b,'#0913364d',0,0,W,H);rainFX(t,68)}
 rect(b,'#06191ee6',0,0,W,H*.18)
 label(b,islands[s.n][0]+'  ·  '+Math.ceil(r)+' m  ·  '+Math.round(s.v*3.6)+' km/h',W/2,H*.075,H*.051)
 label(b,hint,W/2,H*.146,H*.043,near?'#ffad87':'#e2f3e2','sans-serif')
}
