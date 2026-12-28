// Quarantine row. The same dimensions drive the collision grid and the street mesh.
const shops=[
 {x:1,y:13,door:16,name:'RX',color:0x48edbe},
 {x:20,y:13,door:16,name:'CAFE',color:0xff774b},
 {x:1,y:4,door:7,name:'AUTO',color:0xfda62e},
 {x:20,y:4,door:7,name:'PORT',color:0x86cfff}
]
const wrecks=[[11,11,1,3,'ambulance'],[16,15,1,3,'patrol'],[10,18,2,1,'sedan'],[17,8,1,3,'burn'],[12,6,1,2,'sedan'],[22,11,3,1,'van'],[5,11,2,1,'burn'],[19,20,3,1,'sedan']]
const hurdles=[[9,14,2,1],[14,9,2,1],[17,13,3,1],[12,19,2,1],[9,5,2,1],[23,12,2,1]]
const racks=[[3,14,1,2],[6,17,1,2],[23,14,3,1],[22,17,1,2],[3,6,2,1],[6,8,1,2],[22,5,1,2],[25,8,1,2]]
const caches=[
 ['rx',3,16,'Pharmacy','The emergency drawer bears a snowflake. A note reads “Keep cold, even during a blackout.”',['Cash drawer','Cold box','Waste bin'],1,'The cold box holds the green key and a torn ambulance manifest.'],
 ['medic',11,14,'Ambulance','A bloody arrow points to the underside of the stretcher. The driver’s seat is empty.',['Under the stretcher','Driver’s seat','Roof rack'],0,'A red key was taped to the stretcher frame. The dispatch seal is still on it.'],
 ['port',24,6,'Port office','The duty sheet ends at 03:12. Nobody signed on for the morning shift.',['Day locker','Evening locker','Night locker'],2,'A blue key hangs from Iri’s night shift badge. Her last entry reads “I opened the pier. They followed the sound.”']
]
const streetCount=()=>caches.filter(([id])=>S[id]).length
function streetGoal(){
 if(S.box)return ['Escape · North pier','The north gate is open. Run through it and use the skiff at the end of the pier.']
 if(streetCount()===3)return ['3/3 · Open north gate','Use the striped gate at the north end of the road. The alarm will bring them running.']
 const clues=['Look west for the green pharmacy cross. Search near the cold cabinets.','Follow the bloody tracks to the rear of the white ambulance at the junction.','Enter PORT under the blue sign in the northeast. Search the night shift desk.']
 return [streetCount()+'/3 keys · '+caches.find(([id])=>!S[id])[3],clues.filter((c,i)=>!S[caches[i][0]]).join(' ')]
}
function district(line){
 P.layer=0;delete P.oxygen;delete P.bag.lens
 if(!S.district){
  // Keep a completed voyage, and credit partial progress from the retired lens quest.
  if(S.lens||S.task||S.rang)S.rx=true
  if(S.rang)S.medic=true
  if(S.box)S.rx=S.medic=S.port=true
  for(let [id] of caches)if(S[id]&&!S.box)P.bag[id]=1
  if(S.lens||S.task||S.rang||S.journal||S.box||P.checkpoint[2]){pose(...start);P.checkpoint=[...start,0]}
  S.district=true
 }
 for(let b of shops){
  line(b.x,b.y,8,7);line(b.x+1,b.y+1,6,5,0)
  line(b.x===1?8:20,b.door,1,1,0)
 }
 for(let [u,v,w,h] of [...wrecks,...hurdles,...racks])line(u,v,w,h)
 line(1,1,13,3);line(15,1,13,3)
 if(!S.box&&!rescue){line(14,3,1,1);add('gate',14,4,'North gate · Three locks','gate')}
 if(wall(x,y)){pose(...start)}
 if(wall(...P.checkpoint))P.checkpoint=[...start,0]
 if(S.box||rescue)add('boat',14,1,'Escape by skiff','boat')
 add('orders',14,20,'Read evacuation notice','book')
 add('camp',23,18,'Café refuge · Rest','camp')
 add('bandage',16,21,'Bandage')
 add('kit',4,8,'Medical kit')
 add('cell',21,15,'Lamp battery')
 for(let [id,u,v,label] of caches)add(id,u,v,'Search · '+label,'search')
 spawnFallen();spawnStreet()
}
function streetUse(t){
 if(t.id==='orders'){
  collect(t);journal('Evacuation order • Pier Nine',I[2]+'<br><br>Collect all three in any order. Low helps you sneak. Pulse buys a few seconds. The café opposite the pharmacy has a rest point.');return true
 }
 if(t.id==='gate'){
  if(streetCount()<3){textPage('The gate is chained',streetGoal()[1]);return true}
  delete S.pin;S.box=true;for(let [id] of caches)delete P.bag[id]
  give('key');collect(t);maze[3][14]=0;impacts.fracture(14.5,3.93,.76,'gate');add('boat',14,1,'Escape by skiff','boat')
  award('Last ferry');raiseAlarm();save();note('Gate open · Run north to the skiff!',5);return true
 }
 const row=caches.find(r=>r[0]===t.id)
 if(!row)return false
 const [id,u,v,title,hint,options,correct,story]=row
 let docket=title+' · search record'
 archivePage(docket,hint);save()
 show('search','','',options.map((name,i)=>[name,()=>{
  if(i!==correct){sound(126,.32,.08,53);msg('Empty. Check the clue again.');return}
  give(id);collect(t);note('Collected · '+items[id][0]+' · '+streetCount()+'/3');ambush(u,v);grace=max(grace,2.3);award('Key keeper')
  journal(title+' · '+streetCount()+'/3',story+'<br><br>'+streetGoal()[1])
 }]).concat([['Return',play]]))
 let answers=paperStyle(docket,hint,P.i)
 // Keep the actual search choices after the evidence, independent of scrolling.
 let back=document.createElement('div');back.className='paperBack'
 back.append(answers.lastChild);$('panel').prepend(back)
 back.firstChild.setAttribute('aria-label','Return to adventure')
 answers.className='answers';$('panel').querySelector('p').after(answers)
 return true
}
let flock=0,flockWait=0,drowned=[],streetDanger=0,alarm=0,spawnClock=0
function resetHaunt(){
 spotted=false;cryWait=0;flock=0;flockWait=0;drowned=[];alarm=streetDanger=0
}
function haunt(dt){
 cryWait-=dt;flock-=dt;flockWait-=dt
 if(!P.i&&!P.layer&&inside()&&flockWait<=0&&y>10&&y<14.6){
  flock=2.25;flockWait=24
  spatial(3650,.4,.11,14,12,true);spatial(2550,.34,.065,15,13)
 }
 if(P.i===2)streetTick(dt)
}
function walker(u,v,fast=false){
 if(wall(u,v))return
 drowned.push({u,v,fast,r:Math.random()*6,step:Math.random()*6,life:Math.random()*8,body:drowned.length%4,
  memory:0,cool:.4,wind:0,repath:0,target:null,noise:1+Math.random()*3,vocal:0,pace:0})
}
function spawnStreet(){
 nextMoan=0;cityChime=1;embers=.4;panic=0
 for(let [u,v] of [[10,16],[18,12],[13,8],[22,11],[6,12],[18,5],[10,9]])walker(u+.5,v+.5,Math.random()<.22)
 spawnClock=9+Math.random()*9
}
const alleys=[[2,12],[26,12],[3,21],[25,21],[9,4],[19,4]]
function ambush(u,v){
 let pts=alleys.map(([i,j])=>[i+.5,j+.5]).filter(([i,j])=>hypot(i-x,j-y)>3)
 pts.sort(([i,j],[k,l])=>hypot(i-u,j-v)-hypot(k-u,l-v))
 let spot=pts[Math.random()<.72?0:1]
 if(spot&&drowned.length<13)walker(...spot,true)
 spatial(288,.8,.19,u,v,true)
 for(let z of drowned)if(hypot(z.u-u,z.v-v)<6){z.memory=5;z.target=[u+.5,v+.5]}
}
function raiseAlarm(){
 alarm=8;ambush(14,5);horn(14,4,1)
}
function streetTick(dt){
 streetDanger=max(0,streetDanger-dt);alarm-=dt;spawnClock-=dt
 if(spawnClock<=0){
  spawnClock=12+Math.random()*12
  if(!rescue&&drowned.length<11)ambush(x,y)
 }
 streetAudio(dt)
 for(let z of drowned){
  z.life+=dt;z.cool-=dt;z.noise-=dt;z.repath-=dt;z.memory-=dt;z.vocal-=dt
  let d=hypot(x-z.u,y-z.v),sight=d<10&&watcher.clear(z.u,z.v,x,y)
  if(stun>0){z.wind=0;z.pace=0;continue}
  let sees=sight&&d<(torch?8:low?1.85:4.7),hears=pace>1.65&&d<(pace>3.4?6.3:2.9)
  if(sees||hears||alarm>0){
   if(z.memory<=0&&d<7&&z.noise<1.9){zombieVoice(z,true);z.noise=3}
   z.memory=3.6;z.target=[x,y]
  }
  if(sight&&d<3.7)streetDanger=.6
  if(z.noise<=0&&d<7){zombieVoice(z,z.memory>0);z.noise=2.3+Math.random()*4}
  if(z.wind>0){
   z.wind-=dt;z.pace=0
   if(z.wind<=0){
    z.cool=1.5
    if(sight&&d<1.05&&grace<=0&&hurt<=0){
     damage([10,16,22][pref.horror],'The drowned caught you on Pier Nine.');grace=2.1
     if(!active)return
     note('Bitten · Pulse stuns the pack. Treat injuries in Bag.',3)
    }
   }
   continue
  }
  if(sight&&d<.83&&z.cool<=0&&grace<=0){z.wind=.46;zombieVoice(z,true);continue}
  if(z.memory<=0&&(!z.target||hypot(z.target[0]-z.u,z.target[1]-z.v)<.45||z.roam<P.time)){
   let [u,v]=alleys[floor(Math.random()*alleys.length)]
   z.target=[u+.5,v+.5];z.roam=P.time+3+Math.random()*7
  }
  if(!z.target)continue
  if(z.repath<=0||!z.via){
   z.repath=.24+Math.random()*.14
   z.via=streetStep(z.u,z.v,...z.target)
  }
  let [u,v]=z.via,angle=Math.atan2(v-z.v,u-z.u)
  z.r+=Math.atan2(sin(angle-z.r),cos(angle-z.r))*min(1,dt*8)
  let speed=(z.memory>0?(z.fast?2.33:1.56):.54)*(.84+.12*pref.horror)*(.93+.16*sin(z.step*2))
  let step=min(dt*speed,hypot(u-z.u,v-z.v))
  let dx=step*cos(angle),dy=step*sin(angle)
  for(let o of drowned)if(o!==z){let r=hypot(z.u-o.u,z.v-o.v);if(r<.46&&r>.001){let t=dt*3*(.46-r)/r;dx+=(z.u-o.u)*t;dy+=(z.v-o.v)*t}}
  if(!wall(z.u+dx+Math.sign(dx)*.13,z.v))z.u+=dx
  if(!wall(z.u,z.v+dy+Math.sign(dy)*.13))z.v+=dy
  z.step+=step*6.5;z.pace=speed
 }
}

// A separate, unsaved run for players who want to replay the street.
function practiceStreet(){
 let p=fresh(2)
 p.practice=true;hydrate(p);grace=10
 show('district','Pier Nine · Practice',I[2]+'<br><br>Reach the north pier. This run ends at the skiff. Your campaign save stays where you left it.',[['Enter street',play],['Back',home]])
}
