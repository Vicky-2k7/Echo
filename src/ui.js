function show(name,title,text,buttons,extra=''){
 if(master)for(let {amp} of coastLayers)amp.gain.setTargetAtTime(0,audio.currentTime,.18)
 release();active=false;mode=name;$('paper').hidden=true;$('hud').hidden=true;$('menu').hidden=false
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
 ['Continue Adventure',db.run?resume:null],['Field Guide',()=>fieldGuide(home)],['Island Map',()=>chart(home)],['Settings',()=>settings(home)],['Player Profile',profile],['Achievements',awards],...(net?[['Rescue a friend',join]]:[]),...(nativeShell?[['Exit Game',()=>location.href='meridian:exit']]:window.opener?[['Exit Game',()=>window.close()]]:[]),...(document.fullscreenEnabled?[['Full screen',()=>document.documentElement.requestFullscreen().catch(()=>{})]]:[])])
}
function resume(){hydrate(db.run);if(P.loss)loss();else play()}
function newGame(){fieldGuide(home,true)}
function beginVoyage(){db.run=fresh();hydrate(db.run);save();cinema('intro')}
function fieldGuide(back,starting=false){
 const entries=[['<span class="pit-sample"></span>','Collapsed floor / pit','Dark round patch with a rusty rim. This is a pit. Walk around its rim or jump all the way across. Falling requires rescue or a checkpoint restart.'],['◇','Sharp debris','Jagged glass or scrap can injure you and cause bleeding. Approach carefully and use the interaction prompt to clear it.'],['☠','The drowned','On the settlement road, tap Low and switch off the lamp to sneak. Pulse briefly stops the dead.'],['✦','The Warden','A cry and warning symbol mean it sees you. Break sight, crouch or use Pulse. Mild mode softens the sound.'],['♥','Survival meters','Heart shows health. Lightning shows stamina. Use bandages or kits in Bag. Rest at camp to recover.'],['↔','Movement','Drag the left joystick to move; swipe the right side to look. Jump clears small hazards; Low toggles crouching.'],['⌕','Clues and items','Read diaries, collect keys and follow the changing objective. Use appears when you are close to an interactive object.'],['☼','Tools','Lamp lights dark rooms; Map shows islands; Bag holds supplies; II pauses.'],['≈','Sailing','Hold Ahead to move. Steer with the arrows. Avoid red reef lights. Slow between the two gold dock lights.'],['+','Rescue','If incapacitated, choose checkpoint recovery or a rescue option. Online friend rescue requires a connected relay.']];
 show('guide','Explorer field guide','Iri disappeared while hunting treasure. Find her diary inside the bungalow to learn how to unlock her skiff.',[[starting?'Begin adventure':'Back',starting?beginVoyage:back],...(starting?[['Back to menu',back]]:[])],'<div class="guide-list">'+entries.map(([symbol,title,desc])=>'<div class="guide-entry"><span class="guide-symbol">'+symbol+'</span><div><strong>'+title+'</strong><div>'+desc+'</div></div></div>').join('')+'</div>');
}
function play(){unlock();release();mode='run';active=true;$('menu').hidden=$('paper').hidden=true;$('hud').hidden=false;last=performance.now();hud()}
function pauseGame(){
 if(mode==="sea")return stopSea()
 if(!active)return
 save();show('pause','Shelter',leadText()+I[0], [['Resume',play],...(P.i===0?[['Explorer',outfit]]:[]),['Settings',()=>settings(play)],['Journal',journalList],['Field Guide',()=>fieldGuide(play)],...(rescue?[]:[['Save',()=>{save();msg(stored?'Adventure saved':'Storage blocked')}]]),['Menu',home]])
}
function journalList(){show('journal','Field notes',leadText()+(P.read.map(s=>s.replace(/</g,'&lt;')).join('<br><br>')||'No documents yet.'),[['Back',play]])}
function profile(){let p=db.run;show('profile','Explorer','Private rescues • '+db.wins+'<br>Islands charted • '+(p?p.unlocked+1:0)+'<br>Survivors helped • '+Object.values(p?.worlds||{}).filter(w=>w.stranger).length+'<br>Documents • '+(p?.read.length||0),[['Back',home]])}
function awards(){show('awards','Achievements',db.awards.join('<br>')||'Explore the islands to uncover your first title.',[['Back',home]])}
function bag(){
 show('bag','Field bag','Health '+Math.ceil(P.health)+' • '+['Unhurt','Limping','Severe injury'][P.injury],
 [['Return',play],['Journal',journalList]],Object.entries(P.bag).filter(([k,n])=>n>0).map(([k,n])=>'<div class=row><button id=item-'+k+'>'+items[k][0]+' × '+n+'</button>'+items[k][1]+'</div>').join(''))
 for(let k in P.bag)if($('item-'+k))$('item-'+k).onclick=()=>P.i<=2&&!rescue&&['latch','key'].includes(k)?textPage(items[k][0],islandLead()[1]):consume(k)
}
function settings(back){
 let fields=[['volume','Sound',0,100],['sensitivity','Swipe sensitivity',2,10],['reverseX','Reverse horizontal drag'],['reverseY','Reverse vertical drag'],['fov','Field of view',68,108],['camera','Camera distance',155,275],['pad','Joystick inset',4,22],['buttons','Action inset',0,7],['quality','Graphics',['Low','Medium','High']],['fps','Frame cap',[24,30,60]],['horror','Horror',['Mild','Standard','Intense']],['sprint','Auto sprint'],['lefty','Left handed'],['follow','Follow camera'],['shake','Camera bob'],['flash','Lightning flashes'],['haptic','Vibration']]
 show('prefs','Settings','Changes save automatically.',[['Done',back]],fields.map(([k,label,l,h])=>'<label>'+label+(Array.isArray(l)?'<select id=p-'+k+'>'+l.map((v,i)=>'<option value="'+(k=='fps'?v:i)+'">'+v+'</option>').join('')+'</select>':h?'<input id=p-'+k+' type=range min='+l+' max='+h+'>':'<input id=p-'+k+' type=checkbox>')+'</label>').join(''))
 for(let [k] of fields){let el=$('p-'+k),prop=el.type=='checkbox'?'checked':'value';el[prop]=pref[k];el.oninput=()=>{pref[k]=prop=='checked'?el.checked:+el.value;layout();unlock();store()}}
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
 if(submerged())return S.lens?['Surface · Blue light','The lens is in your bag. Swim around either end of the beam and use the blue light in the south.']:['Find the gold lens','Swim around the fallen beam to the north. The bubbles in the west mark breathable air. The blue light in the south leads back out.']
 if(P.i===1||P.i===2){
 let next=islands[P.i+1][0]
 if(S.box)return P.unlocked>P.i?['Passage open · South dock','The skiff is unlocked. Choose '+next+' to continue Iri’s trail.']:['Key in bag · South dock','You have the brass key. Board the skiff at the south dock to open the route to '+next+'.']
 if(S.rang)return P.i===1?['Take key · White tree','The roots have lifted. Face the gold key at the same tree and tap Take.']:['Take key · East lock','Follow the gold trail east to the gold key. Tap Take. Pulse stuns the dead for a moment.']
 if(P.i===2&&S.task)return ['Use projector · South road','Follow the channel south. At the brass projector north of the dock tap Use. Turn the beam toward the east lock, then focus it.']
 if(!S.journal)return ['Read log · West of dock','Find the book just north of camp. The compass bearing beside your goal points straight to it. Walk around walls.']
 if(P.i===1)return [low?'Use · White tree':'White tree · Low then Use','Walk up the east side of the long grove to the glowing white tree. At its roots tap Low to crouch, then Use. The key is right there.']
 return ['Dive · East channel','Swim to the blue light between the middle and eastern houses. Tap Use and dive for the lens.']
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
 if(P.i>2||rescue)return ''
 let [goal,detail]=islandLead()
 return '<b>'+goal+'</b><br>'+detail+'<br><br>'
}
