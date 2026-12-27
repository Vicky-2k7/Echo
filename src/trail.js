// Rebuild the walking walkGuide on a tile change, a new objective or a changed world.
pref.assist=pref.assist??0
const inks=['#61ffac','#ffda52','#60c7ff','#ff625e']
const locate=id=>things.find(t=>t.id===id)
function destination(){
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
function required(t){
 if(!t)return false
 if(t.id===destination())return true
 if(rescue||S.box)return false
 return [[],[],['rx','medic','port','gate'],['page','loom','oven','tomb','furrow','rite','well','arch'],['rope','face','seam','quartz'],['spare','radio','source'],['plate','lens','fix'],['dawn','sun','seal'],['westRod','eastRod','mast'],['vault','eastLight','westLight']][P.i].includes(t.id)||!P.i&&['door','drawer','box'].includes(t.id)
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
let walkGuide={}
function guidance(){
 const t=locate(destination()),k=floor(x)+29*floor(y)
 if(maze!==walkGuide.world||walkGuide.t!==t||walkGuide.k!==k||walkGuide.list!==things){
  let path=tracePath(t),end=path[path.length-1]
  let next=path[1]||end
  if(t&&end&&hypot(end[0]-x,end[1]-y)<.74)next=[t.u,t.v]
  walkGuide={t,world:maze,k,path,next,list:things}
 }
 return walkGuide
}
function headingTo(t){
 let r=Math.atan2(t[1]-y,t[0]-x)-a
 return ['↑','Bear right','Right','Turn right','Turn around','Turn left','Left','Bear left'][(Math.round(r*4/pi)+8)%8]
}
function trailHUD(t){
 let {t:goal,next,path}=guidance()
 if(!rescue&&P.i===2)$('goal').textContent=S.box?'Run north · Board skiff':streetCount()===3?'3/3 keys · Unlock north gate':streetCount()+'/3 keys · Search '+caches.find(row=>row[0]===goal?.id)?.[3]
 if(!rescue&&P.layer)$('goal').textContent=P.layer===1?'Return upstairs to continue':'Return downstairs to continue'
 if(!pref.assist&&next&&goal&&t!==goal){
  let near=path.length<=1
  $('goal').textContent+=' · '+headingTo(near?[goal.u,goal.v]:next)+(near?' here':' '+(path.length-1)+' m')
 }
 $('receipt').textContent=ttl>0&&t?toast:'';if(!t||pref.assist===2)return
 let id=t.id,kind=t.kind,book=['book','frame','trace'].includes(kind)
 let icon=kind==='hazard'?'!':book?'▤':['search','brass'].includes(kind)||id==='drawer'?'◈':kind==='loot'?'+':kind==='boat'?'⚓':'◆'
 let action=kind==='frame'?'Inspect':book?'Read':kind==='search'?'Search':kind==='loot'||kind==='brass'?'Take':kind==='gate'||kind==='door'?'Open':kind==='imprint'||kind==='rune'||kind==='well'?'Inspect':kind==='camp'?'Rest':'Use'
 if(id==='drawer'||id==='looseKey')icon='◈'
 if(kind==='person')action='Talk'
 if(id==='vault'||id==='box'||id==='cache')action='Open'
 if(kind==='stairs')action='Go'
 if(kind==='beacon')action='Light'
 let name=t.label.replace(/^(Read |Search · |Inspect )/,'')
 let msg=P.i===6&&id==='lens'||P.i===8?specialHint(t):id==='task'&&P.i===1&&!low?'Tap Low first':name
 $('act').textContent=action
 $('tip').textContent=icon+' '+msg+' · '+(required(t)?'Required':'Optional')
 $('tip').style.color=required(t)?inks[1]:kind==='hazard'?inks[3]:inks[2]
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
function worldTrail(project){
 if(!active||pref.assist===2)return
 let {path,t:target}=guidance(),b=ctx
 function visible(u,v){return watcher.clear(x,y,u,v)}
 function point(u,v,z){
  let [i,j,d]=project(u,v,z)
  return d>.13&&i>-60&&i<W+60&&j>-60&&j<H+60?[i,j,d]:null
 }
 b.save();b.lineJoin='round'
 if(!pref.assist)for(let i=min(9,path.length-1);i>=1;i--){
  let [u,v]=path[i],prev=path[i-1],next=path[i+1]||[target.u,target.v],dx=next[0]-u,dy=next[1]-v
  if(!dx&&!dy||!visible(u,v))continue
  if(i>1&&i%2===0&&dx===u-prev[0]&&dy===v-prev[1])continue
  let p=point(u,v,.13);if(!p)continue
  let r=Math.atan2(dy,dx),k=.37
  let pts=[[1,0],[-.34,.93],[-.34,.38],[-1,.38],[-1,-.38],[-.34,-.38],[-.34,-.93]].map(([a,b])=>point(u+k*(a*cos(r)-b*sin(r)),v+k*(b*cos(r)+a*sin(r)),.115))
  if(!pts.every(Boolean))continue
  b.beginPath();for(let q of pts)b.lineTo(q[0],q[1]);b.closePath()
  b.strokeStyle='#061519';b.lineWidth=max(2,H*.009);b.stroke();b.fillStyle=inks[0];b.fill()
 }
 let marks=[]
 for(let t of things){
  let d=hypot(t.u-x,t.v-y),main=t===target,req=required(t)
  if(pref.assist===1&&!main||d>(main?15:req?6:3.8))continue
  if(!visible(t.u,t.v)&&!(t.kind==='door'&&d<1.65))continue
  let p=point(t.u,t.v,min(1.1,(t.h??.65)+.22)+.035*sin(P.time*3))
  if(!p)continue
  let danger=t.kind==='hazard'||t.id==='gate'&&streetCount()<3
  marks.push([p,main,danger?3:main&&t.id==='boat'?0:req?1:2,danger?'!':req?'◆':t.kind==='loot'?'+':'?'])
 }
 for(let [u,v] of pits)if(visible(u,v)&&hypot(u-x,v-y)<5){let p=point(u,v,.25);if(p)marks.push([p,false,3,'!'])}
 for(let [p,main,c,s] of marks.sort((l,r)=>r[0][2]-l[0][2])){
  let r=H*limit((main?.079:.052)/Math.sqrt(p[2]),.025,.057)
  b.save();b.translate(p[0],p[1]+r*1.48);b.rotate(pi/2);b.strokeStyle='#07141a';b.lineWidth=2;pathArrow(b,inks[c],r*.51);b.restore()
  badge(b,p[0],p[1],r,inks[c],s)
 }
 b.restore()
}
let localSheet=false
function localMap(b){
 const {path,t}=guidance(),X=u=>38+u*17.1,Y=v=>51+v*16.5,ink='#392319'
 rect(b,'#f0d49d99',30,43,512,430)
 for(let j=0;j<25;j++)for(let i=0;i<29;i++){
  if(wall(i,j)||furnished(i+.5,j+.5))rect(b,'#5f473ced',X(i),Y(j),17.4,16.8)
 }
 if(pref.assist===0){
  b.lineWidth=5;b.strokeStyle='#135639';b.beginPath();b.moveTo(X(x),Y(y))
  for(let [u,v] of path)b.lineTo(X(u),Y(v))
  b.stroke()
  for(let i=1;i<path.length;i+=2){
   let [u,v]=path[i];b.save();b.translate(X(u),Y(v));b.rotate(Math.atan2(v-path[i-1][1],u-path[i-1][0]))
   pathArrow(b,'#087040',10);b.restore()
  }
 }
 for(let [u,v] of pits)badge(b,X(u),Y(v),9,inks[3],'!')
 if(pref.assist!==2){
  for(let o of things){
   let main=required(o),exit=['boat','gate','stairs','arch','door'].includes(o.kind)||o.id==='arch',danger=o.kind==='hazard'||o.id==='gate'&&streetCount()<3
   if(!main&&!exit&&!danger&&!['camp','trace','imprint','book','person'].includes(o.kind))continue
   if(pref.assist&&o!==t&&!exit)continue
   badge(b,X(o.u),Y(o.v),o===t?13:9,inks[danger?3:main?1:2],danger?'!':o.id==='camp'?'C':exit?'E':main?'◆':'?')
  }
  if(P.i===2)for(let shop of shops)badge(b,X(shop.x===1?8.5:20.5),Y(shop.door+.5),8,inks[0],'E')
  for(let home of P.i>=3?sites.homes:[])badge(b,X(home.c+.5),Y(home.d+.5),8,inks[0],'E')
  if(!P.i&&!P.layer)badge(b,X(14.5),Y(14.5),8,inks[0],'E')
 }
 if(P.checkpoint[2]===P.layer)badge(b,X(P.checkpoint[0]),Y(P.checkpoint[1]),10,'#ffffff','C')
 b.save();b.translate(X(x),Y(y));b.rotate(a);b.strokeStyle='#fff5cd';b.lineWidth=3;pathArrow(b,'#152238',16);b.restore()
 label(b,'N   ↑',283,38,20,ink)
 label(b,I[0],726,82,28,ink)
 label(b,t?.label||'Field notes',726,122,21,ink)
 let rows=[['➤','You · facing',0],['→','Route',0],['◆','Required',1],['?','Optional lead',2],['!','Danger',3],['E','Door or exit',0],['C','Camp / checkpoint',2]]
 rows.forEach(([s,l,c],i)=>{badge(b,598,166+i*38,14,inks[c],s);label(b,l,750,173+i*38,22,ink)})
 label(b,S.trace?'Seal recorded · '+lore[P.i][0]:'Tap paper to close',729,458,19,ink)
}
function pathArrow(b,col,r){
 b.fillStyle=col;b.beginPath();b.moveTo(r,0);b.lineTo(-r*.74,r*.68);b.lineTo(-r*.39,0);b.lineTo(-r*.74,-r*.68);b.closePath();b.stroke();b.fill()
}
function flipChart(){
 localSheet=!localSheet;$('flip').textContent=localSheet?'All islands':'Local route';drawMap()
}
document.addEventListener('keydown',e=>{
 if(e.code!=='Escape'||e.repeat)return
 if(['chart','read','folio'].includes(mode))e.stopImmediatePropagation()
 if(mode==='chart')paper.click()
 else if(mode==='read'||mode==='folio')play()
})
