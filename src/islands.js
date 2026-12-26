// Collision, scenery and the placement of objectives share one floor plan.
const chapters=[
 ['The last supper','The lane behind you seals itself. The lamplighter lived in the red house to the left. A diary lies open under his window.',0x535038,0x674d41,'#102238','#b37b65','The Mourner'],
 ['The singing seam','Mara hid a bearing inside a vein of singing glass. Find the rope on the west scree. The blind crawler hunts running feet.',0x626373,0x434452,'#15233d','#a49fb1','The Listener'],
 ['Station Six','A broken transmission leads to Iri’s camp. The east tent holds a spare fuse. Stay out of the patrol drone’s sight.',0x535538,0x5e5948,'#213645','#dca35f','Survey drone'],
 ['A borrowed face','A shape has followed Iri. Expose it on glass. Start in the red darkroom to the west. Light attracts it.',0x353844,0x343449,'#100e24','#635e87','Negative'],
 ['The sun engine','Two bronze mirrors must carry sunlight from the east through the west junction to the north wall. Watch the sentinel’s sweep.',0x997557,0xab805d,'#35273a','#f8b45d','The Surveyor'],
 ['A line to ground','Iri ran copper to the mast before the storm took her boat. Ground both ends at low charge. Stone shelters break the lightning.',0x394f4c,0x475457,'#0a1c2e','#588189','Storm kite'],
 ['The archive','Nine bearings, nine voices. Mara left the lock at the head of the causeway. Set the voyage in order and outrun the keeper.',0x695942,0x86715c,'#18132e','#d68e5d','The Archivist']
].map(([title,arrival,ground,stone,sky,horizon,enemy])=>({title,arrival,ground,stone,sky,horizon,enemy}))
let isle,sites,echo
function underRoof(u,v){return sites?.homes.some(b=>u>b.u+.9&&u<b.u+b.w-.9&&v>b.v+.9&&v<b.v+b.h-.7)}
function chapterWorld(line){
 const n=P.i
 isle=chapters[n-3]
 if(!S.edition){
  if(Object.keys(S).some(k=>k!=='startRead')&&!rescue){
   // Bell-era maps had different walls. Honour an earned crossing on upgrade.
   if(S.box&&n===9){S.openVault=true;S.westLight=P.trial>=2;S.box=!!S.finale}
   if(S.box&&n===3)S.gateOpen=true
   pose(...start);P.checkpoint=[...start,0]
  }
  S.edition=12
 }
 if(!S.startBag)S.startBag=clone(P.bag)
 sites={homes:[],blocks:[],lamps:[],trails:[]}
 function blocks(type,...rects){
  for(let [u,v,w,h] of rects){line(u,v,w,h);sites.blocks.push({u,v,w,h,type})}
 }
 function house(u,v,type='house',w=7,h=6){
  let c=u+floor(w/2),d=v+h-1
  sites.homes.push({u,v,w,h,type,c,d})
  line(u,v,w,1);line(u,d,w,1);line(u,v,1,h);line(u+w-1,v,1,h);line(c,d,1,1,0)
  if(type==='temple')line(c-1,d,3,1,0)
  sites.lamps.push([c-.7,d+.12,1.23],[c+.8,v+1.48,.8])
 }
 const prop=(id,u,v,label,k='relic')=>add(id,u,v,label,k)
 function road(...points){sites.trails.push(points)}
 g=[[14,8],[20,5],[6,4],[22,5],[24,11],[23,5],[14,2]][n-3].map(z=>z+.5)
 echo={clock:0,sil:0,spot:null,shut:0,vocal:0,event:3,quiet:0,rift:0,well:0,face:0,step:0,rumble:1,water:0,indoors:0,alarm:0}
 road([14.5,23],[14.5,19],[13.6,16],[15.4,13],[13.5,9],[14.5,4])
 if(n===3){
  house(5,13,'red');house(3,5);house(19,8,'blue');house(10,1,'temple',9)
  blocks('pine',[1,13,2,4],[18,7,1,1]);blocks('hedge',[17,15,1,4],[9,11,2,1],[21,15,5,1])
  road([8.5,19],[12,20],[16,18],[20,16],[22.5,14])
  road([6.5,11],[8,12],[12,13],[15,12],[17.4,10],[20.5,6],[23,4])
  road([14,8],[11,8],[11,12]);road([15,14],[17,13],[19,14],[22.5,14])
  prop('page',8,15,'Lamplighter’s diary','book')
  prop('loom',6,7,'A quilt of names','book');prop('oven',22,10,'The last loaf','book')
  prop('furrow',22,18,'Inspect the plough stone','rune');prop('tomb',23,4,'Inspect the nameless grave','rune')
  prop('rite',14,3,'Temple · offering bowls','shrine')
  prop('well',14,12,'Look into the well','well');prop('arch',14,20,'South arch · village exit','arch')
  if(!S.gateOpen&&!rescue){
   line(1,21,27,1,1)
   if(y>20.8){pose(14.5,19.65,-1.99);P.checkpoint=[x,y,0]}
  }
  sites.lamps.push([13.65,12.6,1.19],[21.6,17.95,.82],[23.95,4.55,.88])
 }else if(n===4){
  blocks('rock',[6,5,3,13],[10,1,2,11],[17,8,3,12],[22,2,2,10],[13,11,4,2],[1,1,5,6])
  prop('rope',4,12,'Climbing rope','loot');prop('face',14,13,'Scale the north face','ladder')
  prop('seam',14,5,'Sound the glass seam','crystal');prop('quartz',21,5,'Extract singing crystal','crystal')
  prop('log',11,15,'Survey notes','book')
 }else if(n===5){
  house(18,12,'tent');house(4,6,'tent');blocks('cargo',[12,6,2,7],[16,8,8,1],[4,14,5,1])
  prop('spare',21,14,'Ceramic fuse','fuse');prop('radio',7,8,'Field receiver · tune','radio')
  prop('source',22,4,'Track the last signal','signal')
  road([7,11],[8,13],[12,15],[17,18],[21.5,18])
 }else if(n===6){
  house(4,13,'darkroom');blocks('pine',[2,5,7,2],[12,8,2,9],[17,2,3,8],[19,14,6,3],[22,7,4,2])
  prop('plate',7,15,'Take unexposed plate','plate');prop('lens',24,4,'Expose camera at the eclipse','lens')
  prop('fix',9,17,'Silver bath · develop','bath')
  road([7,19],[10,20],[15,20],[17,13],[21,11],[21.2,5],[24,4])
 }else if(n===7){
  blocks('column',[3,6,3,3],[9,5,3,3],[16,5,3,3],[22,6,3,3],[9,14,3,5],[17,14,3,5])
  prop('sun',21,11,'East mirror','mirror');prop('dawn',7,11,'West mirror','mirror')
  prop('seal',7,3,'Sun gate','shrine');road([7.5,3],[7.5,11.5],[25,11.5])
 }else if(n===8){
  blocks('rock',[3,8,5,2],[21,8,5,2],[10,6,1,9],[18,6,1,9],[2,15,5,1],[22,15,5,1])
  prop('westRod',5,5,'Earth the west cable','rod');prop('eastRod',23,5,'Earth the east cable','rod')
  prop('mast',14,3,'Connect the storm mast','mast')
  for(let u of [6,14,22])prop('cover'+u,u,11,'Stone shelter · wait here','shelter')
 }else{
  blocks('column',[4,6,3,8],[9,7,3,3],[18,7,3,3],[22,6,3,8],[8,15,4,2],[17,15,4,2])
  prop('vault',14,4,'Fit the nine bearings','vault')
  prop('westLight',3,19,'West fire','beacon');prop('eastLight',25,19,'East fire','beacon')
  road([3,19.5],[14,19.5],[25,19.5])
 }
 prop('camp',n===3?16:12,18,'Rest · checkpoint','camp');prop('bandage',n===6?3:4,17,'Bandage','loot');prop('cell',25,16,'Battery','loot')
 prop('boat',14,22,n===9?'Open the archive':'Board skiff','boat')
 if(n===5||n===8){prop('stranger',26,17,'Help the lookout','person');if(S.stranger)prop('cache',3,3,'Salvage tin','loot')}
 spawnFallen()
}
function chapterLead(){
 let n=P.i
 if(P.ending&&n===9)return ['Voyage complete','Your decision stands. View the ending at the skiff or replay a chapter from the menu.']
 if(S.box)return [n===9?'Return to the archive':'South dock · passage open',n===9?'Open the chest at the skiff. Will you return the voices?':'The route to '+islands[n+1][0]+' is open. Board the skiff on the south shore.']
 if(n===3){
  if(S.risen)return ['Run to the south arch','Use Pulse to gain time. Fit the well key in the south gate.']
  if(S.solved)return ['The well is singing','Look into the well in the middle of the village to raise the key.']
  if(!S.page)return ['Diary · red house SW','Enter the red house west of the arch. Read the lamplighter’s diary.']
  if(!S.loom)return ['Weaver · northwest','Find the quilt inside the northwest cottage. Its door faces south.']
  if(!S.oven)return ['Baker · east','Find the last loaf inside the blue cottage in the east lane.']
  if(!S.furrow)return ['Lantern · SE field','Turn on Lamp beside the plough stone in the southeast farm. Inspect it in the light.']
  if(!S.tomb)return ['Lantern · NE graves','Turn on Lamp by the unmarked grave in the northeast. Inspect its stone.']
  return ['Temple · north','Offer the four memories from first light to burial. The journal holds the recipes and inscriptions.']
 }
 if(n===4&&P.bag.rope&&P.stamina<30)return ['Rest · need 30 stamina','Stand still until you have 30 stamina for the climb.']
 if(n===4)return !S.face?!P.bag.rope?['Rope · west','Circle the western ridge from the south to find the coil.']:['Climb · middle ridge','Approach the central cliff from the south with 30 stamina. Use the dry handholds.']:!S.seam?['Listen · blue seam','Touch the blue vein north of the cliff.']:['Echo · east','Cross north of the long ridge. The answer lies in the next ravine to the east.']
 if(n===5)return !S.spare?['Fuse · east tent','Search inside the east tent near the landing.']:!S.radio?['Receiver · west tent','Tune the receiver until the pulse lines up with the carrier.']:['Signal · '+Math.round(100/(1+hypot(x-22.5,y-4.5)*.13))+'%','Walk toward a stronger signal beyond the northeast cargo wall.']
 if(n===6)return !S.plate?['Red darkroom · west','Collect a glass plate from the red hut.']:!S.lens?['Camera · northeast','Circle the east end of the hedge to the tripod. Switch Lamp off. Expose when the moon is centred.']:['Silver bath · west','Take the exposed plate back to the darkroom. Work without your lamp.']
 if(n===7)return S.sunDir!==3?['East mirror · face west','At the east disc turn the beam toward the western disc.']:S.dawnDir!==0?['West mirror · face north','Turn the west beam toward the gate in the northwest.']:['Sun gate · northwest','Release the bearing from the gate north of the west mirror.']
 if(n===8)return [S.westRod&&S.eastRod?'Summit mast · north':'Earth cables · '+(+!!S.westRod + +!!S.eastRod)+'/2','Earth both rods in the northwest and northeast corners. Then connect the central mast. Use when charge reads LOW. Wait under a stone canopy during high charge.']
 return !S.openVault?['Vault · north','Fit the bearings in voyage order. Review the map if the rings slip.']:!S.westLight?['Run · west fire','Light the southwest brazier near the beach. Use Pulse.']:['Run · east fire','Run along the shore to the southeast brazier. Return to the dock.']
}
