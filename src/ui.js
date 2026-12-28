function show(name,title,text,buttons,extra=''){
 if(master)for(let {amp} of coastLayers)amp.gain.setTargetAtTime(0,audio.currentTime,.18)
 $('panel').classList.remove('sheet');release();active=false;mode=name;$('paper').hidden=true;$('hud').hidden=true;$('menu').hidden=false
 $('panel').innerHTML='<small>'+brand.studio+' &nbsp; / &nbsp; '+brand.mark+'</small>'+(name=='home'?'<h1>'+title+'</h1>':'<h2>'+title+'</h2>')+'<p>'+text+'</p>'+extra+'<div id=choices class="'+(name=='home'?'grid':'row')+'"></div><div id=msg></div>'
 buttons.forEach(([label,fn],i)=>{let b=document.createElement('button');b.textContent=label;b.disabled=!fn;if(!i)b.className='hot';b.onclick=()=>{unlock();fn()};$('choices').append(b)})
 $('panel').scrollTop=0
 if(!stored)msg('Storage unavailable. Keep this tab open.')
}
function msg(s){if($('msg'))$('msg').textContent=s}
function home(){
 if(active)save()
 rescue=null;hydrate(fresh())
 show('home',brand.title,'The islands remember.',[
 ['New Game',()=>db.run?show('confirm','New voyage','Replace the current adventure? Your profile stays.',[['Start over',newGame],['Back',home]]):newGame()],
 ['Continue Adventure',db.run?resume:null],['Pier Nine · Practice',practiceStreet],['Village · Practice',()=>replay(3)],['Replay chapter',chapterSelect],['Field Guide',()=>fieldGuide(home)],['Island Map',()=>chart(home)],['Settings',()=>settings(home)],['Player Profile',profile],['Achievements',awards],...(net?[['Rescue a friend',join]]:[]),...(nativeShell?[['Exit Game',()=>location.href='meridian:exit']]:window.opener?[['Exit Game',()=>window.close()]]:[]),...(document.fullscreenEnabled?[['Full screen',()=>document.documentElement.requestFullscreen().catch(()=>{})]]:[])])
}
function resume(){hydrate(db.run);if(P.loss)loss();else play()}
function newGame(){fieldGuide(home,true)}
function beginVoyage(){db.run=fresh();hydrate(db.run);save();cinema('intro')}
function fieldGuide(back,starting=false){
 const entries=[['➜','Follow the trail','Green arrows lead to your next task. Look for a yellow diamond to interact, a blue question mark for a side trail and red triangles for danger. On Map, tap a destination to follow it. Blue arrows follow a side trail. Tap Main to return to the mission.'],['✧','Follow the cuts','A loose page may hide a carving. Switch Lamp on and inspect the mark. Compare the drawing with scars in the landscape. The second record on each shore is optional.'],['▤','Keep a journal','Reading freezes the hunt. Tap the top-left arrow to return. Open Bag → Journal to reread a page. Navigation assistance is in Settings.'],['<span class="pit-sample"></span>','Collapsed floor / pit','Dark round patch with a rusty rim. This is a pit. Walk around its rim or jump all the way across. Falling requires rescue or a checkpoint restart.'],['◇','Sharp debris','Jagged glass or scrap can injure you and cause bleeding. Approach carefully and use the interaction prompt to clear it.'],['☠','The drowned','At Pier Nine, keep the lamp off and crouch to avoid attracting zombies. Sprinting draws the pack. Pulse briefly stuns them.'],['✦','The Warden','A cry and warning symbol mean it sees you. Break sight, crouch or use Pulse. Mild mode softens the sound.'],['✧','The village','Your oil lantern needs no battery. Use Lamp at stones, then inspect the inscription. If you lose the trail, open the Journal from Pause.'],['♥','Survival meters','Heart shows health. Lightning shows stamina. Use bandages or kits in Bag. Rest at camp to recover.'],['↔','Movement','Move with the left stick and swipe the right side to look. Jump clears small hazards. Low toggles crouching.'],['⌕','Clues and items','Read diaries, collect keys and follow the changing objective. Use appears when you are close to an interactive object.'],['☼','Tools','Lamp lights rooms. Map shows islands. Bag holds supplies. II pauses.'],['≈','Sailing','Hold Ahead to move. Steer with the arrows. Avoid red reef lights. Slow between the two gold dock lights.'],['+','Rescue','If incapacitated, choose checkpoint recovery or a rescue option. Online friend rescue requires a connected relay.']];
 show('guide','Explorer field guide','Iri disappeared while hunting treasure. Find her diary inside the bungalow to learn how to unlock her skiff.',[[starting?'Begin adventure':'Back',starting?beginVoyage:back],...(starting?[['Back to menu',back]]:[])],'<div class="guide-list">'+entries.map(([symbol,title,desc])=>'<div class="guide-entry"><span class="guide-symbol">'+symbol+'</span><div><strong>'+title+'</strong><div>'+desc+'</div></div></div>').join('')+'</div>');
}
function play(){pacing.reset();nextFrame=0;unlock();release();mode='run';active=true;$('menu').hidden=$('paper').hidden=true;$('hud').hidden=false;last=performance.now();hud()}
function pauseGame(){
 if(mode==="sea")return stopSea()
 if(!active)return
 save();show('pause','Shelter',leadText()+I[0], [['Resume',play],...(P.i===0?[['Explorer',outfit]]:[]),['Settings',()=>settings(play)],['Journal',journalList],...(rescue?[]:[['Restart island',restartPrompt]]),['Field Guide',()=>fieldGuide(play)],...(rescue||P.practice?[]:[['Save',()=>{save();msg(stored?'Adventure saved':'Storage blocked')}]]),['Menu',home]])
}
function journalList(){
 let notes=P.read.map((s,i)=>{let {title,body,island}=journalEntry(s,i);return ['▤ '+title,()=>documentPage(title,body,island??-1)]})
 show('journal','Field notes',leadText()+'Passenger records · '+reverseCount()+' / 10<br>'+((P.layer===0&&S.imprint&&P.i&&!S.relicPage)?reverses[P.i][2]+'<br>':'')+(notes.length?'Choose a page to unfold it.':'No documents yet.'),[['Back',play],...notes.reverse()])
}
function profile(){let p=db.run;show('profile','Explorer','Private rescues • '+db.wins+'<br>Islands charted • '+(p?p.unlocked+1:0)+'<br>Survivors helped • '+Object.values(p?.worlds||{}).filter(w=>w.stranger).length+'<br>Documents • '+(p?.read.length||0),[['Back',home]])}
function awards(){show('awards','Achievements',db.awards.join('<br>')||'Explore the islands to uncover your first title.',[['Back',home]])}
// Display equipment that is consumed by a puzzle from its actual mission flags.
// It must neither duplicate bag items nor remain usable after a checkpoint reload.
function carriedEvidence(){
 let pages=[]
 if(P.i===5&&S.spare&&!S.radio)pages.push(['Ceramic fuse','Fits the field receiver in the west tent.'])
 if(P.i===6&&S.plate&&!S.box)pages.push([S.lens?'Exposed plate':'Glass plate',S.lens?'Develop it in the silver bath.':'Fit it at the eclipse camera.'])
 if(P.i===4&&S.box)pages.push(['Singing crystal','The quartz holds a voice from Station Six.'])
 let n=Object.values(P.worlds).filter((w,i)=>+i<9&&w.box).length
 if(n)pages.push(['Bearings · '+n+' / 9',P.worlds[9]?.openVault?'The bearings opened the vault.':'Each crossing adds a bearing for the vault.'])
 return pages.map(([title,body])=>'<div class=row><strong>'+title+'</strong> '+body+'</div>').join('')
}
function bag(){
 show('bag','Field bag','Health '+Math.ceil(P.health)+' • '+['Unhurt','Limping','Severe injury'][P.injury],
 [['Return',play],['Journal',journalList]],carriedEvidence()+Object.entries(P.bag).filter(([k,n])=>n>0).map(([k,n])=>'<div class=row><button id=item-'+k+'>'+items[k][0]+' × '+n+'</button>'+items[k][1]+'</div>').join(''))
 for(let k in P.bag)if($('item-'+k))$('item-'+k).onclick=()=>!rescue&&['latch','key','rx','medic','port','wellKey','rope'].includes(k)?textPage(items[k][0],islandLead()[1]):consume(k)
}
function settings(back){
 let fields=[['assist','Navigation',['Guided','Immersive','Explorer']],['volume','Sound',0,100],['sensitivity','Swipe sensitivity',2,10],['mouseSpeed','Mouse sensitivity',1,12],['invertX','Invert horizontal look'],['invertY','Invert vertical look'],['fov','Field of view',68,108],['camera','Bungalow camera distance',155,275],['pad','Joystick inset',4,22],['buttons','Action inset',0,7],['quality','Graphics',['Low','Medium','High','Ultra · desktop']],['fps','Frame cap',[24,30,60]],['adaptive','Adaptive resolution'],['stats','Show FPS and render cost'],['shadowRange','Shadow distance',0,30],['foliage','Extra foliage'],['wet','Wet surfaces'],['shafts','Light shafts'],['horror','Horror',['Mild','Standard','Intense']],['sprint','Auto sprint'],['lefty','Left handed'],['follow','Bungalow follow camera'],['shake','Camera bob'],['flash','Lightning flashes'],['haptic','Vibration']]
 show('prefs','Settings','Changes save automatically. Mouse users can drag or press L to capture. WASD moves and steers the skiff. E interacts. P pauses.',[['Done',back]],fields.map(([k,label,l,h])=>'<label>'+label+(Array.isArray(l)?'<select id=p-'+k+'>'+l.map((v,i)=>'<option value="'+(k=='fps'?v:i)+'">'+v+'</option>').join('')+'</select>':h?'<input id=p-'+k+' type=range min='+l+' max='+h+'>':'<input id=p-'+k+' type=checkbox>')+'</label>').join(''))
 for(let [k] of fields){let el=$('p-'+k),prop=el.type=='checkbox'?'checked':'value';el[prop]=pref[k];el.oninput=()=>{if(k==='assist'&&S)delete S.pin;pref[k]=prop=='checked'?el.checked:+el.value;layout();if(mode==='prefs'){if(back===home)landscape(elapsed);else render()}unlock();store()}}
}

