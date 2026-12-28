let W,H,depth,ground,gb,buf,px,horizon,sky=0,bob=0
function resize(){
 if(innerWidth<2||innerHeight<2)return
 let rw=pacing.width(),rh=max(1,Math.round(rw*innerHeight/innerWidth))
 if(W===rw&&H===rh)return
 W=$('c').width=rw;H=$('c').height=rh;depth=new Float32Array(W)
 ground=art(max(1,W>>1),max(1,H>>1),()=>{});gb=ground.getContext('2d');buf=gb.createImageData(ground.width,ground.height);px=buf.data
 let ph=max(1,Math.round(1080*innerHeight/max(innerWidth,1)))
 if($('paper').height!==ph||$('paper').width!==1080){$('paper').width=1080;$('paper').height=ph}
}
function vista(b,w,h,t,level=.56,dusk=.76){
 let z=h*level,sky=b.createLinearGradient(0,0,0,max(1,z))
 sky.addColorStop(0,'#102637');sky.addColorStop(.63,'#587579');sky.addColorStop(1,'#e2a066');rect(b,sky,0,0,w,h)
 let sailing=mode==='sea',outside=active||mode==='sequence',heading=outside?a:0
 climate.clouds(b,w,h,z,t,sailing&&(sea.n===6||sea.n===8)?.95:.35,heading)
 let cx=w*.72
 if(outside)cx=w*(.5+.48*sin(-1.13-heading))
 let halo=b.createRadialGradient(cx,z*.69,0,cx,z*.69,h*.28)
 halo.addColorStop(0,'#ffebafe3');halo.addColorStop(.25,'#f8b67368');halo.addColorStop(1,'#ff915000')
 rect(b,halo,0,0,w,z)
 oval(b,'#ffe4aa',cx,z*.69,h*.049,h*.049)
 for(let j=0;j<3;j++){
  b.beginPath();b.moveTo(0,z)
  for(let k=0;k<=w+4;k+=4){
   let r=k/w*7+j*7+heading*2
   let mass=climate.ridge(r,.65+j)
   b.lineTo(k,z-h*(.152-j*.049)*(.25+mass))
  }
  b.lineTo(w,z);b.fillStyle=['#766763','#475353','#17363b'][j];b.fill()
 }
 if(outside){
  // Sky is painted behind the terrain. Avoid a readback or ocean grid when
  // facing land. The sailing pass and title use the full spectral surface.
  rect(b,'#20434c',0,z,w,h)
  for(let i=0;i<55;i++)rect(b,i%3?'#82b1a757':'#0e252e88',(.5+.5*sin(21*i+t*.24))*w,z+(h-z)*i/55,w*.07,1)
 }else swell.paint(b,w,h,z,t,sailing?sea:null)
 if(dusk<1)rect(b,'rgba(3,14,29,'+((1-dusk)*.78)+')',0,0,w,h)
}
function landscape(t){
 vista(ctx,W,H,t,.65,.69+.12*sin(t*.3))
 let u=W*.73,v=H*.59
 oval(ctx,'#122526',u,v+H*.05,W*.28,H*.066)
 for(let j=0;j<9;j++){let h=H*(.2+.19*abs(sin(j*45)));ctx.drawImage(sprites.tree,u+W*(j<5?-.24+j*.024:.09+(j-5)*.022),v-h,h*.66,h)}
 rect(ctx,'#112122',u-W*.106,v-H*.185,W*.212,H*.21)
 path(ctx,'#09181b',u-W*.14,v-H*.17,u-W*.06,v-H*.29,u+W*.064,v-H*.29,u+W*.135,v-H*.17)
 for(let i=-2;i<=2;i++){rect(ctx,i==-1||i==2?'#f4af5b':'#283a38',u+i*W*.04-W*.009,v-H*.134,W*.018,H*.072);rect(ctx,'#102026',u+i*W*.04,v-H*.14,1,H*.09)}
 for(let j=0;j<6;j++)oval(ctx,'#c5dbd112',u+sin(t*.13+j)*W*.24,v+j*H*.016,W*.36,H*.03)
 rainFX(t,90)
}
function rainFX(t,n){if(active&&coast.rain())return;ctx.strokeStyle='#e3f3fa55';ctx.lineWidth=.7;ctx.beginPath();for(let j=0;j<n;j++){let u=(j*137-t*47+W*10000)%W,v=(j*311+t*310)%H;ctx.moveTo(u,v);ctx.lineTo(u-3,v+14)}ctx.stroke()}
const colors={grass:[72,98,58],sand:[181,146,100],wood:[108,76,50],stone:[99,97,89],water:[44,111,125],mud:[91,73,47]}
function floorPixels(mid,f,ca,sa,tail,light){
 let n=0
 for(let j=0;j<ground.height;j++){
 let d=f*tail/(j*2-mid),u=x+d*(ca+sa*W/(2*f)),v=y+d*(sa-ca*W/(2*f)),du=-2*sa*d/f,dv=2*ca*d/f
 if(d<=0){n+=ground.width*4;continue}
 for(let k=0;k<ground.width;k++,u+=du,v+=dv){
 let type=u<1||u>28||v<1||v>24?'water':terrain(u,v),c=colors[type]
 let r=(((u*43|0)*17713^(v*68|0)*38713)&63)/255
 let l=(.84+r)*light*max(.34,1-d*.035)
 if(type=='wood')l*=v*4%1<.07?.4:.92+.1*sin(floor(v*4)*61)
 if(type=='water')l+=.21*sin(v*28+u*3+P.time*4)
 if(torch)l+=max(0,.64-abs(k/ground.width-.5)*2-d*.055)
 px[n++]=c[0]*l;px[n++]=c[1]*l;px[n++]=c[2]*l+7;px[n++]=255
 }}
 gb.putImageData(buf,0,0)
 let cut=max(0,Math.ceil(mid*.5));if(cut<ground.height)ctx.drawImage(ground,0,cut,ground.width,ground.height-cut,0,cut*2,W,H-cut*2)
}
function render(){
 if(P.i!==1||pref.quality>0)return coast.draw()
 let indoor=inside(),bright=indoor?(S.fuse?.85:.47):.38+.62*day(),f=W/(2*Math.tan(pref.fov*pi/360)+pace*.026)
 bob+=(Number(low)*.21-bob)*.16
 let mid=H*(.5-pitch+(pref.shake?.008*sin(walk)*min(1,pace):0)),tail=.59-(terrain(x,y)=="water"?.21+.035*sin(P.time*5):0)-bob+(air?sin(pi*air/.67)*.31:0),ca=cos(a),sa=sin(a)
 if(indoor)rect(ctx,'#201a19',0,0,W,H);else vista(ctx,W,H,P.time,mid/H,bright)
 floorPixels(mid,f,ca,sa,tail,bright)
 function project(u,v,z){let dx=u-x,dy=v-y,d=dx*ca+dy*sa;return [W/2+f*(dy*ca-dx*sa)/d,mid+z*f/d,d]}
 let stride=pref.quality==2?1:2
 for(let i=0;i<W;i+=stride){
 let r=(i-W/2)/f,dx=ca-sa*r,dy=sa+ca*r,u=floor(x),v=floor(y),sx=dx>0?1:-1,sy=dy>0?1:-1,ax=1/abs(dx||1e-8),ay=1/abs(dy||1e-8),xx=(sx>0?u+1-x:x-u)*ax,yy=(sy>0?v+1-y:y-v)*ay,d,h
 do{h=xx<yy;if(h){d=xx;xx+=ax;u+=sx}else{d=yy;yy+=ay;v+=sy}}while(!wall(u,v))
 let k=maze[v]?.[u]||9;depth[i]=k==9?99:d;if(stride==2)depth[i+1]=depth[i]
 if(!P.i&&!P.layer&&y>=15&&dy<0){let dist=(15-y)/dy,q=x+dx*dist;if(dist>0&&dist<=d+.0001&&q>=14&&q<=15){let sy=f/dist;rect(ctx,"#281e1e",i,mid+sy*(tail-2.195),stride,sy*.84)}}
 if(k==9)continue
 let tex=(h?y+dy*d:x+dx*d)%1,s=f*1.48/d,top=mid+f*tail/d-s
 let win=k==2&&(u+v)%3==0
 ctx.drawImage(k==3?doorTex:k==2?win?windowTex:wood:stone,limit(floor(tex*256),0,255),0,1,256,i,top,stride,s+1)
 if(win&&tex>.22&&tex<.33+.025*sin(P.time*2)){rect(ctx,'#c1976da6',i,top+s*.22,stride,s*.47)}
 ctx.globalAlpha=limit(.52-bright*.48+d*.027+r*r*.24+(h?.09:0)-(torch?max(0,.67-abs(r)-d*.05):0),0,.86)
 rect(ctx,'#04121b',i,top,stride,s+1);ctx.globalAlpha=1
 if(!indoor&&k==2){let roof=(.16+.33*max(0,1-abs(x+dx*d-14.5)/7.5))*s;rect(ctx,'#281e1e',i,top-roof,stride,roof+4)}
 }
 for(let [u,v] of pits){let [tx,ty,d]=project(u,v,tail);if(d<.1||tx<0||tx>=W||depth[tx|0]<d-.35)continue
 oval(ctx,'#c15136',tx,ty,f*.47/d,f*.25/(d*d));oval(ctx,'#1a1112',tx,ty,f*.42/d,f*.22/(d*d))}
 let objs=things.concat(trees)
 if(panic>0)objs.push({u:g[0],v:g[1],kind:'ghost',h:pref.horror?1.76:1.55})
 if(P.i===9&&S.box&&!S.finale)objs.push({u:P.trial===2?25.5:3.5,v:P.trial===2?18.5:19.5,kind:'lamp',h:2.5})
 let visible=[]
 for(let t of objs){let [pos,base,d]=project(t.u,t.v,tail);if(d<.15||d>[11,17,24][pref.quality]||abs(pos-W/2)>W*.55+f*t.h/d)continue;visible.push([d,pos,base,t])}
 visible.sort((a,b)=>b[0]-a[0])
 for(let [d,pos,base,t] of visible){
 let tree=t.kind=='tree',img=t.kind=='ghost'?ghost:sprites[['imprint','trace','scar'].includes(t.kind)?'book':t.kind];if(!img)continue
 let h=f*t.h/d,w=h*img.width/img.height;pos+=tree?sin(P.time+t.u)*h*.014:t.kind==='ghost'&&pref.horror&&stun<=0?sin(P.time*2.4)*h*.035:0
 let l=max(0,floor(pos-w/2)),r=min(W,Math.ceil(pos+w/2))
 if(d>0&&depth[limit(floor(pos),0,W-1)]>=d-.1&&pref.quality)oval(ctx,'#09101355',pos,base,w*.43,h*.058)
 ctx.globalAlpha=limit((tree?.97:1)-d*(rain()?.029:.013),.15,1)
 for(let j=l;j<r;){while(j<r&&depth[j]<d-.1)j++;let k=j;while(j<r&&depth[j]>=d-.1)j++
 if(j>k)ctx.drawImage(img,max(0,(k-pos+w/2)/w*img.width),0,(j-k)/w*img.width,img.height,k,base-h+(t.kind=='ghost'?sin(P.time*3)*h*.04:0),j-k,h)}
 ctx.globalAlpha=1
 }
 if(!indoor&&rain()){rect(ctx,'#73909a30',0,0,W,H);rainFX(P.time,70)}
 if(!indoor)for(let j=0;j<4;j++){let k=(P.time*29+j*32)%W,m=H*.14+sin(P.time+j)*5;path(ctx,'#152729',k-7,m-3*sin(P.time*9),k,m+3,k+7,m-3*sin(P.time*9),k,m)}
 if(indoor){for(let q=0;q<18+pref.quality*15;q++)oval(ctx,'#ffe1a844',W*(.5+.48*sin(q*316+P.time*.043)),H*(.5+.46*cos(q*172+P.time*.12)),.8,.8);if(!S.fuse&&pref.flash&&sin(P.time*4)>.96)rect(ctx,'#08060967',0,0,W,H)}
 if(gesture>0||torch){let u=W*.69,v=H*(.91+.16*(gesture>0?cos(gesture*7):0));hand(ctx,u,v,H*.11,1);if(torch)rect(ctx,'#252e2c',u-H*.034,v-H*.15,H*.076,H*.2);if(gesture>0){let img='#e8d6af';rect(ctx,img,u-H*.044,v-H*.135,H*.084,H*.14);if(actionName=='bandage'||actionName=='kit'){rect(ctx,'#953221',u-H*.028,v-H*.076,H*.054,H*.014);rect(ctx,'#953221',u-H*.008,v-H*.097,H*.014,H*.054)}}if(gesture>0)label(ctx,actionName,u,v-H*.18,H*.038)}

 storyFX();worldTrail((u,v,z)=>project(u,v,tail-z))
 if(blink>0)rect(ctx,'rgba(146,230,255,'+blink+')',0,0,W,H)
}
