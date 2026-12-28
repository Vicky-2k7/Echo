extends SceneTree

func _init(): call_deferred("run")
func run():
 var g=load("res://main.tscn").instantiate()
 root.add_child(g)
 g.checkpoint="user://panel-test.json"
 g.start()
 g.beacon.invitation="qa"
 g.beacon.joined="qa"
 for dims in [Vector2i(1280,664),Vector2i(2400,1080),Vector2i(1024,768)]:
  root.size=dims
  for menu in [g.home,g.settings,g.control_settings.bind(true),g.practice_menu,g.practice_menu.bind(5),g.beacon_menu,g.pause_game,g.book]:
   menu.call()
   await create_timer(.25).timeout
   var panel=g.panel.get_global_rect().grow(1)
   if not root.get_visible_rect().grow(2).encloses(panel):
    print("Page exceeds viewport ",menu,dims,panel,root.get_visible_rect())
    quit(1); return
   for b in g.menu.get_children():
    if not panel.encloses(b.get_global_rect()):
     print("Uncovered control ",menu,dims,b.get_global_rect(),panel)
     quit(2); return
 print("PANEL_PASS")
 g.mode="menu"
 g.foley.stop_all()
 g.sounds.stop()
 await create_timer(.35).timeout
 g.queue_free()
 await process_frame
 await process_frame
 quit()
