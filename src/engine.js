// Right-handed world in island cells, Z up. Shared triangles for WebGL and CPU.
const coast=(()=>{
const tau=2*pi
let scene=[],batch,seed=123,layer,seeded,meshKey,eye,dir,right,up,focal,canvas,context,image,zbuf,w,h,gpu,program,skybox,stat,dyn,view,light,night,haze,T,follow=1,aimLift=0,prevAngle=null,bodyAngle=0
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function norm(v){let k=1/(hypot(...v)||1);return v.map(t=>t*k)}
function plus(a,b,k=1){return [a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]}
let portrait=false
function tri(A,B,C,col,fac=1){
 let ax=B[0]-A[0],ay=B[1]-A[1],az=B[2]-A[2],bx=C[0]-A[0],by=C[1]-A[1],bz=C[2]-A[2]
 let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
 let k=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
 let light=(.55+.52*abs(nx*.52+ny*.66+nz*.54)*k)*fac
 let r=(col>>16)*light,l=(col>>8&255)*light,b=(col&255)*light
 if(portrait){
 let rim=Math.pow(1-abs((nx*dir[0]+ny*dir[1]+nz*dir[2])*k),2.2),dark=1-day()
 let glow=(.26+dark*.74)*rim*(.5+.5*abs(nz*k))
 r+=glow*88+dark*10;l+=glow*103+dark*15;b+=glow*119+dark*18
 }
 batch.push(A[0],A[1],A[2],r,l,b,B[0],B[1],B[2],r,l,b,C[0],C[1],C[2],r,l,b)
}
function quad(A,B,C,D,k,m=1){tri(A,B,C,k,m);tri(A,C,D,k,m)}
function box(u,v,z,dx,dy,dz,col,r=0,m=1){
 let c=cos(r),s=sin(r),p=(i,j,k)=>[u+(i*dx*c-j*dy*s)/2,v+(j*dy*c+i*dx*s)/2,z+k*dz]
 let A=p(-1,-1,0),B=p(1,-1,0),C=p(1,1,0),D=p(-1,1,0),E=p(-1,-1,1),F=p(1,-1,1),G=p(1,1,1),J=p(-1,1,1)
 quad(E,F,G,J,col,m);quad(A,B,C,D,col,.56*m);quad(A,B,F,E,col,m);quad(B,C,G,F,col,.84*m);quad(C,D,J,G,col,m);quad(D,A,E,J,col,.86*m)
}
function tube(A,B,r,R,col,N=7,m=1){
 let d=norm(sub(B,A)),i=norm(cross(d,abs(d[2])>.9?[0,1,0]:[0,0,1])),j=cross(i,d)
 let a,b
 for(let k=0;k<=N;k++){let off=plus(i.map(t=>t*cos(k*tau/N)),j,sin(k*tau/N)),c=plus(A,off,r),e=plus(B,off,R)
 if(k){quad(a,c,e,b,col,m);tri(A,a,c,col,m);tri(B,b,e,col,m)}a=c;b=e}
}
function ellipse(u,v,z,rx,ry,col,m=1,n=12){
 for(let j=0;j<n;j++){let k=tau*j/n,l=tau*(j+1)/n;tri([u,v,z],[u+rx*cos(k),v+ry*sin(k),z],[u+rx*cos(l),v+ry*sin(l),z],col,m)}
}
// Orthographic sun-space depth atlas. Geometry is static until a room changes.
const N=1024, shadow=new Uint8Array(N*N),grain=new Uint8Array(256*256)
let shadowTex,grainTex,normalTex,irradiance,reflection,wetness=0
function bake(){
 shadow.fill(0)
 for(let i=0;i<scene.length;i+=18){
 let ax=(scene[i]+scene[i+2]*1.35+1)*32,ay=(scene[i+1]+scene[i+2]*.84+1)*32
 let bx=(scene[i+6]+scene[i+8]*1.35+1)*32,by=(scene[i+7]+scene[i+8]*.84+1)*32
 let cx=(scene[i+12]+scene[i+14]*1.35+1)*32,cy=(scene[i+13]+scene[i+14]*.84+1)*32
 let den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
 if(abs(den)<.01)continue
 let L=max(0,Math.ceil(min(ax,bx,cx))),R=min(N-1,floor(max(ax,bx,cx)))
 for(let j=max(0,Math.ceil(min(ay,by,cy)));j<=min(N-1,max(ay,by,cy));j++)for(let k=L;k<=R;k++){
 let u=((by-cy)*(k-cx)+(cx-bx)*(j-cy))/den,v=((cy-ay)*(k-cx)+(ax-cx)*(j-cy))/den
 if(u>=0&&v>=0&&u+v<=1){let idx=j*N+k;shadow[idx]=max(shadow[idx],min(255,(scene[i+2]*u+scene[i+8]*v+scene[i+14]*(1-u-v))*48))}
 }}
 for(let j=0;j<256;j++)for(let k=0;k<256;k++){
 let a=j+4*sin(k*tau/256)+2*sin((j+k)*tau/64),b=sin(a*.98+sin(a*.39)*2)
 grain[j*256+k]=limit(137+29*b+14*sin(a*3.68)+16*sin(a*.2)+82*(rand()-.5)-44*(rand()<.032),20,250)
 }
}
// Each furnishing is built from the same geometry primitives as the terrain.
// Small-scale silhouettes go into the static mesh once per room.
function fitHouse(){
 const oak=0x613b25,dark=0x342522,brass=0xb88648,linen=0xc1ab87,paint=0x435859
 function panel(u,v,z,dx,dy,dz,c){box(u,v,z,dx,dy,dz,c)}
 function lamp(u,v,z){
  tube([u,v,1.67],[u,v,z+.13],.01,.01,dark)
  tube([u,v,z+.09],[u,v,z+.16],.126,.043,brass,10)
  tube([u,v,z-.09],[u,v,z+.088],.069,.069,0xffb75f,9,2.3)
  tube([u,v,z-.12],[u,v,z-.09],.091,.091,dark,10)
  for(let k of [-1,1])panel(u+.065*k,v+.032,z-.09,.01,.01,.19,dark)
 }
 function shelving(u,v,n){
  panel(u,v,.01,n,.13,1.38,dark)
  for(let j of [-1,1])panel(u+j*n*.49,v+.09,0,.045,.25,1.4,oak)
  for(let i=0;i<6;i++){
   let h=.095+i*.244
   panel(u,v+.09,h,n,.28,.033,oak)
   if(i===5)continue
   let stop=u+n*.46
   for(let q=u-n*.45;q<stop-.064;){
    let w=.025+rand()*.05,H=.122+rand()*.079
    if(rand()>.21){
     let c=[0x833c2a,0x635436,0x3b5153,0x714038,0x947045][floor(rand()*5)]
     panel(q,v+.171,h+.033,w,.134,H,c)
     if(rand()<.65)panel(q,v+.24,h+.026+H*.8,w,.006,.009,brass)
    }
    q+=w+.01
   }
  }
 }
 function rug(u,v,l,w){
  for(let [k,c] of [0x372421,0x95582e,0xc19e6c,0x402a24,0x732d22].entries())
   panel(u,v,.002+k*.001,w-.051*k,l-.051*k,.001,c)
  for(let i=0;i<floor(l/.45)-1;i++){
   let z=v-l/2+.42+i*.45
   for(let sign of [-1,1]){
    let q=u+sign*w*.27
    quad([q-.093,z,.009],[q,z+.16,.009],[q+.093,z,.009],[q,z-.16,.009],0xc29156)
    tri([q-.07,z,.01],[q,z+.09,.01],[q+.07,z,.01],0x3a423e)
   }
  }
  for(let k of [-1,1])for(let j=0;j<30;j++)panel(u+w*(j/30-.48),v+l*.5*k,.004,.009,.11,.004,linen)
 }
 function portraitAt(u,v,z){
  panel(u,v,z,.65,.056,.68,dark)
  panel(u,v+.034,z+.026,.595,.03,.628,brass)
  panel(u,v+.056,z+.05,.54,.02,.58,0x614537)
  for(let i of [-1,0,1]){
   let h=z+.4-.084*(i==0),q=u+i*.148
   tube([q,v+.074,h-.081],[q,v+.075,h+.061],.043,.064,0xc89f71,8)
   tube([q,v+.074,z+.102],[q,v+.074,h-.086],.092,.054,0x323636)
   panel(q,v+.145,h-.004,.117,.01,.018,0x231c1a)
  }
 }
 function chest(u,v){
  panel(u,v,0,.88,.41,.5,dark)
  for(let j=0;j<3;j++){
   panel(u,v+.21,.043+j*.14,.805,.06,.127,oak)
   for(let k of [-1,1])panel(u+k*.22,v+.25,.093+j*.14,.062,.03,.024,brass)
  }
  panel(u,v,.5,.94,.55,.038,0x856143)
 }
 function desk(u,v){
  for(let j of [-1,1])for(let k of [-1,1])panel(u+j*.444,v+k*.193,0,.053,.053,.41,oak)
  panel(u,v,.41,1.06,.525,.055,oak)
  for(let i=0;i<5;i++)box(u+.086*sin(i*4),v,.466+i*.004,.295,.193,.004,linen,i*.172)
  tube([u+.37,v,.47],[u+.37,v,.6],.043,.036,0x30504b)
  tube([u+.37,v,.6],[u+.37,v,.665],.018,.018,0x475c42)
 }
 function barrel(u,v){
  tube([u,v,0],[u,v,.59],.207,.21,oak,12)
  for(let h of [.06,.45,.54])tube([u,v,h],[u,v,h+.028],.218,.219,0x292f30,12)
 }
 if(P.layer===1){
  for(let u of [8.23,12.7,19.41]){
   tube([u,6,1.39],[u,18,1.39],.078,.078,0x825637,9)
   for(let v of [7,10,13,16])tube([u,v,1.39],[u,v+.08,1.39],.098,.098,0x354446)
  }
  for(let j=0;j<7;j++)barrel(8.32+j*.55,6.4)
  for(let j=0;j<4;j++)barrel(20.66,11.7+.55*j)
  for(let k=0;k<9;k++)panel(9.09+k*.1,15.11,0,.036,.05,1.27,0x3a4040)
  desk(9.55,7.51);chest(18.5,8.18);lamp(11.2,8.1,1.18);lamp(17.9,13.1,1.16)
  return
 }
 if(P.layer===2){
  for(let v=6.4;v<18;v+=1.7){
   panel(14.5,v,1.4,13,.096,.161,oak)
   for(let k of [-1,1])tube([14.5+k*6.4,v,.32],[14.5+k*4.91,v,1.54],.071,.061,dark,4)
  }
  for(let u of [10,11,18,19])chest(u,6.35)
  portraitAt(10.33,6.71,.64);shelving(12,6.15,1.1);desk(18.56,7.53);lamp(14.75,13.85,1.28)
  rug(15.45,12.4,3.4,1.43)
  return
 }
 // Entry hall with an asymmetrical gallery and a path of brass lamps.
 for(let v=5.33;v<14;v+=1.28){
  panel(14.5,v,1.49,12.93,.112,.176,dark)
  if(abs(v-9)>.82&&v<13){
   for(let u of [13.03,15.97]){
    panel(u,v,0,.103,.104,1.5,oak);panel(u,v,.04,.16,.143,.23,dark)
    panel(u,v,1.36,.17,.164,.14,oak)
   }
  }
 }
 for(let u of [13.015,15.985]){
  for(let j=0;j<31;j++){
   let v=5.12+j*.25;if(v>8.94&&v<10.05)continue
   panel(u,v,.085,.074,.23,.48,j%2?0x424a42:0x39433d)
   panel(u,v,.55,.103,.252,.031,brass)
  }
  for(let j of [6.51,7.8,10.55,11.85]){
   panel(u,j,.75,.12,.66,.53,dark);panel(u,j,.78,.133,.58,.46,brass)
   panel(u,j,.8,.148,.54,.41,paint)
   for(let k=0;k<6;k++)panel(u,j-.21+.082*k,.814,.15,.069,.23*abs(sin(k*7+j)),0x182927)
  }
 }
 for(let v of [7,10.7,13.3])lamp(14.5,v,1.287)
 rug(14.5,9.95,7.46,1.62)
 shelving(13.63,5.11,.91);shelving(15.37,5.11,.91)
 portraitAt(14.5,5.08,.63);chest(14.5,5.31)
 desk(18.5,12.5);rug(18.91,12.48,2.11,2.39)
 shelving(19.48,11.09,1.72);portraitAt(17.84,11.09,.6)
 lamp(18.68,12.35,1.24);lamp(9.64,10.65,1.22)
 desk(17.53,7.5);shelving(18.11,5.12,1.67);chest(20.13,5.3)
 rug(9.65,11.38,2.99,1.68);chest(8.65,9.33);portraitAt(8.75,9.12,.72)
 for(let k of [9.5,11.5,17.5,19.5]){
  tube([k-.61,13.92,1.45],[k+.61,13.92,1.45],.013,.013,brass)
  for(let j of [-1,1])for(let i=0;i<7;i++){
   let u=k+j*(.314+.041*i)
   let b=.29+.11*rand()
   quad([u,13.887,b],[u+.045,13.909,b-.03],[u+.045,13.909,1.442],[u,13.887,1.442],i%2?0x854436:0x693129)
  }
 }
}

function terrainMesh(){
 fitHouse()
 const timber=0x614333,trim=0x472e25
 for(let v=0;v<25;v++)for(let u=0;u<29;u++){
 let k=maze[v][u],mat=terrain(u+.5,v+.5)
 if(k&&k!==9&&k!==3){
 let out=!P.layer&&(u===7||u===21||v===14||v===4)
 let along=v===14||v===4||v==8&&u<12||v==10&&u>16
 if(!out){box(u+.5,v+.5,0,1,1,1.72,P.layer==1?0x594d43:0x735242);for(let z of [.04,.2,1.53])box(u+.5,v+.5,z,1.035,1.035,.08,trim);continue}
 let windowed=along&&[9,11,17,19].includes(u)||!along&&[6,12].includes(v)&&u!=7
 for(let j=0;j<13;j++){
 if(windowed&&j>3&&j<10)continue
 box(u+.5,v+.5,j*.135,1,1,.13,j%3==2?0x906c4f:0x816047,0,.87+rand()*.25)}
 if(windowed){
 for(let q of [.04,.51,.96])box(u+(along?q:.5),v+(along?.5:q),.5,along?.05:1.05,along?1.05:.05,.86,trim)
 box(u+.5,v+.5,.9,1.05,1.05,.033,trim)
 for(let j=0;j<4;j++)tri([u+.02+j*.16,v+.94,1.35],[u+.15+j*.16,v+.94,1.35],[u+.09+j*.16,v+.94,1.26-rand()*.23],0xb9d3d1)
 }
 if(v==14){
 for(let j=0;j<23;j++){let z=.1+rand()*1.56; if(!windowed||z<.5||z>1.38)box(u+.13+rand()*.74,15.003,z,.08+rand()*.22,.006,.006,rand()>.5?0x4b3326:0xaa815d)}
 if(windowed)for(let k of [-1,1])box(u+.5+k*.48,15.04,.43,.1,.08,1.02,0x41574b)
 }
 if(v==14||v==4)box(u+.04,v+.5,0,.09,1.07,1.8,trim)
 continue
 }
 let wood=mat=='wood',sand=mat=='sand',base=wood?0x976843:sand?0xc7a570:mat=='stone'?0x756b5b:0x65703d
 let factor=(inside(u+.5,v+.5)?.54:1)*(v>=15&&v<=16&&abs(u-14)<8?.65:1)
 if(wood){for(let j=0;j<6;j++)box(u+.5,v+(j+.5)/6,-.064,1,.161,.064,base,0,factor*(.73+rand()*.3))}
 else{quad([u,v,0],[u+1,v,0],[u+1,v+1,0],[u,v+1,0],base,factor*(.91+.12*rand()))
 if(!sand&&mat!='stone')for(let j=0;j<21;j++){let q=u+rand(),r=v+rand();tri([q-.013,r,.002],[q+.014,r,.002],[q+rand()*.13,r+.02,.045+rand()*.13],rand()>.5?0x829242:0x424f32)}
 }
 }
 if(P.layer){box(14,12,1.64,26,22,.1,0x39291d);return}
 // Hipped roof, porch and gable.
 let A=[6.4,3.5,1.74],B=[22.6,3.5,1.74],C=[22.6,15.65,1.74],D=[6.4,15.65,1.74],E=[10,9,3.7],F=[19,9,3.7]
 tri(A,D,E,0x392e2d);tri(B,C,F,0x433431);quad(A,B,F,E,0x4d4037);quad(D,C,F,E,0x4d3a33)
 for(let j=0;j<26;j++){let k=j/26;let z=1.74+1.96*k;box(14.5,15.68-k*6.65,z,16.22-k*7.2,.095,.037,0x2d2424)}
 box(14.5,9.5,1.71,15.4,11.4,.1,0x3d2b21)
 for(let q of [7.2,9.5,12,13.6,15.4,17,19.5,21.8]){
 box(q,15.78,0,.123,.12,1.69,trim);box(q,15.78,.05,.21,.2,.22,timber);box(q,15.78,1.35,.19,.21,.22,timber)
 }
 box(14.5,15.8,1.58,15.3,1.5,.1,timber)
 tri([12.3,16.57,1.66],[16.7,16.57,1.66],[14.5,16.57,2.64],0x885337)
 for(let k of [-1,1])tube([14.5,16.6,2.68],[14.5+k*2.3,16.6,1.65],.075,.075,trim)
 for(let q of [13.6,15.4]){box(q,15.93,.94,.14,.1,.28,0xffb34c,0,2.5);box(q,15.93,1.22,.2,.16,.04,trim)}
 for(let j of [18,19,20,21,22,23,24])for(let q of [13.57,15.42])tube([q,j,0],[q,j,.43],.065,.06,trim)
 for(let q of [13.57,15.42])for(let j=18;j<24;j++)for(let k=-1;k<=1;k+=2)tube([q,j+(k>0?0:1),.36],[q,j+.5,.26],.012,.012,0xb7a574,4)
 // Eroded trim, cross-bracing, lantern housings and gable slats
 for(let j=0;j<11;j++)box(14.5,16.584,1.687+j*.081,4.18-j*.341,.023,.012,0x57372b)
 for(let i=-3;i<=3;i++)box(14.5+i*.071,16.606,1.92,.044,.045,.193,0x281e18)
 for(let i of [-1,1]){
 for(let q of [1.38,2.64,4.65,6.74]){
 let u=14.5+i*q
 tube([u,15.9,1.27],[u+.27*i,15.92,1.6],.045,.046,0x593527,4)
 }
 let u=14.5+i*.9
 for(let x of [-.069,.069])box(u+x,15.99,.91,.014,.017,.32,0x271e1b)
 box(u,15.97,.92,.19,.16,.029,0x271c17)
 tube([u,15.95,1.23],[u,15.95,1.32],.145,.029,0x493025,6)
 }
 for(let k=0;k<42;k++){
 let u=7+rand()*15
 if(abs(u-14.5)<1.45)continue
 let len=.11+.76*rand()
 for(let j=0;j<8;j++){let a=u+.036*sin(j),z=1.57-j*len/8
 tri([a,16.51,z],[a+.094,16.53,z-.03],[a+.015,16.59,z-.15],j%3==0?0x42603a:0x334c2d)}
 }
 for(let j=0;j<76;j++){
 let u=rand()*28,v=rand()*19;if(abs(u-14)<2||inside(u,v)||wall(u,v))continue
 let h=1.7+rand()*3,p=[u+.28,v,h];tube([u,v,0],p,.145,.063,0x573c29,6)
 for(let k=0;k<12;k++){
 let r=k*2.4,s=sin(r),c=cos(r),len=.67+rand()*.84
 let tip=[p[0]+len*c,p[1]+len*s,h-.4+rand()*.68],m=[p[0]+len*c*.54,p[1]+len*s*.54,h+.36]
 for(let d of [-1,1]){let t=plus(m,[s,-c,-.3*d],d*.22);tri(p,m,t,0x43592d);tri(t,m,tip,k%2?0x657b36:0x2b4b34)}
 }}
 // Arching fronds around the path
 for(let k of [-1,1])for(let j of [0,1,2]){
 let u=14.5+k*(2.65+j*1.37),v=16.72+j*.61,H=2.4+j*.53
 let P=[u+.42*k,v,H]
 for(let i=0;i<12;i++){
 let q=i/12
 tube([u+q*.42*k,v,H*q],[u+(q+1/12)*.42*k,v,H*(q+1/12)],.115-q*.05,.106-q*.05,0x543c2e,6)}
 for(let i=0;i<13;i++){
 let angle=2.4*i+.6*j,c=cos(angle),d=sin(angle),L=1.04+.84*rand(),fall=.55+rand()*.81
 function rachis(t){return plus(P,[c*L*t,d*L*t,.78*t-fall*t*t])}
 for(let m=0;m<10;m++){
 let q=m*.1,B=rachis(q),C=rachis(q+.11),len=(.08+.31*sin(q*pi))*(.8+rand()*.4)
 for(let sign of [-1,1]){
 let D=plus(C,[sign*d+c*.4,-sign*c+d*.4,-.63],len)
 tri(B,C,D,m%3===0?0x52713b:0x355432)}
 }}}
 for(let j=0;j<190;j++){
 let u=rand()*28,v=15+rand()*8
 if(abs(u-14.5)<1.38||v>19&&j%4)continue
 let radius=.06+rand()*.17
 ellipse(u,v,.007,radius,radius*.58,0x353827,.74,6)
 if(j%5===1)tube([u,v,0],[u-.02,v+.02,radius*.62],radius,radius*.58,0x706452,6)
 else for(let i=0;i<5;i++){let r=i*2.4+j,d=.13+rand()*.16
 let pt=[u+cos(r)*d,v+sin(r)*d,d*.65],mid=[u+cos(r)*d*.45,v+sin(r)*d*.45,d]
 for(let sign of [-1,1]){let q=plus(mid,[sin(r),-cos(r),.23],sign*.055);tri([u,v,.01],mid,q,0x395226);tri(mid,pt,q,0x768945)}}
 }
 for(let j=0;j<77;j++){let v=17.8+rand()*6;box(13.6+rand()*1.8,v,.003,.08+rand()*.15,.008,.002,0x5b3822)}
 for(let j=0;j<65;j++){
 let u=7.5+rand()*14,v=15+rand()*.66
 if(abs(u-14.5)<.92)continue
 ellipse(u,v,.006,.175,.22,0x28291c)
 tube([u,v,.01],[u+.07,v-.03,rand()*.4],.05,.012,0x455028,4)
 }
 // Shoreline and outlying rock formations
 for(let i=0;i<35;i++){let r=i*2.4,d=23+rand()*10; tube([14+d*cos(r),12+d*sin(r),-3],[14+d*cos(r)+.8,12+d*sin(r),rand()*3],2+rand()*3,.64,0x565952,6)}
}
// Mesh rings cross the joints, so the skin stays continuous throughout a stride.
function explorer(X,Y,r,player=true){
 let t=player?stridePhase:0,s=player?min(1,pace/2.8):0,run=player?limit((pace-3)/2,0,1):0
 if(player)r+=.073*s*sin(t)+.23*motion.roll-motion.turn*.53
 let touch=player&&gesture>0?sin(gesture*pi/.9):0,drink=['bandage','kit'].includes(actionName)
 let crouch=player?limit(motion.crouch+motion.land*.38+touch*(drink?0:.81),0,1):.6
 let recoil=player?limit(hurt-.96,0,.8):0,limp=player&&P.injury?max(0,sin(t))*.048:0
 let dz=player&&air>0?.37*sin(air*pi/.67):0
 let hips=.484-.18*crouch-.018*s*cos(2*t)-limp*s,lean=.027+run*.054+.035*motion.lean+.118*crouch-recoil*.085
 function pt(u,v,z){
 let yaw=r
 if(player){
  let p=limit((z-hips)/.26,0,1),q=limit((z-hips-.253)/.065,0,1)
  yaw+=.105*s*cos(t)*(p-.55)+q*motion.turn*.8
  u+=.017*s*sin(t)+p*.038*motion.roll+.02*recoil*p
  z+=.022*motion.roll*u-p*.022*motion.land
 }
 return [X-sin(yaw)*u+cos(yaw)*v,Y+cos(yaw)*u+sin(yaw)*v,z+dz]
 }
 function skin(rows,c,n=10){
 let prev
 for(let [u,v,z,w,d] of rows){
 let chain=[]
 for(let i=0;i<n;i++)chain.push(pt(u+w*cos(tau*i/n),v+d*sin(tau*i/n),z))
 if(prev)for(let i=0;i<n;i++){let j=(i+1)%n;quad(prev[i],prev[j],chain[j],chain[i],c)}
 prev=chain
 }}
 let coat=player?0x965027:0x55705e,pants=0x3a474c,flesh=0xbf8057,leather=0x39261f,strap=0x574033
 let shoulders=hips+.254+.005*sin(T*2.4)-.045*crouch
 skin([[0,0,hips-.075,.093,.07],[0,0,hips-.02,.105,.078],[0,lean*.45,hips+.063,.088,.068],[0,lean,shoulders-.06,.127,.076],[0,lean,shoulders,.143,.066],[0,lean,shoulders+.036,.062,.048],[0,lean,shoulders+.042,.008,.014]],coat,16)
 for(let j=0;j<6;j++){
 let u=lean*(.52+j*.084)+.074
 let anchor=pt(0,u,hips+.06+j*.028)
 box(anchor[0],anchor[1],anchor[2],.012,.009,.02,0x523423,r)
 }
 for(let k of [-1,1]){
 let q=pt(.048*k,lean*.88+.069,shoulders-.114)
 box(q[0],q[1],q[2],.018,.043,.053,0x7b4021,r)
 box(q[0],q[1],q[2]+.04,.022,.048,.016,0xb86332,r)
 }
 skin([[0,0,hips-.01,.109,.084],[0,0,hips+.023,.108,.083]],leather)
 // Jacket darts, collar, waist folds and stitched hem
 for(let j=0;j<4;j++)skin([[0,lean*.42,hips+.019+j*.013,.107-j*.004,.082-j*.003],[0,lean*.44,hips+.027+j*.013,.098-j*.003,.078-j*.003]],j%2?0x81391d:coat,16)
 skin([[0,lean,shoulders-.01,.091,.076],[0,lean-.01,shoulders+.023,.082,.067],[0,lean-.014,shoulders+.044,.073,.061],[0,lean,shoulders+.029,.051,.051]],0x473128,16)
 let head=shoulders+.109+.004*s*cos(t),neck=lean+.018
 // Portrait mesh. Local coordinates are shared by the in-game and field views.
 const face=(u,v,z)=>pt(u,neck+v,head+z)
 function ovalPart(u,v,z,w,d,h,c,n=12){
  let rows=[]
  for(let j=0;j<7;j++){let b=pi*(j/6-.5);rows.push([u,neck+v,head+z+h*sin(b),w*cos(b),d*cos(b)])}
  skin(rows,c,n)
 }
 skin([[0,lean,shoulders,.044,.039],[0,neck,head-.074,.036,.04],[0,neck+.018,head-.062,.027,.04],[0,neck+.017,head-.052,.043,.052],[0,neck+.011,head-.021,.054,.056],[0,neck+.006,head-.006,.058,.062],[0,neck+.005,head+.012,.058,.058],[0,neck,head+.026,.059,.066],[0,neck-.002,head+.059,.052,.055],[0,neck,head+.079,.019,.026]],flesh,24)
 // Scarf and chest webbing
 skin([[0,lean,shoulders-.019,.088,.083],[0,lean+.01,shoulders+.013,.082,.077],[0,lean+.005,shoulders+.024,.067,.069],[0,lean+.004,shoulders+.04,.062,.06]],0x6b2923,24)
 for(let j=0;j<4;j++)tube(pt(-.058,lean+.037,shoulders+.014+j*.006),pt(.026,lean+.079,shoulders-.012+j*.006),.006,.005,0xa3422b,7)
 for(let k of [-1,1]){
 let A=pt(.085*k,lean+.027,shoulders+.016),B=pt(.072*k,lean+.071,shoulders-.058),C=pt(.061*k,lean*.56+.068,hips+.053)
 tube(A,B,.016,.014,leather);tube(B,C,.014,.012,leather)
 tube(plus(B,sub(C,B),.2),plus(B,sub(C,B),.31),.017,.017,0xcc9b57)
 for(let j=0;j<3;j++)tube(pt(k*.116,lean+.032,shoulders-.03-j*.009),pt(k*.142,lean+.024,shoulders-.042-j*.009),.004,.004,0x66361e,5)
 }
 // Sideburns, hairline and swept fringe
 skin([[0,neck-.033,head-.046,.037,.038],[0,neck-.03,head-.01,.055,.05],[0,neck-.018,head+.031,.062,.062],[0,neck-.006,head+.057,.064,.071],[0,neck-.009,head+.081,.045,.048],[0,neck,head+.094,.003,.004]],0x261b18,22)
 for(let j=0;j<54;j++){
 let angle=j*2.39996,dx=cos(angle),dy=sin(angle)
 let root=face(dx*.041,dy*.047-.009,.078+.006*sin(j*4))
 let mid=face(dx*.059-.007,dy*.063-.006,.048+.013*sin(j*7))
 let tip=face(dx*.058-.009,dy*.065-.005,.002+.042*dy+.011*cos(j*16))
 let pigment=[0x39261c,0x261c1a,0x19171a,0x4a3022][j%4]
 tube(root,mid,.013,.009,pigment,5);tube(mid,tip,.009,.001,pigment,5)
 }
 tube(face(0,.061,.02),face(0,.078,-.019),.004,.009,0xd09263,10)
 ovalPart(0,.071,-.019,.012,.008,.006,0xc78457)
 ovalPart(0,.065,-.036,.019,.005,.003,0x733b32)
 ovalPart(0,.065,-.04,.014,.004,.0025,0xac614e)
 let blinkNow=sin(T*1.82)>.993||hurt>1.53
 for(let k of [-1,1]){
 ovalPart(.058*k,-.003,-.008,.009,.012,.019,0xae6543)
 ovalPart(.063*k,.004,-.006,.004,.007,.011,0x744330)
 let ex=.024*k
 ovalPart(ex,.059,.003,.013,.004,.005,0x593421)
 if(!blinkNow){
 ovalPart(ex,.061,.003,.0105,.003,.0032,0xba9c7a)
 ovalPart(ex,.065,.003,.0039,.002,.0039,0x221d19)
 ovalPart(ex+.001,.067,.004,.001,.0007,.001,0xe8dca7,6)}
 tube(face(.009*k,.066,.013),face(.033*k,.058,.019),.0037,.004,0x352620)
 tube(face(.033*k,.058,.019),face(.047*k,.044,.014),.004,.0015,0x352620)
 // Sideburn and jaw contour
 tube(face(.054*k,.016,-.014),face(.049*k,.022,-.034),.005,.002,0x563323,6)
 // Foot support phase, bent-knee solution and roll from heel to toe.
 let cycle=t+k*pi/2,swing=max(0,cos(cycle))
 let planted=2*Math.asin(sin(cycle))/pi
 let stride=cos(cycle)>0?sin(cycle):planted
 let step=s*stride*(forward<-.2?-1:1)*max(.17,1-abs(motion.roll)*.81)
 let lift=swing*swing*s*(.079+.096*run)*(k<0&&P.injury?.49:1)+dz*(k<0?.36:.09)
 let ankle=step*(.206+run*.038-.067*crouch)-.022-.04*crouch-.057*run*swing
 let footX=.061*k+motion.roll*s*stride*.118,kx=(.053*k+footX)*.5
 let fall=hips-(.078+lift),span=max(.02,hypot(fall,ankle)),bend=Math.sqrt(max(0,.212**2-(span*.5)**2))
 let knee=ankle*.5+bend*fall/span,kz=hips-fall*.5+bend*ankle/span
 skin([[.053*k,0,hips,.057,.073],[kx*.44+.053*k*.56,knee*.39,hips*.62+.38*kz,.055,.067],[kx,knee*.86,kz+.05,.045,.055],[kx,knee,kz,.046,.046],[kx,knee-.009,kz-.021,.045,.051],[kx,knee-.003,kz-.035,.039,.044],[kx*.54+footX*.46,ankle*.44+knee*.56,.59*kz+.41*(.08+lift),.044,.05],[footX,ankle,.097+lift,.032,.034]],pants,12)
 let cargo=pt(.107*k,knee*.44,hips-.069)
 box(cargo[0],cargo[1],cargo[2]-.037,.077,.018,.083,0x3c494b,r)
 box(cargo[0],cargo[1],cargo[2]+.015,.085,.024,.021,0x526059,r)
 skin([[footX,ankle+.022,.007+lift,.039,.075],[footX,ankle+.022,.021+lift,.041,.075]],0x1e2022)
 skin([[footX,ankle+.022,.021+lift,.04,.074],[footX,ankle+.024,.042+lift,.041,.072],[footX,ankle,.071+lift,.034,.044],[footX,ankle,.116+lift,.039,.039],[footX,ankle,.124+lift,.035,.036]],0x503427,12)
 for(let j=0;j<2;j++)skin([[footX,ankle,.094+lift+j*.017,.041,.042],[footX,ankle,.104+lift+j*.017,.039,.04]],0x342721)
 let arm=-step*(.092+run*.054),reach=k==1?touch:0,el=lean+arm-.032+reach*.126,wrist=el+.065+.16*reach+.065*run
 let ez=shoulders-.145+.08*reach,wz=ez-.119+.123*run+.023*s*sin(cycle+.73)+reach*(drink?.222:-.07)
 if(torch&&k==1&&player){wz=shoulders-.075;wrist+=.1}
 let outer=.15*k+side*.017
 let med=drink
 let usePose=touch*Number(drink)
 if(k==1&&drink){outer*=1-.73*usePose;wrist+=usePose*((med?.14:.084)+lean-wrist);wz+=usePose*((med?shoulders-.14:head-.034)-wz)}
 if(k==-1&&med){outer+=.163*touch;wrist+=.085*touch;wz+=.139*touch}
 let elbowX=k*(.154+.032*run+.016*touch+dz*.09)+.005*sin(T*2.2)
 skin([[.115*k,lean,shoulders+.011,.028,.029],[.131*k,lean,shoulders-.025,.052,.055],[elbowX,el,ez,.034,.038],[elbowX,el+.01,ez-.012,.039,.04]],coat)
 let toss=player&&k==1&&watcher.lure?limit((4.2-watcher.lure.time)/.54,0,1):0
 let hand=pt(outer,wrist+sin(pi*toss)*.223,wz+sin(toss*pi)*.28)
 let elbow=pt(elbowX,el,ez),forearm=plus(elbow,sub(hand,elbow),.38)
 tube(elbow,forearm,.034,.031,flesh,10);tube(forearm,hand,.031,.018,flesh,10)
 tube(elbow,plus(elbow,sub(hand,elbow),.21),.04,.038,0x55342c,10)
 tube(plus(hand,sub(elbow,hand),.15),hand,.025,.024,0x312821)
 for(let l=0;l<4;l++)tube(plus(hand,[cos(r),sin(r),-.4],.021+.006*l),plus(hand,[cos(r),sin(r),-.94],.039+.004*l),.006,.005,0x653a26,5)
 tube(hand,plus(hand,[cos(r),sin(r),-.5],.046),.024,.019,leather)
 if(k<0){
 let watch=plus(hand,sub(elbow,hand),.17)
 tube(plus(watch,[.008*sin(r),-.008*cos(r),0]),plus(watch,[.022*sin(r),-.022*cos(r),0]),.013,.014,0x9aa9ab,8)
 }
 if(k===1&&player&&P.bleed>0&&P.wound=="arm")tube(elbow,plus(hand,[0,0,0]),.035,.023,0x822822,8)
 if(k===1&&player&&torch)tube(hand,plus(hand,[cos(r),sin(r),0],.116),.022,.038,0x222324)
 if(k===1&&player&&touch>.06){
  if(drink)tube(plus(hand,[0,0,-.025]),plus(hand,[0,0,.082]),.035,.028,0xeee5ca)
  else if(lastPickup&&lastPickup.label==actionName&&lastPickup.kind=='loot'){
   let p=limit((.9-gesture)/.49,0,1),to=[lastPickup.u,lastPickup.v,.14]
   let grip=plus(to,sub(hand,to),p*p*(3-2*p))
   box(grip[0],grip[1],grip[2],.21*touch,.13*touch,.1*touch,0xc59858,r)
  }
 }
 tube(pt(.077*k,lean-.067,shoulders-.084),pt(.082*k,lean,shoulders+.023),.019,.016,strap)
 }
 // Canvas pack follows the torso with secondary bounce.
 let pack=lean-.095-.011*s*sin(2*t-.42),top=shoulders-.013+.011*s*cos(2*t-.42)-.022*motion.land
 skin([[0,pack,top-.235,.068,.035],[0,pack,top-.219,.097,.058],[0,pack,top-.064,.102,.069],[0,pack,top-.018,.091,.054],[0,pack,top,.046,.031]],0x5e5036,14)
 skin([[0,pack-.044,top-.206,.076,.02],[0,pack-.056,top-.19,.083,.032],[0,pack-.057,top-.114,.081,.035],[0,pack-.053,top-.098,.07,.031]],0x776447,14)
 skin([[0,pack-.028,top-.123,.078,.069],[0,pack-.028,top-.066,.102,.065],[0,pack-.02,top-.016,.09,.054]],0x7f694a,12)
 for(let k of [-1,1]){
 let q=pt(.049*k,pack-.088,top-.15)
 box(q[0],q[1],q[2]-.038,.012,.019,.153,leather,r);box(q[0],q[1],q[2],.017,.022,.016,0xe2ad62,r)
 tube(pt(k*.096,pack,top-.195),pt(k*.096,pack,top-.09),.031,.026,k>0?0x627779:0x473c27,9)
 }
 tube(pt(-.117,pack,top),pt(.117,pack,top),.034,.034,0x475450,12)
 ellipse(X,Y,.011,.17,.115,0x27231e,.7)
 if(!inside(X,Y)&&!P.layer){
  for(let j=0;j<18;j++)ellipse(X+.049*j,Y+.031*j,.005,.139,.091,0x392b22,.82)
 }
 for(let j=-2;j<=2;j++){
  let q=pt(j*.025,pack-.093,top-.065)
  box(q[0],q[1],q[2],.007,.003,.069,0x8a6c47,r)
 }
 for(let j of [-1,1]){
  let q=pt(j*.092,pack,top)
  tube(plus(q,[sin(r)*.009,-cos(r)*.009,0]),plus(q,[-sin(r)*.009,cos(r)*.009,0]),.036,.036,leather,10)
 }
 if(player&&P.bleed>0)for(let i=0;i<4;i++){let t=(T*1.8+i*.26)%1
 let q=pt(-.065,.015,.29*(1-t));tube(q,plus(q,[0,0,.026]),.009,.006,0x9c1d17,4)}

}
function props(){
 if(!P.layer){
 let t=S.open?limit((P.time-(S.openedAt??-10))/.83,0,1):0,angle=t*t*(3-2*t)*1.52
 let X=12.5-.5*sin(angle),Y=9+.5*cos(angle)
 box(X,Y,0,.084,1,1.68,0x442820,angle)
 for(let k of [-1,1])for(let z of [.13,.89])box(X+.045*k*cos(angle),Y+.045*k*sin(angle),z,.028,.76,.63,0x663e25,angle)
 box(X+.086*cos(angle)-.347*sin(angle),Y+.086*sin(angle)+.347*cos(angle),.674,.094,.056,.065,0xe0a658,angle)
 }
 for(let o of things.concat(trees)){
 let {u,v,kind,id}=o;if(kind==='trace'||kind==='imprint'||kind=='tree'||hypot(u-x,v-y)>17)continue
 let mat=0x784729
 if(kind=="hazard"){for(let j=0;j<9;j++){let r=j*2.4;tri([u+cos(r)*.18,v+sin(r)*.19,.017],[u+cos(r+.7)*.21,v+sin(r+.7)*.2,.017],[u+cos(r)*.067,v+sin(r)*.11,.04+.08*sin(r)**2],j%2?0xb1f1ff:0xac552f,1.6)}continue}
 if(kind=='door')continue
 if(kind=='person'){explorer(u,v,pi*.68,false);continue}
 if(kind=='boat'){v+=.54;let lift=.015*sin(T*1.3)
 for(let q of [-1,1]){
  tube([u+.43*q,v-.61,.28+lift],[u,v-1.04,.49+lift],.037,.031,0xcfa773,6)
  tri([u+.43*q,v-.61,.27+lift],[u,v-1.04,.49+lift],[u,v-.66,0],0x744126)
  tube([u-.3*q,v-.5,.3],[u+.4*q,v+.67,.35],.023,.02,0x9c794f,7)}
 for(let i of [-1,1])box(u+i*.45,v,.01,.06,1.34,.31,mat);box(u,v,.03,.94,1.31,.09,mat);box(u,v+.5,.09,.93,.18,.25,mat);continue}
 if(kind=='camp'){for(let k of [-1,1])quad([u,v-.48,.83],[u,v+.48,.83],[u+k*.61,v+.48,0],[u+k*.61,v-.48,0],0xb78139);continue}
 if(kind=='stairs'){for(let q of [-.25,.25])box(u+q,v,0,.06,.06,1.57,mat);for(let j=0;j<8;j++)box(u,v,j*.2,.5,.05,.04,0xb4864b);continue}
 if(kind=='bed'||kind=='chair'||kind=='table'){
 let h=kind=='table'?.47:.28,w=kind=='chair'?.36:.82,d=kind=='bed'?1:.39
 box(u,v,h,w,d,.067,mat);for(let m of [-1,1])for(let n of [-1,1])box(u+m*w*.43,v+n*d*.42,0,.041,.043,h,mat)
 if(kind=='bed'){
 box(u,v,h+.07,w,d,.09,0xb5a185);box(u,v-.3,h+.16,.54,.2,.08,0xd3bc91,-.11)
 box(u,v-.5,.01,w,.06,.62,0x61371f)
 for(let j=0;j<13;j++)box(u+(.5-j/12)*w,v+.197,h+.143,.073,.61,.039+.016*sin(j*2),j%3?0x354b50:0x495c61)
 for(let k of [-1,1])box(u+k*.403,v+.195,.11,.025,.607,.34,0x344549)
 }
 if(kind=='chair')box(u,v-.17,h,.34,.05,.47,mat)
 continue}
 if(kind=='altar'){
 box(u,v,0,.66,.43,.53,mat);box(u,v,.53,.71,.46,.05,0x39241c)
 for(let k of [-1,1])box(u+.296*k,v+.227,.03,.027,.03,.49,0xb5813c)
 for(let j=-1;j<=1;j++){let q=u+j*.209
 tube([q,v,.59],[q,v,.63],.095,.076,0xe9aa40);tube([q,v,.63],[q,v,.746],.076,.05,0xc58b34);tube([q,v,.747],[q,v,.784],.038,.019,0xf4c77a)}
 continue}
 if(kind==='book'){
 let level=['journal','chart','diary'].includes(id)?.49:.02
 box(u,v,level,.29,.21,.038,0x492820,.16);box(u,v,level+.04,.258,.185,.014,0xe5c991,.16,1.3)
 for(let j=0;j<5;j++)box(u,v-.054+j*.023,level+.056,.165,.005,.003,0x55392b,.16)
 }else if(kind==='frame'){
 box(u,v,.01,.29,.044,.28,mat);box(u,v+.023,.04,.24,.019,.22,0xdec38c)
 for(let k of [-1,1])tube([u+.054*k,v+.045,.059],[u+.054*k,v+.045,.17],.046,.024,0x51342e)
 }else if(id==='drawer'){
 box(u,v,.491,.23,.087,.045,0xc99c4d);tube([u-.07,v,.55],[u+.07,v,.55],.019,.019,0xffd894)
 }

 else {box(u,v,.01,.33,.27,.23,mat);for(let j of [-1,1])box(u+j*.11,v,.01,.03,.28,.245,0xc19b65)}
 let star=["journal","chart","diary","drawer","kit"].includes(id)?.61:.39;if(id)tube([u,v,star],[u,v,star+.08+.028*sin(T*3)],.023,.003,0xffda72,5,3)
 }
 for(let [u,v] of pits){ellipse(u,v,.015,.47,.47,0xc45a30,1.45);ellipse(u,v,.018,.423,.42,0x100c0b)}
 if(!P.layer){
 // Ripples and patches of reflected sky beyond the landing
 for(let i=0;i<31;i++)for(let j=0;j<8;j++){
 let u=-15+i*2,v=25+j*1.25
 let node=(x,y)=>[x,y,-.15+.071*sin(x*2+y+T*2)+.06*sin(y*4.5+T*1.5)]
 let A=node(u,v),B=node(u+2,v),C=node(u+2,v+1.25),D=node(u,v+1.25)
 quad(A,B,C,D,0x326476,.97+.16*sin(j+T+i))
 if((i+j)%3==0)tri(plus(A,[0,0,.01]),plus(B,[0,0,.01]),plus(A,[.1,.06,.013]),0xb2d5cf)
 }
 for(let j=0;j<16;j++){let u=9+sin(j*71)*3,v=24.3+(j%4)*.18;box(u,v,.01+.016*sin(T*2+j),.42,.05,.015,0x71a9aa)}
 for(let j of [9,11,17,19])for(let k of [-1,1]){
 let u=j+.5+k*.34
 quad([u-.09,14.97,1.29],[u+.08,14.97,1.29],[u+.08+.06*sin(T+j),14.97,.54],[u-.09+.06*sin(T+j),14.97,.54],0x795641)}
 }
 for(let [u,v,t] of stains)ellipse(u,v,.012,.076*t,.046*t,0x771916)
 if(flock>0&&!P.layer){
  for(let j=0;j<10;j++){
   let q=(2.25-flock)*.61-j*.049
   if(q<0||q>1)continue
   let u=14.5+.55*sin(j*24+q*5),v=9.8+5.3*q,z=1.16+.11*cos(j*13+q*8)
   tube([u,v-.06,z],[u,v+.06,z],.026,.039,0x130e1b,5)
   for(let k of [-1,1]){
    let tip=[u+k*.19,v-.025,z+.123*sin(T*34+j)]
    tri([u,v+.055,z],tip,[u+k*.08,v-.09,z-.03],0x1a1321)
    tri([u,v+.055,z],[u+k*.08,v-.09,z-.03],[u,v-.065,z],0x251627)
   }
  }
 }
 if(panic>0)keeper()
}
function keeper(){
 const [u,v]=g,r=P.i===1?Math.atan2(y-v,x-u):watcher.angle,ca=cos(r),sa=sin(r),time=T*(stun>0?.34:1)
 const swing=sin(time*4.7),z=.1+.038*sin(time*3.7),reach=limit(2.4-hypot(x-u,y-v),0,1)
 const pt=(i,j,k)=>[u-sa*i+ca*j,v+ca*i+sa*j,k+z]
 function ring(h,w,d,lean=0,rag=0){
 return Array.from({length:28},(_,j)=>{
 let a=tau*j/28,b=sin(a*7+time*.7),wind=rag*sin(time*3+j*.7)
 return pt(w*(1+.094*b)*cos(a),lean+d*(1+.08*b)*sin(a)+wind*.25,h+rag*(.42*b+sin(j*17)*.47))})
 }
 function cloak(rows,base){
 for(let l=1;l<rows.length;l++)for(let i=0;i<28;i++){
 let j=(i+1)%28;quad(rows[l-1][i],rows[l-1][j],rows[l][j],rows[l][i],base,.89+.16*sin(i*1.34))}
 }
 cloak([ring(.044,.235,.205,-.13,.15),ring(.35,.156,.123,-.063,.067),ring(.6,.105,.098),ring(.81,.208,.105,.028),ring(.88,.16,.098,.047),ring(.9,.055,.076,.04)],0x26313a)
 cloak([ring(.61,.245,.167,.016,.068),ring(.85,.224,.148,.03),ring(.919,.11,.078,.045)],0x443d34)
 cloak([ring(.838,.135,.138,.058),ring(.986,.123,.124,.078),ring(1.088,.085,.095,.069),ring(1.132,.005,.006,.06)],0x172330)
 // Carved shell mask with a forehead seam, two recessed sockets and luminous pupils.
 tube(pt(0,.195,.876),pt(0,.203,1.04),.048,.09,0xe5cda6,12)
 if(pref.horror){
  let jaw=.883-.049*reach-.013*sin(time*6)
  tube(pt(0,.264,jaw),pt(0,.274,.95),.022,.029,0x100d12,9)
  for(let j=-2;j<=2;j++)tube(pt(.009*j,.301,.946),pt(.009*j,.303,.937-.004*cos(j*2)),.004,.001,0xd6c7a4,4)
  for(let s of [-1,1]){
   tube(pt(s*.032,.278,.97),pt(s*.046,.263,.95),.003,.002,0x30232a,4)
   tube(pt(s*.046,.263,.95),pt(s*.035,.257,.916),.002,.001,0x30232a,4)
  }
 }
 tube(pt(0,.248,.915),pt(0,.262,1.045),.006,.009,0xaa823a,5)
 for(let s of [-1,1]){
 let socket=pt(.038*s,.274,.986)
 tube(socket,pt(.038*s,.286,.986),.026,.023,0x171311,9)
 tube(pt(.038*s,.287,.986),pt(.038*s,.292,.986),.01,.009,stun>0?0x7cbddc:0xff8122,8,3)
 const elbow=pt(.269*s,.032+.064*s*swing,.568+.092*reach)
 const palm=pt(s*(.24+.068*sin(time*2)),.166+reach*(pref.horror?.36:.266),.373+reach*.35+.048*s*swing)
 tube(pt(.171*s,.032,.818),elbow,.089,.059,0x302f32)
 tube(elbow,palm,.049,.025,0x85725e)
 for(let j=0;j<5;j++)tube(plus(palm,[.012*(j-2)*sa,-.012*(j-2)*ca,0]),plus(palm,[.08*ca+(j-2)*.019*sa,.08*sa-(j-2)*.019*ca,-.083+.017*sin(time*5+j)]),.009,.002,0xccbb97,4)
 for(let j=0;j<4;j++)tube(pt(.066*s,.065,1.032),pt(s*(.13+j*.03),.034+j*.02,1.256-j*.055+.022*sin(j*11)),.016,.002,0x987546,6)
 }
 for(let j=-4;j<=4;j++)tube(pt(j*.016,.174,.865),pt(j*.021,.187,.728+.012*abs(j)+.02*sin(time*3+j)),.006,.009,0xae813a,5)
 ellipse(u,v,.014,.218,.148,0x16171b,.65)
 let lure=watcher.lure
 if(lure){
  let f=limit((4.2-lure.time)/.48,0,1),q=lure.x*(1-f)+lure.u*f,r=lure.y*(1-f)+lure.v*f,h=.044+.76*(1-f)+.48*sin(f*pi)
  tube([q,r,h-.027],[q,r,h+.024],.046,.025,0xada89c,6)
  for(let j=0;j<6&&f===1;j++){let a=time*3+j*1.047;let d=.14+.035*sin(time*6)
   tri([q+cos(a)*d,r+sin(a)*d,.03],[q+cos(a+.57)*d,r+sin(a+.57)*d,.03],[q+cos(a)*(.028+d),r+sin(a)*(.028+d),.03],0xffc464,2)}
 }
}
let cells=[],lamplight=new WeakMap()
function tileScene(){
 // Two linear passes. The staging array dies after upload. No JS arrays per cell.
 const tiles=new Map(),ids=new Int32Array(scene.length/18)
 for(let i=0;i<scene.length;i+=18){
  let u=floor(scene[i]/3),v=floor(scene[i+1]/3),key=u+v*256
  let c=tiles.get(key)
  if(!c){c={u:3*u+1.5,v:3*v+1.5,r2:4.6,minZ:1e5,maxZ:-1e5,count:0,id:tiles.size};tiles.set(key,c)}
  ids[i/18]=c.id;c.count+=3
  for(let k=i;k<i+18;k+=6){
   let dx=scene[k]-c.u,dy=scene[k+1]-c.v,z=scene[k+2]
   c.r2=max(c.r2,dx*dx+dy*dy);c.minZ=min(c.minZ,z);c.maxZ=max(c.maxZ,z)
  }
 }
 cells=Array.from(tiles.values())
 let offset=0,sorted=new Float32Array(scene.length)
 for(let c of cells){
  c.first=offset/6;c.offset=offset;c.r=Math.sqrt(c.r2)
  c.z=(c.maxZ+c.minZ)*.5;c.half=(c.maxZ-c.minZ)*.5
  offset+=c.count*6
 }
 for(let i=0;i<scene.length;i+=18){
  let c=cells[ids[i/18]]
  for(let k=i;k<i+18;k++)sorted[c.offset++]=scene[k]
 }
 scene=sorted
 for(let c of cells){
 let n=c.count*6
 c.data=scene.subarray(c.first*6,c.offset)
 if(!gpu&&(!fast||pref.quality<2)&&(P.i>=3||P.layer===3)){
  const heat=new Float32Array(n/18)
  for(let t=0;t<n;t+=18)for(let [u,v,z] of sites.lamps){
   let dx=c.data[t]-u,dy=c.data[t+1]-v,dz=c.data[t+2]-z
   heat[t/18]+=.72/(.41+dx*dx+dy*dy+dz*dz)
  }
  lamplight.set(c.data,heat)
 }
 }
}
function drawTiles(gl=null,submit=null){
 if(mode==="outfit")return
 let tanX=w/(2*focal),tanY=h/(2*focal),first=-1,end=0
 if(!gl){
  for(let c of cells)c.depth=(c.u-eye[0])**2+(c.v-eye[1])**2
  cells.sort((a,b)=>a.depth-b.depth)
 }
 for(let c of cells){
  let dx=c.u-eye[0],dy=c.v-eye[1],dz=c.z-eye[2]
  // Conservative finite cylinder vs all four frustum planes, including steep pitch.
  let far=dx*dir[0]+dy*dir[1]+dz*dir[2]+c.r+abs(dir[2])*c.half
  if(far<.065||abs(dx*right[0]+dy*right[1])>far*tanX+c.r)continue
  let vert=dx*up[0]+dy*up[1]+dz*up[2]
  if(abs(vert)>tanY*far+c.half+c.r*abs(dir[2]))continue
  if(!gl){if(submit)submit(c);else drawSoftware(c.data);continue}
  // Merge adjacent visible ranges to reduce driver traffic.
  if(first<0)first=c.first
  else if(end!==c.first){gl.drawArrays(gl.TRIANGLES,first,end-first);first=c.first}
  end=c.first+c.count
 }
 if(first>=0)gl.drawArrays(gl.TRIANGLES,first,end-first)
}
let surfaceIDs,shades=new Float32Array(65536),faceCount=0
// Finish a pixel once after depth testing. Material IDs keep overdraw cheap.
function resolveLight(){
 let img=image.data,isCity=P.i===2,fr=isCity?53:84,fg=isCity?67:124,fb=isCity?84:139
 let ex=eye[0],ey=eye[1],ez=eye[2],rx=right[0]/focal,ry=right[1]/focal
 let falloff=1/(h*h*.067),range=pref.shadowRange,flash=torch,high=pref.quality>=2
 let actorX=x,actorY=y,surface=climate.surface
 let wet=wetness,centre=h*.5+focal*dir[2]/max(.05,up[2]),phase=T*25|0
 let horizon2=centre*2,stoneLand=P.i>=3&&P.i!==5&&P.i!==6,studio=mode==='outfit'
 let cityReflection=isCity&&P.layer===0
 for(let j=0;j<h;j++){
  let sy=h*.5-j,dy=sy/focal,vx=dir[0]+dy*up[0],vy=dir[1]+dy*up[1],vz=dir[2]+dy*up[2]
  for(let idx=j*w,end=idx+w,col=-w*.5;idx<end;idx++,col++){
   let inv=zbuf[idx],p=idx<<2
   if(!inv){img[p+3]=0;continue}
   let f=surfaceIDs[idx],flags=shades[f+3],d=1/inv
   let fog=min(.93,haze*d)
   let X=ex+(vx+col*rx)*d,Y=ey+(vy+col*ry)*d,Z=ez+vz*d
   let shade=0
   if(!(flags&1)&&d<range){
    let u=(X+Z*1.35+1)*32+.5|0,v=(Y+Z*.84+1)*32+.5|0
    if((u>>>0)<1023&&(v>>>0)<1023){
     let k=(v<<10)+u,r=Z*48+3
     shade=high?((shadow[k]>r)+(shadow[k+1]>r)+(shadow[k+1024]>r)+(shadow[k+1025]>r))*.25:+(shadow[k]>r)
     shade*=min(1,(range-d)*.5)
    }
   }
   let pattern=grain[((((flags&2?Z:Y)*194|0)&255)<<8)+(((X+Y*.19)*91|0)&255)]-130
   let gain=(1-fog)*(1+pattern*(flags&4?.00083:flags&8?.00255:.0013))*(1-shade*.49)
   let soil=!(flags&7)&&Z<.045&&!studio,sheen=0,add=0,lookup=0
   if(soil){
    gain*=1-.43*max(0,1-(X-actorX)*(X-actorX)*15.21-(Y-actorY)*(Y-actorY)*25)
    let m=((((Y*63|0)&255)<<8)+((X*63|0)&255))<<2
    let height=surface[m+2],cavity=surface[m+3]
    gain*=.69+height*.00215+(surface[m]-128)*.0017
    if(wet>.01&&abs(Z)<.038){
     let pooled=limit((cavity-96)*.013,0,1)
     let strength=wet*(cityReflection?.85:stoneLand?.64:.43)
     gain*=1-.34*strength
     let row=horizon2-j+((grain[((j+phase)*57+idx*3)&65535]-128)*.046)|0
     if(row>=0&&row<j&&row<h){
      lookup=(idx+(row-j)*w)<<2
      if(img[lookup+3])sheen=strength*(.11+.57*pooled)*min(1,d*.28)
     }
     add=strength*pooled*13
    }
   }else if(!(flags&4)){
    let tex=((((Z*75|0)&255)<<8)+(((X+Y)*84|0)&255))<<2
    gain*=.815+surface[tex+2]*.0014+(surface[tex]-126)*.0013
   }
   if(flash)gain+=max(0,1.48-(col*col+sy*sy)*falloff-.11*d)
   let r=shades[f]*gain*1.08+fog*fr,g=shades[f+1]*gain+fog*fg,b=shades[f+2]*gain*(1+shade*.38)+fog*fb
   if(sheen>0){
    r+=sheen*(img[lookup]-r*.64)
    g+=sheen*(img[lookup+1]-g*.64)
    b+=sheen*(img[lookup+2]-b*.64)
   }
   img[p]=r+add*.61;img[p+1]=g+add*.86;img[p+2]=b+add;img[p+3]=255
  }
 }
}
function drawSoftware(data){
 let t=0
 // Project, clip near plane, then fill screen spans with reciprocal depth.
 let ox=eye[0],oy=eye[1],oz=eye[2],sx=right[0],sy=right[1],ux=up[0],uy=up[1],uz=up[2],dx=dir[0],dy=dir[1],dz=dir[2]
 function vertex(j,p){
  let X=data[j]-ox,Y=data[j+1]-oy,Z=data[j+2]-oz
  p[0]=X*sx+Y*sy;p[1]=X*ux+Y*uy+Z*uz;p[2]=X*dx+Y*dy+Z*dz
 }
 let heat=lamplight.get(data),img=image.data,rx=right[0]/focal,ry=right[1]/focal
 let A=[.1,.1,.1],B=[.1,.1,.1],C=[.1,.1,.1],trio=[A,B,C]
 let high=pref.quality>=2
 for(;t<data.length;t+=18){
 vertex(t,A);vertex(t+6,B);vertex(t+12,C)
 const near=.065
 if(max(A[2],B[2],C[2])<near)continue
 let q=trio
 if(min(A[2],B[2],C[2])<near){
 q=[];for(let [k,l] of [[A,B],[B,C],[C,A]]){if(k[2]>=near)q.push(k);if((k[2]<near)!=(l[2]<near))q.push(plus(k,sub(l,k),(near-k[2])/(l[2]-k[2])))}
 }
 for(let i=0;i<q.length;i++){let k=q[i];k[2]=1/k[2];k[0]=w*.5+focal*k[0]*k[2];k[1]=h*.5-focal*k[1]*k[2]}
 if(q.length===3&&
 (q[0][0]<0&&q[1][0]<0&&q[2][0]<0||q[0][0]>=w&&q[1][0]>=w&&q[2][0]>=w||
  q[0][1]<0&&q[1][1]<0&&q[2][1]<0||q[0][1]>=h&&q[1][1]>=h&&q[2][1]>=h))continue
 let fx=data[t],fy=data[t+1],fz=data[t+2]
 let warm=0
 if(P.i===2&&P.layer!==3){
  for(let [u,v,z] of fires)warm+=1.42/(1+(fx-u)**2+(fy-v)**2+(fz-z)**2)
  warm+=.42/(1+(fx-14.5)**2+(fy-18)**2)
 }else if(P.i>=3||P.layer===3){
 if(heat)warm=heat[t/18];else for(let [u,v,z] of sites.lamps)warm+=.72/(.41+(fx-u)**2+(fy-v)**2+(fz-z)**2)
 }else if(!P.i&&!P.layer&&mode!="outfit")for(let lx of [13.6,15.4])warm+=.92/(.58+((fx-lx)**2+(fy-15.94)**2+(fz-1.09)**2)*2)
 let room=!P.i&&mode!='outfit'&&inside(fx,fy),lit=room?(S.fuse?.84:.47)*(panic>0?.8:1):light
 let textile=data.buffer===stream.buffer,woodTone=data[t+3]>data[t+5]*1.29&&data[t+3]>data[t+4]&&data[t+5]>8
 if(room){
 let nearestY=fy>12?13.3:fy>8.85?10.7:7
 let lampX=fx>17?18.68:fx<12?9.64:14.5
 if(fx>17)nearestY=12.35
 if(fx<12)nearestY=10.65
 warm+=(S.fuse?1.1:.78)/(.48+(fx-lampX)**2+(fy-nearestY)**2+(fz-1.29)**2)
 }
 let wallFace=abs(data[t+2]-data[t+8])+abs(data[t+2]-data[t+14])>.05
 let red=data[t+3]*(lit+warm),green=data[t+4]*(lit+warm*.56),blue=data[t+5]*(lit+.12+warm*.18)
 let material=faceCount
 if(high){
  if(material+4>shades.length){let more=new Float32Array(shades.length*2);more.set(shades);shades=more}
  shades[material]=red;shades[material+1]=green;shades[material+2]=blue
  shades[material+3]=+(room||mode==='outfit')+2*wallFace+4*textile+8*woodTone
  faceCount+=4
 }
 for(let i=2;i<q.length;i++){
 let a=q[0],b=q[i-1],c=q[i]
 let tmp;if(a[1]>b[1]){tmp=a;a=b;b=tmp}if(b[1]>c[1]){tmp=b;b=c;c=tmp}if(a[1]>b[1]){tmp=a;a=b;b=tmp}
 let bot=min(h,Math.ceil(c[1]))
 for(let j=max(0,Math.ceil(a[1]));j<bot;j++){
 let m=j<b[1]?a:b,n=j<b[1]?b:c,f=(j-a[1])/(c[1]-a[1]),k=(j-m[1])/(n[1]-m[1])
 let l=a[0]+f*(c[0]-a[0]),r=m[0]+k*(n[0]-m[0]),u=a[2]+f*(c[2]-a[2]),v=m[2]+k*(n[2]-m[2])
 if(l>r){let tmp=l;l=r;r=tmp;tmp=u;u=v;v=tmp}
 let left=max(0,Math.ceil(l)),end=min(w,Math.ceil(r)),inc=(v-u)/(r-l||1),z=u+(left-l)*inc
 if(high){
  for(let idx=j*w+left,stop=j*w+end;idx<stop;idx++,z+=inc){
   if(z<=zbuf[idx])continue
   zbuf[idx]=z;surfaceIDs[idx]=material
  }
  continue
 }
 let dy=(h*.5-j)/focal,vx=dir[0]+dy*up[0],vy=dir[1]+dy*up[1],vz=dir[2]+dy*up[2]
 if(pref.quality<2){
  // Low and medium software fallback shades the span once per material and omits shadow PCF.
  // The reciprocal Z test, fog, grain and torch still operate at pixel scale.
  let row=j*w
  for(let col=left;col<end;col++,z+=inc){
   let idx=row+col;if(z<=zbuf[idx])continue;zbuf[idx]=z
   let fog=min(.93,haze/z),gain=(1-fog)*(.95+(grain[(idx*17)&65535]-128)*.00145)
   if(pref.quality===1&&!room&&1/z<pref.shadowRange){
    let X=eye[0]+(vx+(col-w*.5)*rx)/z,Y=eye[1]+(vy+(col-w*.5)*ry)/z,Z=eye[2]+vz/z
    let sample=(((Y+Z*.84+1)*32+.5|0)<<10)+((X+Z*1.35+1)*32+.5|0)
    if(shadow[sample]>Z*48+3)gain*=.52
   }
   if(torch)gain+=max(0,1.32-((col-w*.5)**2+(j-h*.5)**2)/(h*h*.067)-.11/z)
   let p=idx*4
   img[p]=red*gain*1.07+fog*69;img[p+1]=green*gain+fog*96;img[p+2]=blue*gain+fog*117;img[p+3]=255
  }
  continue
 }
 }
 }
 }
}
let stream=new Float32Array(65536),locations={},attrs=[],capacity=0
function movingVertices(){
 if(batch.length>stream.length)stream=new Float32Array(2**Math.ceil(Math.log2(batch.length)))
 stream.set(batch)
 return stream.subarray(0,batch.length)
}
// WebAssembly is used only for High/Ultra without WebGL. Older WebViews can
// refuse instantiation, so the JavaScript path stays complete and independent.
let fast=null,blocked=false,usingWasm=false
if(typeof WebAssembly==='object'){
 const payload=Uint8Array.from(atob('__RASTER__'),c=>c.charCodeAt(0))
 WebAssembly.instantiate(payload,{}).then(({instance})=>{
  const api=instance.exports
  fast={api,base:api.__heap_base.value}
 }).catch(()=>{blocked=true})
}
function accelerate(){
 if(pref.quality<2||blocked||!fast)return false
 try{
  const {api,base}=fast,n=w*h
  // The static input and texture offsets are independent of dynamic scale.
  const shadowAt=base+512,grainAt=shadowAt+shadow.length,mapAt=grainAt+grain.length
  const sceneAt=mapAt+climate.surface.length,motionAt=sceneAt+scene.byteLength
  const depthAt=motionAt+batch.length*4,idAt=depthAt+n*4
  const target=idAt+n*4,paint=target+n*4
  const bytes=paint+(scene.length+batch.length)/18*16
  if(bytes>48*1024*1024||!Number.isInteger(bytes))return false
  let pages=Math.ceil((bytes-api.memory.buffer.byteLength)/65536)
  if(pages>0)api.memory.grow(pages+3)
  let mem=api.memory.buffer
  if(fast.scene!==scene){
   let raw=new Uint8Array(mem)
   raw.set(shadow,shadowAt);raw.set(grain,grainAt);raw.set(climate.surface,mapAt)
   new Float32Array(mem,sceneAt,scene.length).set(scene)
   fast.scene=scene
  }
  let lamps=P.layer===3||P.i>=3?sites.lamps:P.i===2?fires:[]
  if(lamps.length>16)return false
  let config=new Float32Array(mem,base,128)
  config.set([...eye,...dir,right[0],right[1],...up,focal,light,haze,+torch,pref.shadowRange,
   wetness,x,y,(T*25|0)&65535,P.i,P.layer,+!!S.fuse,+(panic>0),+(mode==='outfit'),lamps.length])
  for(let i=0;i<lamps.length;i++)config.set(lamps[i],26+i*3)
  new Float32Array(mem,motionAt,batch.length).set(batch)
  api.begin(base,w,h,depthAt,idAt,paint)
  drawTiles(null,c=>api.raster(sceneAt+c.first*24,c.count/3,0))
  api.raster(motionAt,batch.length/18,1)
  api.resolve(target,shadowAt,grainAt,mapAt)
  image.data.set(new Uint8ClampedArray(mem,target,4*n))
  return true
 }catch(error){
  console.warn('Using JavaScript rasterizer',error);blocked=true;fast=null;return false
 }
}
function setupGPU(){
 try{
 let gl=canvas.getContext('webgl',{alpha:true,antialias:false,stencil:false,powerPreference:'high-performance'})
 if(!gl)return
 let prog=gl.createProgram()
 for(let [type,source] of [[gl.VERTEX_SHADER,`
 attribute vec3 pos,col;
 uniform vec3 eye,dir,right,up;
 uniform vec2 scale;

 varying vec3 world,color;
 void main(){
 vec3 off=pos-eye;
 float d=dot(off,dir);
 gl_Position=vec4(dot(off,right)*scale.x,dot(off,up)*scale.y,d*1.002-.13,d);
 color=col/255.;world=pos;
 }`],[gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform float ambient,haze,lamp,house;
 uniform sampler2D sunDepth,material;
 uniform vec2 actor;
 uniform float below,studioMode,town,clock,chapter,grove;
 uniform sampler2D micro,lights,mirror;
 uniform float tier,wet,reach,hasMirror,reflectionPass;
 uniform vec2 viewport;

 uniform vec3 eye,dir;
 varying vec3 world,color;
 void main(){
 if(reflectionPass>.5&&world.z<.047)discard;
 vec3 diff=world-eye; float d=length(diff);
 vec2 door=vec2(abs(world.x-14.5)-.9,world.y-15.94);
 float warm=.92/(.58+2.*(dot(door,door)+(world.z-1.1)*(world.z-1.1)));
 if(grove>.5)warm=0.;
 bool interior=grove<.5&&chapter<.5&&town<.5&&(below>.5||(world.x>7.&&world.x<22.&&world.y>=4.&&world.y<15.&&world.z<1.74));
 if(town>.5||chapter>.5){
  vec3 irradiance=texture2D(lights,clamp(world.xy/32.,0.,1.)).rgb*4.;
  float ht=max(0.,world.z);
  warm=mix(mix(irradiance.r,irradiance.g,min(ht,1.)),irradiance.b,clamp((ht-1.)*.4,0.,1.));
  warm*=.97+.052*sin(clock*6.+world.y);
 }
 float base=interior?house:ambient;
 vec2 tc=(world.xy+world.z*vec2(1.35,.84)+1.)/32.;
 float occlusion=0.;
 if(!interior&&d<reach&&reflectionPass<.5){
  float bias=world.z*48.+3.;
  float vis=1.-smoothstep(max(0.,reach-2.),reach,d);
  if(tier>1.5){
   for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    float z=texture2D(sunDepth,tc+vec2(float(i),float(j))/1024.).r;
    occlusion+=.25*step(bias,255.*z);}
  }else if(tier>.5)occlusion=step(bias,255.*texture2D(sunDepth,tc).r);
  occlusion*=vis;
 }
 vec2 uv=vec2(world.x*.37+world.y*.078,world.z*.81+world.y*.76);
 float wood=texture2D(material,uv).r-.51;
 float weave=texture2D(material,world.xy*2.8+world.z*3.).r-.5;
 float albedo=1.+(color.r>color.b*1.29?wood*.56:weave*.26);
 float contact=1.-.48*(1.-smoothstep(.04,.28,distance(actor,world.xy)))*(1.-step(.012,world.z));
 if(interior){float hh=world.y>12.?13.3:(world.y>8.85?10.7:7.);
 vec3 source=world.x>17.?vec3(18.68,12.35,1.29):(world.x<12.?vec3(9.64,10.65,1.29):vec3(14.5,hh,1.29));
 vec3 q=world-source;warm+=(house>.8?1.1:.78)/(.48+dot(q,q));}
 float grain=.97+.06*weave;
 float cone=lamp*smoothstep(.935,.993,dot(normalize(diff),dir))*max(0.,1.5-d*.12);
 vec3 finalColor=color*grain*albedo*contact*(vec3(base)*mix(vec3(1.1,1.,.93),vec3(.46,.55,.69),occlusion)+vec3(cone)+vec3(1.,.58,.22)*warm+vec3(.0,.0,.11));
 // Signed tangent slopes from the tile, diffuse sky fill and a dielectric
 // GGX specular lobe for rain-darkened paving. Keep reflected pass cheap.
 if(reflectionPass<.5&&tier>.5){
  bool ground=world.z<.045&&world.z>-.08&&!interior&&studioMode<.5;
  vec2 matUV=ground?world.xy*.248:vec2((world.x+world.y)*.34,world.z*.32);
  vec4 rough=texture2D(micro,matUV);
  finalColor*=.75+.46*rough.b+.13*(rough.r-.5);
  if(ground&&wet>.001){
   float pool=smoothstep(.38,.7,rough.a)*wet;
   vec2 slope=(rough.rg-.5)*mix(.39,.105,pool);
   vec3 V=normalize(-diff),N=normalize(vec3(slope,1.));
   float nv=max(.02,dot(N,V)),fres=.04+.96*pow(1.-nv,5.);
   vec3 env=mix(vec3(.12,.18,.23),vec3(.52,.58,.66),nv);
   if(hasMirror>.5){
    vec2 screen=gl_FragCoord.xy/viewport;
    vec2 ripple=vec2(sin(42.*world.x+clock*4.),cos(39.*world.y-clock*3.))*.0014;
    vec4 reflected=texture2D(mirror,clamp(screen+slope*.12+ripple,.004,.996));
    env=mix(env,reflected.rgb,reflected.a);
   }
   float r=mix(.73,.19,pool),a2=r*r*r*r;
   vec3 L=normalize(vec3(-.64,-.53,.58)),H=normalize(L+V);
   float nh=max(0.,dot(N,H)),nl=max(0.,dot(N,L)),den=1.+nh*nh*(a2-1.);
   float k=(r+1.)*(r+1.)*.125;
   float spec=.04*a2/(12.56637*den*den*(nv*(1.-k)+k)*(nl*(1.-k)+k));
   finalColor*=1.-.27*wet;
   finalColor=mix(finalColor,env,min(.71,(.14+.54*fres)*wet+.24*pool));
   finalColor+=vec3(1.,.83,.61)*min(.64,nl*spec*wet)*(1.-occlusion);
  }
 }
 if(studioMode>.5)finalColor=color*albedo*vec3(1.16,1.1,1.14);
 gl_FragColor=vec4(mix(finalColor,mix(vec3(.37,.48,.54),vec3(.2,.26,.33),town),min(.92,d*haze)),1.);
 }`]]){
 let shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader)
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(prog,shader)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('link')
 locations={};attrs=['pos','col'].map(n=>gl.getAttribLocation(prog,n));capacity=0;shadowTex=grainTex=normalTex=irradiance=reflection=null
 gpuWeather=rainProgram(gl);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);stat=gl.createBuffer();dyn=gl.createBuffer();program=prog;gpu=gl
 }catch(e){console.warn(e)}
}
// Store the local light field in one texture at floor, lamp and roof height.
// It is generated on a room change, replacing up to 11 evaluations per pixel.
function lightField(){
 let n=128,pixels=new Uint8Array(n*n*4),city=P.i===2&&P.layer!==3
 let lights=city?fires:P.layer===3||P.i>=3?sites.lamps:[]
 for(let [u,v,z] of lights){
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let dx=(i+.5)*.25-u,dy=(j+.5)*.25-v,r=dx*dx+dy*dy+(city?.66:.43),idx=(j*n+i)*4
   for(let c=0;c<3;c++){
    let dz=z-(c===2?3.5:c)
    pixels[idx+c]=min(255,pixels[idx+c]+Math.round((city?133:55)/(r+dz*dz)))
   }
  }
 }
 return pixels
}
function prepareMirror(gl){
 let width=floor(w*(pref.quality===3?.5:.29)),height=floor(h*width/w)
 if(!reflection)reflection={tex:gl.createTexture(),fbo:gl.createFramebuffer(),depth:gl.createRenderbuffer()}
 let q=reflection
 gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,q.tex)
 if(q.width===width&&q.height===height)return q.ok
 q.width=width;q.height=height
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 smoothTile(gl,false)
 gl.bindFramebuffer(gl.FRAMEBUFFER,q.fbo)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,q.tex,0)
 gl.bindRenderbuffer(gl.RENDERBUFFER,q.depth)
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,q.depth)
 q.ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 return q.ok
}
function smoothTile(gl,repeat){
 for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR)
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE)
}
function drawGPU(moving,rebuild){
 let gl=gpu
 let loc=n=>n in locations?locations[n]:(locations[n]=gl.getUniformLocation(program,n))
 for(let [k,v] of Object.entries({ambient:light,haze,lamp:+torch,grove:+(P.i===1),town:+(P.i===2&&P.layer!==3),clock:T,house:(S.fuse?.91:.58)*(panic>0?.8:1),tier:pref.quality,wet:wetness,reach:pref.shadowRange}))gl.uniform1f(loc(k),v)
 gl.uniform1f(loc('chapter'),P.i>=3||P.layer===3?1:0)
 gl.uniform1f(loc('studioMode'),mode==='outfit'?1:0);gl.uniform1f(loc('below'),P.layer?1:0);gl.uniform2f(loc('actor'),x,y)
 if(rebuild){
  if(!shadowTex){shadowTex=gl.createTexture();grainTex=gl.createTexture();normalTex=gl.createTexture();irradiance=gl.createTexture()}
  for(let [tex,n,arr,k] of [[shadowTex,N,shadow,0],[grainTex,256,grain,1],[normalTex,256,climate.surface,2],[irradiance,128,lightField(),3]]){
   gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,tex)
   let format=k>1?gl.RGBA:gl.LUMINANCE
   gl.texImage2D(gl.TEXTURE_2D,0,format,n,n,0,format,gl.UNSIGNED_BYTE,arr)
   smoothTile(gl,k===1||k===2)
   if(k===0)for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
  }
  for(let [k,name] of ['sunDepth','material','micro','lights'].entries())gl.uniform1i(loc(name),k)
  gl.bindBuffer(gl.ARRAY_BUFFER,stat);gl.bufferData(gl.ARRAY_BUFFER,scene,gl.STATIC_DRAW)
 }
 gl.uniform2f(loc('scale'),2*focal/w,2*focal/h)
 gl.uniform2f(loc('viewport'),w,h)
 gl.bindBuffer(gl.ARRAY_BUFFER,dyn)
 if(moving.byteLength>capacity){capacity=stream.byteLength;gl.bufferData(gl.ARRAY_BUFFER,capacity,gl.DYNAMIC_DRAW)}
 gl.bufferSubData(gl.ARRAY_BUFFER,0,moving)
 function pass(mirror,showMirror){
  gl.uniform1f(loc('reflectionPass'),+mirror);gl.uniform1f(loc('hasMirror'),+showMirror)
  // Never sample the current framebuffer. Unit 1 is the grain tile.
  gl.uniform1i(loc('mirror'),showMirror?4:1)
  gl.bindFramebuffer(gl.FRAMEBUFFER,mirror?reflection.fbo:null)
  gl.viewport(0,0,mirror?reflection.width:w,mirror?reflection.height:h)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  for(let [k,v] of Object.entries({eye,dir,right,up}))gl.uniform3fv(loc(k),v)
  for(let b of [stat,dyn]){
   gl.bindBuffer(gl.ARRAY_BUFFER,b)
   for(let i=0;i<2;i++){let l=attrs[i];gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,i*12)}
   if(b===stat)drawTiles(gl);else gl.drawArrays(gl.TRIANGLES,0,moving.length/6)
  }
 }
 let showMirror=wetness>.07&&pref.quality>=2&&pacing.scale()>.78&&!inside()&&
  (P.i===2||P.i===8||pref.quality===3)&&prepareMirror(gl)
 if(showMirror){
  // Reflect both origin and basis. Keep below-plane geometry out with the vertex shader.
  eye[2]*=-1;dir[2]*=-1;up[2]*=-1
  try{pass(true,false)}finally{eye[2]*=-1;dir[2]*=-1;up[2]*=-1}
 }
 pass(false,!!showMirror)
 let outdoors=!P.layer&&!inside()&&(P.i<3||echo.indoors<.25)
 raining=!!(gpuWeather&&pref.quality>=2&&mode!=='outfit'&&outdoors&&
  (P.i===2?(x>9&&x<20||y>11&&y<13):P.i===8||rain()||during('squall')))
 if(raining){gpuWeather(w,h,focal,T,eye,right,up,dir);gl.useProgram(program)}
}
let urban,arch,gpuWeather=null,raining=false
function glowWorld(u,v,z,size,color){
 let delta=sub([u,v,z],eye),d=dot(delta,dir)
 if(d<.32||!watcher.clear(x,y,u,v))return
 let px=w/2+focal*dot(delta,right)/d,py=h/2-focal*dot(delta,up)/d,r=min(h*.58,focal*size/d)
 if(px<-r||px>w+r||py<-r||py>h+r)return
 let glow=ctx.createRadialGradient(px,py,0,px,py,r);glow.addColorStop(0,color);glow.addColorStop(1,'#ea843200')
 rect(ctx,glow,px-r,py-r,2*r,2*r)
}
function streetFX(){
 let t=T
 for(let [u,v,z] of fires){
  let A=u,B=v
  for(let i=0;i<18&&wall(A,B);i++){A+=(x-u)*.055;B+=(y-v)*.055}
  glowWorld(A,B,z+.36,1.38+.09*sin(t*5),'#ff76219d')
  let d=dot(sub([A,B,z],eye),dir)
  if(d<.5||!watcher.clear(x,y,A,B))continue
  for(let i=0;i<23;i++){
   let q=(i*.143+t*.45)%1,off=sub([A+q*.3*sin(i+t),B,z+.25+1.7*q],eye)
   let px=w*.5+focal*dot(off,right)/d,py=h*.5-focal*dot(off,up)/d
   oval(ctx,'#3229281e',px,py,focal*(.16+.36*q)/d,focal*(.13+.23*q)/d)
   if(i%2)rect(ctx,'#ffb662c9',px,py,1,2)
  }
 }
 for(let i=0;i<6;i++)if(i!==2)glowWorld(14.5+(i%2?1:-1)*4.31,5+i*3.15,2.54,1,'#ffd29187')
 if(x>9&&x<20||y>11&&y<13)rainFX(t,pref.quality===0?30:86)
 if(streetDanger>0){
  let k=ctx.createRadialGradient(w*.5,h*.5,h*.21,w*.5,h*.5,w*.6)
  k.addColorStop(0,'#40121100');k.addColorStop(1,'#600e1088');rect(ctx,k,0,0,w,h)
 }
}
function draw(){
 const below=P.layer===3,town=!below&&P.i===2,far=!below&&P.i>=3,forest=P.i===1
 if((far||forest)&&!arch)arch=chapterMeshes({box,tube,tri,quad,ellipse,rand,explorer,glowWorld})
 if(town&&!urban)urban=cityMeshes({box,tube,tri,quad,ellipse,rand})

 let rebuild=false,studio=mode==="outfit"
 if(!canvas){canvas=document.createElement('canvas');setupGPU();if(!gpu){canvas=document.createElement('canvas');context=canvas.getContext('2d')}}
 if(canvas.width!==W||canvas.height!==H||!w){canvas.width=w=W;canvas.height=h=H;if(!gpu){image=context.createImageData(w,h);zbuf=surfaceIDs=null}}
 let style=pref.quality+4*Number(pref.foliage)
 if(layer!==maze||meshKey!==style){meshKey=style;batch=[]
 if(fast)fast.scene=null
 seed=164;if(below)roomStone(box,rand);else if(town)urban.still();else if(forest)arch.grove();else if(far)arch.still();else terrainMesh();landforms(tri,box,quad,ellipse,rand);scene=new Float32Array(batch);bake();tileScene();layer=maze;rebuild=true}
 wetness=pref.wet&&!studio?climate.exposure():0
 T=P.time;light=.28+.77*day();haze=(rain()?.039:.019)*(inside()?.65:1)
 if(below){light=.89;haze=.041}
 else if(far){
 light=([.87,.99,.93,.72,1.17,.84,.94][P.i-3]-.25*echo.indoors-(panic>0?.09:0))*(echo.rift>0?.78:1)
 haze=(P.i===3&&S.solved?.046:P.i===6?.041:.024)*(1-.6*echo.indoors)
 if(P.i===8&&charge()>8&&pref.flash)light+=.11
 }else if(town){light=.61-.085*streetDanger;haze=.018}
 else if(!studio&&panic>0)light*=.77+.07*sin(T*2)
 if(!studio&&!below&&during('blackout'))light*=.67
 if(!studio&&!below&&during('squall'))haze*=1.45
 let ca=cos(a),sa=sin(a),dist=0
 bob=motion.crouch*.21+(pref.shake?.048*motion.land:0)
 if(!P.i&&pref.follow!==false)for(let d=.06;d<(pref.camera/100);d+=.06){if(wall(x-ca*d,y-sa*d))break;dist=d}
 if(dist<follow)follow=dist
 else follow+=min(dist-follow,.085)
 dist=follow
 let fp=dist<.65
 if(fp)dist=0
 eye=[x-ca*dist,y-sa*dist,.842+dist*.16-bob+(pref.shake?.009*sin(walk):0)+(air?.26*sin(air*pi/.67):0)]
 if(!fp){let s=min(.32,dist*.16);let safe=true
 for(let j=.04;j<=1.02;j+=.03){
 let u=x+(eye[0]-sa*s-x)*j,v=y+(eye[1]+ca*s-y)*j
 if(wall(u-.11,v)||wall(u+.11,v)||wall(u,v+.11)||wall(u,v-.11)){safe=false;break}}
 if(safe){eye[0]-=sa*s;eye[1]+=ca*s}}
 if(studio){fp=false;eye=[x-ca*kit.distance,y-sa*kit.distance,kit.height];T=elapsed;light=1.13;haze=0}
 let tilt=studio?0:-.135-min(1.9,dist)*.02-pitch*1.48
 dir=[ca*cos(tilt),sa*cos(tilt),sin(tilt)];right=[-sa,ca,0];up=cross(dir,right)
 focal=w/(2*Math.tan(pref.fov*pi/360)+pace*.018)
 if(below)rect(ctx,'#13191d',0,0,w,h)
 else if(far){
 let r=ctx.createLinearGradient(0,0,0,h*.66);r.addColorStop(0,isle.sky);r.addColorStop(1,S.solved?'#276481':isle.horizon);rect(ctx,r,0,0,w,h)
 climate.clouds(ctx,w,h,h*.55+focal*Math.tan(tilt),T,climate.exposure(),a)
 let az=-1.27-a
 if(cos(az)>.2)oval(ctx,'#fee3b9',w/2+focal*Math.tan(az),h/2+focal*(Math.tan(tilt)-.19),h*.062,h*.062)
 }else if(town){
 let grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#0a1523');grad.addColorStop(.48,'#76524a');grad.addColorStop(1,'#1c222a');rect(ctx,grad,0,0,w,h);climate.clouds(ctx,w,h,h*.53+focal*Math.tan(tilt),T,1,a)
 }else vista(ctx,w,h,T,limit(.5+Math.tan(tilt)*focal/h,.02,.98),light*.8)
 if(studio){
 let grad=ctx.createRadialGradient(w*.48,h*.35,5,w*.5,h*.5,w*.67)
 grad.addColorStop(0,'#526764');grad.addColorStop(.55,'#12272c');grad.addColorStop(1,'#030c12')
 rect(ctx,grad,0,0,w,h);focal=h*.93
 }
 batch=[];if(below)roomRecord(box);else if(!studio)storyMeshes(box,T,quad);if(town)urban.moving(T);else if(forest){arch.forestMotion(T);if(panic>0)keeper()}else if(far)arch.moving(T);else if(!studio&&!below)props();if(!fp){portrait=true;explorer(x,y,studio?a+kit.yaw:a);portrait=false}
 if(!studio)impacts.draw(tri)
 if(gpu&&!gpu.isContextLost())drawGPU(movingVertices(),rebuild)
 else if(context){
  usingWasm=accelerate()
  if(!usingWasm){
  if(!zbuf){zbuf=new Float32Array(w*h);surfaceIDs=new Uint32Array(w*h)}
  if(pref.quality<2)image.data.fill(0)
  faceCount=0;zbuf.fill(0);drawTiles();drawSoftware(movingVertices())
  if(pref.quality>=2)resolveLight()
  }
  context.putImageData(image,0,0)}
 else {canvas=null;layer=null;gpu=null;w=0;return}
 ctx.drawImage(canvas,0,0)
 if(studio)return
 if(below){for(let [u,v,z] of sites.lamps)glowWorld(u,v,z-.08,.4,P.i===2?'#78ceea6a':'#ffc27374')}
 else if(forest)arch.forestAir(T)
 else if(far)arch.atmosphere(T)
 else if(town)streetFX()
 else{
 for(let lx of [13.6,15.4]){
 let q=sub([lx,15.94,1.08],eye),d=dot(q,dir)
 if(P.layer||d<.28||y<15)continue
 let u=w/2+focal*dot(q,right)/d,v=h/2-focal*dot(q,up)/d,r=min(h*.7,focal*.89/d)
 let grad=ctx.createRadialGradient(u,v,0,u,v,r);grad.addColorStop(0,'#ffd797da');grad.addColorStop(.22,'#ff974454');grad.addColorStop(1,'#ff8e3000')
 rect(ctx,grad,u-r,v-r,r*2,r*2)
 }
 if(!inside()&&rain())rainFX(T,65)
 if(!inside()&&day()<.49){
 let u=w/2+cos(a+.3)*w*.34
 let fog=ctx.createRadialGradient(u,h*.34,0,u,h*.34,w*.54);fog.addColorStop(0,"#95b6d51f");fog.addColorStop(1,"#05142811");rect(ctx,fog,0,0,w,h)
 }
 if(inside()&&!P.layer&&S.fuse){
 let d=dot(sub([14.5,13.8,1.35],eye),dir)
 if(d>.3){let u=w*.5+focal*(right[0]*(14.5-eye[0])+right[1]*(13.8-eye[1]))/d
 let v=h*.5-focal*dot(sub([14.5,13.8,1.35],eye),up)/d
 let halo=ctx.createRadialGradient(u,v,0,u,v,h*.43);halo.addColorStop(0,'#ffc36588');halo.addColorStop(1,'#d5751500');rect(ctx,halo,0,0,w,h)}}
 if(panic>0&&watcher.clear(x,y,...g)){
 let delta=sub([g[0],g[1],.87],eye),d=dot(delta,dir)
 if(d>.15){
 let x0=w/2+focal*dot(delta,right)/d,y0=h/2-focal*dot(delta,up)/d
 let k=min(h*.58,.82*focal/d),b=ctx.createRadialGradient(x0,y0,0,x0,y0,k)
 b.addColorStop(0,stun>0?'#73cafd44':'#e7904b38');b.addColorStop(1,'#16364200')
 rect(ctx,b,x0-k,y0-k,k*2,k*2)
 }}
 if(inside())for(let i=0;i<25;i++){let u=w*(.5+.46*sin(12*i+T*.12)),v=h*(.5+.45*cos(i*34+T*.17));oval(ctx,'#ffe3a568',u,v,.8,.8)}
 if(!inside()){
 let hazeBand=ctx.createLinearGradient(0,h*.18,0,h*.53);hazeBand.addColorStop(0,'#6e9fb100');hazeBand.addColorStop(.52,rain()?'#9abfc229':'#ffb47e17');hazeBand.addColorStop(1,'#7597a300')
 rect(ctx,hazeBand,0,0,w,h)
 }
 if(!inside()&&day()>.66&&!rain()){
 let grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#ffc06b2a');grad.addColorStop(.53,'#ffe89406');grad.addColorStop(1,'#0e2c4044');rect(ctx,grad,0,0,w,h)}

 }
 if(!studio&&!inside()&&!town&&!(far&&echo.indoors>.5)){
  let az=-1.27-a,px=far?w/2+focal*Math.tan(az):w*.72
  let py=far?h/2+focal*(Math.tan(tilt)-.19):(.5*h+focal*Math.tan(tilt))*.69
  if(cos(az)>.24)climate.shafts(ctx,w,h,far?px:w*(.5+.48*sin(-1.13-a)),py,(1-climate.exposure()*.78)*(far?P.i===7?.82:.33:.53*day()),T)
 }
 if(!studio){if(!below)storyFX();worldTrail((u,v,z)=>{let q=sub([u,v,z],eye),d=dot(q,dir);return [w*.5+focal*dot(q,right)/d,h*.5-focal*dot(q,up)/d,d]})}
 let vignette=ctx.createRadialGradient(w*.5,h*.49,h*.22,w*.5,h*.49,w*.58)
 vignette.addColorStop(0,'#0a142100');vignette.addColorStop(1,'#03152857');rect(ctx,vignette,0,0,w,h)
 if(hurt>0)rect(ctx,'rgba(147,21,9,'+max(0,hurt-1.37)*.56+')',0,0,w,h)
 if(blink>0)rect(ctx,'rgba(200,220,245,'+blink+')',0,0,w,h)
 if(fp&&gesture>0)hand(ctx,w*.7,h*(1-.21*sin(pi*gesture/.9)),h*.14,1)
}
function asset(){
 let before=batch;batch=[];explorer(0,0,pi/2,true)
 let raw=batch;batch=before;return raw
}
return {draw,asset,rain:()=>!!gpu&&raining,diagnostics:()=>({error:gpu?gpu.getError():0,rain:!!gpu&&raining,vertices:scene.length/6,dynamic:batch.length/6,mirror:!!reflection?.ok,arena:fast?.api.memory.buffer.byteLength||0}),mode:()=>gpu?'webgl':usingWasm?'wasm':'software'}
})()
