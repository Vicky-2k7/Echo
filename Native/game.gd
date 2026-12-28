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
const Rig=preload("res://rig.gd")
var foley=preload("res://foley.gd").new()
var boughs=preload("res://boughs.gd").new()
var palms=preload("res://palms.gd").new()
var faces=[]
var lights=[]
var player=Rig.new()
var follow=false
var practice=-1
var intro=0.0
var trace_time=0
var trace_frames=0
var caption=Label.new()
var tips=Label.new()
var rooms=JSON.parse_string(FileAccess.get_file_as_string("res://rooms.json"))
var layer=-1
var anchor=Vector2.ZERO
var portals=[]
var badges=[]
var portalsigns=[]
var pack=[]
var weather=GPUParticles3D.new()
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
const Mobile=preload("res://mobile.gd")
var rest=Vector2.ZERO
var control_scale=1.0
var inset=0.0
var lefty=false
var gyro=false
var haptic=true
var horizontal_fov=92.0
var drive=Vector2.ZERO
var eye_level=Mobile.EYES
var sprint_lock=false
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
var skiff=preload("res://skiff.gd").new()
var sea=MeshInstance3D.new()
var buoy=Label3D.new()
var rng=RandomNumberGenerator.new()

func _ready():
 Input.use_accumulated_input=false
 add_child(boughs)
 add_child(palms)
 palms.place()
 add_child(skiff)
 add_child(foley)
 add_child(beacon)
 rng.randomize()
 for node in [cam,sun,terrain,marker,sounds,sea,buoy,ui]: add_child(node)
 cam.keep_aspect=Camera3D.KEEP_WIDTH
 cam.near=.035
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
 material.set_shader_parameter("atlas",preload("res://surfaces.jpg"))
 terrain.material_override=material
 for k in 3:
  var light=OmniLight3D.new()
  light.light_color=Color("ffb261")
  light.omni_range=3.9
  light.light_energy=1.65
  add_child(light)
  lights.append(light)
 material.set_shader_parameter("relief",preload("res://stone.png"))
 actor=Rig.new()
 add_child(player)
 for k in 4:
  var signpost=Label3D.new()
  signpost.billboard=BaseMaterial3D.BILLBOARD_ENABLED
  signpost.modulate=Color.SKY_BLUE
  signpost.font_size=41
  add_child(signpost)
  portalsigns.append(signpost)
 for k in 3:
  var walker=Rig.new()
  add_child(walker)
  walker.mesh_node.material_override.albedo_color=Color(.57,.63,.53)
  pack.append(walker)
 add_child(weather)
 var rain=ParticleProcessMaterial.new()
 rain.emission_shape=ParticleProcessMaterial.EMISSION_SHAPE_BOX
 rain.emission_box_extents=Vector3(6,1,6)
 rain.direction=Vector3(.17,-1,0)
 rain.spread=3
 rain.initial_velocity_min=8
 rain.initial_velocity_max=12
 weather.process_material=rain
 weather.amount=540
 weather.lifetime=.62
 weather.visibility_aabb=AABB(Vector3(-8,-10,-8),Vector3(16,12,16))
 var drop=BoxMesh.new()
 drop.size=Vector3(.006,.15,.006)
 var rain_mat=StandardMaterial3D.new()
 rain_mat.albedo_color=Color(.72,.81,.9,.35)
 rain_mat.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
 drop.material=rain_mat
 weather.draw_pass_1=drop
 weather.emitting=false
 add_child(actor)
 for body in [actor,player]+pack: body.scale=Vector3.ONE*Mobile.SCALE
 for body in [actor]+pack:
  var face=preload("res://visage.gd").new()
  body.bones.add_child(face)
  faces.append(face)
 add_child(clue)
 clue.text="+  Field record"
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
 badges=[marker,clue,buoy]+portalsigns+hazards
 var center=CenterContainer.new()
 for n in [controls,hud,chart,center]: ui.add_child(n)
 center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 center.mouse_filter=Control.MOUSE_FILTER_IGNORE
 center.add_child(panel)
 controls.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 controls.mouse_filter=Control.MOUSE_FILTER_IGNORE
 controls.draw.connect(draw_stick)
 hud.position=Vector2(22,14)
 hud.add_theme_constant_override("outline_size",3)
 var strip=StyleBoxFlat.new()
 strip.bg_color=Color("061317b3")
 strip.set_corner_radius_all(10)
 strip.set_content_margin_all(10)
 hud.add_theme_stylebox_override("normal",strip)
 hud.add_theme_font_size_override("font_size",17)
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
  Mobile.style(b,k==4)
 controls.resized.connect(func(): Mobile.layout(self))
 ui.add_child(caption)
 caption.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
 caption.grow_horizontal=Control.GROW_DIRECTION_BOTH
 caption.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
 caption.add_theme_font_size_override("font_size",23)
 caption.add_theme_constant_override("outline_size",6)
 caption.mouse_filter=Control.MOUSE_FILTER_IGNORE
 caption.hide()
 ui.add_child(tips)
 tips.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP)
 tips.grow_horizontal=Control.GROW_DIRECTION_BOTH
 tips.position.y=16
 tips.add_theme_constant_override("outline_size",4)
 tips.mouse_filter=Control.MOUSE_FILTER_IGNORE
 tips.hide()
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
 var base=panel.get_theme_stylebox("panel")
 base.bg_color=Color("162427f6")
 foley.pause_audio(true)
 caption.hide()
 tips.hide()
 trace_frames=0
 trace_time=0
 mode=kind
 stick=Vector2.ZERO
 drive=Vector2.ZERO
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
 panel.custom_minimum_size=Vector2.ZERO
 fit_page.call_deferred(title)

