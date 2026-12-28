extends Node3D
const Coast=preload("res://coast.gd")
const quests=["journal drawer door box boat","journal task boat","orders rx medic port gate","page loom oven furrow tomb rite well arch boat","rope face seam quartz boat","spare radio source boat","plate lens fix boat","sun dawn seal boat","westRod eastRod mast boat","vault westLight eastLight boat"]
const puzzles={
 "box":["Ring the bells as the day passes","Sun Gull Moon","Sun Moon Gull"],
 "rite":["Field, hearth, loom, grave. Place each offering.","Seed Bread Thread Ash","Thread Ash Bread Seed"],
 "radio":["Iri’s carrier is six half-steps above 100 MHz.","103","101 103 106"],
 "sun":["Turn the east mirror toward the west mirror.","West","East North West"],
 "dawn":["Send the second beam to the northern seal.","North","East North West"],
 "vault":["First landing, last transmission, then storm.","Bungalow Expedition Forbidden","Forbidden Expedition Bungalow"]}
const notes={"page":"The well swallowed the names of our children. Take my lamp. Read the field and the grave by lantern light.","loom":"I wrapped the missing in thread. The miller left the bread beside my loom.","oven":"Bread follows the harvest. Take the first loaf to the weaver.","furrow":"Dawn · a seed cut into the plough.","tomb":"Midnight · only ash remains.","well":"A brass key rises on a chain. The Mourner knows your name. Run to the south arch.","rope":"Use this rope at the central face.","source":"Iri recorded the names twice. In the second take someone answered.","plate":"Use the lens during the eclipse. Develop the plate with your lamp off.","drawer":"Fit the brass latch in the west bedroom lock.","door":"The west bedroom is open. The three bells guard the skiff key.","box":"Skiff key recovered. Follow the pier south.","task":"You found the skiff key underneath the white roots.","rx":"Green key · the pharmacy fridge is still cold.","port":"Blue key · the dispatcher never made the last ferry.","medic":"Red key · there are teeth marks on the latch."}
var lore=JSON.parse_string(FileAccess.get_file_as_string("res://lore.json"))
var seed_id=0
var clue=Label3D.new()
var hazards=[]
var evidence=[]
var suspense=0.0
var next_event=17.0
var last_cell=Vector2i.ZERO
var worlds=JSON.parse_string(FileAccess.get_file_as_string("res://worlds.json"))
var beacon=preload("res://beacon.gd").new()
var i=0
var stage=0
var pos=Vector2(14.5,21.5)
var yaw=0.0
var pitch=0.0
var cam=Camera3D.new()
var lamp=SpotLight3D.new()
var sun=DirectionalLight3D.new()
var env=Environment.new()
var terrain=MeshInstance3D.new()
var marker=Label3D.new()
var actor
var nav
var items={}
var path=[]
var mode="menu"
var hp=100
var stamina=100.0
var meds=1
var journal={}
var rescued=0
var crouch=false
var keys={}
var finger=-1
var eye=-1
var origin=Vector2.ZERO
var stick=Vector2.ZERO
var clock=0.0
var grace=10.0
var chase=0.0
var ui=CanvasLayer.new()
var hud=Label.new()
var controls=Control.new()
var panel=PanelContainer.new()
var menu=VBoxContainer.new()
var chart=Control.new()
var sensitivity=1.0
var invert=Vector2.ONE
var quality=2
var help=0
var frames=0
var elapsed=0.0
var voyage=0.0
var wake=0.0
var alt=0.0
var speed=0.0
var arrows=[]
var sounds=AudioStreamPlayer3D.new()
var checkpoint="user://voyage16.json"
var chosen=[]
var material=ShaderMaterial.new()
var sea=MeshInstance3D.new()
var buoy=Label3D.new()
var rng=RandomNumberGenerator.new()

