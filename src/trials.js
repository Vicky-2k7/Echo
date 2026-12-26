// On terrain crossings stamina and time run in the world. The player chooses when to commit.
function climb(t){
 let holds=['Left','Right','Right','Left','Right'],progress=0
 function next(){
 show('ledge','The north face','Handhold '+(progress+1)+' of 5 • the '+holds[progress].toLowerCase()+' side is dry.<br>Stamina '+Math.ceil(P.stamina),['Left','Right'].map(h=>[h,()=>{
 if(P.stamina<6){play();note('Rest before climbing.');return}
 P.stamina-=6
 if(h!=holds[progress]){play();damage(18,'You slipped from the cliff.');save();return}
 sound(140,.22,.16);if(++progress==holds.length){give('rope',-1);collect(t);pose(14.5,10.4);checkpoint();play();note('On the ridge · follow the blue vein.')}else next()
 }]).concat([['Descend',play]]))
 }
 next()
}
