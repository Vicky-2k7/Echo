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
 ['Continue Adventure',db.run?resume:null],['Island Map',()=>chart(home)],['Settings',()=>settings(home)],['Player Profile',profile],['Achievements',awards],...(net?[['Rescue a friend',join]]:[]),...(nativeShell?[['Exit Game',()=>location.href='meridian:exit']]:window.opener?[['Exit Game',()=>window.close()]]:[]),...(document.fullscreenEnabled?[['Full screen',()=>document.documentElement.requestFullscreen().catch(()=>{})]]:[])])
}
function resume(){hydrate(db.run);if(P.loss)loss();else play()}
function newGame(){db.run=fresh();hydrate(db.run);save();cinema('intro')}
function play(){unlock();release();mode='run';active=true;$('menu').hidden=$('paper').hidden=true;$('hud').hidden=false;last=performance.now();hud()}
function pauseGame(){
 if(!active)return
 save();show('pause','Shelter',I[0], [['Resume',play],...(P.i===0?[['Explorer',outfit]]:[]),['Settings',()=>settings(play)],['Journal',journalList],...(rescue?[]:[['Save',()=>{save();msg(stored?'Adventure saved':'Storage blocked')}]]),['Menu',home]])
}
function journalList(){show('journal','Field notes',P.read.map(s=>s.replace(/</g,'&lt;')).join('<br><br>')||'No documents yet.',[['Back',play]])}
function profile(){let p=db.run;show('profile','Explorer','Private rescues • '+db.wins+'<br>Islands charted • '+(p?p.unlocked+1:0)+'<br>Survivors helped • '+Object.values(p?.worlds||{}).filter(w=>w.stranger).length+'<br>Documents • '+(p?.read.length||0),[['Back',home]])}
function awards(){show('awards','Achievements',db.awards.join('<br>')||'Explore the islands to uncover your first title.',[['Back',home]])}
function bag(){
 show('bag','Field bag','Health '+Math.ceil(P.health)+' • Hunger reserve '+Math.ceil(P.food)+' • Water '+Math.ceil(P.water)+' • '+['Unhurt','Limping','Severe injury'][P.injury],
 [['Return',play],['Journal',journalList]],Object.entries(P.bag).filter(([k,n])=>n>0).map(([k,n])=>'<div class=row><button id=item-'+k+'>'+items[k][0]+' × '+n+'</button>'+items[k][1]+'</div>').join(''))
 for(let k in P.bag)if($('item-'+k))$('item-'+k).onclick=()=>consume(k)
}
function settings(back){
 let fields=[['volume','Sound',0,100],['sensitivity','Swipe sensitivity',2,10],['fov','Field of view',68,108],['camera','Camera distance',155,275],['pad','Joystick inset',4,22],['buttons','Action inset',0,7],['quality','Graphics',['Low','Medium','High']],['fps','Frame cap',[24,30,60]],['horror','Horror',['Mild','Standard','Intense']],['sprint','Auto sprint'],['lefty','Left handed'],['follow','Follow camera'],['shake','Camera bob'],['flash','Lightning flashes'],['haptic','Vibration']]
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
