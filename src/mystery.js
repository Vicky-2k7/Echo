// Archive fragments. Coordinates describe likely sites, never mandatory spawns.
const lore=[
 ['Keel','The torn family print','Iri and Mara on the bungalow steps. In the margin someone has scratched a boat under three boards. On the back, in salt: “Behind the north wall of the cellar. Bring the light.”',[[9,13],[17,13]],219],
 ['Root','A charcoal rubbing','One tree has grown around a ship’s bell. The rings stop the year the ferry sank. Between two roots I found a tram ticket stamped PIER NINE. The date is tomorrow.',[[6,9],[20,10]],554],
 ['Snow','Last dispatch','The ambulance returned empty, with frost inside the windows. The driver asked for his daughter. We heard her in the cold box, humming the tune from the forest. Nobody opened it.',[[4,7],[24,16]],382],
 ['Thread','A hem of black linen','Each cottage gave one thread for a shroud. When we lowered it into the well it came up heavier, stitched with the names of people still alive. Mara cut hers free.',[[6,15],[22,9]],172],
 ['Vein','Survey page 9','The stone answers the second blow before it lands. My pencil traced the shape of the valley in the gaps between echoes. Turn the sketch over and it is a radio tower.',[[7,6],[19,6]],747],
 ['Coil','Carbon copy · 03:16','Six beds, seven sets of boots. We shut the receiver down and counted again. Six. Iri packed the spare pair and asked me to burn our photographs.',[[6,17],[21,16]],919],
 ['Iris','A scorched contact sheet','Three exposures of the same empty chair. In the last, the shadow has a face. I held it to the sun and saw two bronze circles where the eyes should be.',[[5,14],[22,6]],492],
 ['Disc','Mirror maker’s letter','My sister, each mirror buys one second of daylight from the far shore. When you hear thunder, cover them both. The debt is being collected.',[[5,10],[23,12]],667],
 ['Fork','An incomplete cable chart','The copper runs out to sea. A tenth island is drawn in the burn mark. Someone has wired the whole storm to a single lamp at the far end of the causeway.',[[6,6],[22,6]],113],
 ['Wake','The last catalogue card','The archive lists sounds, never gold. Entry zero is a child asking to be remembered. Every bearing we carried here brought another voice home. The last blank line is for the reader.',[[7,14],[21,14]],285]
]
function seedMystery(){
 if(rescue||P.layer||S.trace)return addCarving()
 let sitesNear=lore[P.i][3],origin=sitesNear[floor(Math.random()*sitesNear.length)]
 function valid([i,j]){
  let u=i+.5,v=j+.5
  return safeCell(i,j)&&things.every(o=>hypot(u-o.u,v-o.v)>1.7)&&tracePath({u,v}).length
 }
 let slot=S.traceAt
 if(!slot||!valid(slot)){
  let options=[]
  for(let j=2;j<23;j++)for(let i=2;i<27;i++)options.push([i,j])
  let dist=([i,j])=>hypot(i-origin[0],j-origin[1])
  slot=options.sort((a,b)=>dist(a)-dist(b)).find(valid)
 }
 if(slot){S.traceAt=slot;S.rare=S.rare??Math.random()<.115;add('trace',...slot,lore[P.i][1],'trace',.68)}
}
function readTrace(t){
 let [seal,title,body]=lore[P.i]
 let rescued=Object.values(P.worlds).some(w=>w.stranger)
 if(rescued)body+='\n\nIn the hand of the traveller you saved: “I remember this mark. They carved it on the inside of our boat.”'
 if(S.rare){body+='\n\nHeld to the sky, the fibres show a tiny self-portrait of Iri asleep at the helm. The tide is running upwards.';award('Ghost print')}
 collect(t);addCarving()
 if(Object.values(P.worlds).filter(w=>w.trace).length===10)award('Keeper of ten voices')
 journal(title,body+'\n\nSeal recorded — '+seal+'. Rake your lamp across the wood beneath this page.')
}
// Provenance is stored alongside the original journal string format for old saves.
function archivePage(title,body){
 let index=P.read.indexOf(title+' • '+body)
 if(index<0){
  index=P.read.push(title+' • '+body)-1
  if(!P.folio)P.folio={}
  P.folio[index]=[P.i,title.length]
 }
 return index
}
function journalEntry(s,index){
 let meta=P.folio?.[index],i=meta?.[1]??s.lastIndexOf(' • ')
 return {title:s.slice(0,i),body:s.slice(i+3),island:meta?.[0]}
}
function paperStyle(title,body,island){
 let p=$('panel'),nav=$('choices'),tag=p.querySelector('small')
 let print=/portrait|negative|print|contact sheet|silver/i.test(title)
 let type=print?'Photograph':/record|notice|dispatch|order|office|station|copy|catalogue|manifest/i.test(title)?'Record':/rubbing|chart|sketch/i.test(title)?'Chart':'Manuscript'
 p.classList.add('sheet');p.dataset.medium=type
 p.prepend(nav)
 tag.textContent=(islands[island]?.[0]||'Voyage log')+'   /   '+type
 p.querySelector('h2').textContent=title
 let text=p.querySelector('p')
 text.textContent=body.replace(/<br\s*\/?>/gi,'\n')
 insertPrint(p,title)
 p.scrollTop=0
 sound(760,.23,.065,105,0,true)
 return nav
}
function documentPage(title,body,island=P.i){
 show('read','','',[['Return',play]])
 let nav=paperStyle(title,body,island),btn=nav.firstChild
 btn.setAttribute('aria-label','Return to adventure')
 btn.focus({preventScroll:true})
 let mark=document.createElement('span')
 mark.className='pageStamp'
 mark.textContent='FIELD JOURNAL   /   '+String(P.read.indexOf(title+' • '+body)+1).padStart(2,'0')
 nav.append(mark)
}
// Event director never writes collision, quest or inventory state.
function directEvents(dt){
 if(rescue)return
 let m=S.mood=S.mood??{quiet:0,wait:19,seen:{},recent:[],left:0}
 m.left-=dt
 if(panic>0||P.i===2&&(streetDanger>0||alarm>0)){m.quiet=0;m.wait=max(m.wait,12);m.left=0;return}
 m.quiet+=dt;m.wait-=dt
 let zone=P.layer+':'+floor(x/5)+':'+floor(y/5)
 if(zone!==m.zone){
  if(m.seen[zone]&&P.time-m.seen[zone]>24)m.revisit=true
  m.seen[zone]=P.time;m.zone=zone
 }
 if(m.wait>0)return
 m.wait=4+Math.random()*6
 let sheltered=inside()||(P.i>=3?underRoof(x,y):P.i===2&&shops.some(b=>x>b.x&&x<b.x+8&&y>b.y&&y<b.y+6))
 let stress=min(.85,.08+.1*pref.horror+.003*min(70,m.quiet)+.14*(1-day())+.09*Number(!!sheltered)+.07*rain()+.08*!!S.trace+.07*!!S.box+.12*!!m.revisit-.035*m.recent.length)
 if(Math.random()>stress)return
 let pool=['footfall','echo','figure','hush',sheltered?'blackout':'squall']
 if(m.revisit)pool.push('shift','shift')
 if(S.trace)pool.push('answer')
 let options=pool.filter(k=>!m.recent.includes(k))
 m.kind=options[floor(Math.random()*options.length)]
 m.recent=[m.kind,...m.recent.slice(0,2)];m.wait=24+Math.random()*27-5*pref.horror
 m.left=m.duration=m.kind==='squall'?8:3.6;m.quiet=0;m.revisit=false
 let r=a+(Math.random()-.5)*1.3
 m.u=x+4*cos(r);m.v=y+4*sin(r)
 if(m.kind==='shift')m.moved=!m.moved
 if(m.kind==='hush')return
 if(P.i===3&&m.kind==='shift')echo.shut=2.7
 if(m.kind==='echo'&&[0,3,6,9].includes(P.i))chorus(m.u,m.v,.19)
 if(m.kind==='answer'&&[1,3,7].includes(P.i))bellAt(m.u,m.v,.075)
 if(m.kind==='footfall'){m.u=x-2*cos(a);m.v=y-2*sin(a)}
 let hz=lore[P.i][4]
 spatial(m.kind==='squall'?64:hz,m.kind==='footfall'?.44:2.5,.14,m.u,m.v,m.kind!=='answer')
 if(m.kind==='answer'||m.kind==='echo')spatial(hz*.503,2,.064,x*2-m.u,y*2-m.v)
}
function storyMeshes(box,T,quad){
 let threshold=locate('descent')
 if(threshold)scarMesh(box,quad,threshold)
 let t=locate('trace')||locate('imprint'),m=S.mood
 if(t){
  let {u,v}=t,k=P.i%3
  box(u,v,0,.53,.34,.54,0x49362b,.13)
  for(let n of [-1,1])box(u+n*.19,v,0,.042,.38,.56,0x201d19,.13)
  if(!S.trace)box(u,v,.56,.33,.23,.02,0xf3dfad,-.17)
  if(S.trace)sealLines(P.i,(l,j,r,h)=>{
   let dx=r-l,dy=h-j
   box(u+.065*(l+r),v+.065*(j+h),.55,.13*hypot(dx,dy),.021,.01,torch?0xffe599:0x1e1511,Math.atan2(dy,dx))
  })
  for(let j of [-1,1])for(let i=0;i<=k;i++)box(u+.055*(i-1),v+j*.18,.16,.017,.033,.18,torch?0xe4be62:0x2e2119,.13)
  for(let i=0;i<5;i++)if(!wall(u+.44+.225*i,v))box(u+.44+.225*i,v+.085*(i%2),.021,.16,.084,.014,0x271d19,.15)
  // Different keepsakes beside the paper. Leave the route clear.
  let metal=0xc7a565,ink=0x191b22
  function prop(i,j,z,w,d,h,col,r=0){box(u+i,v+j,z,w,d,h,col,r)}
  switch(P.i){
   case 0:case 6:
    prop(-.14,-.13,.55,.22,.034,.2,0xd7cbaa)
    prop(-.14,-.105,.58,.18,.018,.15,ink)
    for(let i of [-.18,-.11])prop(i,-.086,.6,.034,.016,.084,0xc58c62)
    break
   case 1:case 7:
    for(let i=0;i<12;i++)prop(.19+.081*cos(i*pi/6),.081*sin(i*pi/6),.56,.05,.038,P.i===1?.19-.02*(i%2):.036,metal,i*pi/6)
    break
   case 2:
    prop(-.22,0,.56,.15,.13,.16,0xd6dfdd);prop(-.22,.07,.62,.1,.01,.035,0xaa271a);prop(-.22,.072,.59,.035,.01,.10,0xaa271a);break
   case 3:
    for(let i=0;i<6;i++)prop(.12+.02*i,.09,.56,.02,.3,.022,i%2?ink:0x7f1919,.33)
    break
   case 4:case 8:
    for(let i=0;i<4;i++)prop(-.24+i*.04,.1,.56,.035,.04,.09+.06*sin(i),P.i===4?0x89dcff:0xad6a44,.4)
    break
   case 5:case 9:
    prop(0,-.13,.56,.42,.12,.21,ink)
    for(let i of [-.1,.1])prop(i,-.062,.62,.093,.015,.09,metal,.31)
    prop(.17,-.11,.77,.012,.012,.3,metal)
  }
  box(u+(m?.moved?-.39:.39),v,0,.13,.14,.22,0x995d38,.3)
 }
 if(!m||m.left<=0||!['figure','shift'].includes(m.kind)||hypot(m.u-x,m.v-y)<2||wall(m.u,m.v))return
 let u=m.u,v=m.v,z=.035*sin(T*3)
 for(let i=0;i<9;i++)box(u+.03*sin(i*.6),v,z+.09+i*.14,.55-i*.036,.27,.16,0x12131b,i*.08)
 box(u+.115,v,z+1.38,.21,.2,.29,0x242331,.31)
}
function storyFX(){
 let m=S.mood
 if(!m||m.left<=0)return
 let strength=min(1,m.left,(m.duration-m.left)*2)
 if(m.kind==='squall'&&!inside())rainFX(P.time,88)
 if(['squall','blackout','hush'].includes(m.kind))rect(ctx,'rgba(7,12,28,'+strength*(m.kind==='blackout'?.4:.18)+')',0,0,W,H)
}

