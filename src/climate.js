// Shared weather history. Samples are functions of game time so wetness survives a reload.
const climate=(()=>{
 let seed=7744
 function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const field=Float32Array.from({length:65536},rnd)
 function noise(x,y,mask=255){
  let i=floor(x),j=floor(y),u=x-i,v=y-j
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  let a=i&mask,b=(i+1)&mask,c=(j&mask)<<8,d=((j+1)&mask)<<8
  return (field[c+a]*(1-u)+field[c+b]*u)*(1-v)+(field[d+a]*(1-u)+field[d+b]*u)*v
 }
 function ridge(x,y){
  let sum=0
  for(let i=0,amp=.62;i<5;i++,amp*=.51,x=x*2.06+7,y=y*1.98-3)
   sum+=amp*(1-abs(2*noise(x,y)-1))**2
  return sum
 }
 const surface=new Uint8Array(256*256*4)
 // Wrapping micro-height, cavity and macro roughness channels in one tile.
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  let k=j*256+i,q=k*4,v=noise(i/16,j/16,15)*.63+noise(i/4,j/4,63)*.25+field[k]*.12
  surface[q]=128+(field[k]-field[256*j+((i+1)&255)])*90
  surface[q+1]=128+(field[k]-field[(k+256)&65535])*90
  surface[q+2]=v*255;surface[q+3]=(noise(i/32,j/32,7)*.78+v*.22)*255
 }
 function exposure(){
  if(P.layer||mode==='outfit')return 0
  if(P.i===2||P.i===8)return 1
  let n=0
  for(let i=0;i<6;i++)if(sin((P.time+P.seed-i*3)/16)>.47)n+=.17
  return min(1,n+(during('squall')?.7:0))
 }
 let cloud
 function clouds(b,w,h,z,t,amount,az){
  if(!cloud)cloud=art(512,150,c=>{
   let pixels=c.createImageData(512,150)
   for(let j=0;j<150;j++)for(let i=0;i<512;i++){
    let f=(u,v)=>noise(u/64,v/30,7)*.48+noise(u/32,v/15,15)*.28+noise(u/16,v/7.5,31)*.14+noise(u/8,v/3.75,63)*.07+noise(u/4,v/1.875,127)*.03
    let n=f(i,j),rim=limit(8*(n-f(i+2,j-3)),0,1),L=55+94*rim+34*j/150
    let k=4*(512*j+i)
    pixels.data[k]=L+9;pixels.data[k+1]=L+15;pixels.data[k+2]=L+28
    pixels.data[k+3]=245*limit((n-.37)*5,0,1)*limit((150-j)/28,0,1)
   }
   c.putImageData(pixels,0,0)
  })
  if(z<=0||pref.quality===0)return
  let u=((az/(2*pi)-t*.00065)%1+1)%1
  b.save();b.globalAlpha=.48+.41*amount
  let span=w*2
  b.drawImage(cloud,-u*span,z-h,span,h);b.drawImage(cloud,(1-u)*span,z-h,span,h)
  b.restore()
 }
 function shafts(b,w,h,u,v,amount,t){
  if(!pref.shafts||pref.quality<1||u<-w*.5||u>w*1.5||v>h*.54||amount<.04)return
  b.save();b.globalCompositeOperation='lighter';b.globalAlpha=limit(amount,0,1)
  let grad=b.createRadialGradient(u,v,1,u,v,h*.79)
  grad.addColorStop(0,'#ffd38794');grad.addColorStop(.19,'#ffc98a2d');grad.addColorStop(.74,'#ffe2b308');grad.addColorStop(1,'#ffe4bc00')
  rect(b,grad,0,0,w,h)
  b.globalAlpha*=.37
  for(let j=0;j<13;j++){
   let r=.62+j*.168+.045*sin(t*.13+j),l=h*.95
   path(b,grad,u,v,u+l*cos(r),v+l*sin(r),u+l*cos(r+.048),v+l*sin(r+.048))
  }
  b.restore()
 }
 return {noise,ridge,surface,exposure,clouds,shafts}
})()
const campModels=__BIVOUAC__
function bivouac(tri,u,v,dist){
 let detail=pref.quality>0&&dist<(pref.quality===1?4:7)?0:1
 let [verts,materials]=campModels[detail]
 let p=verts.map(([i,j,k])=>[u+i*.001,v+j*.001,k*.001+.009])
 for(let [c,brightness,list] of materials)for(let i=0;i<list.length;i+=3)
  tri(p[list[i]],p[list[i+1]],p[list[i+2]],c,brightness)
}

