extends SceneTree
var g
func _init(): call_deferred("run")

func approach(t):
 var dest=g.point(t)
 for n in 1200:
  if g.pos.distance_to(dest)<.68: break
  var path=g.Coast.route(g.nav,g.pos,dest)
  if path.size()==0: break
  var next=Vector2(path[1])+Vector2(.5,.5) if path.size()>1 else dest
  g.stick=(next-g.pos).normalized().rotated(g.yaw)
  g._process(1./30)
  if g.mode!="play": break
 g.stick=Vector2.ZERO
 print("Walked to ",t.label," distance ",g.pos.distance_to(dest))
 g.action("Use")

func run():
 g=load("res://main.tscn").instantiate()
 root.add_child(g)
 g.checkpoint="user://traversal.json"
 g.start()
 for room in 6:
  var index=[0,0,2,3,5,7][room]
  g.rehearse(index)
  # Set only the discovery prerequisites, walk from the default spawn.
  g.stage=3 if index==0 else 0
  g.journal[g.record_name("trace")]="Found"
  g.refresh()
  approach(g.portals[room if index==0 else 0])
  if g.layer!=room: quit(1); return
  approach(g.items[g.target()])
  if g.mode!="page" or g.target()!="return": quit(2); return
  g.menu.get_child(0).pressed.emit()
  approach(g.items["return"])
  if g.layer!=-1 or g.i!=index: quit(3); return
 print("ACCESS_PASS")
 g.mode="menu"
 g.foley.stop_all()
 g.sounds.stop()
 await create_timer(.35).timeout
 g.queue_free()
 await process_frame
 await process_frame
 quit()
