function alignLens(){
 if(!S.task)return note('The projector needs the chapel lens. Dive at the blue light in the east channel.',6)
 if(!S.fitted){S.fitted=true;if(P.bag.lens)give('lens',-1);save()}
 let k=1
 function aim(m='The brass lock is on the east end of the street.'){
  show('beam','Harbour projector',m+'<br>Beam facing <b>'+['WEST','NORTH','EAST'][k]+'</b>',[
   ['Left',()=>{k=max(0,k-1);aim()}],['Right',()=>{k=min(2,k+1);aim()}],
   ['Focus',()=>{
    if(k!==2)return aim('The beam hits brick. Turn right toward the east lock.')
    S.rang=true;buildWorld();checkpoint();sound(440,.73,.17,1220)
    journal('The harbour lock',I[3]+'<br><br>The beam opened the lock at the east end of the road. Follow the gold lights and tap Take. Use Pulse if the dead get too close.')
   }],['Leave',play]])
  let c=document.createElement('canvas');c.width=480;c.height=88;c.style.cssText='position:static;width:100%;height:19vh'
  $('panel').insertBefore(c,$('choices'))
  let b=c.getContext('2d')
  rect(b,'#0c1c20',0,0,480,88)
  for(let i=0;i<3;i++){rect(b,i==2?'#c28e49':'#38434a',40+i*180,5,40,29);label(b,['W','N','E'][i],60+i*180,26,18)}
  path(b,'#ffd88399',232,80,248,80,76+k*180,33,44+k*180,33)
  oval(b,'#c0ffff',240,76,11,10)
 }
 aim()
}
sprites.root=art(200,320,b=>{
 b.drawImage(sprites.tree,0,0,200,297)
 for(let i=-3;i<=3;i++)path(b,'#dcd5bd',90,280,100+i*14,90,109,257,100+i*29,312)
 b.shadowBlur=25;b.shadowColor='#ffac24';oval(b,'#fff4b3',100,277,17,18)
})
sprites.projector=art(160,180,b=>{
 for(let i of [-1,1])path(b,'#674a38',74,89,80+i*62,176,80+i*49,176,88,89)
 rect(b,'#9f7146',24,26,111,70);oval(b,'#332928',80,60,38,38)
 oval(b,'#76bac6',80,60,30,30);oval(b,'#d9fbee',69,48,10,8)
})

// The drowned patrol the dry road. They cannot follow a player into the channel.
let drowned=[],flock=0,flockWait=0
function resetHaunt(){
 spotted=false;cryWait=0;flock=0;flockWait=0
 drowned=P.i===2&&!P.layer?[{u:6,v:17.44,dir:1},{u:23,v:18.36,dir:-1}]:[]
}
function haunt(dt){
 cryWait-=dt;flock-=dt;flockWait-=dt
 if(!P.i&&!P.layer&&inside()&&flockWait<=0&&y>10&&y<14.6){
  flock=2.25;flockWait=24
  spatial(3650,.4,.11,14,12,true);spatial(2550,.34,.065,15,13)
 }
 if(stun>0)return
 for(let z of drowned){
  let d=hypot(x-z.u,y-z.v),chasing=d<(low&&!torch?1.75:5)&&y>=16.5&&y<=20
  if(chasing){
   z.u=limit(z.u+dt*1.12*(x-z.u)/max(.1,d),4,25)
   z.v=limit(z.v+dt*(y-z.v)/max(.1,d),17.1,18.9)
   if(d<.6&&grace<=0){
    damage(14,'The drowned dragged you under.');grace=3;z.dir*=-1
    if(active)note('The drowned attack · Pulse stuns them. Crouch to slip past.',4)
    return
   }
  }else{
   z.u+=dt*z.dir*.54
   if(z.u>24||z.u<5)z.dir*=-1
  }
 }
}
sprites.dead=art(128,240,b=>{
 for(let s of [-1,1]){
  path(b,'#222c30',64,122,64+s*26,117,64+s*19,225,64+s*30,234,64+s*6,234)
  path(b,'#778172',64+s*24,62,64+s*46,90,64+s*49,51,64+s*54,97,64+s*42,115,64+s*16,93)
  for(let i=0;i<4;i++)path(b,'#9fa88a',64+s*(45+i*3),63,64+s*(49+i*3),41+i,64+s*(48+i*3),70)
 }
 path(b,'#493832',26,58,61,46,102,66,91,151,64,135,31,152)
 for(let j=0;j<5;j++)path(b,'#242527',35,67+j*14,90,85+j*12,47,78+j*14)
 oval(b,'#818772',54,34,22,30,-.39)
 for(let u of [41,60]){oval(b,'#151d20',u,31,8,6);oval(b,'#fff3b7',u,32,2,2)}
 oval(b,'#1b1518',56,49,10,7)
})
sprites.streetlight=art(100,300,b=>{
 rect(b,'#272839',45,25,10,270);rect(b,'#272839',35,264,30,35)
 path(b,'#252a29',20,26,50,5,82,26,69,73,31,73)
 b.shadowBlur=25;b.shadowColor='#ffb749';rect(b,'#ffdf98',33,30,34,35)
})
sprites.amber=art(88,88,b=>{
 b.shadowColor='#ffbe38';b.shadowBlur=15
 path(b,'#ffe093',12,14,72,44,12,74,31,44)
})
sprites.diveLight=art(110,180,b=>{
 rect(b,'#243337',39,91,32,89);rect(b,'#647c79',24,99,62,14)
 b.shadowColor='#47e3ff';b.shadowBlur=20;oval(b,'#70e7ff',55,69,32,37)
 oval(b,'#e3ffff',55,69,17,23)
})
