// Remember the actual pages encountered in each simulation, including search
// slips, to exercise the journal without maintaining a copy of the story text.
let recordedPages=new Map(),realArchive=archivePage
archivePage=(title,body)=>{
 let index=realArchive(title,body)
 recordedPages.set(title,[title,body,P.i])
 return index
}
let count=0
function ok(v,n){if(!v)throw Error('FAILED '+n);count++;console.error('PASS '+n)}
function click(t){let e=[...document.querySelectorAll('#choices button')].find(e=>e.textContent==t);if(!e)throw Error(mode+' missing '+t)
 let sheet=mode==='read'&&$('panel').classList.contains('sheet'),name=sheet&&$('panel').querySelector('h2').textContent
 if(sheet&&active)throw Error('unpaused '+name)
 e.click()
 if(sheet)ok(active&&mode==='run','paper return '+name)}
function cross(){
 if(mode!=='sea')throw Error('No skiff')
 let waves=0,paint=drawSea;drawSea=()=>{if(waves%90===0)paint()}
 helm.set(2,'ahead')
 while(mode==='sea'&&waves++<1600){
 let target=sea.z<49?6:sea.z<100?0:sea.dock
 let delta=target-sea.u-sea.turn*.22
 if(abs(delta)<.3)helm.delete(3);else helm.set(3,delta>0?'right':'left')
 pilot(.04)
 }
 drawSea=paint;if(mode==='arrival')click('Land');if(mode==='district')click('Enter street');ok(active&&waves>300&&waves<1600,'steered crossing '+P.i)
}
function at(id){let t=things.find(t=>t.id==id);if(!t)throw Error('Missing '+id);x=t.u;y=t.v;interact()}
function route(id){
 if(destination()===id){let guide=guidance();ok(guide.t&&guide.path.length&&guide.path.slice(1).every(([u,v])=>safeCell(floor(u),floor(v))), 'safe route to '+P.i+' '+id)}
 let useGuide=destination()===id
 let target=things.find(t=>t.id==id),q=[[floor(x),floor(y),[]]],visited=new Set()
 for(let [u,v,path] of q){
 if(visited.has(u+','+v))continue;visited.add(u+','+v)
 if(u==floor(target.u)&&v==floor(target.v)||(target.kind=='door'||furnished(target.u,target.v))&&hypot(target.u-u-.5,target.v-v-.5)<=1.16){
 if(useGuide)path=guidance().path.slice(1).map(([u,v])=>[floor(u),floor(v)])
 for(let [i,j] of path){let dx=i+.5-x,dy=j+.5-y;a=Math.atan2(dy,dx);forward=.94;let d=hypot(dx,dy),l=0
 while(d>.065&&l++<100){update(.012);if(!active)throw Error('unexpected loss '+id);d=hypot(i+.5-x,j+.5-y)}
 if(l>=100)throw Error('stuck '+id+' at '+x+','+y+' targeting '+i+','+j);forward=0}
 a=Math.atan2(target.v-y,target.u-x);if(nearest()!==target)throw Error('wrong focus '+id);interact();return}
 for(let [i,j] of [[u+1,v],[u-1,v],[u,v-1],[u,v+1]])if(!wall(i,j)&&!furnished(i+.5,j+.5)&&!pits.some(([a,b])=>floor(a)==i&&floor(b)==j))q.push([i,j,[...path,[i,j]]])
 }
 throw Error('unreachable '+id)
}
try{
elapsed=1;sequenceFrame();ok(mode=='launch','launch')
home();db.run=null;home();click('New Game');ok(mode==='guide'&&$('panel').textContent.includes('This is a pit'),'pre-game hazard guide');click('Begin adventure');elapsed=2;sequenceFrame();ok(mode=='intro','cinematic '+mode)
paper.click();ok(active,'arrival')
ok($('goal').textContent.includes('diary'),'arrival goal');journalList();ok($('panel').textContent.includes('treasure'),'mission context');click('Back');at('drawer');ok(islandLead()[1].includes('diary'),'latch before diary');at('door');ok(islandLead()[0].includes('order'),'door before diary');beginVoyage();arrive()
$('map').click();drawMap();ok(!paper.hidden,'map');paper.click()
let ev=(type,id,u,v)=>$('c').dispatchEvent(new PointerEvent('pointer'+type,{pointerId:id,clientX:u,clientY:v,bubbles:true}))
let startA=a;ev('down',1,143,280);ev('down',2,480,140);ev('move',1,143,192);ev('move',2,560,150);update(.02);ok(forward>.8&&a>startA&&pitch>0&&y<21.5,'two pointers')
ev('up',1,143,192);ev('up',2,560,150);ok(!forward,'release')
let yawAfter=a,tiltAfter=pitch;update(.02);ok(yawAfter===a&&tiltAfter===pitch,'no drift after release')
ev('down',3,660,170);ev('move',3,580,120);update(.02);ok(a<yawAfter&&pitch<tiltAfter,'reverse drag directions');ev('cancel',3,580,120)
pref.invertY=pref.invertX=true;let upside=pitch,leftside=a
ev('down',4,555,100);ev('move',4,601,122);ev('up',4,601,122);ok(pitch<upside&&a<leftside,'independent alternate axes');pref.invertY=pref.invertX=false
beginVoyage();arrive();P.bag.food=1;P.water=20;hydrate(P);ok(!('water' in P)&&!P.bag.food&&!things.some(t=>['water','food'].includes(t.id)),'retire legacy supplies')
bag();ok(!$('item-water'),'clean bag');click('Return')
route('journal');ok(mode=='read'&&P.read.length==1,'read diary');click('Return')
ok(islandLead()[0].includes('latch'),'diary leads to latch')
route('drawer');ok(P.bag.latch,'east study')
route('cellar');ok(P.layer==1,'cellar')
route('diary');click('Return');route('return');ok(P.layer==0,'return upstairs')
save();db=JSON.parse(localStorage.getItem(slot));resume();ok(!things.some(t=>t.id=='water'||t.id=='drawer')&&P.bag.latch,'reload prevents duplicate items')
ok($('goal').textContent.includes('West bedroom'),'resumed objective')
at('door');x=13.5;ok(S.open,'unlocked door')
ok(!P.bag.latch&&islandLead()[0].includes('bells'),'latch installed')
P.bag.latch=1;save();resume();ok(!P.bag.latch,'old save clears installed latch')
route('attic');ok(P.layer==2,'attic')
route('chart');click('Return');route('return')
route('box');click('◆');click('◆');click('◆');ok(mode=='read'&&!P.loss,'wrong puzzle safe');click('Return')
interact();for(let s of I[4])click(s)
ok(S.box&&P.bag.key,'cabinet solved');click('Return')
ok($('goal').textContent.includes('South dock'),'escape goal')
bag();$('item-key').click();ok($('panel').textContent.includes('south dock'),'key explanation');click('Return')
route('boat');let dock=[x,y,a].join();ok($('choices').children.length===2,'two options');click('Escape');ok(active&&[x,y,a].join()===dock&&P.bag.key&&P.unlocked===0,'escape stays with key')
ok(!S.stranger,'optional survivor skipped');interact();click('Level 2 - Whispering Forest');pilot(.05);ok(P.i===0&&sea.z===0,'boat waits for input')
 helm.set(1,'ahead');for(let j=0;j<110;j++)pilot(.05)
 ok(sea.hit>0&&sea.z<35,'reef stops skiff');pauseGame();click('Return to shore');ok(P.i===0&&active,'cancel sailing')
 at('boat');click(levelName(1))
 for(let k of ['KeyW','KeyA'])document.dispatchEvent(new KeyboardEvent('keydown',{code:k}))
 pilot(.095);ok(sea.z>0&&sea.u<0,'keyboard throttle and steering')
 document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}));click('Return to shore')
 ok(!helm.size&&active,'helm input released after pause')
 at('boat');click(levelName(1));pauseGame();click('Keep sailing');cross();ok(P.i==1&&P.unlocked===1&&!P.bag.key,'sailing')
