// First hop to the last sighting. Search backwards from the goal on the collision grid.
const streetQueue=new Int16Array(29*25),streetParents=new Int16Array(29*25)
function streetStep(u,v,tx,ty){
 if(watcher.clear(u,v,tx,ty))return [tx,ty]
 const start=floor(u)+29*floor(v),end=floor(tx)+29*floor(ty)
 streetParents.fill(-1);streetParents[end]=end;streetQueue[0]=end
 for(let i=0,n=1;i<n;i++){
  let p=streetQueue[i];if(p===start)break
  for(let j of [p-1,p+1,p-29,p+29]){
   if(streetParents[j]!==-1||wall(j%29,floor(j/29)))continue
   streetParents[j]=p;streetQueue[n++]=j
  }
 }
 let k=streetParents[start]
 return k<0?[u,v]:[k%29+.5,floor(k/29)+.5]
}
function trailBearing(){
 if(rescue||P.i!==1)return ''
 let id=S.box?'boat':S.rang?'looseKey':!S.journal?'journal':'task'
 let o=things.find(o=>o.id===id)
 if(!o)return ''
 let dx=o.u-x,dy=o.v-y,d=hypot(dx,dy)
 if(d<1.48)return ' · nearby'
 return ' · '+['E','SE','S','SW','W','NW','N','NE'][(Math.round(Math.atan2(dy,dx)*4/pi)+8)%8]+' '+Math.ceil(d)+' m'
}
