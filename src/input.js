let left=null,right=null,rx,ry,ox,oy
// +X is east, +Y south. Yaw increases clockwise from east. Positive pitch is down.
// Browser dx/dy already match these axes. Invert only on an explicit preference.
let badMotion=0,pendingLock=false,lookX=0,lookY=0,locked=false,skipWarp=false
const held=new Set()
function queueLook(dx,dy,mouse){
 if(!active||!Number.isFinite(dx+dy))return
 let gain=(mouse?pref.mouseSpeed:pref.sensitivity)*.32/max(1,innerHeight)
 lookX+=gain*(pref.invertX?-dx:dx)
 lookY=limit(lookY+gain*(pref.invertY?-dy:dy)/1.48,-.44-pitch,.44-pitch)
}
function easeLook(dt){
 const k=1-Math.exp(-dt*100)
 a+=lookX*k;pitch=limit(pitch+lookY*k,-.44,.44)
 lookX*=1-k;lookY*=1-k
 if(abs(lookX)<.000001)lookX=0
 if(abs(lookY)<.000001)lookY=0
}
function resetLook(){lookX=lookY=0;right=null;rx=ry=0}
// A browser can decline capture while the separate pointer-lock prompt is open.
// Keep window-level drag handling alive in that case (and on older WebViews).
function holdPointer(el,e){
 if(!e.isTrusted||!el.setPointerCapture)return
 try{el.setPointerCapture(e.pointerId)}catch{}
}
function release(){
 resetLook();left=null;held.clear();side=forward=0;$('stick').style.transform=''
 if(document.pointerLockElement||pendingLock)document.exitPointerLock?.();pendingLock=false
}
function lockState(on){
 badMotion=0;pendingLock=false;locked=on;skipWarp=on;resetLook()
 if(on&&!active)document.exitPointerLock?.()
}
document.addEventListener('pointerlockchange',()=>lockState(document.pointerLockElement===$('c')))
document.addEventListener('pointerlockerror',()=>{lockState(false);note('Mouse capture unavailable. Drag to look.')})
function toggleLock(){
 if(locked||pendingLock){pendingLock=false;return document.exitPointerLock?.()}
 try{
  if(!$('c').requestPointerLock)throw Error()
  pendingLock=true;let promise=$('c').requestPointerLock()
  promise?.catch(()=>{pendingLock=false;note('Drag to look. Mouse capture unavailable.')})
 }catch{pendingLock=false;note('Drag to look. Mouse capture unavailable.')}
}
function relativeLook(dx,dy){
 if(!locked||!active)return
 // A failed cursor grab may emit a stream of INT_MIN-based coordinates,
 // even after the first recenter. Never allow one into the saved heading.
 let warp=skipWarp;skipWarp=false
 if(!Number.isFinite(dx+dy)||abs(dx)>max(96,innerWidth*(warp?.24:.48))||abs(dy)>max(96,innerHeight*(warp?.24:.6))){
  if(++badMotion>=3&&document.pointerLockElement){
   document.exitPointerLock();lockState(false);note('Mouse capture lost · drag to look.')
  }
  return
 }
 badMotion=0;queueLook(dx,dy,true)
}
// Locked browsers may fire both mousemove and pointermove. Consume only one.
document.addEventListener('mousemove',e=>relativeLook(e.movementX,e.movementY))
function keyMovement(){
 if(left!==null)return
 forward=Number(held.has('KeyW'))-Number(held.has('KeyS'))
 side=Number(held.has('KeyD'))-Number(held.has('KeyA'))
 let m=max(1,hypot(side,forward));side/=m;forward/=m
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(mode==='sea'){
  let k={KeyW:'ahead',ArrowUp:'ahead',KeyS:'brake',ArrowDown:'brake',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'}[e.code]
  if(k){e.preventDefault();helm.set(e.code,k)}
  if(!e.repeat&&['KeyP','Escape'].includes(e.code))pauseGame()
  return
 }
 if(!active)return
 if(['KeyW','KeyS','KeyA','KeyD'].includes(e.code)){held.add(e.code);keyMovement();e.preventDefault();return}
 if(e.repeat)return
 const ops={KeyL:toggleLock,KeyE:interact,KeyP:pauseGame,Escape:pauseGame,KeyM:()=>chart(play),KeyB:bag,
 KeyF:()=>$('light').onpointerdown(),KeyC:()=>$('duck').onpointerdown(),Space:()=>$('jump').onpointerdown(),KeyQ:()=>$('use').onpointerdown()}
 if(ops[e.code]){e.preventDefault();ops[e.code]()}
})
document.addEventListener('keyup',e=>{helm.delete(e.code);if(held.delete(e.code))keyMovement()})
function moveStick(e){let dx=e.clientX-ox,dy=e.clientY-oy,r=$('pad').offsetWidth*.43,m=max(r,hypot(dx,dy));side=dx/m;forward=-dy/m;$('stick').style.transform='translate('+side*r*(pref.lefty?-1:1)+'px,'+-forward*r+'px)'}
onpointerdown=e=>{
 if(!active||e.target.closest('button'))return
 if(locked){if(e.button===0)interact();return}
 holdPointer(e.target,e)
 const cursor=e.pointerType==='mouse'
 let pad=$('pad').getBoundingClientRect()
 if((!cursor||hypot(e.clientX-pad.x-pad.width/2,e.clientY-pad.y-pad.height/2)<pad.width*.66)&&(pref.lefty?innerWidth-e.clientX:e.clientX)<innerWidth*.44&&left===null){left=e.pointerId;let b=$('pad').getBoundingClientRect();ox=b.x+b.width/2;oy=b.y+b.height/2;if(hypot(e.clientX-ox,e.clientY-oy)>b.width*.61){ox=e.clientX;oy=e.clientY}moveStick(e)}
 else if(right===null){right=e.pointerId;rx=e.clientX;ry=e.clientY}
}
onpointermove=e=>{
 if(!active)return
 if(e.pointerId===left)moveStick(e)
 if(!locked&&e.pointerId===right){
  queueLook(e.clientX-rx,e.clientY-ry,e.pointerType==='mouse')
  rx=e.clientX;ry=e.clientY
 }
}
onpointercancel=onlostpointercapture=onpointerup=e=>{if(e.pointerId===left){left=null;side=forward=0;$('stick').style.transform=''}if(e.pointerId===right){if(e.type==='pointercancel')lookX=lookY=0;else easeLook(1);right=null}}
$('jump').onpointerdown=()=>{if(!air&&P.stamina>10){P.stamina-=10;air=.67;sound(90,.12)}}
$('turn').onpointerdown=()=>a+=pi
$('pause').onclick=pauseGame
$('use').onpointerdown=()=>{if(cool<=0){cool=9;stun=2.8;blink=pref.flash?.32:0;sound(820,.6,.18,130)}}
document.onvisibilitychange=()=>{if(document.hidden){pauseGame();save();audio?.suspend()}}
function buzz(ms){if(pref.haptic)navigator.vibrate?.(ms)}
$('duck').onpointerdown=()=>{low=!low;$('duck').textContent=low?'Stand':'Low'}
$('light').onpointerdown=()=>{torch=!torch&&(P.i===3||P.battery>0);note(P.i===3?'Oil lantern '+(torch?'lit':'out'):'Lamp '+Math.ceil(P.battery)+'%')}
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
 $('goal').textContent=rescue?(rescue.carry?'Return to the skiff':'Find the fallen • '+rescue.where):islandLead()[0]
 if(pref.assist===1&&!rescue)$('goal').textContent+=trailBearing()

 let heading=((a*180/pi+90)%360+360)%360
 $('compass').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(heading/45)%8]+'  '+floor(heading)+'°'
 $('tip').textContent=P.i>=3?(ttl>0?toast:specialHint(t)):(t?.id==='looseKey'||(P.i===2&&t))?t.label:t?.id==='task'&&P.i===1?(low?'Reach under roots · Use':'Tap Low to crouch'):pits.some(([u,v])=>hypot(x-u,y-v)<1.33)?'Pit nearby · Go around':ttl>0?toast:t?t.label:''
 $('act').hidden=!t;$('act').textContent=t?.kind==='search'?'Search':t?.kind=='loot'||t?.kind=='brass'?'Take':t?.kind=='book'?'Read':'Use'
 $('tip').style.color='';trailHUD(t)
 $('use').textContent=cool>0?Math.ceil(cool)+'s':'Pulse'
 $('danger').textContent=P.i>=3&&panic>0?(stun>0?'STUNNED':isle.enemy):panic>0&&!P.i?watcher.status():panic>0?(stun>0?'STUNNED':'THE HUNT'):P.bleed>0?'BLEEDING':P.health<40?'INJURED':''
 if(spotted)$('danger').textContent='⚠'
 if(P.i===2&&streetDanger>0)$('danger').textContent=stun>0?'STUNNED':'⚠  CLOSE'
 $('veil').style.boxShadow=hurt>0||P.health<35?'inset 0 0 14vmin #b9211c99':'none'
}
$('lure').onpointerdown=watcher.scatter
