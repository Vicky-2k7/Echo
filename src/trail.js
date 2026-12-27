// Rebuild the walking route on a tile change, a new objective or a changed world.
pref.assist=pref.assist??0
const inks=['#61ffac','#ffda52','#60c7ff','#ff625e']
const locate=id=>things.find(t=>t.id===id)
function missionGoal(){
 let n=P.i
 if(rescue){
  let z=rescue.point[1]
  if(P.layer&&(!rescue.carry&&z===P.layer))return 'fallen'
  if(P.layer)return 'return'
  if(rescue.carry)return 'boat'
  if(!P.bag.bandage&&!P.bag.kit)return locate('bandage')?'bandage':locate('kit')?'kit':'camp'
  if(!P.i&&!S.open&&!z&&rescue.point[2]<12&&rescue.point[3]<15&&rescue.point[3]>4&&rescue.point[2]>7)return 'door'
  return z===1?'cellar':z===2?'attic':'fallen'
 }
 if(P.layer===3)return S.relicPage?'return':'relicPage'
 if(P.layer)return 'return'
 if(S.box)return 'boat'
 if(!n)return S.open&&!S.journal?'journal':S.open?'box':P.bag.latch?'door':!S.journal?'journal':'drawer'
 if(n===1)return S.rang?'looseKey':!S.journal?'journal':'task'
 if(n===2)return caches.find(([id])=>!S[id])?.[0]||'gate'
 if(n===3)return S.risen?'arch':S.solved?'well':['page','loom','oven','furrow','tomb'].find(id=>!S[id])||'rite'
 if(n===4)return !S.face?(P.bag.rope?'face':'rope'):S.seam?'quartz':'seam'
 if(n===5)return !S.spare?'spare':!S.radio?'radio':'source'
 if(n===6)return !S.plate?'plate':S.lens?'fix':'lens'
 if(n===7)return S.sunDir!==3?'sun':S.dawnDir!==0?'dawn':'seal'
 if(n===8)return !S.westRod?'westRod':!S.eastRod?'eastRod':'mast'
 return !S.openVault?'vault':!S.westLight?'westLight':'eastLight'
}
// A pinned lead never changes a lock, quest flag or the underlying mission.
function alternate(t){
 if(!t||rescue||alarm>0&&P.i===2||P.i===3&&S.risen&&!S.gateOpen||P.i===9&&S.openVault&&!S.finale)return false
 if(['trace','imprint','negative','stranger','chart','orders','photo','portrait','log','diary','cache','descent','relicPage','tunnel','cellar','attic'].includes(t.id))return true
 if(t.id==='camp'||['bandage','kit','cell','battery'].includes(t.id))return true
 return P.i===2&&t.kind==='search'||P.i===3&&(['loom','oven','page'].includes(t.id)||S.page&&t.kind==='rune')||P.i===8&&t.kind==='rod'
}
function destination(){
 let t=locate(S.pin)
 return !pref.assist&&alternate(t)?t.id:missionGoal()
}
function pin(t){
 if(!t||pref.assist||(!alternate(t)&&t.id!==missionGoal())||!tracePath(t).length)return false
 if(t.id===missionGoal())delete S.pin
 else S.pin=t.id
 save();drawMap();sound(690,.12,.05,310)
 return true
}
function lockedSite(t){
 return t.kind==='hazard'||t.id==='gate'&&streetCount()<3||t.id==='arch'&&!S.risen||t.id==='door'&&!P.bag.latch||
  t.id==='boat'&&(rescue?!rescue.carry:!S.box)
}
// Things that remain on the terrain after use are no longer destinations.
function resolved(t){
 return t.id==='vault'&&S.openVault||t.id==='well'&&S.risen||t.id==='rite'&&S.solved||t.id==='arch'&&S.gateOpen||
  t.id==='sun'&&S.sunDir===3||t.id==='dawn'&&S.dawnDir===0
}
function required(t){
 if(!t)return false
 if(P.layer===3)return false
 if(t.id===missionGoal())return true
 if(rescue||S.box||resolved(t))return false
 return [ ['door','drawer','box','journal'],['task'],['rx','medic','port','gate'],['page','loom','oven','tomb','furrow','rite','well','arch'],['rope','face','seam','quartz'],['spare','radio','source'],['plate','lens','fix'],['dawn','sun','seal'],['westRod','eastRod','mast'],['vault','eastLight','westLight'] ][P.i].includes(t.id)
}
function dangerTile(i,j){return pits.some(([u,v])=>floor(u)===i&&floor(v)===j)||things.some(o=>o.kind==='hazard'&&floor(o.u)===i&&floor(o.v)===j)}
function safeCell(i,j){return !wall(i,j)&&!furnished(i+.5,j+.5)&&!dangerTile(i,j)}
function tracePath(t,sx=x,sy=y){
 if(!t)return []
 const start=floor(sy)*29+floor(sx),prev=new Int16Array(725).fill(-1),q=[start]
 prev[start]=start
 for(let k of q){
  let i=k%29,j=floor(k/29),u=i+.5,v=j+.5
  if(hypot(u-t.u,v-t.v)<=1.19&&(t.kind==='door'||watcher.clear(u,v,t.u,t.v))){
   let path=[]
   while(k!==start){path.push([k%29+.5,floor(k/29)+.5]);k=prev[k]}
   return [[floor(sx)+.5,floor(sy)+.5],...path.reverse()]
  }
  for(let h of [k-29,k+1,k-1,k+29])if(prev[h]===-1&&safeCell(h%29,floor(h/29))){prev[h]=k;q.push(h)}
 }
 return []
}
// Collapse stair-steps into a single elbow, without skipping any collision
// checks or shortening the route through a wall. Only run on a route rebuild.
function straighter(path){
 let bends=0
 for(let j=2;j<path.length;j++)if(path[j][0]!==path[j-2][0]&&path[j][1]!==path[j-2][1])bends++
 if(bends<2)return path
 for(let i=0;i<path.length-2;i++){
  let [u,v]=path[i]
  for(let j=path.length-1;j>=i+3;j--){
   let [m,n]=path[j],dx=m-u,dy=n-v
   if(!dx||!dy||abs(dx)+abs(dy)!==j-i)continue
   // Prefer not to introduce a new turn at the start of the subpath.
   let horizontal=i?path[i-1][1]===v:path[i+1][1]===v,accepted=false
   for(let first of [horizontal,!horizontal]){
    let k=u,l=v,legs=[]
    while(k!==m||l!==n){
     if(first?k!==m:l===n)k+=Math.sign(dx)
     else l+=Math.sign(dy)
     if(!safeCell(floor(k),floor(l)))break
     legs.push([k,l])
    }
    if(legs.length!==j-i)continue
    path.splice(i+1,j-i,...legs)
    i=j-1;accepted=true;break
   }
   if(accepted)break
  }
 }
 return path
}
let walkGuide={}
function guidance(){
 const t=locate(destination()),k=floor(x)+29*floor(y)
 if(maze!==walkGuide.world||walkGuide.t!==t||walkGuide.k!==k||walkGuide.list!==things){
  let path=straighter(tracePath(t))
  walkGuide={t,world:maze,k,path,list:things}
 }
 // A partial step can cross a tile boundary before the player clears a corner.
 // Keep the bend ahead of them until the exit is wide enough for their body.
 let {path}=walkGuide,next=path[1]||t&&[t.u,t.v]
 if(next&&path.length>1&&!clearStep(...next))next=path[0]
 if(t&&hypot(t.u-x,t.v-y)<=1.46&&watcher.clear(x,y,t.u,t.v))next=[t.u,t.v]
 walkGuide.next=next
 return walkGuide
}
function clearStep(u,v){
 let steps=Math.ceil(hypot(x-u,y-v)*9)
 for(let i=1;i<=steps;i++){
  let p=x+(u-x)*i/steps,q=y+(v-y)*i/steps
  if(furnished(p,q)&&!furnished(x,y))return false
  for(let dx of [-.17,.17])for(let dy of [-.17,.17])if(wall(p+dx,q+dy))return false
 }
 return true
}
function direction(point){
 return (Math.round((Math.atan2(point[1]-y,point[0]-x)-a)*4/pi)%8+8)%8
}
function headingTo(point){
 return ['↑ Ahead','Bear right','→ Right','Turn right','Turn around','Turn left','← Left','Bear left'][direction(point)]
}
const itemActions={
 book:'Read',frame:'Inspect',trace:'Read',search:'Search',loot:'Take',brass:'Take',gate:'Open',door:'Fit latch',imprint:'Reveal',rune:'Inspect',
 well:'Inspect',camp:'Rest',person:'Talk',stairs:'Go',beacon:'Light',hazard:'Clear',mirror:'Turn',ladder:'Climb',plate:'Take',fuse:'Take',
 lens:'Expose',bath:'Develop',lamp:'Repair',bed:'Hide',chair:'Inspect',arch:'Unlock',radio:'Tune',mast:'Connect',rod:'Earth',signal:'Trace'
}
function itemName(t){
 return ({rx:'Pharmacy',medic:'Ambulance',port:'Port office',drawer:'Brass latch',task:'White tree',looseKey:'Brass key',door:'West bedroom',
  arch:'South arch',gate:'North gate',boat:P.i===9?'Archive':P.i===2?'North skiff':'South skiff',fix:'Silver bath',lens:'Eclipse camera',mast:'Storm mast',westRod:'West cable',eastRod:'East cable',
  cover6:'West shelter',cover14:'Stone shelter',cover22:'East shelter',face:'North face',vault:'Nine bearings',source:'Last signal',
  plate:'Glass plate',quartz:'Singing crystal',seam:'Glass seam',well:'Village well',rite:'Offering bowls',tomb:'Nameless grave',furrow:'Plough stone',
  page:'Lamplighter’s diary',camp:'Camp · checkpoint',orders:'Evacuation order',box:'Bell cabinet'})[t.id]||t.label.replace(/^(Read |Search · |Inspect |Take |Open )/,'')
}
function itemVerb(t){
 if(t.kind==='scar')return 'Inspect'
 if(lockedSite(t)&&t.kind!=='hazard')return 'Check'
 return ({boat:P.i===9?'Open':'Board',vault:'Align',box:'Ring',cache:'Open',rite:'Offer',seal:'Release',negative:'Inspect',fallen:'Rescue',quartz:'Extract',seam:'Listen',return:'Return',relicPage:'Read',descent:'Enter'})[t.id]||itemActions[t.kind]||'Use'
}
function itemSymbol(t){
 if(lockedSite(t))return '!'
 if(t.kind==='frame')return '▣'
 if(['book','trace'].includes(t.kind))return '▤'
 if(['search','brass'].includes(t.kind)||['drawer','gate','door','arch'].includes(t.id))return '◈'
 if(['bandage','kit'].includes(t.id))return '+'
 if(['imprint','rune'].includes(t.kind))return '✧'
 if(t.kind==='boat')return '⚓'
 if(t.kind==='loot')return '▥'
 if(['vault','crystal','altar'].includes(t.kind))return '♦'
 return required(t)?'◆':'?'
}
function trailHUD(t){
 let {t:goal,next,path}=guidance(),label=$('goal'),order=label.textContent,detail=''
 let sideTrip=goal&&!required(goal),guided=!pref.assist
 if(!P.layer&&!rescue&&P.i===2){
  order=S.box?'Run north · Board skiff':streetCount()===3?'3/3 keys · Unlock north gate':streetCount()+'/3 keys · Search '+(goal?.kind==='search'?itemName(goal):caches.find(([id])=>!S[id])[3])
 }
 if(!rescue&&!P.layer&&P.i===8&&!S.box&&goal?.kind==='rod')order='Earth '+(goal.id==='eastRod'?'east':'west')+' cable · '+(+!!S.westRod + +!!S.eastRod)+'/2'
 if(!rescue&&!P.layer&&P.i===3&&goal&&['page','loom','oven','tomb','furrow'].includes(goal.id)&&goal.id!==missionGoal())order=itemVerb(goal)+' · '+itemName(goal)
 if(P.layer===3)order=islandLead()[0]
 else if(P.layer&&!rescue)order=P.layer===1?'Return upstairs to continue':'Return downstairs to continue'
 if(guided&&goal&&next&&path.length){
  if(sideTrip&&P.layer!==3){order=itemVerb(goal)+' · '+itemName(goal)}
  let distance=path.length-1
  detail=t===goal?'◆  '+itemVerb(t)+' now':headingTo(next)+(distance>0?'   ·   '+distance+' m':'   ·   Here')
  if(distance>1&&direction(next)===0){
   let n=1
   while(n<distance&&path[n][0]*2===path[n+1][0]+path[n-1][0]&&path[n][1]*2===path[n+1][1]+path[n-1][1])n++
   if(n<distance&&n<=5){
    let dx=path[n][0]-path[n-1][0],dy=path[n][1]-path[n-1][1]
    detail+=dx*(path[n+1][1]-path[n][1])>dy*(path[n+1][0]-path[n][0])?' · Right in '+n+' m':' · Left in '+n+' m'
   }
  }
 }
 label.textContent=order
 label.dataset.hint=detail;label.classList.toggle('detour',!!sideTrip)
 $('receipt').textContent=ttl>0&&t?toast:''
 if(!t)return
 let msg=itemName(t),req=required(t),blocked=lockedSite(t)
 if(P.i===8&&t.id==='descent')msg+=charge()<=6?' · LOW':' · Wait'
 if(P.i===6&&t.id==='lens'&&S.plate||P.i===8&&(t.kind==='rod'||t.kind==='mast'||t.kind==='shelter'))msg+=' · '+(t.kind==='lens'?specialHint(t):charge()<=6?'LOW':'Wait')
 if(t.id==='face'&&P.stamina<30&&P.bag.rope)msg+=' · Rest to 30'
 if(t.id==='task'&&!low)msg+=' · Crouch first'
 if((t.kind==='rune'||t.kind==='imprint')&&!torch)msg+=' · Lamp needed'
 let state=t.kind==='hazard'?'Hazard':blocked?'Locked':resolved(t)?'Done':req?'Required':'Optional'
 $('act').textContent=itemVerb(t)
 $('tip').textContent=itemSymbol(t)+'  '+msg+(pref.assist===2?'':'  ·  '+state)
 $('tip').style.color=inks[blocked?3:req?1:2]
}
function badge(b,u,v,r,c,s){
 b.save();b.translate(u,v);b.lineWidth=max(1,r*.13);b.strokeStyle=c;b.fillStyle='#07141af0'
 b.beginPath()
 if(s==='!'){b.moveTo(0,-r*1.23);b.lineTo(r,r*.83);b.lineTo(-r,r*.83);b.closePath()}
 else if(s==='◆'){b.moveTo(0,-r);b.lineTo(r,0);b.lineTo(0,r);b.lineTo(-r,0);b.closePath()}
 else b.arc(0,0,r,0,2*pi)
 b.fill();b.stroke()
 if(s==='➤'||s==='→'){b.lineWidth=1;pathArrow(b,c,r*.72)}
 else if(s==='◆')oval(b,c,0,0,r*.29,r*.29)
 else label(b,s,0,r*.39,r*1.32,c,'sans-serif')
 b.restore()
}
// Guide marks are anchored in the level, projected with the active camera.
// Project the actual bend as a polygon, then stroke it so fog cannot wash it out.
// Maintain a useful bearing when the next ground mark is below the player's
// feet or beyond the frustum. Never point straight at a goal behind a wall.
function edgeGuide(b,point,dye,groundVisible){
 if(!point)return
 let offset=Math.atan2(point[1]-y,point[0]-x)-a
 let angle=Math.atan2(sin(offset),cos(offset)),behind=abs(angle)>2.62
 if(groundVisible&&abs(angle)<.85)return
 let edge=abs(angle)>.55
 let u=edge?W*(angle<0?.135:.865):W*.5,v=edge?H*.38:H*.565
 let r=H*.044
 b.save();b.translate(u,v)
 b.beginPath();b.arc(0,0,r*1.27,0,pi*2)
 b.fillStyle='#05141be6';b.fill();b.lineWidth=max(1,H*.0029);b.strokeStyle=dye;b.stroke()
 b.rotate(behind?pi/2:edge?angle<0?pi:0:angle-pi/2)
 b.strokeStyle='#041011';b.lineWidth=2;pathArrow(b,dye,r*.91)
 b.restore()
}
function worldTrail(project){
 if(!active||pref.assist===2)return
 let {path,t:target,next:lead}=guidance(),b=ctx,painted=false
 let dye=inks[required(target)?0:2],turn=null
 function visible(u,v){return watcher.clear(x,y,u,v)}
 function point(u,v,z){
  let [i,j,d]=project(u,v,z)
  return d>.13&&i>-60&&i<W+60&&j>-60&&j<H+60?[i,j,d]:null
 }
 b.save();b.lineJoin='round'
 if(!pref.assist)for(let i=min(9,path.length-1);i>=1;i--){
  let [u,v]=path[i],prev=path[i-1],next=path[i+1]||[target.u,target.v],dx=next[0]-u,dy=next[1]-v
  if(!dx&&!dy||!visible(u,v))continue
  let bend=dx!==u-prev[0]||dy!==v-prev[1]
  if(i>1&&i%2===0&&!bend)continue
  // Attach a standing arrow to the junction itself. Ground paint alone
  // becomes foreshortened or slips under the camera at close range.
  if(bend&&i<path.length-1&&i<7){
   let screen=point(u,v,.37)
   if(screen&&screen[2]>.55)turn=[screen,Math.atan2(dy,dx)-a]
  }
  let p=point(u,v,.13);if(!p)continue
  let r=Math.atan2(dy,dx),k=.37
  let pts=[[1,0],[-.34,.93],[-.34,.38],[-1,.38],[-1,-.38],[-.34,-.38],[-.34,-.93]].map(([a,b])=>point(u+k*(a*cos(r)-b*sin(r)),v+k*(b*cos(r)+a*sin(r)),.115))
  if(!pts.every(Boolean))continue
  if(i<=4&&p[0]>W*.065&&p[0]<W*.935&&p[1]<H*.9)painted=true
  b.beginPath();for(let q of pts)b.lineTo(q[0],q[1]);b.closePath()
  b.strokeStyle='#061519';b.lineWidth=max(2,H*.009);b.stroke();b.fillStyle=dye;b.fill()
 }
 if(turn){
  let [[u,v,d],ang]=turn,r=H*limit(.125/(d+.6),.036,.068)
  b.save();b.translate(u,v);b.rotate(ang-pi/2)
  b.strokeStyle='#061619';b.lineWidth=max(2,r*.23)
  pathArrow(b,dye,r);b.restore()
 }
 if(!pref.assist&&path.length&&nearest()!==target)edgeGuide(b,lead,dye,painted||!!turn)
 let marks=[]
 for(let t of things){
  let d=hypot(t.u-x,t.v-y),main=t===target,req=required(t)
  if(!main&&(resolved(t)||pref.assist===1)||d>(main?15:req?6:3.8))continue
  if(!visible(t.u,t.v)&&!(t.kind==='door'&&d<1.65))continue
  let p=point(t.u,t.v,min(1.1,(t.h??.65)+.22)+.035*sin(P.time*3))
  if(!p)continue
  let danger=lockedSite(t)
  marks.push([p,main,danger?3:main&&t.id==='boat'?0:req?1:2,danger?'!':req?'◆':t.kind==='loot'?'+':'?'])
 }
 for(let [u,v] of pits)if(visible(u,v)&&hypot(u-x,v-y)<5){let p=point(u,v,.25);if(p)marks.push([p,false,3,'!'])}
 for(let [p,main,c,s] of marks.sort((l,r)=>r[0][2]-l[0][2])){
  let r=H*limit((main?.082:.045)/Math.sqrt(p[2]),main?.036:.024,main?.058:.041)
  b.save();b.translate(p[0],p[1]+r*1.48);b.rotate(pi/2);b.strokeStyle='#07141a';b.lineWidth=2;pathArrow(b,inks[c],r*.51);b.restore()
  badge(b,p[0],p[1],r,inks[c],s)
  if(main&&!pref.assist&&p[2]>1.55&&p[1]>H*.22){
   let txt=itemName(target),h=H*.036
   b.font=h+'px sans-serif';let w=b.measureText(txt).width+15
   if(p[0]>w/2&&p[0]<W-w/2){
    rect(b,'#041416ed',p[0]-w/2,p[1]-r-h*1.9,w,h*1.55)
    label(b,txt,p[0],p[1]-r-h*.76,h,inks[c],'sans-serif')
   }
  }
 }
 b.restore()
}
// Coordinates are stored on the actual unfolded sheet, independent of aspect ratio.
let localSheet=false,chartHits=[],chartInverse
function chartSelect(e){
 if(!localSheet||pref.assist||!e.detail||!chartInverse||elapsed<.31)return false
 let r=paper.getBoundingClientRect(),p=new DOMPoint((e.clientX-r.left)*paper.width/r.width,(e.clientY-r.top)*paper.height/r.height).matrixTransform(chartInverse)
 let h=chartHits.map(o=>({...o,d:hypot(o.u-p.x,o.v-p.y)})).filter(o=>o.d<o.r).sort((a,b)=>a.d-b.d)[0]
 if(!h)return false
 return pin(h.t)
}
function localMap(b){
 const {path,t}=guidance(),X=u=>38+u*17.1,Y=v=>51+v*16.5,ink='#392319',green='#075438',blue='#124b78'
 const detour=t&&!required(t),dye=detour?blue:green
 chartHits=[];chartInverse=b.getTransform().inverse()
 b.save()
 rect(b,'#f0d49d99',30,43,512,430)
 for(let j=0;j<25;j++)for(let i=0;i<29;i++){
  let blocked=wall(i,j),item=furnished(i+.5,j+.5)
  if(blocked||item)rect(b,blocked?'#503a2cee':'#876546cc',X(i),Y(j),17.4,16.8)
  else if(!(i%4||j%4))rect(b,'#4e341a47',X(i),Y(j),2,2)
 }
 if(!pref.assist&&t&&path.length){
  b.lineJoin='round';b.lineCap='round'
  b.beginPath();b.moveTo(X(x),Y(y))
  for(let [u,v] of path)b.lineTo(X(u),Y(v))
  b.lineTo(X(t.u),Y(t.v))
  b.lineWidth=10;b.strokeStyle='#fbe9be';b.stroke();b.lineWidth=5;b.strokeStyle=dye;b.stroke()
  for(let i=1;i<path.length;i+=2){
   let [u,v]=path[i];b.save();b.translate(X(u),Y(v));b.rotate(Math.atan2(v-path[i-1][1],u-path[i-1][0]))
   b.lineWidth=2;b.strokeStyle='#fce9c2';pathArrow(b,dye,13);b.restore()
  }
 }
 function entry(i,j){badge(b,X(i+.5),Y(j+.5),10,inks[0],'E')}
 if(pref.assist!==2){
  if(!P.layer&&P.i===2)for(let shop of shops)entry(shop.x===1?8:20,shop.door)
  if(P.i>=3)for(let home of sites.homes)entry(home.c,home.d)
  if(!P.i&&!P.layer){entry(14,14);entry(7,10);if(S.open)entry(12,9)}
  for(let [u,v] of pits)badge(b,X(u),Y(v),11,inks[3],'!')
  if(S.traceAt&&S.imprint&&!P.layer)badge(b,X(S.traceAt[0]+.5),Y(S.traceAt[1]+.5),10,inks[2],'✓')
  if(P.checkpoint[2]===P.layer)badge(b,X(P.checkpoint[0]),Y(P.checkpoint[1]),12,'#fff','C')
  for(let o of [...things].sort((a,b)=>Number(a===t)-Number(b===t))){
   let main=required(o),exit=['boat','gate','stairs','arch','door'].includes(o.kind),risk=lockedSite(o)
   if(resolved(o)||pref.assist&&o!==t&&!exit)continue
   if(P.i===2&&o.kind==='search'&&pref.assist===0&&o!==t){let name=({rx:'RX',port:'PORT',medic:'MED'})[o.id];rect(b,'#362c21',X(o.u)-29,Y(o.v)-37,58,22);label(b,name,X(o.u),Y(o.v)-20,17,'#ffe7a3','sans-serif')}
   if(!main&&!exit&&!risk&&!alternate(o)&&o.kind!=='shelter')continue
   let u=X(o.u),v=Y(o.v),canPin=o.id===missionGoal()||alternate(o)
   if(o===t){
    b.lineWidth=5;b.strokeStyle=dye;b.beginPath();b.arc(u,v,22,0,2*pi);b.stroke()
    oval(b,'#ffefbc',u,v,19,19)
   }
   let mark=risk?'!':o.kind==='camp'?'☾':main?'◆':o.id==='descent'?'?':exit?'E':o.kind==='loot'?'+':'?'
   badge(b,u,v,o===t?15:11,inks[risk?3:main?1:exit&&o.id!=='descent'?0:2],mark)
   if(canPin)chartHits.push({u,v,t:o,r:26})
  }
 }
 b.save();b.translate(X(x),Y(y));b.rotate(a);b.strokeStyle='#fff5cd';b.lineWidth=3;pathArrow(b,'#122039',17);b.restore()
 label(b,'N',273,38,21,ink,'sans-serif')
 b.save();b.translate(295,30);b.rotate(-pi/2);b.strokeStyle=ink;b.lineWidth=1;pathArrow(b,ink,10);b.restore()
 label(b,P.layer===3?rooms[P.i][0]:I[0],733,67,29,ink)
 let goal=pref.assist===2?'Free exploration':t?itemName(t):'Field notes'
 label(b,goal,733,106,min(25,610/goal.length),dye)
 if(!pref.assist&&t&&path.length)label(b,(detour?'Side trail':P.i===2&&!S.box?streetCount()+'/3 keys':'Main route')+'  ·  '+(path.length-1)+' m',732,135,21,dye)
 const rows=[['➤','You · facing',0],['→','Route',0],['◆','Required',1],['?','Optional lead',2],['!','Danger / locked',3],['E','Entry or exit',0],['C','Checkpoint',-1],['☾','Rest   /   +  Supplies',2]]
 rows.forEach(([s,l,c],i)=>{badge(b,596,166+i*32,13,inks[c]||'#fff',s);label(b,l,755,173+i*32,21,ink)})
 if(!pref.assist&&chartHits.some(h=>h.t!==t)){
  label(b,'Tap a lead to track it',731,431,20,ink)
  let choices=!P.layer&&P.i===2?caches.map(([id])=>locate(id)).filter(Boolean):[]
  let target=t?.id!==missionGoal()?locate(missionGoal()):choices.find(o=>o!==t)
  if(target){
   rect(b,'#3e3125',580,444,300,49)
   label(b,(detour?'Main':t?.id!==missionGoal()?'Reset':'Track')+'  /  '+itemName(target),730,475,20,'#ffeab9','sans-serif')
   for(let u=604;u<=868;u+=24)chartHits.push({u,v:468,t:target,r:30})
  }else label(b,S.imprint?'✓  '+lore[P.i][0]+' copied':'Tap blank paper to close',730,471,20,ink)
 }else label(b,'Tap paper to close',730,461,21,ink)
 b.restore()
}
function pathArrow(b,col,r){
 b.fillStyle=col;b.beginPath();b.moveTo(r,0);b.lineTo(-r*.74,r*.68);b.lineTo(-r*.39,0);b.lineTo(-r*.74,-r*.68);b.closePath();b.stroke();b.fill()
}
function flipChart(){
 localSheet=!localSheet;$('flip').textContent=localSheet?'All islands':'Local route';drawMap()
}
document.addEventListener('keydown',e=>{
 if(e.code!=='Escape'||e.repeat)return
 if(['chart','read','folio','search'].includes(mode))e.stopImmediatePropagation()
 if(mode==='chart')paper.click()
 else if(mode==='read'||mode==='folio'||mode==='search')play()
})
