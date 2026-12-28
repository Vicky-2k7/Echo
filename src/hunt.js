// Body weight stays on the support leg through each foot plant.
const motion={turn:0,crouch:0,lean:0,land:0,roll:0,previous:0,airborne:false,
 reset(){this.previous=a;this.turn=this.crouch=this.lean=this.land=this.roll=0;this.airborne=false},
 advance(dt){
 const wrap=Math.atan2(sin(a-this.previous),cos(a-this.previous))
 this.previous=a
 const blend=1-Math.exp(-dt*10)
 this.turn+=(limit(wrap/max(.001,dt)*.085,-.44,.44)-this.turn)*blend
 this.crouch+=((low?1:0)-this.crouch)*(1-Math.exp(-dt*9))
 this.lean+=(limit(forward,-1,1)*min(1,pace/4.8)-this.lean)*blend
 this.roll+=(side*min(1,pace/2.8)-this.roll)*blend
 this.land*=Math.exp(-dt*9)
 if(this.airborne&&air<=0){this.land=1;footstep(terrain(x,y));buzz(12)}
 this.airborne=air>0
 }}
function chase(dt){
 let q=[[floor(x),floor(y)]],next={},gx=floor(g[0]),gy=floor(g[1])
 next[q[0]]=null
 for(let i=0;i<q.length;i++){let [u,v]=q[i];if(u==gx&&v==gy)break
 for(let k of [[u+1,v],[u-1,v],[u,v+1],[u,v-1]])if(!(k in next)&&!wall(...k)){q.push(k);next[k]=q[i]}}
 let cell=next[[gx,gy]],tx=cell?cell[0]+.5:x,ty=cell?cell[1]+.5:y
 let ratio=min(1,dt*(1.7+P.i*.095+(rescue?.carry?.45:0))/max(.001,hypot(tx-g[0],ty-g[1])))
 g[0]+=(tx-g[0])*ratio;g[1]+=(ty-g[1])*ratio
}
let stridePhase=0,stepIndex=0
let beat=0,foot=0,eventIn=5,huntIn=22,hurt=0,auto=0
function day(){return .5+.5*sin(P.time*pi/120)}
function rain(){return sin((P.time+P.seed)/16)>.47}
function damage(d,why){
 if(hurt>0)return
 P.health-=d;harmScene(why);hurt=1.8;P.injury=limit(P.injury+1,0,2);sound(165,.4,.26,32);buzz(80)
 if(P.health<=0)die(why);else note('Injured • use a bandage')
}
function update(dt){
 if(innerWidth<innerHeight)return pauseGame()
 easeLook(dt)
 P.time+=dt;impacts.tick(dt);let below=P.layer===3;if(!below)directEvents(dt);stun-=dt;grace-=dt;cool-=dt;gesture-=dt;ttl-=dt;hurt-=dt;blink-=dt;eventIn-=dt;panic-=dt;huntIn-=dt
 if(!below&&P.i<2&&eventIn<=0){eventIn=2+Math.random()*6;ambience()}
 if(P.i>=2){if(P.i===2)panic=0;huntIn=20}
 else if(!P.i&&huntIn<0&&grace<=0)watcher.wake()
 else if(huntIn<0&&grace<=0){huntIn=32+Math.random()*28-P.i;panic=9+P.i+Math.random()*6;note('Something is moving…');sound(90,1,.18,34)}
 if(!below)haunt(dt);if(!active)return

 let surface=terrain(x,y),wet=surface=='water'
 let sprint=forward>.76&&pref.sprint&&P.stamina>5&&!low&&!wet
 let speed=(low?1.45:wet?1.95:sprint?5.45:3.05)*(1-P.injury*.13)*(rescue?.carry?.81:1)
 let dx=(forward*cos(a)-side*sin(a))*dt*speed,dy=(forward*sin(a)+side*cos(a))*dt*speed
 let clear=(u,v)=>(!furnished(u,v)||furnished(x,y))&&[-.17,.17].every(i=>[-.17,.17].every(j=>!wall(u+i,v+j)))
 let oldX=x,oldY=y;if(clear(x+dx,y))x+=dx;if(clear(x,y+dy))y+=dy
 let travelled=hypot(x-oldX,y-oldY);walk+=travelled*3;pace+=(travelled/max(.001,dt)-pace)*min(1,dt*12)
 if(!P.i){
 stridePhase+=travelled*pi/(low?.31:pace>3.3?.69:.49)
 let step=floor(stridePhase/pi)
 if(step>stepIndex&&air<=0){footstep(surface);stepIndex=step}
 }
 if(P.i&&walk>foot){foot=walk+pi;footstep(surface)}
 tickInjury(dt);if(!active)return


 if(wet&&air>0)air=max(0,air-dt);P.stamina=limit(P.stamina+dt*(sprint?-12:wet&&pace>.4?-9:13),0,100)
 if(torch&&P.i!==3){P.battery=max(0,P.battery-dt*.46);if(!P.battery)torch=false}
 if(wet&&P.stamina<=0)P.health-=dt*6
 if(P.health<=0)return die('Exhaustion overtook you.')
 air=max(0,air-dt)
 motion.advance(dt)
 if(below)return quietRoom(dt)
 if(P.i>=3)return chapterTick(dt)
 if(grace<=0&&air<.045&&pits.some(([u,v])=>hypot(x-u,y-v)<.42))return die('You fell into a pit. Go around the dark circle with the rusty rim.')
 if(!P.i)watcher.tick(dt)
 else if(panic>0&&grace<=0&&stun<=0&&!(low&&hypot(g[0]-x,g[1]-y)>4))chase(dt)
 let d=hypot(g[0]-x,g[1]-y)
 if(P.i)detection(panic>0&&grace<=0&&stun<=0&&d<(low&&!torch?2.2:7)&&watcher.clear(...g,x,y))
 wardenBreath(dt,d)
 if(panic>0&&(P.i||watcher.clear(...g,x,y))&&d<.6&&stun<=0&&grace<=0){
  if(pref.horror==2||P.injury>=2)return die('The Warden took you.')
  damage(pref.horror?38:21,'The Warden took you.');grace=3;stun=3
  if(!active)return
 }
 beat-=dt
 if(beat<0&&(streetDanger>0||P.health<40||panic>0&&d<9||P.stamina<20)){beat=streetDanger>0?.41:.44+min(.6,d*.06);sound(69,.23,.19,39,sin(Math.atan2(g[1]-y,g[0]-x)-a));if(P.stamina<20)sound(720,.6,.12,40,0,true)}
 auto+=dt;if(auto>5){auto=0;save()}
}
