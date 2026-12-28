extends MultiMeshInstance3D
# Locate the highest crown ring per trunk in the authored Whispering Forest.
# Share one layered spray mesh across the entire island.
func _ready():
 var raw=FileAccess.get_file_as_bytes("res://1.bin").decompress_dynamic(16000000,FileAccess.COMPRESSION_GZIP)
 var counts={}
 for j in range(0,raw.size(),9):
  if raw.decode_s16(j+2)<700 or raw[j+7]<raw[j+6]*1.24 or raw[j+7]<raw[j+8]*1.1: continue
  var v=Vector3i(raw.decode_s16(j),raw.decode_s16(j+2),raw.decode_s16(j+4))
  counts[v]=counts.get(v,0)+1
 var crowns={}
 for v in counts:
  if counts[v]<10: continue
  var cell=Vector2i(v.x/256,v.z/256)
  if not crowns.has(cell) or crowns[cell].y<v.y: crowns[cell]=v
 var rng=RandomNumberGenerator.new()
 rng.seed=178
 var surface=SurfaceTool.new()
 surface.begin(Mesh.PRIMITIVE_TRIANGLES)
 for j in 64:
  var progress=j/64.0
  var ray=Vector3(cos(j*2.4),0,sin(j*2.4))
  var across=Vector3.UP.cross(ray)
  var base=Vector3.DOWN*(.14+progress*3.14)
  var spread=(.34+sqrt(progress)*.92)*rng.randf_range(.74,1.05)
  var slope=rng.randf_range(.28,.74)
  for k in 5:
   var t=k*.18
   var mid=base+(ray*t-Vector3.UP*t*slope)*spread
   for side in [-1,1]:
    var tip=mid+(ray*.41+across*side*(.32-.25*t)-Vector3.UP*rng.randf_range(.05,.33))*spread
    var end=mid+(ray*.31-Vector3.UP*.045)*spread
    var c=Color("204731").lerp(Color("8caa61"),rng.randf()*.63).srgb_to_linear()
    for p in [mid,tip,end]:
     surface.set_color(c if p==tip else c.darkened(.46))
     surface.add_vertex(p)
 surface.generate_normals()
 multimesh=MultiMesh.new()
 multimesh.transform_format=MultiMesh.TRANSFORM_3D
 multimesh.mesh=surface.commit()
 multimesh.instance_count=crowns.size()
 var index=0
 for crown in crowns.values():
  var p=Vector3(crown)/256.
  var s=clampf((p.y-1.1)/4.,.39,1.14)
  multimesh.set_instance_transform(index,Transform3D(Basis(Vector3.UP,rng.randf()*TAU).scaled(Vector3(.93,s,.93)),p))
  index+=1
 var mat=StandardMaterial3D.new()
 mat.vertex_color_use_as_albedo=true
 mat.cull_mode=BaseMaterial3D.CULL_DISABLED
 material_override=mat
 cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
