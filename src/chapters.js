function milestone(t,title,story){
 collect(t);checkpoint();journal(title,story)
}
function passage(t,text){
 S.box=true
 if(t)collect(t)
 grace=5;panic=0;checkpoint();award(isle.title)
 journal(isle.title,text+'<br><br>'+chapterLead()[1])
}
function offering(order=[]){
 let words=['Ash','Thread','Seed','Bread'],answer=['Seed','Bread','Thread','Ash']
 show('altar','The four bowls','Begin at dawn. Finish at the grave.<br>Field · Hearth · Loom · Grave<br><br>'+order.concat(Array(4-order.length).fill('—')).join('  /  '),words.filter(w=>!order.includes(w)).map(w=>[w,()=>{
  spatial(160+order.length*90,1,.2,14,4)
  let q=order.concat(w)
  if(q.length<4)return offering(q)
  if(q.some((s,i)=>answer[i]!==s))return textPage('Cold ashes','The bowls empty. Harvest comes before baking. The baker feeds the weaver, who wraps the dead. Read the stones for the first and last offerings.')
  S.solved=true;echo.rift=5;echo.spot=[14.5,5.55];echo.sil=3;echo.shut=2;grace=4
  checkpoint();play();note('Every candle turns blue. A chain rattles in the well.',5);bellAt(14.5,4,.22);chorus(14.5,5.5,1)
 }]).concat([['Leave',play]]))
}
function receiver(t,v=S.tuning??2){
 let f=100+v*.5,delta=abs(v-6)
 S.tuning=v;spatial(300+delta*170,.32,.075,7.5,8.5,delta>0)
 show('dial','Station Six',f.toFixed(1)+' MHz · '+(delta?'Static '+delta+' marks '+(v<6?'below':'above')+' carrier':'“Under the north tarpaulin. I can hear my own voice.”')+'<br>Find the clear channel. Lock the carrier to track the source.',
 [['− 0.5',()=>receiver(t,max(0,v-1))],['+ 0.5',()=>receiver(t,min(10,v+1))],['Lock signal',()=>delta?msg('Still in static. Tune toward the carrier.'):milestone(t,'A second Iri','The original voice repeats four seconds late. Walk toward a stronger signal. The receiver now shows its strength.')],['Leave',play]])
}
function mirror(t){
 let east=t.id==='sun',key=east?'sunDir':'dawnDir',k=S[key]??1
 show('mirror',t.label,'The ray points <b>'+['north','east','south','west'][k]+'</b>.<br>'+(east?'The receiver is the other mirror, west of here.':S.sunDir===3?'Incoming light from the east. The gate lies north.':'No light arrives from the east.'),[['Turn 90°',()=>{S[key]=(k+1)%4;sound(153,.52,.13,67);save();mirror(t)}],['Step back',()=>{checkpoint();play()}]])
}
function rings(order=[]){
 const bearings=Object.keys(P.worlds).filter(k=>+k<9&&P.worlds[k].box).length
 if(bearings<9)return textPage('Missing bearings','Recovered '+bearings+' of nine passages. Restore the last complete voyage from the menu.')
 const sets=[['Mountains','Bungalow','Shadows'],['Ruins','Forest','Expedition'],['Forbidden','Village','Pier Nine']]
 let answer=['Bungalow','Expedition','Forbidden']
 show('rings','The nine bearings','Each ring holds three bearings. Align the landing, the last transmission and the storm, in that order.<br>'+order.join(' · '),sets[order.length].map(k=>[k,()=>{
  if(k!==answer[order.length])return textPage('The ring slips','Look at the route. The first landing had a house. Iri’s radio was at camp. Her boat sank on the forbidden shore.')
  sound(108*(1+order.length),1,.16,98)
  if(order.length<2)return rings(order.concat(k))
  delete S.pin;S.openVault=true;echo.rift=4;grace=2;checkpoint();play();note('The Archivist wakes. Ignite the west fire!',4)
 }]).concat([['Back',play]]))
}
function charge(){return (echo.clock%10)}
function closeCover(){return [6,14,22].some(u=>hypot(x-u-.5,y-11.5)<1.38)}
function chapterUse(t){
 let id=t.id,n=P.i
 if(rescue&&['boat','fallen','camp','bandage','cell','kit','cache','stranger'].includes(id))return false
 if(['boat','camp','bandage','cell','kit','cache','stranger'].includes(id))return false
 const wait=()=>note(chapterLead()[1],5)
 if(rescue){note('Find the lost explorer and carry them back.');return true}
 switch(id){
 case 'page':
  milestone(t,'The lamplighter','“We sealed our names in the well to keep the plague out. By dawn everyone was gone. The Mourner wears our faces. To undo the vow, feed the four bowls in the order of one day. The weaver and baker knew the middle. Shine your lamp on the plough and grave for the ends.”');break
 case 'loom':
  milestone(t,'The weaver','One thread for each missing villager. “After we ate the loaf I spun the THREAD that wrapped the dead. Mara kept their voices in gold.”');break
 case 'oven':
  milestone(t,'The baker','“I ground the first harvest into BREAD and fed the weaver at noon. By evening, the well was speaking with my son’s voice.”');break
 case 'tomb':case 'furrow':
  if(!torch){note('Empty grooves. Turn Lamp on, then inspect the stone.',5);break}
  if(!S.page){note('The grooves glow. Find the lamplighter’s diary to read them.');break}
  S[id+'Lit']=true;checkpoint()
  milestone(t,id==='tomb'?'Crescent on the grave':'Sun on the plough',id==='tomb'?'The moon reveals “At midnight the last gift is ASH.”':'A sun rises over the word SEED. Give the first grain at first light.');break
 case 'rite':
  if(S.solved||![S.page,S.loom,S.oven,S.furrow,S.tomb].every(Boolean))wait()
  else offering()
  break
 case 'well':
  if(!S.solved){textPage('Another face','The water reflects someone standing behind you. A chain runs down to the bottom. '+chapterLead()[1]);break}
  if(S.risen){wait();break}
  delete S.pin;S.risen=true;give('wellKey');g=[14.5,8.5];grace=2;echo.well=3;checkpoint();sequence('rise');break
 case 'arch':
  if(!S.risen||S.gateOpen){wait();break}
  S.gateOpen=S.box=true;give('wellKey',-1);panic=0;grace=5;buildWorld();checkpoint();award('The last supper');sequence('flight');break
 case 'rope':give('rope');milestone(t,'Climbing rope','The frayed end still holds a survey tag. The north face rises just beyond the central path.');break
 case 'log':milestone(t,'Survey notes','“Keep low. The Listener only hears impacts. Our picks rang like bells until the glass answered in my mother’s voice.”');break
 case 'face':if(P.bag.rope&&P.stamina>=30)climb(t);else wait();break
 case 'seam':if(!S.face)wait();else{bellAt(21.5,5.5,.3);milestone(t,'Resonance','A second seam answers in the east ravine. Mara taught the stone to remember each voice. Walk softly.')};break
 case 'quartz':if(!S.seam)wait();else{impacts.fracture(t.u,t.v,.73,'quartz');passage(t,'An echo trapped in the quartz speaks Iri’s call sign. Her last camp is across the channel.')}break
 case 'spare':milestone(t,'Ceramic fuse','The fuse fits the field radio in the west tent. The drone follows anyone it sees in the open.');break
 case 'radio':if(!S.spare)wait();else receiver(t);break
 case 'source':if(!S.radio)wait();else passage(t,'A recorder under the tarp is still running. Iri saw a second figure in her photograph and sent the negative to the next island.');break
 case 'plate':milestone(t,'Silver plate','The ruined camera points at the eclipse. Use it when the moon is centred. Lamp light will spoil the exposure.');break
 case 'lens':
  if(!S.plate)wait()
  else if(torch)note('Switch off the lamp before exposing.')
  else if(abs(sin(echo.clock*1.25))>.63)note('Wait for the moon to centre, then Use.')
  else milestone(t,'Captured in silver','A figure moves inside the glass. Crouch and keep your lamp off so it cannot see you. Develop the plate in the southwest darkroom.');break
 case 'fix':
  if(!S.lens)wait()
  else if(torch)note('Switch Lamp off before developing.')
  else passage(t,'The double is a reflection of Mara. In her hands, a pair of mirrors traces the route through the ruins.');break
 case 'sun':case 'dawn':mirror(t);break
 case 'seal':if(S.sunDir!==3||S.dawnDir!==0)wait();else passage(t,'Sunlight burns away the map’s false coast. Iri hid the eighth bearing to keep the archive from the salvage fleet.');break
 case 'cover6':case 'cover14':case 'cover22':note('Safe under the canopy. Leave when charge is LOW.');break
 case 'westRod':case 'eastRod':case 'mast':
  if(id==='mast'&&!(S.westRod&&S.eastRod))wait()
  else if(charge()>6)note('Too much charge! Wait for LOW.')
  else if(id==='mast')passage(t,'The storm lights a line to the hidden island. A last message reads “The gold is only a vessel. Let them speak.”')
  else{milestone(t,'Copper line · '+(id==='westRod'?'west':'east'),'The line goes cold. '+(S[id==='westRod'?'eastRod':'westRod']?'Both lines are safe. Connect the central mast when the charge is LOW.':'Earth the other line.'))}
  break
 case 'vault':if(S.openVault)wait();else rings();break
 case 'westLight':case 'eastLight':
  if(!S.openVault||id==='eastLight'&&!S.westLight){wait();break}
  collect(t);bellAt(t.u,t.v,.21)
  if(id==='eastLight'){S.box=S.finale=true;panic=0;grace=7;checkpoint();sequence('dawn')}
  else{stun=2;checkpoint();note('West fire lit. Run east along the shore!')}
  break
 default:return false
 }
 return true
}
// These short shots use the live world. The player's bearings and position stay unchanged.
let shot=''
function sequence(name){
 shot=name;release();active=false;mode='sequence';elapsed=0
 $('menu').hidden=$('hud').hidden=true;paper.hidden=false
 sound(name==='rise'?108:76,1.8,.17,name==='flight'?24:295)
 if(name==='rise')mournerCry(14.5,12.5)
}
function cutFrame(){
 let old=[x,y,a,pitch,P.time],t=min(1,elapsed/3.6),rise=shot==='rise',flight=shot==='flight'
 // Slow the reveal in the middle while preserving both endpoints and shot duration.
 t=t+.105*sin(2*pi*t)
 if(rise){x=14.5;y=14.2-t*.74;a=-pi/2;pitch=.16-.24*t;echo.well=3*(1-t)}
 else if(flight){x=14.5+sin(t*pi)*.6;y=22.8;a=-pi/2;pitch=.02-t*.12}
 else{x=14.5;y=18-t*10;a=-pi/2;pitch=-.18-.085*t}
 P.time+=t*3.6;coast.draw();[x,y,a,pitch,P.time]=old
 let b=brush,w=paper.width,h=paper.height
 b.clearRect(0,0,w,h);b.fillStyle='#05090e';b.fillRect(0,0,w,.11*h);b.fillRect(0,.84*h,w,.16*h)
 b.fillStyle='#ffe2b1';b.font='bold '+floor(h*.041)+'px serif';b.textAlign='center'
 b.fillText(rise?'A key rises. Behind it, the Mourner.':flight?'The seal breaks. The village goes silent.':'Two fires. The last voice is free.',w*.5,h*.93)
 if(t>=1)endShot()
}
function endShot(){echo.well=0;shot='';play();note(chapterLead()[0],4)}