at('boat');ok($('choices').children.length===1,'locked skiff');click('Escape');sail(0);ok(active&&P.i===1,'reverse travel rejected')
beginVoyage();arrive()
at('stranger');click('Give bandage');ok(S.stranger&&things.some(t=>t.id=='cache'),'survivor reward');click('Return')
at('camp');P.health=1;damage(10,'Test injury')
ok(mode=='loss','severe injury');click('Checkpoint');ok(P.health>=60,'checkpoint')
at('bandage');damage(20,'hurt');ok(P.injury===1,'injury before bandage');consume('bandage');ok(!P.injury,'bandage');grace=0;[x,y]=pits[0];update(.01);ok(mode=='loss','trap')
click('Pass this phone');at('bandage');at('fallen');ok(rescue.carry,'stabilized');at('boat');ok(mode=='found','extraction');click('Continue')
ok(P===db.run&&S.stranger&&!P.loss,'resume after rescue')
pauseGame();click('Settings');$('p-quality').value='0';$('p-quality').oninput();click('Done');ok(W==480,'graphics preset')
pref.quality=1;layout();pose(...start);render();hud();console.error('COMPLETE '+count)
}catch(e){console.error(e.message+' '+e.stack)}
function lapse(seconds){
 for(let j=0;j<seconds*50;j++)if(active)update(.02)
}
function walkChapters(){
 const read=id=>{route(id);click('Return')}
 const walkOut=()=>{
  if(P.injury&&P.bag.bandage)consume('bandage')
  if(P.injury){route('bandage');consume('bandage')}
  if(P.health<75)route('camp')
  let n=P.i;ok(S.box&&P.health>0,'completed '+I[0]);route('boat')
  if(n!==9){ok(mode==='travel'&&$('choices').children.length===2,'one route and escape '+n);click(levelName(n+1));cross();render()}
 }
 const finishShot=()=>{ok(mode==='sequence','live cutscene '+shot);elapsed=1.24;cutFrame();paper.click()}
 render()
 route('rite');ok(active&&!S.solved,'temple before diary')
 read('well');ok(!S.risen,'no early key')
 read('loom');read('oven');read('page')
 route('tomb');ok(!S.tomb,'inspection needs lamp')
 $('light').onpointerdown();interact();click('Return');read('furrow')
 save();resume();ok(S.tomb&&S.furrow&&S.page&&!S.solved,'village clues survived reload')
 route('rite');for(let w of ['Thread','Seed','Ash','Bread'])click(w)
 ok(!S.solved&&!P.loss,'wrong offerings recoverable');click('Return');interact()
 for(let w of ['Seed','Bread','Thread','Ash'])click(w)
 ok(S.solved&&echo.rift>0&&!S.risen,'village changes before key');render()
 route('well');finishShot()
 ok(P.bag.wellKey===1&&S.risen,'well key raised');interact();ok(P.bag.wellKey===1,'well cannot duplicate')
 if(cool<=0)$('use').onpointerdown()
 route('arch');finishShot();ok(!P.bag.wellKey&&S.gateOpen&&!wall(14,21),'arch released')
 walkOut()
 route('face');ok(!S.face,'rope required');read('rope');route('face');if(mode==='run'){lapse(2.6);interact()}
 for(let h of ['Left','Right','Right','Left','Right'])click(h)
 ok(S.face&&y<11,'cliff traversal');read('seam');read('quartz')
 walkOut()
 read('spare');route('radio');click('Lock signal');ok(!S.radio,'static rejected')
 for(let i=0;i<4;i++)click('+ 0.5')
 click('Lock signal');click('Return');ok(S.radio,'receiver tuned')
 read('source');walkOut()
 read('plate');if(torch)$('light').onpointerdown()
 route('lens');for(let i=0;i<55&&mode==='run';i++){lapse(.05);interact()}
 ok(S.lens,'eclipse exposed');click('Return');$('duck').onpointerdown();read('fix');$('duck').onpointerdown();walkOut()
 for(let [id,qty] of [['dawn',3],['sun',2]]){
  route(id);for(let i=0;i<qty;i++)click('Turn 90°')
  click('Step back')
 }
 ok(S.sunDir===3&&S.dawnDir===0,'west mirror can turn first')
 read('seal');walkOut()
 for(let id of ['westRod','eastRod','mast']){
  route(id)
  while(mode==='run'&&charge()>6)lapse(.1)
  if(mode==='run')interact()
  click('Return');ok(S[id],'storm circuit '+id)
 }
 walkOut()
 route('vault');click('Mountains');ok(!S.openVault,'wrong alignment releases rings')
 click('Return');interact();click('Bungalow');click('Expedition');click('Forbidden')
 ok(S.openVault&&!S.box,'bearings seated');route('westLight')
 if(cool<=0)$('use').onpointerdown()
 route('eastLight');finishShot();walkOut()
 ok(mode==='end','archive reached');click('Return the voices')
 ok(P.ending&&mode==='final','complete the voyage');click('Menu');click('Continue Adventure')
 route('boat');ok(mode==='final','ending persists')
 console.error('END TO END '+count)
}

