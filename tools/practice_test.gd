extends SceneTree
var g
func _init(): call_deferred("run")
func tap(at):
 var event=InputEventScreenTouch.new()
 event.position=root.get_screen_transform().affine_inverse()*at
 event.pressed=true
 g._input(event)
 event.pressed=false
 g._input(event)
func run():
 root.size=Vector2i(1280,664)
 g=load("res://main.tscn").instantiate()
 root.add_child(g)
 g.checkpoint="user://qa-practice.json"
 g.start()
 var original=FileAccess.get_file_as_bytes(g.checkpoint)
 for at in [Vector2(1216,59),Vector2(640,494),Vector2(640,427),Vector2(640,261)]:
  for frame in 4: await process_frame
  tap(at)
 for n in 10:
  if g.practice!=n or g.i!=n or g.mode!="play": print("practice ",g.practice,n,g.mode); quit(1); return
  await process_frame
  if n==1 and (not g.boughs.visible or g.boughs.multimesh.instance_count<40): quit(6); return
  if n==2 and (g.marker.text!="+" or g.marker.pixel_size>.002): quit(7); return
  g.save()
  if FileAccess.get_file_as_bytes(g.checkpoint)!=original: quit(2); return
  for frame in 4: await process_frame
  tap(Vector2(1216,59))
  for frame in 4: await process_frame
  tap(Vector2(640,245))
 if g.practice!=0: quit(3); return
 g.home()
 g.restore()
 if g.practice!=-1 or g.i!=0: quit(4); return
 for level in 4:
  g.quality=level
  g.apply_options()
  if g.sun.shadow_enabled!=(level>0): quit(5); return
 g.mode="menu"
 g.foley.stop_all()
 g.sounds.stop()
 await create_timer(.4).timeout
 g.queue_free()
 await process_frame
 await process_frame
 print("PRACTICE_PASS")
 quit()