// Height-displaced strata with a weathered base. Adjacent levels share seams.
// Kept inside the original obstacle and along the impassable island rim.
function outcrop(tri,u,v,w,h,stone,cap,snow=false,N=7){
 let prev
 for(let j=0;j<=3;j++){
  let layer=[]
  for(let i=0;i<N;i++){
   let r=i*2*pi/N+.07*j,c=cos(r),s=sin(r)
   let n=climate.ridge(.5*u+c*.54,.54*v+s*.48+j*.16)
   let d=w*(1-.42*(j/3)**3)*(.89+.18*n)
   layer.push([u+c*d-.03*j,v+s*d,h*(j/3+(.08*n-.04)*j/3)-.035])
  }
  if(prev)for(let i=0;i<N;i++){
   let k=(i+1)%N
   let m=.63+.21*j+.13*sin(i*53+u),tint=j===3&&!snow&&i%4===0?cap:stone
   tri(prev[i],prev[k],layer[i],tint,m)
   tri(prev[k],layer[k],layer[i],tint,m*.91)
  }
  prev=layer
 }
 let peak=[u-.14,v+.04,h*(1.08+.12*climate.noise(u,v))]
 for(let j=0;j<N;j++){
  let A=prev[j],B=prev[(j+1)%N],slope=(peak[2]-A[2])/w
  tri(A,B,peak,slope>(snow?1.55:.49)?stone:cap,.86+.19*sin(j+u))
 }
}
function landforms(tri,box,quad,ellipse,rand){
 let n=P.i
 if(P.layer)return
 if(n!==2){
  // Connected irregular ridges replace the row of identical cones on the horizon.
  let last
  for(let k=0;k<=96;k++){
   let r=k*pi/48,U=14+cos(r)*23,V=12+sin(r)*21
   let mass=climate.ridge(U*.11+n,V*.11),h=(n===4?14:n===6?9:7)*(.3+mass)
   let row=[[U,V,-2],[U+.9*cos(r),V+.9*sin(r),h*.58],[U+2*cos(r),V+2*sin(r),h]]
   if(last&&!(V>26&&abs(U-14)<12))for(let j=0;j<2;j++){
    let snow=n===4&&h>8&&j===1&&abs(last[2][2]-h)<2.2
    let c=snow?0xbbccdc:[0x3f4c49,0x35454a,0,0x465451,0x627387,0x4f534d,0x283244,0x866854,0x435058,0x695555][n]
    quad(last[j],last[j+1],row[j+1],row[j],c,.85+mass*.11)
   }
   last=row
  }
 }
 if(n===2){
  // Fracture fans, drain gratings, and resurfacing scars along the evacuation lane.
  for(let j=0;j<36;j++){
   let u=10+rand()*8.9,v=5+rand()*15
   for(let i=0;i<5;i++){
    let a=u+rand()*.42-.14,b=v+.08+rand()*.23
    tri([u,v,.003],[u+.018,v,.003],[a,b,.003],0x22232c)
    u=a;v=b
   }
  }
  for(let v of [7,10,14,19])for(let u of [10.2,18.8]){
   quad([u-.19,v,.006],[u+.19,v,.006],[u+.19,v+.62,.006],[u-.19,v+.62,.006],0x121a1a)
   for(let j=0;j<8;j++)box(u,v+.04+j*.076,.007,.37,.025,.006,0x716862)
  }
  return
 }
 if(n===8){
  // The two channels coincide with the wading band on either side of the bridge.
  for(let [l,r] of [[1,13.82],[15.18,28]])quad([l,11,.016],[r,11,.016],[r,15,.016],[l,15,.016],0x325662)
  for(let j=0;j<17;j++)if(j<5||j>9)box(14.5,11.08+j*.24,.011,1.31,.214,.041,0x94634a,.025*sin(j*97))
 }
 if(!pref.foliage||pref.quality===0)return
 let forest=[0,1,3,5,6].includes(n),total=(forest?96:55)*[0,.5,1,1.44][pref.quality]
 for(let i=0;i<total;i++){
  let u=1+rand()*26,v=2+rand()*18
  if(wall(u,v)||inside(u,v)||n>=3&&underRoof(u,v)||abs(u-14.5)<1||terrain(u,v)==='water')continue
  let height=.14+.24*rand()
  if(forest){
   ellipse(u,v,.012,.24,.18,n===6?0x1a2430:0x374127,.89,6)
   for(let j=0;j<8;j++){
    let r=i*4+j*2.4,dx=cos(r),dy=sin(r),d=.14+rand()*.12,o=[u,v,.014]
    let m=[u+dx*d*.55,v+dy*d*.55,height*.85],tip=[u+dx*d,v+dy*d,.04+rand()*height]
    let c=n===6?0x467574:n===5?0x967732:j%2?0x4b662f:0x759742
    for(let s of [-1,1]){
     let l=[m[0]+s*dy*.044,m[1]-s*dx*.044,m[2]-.032]
     tri(o,m,l,c,.78);tri(l,m,tip,c,1.17)
    }
   }
  }else{
   for(let j=0;j<3;j++)outcrop(tri,u+rand()*.31,v+rand()*.22,.045+rand()*.083,.036+rand()*.082,isle.stone,n===4?0xb0bec6:0x896d53,false,4)
  }
 }
}