func _ready():
 add_child(beacon)
 rng.randomize()
 for node in [cam,sun,terrain,marker,sounds,sea,buoy,ui]: add_child(node)
 cam.add_child(lamp)
 lamp.light_energy=5
 lamp.spot_range=12
 lamp.visible=false
 env.background_mode=Environment.BG_SKY
 env.sky=Sky.new()
 env.sky.sky_material=ProceduralSkyMaterial.new()
 env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color=Color(.78,.84,1)
 env.ambient_light_energy=1.2
 env.fog_enabled=true
 env.fog_density=.043
 env.tonemap_mode=Environment.TONE_MAPPER_FILMIC
 cam.environment=env
 sun.rotation_degrees=Vector3(-43,32,0)
 sun.light_color=Color("ffd4ad")
 sun.directional_shadow_max_distance=30
 material.shader=preload("res://ground.gdshader")
 terrain.material_override=material
 actor=preload("res://Explorer.glb").instantiate()
 add_child(actor)
 add_child(clue)
 clue.text="✧  Field record"
 clue.modulate=Color.SKY_BLUE
 clue.billboard=BaseMaterial3D.BILLBOARD_ENABLED
 for k in 8:
  var warning=Label3D.new()
  add_child(warning)
  warning.text="!  DROP"
  warning.modulate=Color.ORANGE_RED
  warning.billboard=BaseMaterial3D.BILLBOARD_ENABLED
  hazards.append(warning)
 sounds.stream=preload("res://ouch.wav")
 sounds.max_distance=14
 sea.mesh=PlaneMesh.new()
 sea.mesh.size=Vector2(120,120)
 sea.mesh.subdivide_width=110
 sea.mesh.subdivide_depth=110
 var water=ShaderMaterial.new()
 water.shader=preload("res://water.gdshader")
 sea.material_override=water
 sea.position=Vector3(14,-.22,15)
 for k in 9:
  var arrow=preload("res://guide.gd").new()
  add_child(arrow)
  arrow.rotation.x=-PI/2
  arrows.append(arrow)
 for signpost in [marker,buoy]:
  signpost.billboard=BaseMaterial3D.BILLBOARD_ENABLED
  signpost.modulate=Color.GOLD
  signpost.font_size=52
  signpost.outline_size=12
 var center=CenterContainer.new()
 for n in [controls,hud,chart,center]: ui.add_child(n)
 center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 center.mouse_filter=Control.MOUSE_FILTER_IGNORE
 center.add_child(panel)
 controls.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 controls.mouse_filter=Control.MOUSE_FILTER_IGNORE
 controls.draw.connect(draw_stick)
 hud.position=Vector2(22,14)
 hud.add_theme_constant_override("outline_size",6)
 hud.add_theme_font_size_override("font_size",21)
 hud.mouse_filter=Control.MOUSE_FILTER_IGNORE
 chart.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 chart.draw.connect(draw_map)
 chart.mouse_filter=Control.MOUSE_FILTER_IGNORE
 panel.add_child(menu)

 panel.grow_horizontal=Control.GROW_DIRECTION_BOTH
 panel.grow_vertical=Control.GROW_DIRECTION_BOTH
 var paper=StyleBoxFlat.new()
 paper.bg_color=Color("162427f6")
 paper.set_content_margin_all(20)
 panel.add_theme_stylebox_override("panel",paper)
 var buttons=["Pause","Map","Lamp","Low","Use","Jump","Heal"]
 for k in buttons.size():
  var b=button(buttons[k],action.bind(buttons[k]),controls)
  b.anchor_left=1
  b.anchor_top=1
  b.position=controls.size+Vector2(-110-(k%3)*101,-66-floor(k/3.0)*62)
  b.size=Vector2(97,56)
 load_options()
 island(0)
 home()
 print("ECHO_MENU_READY")

func button(title,callback,parent=menu):
 var b=Button.new()
 b.text=title
 b.custom_minimum_size=Vector2(84,46)
 b.focus_mode=Control.FOCUS_NONE
 parent.add_child(b)
 b.pressed.connect(callback)
 return b