function paths(){
 let reachable=new Set(),q=[[14,P.i===3&&!S.gateOpen?19:21]]
 for(let [u,v] of q){if(reachable.has(u+','+v))continue;reachable.add(u+','+v)
 for(let [i,j] of [[u+1,v],[u-1,v],[u,v-1],[u,v+1]])if(!wall(i,j)&&!pits.some(([a,b])=>floor(a)==i&&floor(b)==j))q.push([i,j])}
 for(let t of things)if(!(t.id==="boat"&&P.i===3&&!S.gateOpen)&&!reachable.has([floor(t.u),floor(t.v)].join(',')))throw Error('BLOCKED '+P.i+' '+t.id)
}
try{
 beginVoyage();arrive();P.unlocked=1
 for(let n=1;n<10;n++){
 P.i=n;buildWorld();paths();render()
 if(n>=3){ok(!wall(x,y),"landing "+n);continue}
 if(n===2){
  at('gate');ok(!S.box&&mode==='read','three locks required');click('Return')
  at('orders');click('Return')
  for(let [id,u,v,title,clue,opts,idx] of caches){
   at(id);click(opts[(idx+1)%3]);ok(!S[id]&&mode==='search','wrong search safe '+id)
   click(opts[idx]);click('Return');save();resume();ok(S[id]&&P.bag[id]===1&&!things.some(t=>t.id===id),'saved key '+id)
  }
  at('gate');ok(S.box&&alarm>0&&!wall(14,3)&&!P.bag.medic,'escape gate opens')
  at('boat');click(levelName(3));cross();continue
 }
 at('journal');click('Return')
 if(n==1){low=false;at('task');ok(!S.task&&toast.includes('Low'),'standing clue');low=true}
 at('task');click('Return');save();resume();ok(S.rang&&!S.box&&!P.bag.key,'key waits on reload '+n);at('looseKey');ok(P.bag.key===1,'physical pickup '+n);click('Return')
 at('boat');click(levelName(n+1));cross()
 }
console.error('FULL '+count)
}catch(e){console.error(e.message+' '+e.stack)}
beginVoyage();arrive()
try{
 pref.sprint=true;low=false;grace=0;panic=30;g=[x,y-1.7];let prev=P.health
 for(let i=0;i<90&&P.health==prev;i++)update(.025)
 ok(P.health<prev&&P.injury,'Warden pursuit and injury')
 $('use').onpointerdown();ok(stun>0,'pulse')
 $('jump').onpointerdown();ok(air>0,'jump')
 $('duck').onpointerdown();ok(low,'crouch')
 $('light').onpointerdown();let bat=P.battery;update(.1);ok(P.battery<bat,'lamp drain')
 ok(!items.food&&!items.water,'no ration or drink')
 P.time=180;let dark=day();P.time=60;ok(day()>dark,'daylight')
 let s=P.seed;P.seed=0;P.time=24;ok(rain(),'squall');P.seed=s
 for(let v of ['stone','grass','wood','mud','sand','water'])footstep(v)
 ok(!!master,'audio graph')
 P.i=0;P.layer=0;buildWorld();at('cellar');die('test');click('Pass this phone');at('bandage');at('cellar');at('fallen');ok(rescue.carry,'cellar search')
 at('return');at('boat');click('Continue');ok(P.layer===1,'restore cellar')
 home();click('Player Profile');ok(mode=='profile','profile');click('Back');click('Achievements');ok(mode=='awards','awards')
 click('Back');click('Continue Adventure');ok(P.layer==1,'continue')
 console.error('ALL CHECKS '+count)
}catch(e){console.error(e.message+' '+e.stack)}
beginVoyage();arrive();render();hud()
try{
 beginVoyage();arrive();pose(14.76,13.75);forward=.78
 for(let j=0;j<8;j++)update(.024)
 ok(P.bleed>0&&P.health<89&&P.injury===1&&S.glass,'glass contact injury')
 ok(stains.length>0&&ouchBuffer.duration>.32,'blood and voice PCM')
 forward=0;let before=P.health;update(.025);ok(P.health<before,'bleed tick')
 save();db=JSON.parse(localStorage.getItem(slot));resume();ok(P.bleed>0&&S.glass&&!things.some(t=>t.id=='glass'),'bleed persistence')
 consume('bandage');ok(!P.bleed&&!P.injury,'bandage stops blood loss')
 beginVoyage();arrive();pose(14.76,13.96);interact();ok(S.glass&&!P.bleed,'safe debris removal')
 beginVoyage();arrive();pose(14.76,13.1);air=.47;update(.02);ok(P.health===100&&!S.glass,'jump clears hazard')
 spatial(700,.3,.2,x+3,y+2,true);ok(master&&audio.createPanner,'spatial audio node')
 pref.follow=false;render();pref.follow=true;render();console.error('3D '+coast.mode()+' TOTAL '+count)
}catch(e){console.error(e.message+' '+e.stack)}
beginVoyage();arrive();P.seed=57;ttl=0;render();hud()
try{
 let beforeHealth=P.health;at('bandage');render();ok(gesture>0&&lastPickup.id==='bandage','pickup motion');pose(14.5,18.7);forward=1;for(let n=0;n<18;n++)update(.024);render();ok(pace>0&&walk>0,'3D stride')
 pose(14.5,10.5);render();at('cellar');render();ok(P.layer==1,'3D basement')
 at('return');at('attic');render();ok(P.layer==2,'3D attic')
 damage(19,'test');render();ok(P.health<beforeHealth&&P.wound=='arm','arm injury')
 console.error('FINAL '+count)
}catch(e){console.error(e.message+' '+e.stack)}
beginVoyage();arrive();P.seed=57;ttl=0;render();hud()
try{
 P.seed=18;P.time=182;pose(14.5,21.5);forward=.7
 let z=stridePhase
 for(let k=0;k<18;k++)update(.02)
 ok(stridePhase>z,'distance advances stride')
 forward=0;z=stridePhase;update(.02);ok(stridePhase===z,'still feet at rest')
 pose(14.5,21.5);render()
 ok(coastLayers.length===4&&roomSend,'shore and room sound layers')
 ok(pref.camera>=155&&pref.camera<=275,'camera range')
 let p=path=>document.getElementById(path)
 pauseGame();click('Settings');p('p-camera').value=240;p('p-camera').oninput();click('Done')
 ok(pref.camera===240,'distance control')
 pref.camera=208;render();console.error('DUSK COMPLETE '+count)
}catch(e){console.error(e.message+' '+e.stack)}
try{
 beginVoyage();arrive();P.time=50;pose(14.5,19.5);g=[14.5,15.5];grace=0;panic=16;low=false;pace=0;torch=false
 watcher.tick(.016);ok(watcher.status()==='⚠','visible explorer causes pursuit')
 ok(cryBuffer&&cryCount>0&&spotted,'sighting plays cry');let calls=cryCount
 let n=watcher.builds
 for(let i=0;i<12;i++)watcher.tick(.01)
 ok(watcher.builds===n,'path reused across twelve ticks')
 low=true;watcher.tick(.016);ok(watcher.status()==='SEARCHING','crouch breaks long sight')
 torch=true;watcher.tick(.016);ok(watcher.status()==='⚠','light reveals crouched explorer')
 ok(cryCount===calls,'no repeated detection cry');torch=false;a=0;hud();$('lure').onpointerdown();watcher.tick(.016)
 ok(P.stones===2&&watcher.status()==='DISTRACTED','stone distracts Warden')
 let dest=watcher.lure,dist=hypot(dest.u-g[0],dest.v-g[1])
 watcher.scatter();ok(P.stones===2,'duplicate throw prevented')
 for(let i=0;i<10;i++)watcher.tick(.025)
 ok(hypot(dest.u-g[0],dest.v-g[1])<dist,'Warden moves to sound')
 render();save();db=JSON.parse(localStorage.getItem(slot));resume()
 ok(P.stones===2&&!watcher.lure,'stone inventory restored')
 pose(13.5,11.5);g=[11.5,11.5];panic=10;grace=0;torch=true;pace=0;low=false
 ok(!watcher.clear(x,y,...g),'wall blocks sight')
 watcher.tick(.025);ok(watcher.status()==='SEARCHING','wall hides light')
 pace=4;watcher.tick(.025);ok(watcher.status()==='HEARD','running heard across wall')
 let startStone=P.stones;a=Math.PI;watcher.scatter()
 ok(P.stones===startStone,'wall blocks stone without spending')
 at('camp');ok(P.stones===3&&panic===0,'camp replenishes stones')
 pose(9.5,10.5);ring();for(let c of I[4])click(c)
 ok(S.box&&panic>0&&grace>0,'key triggers escape with a head start')
 click('Return');ok(!P.loss,'bell alone cannot cause loss')
 beginVoyage();arrive();P.time=175;ttl=0;pref.quality=2;layout();pose(14.5,18);watcher.wake();g=[14.5,16.3];grace=0;watcher.tick(.2);grace=6;torch=true;render();hud()
 console.error('ECHO TOTAL '+count)
}catch(e){console.error('FAILED '+e.message+' '+e.stack)}
try{
 beginVoyage();arrive();pauseGame();click('Explorer')
 ok(mode==='outfit'&&!active,'inspect while paused')
 $('detail').click();coast.draw();ok(kit.distance<1,'portrait zoom')
 let mesh=coast.asset()
 ok(mesh.length>18000&&mesh.length%18===0&&mesh.every(Number.isFinite),'finite explorer geometry')
 $('closeGear').click();ok(mode==='pause','close inspection')
 console.error('CHARACTER CHECKS '+count)
}catch(e){console.error('FAILED '+e.stack)}
try{
 beginVoyage();arrive();low=true;update(.023)
 ok(motion.crouch>0&&motion.crouch<1,'crouch blends')
 a+=1;update(.02);ok(motion.turn>.01,'head leads turn')
 side=.8;for(let j=0;j<12;j++)update(.02)
 ok(motion.roll>.1,'strafe weight transfer')
 side=0;air=.035;update(.02);update(.02);ok(motion.land>.9,'landing compression')
 for(let j=0;j<26;j++)update(.02)
 ok(motion.land<.02,'landing settles')
 for(let v of [0,.25,.55,.95,1,1.4,2,3,4,5]){
  stridePhase=v;pace=4.5;let m=coast.asset();if(!m.every(Number.isFinite))throw Error('nonfinite gait')
 }
 ok(true,'gait geometry')
 pose(...start);ok(!motion.land&&!motion.roll,'reset motion')
 console.error('MOTION TOTAL '+count)
}catch(e){console.error('FAILED '+e.stack)}
try{
 beginVoyage();arrive();pose(18.5,13.35);forward=.52
 for(let i=0;i<36;i++)update(.015)
 forward=0
 ok(!furnished(x,y)&&y>12.87&&y<13.2,'desk stops movement')
 ok(nearest()?.id==='journal','diary in reach from desk edge')
 interact();ok(mode==='read'&&S.journal,'read from desk');click('Return')
 pose(18.5,12.5);side=1;for(let j=0;j<28;j++)update(.015);side=0
 ok(!furnished(x,y),'old save can leave furniture')
 pose(14.5,13.5);pref.follow=false;P.time=160;render();hud()
 let level=pref.horror;pref.horror=0;panic=4;stun=0;wardenBreath(.02,3);ok(!raspDelay,'mild suppresses Warden breath')
 pref.horror=1;wardenBreath(.02,3);ok(raspDelay>0,'close Warden breath');stun=2;wardenBreath(.02,3);ok(!raspDelay,'Pulse silences breath');pref.horror=level
 S.box=true;sail(1)
 let hold=(k,id)=>{let e=document.querySelector('[data-steer='+k+']');e.onpointerdown({pointerId:id,target:e});return e}
 ok($('helm').offsetWidth===innerWidth&&$('helm').offsetHeight===innerHeight,'helm fills viewport')
 let throttle=hold('ahead',4),wheel=hold('left',5);pilot(.09)
 ok(sea.z>0&&sea.u<0,'two helm actions')
 wheel.onpointercancel({pointerId:5});throttle.onpointerup({pointerId:4});ok(!helm.size,'release helm')
 pauseGame();click('Return to shore')
 pose(14.5,13);haunt(.01);render();ok(flock>0,'bat flight in hall')
 P.i=2;P.layer=0;buildWorld();pose(14.5,15.5);grace=0;stun=2;P.health=100
 drowned=[];walker(14.5,15);haunt(.02);ok(!drowned[0].wind&&P.health===100,'pulse stops drowned')
 stun=0;hurt=0;for(let j=0;j<21;j++)haunt(.02);ok(drowned[0].wind>0&&P.health===100,'bite has windup')
 for(let i=0;i<25;i++)haunt(.02);render();ok(P.health===84,'street ambush')
 let wave=cryBuffer.getChannelData(0)
 ok(wave.every(v=>Number.isFinite(v)&&Math.abs(v)<=1)&&wave.some(v=>Math.abs(v)>.2),'cry has finite audible samples')
 beginVoyage();arrive();P.i=1;P.unlocked=1;buildWorld();grace=200
 route('journal');click('Return');route('task');low=true;interact();click('Return');interact()
 ok(S.box&&P.bag.key===1,'walk from forest dock to roots and take key')
 click('Return');route('boat');click('Escape');ok(P.i===1&&P.bag.key===1,'forest escape retains key')
 let legacy=fresh(2);legacy.layer=1;legacy.worlds[2]={lens:true,task:true};legacy.bag.lens=1
 hydrate(legacy);ok(S.rx&&P.layer===0&&!P.bag.lens&&!wall(x,y),'legacy chapel save')
 ok(infectedSamples[1]&&infectedSamples[1]!==cryBuffer,'zombie and Warden sounds differ')
 console.error('HOUSE TOTAL '+count)
}catch(e){console.error('FAILED '+e.stack)}