func fit_page(_title):
 if not panel.visible or not menu.get_child_count(): return
 # Compute after all page actions have been added. Older Android builds
 # otherwise cached the title alone as the panel minimum until a resize.
 var size=Vector2(416,0)
 var gap=menu.get_theme_constant("separation")
 for child in menu.get_children():
  var wanted=child.get_combined_minimum_size()
  size.x=maxf(size.x,wanted.x)
  size.y+=wanted.y+gap
 panel.custom_minimum_size=size+Vector2(40,40-gap)
 panel.reset_size()
 panel.get_parent().queue_sort()
 if not OS.has_feature("android"): return
 await get_tree().process_frame
 await get_tree().process_frame
 if not panel.visible: return
 for child in menu.get_children():
  if not child is Button: continue
  var tag={"New voyage":"NEW","Main menu":"HOME","Island practice":"PRACTICE","Next island":"NEXT","Resume":"RESUME","Settings":"SETTINGS","Back":"BACK"}.get(child.text,"")
  if child.text.begins_with("01  /"): tag="FIRST"
  if tag!="":
   var centre=get_viewport().get_screen_transform()*child.get_global_rect().get_center()
   print("ECHO_BUTTON ",tag," ",roundi(centre.x)," ",roundi(centre.y))


func home():
 practice=-1
 beacon.mission={}
 if layer>=0 or voyage>0: island(0)
 page("E C H O   /   UNDERTOW","Nine bearings lead to a chest of voices. Find Iri before the tide takes her last recording.","menu")
 if FileAccess.file_exists(checkpoint): button("Continue",restore)
 button("New voyage",opening)
 button("Island practice",practice_menu)
 button("Settings",settings)
 button("Rescue network",beacon_menu)

func practice_menu(first=0):
 page("Island practice","Choose a rehearsal. Your saved voyage stays untouched.","practice")
 for n in range(first,first+5): button("%02d  /  %s"%[n+1,worlds[n].info[0]],rehearse.bind(n))
 button("Next five" if first==0 else "First five",practice_menu.bind(5-first))
 button("Main menu",home)

func rehearse(number):
 practice=number
 journal={}
 hp=100
 meds=2
 rescued=0
 stamina=100
 island(number)
 resume()
 print("ECHO_REHEARSE ",number)

