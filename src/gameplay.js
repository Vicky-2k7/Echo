const items={lens:['Chapel lens','Fits the central house bell cabinet'],bandage:['Bandage','Care · treats a minor injury and adds 22 health'],kit:['Medical kit','Care · clears injuries and adds 58 health'],battery:['Battery','Equipment · restores 55 light'],rope:['Rope','Equipment · use at a ledge'],latch:['Brass latch','Repairs the west bedroom lock at the door'],key:['Brass key','Key · unlocks the next crossing']}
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
function collect(t){lastPickup=t;if(P.i===0)spatial(420,.26,.13,t.u,t.v,true);S[t.id]=true;things=things.filter(o=>o!==t);animate(t.label);save()}
function textPage(title,s){show('read',title,s,[['Return',play]])}
function journal(title,body){if(!P.read.includes(title+' • '+body))P.read.push(title+' • '+body);save();textPage(title,body)}
function ring(seq=''){
 const code=I[4]
 show('bells','The bell cabinet','Sun ☀   /   Gull ◆   /   Moon ☾<br>'+(P.i?((P.i===2&&S.fitted?'Lens fitted. ':'')+(S.journal?'Your log shows '+I[4]:'Read the keeper’s log near camp for the order.')):S.journal?'Boat key inside · Iri drew '+I[4]:'Boat key inside · Find Iri’s diary in the east study.')+'<br>'+seq.padEnd(code.length,'·'),
 [...['☀','◆','☾'].map((s,j)=>[s,()=>{sound(330+j*110,.75,.14,320+j*110);let n=seq+s
 if(n.length<code.length)return ring(n)
 if(n!=code)return textPage('A hollow note','The brass pins fall back into place. The wall stays closed.')
 if(P.i===1||P.i===2){
 S.rang=true;buildWorld();checkpoint();award('Bell keeper')
 return journal(I[1],I[3]+'<br><br>The cabinet opened. The brass key is still on the stand. Face the gold key and tap Take.')
 }
 S.box=true;give('key');buildWorld();if(!P.i){grace=2.5;watcher.wake(true)}checkpoint();award('Bell keeper');journal(I[1],P.i?I[3]+' The brass key fits the boat lock.':'Boat key recovered. '+islandLead()[1])}]),['Leave',play]])
}
function task(t){
 let ok=true,msg=''
 switch(P.i){
 case 1:ok=low;msg='Crouch and listen to the roots.';break
 case 2:ok=P.stamina>=40;msg='You need 40 stamina to dive.';if(ok)P.stamina-=40;break
 case 3:ok=S.east&&S.south;msg='Two hearths remain. Look east and south.';break
 case 4:ok=P.bag.rope&&P.stamina>=30;msg='Find rope west of the ridge and recover 30 stamina.';if(ok)P.stamina-=30;break
 case 5:ok=P.bag.battery||P.battery>=20;msg='Recharge with a cell or rest at camp.';if(ok)P.bag.battery?give('battery',-1):P.battery-=20;break
 case 6:ok=day()<.4;msg='Wait until night. Rest advances time.';break
 case 7:ok=S.east;msg='The eastern seal must turn first.';break
 case 8:ok=rain();msg='Wait for rain to carry the current.';break
 case 9:ok=Object.values(P.worlds).filter(w=>w.box).length>=9;msg='You need nine bearings.';break
 }
 if(!ok)return note(msg)
 collect(t);note(P.i===1?'Roots awake. The bells answered north of the long grove.':'The cabinet answers in the distance.',5);sound(155,1,.15,388)
}
function interact(){
 if(!active)return
 let t=nearest();if(!t)return
 let id=t.id
 if(id==='surface')return surface()
 if(id==='pocket'){P.oxygen=45;save();sound(630,.6,.13,60,0,true);return note('Air replenished · 45 seconds')}
 if(id==='lens'){give('lens');collect(t);return note('Lens in bag · Return to the blue light in the south.',4)}
 if(id==='plaque'){collect(t);return journal('A register sealed in wax','Iri crossed out every name on the list of the drowned. Underneath she wrote, “Then who was singing in the well?”')}
 if(t.kind=='hazard'){collect(t);note('Sharp debris cleared');return}
 if(id=='fallen'){if(!P.bag.bandage&&!P.bag.kit)return note('A bandage or kit is needed. Search the west beach.')
 give(P.bag.bandage?'bandage':'kit',-1);rescue.carry=true;collect(t);panic=40;return note('Carry them back to the skiff.')}
 if(id=='boat'){
  if(rescue)return rescue.carry?finishHelp():note('Find the lost explorer first.')
  if(!S.box)return travel()
  if(P.i==islands.length-1)return S.finale?ending():note('Light both beach beacons before leaving.')
  return travel()
 }
 if(id=='camp'){P.stones=3;P.time+=57;P.health=min(100,P.health+26);P.stamina=100;P.battery=max(P.battery,25);grace=14;panic=0;checkpoint();return note('Rested • checkpoint saved')}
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
  if(P.i===2&&P.bag.lens){
   give('lens',-1);S.fitted=true;save();sound(442,.7,.17,888)
  }
  return ring()
 }
 if(id=='task'&&P.i==2)return dive(t)
 if(id=='task'&&P.i==4)return P.bag.rope?climb(t):note('Take the rope on the western ridge.')
 if(id=='task')return task(t)
 if(id=='east'||id=='south'){collect(t);note('The stone warms.');return}
 if(id=='stranger')return show('meet',P.i?'A survivor':'Nell','“I cut my hand on the wreck. Can you spare a bandage? There’s a supply tin under the northwest palms.”',[
 ['Give bandage',()=>{if(!P.bag.bandage)return msg('Look for a bandage on the west beach.');give('bandage',-1);collect(t);buildWorld();award('A stranger’s friend');journal('The crossing '+(P.i+1),'A seat on the return boat is taken. The survivor marked a cache in the northwest.')}],['Return later',play]])
 if(id=='journal'||id=='chart'||id=='diary'||id=='photo'||id=='portrait'){
 let s=id=='journal'?I[2]+'  '+I[4]:id=='chart'?'A cross beneath the northwest palms. Search there for a tin.':id=='diary'?'The bedroom latch fell into the study upstairs. The old storm drain still leads to the shore.':'A family on the pier. Every face has been scratched away except Nell’s.'
 collect(t);if(id=='chart'){buildWorld();award('Cartographer')}journal(t.label+' · '+(P.i+1),s);return
 }
 if(t.kind=='stairs'){
 let dest={cellar:[1,14.5,15.5],attic:[2,14.5,15.5],return:P.layer==1?[0,19.5,7.5]:[0,9.5,7.5],tunnel:[0,5.5,9.5]}[id]
 P.layer=dest[0];pose(dest[1],dest[2]);buildWorld();grace=4;animate(t.label);save();return
 }
 if(id=='bed'){low=true;panic=0;grace=13;return note('Breathing slows. The footsteps fade.')}
 if(id=='chair')return note('Salt still clings to the legs.')
 if(id=='fuse'){if(!P.bag.battery&&P.battery<20)return note('A cell is missing.');if(P.bag.battery)give('battery',-1);else P.battery-=20;collect(t);return note('The lights hum back to life.')}
 if(id=='cache'){give('kit');give('battery');award('Salvager')}
 else give(({drawer:'latch',cell:'battery'})[id]||id)
 collect(t);if(id=='drawer')return note('Brass latch found. Fit it to the west bedroom door.',5);note('Collected • '+t.label)
}
function travel(){
 if(rescue)return
 const n=P.i+1
 const ready=S.box&&n<islands.length
 const lead=ready?'Hold Ahead and steer between the gold lights. Escape keeps you here.':P.i<=2?islandLead()[1]:'Find the boat key before sailing.'
 show('travel','South dock',lead,[...(ready?[[levelName(n),()=>sail(n)]]:[]),['Escape',play]])
}
function levelName(n){return 'Level '+(n+1)+' - '+islands[n][0]}
function ending(){
 let lives=Object.values(P.worlds).filter(w=>w.stranger).length
 show('end','A chest of voices',I[3]+' You saved '+lives+' people. What will you do?',...[[['Return the voices',()=>finish(lives?'The rescued families take the cylinders home. Nell’s song fills the harbor.':'You leave the archive at the deserted pier. Only the gulls answer.')],['Seal the vault',()=>finish('You bury the cylinders beneath the tide. The Warden finally sleeps.')]]])
}
function finish(s){P.ending=s;save();award('Keeper of tides');show('final','The last crossing',s,[['Explore again',play],['Menu',home]])}
