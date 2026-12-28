let lastPickup=null
let stains=[],trail=0,ouchBuffer,ambientTick=0,playerBreath=0
const bite=[{id:'glass',u:14.76,v:13.1,label:'Clear sharp glass',kind:'hazard'},{id:'wire',u:10.4,v:9.45,label:'Move rusty wire',kind:'hazard'}]
function prepareVoice(){
 if(ouchBuffer||!audio)return
 const raw=atob('__OUCH__')
 let buffer=audio.createBuffer(1,raw.length/2,22050),v=buffer.getChannelData(0)
 for(let j=0;j<v.length;j++)v[j]=((raw.charCodeAt(2*j)+256*raw.charCodeAt(2*j+1))<<16>>16)/32768
 ouchBuffer=buffer
}
function ouch(){
 if(!master)return
 prepareVoice();let s=audio.createBufferSource();s.buffer=ouchBuffer;s.playbackRate.value=.96+Math.random()*.08;s.connect(master);s.start()
}
function harmScene(why){
 ouch();if(P.i){P.bleed=0;return}
 P.wound=why.includes("cut")?"foot":"arm";P.bleed=18;stains.push([x,y,1.6]);trail=0
}
function tickInjury(dt){
 soundscape(dt)
 if(P.i){P.bleed=0;return}
 if(!P.layer)for(let b of bite)if(!S[b.id]&&hypot(x-b.u,y-b.v)<.32&&air<.08&&hurt<=0){
  impacts.fracture(b.u,b.v,.09,b.id);S[b.id]=true;things=things.filter(t=>t.id!==b.id)
  spatial(3450,.28,.38,b.u,b.v,true);damage(12,'An untreated cut stopped you.');note('Ouch!  •  Cut foot   /   Bag → Bandage',4);save();break
 }
 if(P.bleed>0){
 P.bleed=max(0,P.bleed-dt);P.health-=dt*.34;trail-=dt
 if(trail<=0&&pace>.5){stains.push([x,y,.45+Math.random()*.4]);if(stains.length>25)stains.shift();trail=.45}
 }
 playerBreath-=dt;ambientTick-=dt
 if(playerBreath<=0&&pace>3){sound(660,.54,.088,70,0,true);playerBreath=1.05}
 if(ambientTick<=0){
 ambientTick=1.9+Math.random()*2.6
 if(inside()){
 let r=Math.random()
 if(r<.4){spatial(99,.3,.29,10,10);setTimeout(()=>spatial(122,.22,.32,10,10),305)}
 else if(r<.8)spatial(1850,1.42,.17,17,9,true)
 else spatial(218,.62,.15,14,7)
 }else{
 spatial(780,1.85,.34,14,23,true)
 if(Math.random()<.55)spatial(2400,.21,.1,18,17)
 }
 }
}