func opening():
 start()
 mode="intro"
 intro=0
 controls.hide()
 hud.hide()
 tips.hide()
 caption.show()
 cam.position=Vector3(10,3.2,25)
 cam.look_at(Vector3(14.5,1,14),Vector3.UP)

func arrive():
 pitch=-.075
 camera()
 resume()

func start():
 practice=-1
 stamina=100
 sprint_lock=false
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
 trace_frames=0
 trace_time=0
 tips.show()
 caption.hide()
 foley.pause_audio(false)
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
 if practice>=0: button("Next island",rehearse.bind((practice+1)%10))
 button("First person" if follow else "Third person",toggle_camera)
 button("Journal · %d records"%journal.size(),book)
 button("Settings",settings)
 if practice>=0: button("Restart practice",rehearse.bind(practice))
 else: button("Last checkpoint",restore)
 button("Main menu",home)

func book():
 var content=""
 for name in journal: content+=name+"\n"+journal[name]+"\n\n"
 read("Field journal",content if content else "No records recovered.")

func read(title,content):
 page(title,content)
 var parchment=panel.get_theme_stylebox("panel").duplicate()
 parchment.bg_color=Color("e5ce9f")
 panel.add_theme_stylebox_override("panel",parchment)
 menu.get_child(0).add_theme_color_override("font_color",Color("573415"))
 menu.get_child(1).add_theme_color_override("default_color",Color("291e16"))
 var back=button("←  Return",resume)
 back.size_flags_horizontal=Control.SIZE_SHRINK_BEGIN
 menu.move_child(back,0)
 panel.scale=Vector2(.2,.9)
 create_tween().tween_property(panel,"scale",Vector2.ONE,.22)

func load_options():
 var config=ConfigFile.new()
 config.load("user://options.cfg")
 for k in ["quality","sensitivity","invert","help","control_scale","inset","lefty","haptic","gyro","horizontal_fov"]: set(k,config.get_value("play",k,get(k)))
 apply_options()

func apply_options():
 var config=ConfigFile.new()
 for k in ["quality","sensitivity","invert","help","control_scale","inset","lefty","haptic","gyro","horizontal_fov"]: config.set_value("play",k,get(k))
 config.save("user://options.cfg")
 Mobile.layout(self)
 cam.fov=horizontal_fov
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
 button("Touch layout and camera",control_settings.bind(back==home))
 button("Back",back)

func control_settings(from_home):
 page("Touch and camera","","homeprefs" if from_home else "prefs")
 button("Button size · %d%%"%roundi(100*control_scale),func(): control_scale=.9 if control_scale>=1.19 else control_scale+.1; apply_options(); control_settings(from_home))
 button("Thumb reach · %d"%inset,func(): inset=fmod(inset+30,120); apply_options(); control_settings(from_home))
 button("Left handed · "+str(lefty),func(): lefty=not lefty; apply_options(); control_settings(from_home))
 button("Field of view · %d°"%horizontal_fov,func(): horizontal_fov=82 if horizontal_fov>=102 else horizontal_fov+5; apply_options(); control_settings(from_home))
 button("Haptics · "+str(haptic),func(): haptic=not haptic; apply_options(); control_settings(from_home))
 if OS.has_feature("android"): button("Gyro assist · "+str(gyro),func(): gyro=not gyro; apply_options(); control_settings(from_home))
 button("Back",settings)


func toggle_camera():
 follow=not follow
 camera()
 resume()

