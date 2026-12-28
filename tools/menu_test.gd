extends SceneTree
func _init():
 call_deferred("test_menu")
func touch(game,control):
 var press=InputEventScreenTouch.new()
 press.index=2
 press.position=control.get_global_rect().get_center()
 press.pressed=true
 game._input(press)
func test_menu():
 root.size=Vector2i(720,1280)
 var game=load("res://main.tscn").instantiate()
 root.add_child(game)
 game.checkpoint="user://qa-menus.json"
 await process_frame
 root.size=Vector2i(1280,664)
 for n in 6: await process_frame
 for b in game.menu.get_children():
  if b is Button and b.text=="New voyage":
   print("screen ",root.get_screen_transform()*b.get_global_rect().get_center())
   touch(game,b)
   if game.mode=="intro": game.arrive()
 if game.mode!="play": quit(1); return
 for n in 3: await process_frame
 touch(game,game.controls.get_child(1))
 if game.mode!="map": quit(2); return
 touch(game,game.controls.get_child(1))
 if game.mode!="play": quit(3); return
 touch(game,game.controls.get_child(0))
 if game.mode!="page": quit(4); return
 for n in 3: await process_frame
 touch(game,game.menu.get_child(1))
 if game.mode!="play": quit(5); return
 print("ROTATION_MENU_PASS")
 game.mode="menu"
 game.sounds.stop()
 game.foley.stop_all()
 await create_timer(.2).timeout
 game.queue_free()
 await process_frame
 await process_frame
 quit()
