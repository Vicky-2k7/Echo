extends HTTPRequest
var url=""
var token=""
var joined=""
var invitation=""
var mission={}
var pending=false
func _ready():
 timeout=10
 max_redirects=0
 var cfg=ConfigFile.new()
 cfg.load("user://beacon.cfg")
 url=cfg.get_value("online","url","")
 token=cfg.get_value("online","token","")
 joined=cfg.get_value("online","joined","")
 invitation=cfg.get_value("online","invitation","")
 if token=="": token=Crypto.new().generate_random_bytes(32).hex_encode()
 store()
func store():
 var cfg=ConfigFile.new()
 cfg.set_value("online","joined",joined)
 cfg.set_value("online","url",url)
 cfg.set_value("online","token",token)
 cfg.set_value("online","invitation",invitation)
 cfg.save("user://beacon.cfg")
func send(data):
 if pending: return {"error":"Request pending"}
 if not url.begins_with("https://") and url!="http://127.0.0.1:8787":
  return {"error":"Enter your rescue server HTTPS address first."}
 var status=request(url.trim_suffix("/")+"/rescue",["Content-Type: application/json","Authorization: Bearer "+token],HTTPClient.METHOD_POST,JSON.stringify(data))
 if status!=OK: return {"error":"Connection failed"}
 pending=true
 var response=await request_completed
 pending=false
 if response[1]==200:
  var result=JSON.parse_string(response[3].get_string_from_utf8())
  if result is Dictionary: return result
 return {"error":"Server unavailable. Reconnect and retry."}