// Play from the logo without changing the character coordinates or supplying quest state.
try{
 home();click('New Game');if(mode==='confirm')click('Start over')
 click('Begin adventure');paper.click();ok(P.i===0&&active,'new campaign from menu')
 route('journal');click('Return');route('drawer');route('door')
 route('box');for(let s of ['☀','◆','☾'])click(s);click('Return')
 if(cool<=0)$('use').onpointerdown()
 route('boat');click(levelName(1));cross()
 route('journal');click('Return');route('task');$('duck').onpointerdown();interact();click('Return');interact();click('Return')
 $('duck').onpointerdown();route('boat');click(levelName(2));cross()
 route('orders');click('Return');ok(P.i===2&&streetCount()===0,'walked and sailed to Pier Nine')
 for(let [id,choice] of [['rx','Cold box'],['medic','Under the stretcher'],['port','Night locker']]){
  if(cool<=0)$('use').onpointerdown()
  route(id);click(choice);click('Return')
  if(P.health<85&&P.bag.bandage)consume('bandage')
  ok(S[id],'live street search '+id)
 }
 route('gate');ok(alarm>0,'alarm in live run');route('boat')
 ok(mode==='travel'&&P.health>0&&P.worlds[0].box&&P.worlds[1].box,'survived from first landing to north pier')
 click(levelName(3));cross();ok(P.i===3,'arrived at Cursed Village')
 home();let existing=JSON.stringify(db.run);click('Pier Nine · Practice');click('Enter street')
 ok(P.practice&&P.i===2&&active,'practice entry')
 at('medic');click('Under the stretcher');click('Return');die('Practice loss');click('Checkpoint')
 ok(P.bag.medic===1,'practice checkpoint')
 pauseGame();click('Menu');ok(JSON.stringify(db.run)===existing,'practice preserves campaign');click('Continue Adventure');ok(P.i===3,'campaign resumed after practice')
 console.error('CAMPAIGN TOTAL '+count);walkChapters()
}catch(e){console.error('FAILED PLAY '+e.stack)}
try{
 if(mode==='final')click('Explore again')
 let initialYaw=a
 for(let [dx,dy] of [[80,0],[-80,0],[0,40],[0,-40],[60,-30],[-60,30],[50,50],[-50,-50]]){
  let before=a,oldPitch=pitch
  queueLook(dx,dy,true);easeLook(.025)
  ok(Math.sign(a-before)===Math.sign(dx)&&Math.sign(pitch-oldPitch)===Math.sign(dy),'look '+dx+' '+dy)
  easeLook(1)
 }
 let old=pref.mouseSpeed,base=a;pref.mouseSpeed=2;queueLook(25,0,true);easeLook(1)
 let slow=a-base;base=a;pref.mouseSpeed=8;queueLook(25,0,true);easeLook(1)
 ok(abs(a-base-4*slow)<.00001,'mouse sensitivity ratio');pref.mouseSpeed=old
 let n=a;lockState(true);relativeLook(innerWidth,innerHeight);easeLook(.02);ok(a===n,'capture warp rejected')
 relativeLook(-2147483107,-2147483447);relativeLook(9830,339);easeLook(.02)
 ok(n===a,'repeated host cursor warps discarded')
 relativeLook(11,5);easeLook(.02);ok(a>n,'relative delta');n=a;lockState(false);relativeLook(80,0);easeLook(.02);ok(a===n,'unlock clears pending motion')
 queueLook(90,10,true);restart();update(.01);ok(a===-pi/2&&pitch===0,'checkpoint resets look')
 console.error('LOOK TOTAL '+count)
}catch(e){console.error('FAILED LOOK '+e.stack)}

