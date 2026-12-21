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