func island(number):
 drive=Vector2.ZERO
 eye_level=Mobile.EYES
 skiff.hide()
 sea.show()
 layer=-1
 weather.emitting=false
 i=number
 for face in faces: face.material.set_shader_parameter("infected",i==2)
 var sky=env.sky.sky_material
 sky.sky_top_color=Color(["355d83","344951","231d38","2a334c","5183a2","636b84","0e1936","498399","243247","916853"][i])
 sky.sky_horizon_color=Color(["ffce92","97baab","df764a","f89972","d9ece2","ecc394","546287","ffe2ac","9eadbf","ffd695"][i])
 sky.ground_horizon_color=sky.sky_horizon_color
 sun.rotation_degrees=Vector3(-27-i%3*7,39+i*31,0)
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
 for k in pack.size():
  var walker=pack[k]
  walker.visible=i==2
  var p=point(items[["rx","medic","port"][k]]) if i==2 else Vector2.ZERO
  walker.position=Vector3(p.x,0,p.y)
 actor.mesh_node.material_override.albedo_color=Color("798678") if i==2 else Color("9495b1")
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
 env.fog_light_color=sky.sky_horizon_color.lerp(Color("8096aa"),.32)
 env.fog_density=.019
 env.ambient_light_energy=.96
 sun.light_energy=1.42
 place_lights()
 refresh()
 camera()

func target():
 if layer>=0:
  var find=["negative","chart","relicPage","relicPage","relicPage","relicPage"][layer]
  return "return" if journal.has(record_name(find)) else find
 if beacon.mission: return ["camp","patient","extraction"][int(beacon.mission.stage)]
 return quests[i].split(" ")[stage]

func point(t):
 return Vector2(t.u,t.v)

func refresh():
 update_portals()
 clue.visible=voyage==0 and items.has("trace") and not journal.has(str(i+1)+" · "+items.trace.label)
 if layer<0 and i==0 and stage>=3: nav.set_point_solid(Vector2i(12,9),false)
 if layer<0 and i==3 and stage>=8: nav.set_point_solid(Vector2i(14,21),false)
 var t=items[target()]
 path=[] if voyage>0 else Coast.route(nav,pos,point(t))
 marker.text="+ "+t.label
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
 if beacon.mission or voyage>0 or practice>=0: return
 var f=FileAccess.open(checkpoint+".new",FileAccess.WRITE)
 if not f: return
 f.store_string(JSON.stringify([i,stage,pos.x,pos.y,yaw,hp,meds,journal,rescued,seed_id,layer,anchor.x,anchor.y]))
 f.close()
 DirAccess.rename_absolute(ProjectSettings.globalize_path(checkpoint+".new"),ProjectSettings.globalize_path(checkpoint))

func restore():
 practice=-1
 beacon.mission={}
 if not FileAccess.file_exists(checkpoint): return home()
 var d=JSON.parse_string(FileAccess.get_file_as_string(checkpoint))
 if not d is Array or d.size()<9: return home()
 seed_id=int(d[9]) if d.size()>9 else 0
 island(int(d[0]))
 stage=int(d[1])
 if d.size()>=13 and int(d[10])>=0:
  anchor=Vector2(d[11],d[12])
  enter_room(int(d[10]))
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
 player.reach=1.0
 if layer>=0: return interact_room()
 if not beacon.mission:
  var entry=nearest_portal()
  if entry!=null and pos.distance_to(point(items[target()]))>1.65:
   return open_portal(entry)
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
    if i>0: journal[name]+="\n"+rooms.reverse[i][2]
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
 boughs.hide()
 palms.hide()
 for light in lights: light.hide()
 for h in hazards: h.hide()
 weather.emitting=false
 skiff.show()
 crouch=false
 alt=0
 voyage=.01
 wake=0
 terrain.hide()
 actor.hide()
 player.hide()
 for walker in pack: walker.hide()
 buoy.show()
 buoy.text="To · "+worlds[i+1].info[0]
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
 if a=="Jump" and layer<0 and alt<=0: speed=4.3
 if a=="Heal" and meds>0 and hp<100: hp=min(100,hp+45); meds-=1; save()

func look(delta):
 yaw-=delta.x*.003*sensitivity*invert.x
 pitch=clamp(pitch-delta.y*.003*sensitivity*invert.y,-1.25,1.25)

