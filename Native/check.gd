extends SceneTree
func _init():
 call_deferred("test")
func test():
 var game=load("res://main.tscn").instantiate()
 root.add_child(game)
 game.checkpoint="user://qa.json"
 game.start()
 await process_frame
 print("Touch ",game.controls.size," ",game.controls.get_child(0).get_global_rect())
 for b in game.controls.get_children():
  if not game.controls.get_global_rect().encloses(b.get_global_rect()): quit(8); return
 for d in [Vector2.RIGHT,Vector2.LEFT,Vector2.UP,Vector2.DOWN]:
  game.yaw=0
  game.pitch=0
  game.look(d*10)
  game.camera()
  var forward=-game.cam.basis.z
  if Vector2(forward.x,-forward.y).dot(d)<=0: quit(1); return
 for i in 10:
  if game.i!=i or game.terrain.mesh.get_surface_count()!=1: quit(2); return
  while true:
   var id=game.target()
   if game.path.is_empty():
    print("Blocked ",i," ",id)
    quit(3); return
   for p in game.path:
    game.pos=Vector2(p)+Vector2(.5,.5)
    if not game.free_at(game.pos): quit(4); return
   game.crouch=id=="task"
   game.lamp.visible=id in ["furrow","tomb"]
   game.clock=0
   game.interact()
   if id in ["gate","boat"]: break
   if game.puzzles.has(id):
    for word in game.puzzles[id][1].split(" "): game.pick(id,word)
   if game.target()==id: quit(5); return
   game.resume()
  print("Route passed ",i)
  if i<9:
   game.sail()
   for k in 650:
    game.stick.x=clamp(14+4*sin(game.voyage*.22+i)-game.pos.x,-1,1)
    game._process(.05)
    if game.i!=i: break
 game.finish(true)
 var first=game.journal["Voyage complete"]
 game.finish(false)
 game.restore()
 if game.journal["Voyage complete"]==first or game.i!=9: quit(6); return
 game.injure(101)
 if game.mode!="lost": quit(7); return
 game.restore()
 print("ECHO_ROUTE_PASS")
 game.sounds.stop()
 game.foley.stop_all()
 game.mode="menu"
 await create_timer(.2).timeout
 game.queue_free()
 await create_timer(.16).timeout
 await process_frame
 await process_frame
 quit()
