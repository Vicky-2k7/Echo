let audio,master,wind,noiseBuffer
function unlock(){
 try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();let limiter=audio.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=7;limiter.ratio.value=8;limiter.attack.value=.004;limiter.release.value=.18;master.connect(limiter);limiter.connect(audio.destination)
 noiseBuffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);let b=noiseBuffer.getChannelData(0);for(let j=0;j<b.length;j++)b[j]=Math.random()*2-1
 let n=audio.createBufferSource(),f=audio.createBiquadFilter();n.buffer=noiseBuffer;n.loop=true;f.frequency.value=420;wind=audio.createGain();n.connect(f);f.connect(wind);wind.connect(master);wind.gain.value=.009;n.start();initSoundscape()
 }master.gain.value=pref.volume/100;audio.resume()}catch{}
}
function sound(hz,dur=.25,vol=.1,end=40,pan=0,rustle=false){
 if(!master)return
 let o=rustle?audio.createBufferSource():audio.createOscillator(),v=audio.createGain(),n=audio.currentTime,filter=audio.createBiquadFilter()
 if(rustle){o.buffer=noiseBuffer;filter.frequency.value=hz}else{o.frequency.setValueAtTime(hz,n);o.frequency.exponentialRampToValueAtTime(end,n+dur);filter.frequency.value=3800}
 v.gain.setValueAtTime(vol,n);v.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(filter);filter.connect(v)
 if(audio.createStereoPanner){let p=audio.createStereoPanner();p.pan.value=limit(pan,-1,1);v.connect(p);p.connect(master)}else v.connect(master)
 o.start(n);o.stop(n+dur)
}
function footstep(surface){
 impacts.step(surface)
 if(!P.i&&master){
 let side=stepIndex%2?1:-1
 sound(1260+Math.random()*1050,.114,.057,70,side*.27,true)
 if(surface=='wood')sound(178+Math.random()*26,.156,.073,88,side*.25)
 if(P.injury&&side<0)sound(630,.31,.18,100,-.28,true)
 }
 let n={wood:170,stone:390,water:1400,mud:305,sand:780,grass:1800}[surface]
 sound(n,.23,.093,40,0,true);sound(surface=='wood'?125:74,.12,.07)
 if(surface=='wood'&&Math.random()<.25)sound(370,.46,.032,210)
}
function ambience(){if(during('hush'))return;if(wind)wind.gain.value=(inside()?.007:rain()?.029:.014)+sin(P.time*1.4)*.004
 let r=Math.random(),pan=sin(P.time)
 if(rain()&&r<.24){sound(105,1.5,.2,24,pan);if(pref.flash)blink=.18}
 else if(inside()&&r<.4){sound(102,.25,.23,49,pan);let current=S;setTimeout(()=>{if(active&&S===current&&!during('hush'))sound(117,.2,.14,63,pan)},380)}
 else if(r<.65)sound(inside()?1500:4100,.8,.085,60,pan,true)
 else if(r<.9)sound(inside()?270:2880,.18,.032,inside()?93:3520,pan)
}
function spatial(hz,len,level,u,v,noise=false,steady=false){
 if(!master)return
 let pan=audio.createPanner(),dx=u-x,dy=v-y,d=dx*cos(a)+dy*sin(a)
 pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=2;pan.rolloffFactor=.73
 pan.setPosition(-dx*sin(a)+dy*cos(a),.15,-d)
 let s=noise?audio.createBufferSource():audio.createOscillator(),filter=audio.createBiquadFilter(),amp=audio.createGain(),t=audio.currentTime
 if(noise)s.buffer=noiseBuffer
 else{s.frequency.value=hz;s.frequency.exponentialRampToValueAtTime(hz*(steady?.997:.62),t+len)}
 filter.frequency.value=noise?hz:1800
 for(let j=.15;j<1;j+=.16)if(wall(x+dx*j,y+dy*j)){filter.frequency.value=min(480,filter.frequency.value);level*=.6;break}
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(level,t+.025);amp.gain.exponentialRampToValueAtTime(.0001,t+len)
 s.connect(filter);filter.connect(amp);amp.connect(pan);pan.connect(master);if(roomSend&&inside())pan.connect(roomSend);s.start();s.stop(t+len)
 s.onended=()=>pan.disconnect()
}
let coastLayers=[],roomSend,audioTime=0
function initSoundscape(){
 // Wide shore breakers, higher tree rustle, damp wind through the eaves.
 for(let [hz,q,rate] of [[420,.72,.72],[860,.49,.93],[2740,.9,1.15],[174,4.2,.84]]){
 let src=audio.createBufferSource(),f=audio.createBiquadFilter(),amp=audio.createGain(),p=audio.createStereoPanner?audio.createStereoPanner():audio.createGain()
 src.buffer=noiseBuffer;src.loop=true;src.playbackRate.value=rate
 f.type='bandpass';f.frequency.value=hz;f.Q.value=q;amp.gain.value=.0001
 src.connect(f);f.connect(amp);amp.connect(p);p.connect(master);src.start(0,Math.random())
 coastLayers.push({amp,p,f})
 }
 roomSend=audio.createGain();roomSend.gain.value=.18
 for(let [sec,gain] of [[.045,.77],[.093,.41],[.153,.21]]){
 let d=audio.createDelay(.2),f=audio.createBiquadFilter(),wet=audio.createGain()
 d.delayTime.value=sec;wet.gain.value=gain;f.frequency.value=1420
 roomSend.connect(d);d.connect(f);f.connect(wet);wet.connect(master)
 }
}
function soundscape(dt){
 if(!master||!coastLayers.length)return
 audioTime-=dt;if(audioTime>0)return;audioTime=.08
 let t=audio.currentTime,room=inside(),shore=limit((y-13)/9,0,1),wet=rain()
 let surf=room?.04:shore,drift=sin(P.time*1.22)+.5*sin(P.time*.687)
 let volumes=[(.19+.068*drift)*surf,(.09+.044*sin(P.time*1.8))*surf,room?.009:wet?.085:.026,room?.117:.009]
 for(let j=0;j<4;j++){
 let {amp,p}=coastLayers[j];amp.gain.setTargetAtTime(active&&!(S.mood?.kind==='hush'&&S.mood.left>0)&&P.i===0?volumes[j]*(panic>0?.18:.36):0,t,.29)
 if(p.pan)p.pan.setTargetAtTime(sin([2.25,1,.12,-1.85][j]-a)*.8,t,.1)
 }
}