func _input(e):
 if mode=="intro":
  if (e is InputEventScreenTouch and e.pressed) or e.is_action_pressed("ui_cancel") or (e is InputEventMouseButton and e.pressed):
   get_viewport().set_input_as_handled()
   arrive()
  return
 if e is InputEventScreenTouch and e.pressed and mode!="map":
  # Dispatch each finger independently while the movement finger remains down.
  var group=menu if panel.visible else controls
  for b in group.get_children():
   if b is Button and b.is_visible_in_tree() and not b.disabled and b.get_global_rect().has_point(e.position):
    get_viewport().set_input_as_handled()
    if haptic and OS.has_feature("android"): Input.vibrate_handheld(18)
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
   var local_x=size.x-e.position.x if lefty else e.position.x
   if local_x<size.x*.44:
    if finger<0: finger=e.index; origin=e.position
   elif eye<0: eye=e.index
  else:
   if finger==e.index: finger=-1; stick=Vector2.ZERO
   if eye==e.index: eye=-1
 if e is InputEventScreenDrag:
  if finger==e.index:
   var radius=76*control_scale
   origin=e.position-(e.position-origin).limit_length(radius*1.2)
   stick=Mobile.analog(e.position-origin,radius)
  if eye==e.index: look(e.relative)
 controls.queue_redraw()

func draw_stick():
 var p=origin if finger>=0 else rest
 var r=76*control_scale
 controls.draw_circle(p,r,Color("0b172b55"))
 controls.draw_arc(p,r,0,TAU,64,Color("ebf8f7aa"),2,true)
 controls.draw_arc(p,r+7,-2.05,-1.09,20,Color("87eed8") if stick.length()>.9 else Color("ffffff77"),4,true)
 controls.draw_circle(p+stick*r*.73,r*.38,Color("e4f5eead"))
 controls.draw_arc(p+stick*r*.73,r*.38,0,TAU,48,Color.WHITE,1.6,true)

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
 return Mobile.clearance(nav,p)

func camera():
 cam.position=Vector3(pos.x,eye_level+alt,pos.y)
 cam.rotation=Vector3(pitch,yaw,0)
 player.position=Vector3(pos.x,alt,pos.y)
 player.rotation.y=yaw
 player.visible=false
 if follow and voyage==0 and layer<0:
  var arm=Vector2.DOWN.rotated(-yaw)
  for k in range(1,12):
   var sample=pos+arm*.15*k
   if not free_at(sample): break
   if k>=5:
    player.visible=true
    cam.position=Vector3(sample.x,1.11+alt,sample.y)

 # Clamp the projected text height. Close objectives switch to a small
 # glyph since the HUD already gives the name and action.
 for badge in badges:
  if not badge.visible: continue
  var depth=(badge.position-cam.position).dot(-cam.basis.z)
  var wanted=clampf(depth*.00088,.00001,.006)
  if absf(badge.pixel_size-wanted)>wanted*.035: badge.pixel_size=wanted
 if marker.visible:
  var t=items[target()]
  var title="+" if pos.distance_to(point(t))<=1.65 else "+ "+t.label
  if marker.text!=title: marker.text=title

