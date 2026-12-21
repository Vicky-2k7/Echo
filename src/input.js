let left=null,right=null,rx,ry,ox,oy
// Retain only the unfinished part of a drag. Time-based damping is independent of event rate.
let lookX=0,lookY=0
function easeLook(dt){
 const k=1-Math.exp(-dt*66)
 a+=lookX*k;pitch=limit(pitch+lookY*k,-.4,.4)
 lookX*=1-k;lookY*=1-k
 if(abs(lookX)<.00001)lookX=0
 if(abs(lookY)<.00001)lookY=0
}
function release(){lookX=lookY=0;left=right=null;side=forward=0;$('stick').style.transform=''}
function moveStick(e){let dx=e.clientX-ox,dy=e.clientY-oy,r=$('pad').offsetWidth*.43,m=max(r,hypot(dx,dy));side=dx/m;forward=-dy/m;$('stick').style.transform='translate('+side*r*(pref.lefty?-1:1)+'px,'+-forward*r+'px)'}
onpointerdown=e=>{
 if(!active||e.target.closest('button'))return
 if(e.isTrusted&&e.target.setPointerCapture)e.target.setPointerCapture(e.pointerId)
 const cursor=e.pointerType==='mouse'
 let pad=$('pad').getBoundingClientRect()
 if((!cursor||hypot(e.clientX-pad.x-pad.width/2,e.clientY-pad.y-pad.height/2)<pad.width*.66)&&(pref.lefty?innerWidth-e.clientX:e.clientX)<innerWidth*.44&&left===null){left=e.pointerId;let b=$('pad').getBoundingClientRect();ox=b.x+b.width/2;oy=b.y+b.height/2;if(hypot(e.clientX-ox,e.clientY-oy)>b.width*.61){ox=e.clientX;oy=e.clientY}moveStick(e)}
 else if(right===null){right=e.pointerId;rx=e.clientX;ry=e.clientY}
}
onpointermove=e=>{
 if(e.pointerId===left)moveStick(e)
 if(e.pointerId===right){
  const scale=pref.sensitivity*.32/innerHeight
  lookX+=(pref.reverseX?1:-1)*(e.clientX-rx)*scale
  lookY=limit(lookY+(pref.reverseY?1:-1)*(e.clientY-ry)*scale/1.48,-.4-pitch,.4-pitch)
  rx=e.clientX;ry=e.clientY
 }
}
onpointercancel=onpointerup=e=>{if(e.pointerId===left){left=null;side=forward=0;$('stick').style.transform=''}if(e.pointerId===right){if(e.type==='pointercancel')lookX=lookY=0;else easeLook(1);right=null}}
$('jump').onpointerdown=()=>{if(!air&&P.stamina>10){P.stamina-=10;air=.67;sound(90,.12)}}
$('turn').onpointerdown=()=>a+=pi
$('pause').onclick=pauseGame
$('use').onpointerdown=()=>{if(cool<=0){cool=9;stun=2.8;blink=pref.flash?.32:0;sound(820,.6,.18,130)}}
document.onvisibilitychange=()=>{if(document.hidden){pauseGame();save();audio?.suspend()}}
function buzz(ms){if(pref.haptic)navigator.vibrate?.(ms)}
$('duck').onpointerdown=()=>{low=!low;$('duck').textContent=low?'Stand':'Low'}
$('light').onpointerdown=()=>{torch=!torch&&P.battery>0;note('Lamp '+Math.ceil(P.battery)+'%')}
$('bag').onclick=bag
$('map').onclick=()=>chart(play)
$('act').onpointerdown=()=>{buzz(20);interact()}
onblur=pauseGame
onpagehide=()=>{if(active)save()}
function layout(){
 $('hud').classList.toggle('mirror',pref.lefty);$('pad').style.left=pref.pad+'%'
 for(let k of ['act','use','turn','duck','light','jump'])$(k).style.marginRight=pref.buttons+'%'
 resize()
}
function hud(){
 $('lure').hidden=P.i!==0||panic<=0||!!watcher.lure||!P.stones;$('lure').textContent='Stone '+P.stones
 $('duck').textContent=low?'Stand':'Low'
 let t=nearest(),vals=[['♥',P.health,'#ec8872'],['ϟ',P.stamina,'#8ee0cc']]
 $('stats').innerHTML=vals.map(([n,v,c])=>n+'<b><i style="background:'+c+';width:'+Math.ceil(v)+'%"></i></b>').join('')
 $('goal').textContent=rescue?(rescue.carry?'Return to the skiff':'Find the fallen • '+rescue.where):P.i<=2?islandLead()[0]:P.i==9&&S.box&&!S.finale?(P.trial==2?'East beach beacon':'West beach beacon'):S.box?'Return to the skiff':I[0]
 $('goal').textContent+=trailBearing()
 $('jump').hidden=$('duck').hidden=$('use').hidden=submerged()
 let heading=(a*180/pi+450)%360
 $('compass').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(heading/45)%8]+'  '+floor(heading)+'°'
 $('tip').textContent=['looseKey','projector'].includes(t?.id)?t.label:t?.id==='task'&&P.i===1?(low?'Reach under roots · Use':'Tap Low to crouch'):pits.some(([u,v])=>hypot(x-u,y-v)<1.33)?'Pit nearby · Go around':ttl>0?toast:t?t.label:''
 $('act').hidden=!t;$('act').textContent=t?.kind=='loot'||t?.kind=='brass'||t?.id==='lens'?'Take':t?.kind=='book'?'Read':'Use'
 $('use').textContent=cool>0?Math.ceil(cool)+'s':'Pulse'
 $('danger').textContent=panic>0&&!P.i?watcher.status():panic>0?(stun>0?'STUNNED':'THE HUNT'):P.bleed>0?'BLEEDING':P.health<40?'INJURED':''
 if(spotted)$('danger').textContent='⚠'
 if(submerged())$('danger').textContent='AIR · '+Math.ceil(P.oxygen)+' s'+(P.oxygen<11?' · Surface now':'')
 $('veil').style.boxShadow=hurt>0||P.health<35?'inset 0 0 14vmin #b9211c99':'none'
}
$('lure').onpointerdown=watcher.scatter
