extends SceneTree
func _init():
 call_deferred("test")
func test():
 var game=load("res://main.tscn").instantiate()
 root.add_child(game)
 game.checkpoint="user://qa-controls.json"
 game.start()
 game.seed_id=int(OS.get_environment("ECHO_TEST_SEED"))
 await process_frame
 for size in [Vector2i(1280,720),Vector2i(2400,1080),Vector2i(1024,768)]:
  root.size=size
  await process_frame
  await process_frame
  for b in game.controls.get_children():
   if not game.controls.get_global_rect().encloses(b.get_global_rect()): quit(1); return
   if b.get_global_rect().end.y>game.controls.size.y-86: quit(9); return
  print("Viewport ",root.size," logical ",game.controls.size)
  for k in [0.5,1.0,1.5,2.0]:
   game.sensitivity=k
   for inv in [Vector2.ONE,Vector2(-1,1),Vector2(1,-1),Vector2(-1,-1)]:
    game.invert=inv
    for d in [Vector2.ONE,Vector2(1,-1),Vector2(-1,1),Vector2(-1,-1)]:
     game.pitch=0
     game.yaw=0
     game.look(d*20)
     if not Vector2(game.yaw,game.pitch).is_equal_approx(-d*.06*k*inv): quit(2); return
 game.invert=Vector2.ONE
 game.sensitivity=1
 for idx in 2:
  var e=InputEventScreenTouch.new()
  e.index=idx
  e.pressed=true
  e.position=Vector2(120+idx*600,125)
  game._input(e)
  var drag=InputEventScreenDrag.new()
  drag.index=idx
  drag.position=e.position+Vector2(20,-65)
  drag.relative=Vector2(20,-65)
  game._input(drag)
 if game.stick.y>=0 or game.eye!=1 or game.finger!=0: quit(3); return
 for i in 10:
  game.island(i)
  var t=game.items.trace
  game.pos=game.point(t)
  game.interact()
  if game.mode!="page": print("record ",i); quit(4); return
  var time=game.clock
  game._process(.05)
  if time!=game.clock: quit(5); return
  game.menu.get_child(0).pressed.emit()
  if game.mode!="play": quit(6); return
  game.restore()
  if not game.journal.has(str(i+1)+" · "+t.label): print("wrong record ",i,t,game.journal.keys()); quit(7); return
 print("INPUT_AND_RECORDS_PASS")
 game.mode="menu"
 game.sounds.stop()
 game.foley.stop_all()
 await create_timer(.2).timeout
 game.queue_free()
 await process_frame
 await process_frame
 quit()