func page(title,body="",kind="page"):
 mode=kind
 stick=Vector2.ZERO
 finger=-1
 eye=-1
 keys.clear()
 Input.mouse_mode=Input.MOUSE_MODE_VISIBLE
 controls.hide()
 hud.hide()
 chart.visible=kind=="map"
 panel.visible=kind!="map"
 for c in menu.get_children():
  menu.remove_child(c)
  c.queue_free()
 var label=Label.new()
 label.text=title
 label.add_theme_font_size_override("font_size",28)
 label.add_theme_color_override("font_color",Color("ffda94"))
 menu.add_child(label)
 if body!="":
  var text=RichTextLabel.new()
  text.text=body
  text.custom_minimum_size=Vector2(540,126)
  text.add_theme_font_size_override("normal_font_size",21)
  menu.add_child(text)
 panel.reset_size()

func home():
 beacon.mission={}
 page("E C H O   /   UNDERTOW","Nine bearings lead to a chest of voices. Find Iri before the tide takes her last recording.","menu")
 if FileAccess.file_exists(checkpoint): button("Continue",restore)
 var launch=button("New voyage",start)
 trace_button(launch)
 button("Settings",settings)
 button("Rescue network",beacon_menu)

func start():
 seed_id=rng.randi_range(1,100000000)
 journal.clear()
 rescued=0
 meds=1
 hp=100
 island(0)
 save()
 resume()
 print("ECHO_VOYAGE_STARTED")

func resume():
 mode="sea" if voyage>0 else "play"
 panel.hide()
 chart.hide()
 controls.show()
 hud.show()
 refresh()
 if not OS.has_feature("mobile"): Input.mouse_mode=Input.MOUSE_MODE_CAPTURED

func pause_game():
 page("Voyage paused")
 button("Resume",resume)
 button("Journal · %d records"%journal.size(),book)
 button("Settings",settings)
 button("Last checkpoint",restore)
 button("Main menu",home)

func book():
 var content=""
 for name in journal: content+=name+"\n"+journal[name]+"\n\n"
 read("Field journal",content if content else "No records recovered.")

func read(title,content):
 page(title,content)
 menu.move_child(button("←  Return",resume),0)
 panel.scale=Vector2(.2,.9)
 create_tween().tween_property(panel,"scale",Vector2.ONE,.22)

func load_options():
 var config=ConfigFile.new()
 config.load("user://options.cfg")
 for k in ["quality","sensitivity","invert","help"]: set(k,config.get_value("play",k,get(k)))
 apply_options()

func apply_options():
 var config=ConfigFile.new()
 for k in ["quality","sensitivity","invert","help"]: config.set_value("play",k,get(k))
 config.save("user://options.cfg")
 sun.shadow_enabled=quality>0
 get_viewport().scaling_3d_scale=[.6,.75,.9,1.0][quality]
 Engine.max_fps=30 if quality==0 else 60

func settings():
 var back=home if mode=="menu" or mode=="homeprefs" else resume
 page("Settings","","homeprefs" if back==home else "prefs")
 button("Graphics · "+["Low","Medium","High","Ultra"][quality],func(): quality=(quality+1)%4; apply_options(); settings())
 button("Sensitivity × %.1f"%sensitivity,func(): sensitivity=.5 if sensitivity>=2 else sensitivity+.5; apply_options(); settings())
 button("Invert horizontal · "+str(invert.x<0),func(): invert.x*=-1; apply_options(); settings())
 button("Invert vertical · "+str(invert.y<0),func(): invert.y*=-1; apply_options(); settings())
 button("Navigation · "+["Guided","Immersive","Explorer"][help],func(): help=(help+1)%3; apply_options(); settings())
 button("Back",back)