// A ragged breath follows the Warden. Use the same positional source as footsteps.
let raspDelay=0
function wardenBreath(dt,d){
 if(panic<=0||stun>0||!pref.horror||d>9){raspDelay=0;return}
 raspDelay-=dt
 if(raspDelay>0)return
 let near=1-d/9,level=(.032+.053*near)*pref.horror
 spatial(520+near*450,.8,level,...g,true)
 spatial(87+near*13,.64,level*.66,...g)
 spatial(91+near*15,.58,level*.39,...g)
 raspDelay=2.8-near*1.54+.21*sin(P.time)
}

// A nonverbal, double-pitched cry. Build the voiced source once, then pan each call.
let cryBuffer,cryWait=0,spotted=false,cryCount=0
function makeCry(){
 const rate=24000,buf=audio.createBuffer(1,rate*1.6,rate),samples=buf.getChannelData(0)
 let phase=0,sub=0,noise=0
 for(let j=0;j<samples.length;j++){
  let t=j/rate,open=min(1,t*4.6)*Math.exp(-max(0,t-.42)*2.6)
  let pitch=108+open*280+sin(t*53)*12+sin(t*91)*4
  phase+=2*pi*pitch/rate;sub+=2*pi*(pitch*.487+5*sin(t*11))/rate
  let v=0
  for(let h=1;h<=9;h++){
   let hz=h*pitch
   let vowel=.5/(1+((hz-555-open*265)/135)**2)+.32/(1+((hz-1380)/210)**2)+.18/(1+((hz-2600)/260)**2)
   v+=vowel*sin(phase*h)
  }
  noise=.69*noise+.31*(Math.random()*2-1)
  samples[j]=Math.tanh(1.65*v+.5*sin(sub)+.37*sin(sub*3)+noise*.54)*min(1,t*36)*(1-t/1.6)**1.5*(.83+.17*sin(t*117))
 }
 return buf
}
function detection(seen){
 let rising=seen&&!spotted;spotted=seen
 if(!rising||cryWait>0||!master||pref.volume<=0)return
 cryWait=5;cryCount++
 if(!pref.horror){spatial(126,.48,.16,...g);return}
 if(!cryBuffer)cryBuffer=makeCry()
 let pos=sin(Math.atan2(g[1]-y,g[0]-x)-a)
 for(let echo of [false,true]){
  let src=audio.createBufferSource(),amp=audio.createGain()
  src.buffer=cryBuffer;src.playbackRate.value=echo?.68:.92+.12*Math.random()
  amp.gain.value=(echo?.069:.26)*(pref.horror===2?1.18:1)
  src.connect(amp)
  if(audio.createStereoPanner){let pan=audio.createStereoPanner();pan.pan.value=pos*(echo?-.52:.82);amp.connect(pan);pan.connect(master)}else amp.connect(master)
  src.start(audio.currentTime+(echo?.18:0))
 }
 sound(83,.6,.17,31)
}