func _process(dt):
 if mode=="intro":
  intro+=dt
  var f=smoothstep(0.0,6.5,intro)
  cam.position=Vector3(10,3.2,25).lerp(Vector3(14.5,Mobile.EYES,21.5),f)
  cam.look_at(Vector3(14.5,1,14),Vector3.UP)
  caption.text=("Iri left a map, a brass latch and nine missing names." if intro<3.3 else "Her last entry led here. Find the diary in the east study.")+"\nTap to skip"
  caption.position.y=get_viewport().get_visible_rect().size.y-175
  if intro>=6.5: arrive()
  return
 if mode not in ["play","sea"]: return
 if OS.has_feature("android"):
  var stamp=Time.get_ticks_msec()
  if trace_time==0: trace_time=stamp
  trace_frames+=1
  if stamp-trace_time>=5000:
   print("ECHO_TIMING ",i," ",trace_frames," ",stamp-trace_time," ",get_viewport().scaling_3d_scale," ",pos," ",yaw)
   trace_frames=0
   trace_time=stamp
 tips.text=["N","NE","E","SE","S","SW","W","NW"][posmod(roundi(-yaw*4/PI),8)]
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
 foley.tick(self,dt,move.length())
 if voyage>0:
  pos.x=clamp(pos.x+move.x*dt*6,7,21)
  var lane=14+4*sin(voyage*.22+i)
  if abs(pos.x-lane)<2.6: voyage+=dt*4
  pos.y=40-voyage
  buoy.position=Vector3(lane,1.6,pos.y-6)
  hud.text="Steer left / right toward the beacon · %d%%"%int(voyage*2.5)
  camera()
  skiff.position=Vector3(pos.x,-.02+.055*sin(clock*2),pos.y-1.2)
  skiff.rotation=Vector3(.028*sin(clock*2.1),-.1*move.x,.04*sin(clock*1.62)-.09*move.x)
  cam.position.y=1.06+sin(clock*2)*.055
  cam.rotation.x-=.14
  if voyage>=40:
   if practice>=0: practice=i+1
   island(i+1)
   save()
   resume()
  return
 if gyro and OS.has_feature("android"):
  var rate=Input.get_gyroscope()
  look(Vector2(-rate.y,-rate.x).limit_length(3.0)*dt*135)
 drive=drive.lerp(move,1-exp(-dt*(34 if move.is_zero_approx() else 21)))
 if drive.length()<.006: drive=Vector2.ZERO
 if stamina<1: sprint_lock=true
 if stamina>=23: sprint_lock=false
 var run=not crouch and not sprint_lock and (keys.get(KEY_SHIFT,false) or drive.length()>.92)
 stamina=clamp(stamina+(-12 if run and move.length()>.1 else 7)*dt,0,100)
 speed-=dt*12
 alt=max(0,alt+speed*dt)
 if alt==0: speed=0
 eye_level=lerpf(eye_level,.62 if crouch else Mobile.EYES,1-exp(-16*dt))
 var step=drive.rotated(-yaw)*dt*(1.18 if crouch else (4.25 if run else 2.38))
 var previous=pos
 var old=Vector2i(pos)
 pos=Mobile.slide(nav,pos,step)
 if layer>=0 or i==2 or (i==0 and pos.y<17): alt=minf(.18,alt)
 if old!=Vector2i(pos): refresh()
 camera()
 player.pose(dt,minf(1.35,pos.distance_to(previous)/maxf(dt,.001)*.34),crouch,alt>.01)
 if layer>=0:
  hud.text="Below ground   /   "+items[target()].label+"   ·   Use ladder to leave"
  return
 var wet=(sin(clock*.16+i)+1)*.5
 weather.position=cam.position+Vector3.UP*4
 weather.emitting=quality>0 and wet>.77 and not (i==0 and pos.x>7 and pos.x<22 and pos.y<15)
 weather.amount_ratio=[0.0,.35,.7,1.0][quality]
 env.fog_density=.014+.017*wet+(.014 if i==6 else 0.0)
 env.ambient_light_energy=.77+.32*cos(clock*.035+i*.6)
 for walker in pack:
  if walker.visible: stalk(walker,dt)
  if mode=="lost": return
 material.set_shader_parameter("wet",wet)
 sun.light_energy=(1.53-.55*wet)*(.53 if i in [2,6,8] else 1.0)
 lights[0].light_energy=1.6+.17*sin(clock*11.3)+.09*cos(clock*19)
 suspense=clamp(suspense+dt*(.018+.01*wet+.006*stage+(.012 if not lamp.visible else 0.0)),0,1)
 grace-=dt
 chase-=dt
 var enemy=Vector2(actor.position.x,actor.position.z)
 var last_enemy=enemy
 var distance=pos.distance_to(enemy)
 if grace<=0 and (distance<(3 if crouch else 8) or chase>0 or target() in ["arch","eastLight"]):
  var route=nav.get_id_path(Vector2i(enemy),Vector2i(pos))
  var goal=Vector2(route[1])+Vector2(.5,.5) if route.size()>1 else pos
  enemy=enemy.move_toward(goal,dt*(1.55+i*.078))
  actor.position=Vector3(enemy.x,0,enemy.y)
  actor.rotation.y=lerp_angle(actor.rotation.y,PI+atan2(pos.x-enemy.x,pos.y-enemy.y),1-exp(-12*dt))
  if distance<.65: injure(38)
 elif grace<=0 and clock>next_event and rng.randf()<dt*(.08+suspense*.19):
  next_event=clock+rng.randf_range(18,36)
  suspense=0
  sounds.stream=preload("res://mourner.wav")
  chase=9
  sounds.position=actor.position
  sounds.pitch_scale=.66+i*.051
  sounds.play()
 actor.pose(dt,minf(1.0,enemy.distance_to(last_enemy)/maxf(dt,.001)*.48),false,false,i==2)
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
 var nearby=nearest_portal()
 if nearby!=null and pos.distance_to(point(items[id]))>1.65: hint="Use · "+nearby.label
 hud.text="%02d   %s   /   %s\nHP %d     Stamina %d     Bandages %d   %s"%[i+1,worlds[i].info[0],hint,hp,int(stamina),meds,"Low" if crouch else ""]

