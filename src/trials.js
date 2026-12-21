// On terrain crossings stamina and time run in the world. The player chooses when to commit.
function climb(t){
 let holds=['Left','Right','Right','Left','Right'],progress=0
 function next(){
 show('ledge','The north face','Handhold '+(progress+1)+' of 5 • the '+holds[progress].toLowerCase()+' side is dry.<br>Stamina '+Math.ceil(P.stamina),['Left','Right'].map(h=>[h,()=>{
 if(P.stamina<6){play();note('Rest before climbing.');return}
 P.stamina-=6
 if(h!=holds[progress]){play();damage(18,'You slipped from the cliff.');save();return}
 sound(140,.22,.16);if(++progress==holds.length){collect(t);play();note('You found the survey mark.')}else next()
 }]).concat([['Descend',play]]))
 }
 next()
}
function trial(){
 if(!S.box||P.i!==9||S.finale||rescue)return
 if(!P.trial){P.trial=1;save()}
 if(P.trial===1){panic=max(panic,4);if(hypot(x-3.5,y-19.5)<1.6){P.trial=2;note('West beacon lit. Reach the east beach.');save()}}
 if(P.trial===2){panic=max(panic,4);if(hypot(x-25.5,y-18.5)<1.6){P.trial=3;S.finale=true;panic=0;note('The vault opens. Return to the skiff.');save()}}
}
