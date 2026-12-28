function hand(b,x,y,s,dir){
 b.save();b.translate(x,y);b.scale(s*dir,s)
 path(b,'#293e3c',-.36,.55,.48,.35,1.4,2,-.22,2)
 oval(b,'#975c39',0,0,.52,.77,-.28);oval(b,'#d19968',-.39,-.44,.21,.64,.55)
 for(let j=0;j<3;j++)oval(b,'#b37550',.24,.22-j*.28,.32,.13,-.2)
 b.restore()
}
const paper=$('paper'),brush=paper.getContext('2d')
function drawMap(k=1,zoom=0){
 let b=brush,w=paper.width,h=paper.height,p=mode=='chart'&&db.run&&!rescue&&!P.practice?db.run:P
 b.clearRect(0,0,w,h);rect(b,'#03141b99',0,0,w,h)
 let scale=min(w/1040,h/594)*(.88+.12*k)
 b.save();b.translate(w/2,h*(.5+.65*(1-k)));b.scale(scale,scale)
 b.save();b.scale(max(.02,k),1);b.translate(-470,-260)
 b.drawImage(parchment,0,0);if(localSheet)localMap(b);else{
 label(b,'T H E   S H O A L S',470,54,22,'#67371f')
 let pts=[[100,345],[222,205],[299,365],[390,230],[462,110],[540,280],[610,409],[725,295],[670,124],[831,166]]
 b.strokeStyle='#733a26';b.lineWidth=4;b.setLineDash([7,6]);b.beginPath();for(let [u,v] of pts)b.lineTo(u,v);b.stroke();b.setLineDash([])
 pts.forEach(([u,v],i)=>{
 b.fillStyle=i<=p.unlocked?'#787a43':'#ad925d';b.beginPath()
 for(let j=0;j<44;j++){let t=j*pi/22,d=32+sin(t*5+i)*7+sin(t*11)*4;b.lineTo(u+cos(t)*d*1.28,v+sin(t)*d)}b.closePath();b.fill();b.stroke()
 label(b,i==9?'×':i==p.i?'@':i<=p.unlocked?String(i+1):'?',u,v+9,i==9?50:25,i==9?'#9f301e':'#412a19')
 if(i<9){let [ex,ey]=pts[i+1];b.save();b.translate((u+ex)/2,(v+ey)/2);b.rotate(Math.atan2(ey-v,ex-u));path(b,'#843b1f',9,0,-6,6,-6,-6);b.restore()}if(p.worlds[i]?.chart||p.worlds[i]?.stranger)label(b,'*',u-40,v-20,29,'#8e2417')
 if(p.worlds[i]?.trace)badge(b,u+34,v-24,12,inks[2],p.worlds[i].relicPage||p.worlds[i].negative?'★':p.worlds[i].imprint?'✓':'?')
 if(i<=p.unlocked||i==9)label(b,islands[i][0],u,v+58,15,'#442715')
 })
 label(b,'N',116,78,18,'#55351b');label(b,'✥',116,149,84,'#61361d');label(b,'×',820,392,41,'#963621')
 label(b,'@  current shore    ·    *  cache to the northwest    ·    ×  vault    ·    ✓  rubbing    ·    ★  record',469,486,17,'#51301b')
 }b.restore();hand(b,-463*k,179,62,-1);hand(b,463*k,179,62,1);b.restore()
}
let backMap,last=performance.now(),nextFrame=0,uiClock=0,elapsed=0
$('flip').onclick=flipChart
function chart(back){localSheet=back===play;$('flip').hidden=!localSheet;$('flip').textContent='All islands';backMap=back;active=false;release();$('menu').hidden=$('hud').hidden=true;paper.hidden=false;mode='chart';elapsed=0;sound(890,.4,.1,40,0,true)}
function cinema(name){
 mode=name;active=false;elapsed=0;$('menu').hidden=$('hud').hidden=true;paper.hidden=false
 if(name=='intro'){sound(80,2,.22,145);sound(250,2,.09,48)}
}
paper.onclick=e=>{unlock();if(mode=='chart'){if(chartSelect(e))return;$('flip').hidden=true;backMap()}else if(mode=='launch')home();else if(mode=='intro')arrive();else if(mode==='sequence')endShot()}
function arrive(){db.watched=true;save();huntIn=28;play();note('Iri’s skiff is locked. Search her diary for a clue to the boat key.',6)}
function sequenceFrame(){
 let t=elapsed,w=paper.width,h=paper.height,b=brush
 if(mode=='chart'){if(t<.6)drawMap(min(1,t*2.9));return}
 b.clearRect(0,0,w,h);landscape(t)
 if(mode=='launch'){
 rect(b,'rgba(4,12,17,'+max(.51,1-t*.6)+')',0,0,w,h);b.globalAlpha=min(1,t*1.4)
 label(b,brand.mark,w/2,h*.4,60+12*sin(t),'#efc784');label(b,brand.title,w/2,h*.6,h*.15)
 label(b,'T A P   F O R   S O U N D',w/2,h*.84,15);b.globalAlpha=1
 if(t>2.8)home()
 }else{
 if(t<3.8)drawMap(min(1,t*.86))
 else{rect(b,'rgba(3,16,28,'+min(.54,(t-3.8)*.16)+')',0,0,w,h);b.drawImage(sprites.boat,w*(.05+(t-3.8)*.082),h*.62,w*.31,h*.28)}
 if(t>7){render();rect(b,'rgba(2,13,19,'+max(0,8-t)+')',0,0,w,h)}
 label(b,t<3.8?'Iri sent me her treasure map.':t<7?'Then she vanished. Only her skiff remains.':'Forgotten Island',w/2,h*.96,18)
 label(b,'Skip  ›',w*.94,32,18);if(t>8.2)arrive()
 }
}
function frame(now){
 requestAnimationFrame(frame)
 const period=1000/(active||mode==='sea'?pref.fps:24)
 if(now+.75<nextFrame)return
 // Anchor to the previous deadline so a 24/30 cap works on 60/90/120 Hz.
 nextFrame=(nextFrame&&now-nextFrame<period*.8?nextFrame:now)+period
 let dt=limit((now-last)/1000,0,.095);last=now;elapsed+=dt
 if(active){let start=performance.now();pacing.prepare();while(dt>.0001&&active){let step=min(.025,dt);update(step);dt-=step}
 render();if(now>uiClock){hud();uiClock=now+95}
 if(active)pacing.tick(now,performance.now()-start)}
 else if(['launch','intro','chart'].includes(mode))sequenceFrame()
 else if(mode==='sequence')cutFrame();else if(mode==='sea')pilot(dt);else if(mode=='outfit')coast.draw();else if(mode=='home')landscape(elapsed)
}
document.title=brand.title
// Android can evaluate the inline document before its first nonzero surface.
function startWhenReady(){
 if(innerWidth<2||innerHeight<2){requestAnimationFrame(startWhenReady);return}
 hydrate(fresh());layout();cinema('launch')
 last=performance.now();requestAnimationFrame(frame)
 onresize=()=>{
  if(innerWidth<2||innerHeight<2)return
  release();resize()
  if(!active&&!['home','launch','intro','chart','sequence','sea'].includes(mode))render()
  if(mode==='chart')drawMap()
 }
}
startWhenReady()
