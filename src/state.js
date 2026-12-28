const $=s=>document.getElementById(s),ctx=$('c').getContext('2d',{alpha:false}),pi=Math.PI,{sin,cos,hypot,floor,abs,min,max}=Math,limit=(a,b,c)=>max(b,min(a,c))
let random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('')
const brand={title:'Undertow',studio:'MERIDIAN',mark:'✥'},slot='meridian-lantern-1',nativeShell=document.baseURI.includes('offline.invalid'),net=!nativeShell&&location.protocol.startsWith('http'),clone=o=>JSON.parse(JSON.stringify(o))
let db={id:random(24),wins:0,awards:[],prefs:{sensitivity:5,fov:88,quality:1,fps:30,shake:true,flash:false,lefty:false,haptic:true,sprint:true,horror:1,volume:65,pad:9,buttons:0},run:null},stored=true
for(let k of [slot,slot+'.bak'])try{let s=JSON.parse(localStorage.getItem(k));if(s?.id&&s.prefs&&s.awards&&(!s.run||s.run.worlds&&s.run.bag&&Number.isFinite(s.run.x))){db=s;break}}catch{}
const pref=db.prefs
// The 0.11 reverse-drag flags described scenery movement, not look direction.
if(pref.mouseSpeed===undefined)pref.mouseSpeed=5
pref.invertX=pref.invertX===true;pref.invertY=pref.invertY===true
if(!Number.isInteger(pref.quality)||pref.quality<0||pref.quality>3)pref.quality=1
if(![24,30,60].includes(pref.fps))pref.fps=30
for(let [k,v] of Object.entries({adaptive:true,stats:false,shadowRange:18,foliage:true,wet:true,shafts:true}))if(pref[k]===undefined)pref[k]=v
if(!pref.camera)pref.camera=208
if(pref.follow===undefined)pref.follow=true
let P,x,y,a,pitch=0,g,active=false,mode='launch',air=0,stun=0,cool=0,pace=0,walk=0,side=0,forward=0,blink=0,low=false,grace=0,torch=false,noise=0,toast='',ttl=0,stamp=0,fade=0,gesture=0,actionName='',storm=0,panic=0,rescue=null,busy=false
function fresh(i=0){return {i,x:14.5,y:21.5,a:-pi/2,layer:0,health:100,stamina:100,injury:0,battery:85,bag:{bandage:1},worlds:{},time:35,unlocked:i,read:[],checkpoint:[14.5,21.5,0],seed:Math.random()*9999}}
function store(){try{db.prefs=pref;let s=JSON.stringify(db);localStorage.setItem(slot,s);localStorage.setItem(slot+'.bak',s);stored=true}catch{stored=false;note('Storage blocked • keep this page open')}}
function save(){if(P&&!rescue&&db.run===P){Object.assign(P,{x,y,a});store()}}
function award(n){if(P?.practice)return;if(!db.awards.includes(n)){db.awards.push(n);store()}}
function note(s,d=3){toast=s;ttl=d}
function pose(u,v,r=-pi/2){resetLook();foot=0;$('duck').textContent='Low';x=u;y=v;a=Number.isFinite(r)&&abs(r)<1e5?r:-pi/2;pitch=air=pace=walk=0;low=false;motion.reset()}
function hydrate(p){stridePhase=stepIndex=0;stains=[];P=p;delete P.food;delete P.water;delete P.bag.food;delete P.bag.water;if(!rescue&&P.worlds[0]?.open)delete P.bag.latch;pose(p.x,p.y,p.a);torch=false;buildWorld();grace=6;cool=stun=panic=hurt=blink=gesture=0;huntIn=23;foot=0;ttl=0}
function checkpoint(){P.checkpoint=[x,y,P.layer];save()}
function restart(){let [u,v,l]=P.checkpoint;delete P.loss;P.layer=l;pose(u,v);buildWorld();panic=cool=stun=hurt=blink=gesture=0;torch=false;grace=12;P.health=max(P.health,60);P.bleed=0;P.injury=0;P.stamina=80;save();play()}