// Directional swell and capillary ripples. Reuse the same height function for
// water, the spring-supported hull, foam and the displacement of anchored rocks.
const swell=(()=>{
 const sine=Float32Array.from({length:4096},(_,i)=>sin(i*pi/2048)),rad=2048/pi
 let tile,pixels,pen
 function height(x,z,t){
  return .16*sin(x*.73+z*.46-t*2.91)+.088*sin(z*1.41-x*.51-t*3.83)+.031*sin(z*3.9+x*1.9-t*6.53)
 }
 function at(s){
  let storm=s.n===6||s.n===8?1.66:1
  return storm*height(s.u,s.z,s.t)
 }
 function step(s,dt){
  s.heaveV+=((at(s)-s.heave)*78-s.heaveV*13)*dt
  s.heave+=s.heaveV*dt
  let roll=.15*(height(s.u+1,s.z,s.t)-height(s.u-1,s.z,s.t))+s.turn*.026
  s.roll+=(roll-s.roll)*(1-Math.exp(-dt*6))
 }
 function paint(b,w,h,line,t,s=null){
  if(line>=h-1)return
  let wide=min(w,[168,256,396,568][pref.quality]),rows=max(2,Math.round(wide*(h-line)/w))
  if(!tile||tile.width!==wide||tile.height!==rows){
   tile=art(wide,rows,()=>{});pen=tile.getContext('2d');pixels=pen.createImageData(wide,rows)
  }
  let bits=pixels.data,storm=s&&(s.n===6||s.n===8),o=s?s.u:0,z=s?s.z:0
  let t0=t*2.91*rad,t1=t*3.83*rad,t2=t*6.53*rad,speed=s?s.v/9:0
  for(let j=0,p=0;j<rows;j++){
   let v=(j+.5)/rows,inv=1/(v+.027),d=5.75*inv-8,dist=(d+z)*rad,spacing=(3.42*inv/(h-line))*w/wide
   let u=o-spacing*wide*.5
   for(let i=0;i<wide;i++,u+=spacing,p+=4){
    let pos=u*rad
    let A=sine[(pos*.73+dist*.46-t0+1024)&4095]
    let B=sine[(dist*1.41-pos*.51-t1+1024)&4095]
    let C=sine[(dist*3.9+pos*1.9-t2+1024)&4095]
    let D=sine[(dist*10.1-pos*4.7+5090*t+168*C)&4095]
    let slope=.36*A+.29*B+.22*C+.14*D
    let surface=limit(.44+slope*(storm?1.37:1.02),0,1)
    let sun=(i/wide-.72+.084*(A-B)+.04*C)*10
    let glitter=limit((slope-.093)*3.5,0,1)*208/(1+sun*sun*2.5)
    let foam=max(0,(abs(slope)-.675)*3)
    if(s&&v>.61){
     let side=abs(u-o+.073*s.turn*d)
     let wake=abs(side-(1.04+.66*(1.4-d))-.26*D)
     if(d<1.42)foam+=speed*max(0,1-wake*1.45)*(.74+.27*C)
    }
    let f=1-v,crest=foam*168
    bits[p]=10+surface*22+f*43+crest+glitter
    bits[p+1]=38+surface*48+f*47+crest+glitter*.77
    bits[p+2]=50+surface*45+f*42+crest+glitter*.39
    bits[p+3]=255
   }
  }
  pen.putImageData(pixels,0,0);b.drawImage(tile,0,line,w,h-line)
 }
 return {paint,step,height,at}
})()

