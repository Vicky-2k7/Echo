extends RefCounted

# All distances in the authored island grid. One cell is about 1.6 metres.
const RADIUS=.155
const EYES=.97
const SCALE=.635
const DEAD_ZONE=.115
static func analog(offset,radius):
 var raw=offset/radius
 var magnitude=raw.length()
 if magnitude<=DEAD_ZONE: return Vector2.ZERO
 var amount=clampf((magnitude-DEAD_ZONE)/(1.0-DEAD_ZONE),0,1)
 return raw.normalized()*amount

static func clearance(nav,p):
 var lo=Vector2i((p-Vector2.ONE*RADIUS).floor())
 var hi=Vector2i((p+Vector2.ONE*RADIUS).floor())
 for y in range(lo.y,hi.y+1):
  for x in range(lo.x,hi.x+1):
   var tile=Vector2i(x,y)
   if not nav.is_in_boundsv(tile): return false
   if nav.is_point_solid(tile):
    var closest=p.clamp(Vector2(tile),Vector2(tile)+Vector2.ONE)
    if closest.distance_squared_to(p)<RADIUS*RADIUS: return false
 return true

static func slide(nav,p,delta):
 # Substeps avoid skipping a jamb after a long frame. Slide along the free axis.
 var count=maxi(1,ceili(delta.length()/.075))
 var d=delta/count
 for n in count:
  for axis in [0,1]:
   if abs(d[axis])<.000001: continue
   var q=p
   q[axis]+=d[axis]
   if clearance(nav,q):
    p=q
    continue
   # Only assist near a real opening with a clear centre line.
   var side=1-axis
   var correction=floorf(p[side])+.5-p[side]
   if abs(correction)>.48 or abs(d[side])>abs(d[axis])*.42: continue
   var probe=q
   probe[side]+=correction
   probe[axis]+=signf(d[axis])*.24
   if not clearance(nav,probe): continue
   var shift=p
   shift[side]+=clampf(correction,-abs(d[axis]),abs(d[axis]))
   if clearance(nav,shift): p=shift
 return p

static func style(b,primary):
 var bg=StyleBoxFlat.new()
 bg.bg_color=Color("123535d9") if primary else Color("09171a96")
 bg.set_corner_radius_all(80)
 bg.set_border_width_all(2 if primary else 1)
 bg.border_color=Color("9bf7ce") if primary else Color("d6ede6a0")
 b.add_theme_stylebox_override("normal",bg)
 b.add_theme_stylebox_override("hover",bg)
 var down=bg.duplicate()
 down.bg_color=Color("508c7dcc")
 b.add_theme_stylebox_override("pressed",down)
 b.add_theme_font_size_override("font_size",19 if primary else 16)
 b.custom_minimum_size=Vector2(48,48)

static func layout(game):
 var sz=game.controls.size
 var margin=Vector2(26,94)
 var top=22.0
 if OS.has_feature("android"):
  var safe=DisplayServer.get_display_safe_area()
  var screen=DisplayServer.screen_get_size()
  if safe.size.x>0 and screen.x>0:
   margin.x=maxf(26,maxi(safe.position.x,screen.x-safe.end.x)*sz.x/screen.x+10)
   margin.y=maxf(94,(screen.y-safe.end.y)*sz.y/screen.y+10)
   top=maxf(top,safe.position.y*sz.y/screen.y+10)
 var k=game.control_scale
 var spread=game.inset
 var corner=sz-margin-Vector2(spread,spread*.4)
 var positions=[Vector2(sz.x-margin.x-31,top+31),Vector2(sz.x-margin.x-106*k,top+31),corner-Vector2(226,38)*k,corner-Vector2(37,37)*k,corner-Vector2(134,117)*k,corner-Vector2(37,145)*k,corner-Vector2(134,34)*k]
 for j in positions.size():
  var b=game.controls.get_child(j)
  var d=[58,58,67,69,91,73,64][j]*k
  var center=positions[j]
  if game.lefty: center.x=sz.x-center.x
  b.size=Vector2(d,d)
  b.position=(center-b.size*.5).round()
 game.rest=Vector2(margin.x+103*k+spread,corner.y-85*k)
 if game.lefty: game.rest.x=sz.x-game.rest.x
 game.hud.position=Vector2(margin.x if not game.lefty else margin.x+174,top)
 game.controls.queue_redraw()
