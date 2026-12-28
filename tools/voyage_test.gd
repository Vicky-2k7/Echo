extends SceneTree

# Headless navigation regression. Keep combat, timers, movement damping and walls active.
var game
func _init(): call_deferred("run")

func run():
 game=load("res://main.tscn").instantiate()
 root.add_child(game)
 game.checkpoint="user://voyage-walk.json"
 game.opening()
 for n in 210: game._process(1./30)
 if game.mode!="play": quit(1); return
 for idx in 10:
  if game.i!=idx: quit(2); return
  print("Walk ",idx," health ",game.hp)
  for turn in 30:
   var key=game.target()
   var dest=game.point(game.items[key])
   for n in 1500:
    if game.pos.distance_to(dest)<1.15: break
    var delta=dest-game.pos
    if game.path.size()>1: delta=Vector2(game.path[1])+Vector2(.5,.5)-game.pos
    game.stick=delta.normalized().rotated(game.yaw)
    game._process(1./30)
    if game.mode=="lost": print("Defeat ",idx,key); quit(3); return
   if game.pos.distance_to(dest)>1.65:
    print("Stuck ",idx,key,game.pos,dest); quit(4); return
   game.stick=Vector2.ZERO
   if key=="task": game.action("Low")
   if key in ["furrow","tomb"] and not game.lamp.visible: game.action("Lamp")
   if key=="fix" and game.lamp.visible: game.action("Lamp")
   while (key=="lens" and fmod(game.clock,6)>2) or (key in ["westRod","eastRod","mast"] and fmod(game.clock,8)>5):
    if game.mode!="play": quit(5); return
    game._process(1./30)
   game.action("Use")
   if key in ["gate","boat"]: break
   if key in game.puzzles:
    for word in game.puzzles[key][1].split(" "): game.pick(key,word)
   if game.target()==key: print("Failed ",idx,key); quit(6); return
   game.menu.get_child(0).pressed.emit()
   if game.crouch: game.action("Low")
  if idx<9:
   game.sail()
   for n in 700:
    game.stick.x=clamp(14+4*sin(game.voyage*.22+idx)-game.pos.x,-1,1)
    game._process(1./30)
    if game.i!=idx: break
 game.finish(true)
 if not game.journal.has("Voyage complete"): quit(7); return
 print("VOYAGE_WALK_PASS")
 game.foley.stop_all()
 game.sounds.stop()
 game.queue_free()
 await process_frame
 await process_frame
 quit()