func injure(n):
 player.hurt=1.0
 hp-=n
 grace=3
 sounds.stream=preload("res://ouch.wav")
 sounds.position=cam.position
 sounds.pitch_scale=1
 sounds.play()
 if hp<=0:
  page("Taken by the tide","Your last checkpoint is safe.","lost")
  if practice>=0: button("Restart practice",rehearse.bind(practice))
  elif not beacon.mission:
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
   beacon.joined=""
   beacon.url=address
   beacon.token=Crypto.new().generate_random_bytes(32).hex_encode()
   beacon.invitation=""
   beacon.store()
  net_call({"op":"profile"}))
 button("Join by code",func(): net_call({"op":"join","code":code.text.strip_edges().get_slice("#",1).to_upper() if "#" in code.text else code.text.strip_edges().to_upper()}))
 button("Find a public rescue",func(): net_call({"op":"find"}))
 if beacon.invitation!="": button("Check my request",poll)
 if beacon.joined!="": button("Reconnect to mission",net_call.bind({"op":"join","code":beacon.joined}))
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
  if before=="play": button("Sync mission",net_call.bind({"op":"join","code":payload.code}))
  if before=="lost": button("Recover solo",restore)
  button("Network settings",beacon_menu)
  return
 match payload.op:
  "profile":
   page(result.title,"%d extractions · %d Bro bonds · %d day streak"%[result.wins,result.bros.size(),result.get("streak",0)],"network")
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
    button("Copy invite for Discord",func(): DisplayServer.clipboard_set(beacon.url+"/invite#"+result.code))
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
   beacon.joined="" if result.stage==3 else result.code
   beacon.store()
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

func record_name(id):
 return str(i+1)+" · "+items[id].label

func update_portals():
 portals.clear()
 if not beacon.mission and voyage==0:
  if layer>=0:
   for t in items.values():
    if t.id!=target() and not journal.has(record_name(t.id)): portals.append(t)
  elif i==0:
   portals=[items.cellar,items.attic]
  elif journal.has(record_name("trace")):
   var r=rooms.reverse[i]
   if not journal.has(r[3]) and not journal.has(str(i+1)+" · "+r[3]):
    var entry={"id":"descent","label":r[0],"u":r[1][0]+.5,"v":r[1][1]+.5}
    if i in [2,3,5,7]: entry=rooms.levels[[2,3,5,7].find(i)+2].access
    portals.append(entry)
 for k in portalsigns.size():
  var label=portalsigns[k]
  label.visible=k<portals.size() and help!=2
  if label.visible:
   label.text="+ "+portals[k].label
   label.position=Vector3(portals[k].u,1.02,portals[k].v)