// The infected have a low irregular pulse train with a second, noisy constriction.
// Unlike the Warden, this sound has no descending echo or high pitched howl.
let infectedSamples=[],nextMoan=0,cityChime=0,embers=0
function infectedSample(attack){
 const rate=22050,buf=audio.createBuffer(1,Math.floor(rate*(attack?.96:1.72)),rate),a=buf.getChannelData(0)
 let p=0,r=0,v=0
 for(let i=0;i<a.length;i++){
  let t=i/rate,k=i/a.length,jitter=Math.random()-.5
  let larynx=(attack?112+88*Math.exp(-((k-.19)**2)/.021):68+27*sin(pi*k))+5*sin(t*44)+jitter*18
  p+=larynx*2*pi/rate;r=.77*r+.23*jitter
  let vowel=sin(p)+.47*sin(2.013*p)+.34*sin(p*4.03)+.3*sin(p*7.04)
  v=.51*v+.49*(vowel*.44+r*(attack?2.1:.85))
  a[i]=Math.tanh(v*1.9)*min(1,k*(attack?24:5))*(1-k**1.8)*(.63+.37*abs(sin(t*31+sin(t*17))))
 }
 return buf
}
function zombieVoice(z,attack){
 if(!master||P.time<nextMoan)return
 nextMoan=P.time+(attack?.42:.97)
 let key=+attack
 if(!infectedSamples[key])infectedSamples[key]=infectedSample(attack)
 let src=audio.createBufferSource(),pan=audio.createPanner(),gain=audio.createGain()
 src.buffer=infectedSamples[key];src.playbackRate.value=.79+z.body*.094+Math.random()*.08
 let dx=z.u-x,dy=z.v-y
 pan.refDistance=1.8;pan.rolloffFactor=.75
 pan.setPosition(dy*cos(a)-dx*sin(a),0,-dx*cos(a)-dy*sin(a))
 gain.gain.value=(attack?.34:.17)*(pref.horror?.95:.54)*(watcher.clear(z.u,z.v,x,y)?1:.32)
 src.connect(gain);gain.connect(pan);pan.connect(master);src.start()
 z.vocal=.65
}
function horn(u,v,intense=0){
 if(!master)return
 let p=sin(Math.atan2(v-y,u-x)-a),level=intense?.063:.029
 for(let hz of [349,440])for(let i=0;i<(intense?3:2);i++){
  let o=audio.createOscillator(),gain=audio.createGain(),pan=audio.createStereoPanner?audio.createStereoPanner():audio.createGain()
  let t=audio.currentTime+i*(intense?.56:.34),duration=i===1?.38:.19
  if(pan.pan)pan.pan.value=p*.87
  o.type='triangle';o.frequency.value=hz*(intense?1.4:1)
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(level,t+.025)
  gain.gain.setValueAtTime(level*.74,t+duration-.04);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(gain);gain.connect(pan);pan.connect(master);o.start(t);o.stop(t+duration+.006)
 }
}
function streetAudio(dt){
 if(!master||during('hush'))return
 cityChime-=dt;embers-=dt
 if(cityChime<0){
  cityChime=4+7*Math.random()
  if(streetDanger<=0){
   let n=Math.random()
   if(n<.46)horn(16.5,16.5)
   else if(n<.75){spatial(133,.91,.24,10,15);spatial(2530,.51,.28,10,15,true)}
   else{sound(472,1.8,.031,694,-.8);sound(120,1.27,.067,32,.51,true)}
  }
 }
 if(embers<=0){
  embers=.16+Math.random()*.27
  let fire=fires.find(([u,v])=>hypot(x-u,y-v)<5)
  if(fire)spatial(1220+Math.random()*1600,.21,.081,fire[0],fire[1],true)
 }
}
function wakeWash(s,drift){
 let strength=s.v/9
 s.wash=.39-.18*strength
 sound(440+strength*600,.8,.044+.092*strength,122,drift,true)
 if(strength>.04){
  let side=sin(8*s.t)>0?1:-1
  sound(1870+Math.random()*1300,.36,.087*strength,270,side*.87,true)
  sound(84+Math.random()*43,.28,.071*strength,48,-side*.45)
  sound(57+s.v*5,.5,.037,70+s.v*4)
 }
}