// The carving survives the removal of the page. Its reading depends on light.
const impressions=[
 'The girl in the print is Nell. Her second shadow points through the cellar wall.',
 'The roots name the ship: Wake. The ferry never had a bell before it went down.',
 'Stamped on the dispatch slip is a seven-digit patient number. It is the date of the sinking.',
 'A single loose stitch leads from Mara’s name to the name of her daughter, Iri.',
 'The diagram has no scale. Its ridges are the wave of someone saying “Mother”.',
 'The bootprints are identical, including the nail missing from the left heel. One pair belonged to an echo.',
 'Iri annotated the margin: “It came out of the bath before the picture did.”',
 'One face of the bronze is stamped NIGHT. The other is stamped BORROWED.',
 'The current flowed from the archive to the mast. The flash was a distress signal.',
 'The first recording is silent until you turn away. Then a child says “Nell”.'
]
function addCarving(){
 if(S.trace&&!S.imprint&&S.traceAt&&!P.layer&&!rescue)add('imprint',...S.traceAt,lore[P.i][0]+' carving · Lamp','imprint',.49)
}
function inspectSeal(t){
 if(!torch)return note('Shallow cuts in the wood. Turn on Lamp and inspect again.',4)
 collect(t);threshold();save();let total=Object.values(P.worlds).filter(w=>w.imprint).length
 if(total===10)award('Beneath the ink')
 journal('Rubbing · '+lore[P.i][0],impressions[P.i]+'\n\n'+total+' of 10 impressions copied.'+(P.i?'\n\n'+reverses[P.i][2]:''))
}
function insertPrint(p,title){
 let photo=/portrait|negative|print|contact sheet|silver/i.test(title),map=/chart|rubbing|cable/i.test(title)
 let seal=lore.findIndex(r=>title==='Rubbing · '+r[0])
 if(!photo&&!map&&seal<0)return
 let c=art(320,186,b=>{
  let ink='#493225'
  rect(b,'#fff0c8',0,0,320,186)
  if(seal>=0){
   // A graphite transfer of the same carved mark seen on location.
   rect(b,'#c5b18e',8,8,304,170)
   for(let j=0;j<700;j++)rect(b,'#2c242315',9+j*139%280,11+j*j%161,12+j%8,1)
   sealLines(seal,(u,v,q,r)=>{
    b.strokeStyle='#36291f';b.lineWidth=5.5;b.lineCap='round';b.beginPath();b.moveTo(160+u*68,92+v*68);b.lineTo(160+q*68,92+r*68);b.stroke()
   })
  }else if(photo){
   let negative=/negative|silver|contact/i.test(title)
   let g=b.createLinearGradient(0,0,0,176)
   g.addColorStop(0,negative?'#151922':'#f9dba3');g.addColorStop(1,negative?'#bac1ad':'#7f6340')
   rect(b,g,9,9,302,168)
   if(negative)ink='#e2e0cc'
   for(let i=0;i<11;i++)rect(b,'#452f234d',10,100+i*7,300,2)
   path(b,'#38271fb8',9,99,85,51,117,79,194,29,311,98)
   for(let [u,h] of [[98,65],[154,96],[230,56]]){
    oval(b,ink,u,h,15,18);path(b,ink,u-12,h+13,u+12,h+13,u+25,164,u-25,164)
    if(u!==154)for(let i=-2;i<=2;i++)path(b,'#fff0c8',u-19,h+i*4,u+18,h+i*5-5,u+18,h+i*5-2)
   }
   path(b,ink,134,161,166,161,206,176,182,176)
   path(b,ink,134,161,166,161,120,176,100,176)
   for(let i=0;i<550;i++)rect(b,'#fff1c532',10+i*97%298,10+i*i%165,1,2)
  }else{
   for(let [u,v] of [[57,52],[122,133],[225,68],[281,131]]){
    oval(b,'#98532575',u,v,23,16,.62);oval(b,'#64422289',u+16,v+4,13,8)
   }
   b.strokeStyle=ink;b.lineWidth=3;b.setLineDash([5,6]);b.beginPath();b.moveTo(57,52);b.bezierCurveTo(97,70,80,197,226,68);b.stroke()
   label(b,'×',56,62,43,'#8a2416');label(b,'N',283,36,21,ink)
   path(b,ink,284,41,291,78,283,70,275,78)
  }
  path(b,'#cba573',0,110,30,121,0,127)
 })
 c.style.cssText='position:static;height:auto;pointer-events:none;float:right;width:36%;margin:6px 0 10px 16px;transform:rotate(3deg);box-shadow:1px 3px 7px #30190970'
 p.querySelector('p').prepend(c)
}

// Keel, root, snow, thread, vein, coil, iris, disc, fork and wake.
// World scars and journal sketches use the very same strokes.
const cuts=[
 '0648880606464248','4206458645654845','4147147402266282','0262268686640420','281440344668','008088082666622424','0440844804444445','014081877817010484','0044484480404448','0614283648466886'
]
function sealLines(i,stroke){
 let row=cuts[i]
 for(let j=2;j<row.length;j+=2)stroke((row[j-2]-4)/4,(row[j-1]-4)/4,(row[j]-4)/4,(row[j+1]-4)/4)
}