func nearest_portal():
 var best=null
 var radius=1.5
 for t in portals:
  var d=pos.distance_to(point(t))
  if d<radius:
   radius=d
   best=t
 return best

func open_portal(t):
 if i>0:
  var r=rooms.reverse[i]
  match r[5]:
   "low":
    if not crouch: return read(r[0],"Kneel to examine the mark.")
   "dark":
    if lamp.visible: return read(r[0],"The seam glows only in darkness.")
   "light":
    if not lamp.visible: return read(r[0],"Light the scar with your lamp.")
   "charge":
    if fmod(clock,8)>5: return read(r[0],"The cable is live. Wait for the charge to fall.")
  if r[5]!="below":
   journal[r[3]]=r[4]
   save()
   return read(r[3],r[4])
 anchor=pos
 enter_room((0 if t.id=="cellar" else 1) if i==0 else [2,3,5,7].find(i)+2)
 save()

func enter_room(number):
 layer=number
 boughs.hide()
 palms.hide()
 for light in lights: light.hide()
 var room=rooms.levels[layer]
 nav=Coast.grid(room)
 items.clear()
 for t in room.things: items[t.id]=t
 terrain.mesh=Coast.build(10+layer)
 pos=point(items["return"])
 yaw=0
 pitch=0
 alt=0
 lamp.visible=true
 actor.hide()
 sea.hide()
 weather.emitting=false
 for w in pack: w.hide()
 for h in hazards: h.hide()
 camera()
 refresh()

func interact_room():
 var nearest=null
 var radius=1.5
 for t in items.values():
  var d=pos.distance_to(point(t))
  if d<radius:
   radius=d
   nearest=t
 if nearest==null: return
 var id=nearest.id
 if id in ["return","tunnel"]:
  var current=stage
  island(i)
  stage=current
  pos=anchor if id=="return" else Vector2(14.5,18.5)
  refresh()
  camera()
  save()
  return
 var key=record_name(id)
 if not journal.has(key):
  if id=="kit": meds+=1
  var lines={"kit":"Medical supplies recovered.","diary":"Mara sealed the voices in gold. The storm drain leads back to the dock.","negative":"The salt negative shows a child standing on the pier. Her ticket bears the number zero.","chart":"Follow the pale tree east. Under its roots the brass waits.","photo":"Two sisters. One name scratched out beneath the glass.","battery":"The charge brings the lantern back to life."}
  journal[key]=rooms.reverse[i][4] if id=="relicPage" else lines.get(id,nearest.label)

  if id=="battery": lamp.visible=true
  refresh()
  save()
 read(nearest.label,journal[key])

func stalk(walker,dt):
 var here=Vector2(walker.position.x,walker.position.z)
 var distance=pos.distance_to(here)
 var moving=distance<6.5 and grace<=0
 if moving:
  var route=nav.get_id_path(Vector2i(here),Vector2i(pos))
  var next=Vector2(route[1])+Vector2(.5,.5) if route.size()>1 else pos
  var direction=next-here
  walker.rotation.y=lerp_angle(walker.rotation.y,PI+atan2(direction.x,direction.y),1-exp(-10*dt))
  here=here.move_toward(next,dt*1.28)
  walker.position=Vector3(here.x,0,here.y)
  if distance<.65: injure(23)
 walker.pose(dt,.84 if moving else 0.0,false,false,true)

func place_lights():
 boughs.visible=i==1 and layer<0 and voyage==0
 palms.visible=i==0 and layer<0 and voyage==0
 var positions=[Vector3(13.6,1.16,16.14),Vector3(15.4,1.16,16.14),Vector3(14.5,1.23,11.6)]
 var j=0
 for light in lights:
  light.visible=layer<0 and voyage==0
  var t=items[quests[i].split(" ")[j]]
  light.position=positions[j] if i==0 else Vector3(t.u,1.16,t.v)
  light.light_color=Color("90cfe2") if i in [4,6,8] else Color("ffb369")
  j+=1