func island(number):
 i=number
 stage=0
 nav=Coast.grid(worlds[i])
 items.clear()
 for t in worlds[i].things: items[t.id]=t.duplicate()
 suspense=0
 next_event=clock+rng.randf_range(13,28)
 if items.has("trace"):
  var t=items.trace.duplicate()
  var sites=lore[i][3]
  var site=sites[(seed_id+i)%sites.size()]
  var cell=Vector2i(site[0],site[1])
  var clear=true
  for other in items.values():
   if other.id!="trace" and point(other).distance_to(Vector2(cell)+Vector2(.5,.5))<1.8: clear=false
  if clear and not nav.is_point_solid(cell) and not Coast.route(nav,Vector2(14,19),cell).is_empty():
   t.u=cell.x+.5
   t.v=cell.y+.5
  items.trace=t
  clue.position=Vector3(t.u,.65,t.v)
 for k in hazards.size():
  hazards[k].visible=k<worlds[i].pits.size()
  if hazards[k].visible:
   var pit=worlds[i].pits[k]
   hazards[k].position=Vector3(pit[0],.38,pit[1])
 terrain.mesh=Coast.build(i)
 terrain.show()
 actor.show()
 buoy.hide()
 voyage=0
 pos=Vector2(14.5,19.5 if i==3 else 21.5)
 yaw=0
 pitch=0
 alt=0
 speed=0
 grace=14
 crouch=false
 lamp.visible=false
 actor.position=Vector3(worlds[i].g[0],0,worlds[i].g[1])
 env.fog_light_color=Color(worlds[i].info[5]).lerp(Color("9bafc0"),.48)
 refresh()
 camera()

func target():
 if beacon.mission: return ["camp","patient","extraction"][int(beacon.mission.stage)]
 return quests[i].split(" ")[stage]

func point(t):
 return Vector2(t.u,t.v)

func refresh():
 clue.visible=voyage==0 and items.has("trace") and not journal.has(str(i+1)+" · "+items.trace.label)
 if i==0 and stage>=3: nav.set_point_solid(Vector2i(12,9),false)
 if i==3 and stage>=8: nav.set_point_solid(Vector2i(14,21),false)
 var t=items[target()]
 path=[] if voyage>0 else Coast.route(nav,pos,point(t))
 marker.text="◇  "+t.label
 marker.position=Vector3(t.u,1.35,t.v)
 marker.visible=help<2 and voyage==0
 for k in arrows.size():
  var a=arrows[k]
  a.visible=help==0 and k+1<path.size() and voyage==0
  if a.visible:
   var d=path[k+1]-path[k]
   a.position=Vector3(path[k].x+.5,.12,path[k].y+.5)
   a.rotation=Vector3(-PI/2,-atan2(d.y,d.x),0)

func save():
 if beacon.mission: return
 var f=FileAccess.open(checkpoint+".new",FileAccess.WRITE)
 if not f: return
 f.store_string(JSON.stringify([i,stage,pos.x,pos.y,yaw,hp,meds,journal,rescued,seed_id]))
 f.close()
 DirAccess.rename_absolute(ProjectSettings.globalize_path(checkpoint+".new"),ProjectSettings.globalize_path(checkpoint))

func restore():
 beacon.mission={}
 if not FileAccess.file_exists(checkpoint): return home()
 var d=JSON.parse_string(FileAccess.get_file_as_string(checkpoint))
 if not d is Array or d.size()<9: return home()
 seed_id=int(d[9]) if d.size()>9 else 0
 island(int(d[0]))
 stage=int(d[1])
 pos=Vector2(d[2],d[3])
 yaw=d[4]
 hp=max(60,int(d[5]))
 meds=int(d[6])
 journal=d[7]
 rescued=int(d[8])
 refresh()
 camera()
 resume()

