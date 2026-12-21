const islands=[
 ['Forgotten Island','The bell keeper','“I put the skiff key back behind Mara’s bells in the west bedroom. Ring them as the day passes.” Below, Iri drew a sun, a gull and a moon.','The first keeper, Mara Venn, hid a brass key in the wall of her house. The bell still answers her.','☀◆☾','#62794d'],
 ['Whispering Forest','The silent grove','Iri buried the key under the white tree on the east side of the long grove. Follow the gold glow. Stand beside the trunk, tap Low, then Use to reach under the roots.','Mara kept the names of those who crossed the strait. The trees learned to repeat them.','◆☾☀','#355e45'],
 ['Sunken Settlement','High water','Iri used a lighthouse lens to open the harbour lock. Dive at the blue light in the east channel. Bring the lens to the projector on the abandoned street and aim it at the east lock.','They flooded their own streets to drown a voice coming from the well. It kept singing.','☾☀◆','#477f87'],
 ['Cursed Village','The empty feast','Three hearths remember the dead. Light the cold ones before you ring.','The families fled in a single night. Their shadows stayed for supper.','◆☀☾◆','#916545'],
 ['Hollow Mountains','A split in the sky','Take rope to the north ledge. The survey mark is above the cliff.','The surveyors drilled into a cavern of resonant glass. Each echo held a memory.','☾◆◆☀','#776c62'],
 ['Lost Expedition','The last broadcast','The radio needs a spare cell. Find the expedition camp.','Iri transmitted the names of the missing. Their echoes followed her home, wearing her face.','☀☾◆☀','#807b42'],
 ['Island of Shadows','Borrowed light','The darkroom plate appears only after sunset. Rest at camp to advance time.','The Warden is the last watch of the drowned keepers. They guard the living from the archive.','◆◆☀☾◆','#344850'],
 ['Ancient Ruins','Counterweight','Restore the two stone seals. The eastern seal must wake first.','Mara made a lock from nine bearings. No single captain could open the vault.','☾☀◆☾☀','#887557'],
 ['Forbidden Island','Squall line','The mast collects lightning during a storm. Wait near it or rest at camp.','The last expedition wanted to sell the voices. Iri sank their boat and scattered the bearings.','☀◆☀☾◆☾','#476b61'],
 ['Treasure Island','The keeper’s choice','Read your bearings, then evade the keeper and bring the last bell to shore.','Mara left the archive here for the islands’ children. Its gold cylinders contain the last voices of an entire people.','◆☾☀◆☀☾','#978455']]
