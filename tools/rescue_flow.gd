extends SceneTree
func _init():
 call_deferred("run")
func run():
 if OS.get_environment("ECHO_ISOLATED_TEST")!="1":
  print("Use an isolated XDG_DATA_HOME with ECHO_ISOLATED_TEST=1")
  quit(2); return
 var game=load("res://main.tscn").instantiate()
 root.add_child(game)
 game.checkpoint="user://test-rescue-flow.json"
 var client=preload("res://beacon.gd").new()
 root.add_child(client)
 for b in [client,game.beacon]:
  b.url="http://127.0.0.1:8787"
  b.token=Crypto.new().generate_random_bytes(32).hex_encode()
 game.start()
 var initial=FileAccess.get_file_as_string(game.checkpoint)
 var req=await client.send({"op":"open","public":true,"island":2,"x":14,"y":20})
 var code=req.code
 await game.net_call({"op":"join","code":code})
 for n in 3:
  if game.beacon.mission.stage!=n or game.i!=2 or game.path.is_empty(): quit(1); return
  var destination=game.point(game.items[game.target()])
  for tick in 1400:
   if game.pos.distance_to(destination)<1.1: break
   if game.mode!="play" or game.path.is_empty(): quit(6); return
   var point=Vector2(game.path[1])+Vector2(.5,.5) if game.path.size()>1 else destination
   game.stick=(point-game.pos).normalized().rotated(game.yaw)
   game._process(1./30)
  game.stick=Vector2.ZERO
  if game.pos.distance_to(destination)>1.4: quit(7); return
  await create_timer(1.2).timeout
  game.interact()
  while game.beacon.pending: await process_frame
  if n==0:
   game.home()
   if game.beacon.joined!=code: quit(2); return
   await game.net_call({"op":"join","code":game.beacon.joined})
 if not game.beacon.mission.is_empty() or game.beacon.joined!="": quit(3); return
 if initial!=FileAccess.get_file_as_string(game.checkpoint): quit(4); return
 var result=await client.send({"op":"poll","code":code})
 if result.stage!=3: quit(5); return
 print("RESCUE_FLOW_PASS")
 game.mode="menu"
 game.foley.stop_all()
 game.sounds.stop()
 await create_timer(.2).timeout
 game.queue_free()
 client.queue_free()
 await process_frame
 await process_frame
 quit()