try{
 // Adversarial state transitions. These are isolated from the continuous voyage above.
 const send=(code,down=true)=>document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
 home();click('Village · Practice');click('Land')
 ok(P.practice&&!S.page&&!!db.run.ending,'village replay preserves completed save')
 at('page');click('Return');pauseGame();click('Restart island');click('Keep exploring');ok(S.page,'cancel restart')
 pauseGame();click('Restart island');click('Restart island')
 ok(!S.page&&!S.solved&&!wall(x,y)&&things.some(o=>o.id==='page'),'island restart clears just local progress')
 ok(furnished(14.5,12.5)&&furnished(8.5,15.5),'well and desk are solid')
 pose(14.5,14.6);send('KeyW');lapse(.66);send('KeyW',false)
 ok(y>=13.32&&y<=13.55,'cannot enter well')
 P.battery=0;send('KeyF');lapse(.15);ok(torch,'village lamp works without a cell')
 at('page');click('Return');at('furrow');click('Return');ok(S.furrow,'inscription at zero battery')
 villageEvent();bellAt(14,4);chorus(x-2,y);spatial(260,.45,.12,8,15)
 ok(!!master&&master.gain.value<=1,'village audio graph')
 ok(mourningCall?.length===48000,'well cry decoded')
 let original=[x,y,a];pauseGame();click('Resume')
 ok(original[0]===x&&original[1]===y&&original[2]===a,'pause keeps position and yaw')
 S.solved=S.risen=true;g=[x-.42,y];grace=0;P.health=1;stun=0;update(.025)
 ok(mode==='loss'&&!active,'Mourner can incapacitate')
 click('Checkpoint');ok(active&&!P.loss&&grace>10&&S.solved&&S.risen,'resume the chase after loss')
 for(let i=0;i<3;i++){send('KeyD');queueLook(15,-5,true);update(.025);send('KeyD',false)}
 ok(pitch<0&&a>-pi/2,'camera and strafe during chase')
 pauseGame();click('Settings');$('p-mouseSpeed').value=3;$('p-mouseSpeed').oninput()
 $('p-invertX').checked=true;$('p-invertX').oninput();click('Done')
 let prev=a,oldTilt=pitch;queueLook(50,12,true);update(.025)
 ok(a<prev&&pitch>oldTilt,'settings invert X alone')
 pref.mouseSpeed=5;pref.invertX=false;store()
 home();click('Replay chapter');click(levelName(1));pref.quality=1;layout();render()
 ok(!!$('c').width,'render 3D forest');pref.quality=0;layout();render()
 ok($('c').width===480,'forest low setting fallback')
 home();click('Replay chapter');click(levelName(9));click('Land')
 at('vault');for(let r of ['Bungalow','Expedition','Forbidden'])click(r)
 at('eastLight');ok(!S.eastLight&&!S.box,'cannot skip west fire')
 at('westLight');at('eastLight');paper.click();at('boat');click('Seal the vault')
 ok(mode==='final'&&!!P.ending&&P.ending!==db.run.ending,'alternative ending in replay')
 home();click('Continue Adventure');ok(P.ending===db.run.ending&&!P.practice,'resume original ending')
 for(let i=3;i<10;i++){
  let p=fresh(i);p.practice=true;hydrate(p);play()
  if(i===3)S.solved=S.risen=true
  if(i===4)echo.alarm=4
  if(i===5)echo.alarm=4
  if(i===6)torch=true
  if(i===8)echo.clock=6
  if(i===9)S.openVault=true
  if(i===7)echo.clock=Math.atan2(y-g[1],x-g[0])/.93
  let old=g.slice();lapse(.18);render()
  ok(!wall(...g)&&hypot(g[0]-old[0],g[1]-old[1])>0,'live enemy navigation '+i)
 }
 for(let k of [0,1,2,3]){
  pref.quality=k;layout();replay(3);click('Land');render()
  let times=[]
  for(let i=0;i<9;i++){
   let tick=performance.now();queueLook(3,0,true);update(.025);render()
   times.push(performance.now()-tick)
  }
  times.sort((a,b)=>a-b)
  console.error('RENDER COST '+coast.mode()+' '+W+'x'+H+' median ms '+times[4].toFixed(1)+' worst '+times[8].toFixed(1))
 }
 home();console.error('FINAL TOTAL '+count)
}catch(e){console.error('FAILED REGRESSION '+e.stack)}

