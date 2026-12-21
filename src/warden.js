// Shared perception and navigation for the Forgotten Island.
const watcher=(()=>{
 const route=new Int16Array(29*25),queue=new Int16Array(route.length)
 let grid=null,destination=-1,cacheUntil=0,mode='quiet',aim=null,remember=0,breath=0,lure=null,watchClock=0,builds=0,angle=0
 const cell=(u,v)=>floor(v)*29+floor(u)
 function clear(u,v,q,r){
  let n=Math.ceil(12*hypot(q-u,r-v))
  for(let j=1;j<=n;j++)if(wall(u+(q-u)*j/n,v+(r-v)*j/n))return false
  return true
 }
 function reset(){grid=null;mode='quiet';lure=aim=null;remember=0;cacheUntil=0;breath=0;destination=-1}
 function navigate(u,v,dt,speed){
  if(wall(u,v))return
  let target=cell(u,v),here=cell(...g)
  if(grid!==maze||destination!==target&&watchClock>=cacheUntil){
   grid=maze;destination=target;cacheUntil=watchClock+.13;builds++
   route.fill(-1);route[target]=target;queue[0]=target
   let end=1
   for(let j=0;j<end;j++){
    let c=queue[j]
    for(let k=0;k<4;k++){
     let m=c+(k===0?1:k===1?-1:k===2?29:-29)
     if(route[m]===-1&&!wall(m%29,floor(m/29))){route[m]=c;queue[end++]=m}
    }
   }
  }
  if(here!==target&&!clear(...g,u,v)){
   let next=route[here];if(next<0)return
   u=next%29+.5;v=floor(next/29)+.5
  }
  let dx=u-g[0],dy=v-g[1],len=hypot(dx,dy)
  if(len<.045)return
  let ratio=min(1,dt*speed/len)
  if(!wall(g[0]+dx*ratio,g[1]+dy*ratio)){g[0]+=dx*ratio;g[1]+=dy*ratio}
  let diff=Math.atan2(dy,dx)-angle
  angle+=Math.atan2(sin(diff),cos(diff))*min(1,dt*7)
 }
 function scatter(){
  if(!active||P.i||panic<=0||lure||!(P.stones>0))return
  let u=x,v=y
  for(let j=.1;j<=6.1;j+=.1){
   let q=x+cos(a)*j,r=y+sin(a)*j
   if(wall(q,r))break
   u=q;v=r
  }
  if(hypot(x-u,y-v)<1.2)return note('Aim toward open ground')
  P.stones--;lure={x,y,u,v,time:4.2};remember=0;aim=null
  spatial(920,.21,.6,u,v);spatial(2400,.28,.33,u,v,true);buzz(14);save()
  note('Stone thrown • move quietly',1.3)
 }
 function wake(bell=false){
  reset()
  let best=Infinity,spot=null
  for(let j=0;j<40;j++){
   let r=(j*.618+P.seed)*Math.PI*2,d=4.7+((j*17)%40)/10
   let u=floor(x+cos(r)*d)+.5,v=floor(y+sin(r)*d)+.5
   if(wall(u,v))continue
   let cost=Math.abs(d-6)+(clear(x,y,u,v)?3:0)
   if(cost<best){best=cost;spot=[u,v]}
  }
  if(spot)g=spot
  angle=Math.atan2(y-g[1],x-g[0]);mode='listen';aim=[x,y];remember=bell?6:3
  panic=bell?22:13+pref.horror*3;huntIn=panic+23+Math.random()*23
  spatial(114,1.6,.5,...g)
  note(bell?'The bells woke the keeper. Break sight and crouch.':'Footsteps • crouch or throw a stone',3)
 }
 function tick(dt){
  watchClock+=dt
  if(P.i)return
  if(panic<=0||grace>0||stun>0)detection(false)
  if(panic<=0){if(mode!=='quiet'){if(mode==='search'||mode==='decoy')award('Silent passage');reset()}return}
  if(lure){lure.time-=dt;if(lure.time<=0)lure=null}
  if(grace>0||stun>0)return
  let dist=hypot(g[0]-x,g[1]-y),visible=clear(...g,x,y)
  let line=visible&&dist<(torch?10:low?2.2:6.4)
  let heard=pace>(low?2.1:.7)&&dist<(pace>3.25?8:3.8)*(visible?1:.63)
  if(line&&(!lure||dist<1.6||torch)){
   mode='pursue';aim=[x,y];remember=3.2
  }else if(lure){
   mode='decoy';aim=[lure.u,lure.v];remember=1.2
  }else if(heard){
   mode='listen';aim=[x,y];remember=2.4
  }else if(remember>0){remember-=dt;mode='search'}
  else {mode='search';aim=null;panic=min(panic,2.4)}
  detection(mode==="pursue")
  if(aim)navigate(...aim,dt,(mode==='pursue'?2.35:mode==='decoy'?2.5:1.38)*(.86+.14*pref.horror))
  breath-=dt
  if(breath<=0){spatial(mode==='pursue'?155:96,.42,.28,...g);spatial(605,.58,.2,...g,true);breath=mode==='pursue'?.48:1.17}
 }
 function status(){
  if(stun>0)return 'STUNNED'
  if(grace>0)return 'WARD'
  return ({pursue:'⚠',listen:'HEARD',search:'SEARCHING',decoy:'DISTRACTED'})[mode]||'LISTEN'
 }
 return {clear,reset,scatter,tick,wake,status,get angle(){return angle},get lure(){return lure},get builds(){return builds}}
})()