const kit={yaw:pi-.38,height:.49,distance:1.08}
function outfit(){
 mode='outfit';$('menu').hidden=true;$('gear').hidden=false;elapsed=0;coast.draw()
}
$('closeGear').onclick=()=>{$('gear').hidden=true;play();pauseGame()}
$('detail').onclick=()=>{
 let zoom=kit.distance>1
 kit.distance=zoom?.55:1.08;kit.height=zoom?.71:.49
 $('detail').textContent=zoom?'Full body':'Portrait'
}
let orbitX=null
$('gear').onpointerdown=e=>{if(e.target.tagName!=='BUTTON')orbitX=e.clientX}
$('gear').onpointermove=e=>{if(orbitX!==null){kit.yaw+=(e.clientX-orbitX)*6/innerWidth;orbitX=e.clientX}}
$('gear').onpointerup=$('gear').onpointercancel=()=>orbitX=null

// Derive guidance from the world so old saves and out-of-order finds stay accurate.
function islandLead(){
 if(P.layer===3)return S.relicPage?['Return by ladder','The record is in the journal. Use the ladder to return to '+I[0]+'.']:['Search · '+rooms[P.i][0],'Look for a sealed record. The ladder leads back to '+I[0]+'.']
 if(P.i>=3)return chapterLead()
 if(P.i===2)return streetGoal()
 if(P.i===1){
 let next=islands[P.i+1][0]
 if(S.box)return P.unlocked>P.i?['Passage open · South dock','The skiff is unlocked. Choose '+next+' to continue Iri’s trail.']:['Key in bag · South dock','You have the brass key. Board the skiff at the south dock to open the route to '+next+'.']
 if(S.rang)return ['Take key · White tree','The roots have lifted. Face the gold key at the same tree and tap Take.']
 if(!S.journal)return ['Read log · West of dock','Find the book just north of camp. In Guided mode follow green arrows to the yellow diamond. Blue marks optional leads. Avoid red triangles.']
 return [low?'Use · White tree':'White tree · Low then Use','Walk up the east side of the long grove to the glowing white tree. At its roots tap Low to crouch, then Use. The key is right there.']
 }
 if(S.box)return P.unlocked>0
  ?['Passage open · Skiff','The brass key released the skiff. Board it at the south dock and choose Whispering Forest to follow Iri’s trail.']
  :['Boat key · South dock','The bells opened Mara’s hiding place. You have the boat key. Break sight with the keeper and board the skiff at the south dock to unlock Whispering Forest.']
 if(S.open)return S.journal
  ?['Ring the bedroom bells','The latch opened the west bedroom. Ring the cabinet bells in the order Iri drew in her diary. The boat key is hidden behind the wall.']
  :['Find Iri’s bell order','The west bedroom is open. The cabinet hides the boat key. Look for Iri’s diary on the desk in the east study.']
 if(P.bag.latch)return ['Fit latch · West bedroom','The latch repairs the west bedroom lock. Use it at the door across the hall. '+(S.journal?'Iri’s drawings give the bell order inside.':'The diary on the east study desk explains the bells.')]
 if(S.journal)return ['Find latch · East study','Iri’s sketches give the bell order. Search the far end of the east study for the brass latch that opens the west bedroom.']
 return ['Find Iri’s diary · Bungalow','Iri vanished while hunting the treasure. Her skiff is locked. Search the bungalow’s east study for her diary to learn what guards the boat key.']
}
function leadText(){
 if(rescue)return ''
 let [goal,detail]=islandLead()
 return '<b>'+goal+'</b><br>'+detail+'<br><br>'
}
function chapterSelect(){
 let n=db.run?.unlocked||0
 show('select','Replay chapter','Choose a visited shore. This separate run leaves your saved adventure untouched.',islands.slice(0,n+1).map((s,i)=>[levelName(i),()=>replay(i)]).concat([['Menu',home]]))
}
function replay(n){
 if(n===2)return practiceStreet()
 let p=fresh(n);p.practice=true
 if(n===9)for(let i=0;i<9;i++)p.worlds[i]={box:true}
 hydrate(p)
 if(n>=3)return show('arrival',levelName(n),isle.arrival+'<br><br>Practice leaves your saved voyage unchanged.',[['Land',play],['Menu',home]])
 play();note(islandLead()[1],6)
}
function restartPrompt(){
 show('restart','Restart this island?','Restore your arrival supplies and reset this island. Earlier crossings and profile awards stay intact.',[['Keep exploring',play],['Restart island',()=>{
 let n=P.i,bag=S.startBag||{bandage:1},read=P.read.slice(0,S.startRead||0)
 if(P.folio)for(let k of Object.keys(P.folio))if(+k>=read.length)delete P.folio[k]
 delete P.worlds[n];delete P.ending;delete P.trial
 Object.assign(P,{x:14.5,y:21.5,a:-pi/2,layer:0,bag:clone(bag),health:100,stamina:100,battery:85,bleed:0,injury:0,checkpoint:[...start,0],read})
 hydrate(P);checkpoint();play();note(islandLead()[0],4)
 }]])
}
function completion(){
 let lives=Object.values(P.worlds).filter(w=>w.stranger).length
 show('final',P.practice?'Archive replay':'Voyage complete',P.ending+(reverseCount()===10?'<br><br>The back of each cylinder carries a few seconds of the same morning. Put together, they play Nell and Iri buying a ticket for their mother. Three voices laugh. This time the needle goes quiet on its own.':'')+(Object.values(P.worlds).filter(w=>w.trace).length===10?'<br><br>The ten seals fit the blank line. You hear Iri say your name from the other side of the paper.':'')+'<br><br>'+ (P.practice?'Your campaign is unchanged.':'10 shores · 9 crossings · '+lives+' rescued<br>Meridian · Undertow'),[['Explore again',play],['Menu',home]])
}