const start=[14.5,21.5],size=29
let maze,things,trees,pits,S,I
function wall(u,v){return maze[floor(v)]?.[floor(u)]!==0}
function inside(u=x,v=y){return P.layer||(!P.i&&u>=7&&u<22&&v>=4&&v<15)}
function terrain(u,v){
 if(submerged())return 'water'
 if(P.layer)return P.layer==1?'stone':'wood'
 if(P.i===2&&v>=17&&v<19&&u>3&&u<26)return 'stone'
 if(inside(u,v)||abs(u-14.5)<1.2&&v>=18)return 'wood'
 if(P.i==2&&u>7&&u<22&&v<17||P.i==8&&v>11&&v<15&&(abs(u-14.5)>.68||v>12.3&&v<13.3))return 'water'
 if(P.i==8&&v>11&&v<15)return 'wood'
 if(P.i==4||P.i==7)return 'stone'
 if(u<3||u>26||v<3||v>19)return 'sand'
 if(P.i==1||P.i==5&&v<10)return 'mud'
 return 'grass'
}
function add(id,u,v,label,kind='loot',h=.64){if(!S[id])things.push({id,u:u+.5,v:v+.5,label,kind,h})}
function buildWorld(){
 resetHaunt();watcher.reset();if(P.stones===undefined)P.stones=3
 stains=[]
 I=islands[P.i];S=P.worlds[P.i]||(P.worlds[P.i]={});things=[];trees=[];pits=[]
 maze=Array.from({length:25},(_,v)=>Array.from({length:size},(_,u)=>u==0||v==0||v==24||u==28?9:0))
 function line(u,v,w,h,t=1){for(let j=v;j<v+h;j++)for(let i=u;i<u+w;i++)maze[j][i]=t}
 const hut=(u,v,w,h,t)=>{line(u,v,w,1,t);line(u,v+h-1,w,1,t);line(u,v,1,h,t);line(u+w-1,v,1,h,t);line(u+floor(w/2),v+h-1,1,1,0)}
 if(P.layer){
  for(let j=1;j<24;j++)for(let i=1;i<28;i++)if(i<8||i>20||j<6||j>17)maze[j][i]=P.layer==1?1:2
  if(submerged()){
   line(11,11,7,1);line(12,7,1,2);line(16,7,1,2)
   add('surface',14,16,'Surface at blue light','diveLight',1.18)
   add('pocket',9,10,'Breathe in air pocket','bubbles',1.12)
   add('lens',14,7,'Take chapel lens','lens',.92)
   add('plaque',19,9,'Read the drowned register','book')
   g=[9.5,8.5];spawnFallen();return
  }
  line(13,7,1,8);line(16,10,4,1)
  add('return',14,16,'Return downstairs','stairs')
  if(P.layer==1){add('diary',9,7,'Read cellar diary','book');add('kit',18,8,'Medical kit');add('tunnel',9,15,'Open storm drain','stairs')}
  else{add('chart',18,7,'Torn chart','book');add('photo',10,11,'Inspect portrait','frame',.95);add('battery',15,8,'Battery')}
  g=[9.5,8.5];spawnFallen();return
 }
 if(!P.i){
  for(let b of bite)if(!S[b.id])things.push(b)
  hut(7,4,15,11,2);line(7,10,1,1,0);line(12,5,1,8,2);line(16,5,1,8,2)
  for(let u of [12,16])line(u,9,1,1,0)
  line(8,8,3,1,2);line(18,10,3,1,2)
  if(!S.open)maze[9][12]=3
  add('door',12,9,'Bedroom lock','door',1);add('journal',18,12,'Iri’s diary','book')
  add('cellar',19,6,'Descend to cellar','stairs');add('attic',9,6,'Climb attic ladder','stairs')
  add('fuse',14,6,'Restore lights','lamp');add('portrait',15,11,'Family portrait','frame',.91)
  add('box',9,10,'Bell cabinet','altar',1.25);add('bed',10,6,'Hide by bed','bed',.8)
  add('drawer',17,7,'Brass latch','loot');add('chair',19,11,'Broken chair','chair',.9)
  for(let [u,v,kind,h] of [[20.4,8.4,'bed',.95],[10.9,12.8,'chair',.88],[8.5,5.7,'table',1],[13.5,5.5,'stove',1.5],[12.8,17.8,'crate',.45]])trees.push({u,v,kind,h})
  pits=[[11.5,11.5],[5.5,15.5]]
 }else{
  let layouts=[[],[[5,4,4,10],[12,8,3,10],[18,3,4,10]],[[4,4,6,7],[12,4,5,6],[20,6,5,8]],[[4,4,6,7],[11,7,7,7],[19,4,6,7]],[[6,4,2,14],[11,2,2,12],[16,7,2,13],[21,2,2,12]],[[5,5,7,6],[16,9,6,6]],[[3,8,8,4],[12,4,4,10],[18,12,7,5]],[[6,5,3,4],[12,10,5,5],[18,4,5,6]],[[6,4,4,7],[16,3,3,8],[20,15,4,5]],[[5,4,18,14],[9,7,10,7]]]
  for(let [u,v,w,h] of layouts[P.i]){if([1,4,8].includes(P.i))line(u,v,w,h);else hut(u,v,w,h,[2,3].includes(P.i)?2:1)}
  function clear(u,v){for(let r=0;r<25;r++)for(let k=-r;k<=r;k++)for(let j=-r;j<=r;j++)if(!wall(u+k,v+j)&&!things.some(o=>o.u==u+k+.5&&o.v==v+j+.5))return [u+k,v+j]}
  if(P.i===1){
   if(S.task)S.rang=true
   if(!S.box)add(S.rang?'looseKey':'task',17,5,S.rang?'Brass key · Tap Take':'White tree · Low then Use',S.rang?'brass':'root',S.rang?.94:2.5)
  }else if(P.i===2){
   add('task',19,6,'Dive for lens','diveLight',1.15)
   if(!S.box){
    if(S.rang)add('looseKey',21,17,'Brass key · Tap Take','brass',.94)
    else add('projector',14,17,'Harbour projector','projector',1.14)
   }
  }else{
   add('box',...clear(14,5),'Keeper’s bells','altar',1.3)
   add('task',...clear(19,6),['','','','West hearth','Climb ledge','Power radio','Develop plate','West seal','Ground mast','Fit bearings'][P.i],'lamp',1.15)
  }
  add('journal',...clear(10,16),'Keeper’s log','book')
  if([3,7].includes(P.i))add('east',25,9,P.i==3?'East hearth':'East seal','lamp')
  if(P.i==3)add('south',15,17,'South hearth','lamp')
  if(P.i==4)add('rope',4,12,'Climbing rope')
  add('chart',...clear(5,5),'Hidden rubbing','book')
  for(let j=0;j<=P.i;j++){let q=clear(4+(j*7+P.i)%20,4+(j*3)%14);pits.push(q.map(z=>z+.5))}
 }
 add('boat',14,22,'Board skiff','boat',1.2);add('camp',10,18,'Rest • save','camp',1)
 add('bandage',4,17,'Bandage');add('cell',25,16,'Battery')
 add('stranger',25,4,'Speak to castaway','person',1.45)
 if(S.chart||S.stranger)add('cache',3,3,'Open hidden cache','loot')
 for(let j=0;j<(P.i==1?220:78);j++){
 let u=1+((j*71+P.i*13)%263)/10,v=1+((j*43+j*j*3)%185)/10
 if(!(P.i===1&&u>15&&u<18.6&&v<15)&&!(P.i===2&&v>16)&&!wall(u,v)&&!inside(u,v)&&abs(u-14)>2&&terrain(u,v)!='water'&&!things.some(o=>hypot(o.u-u,o.v-v)<1.3))trees.push({u,v,h:1.4+(j%7)*.34,kind:'tree'})}
 g=[3.5,7.5];if(wall(...g))g=[2.5,3.5];spawnFallen()
}

// Half-extents include clearance for the explorer's hips. Old saves can walk out.
const furniture=[
 [[18.5,12.5,.625,.38],[17.53,7.5,.625,.38],[10.5,6.5,.48,.61],[20.4,8.4,.48,.61],[14.5,5.31,.55,.37],[8.5,5.7,.48,.28]],
 [[9.55,7.51,.625,.38],[18.5,8.18,.52,.36]],
 [[18.56,7.53,.625,.38],[10,6.35,.5,.34],[11,6.35,.5,.34],[18,6.35,.5,.34],[19,6.35,.5,.34]]
]
function furnished(u,v){
 return !P.i&&furniture[P.layer].some(([i,j,w,h])=>abs(u-i)<w&&abs(v-j)<h)
}
