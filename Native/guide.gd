extends MeshInstance3D
# A raised chevron visible from either face, independent of font coverage.
func _init():
 var surf=ImmediateMesh.new()
 var mat=StandardMaterial3D.new()
 mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
 mat.cull_mode=BaseMaterial3D.CULL_DISABLED
 mat.albedo_color=Color("76fc93")
 surf.surface_begin(Mesh.PRIMITIVE_TRIANGLES,mat)
 var shape=[Vector3(.34,0,0),Vector3(-.17,.29,0),Vector3(-.27,.18,0),Vector3(.025,0,0),Vector3(-.27,-.18,0),Vector3(-.17,-.29,0)]
 for index in [0,1,2,0,2,3,0,3,4,0,4,5]:
  surf.surface_add_vertex(shape[index])
 surf.surface_end()
 mesh=surf
