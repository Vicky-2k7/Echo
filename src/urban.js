// Pier Nine uses the same depth-buffered renderer as the bungalow.
const fires=[[17.45,9.45,.52],[6,11.5,.45],[19.94,14.5,2.36],[9.04,8,3.96],[16,4.1,2.1],[16.38,15.34,.53],[9.16,16.92,3.28]]
function cityMeshes({box,tube,tri,quad,ellipse,rand}){
 const steel=0x414651,tar=0x1a2028,trim=0xada797,brick=0x875448,ink=0x0c1820,gold=0xe9a141
 const font={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110e',I:'1f04040404041f',K:'11121418141211',L:'1010101010101f',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',X:'11110a040a1111','+':'0004041f040400'}
 function sign(word,u,v,h,s,dir,col){
  let n=word.length*6-1
  function slab(t,z,w,d,h,c,m){
   if(dir)box(u+dir*d,v-dir*t,z,.038,w,h,c,0,m)
   else box(u+t,v+d,z,w,.038,h,c,0,m)
  }
  slab(0,h-s*2,(n+4)*s,0,11*s,tar,1)
  for(let i=0;i<word.length;i++)for(let j=0;j<7;j++){
   let mask=parseInt(font[word[i]].slice(j*2,j*2+2),16)
   for(let k=0;k<5;k++)if(mask&(16>>k)){
    let l=k;while(l<4&&(mask&(8>>l)))l++
    slab((i*6+(k+l+1-n)/2)*s,h+(6-j)*s,(l-k+.91)*s,.035,.92*s,col,3.2);k=l
   }
  }
 }
 function block(b){
  const {x:u,y:v,door,name,color}=b,dir=u===1?1:-1,F=dir===1?9:20,c=u+4
  let base=dir===1?brick:0x736d64,H=5.3+Math.round(rand()*2)*1.55
  box(c,v+3.5,1.65,8,7,H-1.65,base)
  for(let j of [v+.5,v+6.5])box(c,j,0,8,1,1.65,0x575356)
  box(F-7.5*dir,v+3.5,0,1,6,1.65,0x645b50)
  for(let j of [v+1.75,v+5.25]){
   box(F-.5*dir,j,0,1,2.5,1.65,0x4c5256)
   box(F,j,.32,.03,2.2,.86,ink)
   for(let k of [-1,0,1])box(F+dir*.03,j+k,.31,.06,.04,.9,trim)
   for(let i=0;i<11;i++){
    let y1=j+rand()*2-1,h=rand()*.41
    tri([F+dir*.03,y1,1.17],[F+dir*.03,y1+.12,1.17],[F+dir*.03,y1+.04,1.17-h],0x52707a)
   }
   for(let z of [.02,.15,1.15])box(F+dir*.03,j,z,.1,2.5,.075,tar)
   for(let k=0;k<2;k++)tube([F+dir*.062,j-.93,.32+k*.28],[F+dir*.062,j+.94,.82+k*.19],.059,.064,0x90654a,4)
  }
  for(let j of [-1,1])box(F,j*.522+door+.5,0,.14,.064,1.55,color,0,1.7)
  box(F,door+.5,1.41,.8,1,.24,tar)
  box(F+dir*.22,door+.5,1.366,.34,.83,.035,0xffecc5,0,3)
  for(let k=0;k<13;k++)box(F+dir*.26,v+.5+k*.5,1.55,.7,.5,.13,k%2?0x303534:color,0,.67)
  sign(name,F+dir*.12,door+.5,1.86,.079,dir,color)
  if(name==='RX'){
   for(let i of [-1,1])sign('+',F+dir*.19,door+.5+i*2,1.89,.09,dir,color)
  }
  sign(name,c,v+7.04,1.8,.073,0,color)
  for(let z=2.84;z<H-.7;z+=1.55){
   box(F,v+3.5,z-.19,.24,7,.09,trim)
   box(c,v+7,z-.19,8,.18,.09,trim)
   for(let i=0;i<4;i++){
    let j=v+.88+i*1.71,fire=abs(F-20)<1&&abs(j-14.5)<1.1||F===9&&v===4&&i===2
    let glass=fire?0xff5b14:rand()<.27?0xcf9c5c:0x17202c
    box(F,j,z,.045,1.01,1.04,glass,0,fire?2.8:1)
    box(F+dir*.04,j,z,.09,.062,1.08,steel)
    box(F+dir*.044,j,z+.58,.09,1.06,.046,steel)
    box(F+dir*.05,j,z-.06,.18,1.2,.072,trim)
    box(u+1+i*2,v+7,z,1.1,.05,1,rand()<.22?0xd89148:ink)
    box(u+1+i*2,v+7.04,z,.06,.07,1,steel)
   }
  }
  box(c,v+3.5,H,8.22,7.18,.16,steel)
  for(let j of [-1,1])tube([F+dir*.08,v+3.5+j*3.17,0],[F+dir*.08,v+3.5+j*3.17,H],.043,.04,0x352e29,6)
  // Pendant strips, shelving and a run of mismatched cans on the rear wall.
  for(let j=0;j<4;j++){
   box(c,v+1.5+j,1.612,1.21,.088,.026,0xdaf7ea,0,2)
   box(F-dir*6.86,v+3.5,.24+j*.3,.32,4.7,.035,trim)
   for(let l=0;l<20;l++)if(rand()<.62)box(F-dir*6.85,v+1.3+l*.22,.27+j*.3,.18,.14,.09+rand()*.16,[0xa65945,0x6f8c7b,0xc3a774,0x647ca2][l%4])
  }
  for(let j=0;j<12;j++)box(c,v+1.05+.41*j,.012,5.98,.4,.006,j%2?0x776d5d:0x8b806b)
 }
 function car([u,v,w,h,type]){
  const rot=w>h,L=max(w,h),X=u+w*.5,Y=v+h*.5,van=type==='ambulance'||type==='van',blue=type==='patrol',med=type==='ambulance'
  let col=med?0xd8d5b8:blue?0x365263:type==='burn'?0x4d342c:0x854637
  const pt=(i,j,z)=>rot?[X+j,Y-i,z]:[X+i,Y+j,z]
  function part(i,j,z,a,b,c,k,m=1){box(...pt(i,j,z),rot?b:a,rot?a:b,c,k,0,m)}
  part(0,0,.125,1,L-.06,.31,col);part(0,0,.06,.92,L,.085,tar)
  part(0,0,.43,.98,L*.95,.046,col)
  if(van){
   part(0,.39,.44,.98,L-.83,.78,col)
   part(0,.4,1.22,1,L-.78,.06,trim)
   part(0,.4,.58,1.018,L-.8,.1,med?0xc62b22:tar)
   for(let s of [-1,1]){
    part(.241*s,L/2,.29,.44,.042,.88,0xafa997)
    part(.24*s,L/2+.026,.73,.33,.028,.24,ink)
    part(.26*s,L/2+.026,.51,.44,.022,.087,0xb63324)
    part(.44*s,L/2+.026,.3,.056,.026,.18,0xff2713,2)
    if(med){
     part(.503*s,.72,.87,.021,.49,.115,0xd12d21,1.8)
     part(.503*s,.72,.68,.022,.115,.49,0xd12d21,1.8)
    }
   }
  }
  let back=van?-.66:.83,front=van?-1.29:-.86
  part(0,(front+back)*.5,.46,.86,back-front,.34,ink)
  part(0,(front+back)*.5,.8,.92,back-front,.048,col)
  for(let s of [-1,1]){
   for(let j of [front,back,(front+back)/2])part(s*.44,j,.39,.048,.063,.445,steel)
   part(.5*s,0,.19,.016,L-.27,.053,trim)
   for(let j of [-1,1]){
    let q=j*(L/2-.4)
    tube(pt(s*.392,q,.19),pt(s*.546,q,.19),.19,.19,0x151416,10)
    tube(pt(s*.547,q,.19),pt(s*.56,q,.19),.102,.102,0x80817b,7)
    part(s*.33,j*L*.5,.255,.205,.03,.09,j<0?0xf4d898:0xda331c,1.7)
   }
   if(blue||med)part(s*.17,van?.14:0,van?1.287:.85,.32,.13,.083,s>0?0x007fff:0xff1e10,3)
  }
  for(let j=-3;j<=3;j++)part(j*.057,-L/2,.22,.035,.031,.143,ink)
  if(!van){
   for(let i=0;i<8;i++)for(let j of [-1,1]){
    let s=i/7-.5
    tri(pt(j*.436,s,.46),pt(j*.436,s+.15,.46),pt(j*.436,s+.031,.47+.22*rand()),0x5c7478)
   }
   // Torn bonnet and a crumpled door.
   quad(pt(-.46,-.88,.47),pt(.46,-.88,.47),pt(.42,-L*.49,.54),pt(-.37,-L*.47,.68),col)
   for(let j=0;j<6;j++)tube(pt(.12,front-.01,.63),pt(.12+rand()*.4-.2,front-.012,.48+rand()*.32),.006,.002,trim,3)
  }
 }
 function still(){
  for(let i=0;i<29;i++)for(let j=0;j<24;j++){
   let road=i>=9&&i<=19||j>=11&&j<=12
   let paint=road?0x484953:0x686463
   quad([i,j,0],[i+1,j,0],[i+1,j+1,0],[i,j+1,0],paint,.9+.17*rand())
  }
  for(let j=4;j<24;j++){
   if(j%2===0)for(let k of [-1,1])box(14.5+.066*k,j+.4,.005,.06,.91,.004,gold)
   for(let i of [9.4,19.6]){
    box(i,j+.5,.01,.84,.99,.042,0x726960)
    box(i+(i===9.4?.4:-.4),j+.5,.04,.09,.96,.041,j%2?trim:steel)
   }
  }
  for(let i=10;i<20;i++)box(i+.45,12,.012,.42,1.52,.004,trim)
  for(let b of shops)block(b)
  for(let [u,v,w,h] of racks){
   box(u+w*.5,v+h*.5,.026,w-.08,h-.08,.46,0x654634)
   box(u+w*.5,v+h*.5,.49,w,h,.057,0xab987c)
   for(let j=0;j<9;j++)box(u+.1+rand()*(w-.2),v+.16+rand()*(h-.32),.55,.086,.087,.04+rand()*.21,j%3?0x426566:trim)
  }
  for(let k=0;k<34;k++){
   let s=k%2?1:-1,u=14+s*(6+rand()*12),v=rand()*3-4,H=3+rand()*9
   box(u,v,0,3.9,4,H,0x273441)
   for(let i=0;i<6;i++)box(u+rand()*3-1.5,v+2.04,H*rand(),.48,.051,.62,rand()<.65?0x121928:0xf0933c)
  }
  for(let u of [7,22])box(u,2,0,12,4,4.6,steel)
  for(let u of [13.6,15.4])box(u,4,.04,.27,.27,2,steel)
  sign('EXIT',14.5,4.09,1.53,.062,0,0x89ffd1)
  // Service lamps and hanging leads above the damaged storefronts.
  for(let [u,v] of [[9.16,16.92],[19.92,14.5],[9.09,8.03],[16.4,4]]){
   let z=v===4?2.03:v>16?3.21:v>10?2.34:3.85
   box(u,v,z-.13,v===4?1.21:.43,v===4?.32:1.32,.16,tar)
   box(u,v,z,.14,.88,.22,0xf85515,0,2.7)
  }
  for(let i=0;i<22;i++){
   let u=10+8*rand(),v=5+14*rand()
   if(wall(u,v)||abs(u-14.5)<1.3)continue
   box(u,v,.02,.22,.22,.037,ink)
   tube([u,v,.044],[u,v,.38],.084,.02,0xdc5616,6)
   tube([u,v,.157],[u,v,.21],.067,.056,0xdeb893,6)
  }
  for(let [u,v,w,h] of hurdles){
   box(u+w/2,v+h/2,0,w,.48,.5,0x696664)
   for(let i=0;i<w*3;i++)for(let s of [-1,1]){
    let x=u+.06+i/3,y=v+.5+s*.25
    quad([x,y,.14],[x+.165,y,.14],[x+.28,y,.49],[x+.115,y,.49],i%2?0xf0b15b:ink)
   }
  }
  for(let w of wrecks)car(w)
  for(let i=0;i<6;i++){
   let s=i%2?1:-1,u=14.5+s*5,v=5+i*3.15,d=i===2?.93:.09
   tube([u,v,0],[u-s*d,v,2.44],.058,.033,tar,7)
   tube([u-s*d,v,2.44],[u-s*(d+.6),v,2.6],.035,.028,tar)
   box(u-s*(d+.6),v,2.54,.37,.13,.06,i===2?ink:0xffd485,0,2.8)
  }
  for(let i=0;i<5;i++)for(let j=0;j<14;j++){
   let t=j/14,v=6+i*3.2
   tube([9+11*t,v,3.7-sin(t*pi)*.96],[9+11*(t+1/14),v,3.7-sin((t+1/14)*pi)*.96],.012,.012,ink,3)
  }
  for(let i=0;i<300;i++){
   let u=9+rand()*11,v=4+rand()*18
   if(i%4===0)ellipse(u,v,.012,.13+rand()*.54,.09+rand()*.22,0x252935,.95,7)
   else box(u,v,.014,.04+rand()*.2,.028+rand()*.09,.013+rand()*.05,[0x8b8274,0x9a705c,0x26282c,0xcbbfad][i%4],rand()*pi)
  }
  for(let [u,v] of [[12,15],[16,12.7],[10.5,8],[18.4,16],[14,6],[7,16],[24,6]]){
   for(let j=0;j<26;j++)ellipse(u+(rand()-.5)*1.13,v+(rand()-.5)*1.26,.028,.015+rand()**4*.21,.02+rand()**3*.16,0x781f1d,.76+rand()*.5,6)
  }
  for(let j=0;j<16;j++)ellipse(11.55+j*.125,14.24+j*.27,.022,.048,.12,0x971815,.85,6)
  // Exit craft, pharmacy cooler, dispatch desk, south notice stand.
  box(14.5,.87,.04,1.2,.98,.32,0x8a5533);box(14.5,.87,.36,1.11,.88,.06,trim)
  box(14.5,.71,.412,.92,.42,.37,steel)
  box(3.5,15.5,.5,.82,.76,.74,0x97bfbd);box(3.5,15.9,.62,.67,.04,.45,0x19364b)
  sign('+',3.5,15.94,.734,.032,0,0x52ffd3)
  box(24.5,5.69,0,1.69,.48,.47,0x794632);box(24.5,5.75,.51,.6,.12,.38,0x7cabb3)
  box(13.85,20.34,0,.054,.07,.81,steel);box(13.85,20.34,.44,.57,.06,.4,0xc69556)
  for(let i=0;i<6;i++)box(13.85,20.38,.48+.046*i,.26+.16*rand(),.015,.021,tar)
  for(let [u,v] of [[3.5,16.25],[24.4,6.5],[11.5,14.27],[14.5,20.8]]){
   for(let j=0;j<5;j++)box(u+rand()*.31,v+rand()*.2,.034,.16,.11,.009,trim,rand())
  }
 }
 function undead(z,t){
  let {u,v,r,step,body}=z,C=cos(r),D=sin(r),rush=z.memory>0,hit=stun>0,grip=z.wind>0
  let stretch=grip?sin(pi*z.wind/.46):0,lean=hit?-.15:.11+.11*stretch+(rush?.046:0)
  let sw=hit?0:sin(step),limp=.023*sin(step*2)+.022*sw
  const cloth=[0x715648,0x38505b,0x637256,0x786f6c][body],skin=0xa3a38b,sore=0x6a1b14
  const p=(i,j,k)=>[u+C*j-D*i,v+D*j+C*i,k]
  let near=hypot(x-u,y-v)<7,edges=near?7:4
  ellipse(u,v,.038,.26,.16,0x121720,.86,8)
  const spine=.78+limp-(hit?.17:0)
  tube(p(0,0,.41),p(.025*sw,lean,spine),.115,.18,cloth,edges)
  tube(p(0,0,.44),p(0,0,.49),.127,.134,0x302525,edges)
  for(let s of [-1,1]){
   let heel=s*sw*.136,bend=max(0,s*cos(step))*.1
   let knee=p(s*.079,.058+heel*.56+bend,.235+limp)
   let foot=p(s*.098,heel,.046+bend*.83)
   tube(p(s*.072,0,.454),knee,.085,.06,0x33383e,edges)
   tube(knee,foot,.058,.035,s===1?0x353736:0x48372d,edges)
   tube(foot,[foot[0]+C*.1,foot[1]+D*.1,foot[2]],.044,.041,tar,edges)
   let raised=(rush||grip)&&!hit
   let shoulder=p(s*.149,lean,spine-.037+.03*s*sw)
   let elbow=p(s*.236,lean+(raised?.191:.074)-s*.043*sw,spine-(raised?.105:.258))
   let hand=p(s*(.22+.06*sin(3*t+s)),lean+(raised?.376:.12)+stretch*.075,spine-(raised?.05:.46)+s*.07*sw+stretch*.097)
   tube(shoulder,elbow,.066,.046,cloth,edges)
   tube(elbow,hand,.047,.029,skin,edges)
   if(near)for(let i=-2;i<=2;i++)tube([hand[0]-D*i*.014,hand[1]+C*i*.014,hand[2]],[hand[0]+C*.09-D*i*.021,hand[1]+D*.09+C*i*.021,hand[2]-.061+.014*sin(i+t*8)],.011,.003,0x927364,4)
  }
  const h=spine+.105,off=.034*sin(step+z.body)+.015*sin(z.life*11),f=lean+.085
  tube(p(0,lean,spine-.05),p(off,f,h),.059,.052,skin,edges)
  tube(p(off,f,h-.055),p(off+.015,f,h+.078),.075,.092,skin,edges)
  tube(p(off+.015,f,h+.078),p(off+.015,f,h+.116),.094,.064,0x312822,edges)
  tube(p(off,f+.078,h-.009),p(off,f+.085,h-.054-.025*stretch),.04,.031,sore,6)
  for(let s of [-1,1]){
   tube(p(off+s*.034,f+.076,h+.032),p(off+s*.034,f+.092,h+.024),.024,.019,0x231a1a,6)
   tube(p(off+s*.034,f+.092,h+.024),p(off+s*.034,f+.098,h+.024),.009,.006,hit?0x55dfff:0xffb851,5,3)
  }
  if(near)for(let j=0;j<4;j++)tube(p(.055-j*.014,lean+.144,spine-.013),p(.03-j*.027,lean+.078,spine-.18-j*.018),.021,.004,sore,4)
 }
 function moving(t){
  if(!S.box&&!rescue){
   for(let j=0;j<9;j++)box(14.04+j*.115,3.89,0,.05,.08,1.46,steel)
   for(let j=0;j<2;j++)box(14.5,3.94,.48+j*.44,1,.045,.099,gold)
   caches.forEach(([id],i)=>box(14.21+i*.29,3.99,.63,.14,.061,.2,S[id]?0x36ffbb:0xff3210,0,2))
  }
  let blink=pref.flash?sin(t*6):.28*sin(t*2)
  for(let s of [-1,1])box(16.5+s*.17,16.5,.939,.31,.135,.013,s>0?0x168bff:0xff2714,0,2+1.8*s*blink)
  for(let [u,v,h] of fires){
   for(let j=0;j<15;j++){
    let q=t*6+j*44,w=.064+.11*(.5+.5*sin(j*3)),k=.22+.7*(.5+.5*sin(q)),a=u+.32*sin(j*31),b=v+.29*cos(j*14)
    let top=[a+.16*sin(q*.5),b+.089,h+k*1.4]
    let color=j%4===0?0xffc652:j%3?0xff5612:0xe9280b
    tri([a-w,b,h],[a+w,b,h],top,color,2.6)
    tri([a,b-w,h],[a,b+w,h],top,color,2.4)
   }
  }
  for(let o of things){
   if(o.kind==='person'){
    tube([o.u,o.v,.04],[o.u,o.v,.46],.13,.14,0x547e71)
    tube([o.u,o.v,.44],[o.u,o.v,.61],.074,.09,0xcfa178)
   }
   if(o.kind==='loot'||o.kind==='camp'){
    box(o.u,o.v,.026,.36,.26,.23,0x958e74)
    box(o.u,o.v,.265,.19,.051,.016,0xa51c13);box(o.u,o.v,.265,.053,.18,.016,0xa51c13)
   }
   if(o.kind!=='boat'&&o.kind!=='gate'&&hypot(o.u-x,o.v-y)<5.7){
    const z=(o.kind==='search'?.73:o.kind==='book'?1.02:.49)+.047*sin(t*3)
    tube([o.u,o.v,z],[o.u,o.v,z+.07],.034,.005,0xffd46d,6,3.7)
   }
  }
  for(let z of drowned)if(hypot(z.u-x,z.v-y)<(pref.quality?16:10))undead(z,t)
 }
 return {still,moving}
}