func interact():
 var id=target()
 var t=items[id]
 if beacon.mission:
  if pos.distance_to(point(t))<=1.45:
   net_call({"op":"step","stage":int(beacon.mission.stage),"code":beacon.mission.code,"x":int(t.u),"y":int(t.v)})
  return
 if pos.distance_to(point(t))>1.65:
  for k in ["bandage","kit","camp","stranger","trace","log","chart","portrait","bed"]:
   if not items.has(k) or pos.distance_to(point(items[k]))>1.5: continue
   var name=str(i+1)+" · "+items[k].label
   if journal.has(name): return read(name,journal[name])
   if k=="stranger":
    if meds<=0: return read(name,"A bandage could save them.")
    meds-=1
    rescued+=1
   if k in ["bandage","kit"]: meds+=1
   if k in ["camp","bed"]: hp=100; grace=18
   journal[name]=worlds[i].info[3] if k in ["trace","log","chart","portrait"] else "Recovered · %d bandages · %d survivors"%[meds,rescued]
   if k=="trace":
    journal[name]=lore[i][2]
    if rescued: journal[name]+="\nThe traveller you saved recognised this seal on their boat."
    if (seed_id+i*17)%9==0: journal[name]+="\nHeld to the sky, the fibres show Iri asleep at the helm. The tide is running upwards."
    clue.hide()
   save()
   return read(name,journal[name])
  return
 if id in ["gate","boat"]:
  if i==9: return ending()
  page("Set sail for "+worlds[i+1].info[0])
  button("Depart",sail)
  button("Stay",resume)
  return
 if id=="task" and not crouch: return read("White roots","Crouch with Low to reach the key.")
 if id in ["furrow","tomb"] and not lamp.visible: return read("Invisible ink","Light your lamp to reveal the carving.")
 if id=="fix" and lamp.visible: return read("Darkroom","Switch off your lamp first.")
 if id=="lens" and fmod(clock,6)>2: return read("Eclipse","Wait for the eclipse indicator, then expose the plate.")
 if id in ["westRod","eastRod","mast"] and fmod(clock,8)>5: return read("Live wire","Wait until charge is low.")
 if puzzles.has(id):
  chosen=[]
  return puzzle(id)
 advance()

func puzzle(id):
 var p=puzzles[id]
 page(items[id].label,p[0]+"\n"+" · ".join(chosen))
 for word in p[2].split(" "):
  if not chosen.has(word): button(word,pick.bind(id,word))
 button("Leave",resume)

func pick(id,word):
 chosen.append(word)
 var answer=puzzles[id][1].split(" ")
 if answer[chosen.size()-1]!=word: return read("The mechanism resets","Try another sequence.")
 if chosen.size()==answer.size(): advance()
 else: puzzle(id)

func advance():
 var id=target()
 var title=items[id].label
 var body=notes.get(id,worlds[i].info[2] if id in ["journal","orders","log"] else worlds[i].info[3])
 journal[str(i+1)+" · "+title]=body
 stage+=1
 grace=6
 refresh()
 save()
 read(title,body+"\n\nNext · "+items[target()].label)

func ending():
 page("A chest of voices",worlds[9].info[3]+" Iri asks who should hear them.")
 button("Return the voices",finish.bind(true))
 button("Seal the vault",finish.bind(false))

func finish(release):
 var story="The Mourner lays down her veil. Iri’s last message is stitched into your sail. Thank you for keeping our names safe."
 if release: story="Iri reads the names. "+("Those you rescued carry the cylinders home. Families answer across the harbour." if rescued else "Only gulls answer. Then a light comes on in the village.")
 journal["Voyage complete"]=story
 save()
 page("Voyage complete",story)
 button("Main menu",home)

func sail():
 for h in hazards: h.hide()
 voyage=.01
 wake=0
 terrain.hide()
 actor.hide()
 buoy.show()
 buoy.text="◆  "+worlds[i+1].info[0]
 pos=Vector2(14,40)
 yaw=0
 pitch=0
 refresh()
 resume()

func action(a):
 if mode=="map": return resume()
 if mode not in ["play","sea"]: return
 if a=="Pause": return pause_game()
 if a=="Lamp": lamp.visible=not lamp.visible
 if voyage>0: return
 if a=="Map": page("","","map"); chart.queue_redraw()
 if a=="Use": interact()
 if a=="Low": crouch=not crouch
 if a=="Jump" and alt<=0: speed=4.3
 if a=="Heal" and meds>0 and hp<100: hp=min(100,hp+45); meds-=1; save()

func look(delta):
 yaw-=delta.x*.003*sensitivity*invert.x
 pitch=clamp(pitch-delta.y*.003*sensitivity*invert.y,-1.25,1.25)