// Exercise the mixer offline, independent of the host speaker and autoplay policy.
async function verifyAudio(){
 async function measure(cue){
  let live=[audio,master,noiseBuffer,roomSend,mourningCall],offline=new OfflineAudioContext(2,48000*3.3,48000)
  try{
   audio=offline;master=audio.createGain();master.gain.value=.65;master.connect(audio.destination)
   roomSend=null;mourningCall=null
   cue()
  }finally{[audio,master,noiseBuffer,roomSend,mourningCall]=live}
  let buffer=await offline.startRendering()
  return [0,1].map(side=>{
   let data=buffer.getChannelData(side),peak=0,sum=0
   for(let n of data){peak=max(peak,abs(n));sum+=n*n}
   return {rms:Math.sqrt(sum/data.length),peak}
  })
 }
 const side=(s,d)=>measure(()=>spatial(775,.93,.25,x-s*d*sin(a),y+s*d*cos(a),false,true))
 let l=await side(-1,1),r=await side(1,1),far=await side(1,7)
 let call=await measure(()=>mournerCry(x,y-1))
 let bell=await measure(()=>bellAt(x,y-1))
 console.error('AUDIO RMS/PEAK '+JSON.stringify({l,r,far,call,bell}))
 ok(l[0].rms>l[1].rms&&r[1].rms>r[0].rms,'offline stereo positions')
 ok(far[1].rms<r[1].rms&&far[1].rms>0,'distance attenuation')
 ok(call[0].rms>0&&bell[0].rms>0&&[...call,...bell].every(s=>s.peak<1),'audible well cry and bell below full scale')
 console.error('AUDIO TOTAL '+count)
}
verifyAudio().catch(e=>console.error('FAILED SOUND '+e.stack))

// Optional field records must be persistent and independent of objectives.
try{
 pref.assist=0
 for(let i=0;i<10;i++){
  replay(i);play()
  let first=destination(),pos=S.traceAt.join(),start=JSON.stringify(maze)
  ok(tracePath(locate('trace')).length>0,'reachable seal '+i)
  buildWorld();ok(pos===S.traceAt.join(),'stable discovery position '+i)
  for(let j=0;j<360;j++){directEvents(1);if(S.mood.left>0&&j%24===0)storyFX()}
  ok(start===JSON.stringify(maze)&&first===destination()&&locate(first)&&S.mood.recent.length,'event isolation '+i)
  chart(play);drawMap();$('flip').click();$('flip').click();paper.click()
  ok(active&&$('flip').hidden,'two chart views '+i)
  at('trace');let before=[x,y,a,P.time,P.health].join()
  ok(mode==='read'&&!active&&$('panel').classList.contains('sheet')&&$('panel').textContent.includes(lore[i][1]),'paper paused '+i)
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));interact()
  $('panel').scrollTop=300
  let illustration=$('panel').querySelector('canvas')
  if(illustration)ok(getComputedStyle(illustration).position==='static'&&illustration.clientWidth<$('panel').clientWidth*.45,'illustration fits paper '+i)
  let btn=$('choices').firstChild
  ok(btn.getBoundingClientRect().top>=0&&btn.offsetHeight>=44,'reachable paper return '+i)
  btn.click()
  ok(active&&before===[x,y,a,P.time,P.health].join()&&!forward&&S.trace&&first===destination(),'resume without drift '+i)
  hydrate(JSON.parse(JSON.stringify(P)));restart()
  ok(S.trace&&!locate('trace')&&P.read.length===1,'reload and checkpoint '+i)
  journalList();click('▤ '+lore[i][1]);document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))
  ok(active&&mode==='run'&&P.read.length===1,'journal escape '+i)
  torch=false;at('imprint');ok(active&&!S.imprint,'carving needs light '+i)
  torch=true;at('imprint');click('Return');ok(S.imprint&&P.read.length===2&&destination()===first,'copy carving '+i)
  if(!i){at('cellar');ok(tracePath(locate('negative')).length>0,'north cellar opened');at('negative');click('Return');ok(S.negative&&P.bag.kit,'hidden negative reward')}
 }
 replay(0);at('portrait');click('Return');at('attic');at('photo');click('Return')
 replay(1);at('chart');click('Return')
 replay(4);play();at('log');click('Return')
 replay(2);play();at('port');click('Night locker');click('Return')
 ok(destination()==='rx'&&guidance().path.length&&streetCount()===1,'out of order street search')
 for(let value of [1,2,0]){
  settings(play);let opt=$('p-assist');opt.value=value;opt.oninput();click('Done');hud();chart(play);drawMap();paper.click()
  ok(pref.assist===value&&active&&destination()==='rx','assist switch '+value)
 }
 console.error('FIELD TOTAL '+count)
}catch(e){console.error('FAILED FIELD '+e.stack)}

