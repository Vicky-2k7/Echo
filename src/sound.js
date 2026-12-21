let audio,master,wind,noiseBuffer
function unlock(){
 try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.connect(audio.destination)
 noiseBuffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);let b=noiseBuffer.getChannelData(0);for(let j=0;j<b.length;j++)b[j]=Math.random()*2-1
 let n=audio.createBufferSource(),f=audio.createBiquadFilter();n.buffer=noiseBuffer;n.loop=true;f.frequency.value=420;wind=audio.createGain();n.connect(f);f.connect(wind);wind.connect(master);wind.gain.value=.05;n.start();initSoundscape()
 }master.gain.value=pref.volume/100;audio.resume()}catch{}
}
function sound(hz,dur=.25,vol=.1,end=40,pan=0,rustle=false){
 if(!master)return
 let o=rustle?audio.createBufferSource():audio.createOscillator(),v=audio.createGain(),n=audio.currentTime,filter=audio.createBiquadFilter()
 if(rustle){o.buffer=noiseBuffer;filter.frequency.value=hz}else{o.frequency.setValueAtTime(hz,n);o.frequency.exponentialRampToValueAtTime(end,n+dur);filter.frequency.value=3800}
 v.gain.setValueAtTime(vol,n);v.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(filter);filter.connect(v)
 if(audio.createStereoPanner){let p=audio.createStereoPanner();p.pan.value=limit(pan,-1,1);v.connect(p);p.connect(master)}else v.connect(master)
 o.start();o.stop(n+dur)
}
function footstep(surface){
 if(!P.i&&master){
 let side=stepIndex%2?1:-1
 sound(1260+Math.random()*1050,.114,.057,70,side*.27,true)
 if(surface=='wood')sound(178+Math.random()*26,.156,.073,88,side*.25)
 if(P.injury&&side<0)sound(630,.31,.18,100,-.28,true)
 }
 let n={wood:170,stone:390,water:1400,mud:305,sand:780,grass:1800}[surface]
 sound(n,.23,.21,40,0,true);sound(surface=='wood'?125:74,.12,.07)
 if(surface=='wood'&&Math.random()<.25)sound(370,.46,.032,210)
}
function ambience(){if(wind)wind.gain.value=(inside()?.024:rain()?.14:.08)+sin(P.time*1.4)*.014
 let r=Math.random(),pan=sin(P.time)
 if(rain()&&r<.24){sound(105,1.5,.2,24,pan);if(pref.flash)blink=.18}
 else if(inside()&&r<.4){sound(102,.25,.23,49,pan);setTimeout(()=>sound(117,.2,.14,63,pan),380)}
 else if(r<.65)sound(inside()?1500:4100,.8,.085,60,pan,true)
 else if(r<.9)sound(inside()?270:2880,.18,.032,inside()?93:3520,pan)
}
function spatial(hz,len,level,u,v,noise=false){
 if(!master)return
 let pan=audio.createPanner(),dx=u-x,dy=v-y,d=dx*cos(a)+dy*sin(a)
 pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=2;pan.rolloffFactor=.73
 pan.setPosition(-dx*sin(a)+dy*cos(a),.15,-d)
 let s=noise?audio.createBufferSource():audio.createOscillator(),filter=audio.createBiquadFilter(),amp=audio.createGain(),t=audio.currentTime
 if(noise)s.buffer=noiseBuffer
 else{s.frequency.value=hz;s.frequency.exponentialRampToValueAtTime(hz*.62,t+len)}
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
 let {amp,p}=coastLayers[j];amp.gain.setTargetAtTime(active&&P.i===0?volumes[j]:0,t,.29)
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
