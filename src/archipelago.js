// Geometry generated locally. All coordinates are in the same grid as collision.
function chapterMeshes({box,tube,tri,quad,ellipse,rand,explorer,glowWorld}){
 const oak=0x563527,pine=0x332521,bronze=0xbf8141,slate=0x424553,gold=0xffce6a,bone=0xc5b496
 const rod=(p,q,r=.03,c=oak,m=1)=>tube(p,q,r,r,c,5,m)
 function evergreen(u,v,h){
  let lean=(rand()-.5)*h*.15
  tube([u,v,0],[u+lean,v,h],.08,.025,0x382c28,5)
  for(let i=0;i<4;i++){
   let height=h*(.24+.16*i),w=(.19-i*.026)*h
   for(let j=0;j<7;j++){
    let r=j*.898+i,at=b=>[u+w*cos(b)+lean*.6,v+w*sin(b),height+rand()*.24]
    tri(at(r),at(r+.95),[u+lean,v,height+.41*h],P.i===6?0x202337:[0x223b31,0x2d4433,0x39543d,0x47583a][i],.86+rand()*.3)
   }
  }
 }
 function cottage(b){
  const {u,v,c,d,w,h,type}=b,X=c+.5,Y=d+.5,temple=type==='temple',tent=type==='tent',eave=temple?2.65:1.84
  const paint=temple?0x9c3826:type==='red'||type==='darkroom'?0xa44931:type==='blue'?0x3a6879:tent?0x9a804d:0x97785b
  let span=(w-1)/2,G=temple?1.5:.5
  for(let k of [-1,1]){
   let a=X+k*span
   box(a,v+h/2,0,.95,h,eave,paint)
   box(a,v+h/2,0,1.01,h+.03,.23,slate)
   for(let z=.27;z<eave;z+=.23)box(a,v+h/2,z,1.002,h+.04,.021,pine)
   // The outer lane has a boarded side window and a patched stone foundation.
   let sx=a+.512*k,sy=v+2.73
   box(sx,sy,.65,.026,1.28,.77,0x211f26)
   for(let j of [-1,1]){
    box(sx+.036*k,sy+j*.645,.58,.098,.09,.89,oak)
    box(sx+.036*k,sy,1+j*.408,.11,1.47,.087,pine)
    for(let l of [0,1])box(sx+.046*k,sy+j*(.13+l*.29),.68,.052,.17,.63,0xf29746,0,.87+.19*j)
   }
   for(let z of [.76,1.16])rod([sx+k*.086,sy-.72,z],[sx+k*.095,sy+.68,z+.19],.066,oak)
   for(let j=0;j<8;j++)box(sx,sy-2.33+.74*j,.01,.064,.705,.14+.12*rand(),isle.stone)
   // Open panes beside the door with plaster above and below the sill.
   let width=span-G-.48,centre=X+k*(G+width*.5)
   box(centre,Y,0,width,.96,.64,paint)
   box(centre,Y,1.32,width,.96,eave-1.32,paint)
   for(let s of [-1,1]){
    let a=centre+s*(width+.96)/4
    box(a,Y,.635,(width-.96)/2,.96,.69,paint)
    box(centre+s*.5,Y,.57,.07,1.11,.84,oak)
    box(centre+s*.484,Y+.49,.62,.047,.068,.74,bronze)
   }
   for(let z of [.59,1.33])box(centre,Y,z,1.2,1.16,.062,pine)
   box(centre,Y+.39,.64,.028,.07,.72,pine)
   box(centre,Y+.39,.98,1,.07,.035,pine)
   for(let i=0;i<8;i++){
    let a=centre+(rand()-.5)*.81
    tri([a,Y+.34,.65],[a+.11,Y+.34,.65],[a+.03,Y+.34,.66+.19*rand()],0x9cb2ab)
   }
   for(let z=.1;z<1.8;z+=.162)if(z<.61||z>1.36)box(centre,Y+.49,z,width,.03,.014,oak)
   box(X+k*(G+.062),Y,0,.119,1.04,eave,pine)
   box(X+k*(span+.26),Y,0,.165,1.04,eave,oak)
   if(!tent)rod([X+k*(span+.2),Y+.54,.14],[X+k*(span-.44),Y+.54,1.41],.053,oak)
   if(temple){
    let a=X+k*2.05
    tube([a,Y+1,0],[a,Y+1,eave],.15,.12,0x923526,9)
    for(let z of [.05,.34,2.16,2.4])box(a,Y+1,z,.4,.4,.1,bronze)
   }
  }
  box(X,v+.5,0,w,.98,eave,paint)
  box(X,Y,eave-.24,2*G,1,.26,oak)
  box(X,Y+.56,eave-.22,w+.3,.09,.15,pine)
  box(X,v+h/2,eave,w,h,.06,oak)
  for(let j=0;j<24;j++)box(X,v+1+j*(h-2)/24,.004,w-2,(h-2)/24-.009,.021,oak,0,.8+rand()*.33)
  // Shingled gables with chipped eaves and projecting beams.
  for(let tier=0;tier<(temple?2:1);tier++){
   let width=w*.5+.38-tier*.85,Z=eave+tier*.84,rise=temple?1.18:1.04,front=d+(temple?2.1:1.34)
   for(let k of [-1,1]){
    let p=(r,s)=>[X+k*r*width,s,Z+rise*(1-r)+(temple?.25*r**6:0)]
    for(let j=0;j<9;j++){
     let r=j/9,t=r+.124
     quad(p(r,v-.2),p(t,v-.2),p(t,front),p(r,front),tent?0x706846:slate,.86+rand()*.24)
     rod(p(t,v-.2),p(t,front),.035,tent?oak:0x30323a)
    }
    rod(p(0,front),p(1.04,front),.072,temple?bronze:oak)
    tri(p(0,d+.96),p(0,d+.96).map((t,i)=>i===2?Z-.01:t),p(1,d+.96),paint)
    for(let j=0;j<9;j++)rod(p(.05+j*.11,front-.2),p(.05+j*.11,front+.03),.04,oak)
   }
   rod([X,v-.24,Z+rise],[X,front+.15,Z+rise],.087,temple?bronze:pine)
  }
  if(temple){
   for(let i=0;i<3;i++)box(X,Y+1.3-.36*i,.025*i,3.7-i*.2,.38,.04,0x776759)
   tube([X,Y+.84,1.7],[X,Y+.84,2.18],.28,.13,bronze,12)
   rod([X,Y+.84,1.39],[X,Y+.84,2.4],.024,pine)
   return
  }
  if(!tent){box(X-2,v+2,1.92,.53,.64,1.42,0x704238);box(X-2,v+2,3.33,.6,.7,.09,slate)}
  // Bedding, family shrine, picture frames and crockery.
  let l=u+1.55
  box(l,v+2.4,.02,.92,1.96,.31,oak)
  box(l,v+2.4,.34,.9,1.91,.07,0xb2a187)
  box(l,v+1.72,.41,.68,.42,.11,0xd5bc91,.04)
  for(let j=0;j<8;j++)box(l,v+2.12+.16*j,.408,.935,.16,.05,j%3?paint:bone)
  for(let j=0;j<3;j++){
   let i=X+(j-1)*.7
   box(i,v+1.02,.82,.49,.08,.56,pine)
   box(i,v+1.076,.87,.42,.035,.46,bone)
   tube([i,v+1.105,.9],[i,v+1.11,1.21],.13,.055,oak,6)
  }
  box(X+1.23,v+1.34,0,1.6,.61,.58,oak)
  for(let j=0;j<4;j++)tube([X+1.08+j*.22,v+1.45,.58],[X+1.08+j*.22,v+1.45,.72],.07,.098,j%2?bone:0x7f4431)
  for(let j=0;j<17;j++){
   let a=X+(rand()-.5)*3.8,q=v+1+rand()*3.64
   tri([a,q,.032],[a+.15,q,.033],[a+.17,q+.055,.036],j%3?pine:bone)
  }
 }
 function drystone(u,v,w,h,type){
  if(type==='pine'||type==='hedge'){
   box(u+w/2,v+h/2,0,w,h,type==='hedge'?.67:1.31,0x293828)
   for(let i=0;i<w;i++)for(let j=0;j<h;j++){
    if(type==='pine')evergreen(u+i+.5,v+j+.5,3+rand()*2)
    else tube([u+i+.5,v+j+.5,.32],[u+i+.5,v+j+.5,.97],.69,.36,0x425937,7)
   }
  }else if(type==='column'&&P.i===9){
   // Organ pipes, fanned out in groups, form the walls of Mara’s acoustic vault.
   box(u+w/2,v+h/2,0,w,h,.31,0x41363b)
   for(let i=0;i<w*3;i++)for(let j=0;j<h;j++){
    let a=u+.2+i*.33,b=v+j+.53,z=.8+3.5*(.55+.45*cos((i-4)*.65+j*.39))
    tube([a,b,.31],[a,b,z],.157,.11,0x82553a,7)
    tube([a,b,z-.14],[a,b,z+.07],.118,.159,bronze,7)
    ellipse(a,b,z+.08,.109,.109,pine)
    tube([a,b,.53],[a,b,.62],.171,.167,bronze,6)
   }
  }else if(type==='column'){
   box(u+w/2,v+h/2,0,w,h,.42,isle.stone)
   for(let a of [-1,1])for(let b of [-1,1]){
    let p=u+w/2+a*(w*.5-.47),q=v+h/2+b*(h*.5-.47),H=rand()<.3?1.4:3.36
    tube([p,q,.42],[p,q,H],.4,.32,isle.stone,10)
    for(let z of [.46,.63,H-.18,H])box(p,q,z,.85,.85,.12,z===.63?bronze:isle.stone)
   }
  }else if(type==='cargo'){
   box(u+w/2,v+h/2,0,w,h,1.31,0x634c32)
   for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let r of [-.39,.39])box(u+i+.5+r,v+j+.5,0,.06,1.016,1.35,0x343636)
  }else{
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    let H=(P.i===4?2.6:1.1)+rand()*(P.i===4?2.3:.8),a=u+i+.5,b=v+j+.5
    tube([a,b,-.1],[a-.06,b,H*.56],.73,.62,isle.stone,7,.84+rand()*.27)
    tube([a-.06,b,H*.56],[a+.05,b,H],.63,.34,isle.stone,7,.93+rand()*.27)
    if(P.i===4)tube([a+.05,b,H],[a+.05,b,H+.48],.37,.04,0xbbbccd,7)
   }
  }
 }
 function village(){
  for(let k of [-1,1]){
   let a=14.5+k*1.02
   box(a,21.5,0,.35,.55,2.23,0x643526)
   for(let z of [.02,1.79,2.17])box(a,21.5,z,.52,.68,.13,bronze)
   for(let i=0;i<12;i++){
    let p=14.5+k*(1.8+i)
    for(let j=0;j<5;j++)box(p+k*(j%2)*.18,21.5,.229*j,.973,.648+.062*rand(),.222,slate,0,.79+.28*rand())
    box(p,21.5,1.14,1,.84,.076,0x405033)
    if(i%3!==0)evergreen(p,22.3,2.4+rand()*1.9)
   }
   rod([14.5+.61*k,12.5,.06],[14.5+.61*k,12.5,1.69],.063,oak)
  }
  box(14.5,21.5,1.85,3.21,.21,.15,oak);box(14.5,21.5,2.23,3.59,.74,.14,pine)
  rod([13.78,12.5,1.61],[15.22,12.5,1.61],.08,oak);rod([14.5,12.5,1.61],[14.5,12.5,1.26],.012,bone)
  tube([14.5,12.5,1.04],[14.5,12.5,1.28],.11,.16,oak,9)
  for(let j=0;j<3;j++)for(let i=0;i<14;i++){
   let a=(i+j*.5)*pi/7
   box(14.5+.57*cos(a),12.5+.57*sin(a),.143*j,.19,.25,.137,0x716a61,a,.8+rand()*.4)
  }
  for(let i=0;i<13;i++){
   let a=20+i%4*1.68,b=2+floor(i/4)*1.24
   if(hypot(a-23.5,b-4.5)<.88)continue
   box(a,b,0,.42,.18,.67,0x635f57,.18*sin(i));box(a,b,.05,.57,.49,.12,slate)
   box(a,b+.1,.33,.055,.027,.22,pine);box(a,b+.1,.465,.18,.027,.035,pine)
  }
  for(let i=0;i<8;i++){
   let u=19.35+i
   box(u,18.3,.014,.56,3.83,.045,0x463328)
   for(let j=0;j<14;j++){
    let v=16.47+j*.274,z=.21+rand()*.42
    tri([u-.08,v,.06],[u+.04,v,.05],[u+.14,v+.1,z],0xa78e4d)
    tri([u,v,.06],[u,v+.08,.06],[u-.21,v,z*.95],0x998245)
   }
  }
 }
 function still(){
  let n=P.i
  for(let u=0;u<29;u+=2)for(let v=0;v<22;v+=2)quad([u,v,0],[u+2,v,0],[u+2,v+2,0],[u,v+2,0],isle.ground,.87+rand()*.19)
  quad([-10,22,-.05],[40,22,-.05],[40,53,-.05],[-10,53,-.05],0x315461)
  for(let j=0;j<10;j++)box(14.5,21.76+j*.18,-.07,1.68,.171,.09,oak)
  for(let i=0;i<55;i++){
   let u=i<28?i+.5:i%2?.16:28.75,v=i<28?.42:1.5+(i-28)*.76
   if([3,5,6].includes(n))evergreen(u,v,2.6+rand()*4.2)
   else tube([u,v,0],[u+.19,v,1.6+rand()*4],1.4,.04,isle.stone,6)
  }
  for(let route of sites.trails)for(let j=1;j<route.length;j++){
   let [u,v]=route[j-1],[a,b]=route[j],count=Math.ceil(hypot(a-u,b-v)*2.7)
   for(let k=0;k<count;k++)for(let z of [-1,1]){
    let dx=(a-u)/count,dy=(b-v)/count
    ellipse(u+dx*k+dy*z*.85+rand()*.17,v+dy*k-dx*z*.85+rand()*.17,.005+rand()*.004,.43,.39,n===3?0x87644e:0x97846c,.66+rand()*.33,7)
   }
  }
  for(let i=0;i<810;i++){
   let u=1+rand()*27,v=1+rand()*20
   if(wall(u,v)||underRoof(u,v))continue
   if(n===3||n===6||n===5)for(let k of [-1,1])tri([u,v,.002],[u+.067,v+.05,.003],[u+k*.12,v+.12,.06+rand()*.16],n===6?0x4f4864:0x796b39)
   else tri([u,v,.002],[u+.22,v,.003],[u-.08,v+.15,.045],0x403933)
  }
  for(let b of sites.homes)cottage(b)
  for(let b of sites.blocks)drystone(b.u,b.v,b.w,b.h,b.type)
  if(n===3)village()
  if(n===5)for(let k of [-1,1])rod([7.5+k,7,0],[7.5,7,4.4],.046,slate)
  if(n===8)for(let s of [-1,1])rod([14.5,3.5,.12],[14.5+9*s,5.5,.12],.026,bronze)
  if(n===9)for(let i=0;i<20;i++){
   let r=i*pi/20;rod([14.5+3*cos(r),3,3*sin(r)],[14.5+3*cos(r+.17),3,3*sin(r+.17)],.27,bronze)
  }
 }
 function entity(u,v,T,sil=false){
  let n=P.i,e=echo,angle=sil?Math.atan2(y-v,x-u):e.face,ink=0x211e28,blood=0xa43129
  let p=(a,b,z)=>[u+cos(angle)*a-sin(angle)*b,v+sin(angle)*a+cos(angle)*b,z],s=e.step
  ellipse(u,v,.031,.32,.28,0x242029)
  if(n===4){
   for(let i=-2;i<=2;i++){
    let h=.44+.054*cos(s+i),q=p(i*.155,0,h)
    tube(p(i*.155-.09,0,h),p(i*.155+.09,0,h),.176,.145,i===2?bone:0x604c48,8)
    for(let k of [-1,1]){
     let j=p(i*.18,.33*k,h+.07),f=p(.22*i+sin(s+i+2*k)*.19,.49*k,.03+.14*max(0,cos(s+i+2*k)))
     tube(q,j,.075,.04,bone);tube(j,f,.045,.011,ink)
    }
   }
   return
  }
  if(n===5||n===8){
   let z=1.12+.12*sin(T*4)
   if(n===5){
    box(u,v,z,.46,.32,.18,slate,angle)
    for(let a of [-1,1])for(let b of [-1,1]){
     let top=p(.32*a,.32*b,z+.13)
     rod(p(0,0,z+.1),top,.032,ink);box(...top,.47,.033,.025,0x807b70,T*18+a*b)
    }
    rod(p(.22,0,z+.07),p(.27,0,z+.07),.052,blood,3)
   }else{
    let L=p(.39,0,z),B=p(-.39,0,z-.15)
    for(let k of [-1,1]){let wing=p(-.08,.86*k,z+.33*sin(T*6))
     tri(B,L,wing,0x27303c);rod(L,wing,.021,0x90dbfa,2)
    }
    for(let i=0;i<7;i++)rod(p(-.35-i*.12,sin(T*5+i)*.18,z-.15-i*.07),p(-.47-i*.12,sin(T*5+i+1)*.18,z-.22-i*.07),.016,0xc5f7fe,1.6)
   }
   return
  }
  if(n===7){
   let r=e.clock*.93
   tube([u,v,0],[u,v,.91],.36,.16,bronze,7)
   for(let k=-2;k<=2;k++)box(u,v,.89+k*.086,.54,.54,.066,slate,r+.27*k)
   rod([u,v,.98],[u+.37*cos(r),v+.37*sin(r),.98],.079,gold,2)
   for(let k of [-1,1])rod([u,v,.98],[u+cos(r+k*.78)*5,v+sin(r+k*.78)*5,.07],.009,gold,1.8)
   return
  }
  // A tilted porcelain face, mourning veil, articulated wrists and torn hem.
  let shade=n===6?0x111323:n===9?0x412334:0x241a26,skin=n===6?0x535b73:0xd5c9a5
  let lift=.06*sin(T*2.4),Z=1.47+lift+(n===9?.24:0)
  let hip=p(0,0,Z-.69),neck=p(.15,0,Z-.29)
  tube(hip,neck,.127,.17,shade,10)
  for(let i=0;i<24;i++){
   let pleat=j=>{let r=j*pi/12,w=.265+.04*sin(r*7+T)
    return [p(.014+.143*cos(r),.13*sin(r),Z-.55),p(-.07+w*cos(r),w*sin(r),.033+.13*(1+sin(j*4+T)))]}
   let [h,f]=pleat(i),[q,r]=pleat(i+1)
   quad(h,f,r,q,i%4?shade:0x493a41)
  }
  for(let k of [-1,1]){
   let shoulder=p(.086,k*.181,Z-.35),elbow=p(.08+.129*k*cos(s),k*.214,Z-.654)
   let grab=panic>0&&!sil?.28:0,hand=p(.17+grab+.077*k*sin(s),k*.23,Z-.949+grab)
   tube(neck,shoulder,.085,.077,shade);tube(shoulder,elbow,.086,.048,shade)
   tube(elbow,hand,.052,.029,skin);tube(hand,[hand[0],hand[1],hand[2]-.077],.032,.043,skin)
   for(let j=-2;j<=2;j++)tube([hand[0]+.015*j,hand[1],hand[2]-.066],[hand[0]+.022*j+.025,hand[1]-.03,hand[2]-.18+abs(j)*.017],.009,.004,bone,4)
  }
  let r=.044*sin(T*.78)
  tube(p(.21,r,Z-.3),p(.18,0,Z-.091),.069,.119,skin,12)
  tube(p(.13,0,Z-.058),p(.1,0,Z-.199),.099,.158,shade,12)
  for(let k of [-1,1]){
   tube(p(.089,k*.083,Z-.15),p(.015,k*.168,Z-.74),.092,.029,shade)
   rod(p(.255,r+k*.042,Z-.172+k*r),p(.289,r+k*.044,Z-.17+k*r),.024,ink)
   rod(p(.285,r+k*.042,Z-.172+k*r),p(.294,r+k*.042,Z-.172+k*r),.006,gold,2)
  }
  rod(p(.284,r,Z-.219),p(.277,r,Z-.281),.021,ink)
  if(n===9)for(let i=-4;i<=4;i++)tube(p(.12,i*.029,Z-.105),p(.04,i*.075,Z+.18-.02*abs(i)),.023,.003,gold,5,1.8)
 }
 function relic(o,T){
  let {u,v,id,kind}=o,dist=hypot(x-u,y-v)
  if(id==='descent'||kind==='trace'||kind==='imprint'||dist>21)return
  if(kind==='arch'||kind==='well')return
  if(kind==='person'){explorer(u,v,pi*.68,false);return}
  if(kind==='boat'){
   if(P.i===9){box(u,v,0,1,.61,.43,oak);for(let j of [-1,1])box(u+j*.38,v,.01,.063,.63,.44,bronze);box(u,v+.33,.28,.12,.065,.12,gold);return}
   v+=.55
   for(let k of [-1,1]){
    quad([u+.4*k,v+.73,.41],[u+.4*k,v-.46,.4],[u,v-1.04,.47],[u+.39*k,v+.72,0],oak)
    tri([u+.4*k,v-.46,.4],[u,v-1.04,.47],[u+.36*k,v-.45,.03],oak)
    box(u+k*.41,v,0,.06,1.46,.39,oak)
   }
   for(let k of [-1,1])box(u,v+.42*k,.25,.88,.23,.07,bronze)
   return
  }
  if(kind==='camp'){
   for(let k of [-1,1])quad([u,v-.43,.74],[u,v+.43,.74],[u+k*.51,v+.43,0],[u+k*.51,v-.43,0],0xc3853e)
   return
  }
  if(kind==='shelter'){for(let k of [-1,1])box(u+k,v,0,.23,1.95,1.56,slate);box(u,v,1.51,2.44,2.15,.24,0x616978);return}
  if(kind==='ladder'){for(let k of [-1,1])rod([u+k*.27,v,0],[u+k*.27,v-.39,2.85],.043,bronze)
   for(let j=0;j<11;j++)box(u,v-.037*j,.12+.247*j,.59,.081,.047,bone);return}
  if(kind==='crystal'){
   for(let j=-2;j<3;j++)tube([u+.13*j,v,0],[u+.23*j,v,.6+.43*cos(j)],.11,.021,0x64cbef,5,1.9)
   return
  }
  if(kind==='rod'||kind==='mast'){
   let h=kind==='mast'?4.33:1.84
   rod([u,v,0],[u,v,h],.055,bronze);for(let j=0;j<5;j++)box(u,v,h-j*.091,.26,.26,.036,0xa4ccc8)
   for(let k of [-1,1])rod([u+k*.55,v,0],[u,v,h*.74],.03,slate)
   return
  }
  if(kind==='mirror'){
   let r=((S[id+'Dir']??1)-1)*pi*.5
   rod([u,v,0],[u,v,.83],.089,bronze)
   tube([u-.05*cos(r),v-.05*sin(r),.86],[u+.05*cos(r),v+.05*sin(r),.86],.47,.44,bronze,16)
   if(id==='sun'||S.sunDir===3)rod([u,v,.86],[u+cos(r)*(id==='sun'?14:8),v+sin(r)*(id==='sun'?14:8),.86],.018,gold,2.35)
   return
  }
  if(kind==='beacon'||kind==='shrine'||kind==='vault'){
   box(u,v,0,1.07,.55,.54,isle.stone);box(u,v,.53,1.21,.66,.06,bronze)
   for(let i=0;i<4;i++)tube([u-.435+i*.29,v,.59],[u-.435+i*.29,v,.71],.069,.123,gold,9)
   return
  }
  if(kind==='rune'){
   box(u,v,0,.55,.26,.78,slate);box(u,v,.72,.63,.31,.11,0x76736a)
   return
  }
  if(kind==='lens'){
   for(let i=0;i<3;i++)rod([u+.37*cos(i*2.09),v+.37*sin(i*2.09),0],[u,v,.79],.034,bronze)
   box(u,v,.75,.41,.39,.31,pine);rod([u,v,.88],[u,v+.32,.88],.11,slate)
   return
  }
  if(kind==='loot'){
   if(id==='rope'){for(let i=0;i<5;i++)tube([u,v,.02+i*.038],[u,v,.05+i*.038],.24,.23,bronze,13)}
   else{box(u,v,.01,.3,.22,.17,bone);box(u,v,.19,.055,.21,.008,0xb0281c);box(u,v,.19,.18,.055,.008,0xb0281c)}
   return
  }
  let h=.5
  box(u,v,h,.84,.51,.06,oak)
  for(let i of [-1,1])for(let j of [-1,1])box(u+.34*i,v+.19*j,0,.055,.05,h,oak)
  if(kind==='radio'||id==='source'){
   box(u,v,.56,.56,.28,.29,0x282c27)
   for(let i=0;i<3;i++)box(u-.14+i*.139,v+.15,.62,.07,.023,.065,bronze)
   rod([u,v,.84],[u-.22,v,1.42],.013,bone)
  }else if(id==='oven')tube([u,v,.56],[u,v,.69],.21,.143,0xbd7136,9)
  else{
   box(u,v,.57,.43,.31,.049,id==='loom'?0x972f21:bone)
   for(let j=-2;j<=2;j++)box(u,v+j*.046,.621,.33,.009,.009,id==='loom'?gold:oak)
  }
 }
 function moving(T){
  let e=echo,n=P.i
  for(let {c,d,type} of sites.homes){
   if(type==='temple')continue
   let open=limit(hypot(x-c-.5,y-d-.5)-.95,0,1)
   let r=-1.41+open*(e.shut>0?1.37:.27+.24*sin(T*.65+c))
   for(let j=0;j<6;j++)box(c+.077*(1+2*j)*cos(r),d+.49+.077*(1+2*j)*sin(r),0,.147,.052,1.44-.045*(j%3),oak,r)
   for(let k of [-1,1]){
    let r=k*(.72+.56*sin(T*1.3+d))
    box(c+.5+2.72*k,d+1.09+.16*cos(r),.58,.49,.043,.79,oak,r)
   }
  }
  for(let [u,v,z] of sites.lamps){
   let flicker=1+.11*sin(T*11+u)+.12*sin(T*5+v)
   box(u,v,z-.22,.12,.13,.22,slate)
   tube([u,v,z],[u,v,z+.115*flicker],.054,.006,S.solved?0x73dcff:gold,6,2.3)
  }
  for(let t of things)relic(t,T)
  if(n===3){
   if(!S.gateOpen&&!rescue){
    for(let i=0;i<12;i++)rod([13.56+i*.17,21.32,0],[13.56+i*.17,21.32,1.87],.026,0x8fc9dc,1.6+.4*sin(T*2+i))
   }
   for(let [u,v,id] of [[22.5,18.5,'furrow'],[23.5,4.5,'tomb']]){
    if(S[id])box(u,v,0,.55,.26,.78,slate)
    if(torch&&hypot(x-u,y-v)<4||S[id]){
     for(let k=0;k<12;k++){
      let a=k*pi/6,A=(s,r)=>[u+r*cos(s),v+.143,.49+r*sin(s)]
      if(id==='tomb'&&k<3)continue
      rod(A(a,.1),A(a+.53,.1),.012,gold,2)
      if(id==='furrow')rod(A(a,.13),A(a,.19),.012,gold,2)
     }
    }
   }
   ellipse(14.5,12.5,.296,.48,.48,0x295566,1.2,22)
   for(let i=0;i<14;i++){
    let q=(i-7)*.048
    ellipse(14.5+.036*sin(i+T*3),12.5+q,.302,.138+.023*sin(T+i),.027,i<3?0x999f88:0x151425,1,6)
   }
   for(let k of [-1,1])ellipse(14.5+.056*k,12.246,.31,.016,.024,gold,2)
   if(shot==='rise'){
    let z=.32+.53*(1-e.well/3)
    rod([14.32,12.5,z],[14.69,12.5,z],.027,gold,2.2)
    rod([14.38,12.5,z],[14.38,12.5,z-.09],.026,gold,2.2)
    tube([14.69,12.5,z],[14.69,12.53,z],.079,.079,gold,9,2)
   }
   if(e.sil>0&&!panic)entity(...e.spot,T,true)
  }
  if(n===9){
   let span=mode==='sequence'?min(1,elapsed/3.2):S.finale?1:0
   for(let j=0;j<9;j++){
    let r=j*pi*2/9+T*.12,q=14.5+cos(r)*(2.16-span*1.94),z=2.96+sin(r)*2.15
    tube([q,3.1,z-.3],[q,3.1,z+.32],.092,.092,span>0?gold:bronze,8,1.45+span)
    if(span>0)rod([q,3.1,z],[14.5,3.2,1.8],.011,gold,2)
   }
  }
  if(n===9)for(let [u,id] of [[3.5,'westLight'],[25.5,'eastLight']])if(S[id])for(let j=0;j<5;j++)tube([u+.12*cos(j),19.5,0],[u+.16*sin(T*4+j),19.5,.95+.3*sin(T*6+j)],.127,.01,gold,5,2.3)
  if((panic>0||n>=4&&n<=8&&!S.box||shot==='rise'||shot==='flight')&&hypot(x-g[0],y-g[1])<24)entity(...g,T)
  if(y>14)for(let i=0;i<88;i++){
   let u=14+sin(i*991)*14,v=22.28+(i%19)*.64
   ellipse(u+.23*sin(T+i),v,-.027+.02*cos(T*1.23+i),.34+.16*cos(T+i),.04,abs(u-14)<2?0xba905d:0x7397aa,.8+.4*sin(T+i),5)
  }
 }
 function atmosphere(T){
  let e=echo,n=P.i
  for(let [u,v,z] of sites.lamps)glowWorld(u,v,z+.08,.67+.063*sin(T*9+u),S.solved?'#84eaffcd':'#ffa24ac9')
  for(let o of things){
   if(['well','arch','boat','shelter','camp','person'].includes(o.kind)||o.id==='source'&&!S.radio)continue
   glowWorld(o.u,o.v,o.kind==='loot'?.23:.75,.39+.06*sin(T*2+o.u),o.kind==='crystal'?'#74e5ffbb':'#ffba537d')
  }
  if(n===3&&S.solved)glowWorld(14.5,12.5,.66,1.65,'#4de7ffd9')
  if(n===9&&S.finale)glowWorld(14.5,3.5,2.1,3.2,'#ffd384d9')
  if(n===9)for(let u of [3.5,25.5])glowWorld(u,19.5,.78,1.1,'#ff982db5')
  if(n===8||n===5&&rain())rainFX(T,80)
  if(n===6&&S.plate&&!S.lens&&hypot(x-24.5,y-4.5)<1.66){
   oval(ctx,'#151625',W*.5,H*.39,H*.045,H*.045)
   oval(ctx,'#fff2be',W*.5+.07*W*sin(e.clock*1.25),H*.39,H*.03,H*.03)
  }
  let fog=ctx.createLinearGradient(0,H*.23,0,H*.77)
  fog.addColorStop(0,'#a9bbdc00');fog.addColorStop(.54,n===3&&S.solved?'#4ab8de40':'#abc1ce22');fog.addColorStop(1,'#cedfff00')
  if(e.indoors<.55)rect(ctx,fog,0,0,W,H)
  if(pref.quality>0)for(let j=0;j<32;j++)oval(ctx,'#eee1bd60',W*(.5+.5*sin(j*3+T*.16-a)),H*((.9+j*.37+T*.042)%1),.84,.84)
  if(e.rift>0)rect(ctx,'rgba(39,26,89,'+min(.36,e.rift*.16)+')',0,0,W,H)
 }
 function grove(){
  // Silhouettes of the rock gullies match the original collision rectangles.
  quad([0,0,0],[29,0,0],[29,22,0],[0,22,0],0x475432,1.15)
  quad([-10,22,-.05],[40,22,-.05],[40,45,-.05],[-10,45,-.05],0x3b6571)
  for(let j=0;j<13;j++)box(14.5,20.9+j*.186,-.07,1.68,.178,.09,oak)
  for(let v=1;v<=21;v++)for(let u=1;u<=27;u++){
   let a=u+.5,b=v+.5
   if(wall(u,v)){
    let h=1.12+.78*rand()
    tube([a,b,0],[a,b,h],.75,.55,0x44483f,6)
    tube([a,b,h],[a-.02,b,h+.22],.59,.31,0x4c6037,6)
    if(rand()<.46)evergreen(a,b,h+2+rand()*3)
   }else{
    let edge=abs(a-16.35-.55*sin(v))<1.2&&v>3&&v<19||u>=9&&u<=16&&v===18
    if(edge)ellipse(a,b,.008,.81,.77,0x8e754b,.71+rand()*.24,7)
    for(let k=0;k<4&&!edge;k++){
     let x0=a+rand()-.5,y0=b+rand()-.5
     for(let r of [-1,1])tri([x0,y0,0],[x0+.064,y0+.046,0],[x0+r*.11,y0+.13,.07+rand()*.18],k%2?0x7b8333:0x394e2c)
    }
   }
  }
  for(let i=0;i<48;i++)evergreen(i<28?i+.5:i%2?.5:28.5,i<28?.67:i-27,3+rand()*4)
  // The silver tree at the east edge of the grove splits over the key.
  let c=0xe0d5ae
  for(let k=0;k<7;k++){
   let r=k*.9,u=17.61,v=5.25,w=[u+.28*cos(r),v+.28*sin(r),1.26]
   tube([u+.33*cos(r),v+.26*sin(r),.04],w,.112,.094,c,6,1.4)
   let fork=[u+.76*cos(r),v+.71*sin(r),2.18+rand()]
   tube(w,fork,.116,.057,c,6,1.3)
   for(let q of [-1,1])tube(fork,[fork[0]+q*.65,fork[1]+.53*sin(r),fork[2]+.83],.071,.008,c,6,1.6)
   tube([u+.19*cos(r),v+.15*sin(r),.32],[u+.75*cos(r),v+.6*sin(r),.02],.128,.032,c,7,1.2)
  }
  for(let [u,v] of pits){
   ellipse(u,v,.026,.52,.52,0x8c3d1c)
   ellipse(u,v,.032,.438,.438,0x080a10)
   for(let i=0;i<13;i++){
    let r=i*pi/6.5
    tube([u+.46*cos(r),v+.46*sin(r),.02],[u+.4*cos(r),v+.4*sin(r),.095],.04,.011,0x935439,5)
   }
  }
 }
 function forestMotion(T){
  for(let t of things){
   if(t.id==='task')continue
   if(t.id==='looseKey'){
    let p=[17.5,5.47,.33+.045*sin(T*2)]
    rod(p,[p[0]-.25,p[1],p[2]],.037,gold,2.3)
    tube(p,[p[0],p[1]+.03,p[2]],.074,.074,gold,8,2.6)
   }else relic(t,T)
  }
 }
 function forestAir(T){
  if(!S.box)glowWorld(17.5,5.65,.62,.86,'#ffc65fa9')
  for(let o of things)if(o.kind==='book'||o.kind==='loot')glowWorld(o.u,o.v,.54,.5,'#ffba68a0')
  if(rain())rainFX(T,60)
  for(let i=0;i<10;i++)glowWorld(14.85+sin(i)*1.81,16-1.2*i,.32+.18*sin(i+T),.079,'#fff4b8de')
 }
 return {still,moving,atmosphere,grove,forestMotion,forestAir}
}
