// Procedural, listener-relative cues. Sample a fresh position for every call.
// A breathy noise carrier through vowel formants avoids an external voice asset.
function bellAt(u,v,volume=.12){
 for(let [multiple,gain] of [[1,1],[2.01,.55],[2.72,.19],[4.13,.12]])spatial(231*multiple,2.9,volume*gain,u,v,false,true)
}
function chorus(u,v,level=.65){
 if(!master)return
 let pan=audio.createPanner(),t=audio.currentTime,dx=u-x,dy=v-y
 pan.setPosition(-dx*sin(a)+dy*cos(a),0,-dx*cos(a)-dy*sin(a))
 pan.refDistance=2;pan.panningModel='HRTF';pan.connect(master)
 let breath=audio.createBufferSource();breath.buffer=noiseBuffer
 for(let k of [0,1,2]){
  let band=audio.createBiquadFilter(),amp=audio.createGain()
  band.type='bandpass';band.Q.value=9
  for(let [i,form] of [[0,[250,1600,3250]],[.22,[560,1100,2450]],[.44,[410,1450,2040]],[.74,[320,890,2350]],[1.21,[680,1270,2800]]])
   band.frequency.linearRampToValueAtTime(form[k],t+i)
  let vol=[.55,.34,.15][k]*level
  for(let [i,scale] of [[0,0],[.16,1],[.41,.08],[.6,.7],[.87,.04],[1.17,.93],[1.55,0]])amp.gain.linearRampToValueAtTime(scale*vol,t+i)
  breath.connect(band);band.connect(amp);amp.connect(pan)
 }
 breath.start();breath.stop(t+1.6);breath.onended=()=>pan.disconnect()
}
function villageEvent(){
 let e=echo,k=floor(Math.random()*6)
 e.event=5+Math.random()*8
 if(!pref.horror)return
 const b=sites.homes[floor(Math.random()*3)]
 if(k===0)bellAt(14,5,.17)
 if(k===1){e.shut=2.7;spatial(185,1.4,.19,b.c,b.d);spatial(1350,.82,.14,b.c,b.d,true)}
 if(k===2||k===3){
  e.spot=k===2?[b.c+2,b.d+.11]:[x+6*cos(a),y+6*sin(a)]
  if(wall(...e.spot))e.spot=[14.5,9.5]
  e.sil=3.9;chorus(...e.spot)
 }
 if(k===4){e.rift=2.5;e.quiet=2;chorus(x-1.8*cos(a),y-1.8*sin(a))}
 if(k===5)e.steps=3
}
function chapterAudio(dt){
 let e=echo,n=P.i
 if(!during('hush')&&P.i===3&&e.quiet<=0&&e.event>.8&&Math.floor(e.clock/4)!==Math.floor((e.clock-dt)/4)){
  let b=sites.homes[Math.floor(Math.random()*3)]
  spatial(565,1.65,.063,b.c+.5,b.d,true)
 }
 e.event-=dt;e.shut-=dt;e.sil-=dt;e.rift-=dt;e.water-=dt;e.quiet-=dt;e.rumble-=dt
 if(wind)wind.gain.setTargetAtTime(during('hush')||e.quiet>0||panic>0?.002:underRoof(x,y)?.004:.009,audio.currentTime,.15)
 if(e.sil>0&&hypot(x-e.spot[0],y-e.spot[1])<2.65)e.sil=0
 if(!panic&&(during('hush')||S.mood?.left>0))e.event=max(e.event,2.5)
 if(n===3){
  if(e.event<=0&&!panic&&!rescue&&(!S.mood||S.mood.quiet>10&&S.mood.wait>8)){
   villageEvent()
   if(S.mood){S.mood.quiet=0;S.mood.wait=max(12,S.mood.wait);S.mood.frequency=(S.mood.frequency||0)+.65}
  }
  if(e.water<=0&&hypot(x-14.5,y-12.5)<5){e.water=1+Math.random()*1.6;spatial(940,.39,.048,14.5,12.5);spatial(1530,1.7,.065,14.5,12.5,true)}
  if(e.steps&&e.rumble<0){e.steps--;e.rumble=.52;spatial(225,.28,.16,x-2*cos(a),y-2*sin(a),true)}
  if(e.event>0&&e.event<.04&&e.quiet<=0)spatial(2380,1.5,.058,x+2,y+1,true)
 }else if(e.event<=0){
  e.event=4+Math.random()*5
  if(n===4){spatial(810,.36,.07,13,10);spatial(154,1.1,.115,19,11,true)}
  if(n===5){spatial(1790,.43,.18,7,9,true);spatial(640,.39,.09,22,4)}
  if(n===6)chorus(x-2,y+1,.42)
  if(n===7){spatial(205,1.7,.21,8,11);spatial(123,.95,.17,21,11,true)}
  if(n===8)spatial(320,1.75,.15,x+3,y-3,true)
  if(n===9){bellAt(14,4);chorus(14,4)}
 }
 if(panic>0&&e.vocal<=0){
  e.vocal=1.45+Math.random()*.85
  let f=[78,290,590,1490,115,145,59][n-3]
  spatial(f,.97,.14,...g,n===4||n===8)
  spatial(f*1.55,.46,.096,...g,false,n===5)
  if(n===3||n===9)chorus(...g,.9)
 }
}
function chapterTick(dt){
 let n=P.i,e=echo,d=hypot(x-g[0],y-g[1]),sight=watcher.clear(...g,x,y)
 let prior=charge()
 e.clock+=dt;e.vocal-=dt;e.alarm-=dt
 e.indoors+=(+underRoof(x,y)-e.indoors)*(1-Math.exp(-dt*4))
 chapterAudio(dt)
 if(n===8&&charge()<prior&&!S.box){
  spatial(81,1.95,.21,x+2,y-3,true)
  if(pref.flash)blink=.21
  if(!closeCover()&&grace<=0)damage(14,'The storm found you in the open.')
  if(!active)return
 }
 let hunt=false,speed=1.7,enabled=!S.box||rescue
 if(n===3){hunt=S.risen||(S.solved&&e.rift>0);speed=S.risen?3.32:1.15}
 if(n===4){if(pace>2.4&&d<12)e.alarm=3.9;hunt=e.alarm>0;speed=2.75}
 if(n===5){if(sight&&!underRoof(x,y)&&d<(low?3:9))e.alarm=3;hunt=e.alarm>0;speed=2.38}
 if(n===6){hunt=torch||S.lens&&sight&&!low&&!underRoof(x,y);speed=torch?3.4:1.93}
 if(n===7){hunt=sight&&cos(Math.atan2(y-g[1],x-g[0])-e.clock*.93)>.7;speed=3.4}
 if(n===8){hunt=charge()>5&&!closeCover();speed=2.75}
 if(n===9){hunt=S.openVault;speed=S.westLight?3.5:2.85}
 if(rescue)hunt=rescue.carry||d<5
 hunt=enabled&&hunt
 if(hunt&&!panic)e.vocal=0
 panic=hunt?1:0
 if(stun<=0&&enabled&&(hunt||n>=4&&n<=8)){
  let patrol=sin(e.clock*.42)>0?[14.5,18.5]:[14.5,4.5]
  let [u,v]=streetStep(...g,...(hunt?[x,y]:patrol)),dx=u-g[0],dy=v-g[1]
  let size=min(1,dt*(hunt?speed*(pref.horror===0?.69:1):.78)/max(.001,hypot(dx,dy)))
  if(hypot(dx,dy)>.04)e.face=Math.atan2(dy,dx)
  g[0]+=dx*size;g[1]+=dy*size;e.step+=size*hypot(dx,dy)*5
 }
 if(hunt&&d<.67&&sight&&grace<=0&&stun<=0){
  if(pref.horror===2||P.injury>=2)return die(isle.enemy+' caught you.')
  damage(n===3||n===9?43:30,isle.enemy+' caught you.');grace=3;stun=2.6
 }
 if(hunt&&beat<=0){beat=.48+min(.55,d*.048);sound(65,.3,.14,37)}
 beat-=dt;auto+=dt;if(auto>5){auto=0;save()}
}
function specialHint(t){
 if(P.i===6&&t?.id==='lens'&&S.plate)return torch?'Lamp off to expose':abs(sin(echo.clock*1.25))<.63?'Centred · Use now':'Wait for alignment'
 if(P.i===8&&!S.box)return (closeCover()?'Sheltered':(t?.label||'Storm'))+' · '+(charge()<=6?'LOW':charge()>8?'STRIKE IN '+Math.ceil(10-charge()):'HIGH')
 if(P.i===5&&t?.id==='source'&&!S.radio)return 'A silent tarpaulin'
 return t?.label||''
}

// The key reveal uses one dedicated 16 kHz mono take, packed with G.711 mu-law.
let mourningCall
function mournerCry(u,v){
 if(!master)return
 if(!pref.horror){spatial(122,.69,.12,u,v);return}
 if(!mourningCall){
  let data=atob('__MOURNER__')
  mourningCall=audio.createBuffer(1,data.length,16000)
  let wave=mourningCall.getChannelData(0)
  for(let j=0;j<data.length;j++){
   let b=(~data.charCodeAt(j))&255
   let magnitude=(((b&15)*8+132)<<((b>>4)&7))-132
   wave[j]=(b&128?-1:1)*magnitude/32768
  }
 }
 let node=audio.createBufferSource(),pan=audio.createPanner(),amp=audio.createGain()
 node.buffer=mourningCall
 let dx=u-x,dy=v-y
 pan.setPosition(-dx*sin(a)+dy*cos(a),.06,-dx*cos(a)-dy*sin(a))
 pan.panningModel='HRTF';pan.refDistance=2
 amp.gain.value=pref.horror===2?.83:.64
 node.connect(amp);amp.connect(pan);pan.connect(master)
 node.start(audio.currentTime+.19);node.onended=()=>pan.disconnect()
}
