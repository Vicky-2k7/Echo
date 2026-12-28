const items={wellKey:['Well key','Use at the south arch to break the seal'],rx:['Pharmacy key','Green lock · north gate'],medic:['Ambulance key','Red lock · north gate'],port:['Port key','Blue lock · north gate'],bandage:['Bandage','Care · treats a minor injury and adds 22 health'],kit:['Medical kit','Care · clears injuries and adds 58 health'],battery:['Battery','Equipment · restores 55 light'],rope:['Rope','Equipment · use at a ledge'],latch:['Brass latch','Repairs the west bedroom lock at the door'],key:['Brass key','Key · unlocks the next crossing']}
function give(n,k=1){P.bag[n]=(P.bag[n]||0)+k}
function consume(n){
 if(!P.bag[n])return
 if(n=='battery')P.battery=min(100,P.battery+55)
 else if(['bandage','kit'].includes(n)){P.bleed=0;P.health=min(100,P.health+(n=='kit'?58:22));P.injury=max(0,P.injury-(n=='kit'?2:1))}
 else return
 give(n,-1);animate(n);save();play()
}
function animate(s){gesture=.9;actionName=s;sound(270,.25,.065,100)}
function nearest(){
 let best=1.65,target
 for(let t of things){let dx=t.u-x,dy=t.v-y,d=hypot(dx,dy),score=d-.34*(dx*cos(a)+dy*sin(a))
 if(d>1.48||score>=best||wall(x+dx*.5,y+dy*.5)&&t.kind!='door')continue
 if(d>.75&&dx*cos(a)+dy*sin(a)<.25*d)continue
 target=t;best=score}
 return target
}
function receiptFor(t){
 const verb=({book:'Journal',trace:'Journal',frame:'Photo saved',imprint:'Copied',stairs:'Opened',rune:'Recorded',mirror:'Aligned',radio:'Tuned',ladder:'Climbed',rod:'Earthed',lens:'Exposed',bath:'Developed',signal:'Recorded',crystal:'Sounded',person:'Helped',shrine:'Released',mast:'Connected'})[t.kind]
 return (verb||'Collected')+' · '+itemName(t)
}
function collect(t){if(S.pin===t.id)delete S.pin;lastPickup=t;note(receiptFor(t));spatial(420,.26,.13,t.u,t.v,true);S[t.id]=true;things=things.filter(o=>o!==t);animate(t.label);save()}
function textPage(title,s){show('read',title,s,[['Return',play]])}
function journal(title,body){archivePage(title,body);save();documentPage(title,body)}
function ring(seq=''){
 const code=I[4]
 show('bells','The bell cabinet','Sun ☀   /   Gull ◆   /   Moon ☾<br>'+(P.i?((S.journal?'Your log shows '+I[4]:'Read the keeper’s log near camp for the order.')):S.journal?'Boat key inside · Iri drew '+I[4]:'Boat key inside · Find Iri’s diary in the east study.')+'<br>'+seq.padEnd(code.length,'·'),
 [...['☀','◆','☾'].map((s,j)=>[s,()=>{sound(330+j*110,.75,.14,320+j*110);let n=seq+s
 if(n.length<code.length)return ring(n)
 if(n!=code)return textPage('A hollow note','The brass pins fall back into place. The wall stays closed.')
 S.box=true;give('key');buildWorld();if(!P.i){grace=2.5;watcher.wake(true)}checkpoint();award('Bell keeper');journal(I[1],P.i?I[3]+' The brass key fits the boat lock.':'Boat key recovered. '+islandLead()[1])}]),['Leave',play]])
}
function task(t){
 if(!low)return note('Tap Low to crouch, then Use at the white roots.',5)
  S.rang=true;collect(t);buildWorld();checkpoint();sound(142,.8,.21,39)
  return journal('Under the white tree',I[3]+'<br><br>You lift a root and uncover a gold key. Tap Return, then Take at this same tree.')
}
function interact(){
 if(!active)return
 let t=nearest();if(!t)return
 let id=t.id
 if(id==='descent')return revealReverse()
 if(P.layer===3&&id==='return')return leaveRoom()
 if(id==='relicPage')return readReverse(t)
 if(id==='imprint')return inspectSeal(t)
 if(id==='trace')return readTrace(t)
 if(id==='negative'){give('kit');collect(t);if(reverseCount()===10)award('The missing passenger');return journal('The missing passenger','In the negative, the girl on the dock has two shadows. One boards the skiff without her. A sealed medical kit lies under the frame.')}
 if(P.i===2&&streetUse(t))return
 if(P.i>=3&&chapterUse(t))return
 if(t.kind=='hazard'){impacts.fracture(t.u,t.v,.08,t.id);collect(t);note('Sharp debris cleared');return}
 if(id=='fallen'){if(!P.bag.bandage&&!P.bag.kit)return note('A bandage or kit is needed. Search the west beach.')
 give(P.bag.bandage?'bandage':'kit',-1);rescue.carry=true;collect(t);panic=40;return note('Carry them back to the skiff.')}
 if(id=='boat'){
  if(P.practice&&P.i===2)return show('escaped','Pier Nine cleared','Three keys. One way out. Your campaign is unchanged.',[['Replay',practiceStreet],['Menu',home]])
  if(rescue)return rescue.carry?finishHelp():note('Find the lost explorer first.')
  if(P.i===9&&P.ending)return completion()
  if(P.practice&&S.box&&P.i!==9)return show('escaped',I[0]+' cleared','Replay complete. Your campaign is unchanged.',[['Replay',()=>replay(P.i)],['Menu',home]])
  if(!S.box)return travel()
  if(P.i==islands.length-1)return S.finale?ending():note('Light both beach beacons before leaving.')
  return travel()
 }
 if(id=='camp'){
 if(S.pin==='camp')delete S.pin
 if(!rescue){let m=moodState();m.afterRest=P.layer+':'+floor(x/5)+':'+floor(y/5);m.wait=15+Math.random()*11;m.left=0;m.quiet=0}
 P.stones=3;P.time+=57;P.health=min(100,P.health+26);P.stamina=100;P.battery=max(P.battery,25);grace=14;panic=0;checkpoint();return note(P.practice?'Rested · Practice checkpoint':'Rested • checkpoint saved')}
 if(id=='door'){
  if(!P.bag.latch)return note('A small brass latch is missing. Try the east study.')
  give('latch',-1);S.openedAt=P.time;S.open=S.door=true;maze[9][12]=0;collect(t);sound(122,1,.2,45);return note('West bedroom open. The bells guard the boat key.',5)
 }

 if(id==='looseKey'){
 S.box=true;give('key');collect(t);checkpoint()
 return journal('Brass key collected · '+I[0],islandLead()[1])
 }
 if(id=='box'){
  if(P.i&&!S.task)return note(P.i<=2?islandLead()[1]:'The brass pins are stuck. Read the local log.',6)
  return ring()
 }

 if(id=='task')return task(t)
 if(id=='stranger')return show('meet',P.i?'A survivor':'Nell','“I cut my hand on the wreck. Can you spare a bandage? There’s a supply tin under the northwest palms.”',[
 ['Give bandage',()=>{if(!P.bag.bandage)return msg('Look for a bandage on the west beach.');give('bandage',-1);collect(t);buildWorld();award('A stranger’s friend');journal('The crossing '+(P.i+1),'A seat on the return boat is taken. The survivor marked a cache in the northwest.')}],['Return later',play]])
 if(id=='journal'||id=='chart'||id=='diary'||id=='photo'||id=='portrait'){
 let s=id=='journal'?I[2]+([1,2].includes(P.i)?'':'  '+I[4]):id=='chart'?'A cross beneath the northwest palms. Search there for a tin.':id=='diary'?'The bedroom latch fell into the study upstairs. The old storm drain still leads to the shore.':'A family on the pier. Every face has been scratched away except Nell’s.'
 collect(t);if(id=='chart'){buildWorld();award('Cartographer')}journal(t.label+' · '+(P.i+1),s);return
 }
 if(t.kind=='stairs'){delete S.pin;
 let dest={cellar:[1,14.5,15.5],attic:[2,14.5,15.5],return:P.layer==1?[0,19.5,7.5]:[0,9.5,7.5],tunnel:[0,5.5,9.5]}[id]
 P.layer=dest[0];pose(dest[1],dest[2]);buildWorld();grace=4;animate(t.label);save();return
 }
 if(id=='bed'){low=true;panic=0;grace=13;return note('Breathing slows. The footsteps fade.')}
 if(id=='chair')return note('Salt still clings to the legs.')
 if(id=='fuse'){if(!P.bag.battery&&P.battery<20)return note('A cell is missing.');if(P.bag.battery)give('battery',-1);else P.battery-=20;collect(t);return note('The lights hum back to life.')}
 if(id=='cache'){give('kit');give('battery');award('Salvager');collect(t);return note('Cache · Medical kit + battery')}
 else give(({drawer:'latch',cell:'battery'})[id]||id)
 collect(t);if(id=='drawer')return note('Brass latch found. Fit it to the west bedroom door.',5);note('Collected • '+t.label)
}
function travel(){
 if(rescue)return
 const n=P.i+1
 const ready=S.box&&n<islands.length
 const lead=ready?'Hold Ahead and steer between the gold lights. Escape keeps you here.':islandLead()[1]
 show('travel',P.i===2?'North pier':'South dock',lead,[...(ready?[[levelName(n),()=>sail(n)]]:[]),['Escape',play]])
}
function levelName(n){return 'Level '+(n+1)+' - '+islands[n][0]}
function ending(){
 let lives=Object.values(P.worlds).filter(w=>w.stranger).length
 show('end','A chest of voices',I[3]+' The newest cylinder is still warm. Iri’s voice says, “I stayed to keep them safe. Decide who gets to hear us.”',[
  ['Return the voices',()=>finish(lives?'The people you rescued carry the cylinders home. At dawn Iri names every missing villager. Across the harbour, families answer.':'You leave the cylinders on the pier. Iri calls out the names of the missing. Only the gulls answer, until a light comes on in the village.')],
  ['Seal the vault',()=>finish('You lower the gold beneath the tide. The Mourner lays down her veil. The well falls silent. On the way home you find Iri’s last message stitched into the sail. “Thank you for keeping our names safe.”')]
 ])
}
function finish(s){P.ending=s;save();award('Keeper of tides');completion()}