// Short-lived contact responses live on the current collision map. They never
// enter the objective or save data and cannot deal damage or obstruct a path.
const impacts=(()=>{
 let fragments=[],ripples=[],map=null
 function reset(){
  map=maze;fragments.length=ripples.length=0
 }
 function fracture(u,v,z,kind){
  if(map!==maze)reset()
  let gate=kind==='gate'
  for(let i=0;i<(gate?22:12);i++){
   let r=2.399*i,s=.31+.66*climate.noise(i,7)
   fragments.push({u,v,z,dx:cos(r)*s,dy:sin(r)*s,dz:.53+s,bounces:0,age:0,spin:i,
    size:gate?.045:kind==='quartz'?.055:.029,color:gate?i%3?0x7d6350:0xe9bc76:kind==='quartz'?0x77cce8:0xb8dfe6})
  }
  if(fragments.length>36)fragments.splice(0,fragments.length-36)
 }
 function step(surface){
  if(map!==maze)reset()
  if(surface!=='water'||P.layer)return
  ripples.push([x,y,P.time])
  if(ripples.length>6)ripples.shift()
 }
 function tick(dt){
  if(map!==maze)return reset()
  for(let i=fragments.length-1;i>=0;i--){
   let f=fragments[i]
   f.age+=dt;f.dz-=5.3*dt
   if(!wall(f.u+f.dx*dt,f.v+f.dy*dt)){f.u+=f.dx*dt;f.v+=f.dy*dt}
   else{f.dx*=-.24;f.dy*=-.24}
   f.z+=f.dz*dt
   if(f.z<.022){
    f.z=.022;f.dz=f.bounces<2?-.29*f.dz:0;f.bounces++;f.dx*=.59;f.dy*=.59
   }
   if(f.age>2.2)fragments.splice(i,1)
  }
  while(ripples.length&&P.time-ripples[0][2]>1.45)ripples.shift()
 }
 function draw(tri){
  if(map!==maze)return
  for(let f of fragments){
   let r=f.spin+.9*f.spin*min(.76,f.age),s=f.size*min(1,(2.2-f.age)*2),dx=s*cos(r),dy=s*sin(r)
   tri([f.u-dx,f.v-dy,f.z],[f.u+dx,f.v+dy,f.z],[f.u+dy,f.v-dx,f.z+(f.bounces?0:s)],f.color,1.65)
  }
  for(let [u,v,t] of ripples){
   let age=P.time-t,r=.08+.45*age,dr=.034*max(0,1-age/1.45)
   for(let i=0;i<20;i++){
    let a=pi*.1*i
    tri([u+r*cos(a),v+r*sin(a),.028],[u+r*cos(a+.27),v+r*sin(a+.27),.028],[u+(r+dr)*cos(a),v+(r+dr)*sin(a),.028],0x96dbdd)
   }
  }
 }
 return {fracture,step,draw,tick,count:()=>map===maze?fragments.length+ripples.length:0}
})()

// A fixed-size set of rain ribbons. A single GPU draw advances every drop from
// its seed. Hardware without instancing keeps the lighter Canvas streaks.
function rainProgram(gl){
 let ext=gl.getExtension('ANGLE_instanced_arrays')
 if(!ext)return null
 const program=gl.createProgram()
 for(let [type,src] of [[gl.VERTEX_SHADER,`
  attribute vec3 seed;
  attribute vec2 corner;
  uniform vec3 eye,right,up,dir;
  uniform vec2 scale;
  uniform float clock;
  varying float density;
  void main(){
   float t=clock*(.58+.48*seed.z);
   vec3 p=vec3(mod(seed.xy*12.-eye.xy+vec2(.62*t,-.31*t),12.)-6.,mod(seed.z*13.-t*6.,6.)-eye.z);
   p+=right*corner.x*.0035+vec3(-.032,.016,.15)*corner.y;
   float z=dot(p,dir);
   density=(.13+.18*seed.x)*smoothstep(.21,1.4,z)*(1.-smoothstep(4.,7.,z));
   gl_Position=vec4(dot(p,right)*scale.x,dot(p,up)*scale.y,z*1.002-.13,z);
  }`],[gl.FRAGMENT_SHADER,`
  precision mediump float;
  varying float density;
  void main(){gl_FragColor=vec4(.74,.87,.94,density);}
 `]]){
  let shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return null
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 function buffer(name,data){
  let buf=gl.createBuffer(),id=gl.getAttribLocation(program,name)
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  return (size,divisor)=>{
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(id)
   gl.vertexAttribPointer(id,size,gl.FLOAT,false,0,0);ext.vertexAttribDivisorANGLE(id,divisor)
   return id
  }
 }
 let drops=buffer('seed',Float32Array.from({length:4608},(_,i)=>((i*1297%4603)*1567%4591)/4591))
 let strip=buffer('corner',new Float32Array([-1,0,1,0,-1,1,1,1]))
 let u={}
 for(let k of ['clock','scale','eye','right','up','dir'])u[k]=gl.getUniformLocation(program,k)
 return (w,h,focal,T,eye,right,up,dir)=>{
  gl.useProgram(program);strip(2,0);let id=drops(3,1)
  gl.uniform1f(u.clock,T%3600);gl.uniform2f(u.scale,2*focal/w,2*focal/h)
  gl.uniform3fv(u.eye,eye);gl.uniform3fv(u.right,right);gl.uniform3fv(u.up,up);gl.uniform3fv(u.dir,dir)
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  gl.depthMask(false)
  ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP,0,4,pref.quality===3?1536:960)
  ext.vertexAttribDivisorANGLE(id,0);gl.depthMask(true);gl.disable(gl.BLEND)
 }
}
