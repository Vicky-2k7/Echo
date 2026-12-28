extends MeshInstance3D

func point(t,side,height):
 var width=(.18+.7*pow(max(0.0,1-t*t),.65))*(.49+.51*height)
 return Vector3(width*side,-.42+.88*height+.38*t*t,t*2.65)

func face(s,a,b,c,d,tint):
 s.set_color(tint)
 for v in [a,b,c,c,d,a]: s.add_vertex(v)

func _ready():
 var s=SurfaceTool.new()
 s.begin(Mesh.PRIMITIVE_TRIANGLES)
 var wood=Color("71422c")
 for k in 24:
  var t=k/12.0-1
  var u=t+1.0/12
  for side in [-1,1]:
   for plank in 6:
    var h=plank/6.0
    var edge=(plank+1)/6.0
    face(s,point(t,side,h),point(u,side,h),point(u,side,edge),point(t,side,edge),wood.lightened(.035*(plank%3)))
   face(s,point(t,side,1),point(u,side,1),point(u,.9*side,1),point(t,.9*side,1),Color("c69a60"))
  face(s,point(t,-1,.34),point(t,1,.34),point(u,1,.34),point(u,-1,.34),wood.darkened(.18))
 for t in [-.73,-.51,.37]:
  face(s,point(t,-1,.76),point(t,1,.76),point(t+.1,1,.76),point(t+.1,-1,.76),Color("a46f42"))
 s.generate_normals()
 mesh=s.commit()
 var mat=StandardMaterial3D.new()
 mat.vertex_color_use_as_albedo=true
 mat.cull_mode=BaseMaterial3D.CULL_DISABLED
 mat.roughness=.68
 material_override=mat
 hide()