func _input(e):
 if e is InputEventScreenTouch and e.pressed and mode!="map":
  # Dispatch each finger independently while the movement finger remains down.
  var group=menu if panel.visible else controls
  for b in group.get_children():
   if b is Button and b.is_visible_in_tree() and not b.disabled and b.get_global_rect().has_point(e.position):
    get_viewport().set_input_as_handled()
    b.pressed.emit()
    return
 if mode=="map" and ((e is InputEventScreenTouch and e.pressed) or (e is InputEventMouseButton and e.pressed) or e.is_action_pressed("ui_cancel")):
  get_viewport().set_input_as_handled()
  resume()
  return
 if mode not in ["play","sea"]:
  if e.is_action_pressed("ui_cancel") and mode in ["page","prefs"]: resume()
  return
 if e is InputEventKey and not e.echo:
  keys[e.keycode]=e.pressed
  if e.pressed: action({KEY_ESCAPE:"Pause",KEY_E:"Use",KEY_F:"Lamp",KEY_C:"Low",KEY_M:"Map",KEY_SPACE:"Jump",KEY_H:"Heal"}.get(e.keycode,""))
 if e is InputEventMouseMotion and Input.mouse_mode==Input.MOUSE_MODE_CAPTURED and not OS.has_feature("mobile"): look(e.relative)
 if e is InputEventScreenTouch:
  var size=get_viewport().get_visible_rect().size
  if e.pressed:
   if e.position.x<size.x*.42 and finger<0: finger=e.index; origin=e.position
   elif eye<0 and (e.position.x<size.x-320 or e.position.y<size.y-200): eye=e.index
  else:
   if finger==e.index: finger=-1; stick=Vector2.ZERO
   if eye==e.index: eye=-1
 if e is InputEventScreenDrag:
  if finger==e.index: stick=((e.position-origin)/73).limit_length()
  if eye==e.index: look(e.relative)
 controls.queue_redraw()

func draw_stick():
 var p=origin if finger>=0 else Vector2(125,controls.size.y-125)
 controls.draw_circle(p,76,Color(1,1,1,.16))
 controls.draw_circle(p+stick*55,29,Color(1,1,1,.44))

func draw_map():
 var offset=chart.size/2-Vector2(290,250)
 var ink=Color("37261b")
 chart.draw_rect(Rect2(offset-Vector2(14,20),Vector2(608,541)),Color("dfc18d"))
 for y in 25:
  for x in 29:
   if nav.is_point_solid(Vector2i(x,y)): chart.draw_rect(Rect2(offset+Vector2(x,y)*20,Vector2(20,20)),ink)
 for p in path: chart.draw_circle(offset+(Vector2(p)+Vector2(.5,.5))*20,4,Color.DARK_GREEN)
 chart.draw_circle(offset+point(items[target()])*20,8,Color.GOLD)
 chart.draw_circle(offset+pos*20,7,Color.BLUE)
 chart.draw_line(offset+pos*20,offset+pos*20+Vector2.UP.rotated(-yaw)*22,Color.BLUE,4)
 chart.draw_string(ThemeDB.fallback_font,offset+Vector2(0,518),"Blue = you     Gold = "+items[target()].label+"     Tap to return",0,-1,17,ink)

func free_at(p):
 for d in [Vector2(.19,.19),Vector2(-.19,.19),Vector2(.19,-.19),Vector2(-.19,-.19)]:
  if not nav.is_in_boundsv(Vector2i(p+d)) or nav.is_point_solid(Vector2i(p+d)): return false
 return true

func camera():
 cam.position=Vector3(pos.x,(.88 if crouch else 1.49)+alt,pos.y)
 cam.rotation=Vector3(pitch,yaw,0)

