extends BoneAttachment3D
# Facial surface wraps from temple to temple. Relief is in local rig units.
static var skull
var material=ShaderMaterial.new()
func _ready():
 bone_name="neck"
 if skull==null:
  var s=SurfaceTool.new()
  s.begin(Mesh.PRIMITIVE_TRIANGLES)
  for y in 41:
   for x in 41:
    var u=x/40.0
    var v=y/40.0
    var a=(u-.5)*3.54
    var width=.151*(1-.35*smoothstep(.61,1.0,v)-.13*(1-smoothstep(.0,.2,v)))
    var nose=.043*exp(-pow((u-.5)/.075,2)-pow((v-.55)/.14,2))
    var eye=.023*exp(-pow((abs(u-.5)-.19)/.12,2)-pow((v-.4)/.082,2))
    var brow=.013*exp(-pow((v-.30)/.069,2))
    var cheek=.018*exp(-pow((abs(u-.5)-.25)/.13,2)-pow((v-.57)/.12,2))
    s.set_uv(Vector2(u,v))
    s.add_vertex(Vector3(-width*sin(a),.318-v*.344,-.069-(.183-.046*pow(2*v-1,2))*cos(a)-nose+eye-brow-cheek))
    if x>0 and y>0:
     var n=y*41+x
     for id in [n-42,n-1,n,n-42,n,n-41]: s.add_index(id)
  s.generate_normals()
  skull=s.commit()
 var face=MeshInstance3D.new()
 face.mesh=skull
 material.shader=preload("res://visage.gdshader")
 material.set_shader_parameter("atlas",preload("res://surfaces.jpg"))
 face.material_override=material
 add_child(face)
