extends SceneTree
var game
func _init(): call_deferred("run")

func run():
 game=load("res://main.tscn").instantiate()
 root.add_child(game)
 game.checkpoint="user://walking-qa.json"
 game.start()
 await process_frame
 var entries={0:[[14,14],[7,10,1],[16,9,1],[12,9,1]],2:[[8,7,1],[8,16,1],[20,7,1],[20,16,1]],3:[[8,18],[6,10],[22,13],[14,6]],5:[[21,17],[7,11]],6:[[7,18]]}
 var count=0
 for index in entries:
  game.island(index)
  for door in entries[index]:
   var center=Vector2(door[0]+.5,door[1]+.5)
   var axis=Vector2.RIGHT if door.size()==3 else Vector2.DOWN
   if index==0 and door[0]==12:
    var locked=game.Mobile.slide(game.nav,center-axis*1.1,axis*2.2)
    if locked.x>=12: quit(2); return
    game.stage=2
    game.pos=center+axis
    game.interact()
    game.resume()
   for dir in [-1,1]:
    for hz in [30,60]:
     game.pos=center+axis*dir*1.05+axis.orthogonal()*.39
     game.drive=Vector2.ZERO
     game.stick=-axis*dir*.81
     game.yaw=0
     game.grace=99
     if not game.free_at(game.pos): game.pos=center+axis*dir*1.05
     for step in int(hz*1.35): game._process(1.0/hz)
     if (game.pos-center).dot(axis)*dir>-.64:
      print("Blocked: ",index," ",door," ",dir," ",game.pos)
      quit(3); return
     count+=1
 print("Door crossings ",count)
 for idx in 10:
  game.island(idx)
  for y in 25:
   for x in 29:
    var p=Vector2(x+.5,y+.5)
    if not game.free_at(p): continue
    for d in [Vector2.UP,Vector2.DOWN,Vector2.RIGHT,Vector2.LEFT]:
     var end=game.Mobile.slide(game.nav,p,d)
     if not game.free_at(end) or game.free_at(p+d)!=(end.distance_to(p+d)<.01):
      print("grid movement mismatch ",idx,p,d); quit(4); return
 for side in [true,false]:
  for scale in [.9,1.0,1.1,1.2]:
   for inset in [0,30,60,90]:
    game.control_scale=scale
    game.inset=inset
    game.lefty=side
    game.Mobile.layout(game)
    for a in game.controls.get_children():
     for b in game.controls.get_children():
      if a!=b and a.get_global_rect().intersects(b.get_global_rect()):
       print("Overlap ",a.text,b.text,scale)
       quit(5); return
 print("WALK_PASS")
 game.mode="menu"
 game.foley.stop_all()
 await create_timer(.25).timeout
 game.queue_free()
 await process_frame
 quit()
