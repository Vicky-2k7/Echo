// The back sides of the ten recordings reconstruct one erased passenger.
// Anchor coordinates are landmarks. Keep optional finds off items and hazards.
const reverses=[
 null,
 ['The cut root',[9,6],'On the east edge of the western grove a root is hollow. Kneel where the axe stopped.','Ticket 00 · carbon copy','The conductor charged Mara for one adult and one reel of recording wire. There is a child’s thumbprint in the carbon, and a second ticket punched without a fare.','low'],
 ['AUTO · service hatch',[5,5],'The snowflake also marks a service hatch inside AUTO, the northwest garage. The night shift went down there.','Cold room transfer slip','03:11. Nell Venn, age seven. Destination struck through. Under “returned effects” the attendant drew a small brass tube. A second hand has added, “Do not thaw the voice.”','below'],
 ['Sexton’s stair',[25,5],'At the east edge of the graves a stair folds under the earth. Follow the black thread.','The empty burial','I dug a grave the length of a violin case. Mara brought only a thread and a weight. At midnight the thread pulled back. I heard the ferryman asking the child for her ticket.','below'],
 ['Split vein',[16,6],'On the north shelf, east of the singing seam, the stone speaks only when the lamp is out.','Two soundings','On the first tap we heard the girl. On the second a woman answered. The glass does not echo. It carries a sound from the far side of the water.','dark'],
 ['Cable trench',[8,10],'The braided wire under the west tent drops into the old signal trench.','Receiver transcript · 03:13','IRI: Who is speaking? / CHILD: You used to plait my hair. / IRI: Nell? / CHILD: Don’t play me at sea again. Every boat that hears me tries to turn around.','below'],
 ['Silver birch',[20,8],'West of the camera, light the pale trunk. Its scar is the shape of an eye.','A double exposure','A photograph of two sisters taken eleven years apart on one plate. Iri is a grown woman in the reflection. Nell has not aged a day. A line of salt divides the glass.','light'],
 ['The blind dial',[7,7],'Between the west mirror and the sun gate, the small dial casts its shadow underground.','Letter never sent','To my eldest, Iri. I made the mirrors to carry her voice home. When I turned the second mirror, all the lamps in the village went out. Even the light has to come from somewhere. — M.','below'],
 ['Coiled cable',[24,11],'Beside the eastern shelter, the severed wire still hums. Touch it only when the charge is LOW.','A chart of return currents','Nine islands are sketched in charcoal. The line under every one ends beneath the archive, at the little circle marked zero. The current is carrying a child’s voice in both directions.','charge'],
 ['The first groove',[11,6],'West of the vault lies a cylinder without a number. Kneel to hear the groove before the song.','The other side of zero','Four seconds of silence. Then two girls laughing. A voice I know says, “You can stop the machine now, Mother. I remember her without it.” The needle lifts.','low']
]
// Each floor plan is a small grid of one-metre cells. # is load-bearing.
const rooms={
 2:['Service tunnel',0x41696b,['###########','#..#....R.#','#..#.###..#','#....#....#','####.#.####','#....#....#','#.######..#','#....S....#','###########']],
 3:['Under the graves',0x73584c,['###########','#R...#....#','###..#.##.#','#....#....#','#.##...##.#','#..#####..#','#....S....#','###########']],
 5:['Signal trench',0x566047,['#############','#......#...R#','#.####.#.##.#','#...##...#..#','###.######.##','#...#....#..#','#.###.##.##.#','#.....S.....#','#############']],
 7:['Sunken dial',0x876443,['###########','#.........#','#.#######.#','#.#..R..#.#','#.#.###.#.#','#...###...#','#.#.....#.#','#.###.###.#','#....S....#','###########']]
}
function threshold(){
 let rec=reverses[P.i]
 if(!rec||!S.imprint||S.relicPage||rescue||P.layer)return
 let [i,j]=rec[1],points=[]
 for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++)points.push([u,v])
 let d=([u,v])=>hypot(i-u,j-v)
 let point=S.threshold||points.sort((a,b)=>d(a)-d(b)).find(([u,v])=>
  safeCell(u,v)&&things.every(t=>hypot(u+.5-t.u,v+.5-t.v)>1.48)&&tracePath({u:u+.5,v:v+.5}).length)
 if(!point)return
 S.threshold=point
 add('descent',...point,rec[0],rooms[P.i]?'stairs':'scar',.75)
}
function revealReverse(){
 let rec=reverses[P.i],t=locate('descent')
 if(!t)return
 if(P.i===2&&alarm>0||P.i===3&&S.risen&&!S.gateOpen)return note('The passage shakes shut. Finish the escape first.')
 if(rec[5]==='below'){
  S.exitPose=[x,y,a];delete S.pin;P.layer=3
  makeRoom(true);save();play();spatial(108,1.2,.12,x,y-2,true);note(rooms[P.i][0]+' · Find the sealed record. You can leave by the ladder.',5)
  return
 }
 if(rec[5]==='low'&&!low)return note('Too low to reach standing. Tap Low and inspect again.')
 if(rec[5]==='dark'&&torch)return note('The cuts vanish in the glare. Switch off Lamp.')
 if(rec[5]==='light'&&!torch)return note('A pale seam. Switch on Lamp and inspect it.')
 if(rec[5]==='charge'&&charge()>6)return note('Wire humming · Wait for LOW charge under cover.')
 readReverse(t)
}
function readReverse(t){
 let rec=reverses[P.i]
 S.relicPage=true;things=things.filter(o=>o!==t)
 if(S.pin===t.id)delete S.pin
 animate(rec[3]);note('Journal updated · '+rec[3])
 if(reverseCount()===10)award('The missing passenger')
 if(P.layer===3)note('Saved · Find the ladder back to daylight.')
 journal(rec[3],rec[4]+(P.layer===3?'\n\nA chalk arrow points back to the ladder.':''))
}
function reverseCount(){return Object.entries(P.worlds).filter(([i,w])=>i==='0'?w.negative:w.relicPage).length}
function makeRoom(entering=false){
 resetHaunt();watcher.reset();panic=0;stains=[];things=[];trees=[];pits=[]
 I=islands[P.i];S=P.worlds[P.i]
 let [title,colour,plan]=rooms[P.i]
 let west=14-floor(plan[0].length/2),north=12-floor(plan.length/2)
 maze=Array.from({length:25},()=>Array(29).fill(1))
 sites={lamps:[],homes:[],blocks:[],trails:[]};g=[.5,.5]
 for(let j=0;j<plan.length;j++)for(let i=0;i<plan[j].length;i++){
  let u=i+west,v=j+north,c=plan[j][i]
  if(c==='#')continue
  maze[v][u]=0
  if(c==='S'){
   add('return',u,v,'Surface ladder','stairs')
   if(entering)pose(u+.5,v+.5,maze[v-1][u]?pi:-pi/2)
  }
  if(c==='R')add('relicPage',u,v,reverses[P.i][3],'book',.72)
  if(((u*2+v)%7===0||c==='R'||c==='S')&&sites.lamps.length<9)sites.lamps.push([u+.5,v+.5,1.37])
 }
 if(wall(x,y)){let t=locate('return');pose(t.u,t.v)}
 if(entering){
  let next=guidance().path[1]
  if(next)pose(x+.81*(next[0]-x),y+.81*(next[1]-y),Math.atan2(next[1]-y,next[0]-x))
 }
 if(S.mood)S.mood.left=0
}
function leaveRoom(){
 let [u,v,r]=S.exitPose||[...start,-pi/2]
 P.layer=0;delete S.pin;delete S.exitPose;pose(u,v,r);buildWorld()
 grace=5;panic=0;save();play();note('Back on '+I[0]+' · '+islandLead()[0])
}
function quietRoom(dt){
 let m=S.chamber=(S.chamber??0)-dt
 if(m<=0){
  S.chamber=3+Math.random()*6
  let t=locate('relicPage')||locate('return')
  if(P.i===3)chorus(t.u,t.v,.09)
  else spatial(P.i===2?145:P.i===5?655:420,.9,.058,t.u,t.v,P.i!==7)
 }
 auto+=dt;if(auto>=5){auto=0;save()}
}
// A hatch, a stone, a tree scar or a cut cable. The mark in the journal is the mark on site.
function scarMesh(box,quad,t){
 let {u,v}=t,k=0x30261d,wood=P.i===1||P.i===6
 if(wood){
  for(let i=0;i<8;i++)box(u+.14*cos(i*pi/4),v+.14*sin(i*pi/4),0,.14,.125,1.53+.06*sin(i),P.i===6?0xaba696:0x554031,i*pi/4)
  for(let i=0;i<4;i++)box(u+.25*cos(i*pi/2),v+.25*sin(i*pi/2),0,.59,.11,.12,0x46382a,i*pi/2)
 }else if(rooms[P.i]){
  box(u,v,.02,.93,.92,.045,0x211c1b)
  for(let j=-2;j<=2;j++)box(u+.16*j,v,.066,.147,.82,.032,0x6b5140)
  for(let j of [-1,1])box(u,v+j*.32,.10,.86,.055,.038,0x251f1b)
 }else{
  box(u,v,0,.55,.36,.33,0x524f50,.24)
  if(P.i===8)for(let i=0;i<13;i++)box(u+.31*cos(i*.48),v+.29*sin(i*.48),.09,.19,.08,.12,0xbd6d3c,i*.48)
 }
 // Inscribed plaques on both sides of the site.
 for(let s of [-1,1]){
  let p=v+s*.237
  box(u,p,.31,.49,.052,.52,k)
  sealLines(P.i,(l,j,r,h)=>{
   // Stair-step surrogates are avoided by drawing the mark as a mesh ribbon.
   let dx=r-l,dz=h-j,n=hypot(dx,dz)||1
   let pt=(m,z,f)=>[u+.185*m+f*.017*dz/n,p+s*.03,.57-.185*z+f*.017*dx/n]
   quad(pt(l,j,-1),pt(l,j,1),pt(r,h,1),pt(r,h,-1),torch?0xffe8a6:0xc59558,1.5)
  })
 }
}
function roomStone(box,rand){
 let colour=rooms[P.i][1]
 for(let j=1;j<24;j++)for(let i=1;i<28;i++){
  if(wall(i,j))continue
  let u=i+.5,v=j+.5
  box(u,v,-.14,1.01,1.01,.14,colour,0,.63+rand()*.2)
  box(u,v,1.68,1.01,1.01,.12,colour,0,.39)
  if(!(i%2))box(u,v,1.58,.12,1,.1,0x3c3127)
  for(let [dx,dy] of [[1,0],[0,-1],[-1,0],[0,1]]){
   if(!wall(i+dx,j+dy))continue
   let angle=Math.atan2(-dx,dy)
   function panel(shift,depth,z,w,d,h,c,gain=1){
    box(u+dx*depth+dy*shift,v+dy*depth-dx*shift,z,w,d,h,c,angle,gain)
   }
   for(let h=0;h<5;h++)panel(0,.55,.337*h,1.006,.107,.335,colour,.66+rand()*.39)
   panel(-.435,.432,0,.081,.094,1.68,0x433728)
   if(P.i===2){
    for(let n=0;n<2;n++)panel(0,.424,1.21+.13*n,1,.076,.07,n?0x975030:0x3a4b50)
    if(!(i%3))panel(0,.41,.62,.61,.095,.29,0x272e33)
   }else if(P.i===3){
    panel(0,.4,.48,.73,.17,.06,0x42261c)
    for(let n=-1;n<=1;n++)panel(n*.176,.4,.55,.125,.128,.23+.04*sin(n),0xaf9371)
   }else if(P.i===5){
    for(let n=0;n<3;n++)panel(0,.39,.28+n*.05,1,.042,.022,n===2?0x93432a:0x252520)
    panel(.16,.36,.2,.13,.09,.26,0x474434)
   }else{
    panel(0,.375,.1,.58,.28,1.46,0x755843)
    for(let n=0;n<3;n++)panel(0,.2,.71+n*.14,.48-n*.09,.05,.045,0xbd9246)
   }
  }
 }
 for(let [u,v,z] of sites.lamps){
  box(u,v,z+.04,.025,.025,1.64-z,0x1d2022)
  box(u,v,z,.19,.19,.08,0x423420)
  box(u,v,z-.11,.116,.116,.127,P.i===2?0xb2f4fa:0xffc367,0,1.8)
 }
 let out=locate('return')
 for(let i of [-1,1])box(out.u+i*.21,out.v+.35,0,.044,.047,1.64,0x876345)
 for(let i=0;i<7;i++)box(out.u,out.v+.35,.15+i*.22,.46,.038,.04,0xbf9956)
}
function roomRecord(box){
 let book=locate('relicPage')
 if(book){
  let {u,v}=book
  box(u,v,.01,.46,.41,.46,0x322826,.13)
  box(u,v,.47,.32,.26,.038,0x9e4122,-.2)
  box(u,v,.51,.28,.23,.015,0xffecb5,-.2)
 }
}
