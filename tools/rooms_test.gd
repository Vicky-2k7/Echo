extends SceneTree
func _init():
 call_deferred("run")
func run():
 var game=load("res://main.tscn").instantiate()
 root.add_child(game)
 game.checkpoint="user://echo-rooms-qa.json"
 game.start()
 if game.actor.bones.get_bone_count()!=13: quit(1); return
 game.player.pose(.04,1,true)
 if game.player.bones.get_bone_pose_rotation(4)==Quaternion.IDENTITY: quit(2); return
 for room in 6:
  var i=[0,0,2,3,5,7][room]
  game.island(i)
  game.stage=3 if i==0 else 0
  game.journal[game.record_name("trace")]="Found"
  game.refresh()
  var entry=game.portals[room if i==0 else 0]
  game.pos=game.point(entry)
  game.interact()
  if game.layer!=room or game.path.is_empty(): print("Entry ",room); quit(3); return
  game.pos=game.point(game.items[game.target()])
  game.interact()
  if game.target()!="return": print("Record ",room); quit(4); return
  game.restore()
  if game.layer!=room or game.target()!="return": quit(5); return
  game.pos=game.point(game.items["return"])
  game.interact()
  if game.layer!=-1 or game.i!=i or game.path.is_empty(): print("Exit ",room); quit(6); return
  print("Room restored ",room)
 for index in [1,4,6,8,9]:
  game.island(index)
  game.journal[game.record_name("trace")]="Found"
  game.refresh()
  var spot=game.portals[0]
  var path=game.Coast.route(game.nav,game.pos,game.point(spot))
  if path.is_empty(): quit(7); return
  game.pos=Vector2(path.back())+Vector2(.5,.5)
  game.crouch=true
  game.lamp.visible=index==6
  game.clock=0
  game.interact()
  if not game.journal.has(game.rooms.reverse[index][3]): print("Failed ",index); quit(8); return
  game.resume()
 print("ROOMS_PASS")
 game.mode="menu"
 game.sounds.stop()
 game.foley.stop_all()
 await create_timer(.2).timeout
 game.queue_free()
 await process_frame
 await process_frame
 quit()
