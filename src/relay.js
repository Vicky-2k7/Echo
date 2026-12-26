async function api(op,l,answer=''){
 let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000)
 try{let r=await fetch('/',{method:'POST',body:JSON.stringify({op,code:l.code,token:l.key,answer,point:l.point}),signal:controller.signal});if(!r.ok)throw Error();return await r.text()}finally{clearTimeout(timer)}
}
function die(why){
 if(!active)return
 sound(310,.8,.34,22);buzz(100)
 if(rescue)return show('failed','Lost in the mist',why,[['Retry rescue',()=>startHelp(rescue)],['Leave',home]])
 P.loss={why,key:random(24),code:random(6).toUpperCase(),point:[P.i,P.layer,floor(x),floor(y)]};save();loss()
}
function loss(){
 let l=P.loss
 if(P.practice)return show('loss',I[0]+' · Practice',l.why,[['Checkpoint',restart],['Retry',()=>replay(P.i)],['Menu',home]])
 show('loss','Signal lost',l.why+' Your supplies and discoveries are saved.',[...(net?[['Call friend',()=>publish()]]:[]),['Pass this phone',()=>startHelp({point:l.point,local:true})],['Checkpoint',restart],['Menu',home]])
 if(l.live)msg('Private rescue code • '+l.code)
}
async function publish(op='open'){
 let l=P.loss;if(!l||busy)return;busy=true
 try{let r=await api(op,l);if(mode!='loss'||l!==P.loss)return
 if(r=='saved')revive()
 else if(r=='waiting'){l.live=true;save();loss()}
 else msg('Request expired. Call again to reopen.')}catch{msg('Relay unreachable. Checkpoint recovery is available.')}finally{busy=false}
}
setInterval(()=>{if(mode=='loss'&&P.loss?.live)publish('poll')},4000)
function join(){
 show('join','Answer a call','Find the explorer, stabilize them with a bandage and carry them to their skiff.',[['Join',async()=>{
 let code=$('code').value.trim().toUpperCase();if(!/^[A-F0-9]{12}$/.test(code))return msg('Enter a 12-character code.')
 try{let key=db.id,answer=await api('join',{code,key});if(mode!='join')return
 if(!/^[12]{4}:\d+,\d+,\d+,\d+$/.test(answer))return msg('Unavailable or already rescued.')
 let point=answer.split(':')[1].split(',').map(Number)
 if(!islands[point[0]])return msg('Island version mismatch.')
 startHelp({point,answer,key,code})}catch{msg('Relay unreachable.')}}],['Back',home]],'<input id=code placeholder="Private code" maxlength=12>')
}
function startHelp(r){
 let [i,l,u,v]=r.point
 rescue={...r,carry:false,where:l==1?'cellar':l==2?'attic':(v<12?'north':'south')+(u<14?'west':'east')}
 let p=fresh(i);p.bag.latch=1;p.bag.bandage=0;hydrate(p);huntIn=9;play();note(i===2?'Take the bandage just east of the entrance.':'Take a bandage from the west beach.',5)
}
function spawnFallen(){
 if(!rescue||rescue.carry||P.layer!==rescue.point[1])return
 let [,,u,v]=rescue.point
 // A loss on top of a collectible must leave a clear rescue prompt.
 const open=(i,j)=>!wall(i,j)&&!furnished(i+.5,j+.5)&&!things.some(t=>floor(t.u)===i&&floor(t.v)===j)
 if(!open(u,v)){
  let q=[[u,v]],seen=new Set()
  for(let [i,j] of q){
   if(seen.has(i+j*29))continue
   seen.add(i+j*29)
   if(open(i,j)){u=i;v=j;break}
   for(let p of [[i+1,j],[i-1,j],[i,j-1],[i,j+1]])if(!wall(...p))q.push(p)
  }
 }
 add('fallen',u,v,'Stabilize explorer','person',.9)
}
async function finishHelp(){
 let r=rescue
 if(r.local){rescue=null;hydrate(db.run);award('Helping hand');return revive()}
 show('sending','Sending signal','Hold on…',[])
 try{let ans=await api('finish',r,r.answer)
 if(ans=='credited'){db.wins++;award('Rescuer');store();show('won','Rescuer','Your friend can continue. Your own adventure is unchanged.',[['Home',home]])}
 else show('late','Signal closed','The mission was claimed or expired.',[['Home',home]])}
 catch{show('retry','No signal','Retry when connected.',[['Retry',finishHelp],['Leave',home]])}
}
function revive(){
 delete P.loss;P.health=max(70,P.health);P.bleed=0;P.injury=0;P.stamina=100;grace=12;panic=0;save()
 show('found','Back from the tide','You have twelve seconds of protection.',[['Continue',play]])
}
