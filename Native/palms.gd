extends MultiMeshInstance3D

# Split-leaf crowns follow the six original arched approach trunks.
func _ready():
 var gen=RandomNumberGenerator.new()
 gen.seed=621
 var s=SurfaceTool.new()
 s.begin(Mesh.PRIMITIVE_TRIANGLES)
 for k in 16:
  var angle=k*2.39996
  var direction=Vector3(sin(angle),0,cos(angle))
  var across=direction.cross(Vector3.UP)
  var span=gen.randf_range(1.2,2.05)
  var sag=gen.randf_range(.72,1.65)
  for j in 16:
   var t=(j+.2)/16.0
   var length=(.06+.34*sin(t*PI))*gen.randf_range(.85,1.16)
   var start=direction*t*span+Vector3.UP*(1.32*t-sag*t*t)
   var next=start+direction*span*.063+Vector3.UP*(1.32-2*sag*t)*.063
   for side in [-1,1]:
    var end=start+(direction*.64+side*across-Vector3.UP*.74)*length
    s.set_color(Color("476830").lightened(gen.randf_range(0,.14)).srgb_to_linear())
    for p in [start,end,next,next,end,end+direction*.034]: s.add_vertex(p)
 s.generate_normals()
 multimesh=MultiMesh.new()
 multimesh.transform_format=MultiMesh.TRANSFORM_3D
 multimesh.mesh=s.commit()
 var mat=StandardMaterial3D.new()
 mat.cull_mode=BaseMaterial3D.CULL_DISABLED
 mat.vertex_color_use_as_albedo=true
 material_override=mat
 cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func place():
 var crowns=[]
 for side in [-1,1]:
  for j in 3: crowns.append(Vector3(14.5+side*(3.07+j*1.37),2.4+j*.53,16.72+j*.61))
 multimesh.instance_count=crowns.size()
 for j in crowns.size(): multimesh.set_instance_transform(j,Transform3D(Basis(Vector3.UP,j*1.31),crowns[j]))