func _process(dt):
 if mode not in ["play","sea"]: return
 dt=min(dt,.08)
 frames+=1
 elapsed+=dt
 if elapsed>2:
  var vp=get_viewport()
  var scale3=vp.scaling_3d_scale
  vp.scaling_3d_scale=clamp(scale3+(.04 if frames/elapsed>52 else (-.06 if frames/elapsed<28 else 0.0)),.55,[.6,.75,.9,1.0][quality])
  frames=0
  elapsed=0
 clock+=dt
 var move=(stick+Vector2(int(keys.get(KEY_D,false))-int(keys.get(KEY_A,false)),int(keys.get(KEY_S,false))-int(keys.get(KEY_W,false)))).limit_length()
 if voyage>0:
  pos.x=clamp(pos.x+move.x*dt*6,7,21)
  var lane=14+4*sin(voyage*.22+i)
  if abs(pos.x-lane)<2.6: voyage+=dt*4
  pos.y=40-voyage
  buoy.position=Vector3(lane,1.6,pos.y-6)
  hud.text="Steer left / right toward the beacon · %d%%"%int(voyage*2.5)
  camera()
  cam.position.y+=sin(clock*2)*.09
  if voyage>=40:
   island(i+1)
   save()
   resume()
  return
 var run=not crouch and stamina>1 and (keys.get(KEY_SHIFT,false) or stick.length()>.92)
 stamina=clamp(stamina+(-12 if run and move.length()>.1 else 7)*dt,0,100)
 speed-=dt*12
 alt=max(0,alt+speed*dt)
 if alt==0: speed=0
 var step=move.rotated(-yaw)*dt*(1.55 if crouch else (5.4 if run else 3.15))
 var old=Vector2i(pos)
 if free_at(pos+Vector2(step.x,0)): pos.x+=step.x
 if free_at(pos+Vector2(0,step.y)): pos.y+=step.y
 if old!=Vector2i(pos): refresh()
 camera()
 var wet=(sin(clock*.16+i)+1)*.5
 material.set_shader_parameter("wet",wet)
 sun.light_energy=1.1-.55*wet
 suspense=clamp(suspense+dt*(.018+.01*wet+.006*stage+(.012 if not lamp.visible else 0.0)),0,1)
 grace-=dt
 chase-=dt
 var enemy=Vector2(actor.position.x,actor.position.z)
 var distance=pos.distance_to(enemy)
 if grace<=0 and (distance<(3 if crouch else 8) or chase>0 or target() in ["arch","eastLight"]):
  var route=nav.get_id_path(Vector2i(enemy),Vector2i(pos))
  var goal=Vector2(route[1])+Vector2(.5,.5) if route.size()>1 else pos
  enemy=enemy.move_toward(goal,dt*(1.55+i*.078))
  actor.position=Vector3(enemy.x,abs(sin(clock*6))*.065,enemy.y)
  actor.rotation.y=atan2(pos.x-enemy.x,pos.y-enemy.y)
  if distance<.85: injure(38)
 elif grace<=0 and clock>next_event and rng.randf()<dt*(.08+suspense*.19):
  next_event=clock+rng.randf_range(18,36)
  suspense=0
  sounds.stream=preload("res://mourner.wav")
  chase=9
  sounds.position=actor.position
  sounds.pitch_scale=.66+i*.051
  sounds.play()
 if grace<=0 and alt<.2:
  for pit in worlds[i].pits:
   if pos.distance_to(Vector2(pit[0],pit[1]))<.42: injure(45); break
 var id=target()
 var hint=items[id].label
 if id=="task": hint="Crouch at white roots · Use"
 if id=="lens": hint+=" · "+("EXPOSE" if fmod(clock,6)<=2 else "wait for eclipse")
 if id in ["westRod","eastRod","mast"]: hint+=" · "+("LOW" if fmod(clock,8)<=5 else "HIGH")
 if pos.distance_to(point(items[id]))<1.65: hint="USE  /  "+hint
 else:
  for k in ["bandage","kit","camp","stranger","trace","log","chart","portrait","bed"]:
   if items.has(k) and pos.distance_to(point(items[k]))<=1.5: hint="Optional · Use "+items[k].label; break
 hud.text="%02d   %s   /   %s\n♥ %d     Stamina %d     Bandages %d   %s"%[i+1,worlds[i].info[0],hint,hp,int(stamina),meds,"Low" if crouch else ""]