// Exercise the sheet with actual scaled canvas coordinates, then use the route.
try{
 pref.assist=0
 for(let ids of ['012','021','102','120','201','210']){
  db.run=fresh(2);hydrate(db.run);play()
  for(let j of ids){
   let [id,,,title,,opts,index]=caches[j]
   chart(play);elapsed=1;drawMap()
   let t=locate(id),r=paper.getBoundingClientRect(),q=new DOMPoint(38+17.1*t.u,51+16.5*t.v).matrixTransform(chartInverse.inverse())
   if(destination()!==id)paper.dispatchEvent(new MouseEvent('click',{detail:1,clientX:r.left+q.x*r.width/paper.width,clientY:r.top+q.y*r.height/paper.height}))
   ok(mode==='chart'&&destination()===id&&guidance().path.length,'chart tap '+ids+' '+id)
   paper.click();save();resume()
   ok(destination()===id&&$('goal').textContent.includes(title),'tracked after resume '+id)
   at(id);ok(mode==='search'&&!active&&!!document.querySelector('.paperBack button'),'search record '+id)
   document.querySelector('.paperBack button').click()
   ok(active&&!S[id],'inspect without taking '+id)
   interact();click(opts[index]);click('Return')
   ok(destination()!==id&&!locate(id)&&P.bag[id]===1&&P.read.some(s=>s.startsWith(title+' · search record')),'search retired '+id)
  }
  ok(destination()==='gate'&&!lockedSite(locate('gate')),'gate ready '+ids)
  at('gate');hud()
  ok(destination()==='boat'&&guidance().path.every(([u,v])=>!wall(u,v))&&alarm>0,'alarm route '+ids)
 }
 console.error('CHART TOTAL '+count)
}catch(e){console.error('FAILED CHART '+e.stack)}

// Each field seal leads to another source. Verify a mid-room launch as well
// as the return, optional out-of-order exploration, and chapter checkpoint.
try{
 for(let i=1;i<10;i++){
  db.run=fresh(i);hydrate(db.run);play()
  let mission=destination()
  at('trace');click('Return');torch=true;at('imprint');click('Return')
  let t=locate('descent'),spot=S.threshold.join(',')
  ok(t&&tracePath(t).length&&mission===destination(),'second lead at '+i+' • '+spot)
  save();resume()
  ok(spot===S.threshold.join(','),'stable threshold '+i)
  if(rooms[i]){
   at('descent');let back=S.exitPose.join(',')
   ok(P.layer===3&&guidance().path.length&&destination()==='relicPage','walkable room '+i)
   save();db.run=JSON.parse(localStorage.getItem(slot)).run;resume()
   ok(P.layer===3&&S.exitPose.join(',')===back,'cold room resume '+i)
   chart(play);drawMap();paper.click();render()
   route('relicPage');click('Return');save();resume()
   ok(!locate('relicPage')&&destination()==='return'&&guidance().path.length,'clear record '+i)
   route('return');ok(!P.layer&&back===[x,y,a].join(','),'surface pose '+i)
  }else{
   let need=reverses[i][5]
   low=false;torch=need==='dark'
   if(need==='charge')echo.clock=8
   at('descent');ok(active&&!S.relicPage,'clue condition '+i)
   low=true;torch=need==='light'
   if(need==='charge')echo.clock=0
   interact();click('Return')
  }
  restart()
  ok(S.relicPage&&!locate('descent')&&P.read.length===3&&destination()===mission&&guidance().path.length,'mystery saved independent of mission '+i)
  journalList();click('▤ '+reverses[i][3])
  ok(!active&&$('panel').textContent.includes(reverses[i][4]),'reopened passenger page '+i)
  click('Return')
 }
 console.error('PASSENGER TOTAL '+count)
}catch(e){console.error('FAILED PASSENGER '+e.stack)}

