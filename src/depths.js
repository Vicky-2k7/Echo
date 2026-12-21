function submerged(){return P.i===2&&P.layer===1}
function dive(){
 if(P.stamina<32)return note('Stay still for 3 seconds to catch your breath, then tap Use again.',4)
 show('dive','The drowned chapel','Swim north around the fallen beam for the gold lens. Return to the blue light in the south before your 45 seconds of air run out. The air pocket in the west refills your lungs.',[
 ['Dive',()=>{
  P.layer=1;P.oxygen=45;P.stamina-=22;pose(14.5,15.5);buildWorld()
  panic=0;grace=6;air=0;save();play();sound(360,1,.23,60,0,true)
 }],['Stay ashore',play]])
}
function surface(forced=false){
 P.layer=0;delete P.oxygen;pose(19.5,7.5,pi/2)
 if(S.lens)S.task=true
 buildWorld();panic=0;huntIn=18;grace=7;P.stamina=max(P.stamina,35)
 sound(740,.7,.15,82,0,true)
 if(forced){hurt=0;damage(12,'You ran out of air.')}
 else note(S.task?'Lens secured. Use the projector on the south road.':'Back at the channel. The lens is still below.',5)
 save()
}
function diveTick(dt){
 let old=P.oxygen
 P.oxygen-=dt
 if(P.oxygen<=0)return surface(true)
 if(floor(old/3)!==floor(P.oxygen/3))sound(255,.56,.12,70,0,true)
 if(P.oxygen<10&&floor(old)!==floor(P.oxygen))sound(80,.32,.14,34)
 air=0;P.stamina=max(32,P.stamina)
 auto+=dt;if(auto>3){auto=0;save()}
}
function underwater(){
 let t=P.time
 let light=ctx.createLinearGradient(0,0,0,H)
 light.addColorStop(0,'#45d8d361');light.addColorStop(.56,'#05546752');light.addColorStop(1,'#001322ac')
 rect(ctx,light,0,0,W,H)
 for(let i=0;i<7;i++){
 let u=W*(.5+.6*sin(i*11+.075*t-a))
 path(ctx,'#a5fcf50c',u,0,u+W*.05,0,u+W*.24,H*.94,u+W*.08,H*.94)
 }
 for(let i=0;i<47;i++){
 let y1=H-((i*91+t*(13+i%12))%H)
 oval(ctx,'#c2fff95c',W*(.5+.48*sin(i*72-a))+.015*W*sin(t+i),y1,1+i%2,1.35+i%2)
 }
}
function trailBearing(){
 if(rescue||P.i<1||P.i>2)return ''
 let id=submerged()?(S.lens?'surface':'lens'):S.box?'boat':S.rang?'looseKey':S.task?'projector':!S.journal?'journal':'task'
 let o=things.find(o=>o.id===id)
 if(!o)return ''
 let dx=o.u-x,dy=o.v-y,d=hypot(dx,dy)
 if(d<1.5)return ' · nearby'
 return ' · '+['E','SE','S','SW','W','NW','N','NE'][(Math.round(Math.atan2(dy,dx)*4/pi)+8)%8]+' '+Math.ceil(d)+' m'
}
