extends SceneTree
const Client=preload("res://beacon.gd")
func _init():
 call_deferred("run_test")
func run_test():
 var a=Client.new()
 var b=Client.new()
 for client in [a,b]:
  root.add_child(client)
  client.token=Crypto.new().generate_random_bytes(32).hex_encode()
  client.url="http://127.0.0.1:8787"
 var request=await a.send({"op":"open","island":2,"x":14,"y":20,"public":true})
 if not request.has("code"): print(request); quit(1); return
 var code=request.code
 var result=await b.send({"op":"join","code":code})
 if result.get("stage")!=0: print(result); quit(2); return
 var stage=0
 for p in [Vector2i(23,18),Vector2i(14,20),Vector2i(14,21)]:
  await create_timer(1.1).timeout
  result=await b.send({"op":"step","code":code,"x":p.x,"y":p.y,"stage":stage})
  stage+=1
  if result.get("stage")!=stage: print(result); quit(3); return
 result=await a.send({"op":"poll","code":code})
 if result.get("stage")!=3: quit(4); return
 var profile=await b.send({"op":"profile"})
 if profile.get("wins")!=1: quit(5); return
 print("ECHO_NETWORK_PASS")
 quit()
