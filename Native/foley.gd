extends Node
# Deterministic noise and transients, generated once per session.
var bank={}
var floor_sound=AudioStreamPlayer.new()
var bed=AudioStreamPlayer.new()
var source=AudioStreamPlayer3D.new()
var steps=0.0
var silence=8.0
var rng=RandomNumberGenerator.new()

func _ready():
 rng.seed=9371
 for voice in [floor_sound,bed,source]: add_child(voice)
 for key in ["surf","wind","gravel","board","leaves","growl","horn","chain"]:
  bank[key]=sample(key)
 source.max_distance=18
 source.unit_size=3
 bed.volume_db=-25
 floor_sound.volume_db=-16

func sample(key):
 var stream=AudioStreamWAV.new()
 var looping=key in ["surf","wind"]
 var seconds=3.0 if looping else (1.13 if key in ["growl","horn","chain"] else .28)
 stream.mix_rate=12000
 stream.format=AudioStreamWAV.FORMAT_16_BITS
 var count=int(seconds*stream.mix_rate)
 var data=PackedByteArray()
 data.resize(count*2)
 var bass=0.0
 var rumble=0.0
 for n in count:
  var t=n/12000.0
  var noise=rng.randf_range(-1,1)
  bass=lerpf(bass,noise,.14)
  rumble=lerpf(rumble,bass,.043)
  var value=bass
  match key:
   "surf": value=(1.7*bass+rumble)*(.54-.37*cos(TAU*t/3))+.07*noise
   "wind": value=rumble*2.3+.08*bass
   "gravel": value=(noise*.29+rumble*2.0+bass)*exp(-17*t)
   "board": value=(sin(TAU*(93*t-65*t*t))*.48+bass)*exp(-22*t)+.085*sin(1170*t)*sin(PI*t/seconds)
   "leaves": value=(noise*.2+bass)*exp(-9*t)
   "growl": value=(sin(490*t+9*sin(36*t)+bass)*.42+rumble+.42*bass)*sin(PI*t/seconds)
   "horn": value=(sin(2400*t)+sin(3040*t))*.23*clampf((.75-t)*14,0,1)
   "chain": value=(sin(4520*t)+sin(7222*t)+noise)*.28*exp(-14*fmod(t,.23))
  data.encode_s16(n*2,int(clampf(value,-1,1)*30000*minf(1,minf(t,seconds-t)*90)))
 stream.data=data
 if looping:
  stream.loop_mode=AudioStreamWAV.LOOP_FORWARD
  stream.loop_end=count
 return stream

func pause_audio(paused):
 for voice in [floor_sound,bed,source]: voice.stream_paused=paused

func tick(game,dt,speed):
 var sailing=game.voyage>0
 var track=bank.surf if sailing or game.pos.y>19 and game.layer<0 else bank.wind
 if bed.stream!=track:
  bed.stream=track
  bed.play()
 bed.volume_db=-12 if sailing else -24
 bed.pitch_scale=1.0 if sailing else .74+game.i*.05
 if sailing: return
 steps+=speed*dt
 if steps>.39 and game.alt==0:
  steps=0
  var wood=game.layer>=0 or game.i==0 and game.pos.y<15 and game.pos.x>7 and game.pos.x<22
  floor_sound.stream=bank.board if wood else (bank.leaves if game.i in [1,5,6] else bank.gravel)
  floor_sound.pitch_scale=rng.randf_range(.85,1.1)
  floor_sound.play()
 silence-=dt
 if silence<0 and game.layer<0:
  silence=rng.randf_range(8,19)
  source.position=game.actor.position+Vector3.UP
  source.stream=bank.horn if game.i==2 and rng.randf()<.45 else (bank.growl if game.i==2 else bank.chain)
  source.pitch_scale=rng.randf_range(.72,1.04)
  source.play()

func stop_all():
 for voice in [floor_sound,bed,source]:
  voice.stream_paused=false
  voice.stop()
  voice.stream=null

func _exit_tree():
 stop_all()
 bank.clear()