func injure(n):
 hp-=n
 grace=3
 sounds.stream=preload("res://ouch.wav")
 sounds.position=cam.position
 sounds.pitch_scale=1
 sounds.play()
 if hp<=0:
  page("Taken by the tide","Your last checkpoint is safe.","lost")
  if not beacon.mission:
   button("Recover",restore)
   if beacon.url!="":
    button("Ask a friend",request_help.bind(false))
    button("Allow a stranger",request_help.bind(true))
  else:
   button("Retry rescue",net_call.bind({"op":"join","code":beacon.mission.code}))
  button("Main menu",home)

func beacon_menu():
 page("Rescue network","Use a shared HTTPS server. A private code works across devices. Share it only with your rescuer.","network")
 var endpoint=LineEdit.new()
 endpoint.placeholder_text="https://your-server"
 endpoint.text=beacon.url
 menu.add_child(endpoint)
 var code=LineEdit.new()
 code.placeholder_text="Rescue code"
 menu.add_child(code)
 button("Connect to server",func():
  var address=endpoint.text.strip_edges().trim_suffix("/")
  if address!=beacon.url:
   beacon.url=address
   beacon.token=Crypto.new().generate_random_bytes(32).hex_encode()
   beacon.invitation=""
   beacon.store()
  net_call({"op":"profile"}))
 button("Join by code",func(): net_call({"op":"join","code":code.text.strip_edges().to_upper()}))
 button("Find a public rescue",func(): net_call({"op":"find"}))
 if beacon.invitation!="": button("Check my request",poll)
 button("Main menu",home)

func poll():
 net_call({"op":"poll","code":beacon.invitation})

func request_help(public_request):
 net_call({"op":"open","island":i,"x":int(pos.x),"y":int(pos.y),"public":public_request})

func net_call(payload):
 if beacon.pending: return
 var before=mode
 page("Contacting rescue station…","","network")
 var result=await beacon.send(payload)
 if result.has("error"):
  page("Rescue station",result.error,"network")
  if before=="play": button("Try again",resume)
  if before=="lost": button("Recover solo",restore)
  button("Network settings",beacon_menu)
  return
 match payload.op:
  "profile":
   page(result.title,"%d extractions · %d Bro bonds"%[result.wins,result.bros.size()],"network")
   button("Return",beacon_menu)
  "open":
   beacon.invitation=result.code
   beacon.store()
   poll()
  "poll":
   if result.stage==3:
    beacon.invitation=""
    beacon.store()
    page("Rescue successful","Your crew reached the landing.","network")
    button("Recover",restore)
   else:
    page("Invite · "+result.code,"Rescuer assigned" if result.assigned else "Waiting for a rescuer","network")
    button("Copy code",func(): DisplayServer.clipboard_set(result.code))
    button("Refresh",poll)
    button("Cancel and recover",func(): net_call({"op":"cancel","code":result.code}))
   button("Main menu",home)
  "cancel":
   beacon.invitation=""
   beacon.store()
   restore()
  "find": net_call({"op":"join","code":result.code})
  "join","step":
   if result.owner: return home()
   if result.stage==3:
    beacon.mission={}
    page("Rescue confirmed","The survivor reached the landing. Check your profile for the updated rank.","network")
    button("Main menu",home)
    return
   if payload.op=="join":
    island(int(result.island))
    hp=100
    meds=1
    journal={}
    if i==0: nav.set_point_solid(Vector2i(12,9),false)
   beacon.mission=result
   items["patient"]={"u":result.x+.5,"v":result.y+.5,"label":"Recover the survivor"}
   items["extraction"]={"u":14.5,"v":19.5 if i==3 else 21.5,"label":"Extract at the landing"}
   items.camp.label="Collect rescue supplies"
   resume()

func trace_button(launch):
 await get_tree().process_frame
 await get_tree().process_frame
 if is_instance_valid(launch):
  var xy=get_viewport().get_screen_transform()*launch.get_global_rect().get_center()
  print("ECHO_LAUNCH ",int(xy.x)," ",int(xy.y))
