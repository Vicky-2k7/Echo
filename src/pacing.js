// Adjust pixel count at a frame boundary. Simulation, touch coordinates, DOM and
// the high-resolution field journal never use the internal render scale.
const pacing=(()=>{
 let pending=false,quality=-1,goal=0,scale=1,count=0,clock=0,sum=0,over=0,under=0
 let lastWidth=0,lastHeight=0,rate=0,node
 function reset(){
  count=sum=over=under=clock=0
 }
 function width(){
  if(quality!==pref.quality||goal!==pref.fps||!pref.adaptive||
     innerWidth!==lastWidth||innerHeight!==lastHeight){
   scale=1;quality=pref.quality;goal=pref.fps
   lastWidth=innerWidth;lastHeight=innerHeight;reset()
  }
  let native=Math.round(innerWidth*(devicePixelRatio||1))
  let cap=min([480,720,980,1500][quality],native,Math.round(Math.sqrt(1260000*innerWidth/max(1,innerHeight))))
  return max(1,Math.round(cap*scale))
 }
 function tick(now,ms){
  if(!node)node=$('meter')
  node.hidden=!pref.stats
  if(!clock||now-clock>2500){reset();clock=now;return}
  count++;sum+=ms
  if(now-clock<820)return
  let spent=sum/count
  rate=count*1000/(now-clock)
  if(pref.stats)node.textContent=rate.toFixed(0)+' fps · '+spent.toFixed(1)+' ms · '+W+'×'+H+' · '+coast.mode()
  count=sum=0;clock=now
  if(!pref.adaptive)return
  const budget=1000/goal
  // Hysteresis avoids chasing one missed frame, a GC or a room load.
  let heavy=spent>budget*.93||rate<goal*.83
  over=heavy?over+1:0
  under=!heavy&&spent<budget*.59&&rate>=goal*.91?under+1:0
  let lo=[.78,.64,.54,.51][quality],next=scale
  if(over>=2)next=max(lo,scale-(spent>budget*1.35?.18:.09))
  if(under>=5)next=min(1,scale+.075)
  if(abs(next-scale)>.01){scale=next;over=under=0;pending=true}
 }
 // Clearing a canvas after drawing it causes a black refresh on a scale change.
 function prepare(){if(pending){pending=false;resize()}}
 return {tick,width,reset,prepare,scale:()=>scale,rate:()=>rate}
})()