// Reload each room independently. Only the replay and field guide test harness
// may set a position or force a specific event. Keep the release bundle clean.
try{
 pref.assist=0;pref.horror=1
 for(let i=0;i<10;i++){
  db.run=fresh(i);hydrate(db.run);play()
  let first=missionGoal(),originalGrid=JSON.stringify(maze),originalBag=JSON.stringify(P.bag)
  let m=moodState()
  m.quiet=70;m.frequency=0
  let high=tension(m);m.frequency=2
  ok(tension(m)<high,'recent scares reduce risk '+i)
  m.quiet=0;m.frequency=0
  ok(tension(m)<high,'time alone builds risk '+i)
  let seen=new Set()
  for(let round=0;round<400;round++){
   P.time+=1;directEvents(1)
   if(m.left>0)seen.add(m.kind)
  }
  ok(seen.size>=2,'varying encounters '+i)
  let cases=[signatures[i],'squall','blackout','footfall','figure','hush','echo','answer','shift','double','knock']
  if(i>=3&&sites.homes.length)cases.push('door')
  for(let name of cases){
   beginDisturbance(m,name);directEvents(.7);storyFX();storyMeshes(()=>{},P.time,()=>{})
  }
  ok(JSON.stringify(maze)===originalGrid&&JSON.stringify(P.bag)===originalBag&&missionGoal()===first&&guidance().path.length,'no event can change the route '+i)
  panic=2;directEvents(.1);ok(!m.left&&m.wait>=12,'chase suppresses events '+i);panic=0
  m.quiet=50;m.wait=0;m.zone=null;m.seen['0:'+floor(x/5)+':'+floor(y/5)]=P.time-40
  m.wait=10;directEvents(.02);ok(m.revisit,'return to an earlier location '+i)
  S.rare=true;at('trace')
  ok($('panel').textContent.includes('self-portrait')&&$('panel').querySelector('canvas'),'watermark '+i)
  click('Return')
  if(i===1||i===5||i===8){at('stranger');click('Give bandage');click('Return')}
 }
 db.run=fresh(4);hydrate(db.run);play();give('rope');S.rope=true;buildWorld();at('face')
 for(let h of ['Left','Right','Right','Left','Right'])click(h)
 ok(!toast.includes('Collected')&&S.face&&destination()==='seam','cliff feedback')
 for(let order of [['eastRod','westRod'],['westRod','eastRod']]){
  db.run=fresh(8);hydrate(db.run);play();at(order[0]);click('Return');at(order[1])
  ok($('panel').textContent.includes('Connect the central mast'),'last cable note '+order.join(' then '));click('Return')
 }
 db.run=fresh(2);hydrate(db.run);play()
 let actual=[...recordedPages.values()]
 for(let [title,body,n] of actual){
  let k=realArchive(title,body);P.folio[k][0]=n
 }
 save();db.run=JSON.parse(localStorage.getItem(slot)).run;resume()
 let before=[P.time,x,y,a,pitch,panic,P.health].join()
 for(let [title,body,n] of actual){
  journalList();click('▤ '+title)
  let p=$('panel'),btn=$('choices').firstChild;p.scrollTop=p.scrollHeight
  let r=btn.getBoundingClientRect(),pr=p.getBoundingClientRect()
  let arrow=getComputedStyle(btn,'::before')
  let rightPage=p.querySelector('p').textContent.includes(body.replace(/<br\s*\/?>/gi,'\n'))
  if(!(rightPage&&p.contains(btn)&&r.top>=pr.top-1&&r.bottom<=pr.bottom+1&&r.width>=44&&r.height>=44&&arrow.clipPath!=='none'&&!active))throw Error('paper layout '+title+' '+[r.top,r.height,pr.top,pr.bottom,rightPage,arrow.clipPath])
  document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
  interact();btn.click()
  if(!active||mode!=='run'||forward||before!==[P.time,x,y,a,pitch,panic,P.health].join())throw Error('page drift '+title)
 }
 ok(actual.length>=76,'paper returns and saved pages • '+actual.length+' distinct titles')
 console.error('PAPERS '+actual.map(r=>r[0]).join(' / '))
 // A 0.13 save lacks the folio index, including titles with embedded separators.
 db.run=fresh(2);db.run.read=['Evacuation order • Pier Nine • Earlier record'];hydrate(db.run);play()
 journalList();click('▤ Evacuation order • Pier Nine');ok($('panel').textContent.includes('Earlier record'),'legacy journal split');click('Return')
 let state=moodState()
 state.recent=['shift','answer','echo'];state.wait=0;state.left=0
 at('camp');ok(state.afterRest&&state.wait>=15,'rested safe interval')
 pin(locate('kit'));save();db.run=JSON.parse(localStorage.getItem(slot)).run;resume()
 ok(destination()==='kit'&&$('goal').classList.contains('detour'),'pinned supply tracked')
 at('kit');hud();ok(destination()==='rx'&&!$('goal').classList.contains('detour'),'cleared supply pin')
 for(let [id,,,title,,options,result] of caches){at(id);click(options[result]);click('Return')}
 pin(locate('camp'));at('gate');alarm=0
 ok(!S.pin&&destination()==='boat','escape stays selected after alarm')
 db.run=fresh(9)
 for(let i=0;i<9;i++)db.run.worlds[i]={box:true,trace:true,imprint:true,relicPage:!!i,negative:!i}
 hydrate(db.run);play()
 at('trace');click('Return');torch=true;at('imprint');click('Return')
 low=true;at('descent');click('Return')
 ok(reverseCount()===10&&db.awards.includes('The missing passenger'),'optional story complete')
 at('vault');click('Bungalow');click('Expedition');click('Forbidden')
 at('westLight');at('eastLight');paper.click();at('boat');click('Return the voices')
 ok(mode==='final'&&$('panel').textContent.includes('Three voices laugh'),'all passenger records change the epilogue')
 console.error('DIRECTOR TOTAL '+count)
}catch(e){console.error('FAILED DIRECTOR '+e.stack)}

// Rendering must be independent of game progress. Exercise the real settings,
// scene changes, optional wetness and safety fallback, then leave a clean menu.
try{
 const restore=clone(pref)
 replay(2);play();pauseGame();click('Settings')
 for(let name of ['adaptive','stats','foliage','shafts','wet']){
  let input=$('p-'+name),val=!!pref[name]
  input.checked=!val;input.oninput()
  ok(pref[name]===!val&&JSON.parse(localStorage.getItem(slot)).prefs[name]===!val,'saved graphics switch '+name)
  input.checked=val;input.oninput()
 }
 click('Done')
 pref.adaptive=true;pref.quality=2;pref.fps=30;layout()
 let width=W
 pacing.reset()
 for(let j=0;j<50;j++)pacing.tick(1000+50*j,48)
 ok(W===width&&pacing.scale()<1,'schedule smaller scene without clearing the displayed frame')
 pacing.prepare();render()
 ok(W<width&&$('paper').width===1080&&$('hud').clientWidth===innerWidth,'adaptive scene preserves map and touch extent')
 for(let j=0;j<=700;j++)pacing.tick(4000+j*33.33,5)
 pacing.prepare();ok(W===width,'recover resolution after sustained headroom')
 pref.adaptive=false;pref.quality=3;layout();render()
 ok(coast.diagnostics().vertices>0&&!coast.diagnostics().error&&climate.exposure()===1,'Ultra street geometry and surface exposure')
 let wet=$('c').toDataURL();pref.wet=false;render()
 ok(wet!==$('c').toDataURL(),'rain surface material affects final pixels')
 pref.wet=true;pref.quality=2;layout();render()
 S.medic=S.port=S.rx=true;at('gate')
 ok(!maze[3][14]&&impacts.count()===22,'chains release and collision opens together')
 for(let j=0;j<100;j++)impacts.tick(.025)
 ok(!impacts.count()&&!maze[3][14],'gate fragments settle without blocking progression')
 replay(8);play();pose(8.2,12.8);impacts.step(terrain(x,y));render()
 ok(impacts.count()===1,'channel water takes a footprint')
 replay(4);play();ok(!impacts.count(),'contact pool clears on island switch')
 ok(campModels[0][0].length>campModels[1][0].length&&campModels[1][0].length>10,'two authored shelter LODs')
 replay(1);play();render();let frame=$('c').toDataURL()
 pref.foliage=false;render()
 ok(frame!==$('c').toDataURL(),'foliage budget can change within a chapter')
 S.box=true;sail(2);pilot(.05)
 ok(Number.isFinite(sea.roll+sea.heave)&&sea.heave!==0&&sea.z===0,'idle skiff follows the waves without travelling')
 stopSea();click('Return to shore')
 Object.assign(pref,restore);layout();home()
 console.error('PRESENTATION TOTAL '+count)
}catch(e){console.error('FAILED PRESENTATION '+e.stack)}
