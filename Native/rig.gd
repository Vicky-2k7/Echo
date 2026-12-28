extends Node3D
# Two influences per vertex, fitted to the original upright Explorer mesh.
const MODEL=preload("res://Explorer.glb")
var bones=Skeleton3D.new()
var phase=0.0
var gait=0.0
var reach=0.0
var hurt=0.0
static var shared_mesh
static var shared_material
var mesh_node=MeshInstance3D.new()

func joint(label,parent,offset):
 var id=bones.get_bone_count()
 bones.add_bone(label)
 if parent>=0: bones.set_bone_parent(id,parent)
 bones.set_bone_rest(id,Transform3D(Basis.IDENTITY,offset))

func _ready():
 add_child(bones)
 joint("hips",-1,Vector3(0,.87,0))
 joint("spine",0,Vector3(0,.14,0))
 joint("neck",1,Vector3(0,.45,-.05))
 for s in [-1,1]:
  var side="Left" if s<0 else "Right"
  var base=bones.get_bone_count()
  joint(side+"Thigh",0,Vector3(.105*s,0,-.06))
  joint(side+"Knee",base,Vector3(0,-.405,0))
  joint(side+"Foot",base+1,Vector3(0,-.36,0))
  joint(side+"Shoulder",1,Vector3(.24*s,.355,0))
  joint(side+"Elbow",base+3,Vector3(.056*s,-.30,0))
 bones.reset_bone_poses()
 if shared_mesh==null: bind_model()
 bones.add_child(mesh_node)
 mesh_node.mesh=shared_mesh
 mesh_node.skin=bones.create_skin_from_rest_transforms()
 mesh_node.skeleton=NodePath("..")
 mesh_node.material_override=shared_material.duplicate()
 mesh_node.custom_aabb=AABB(Vector3(-1,-.5,-1.2),Vector3(2,2.7,2.4))

func bind_model():
 var source=MODEL.instantiate()
 var node=source if source is MeshInstance3D else source.find_children("*","MeshInstance3D")[0]
 var arrays=node.mesh.surface_get_arrays(0)
 shared_material=node.mesh.surface_get_material(0)
 var indices=PackedInt32Array()
 var weights=PackedFloat32Array()
 for p in arrays[Mesh.ARRAY_VERTEX]:
  var base=3 if p.x<0 else 8
  var a=0
  var b=1
  var k=smoothstep(.87,1.13,p.y)
  if p.y<.9:
   a=base
   b=0
   k=smoothstep(.74,.91,p.y)
   if p.y<.60:
    a=base+1
    b=base
    k=smoothstep(.38,.54,p.y)
   if p.y<.2:
    a=base+2
    b=base+1
    k=smoothstep(.07,.19,p.y)
  if p.y>1.41:
   a=1
   b=2
   k=smoothstep(1.41,1.53,p.y)
  if abs(p.x)>.215 and p.y>.69 and p.y<1.46:
   a=base+3
   b=base+4
   k=1.0-smoothstep(.99,1.14,p.y)
   if p.y>1.27:
    b=1
    k=smoothstep(1.27,1.47,p.y)
  indices.append_array(PackedInt32Array([a,b,0,0]))
  weights.append_array(PackedFloat32Array([1.0-k,k,0,0]))
 arrays[Mesh.ARRAY_BONES]=indices
 arrays[Mesh.ARRAY_WEIGHTS]=weights
 shared_mesh=ArrayMesh.new()
 shared_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
 source.free()

func pose(dt,motion,low=false,airborne=false,infected=false):
 gait=move_toward(gait,motion,dt*4)
 phase+=dt*(2.1+6.4*gait)
 reach=maxf(0,reach-dt*1.85)
 hurt=maxf(0,hurt-dt*2)
 var bend=.64 if low else 0.0
 bones.set_bone_pose_position(0,Vector3(0,.87-.24*bend+.032*gait*abs(sin(phase)),0))
 bones.set_bone_pose_rotation(1,Quaternion(Vector3.RIGHT,-.12*gait-.34*bend-.46*hurt-(.4 if infected else 0.0))*Quaternion(Vector3.UP,.11*sin(phase)*gait))
 bones.set_bone_pose_rotation(2,Quaternion(Vector3.FORWARD,sin(phase*.53)*(.23 if infected else .045)))
 for base in [3,8]:
  var wave=sin(phase)*(1 if base==3 else -1)
  var heel=maxf(0,cos(phase)*(1 if base==3 else -1))
  var lift=heel*gait
  bones.set_bone_pose_rotation(base,Quaternion(Vector3.RIGHT,bend+.55*gait*wave+(.54 if airborne else 0.0)))
  bones.set_bone_pose_rotation(base+1,Quaternion(Vector3.RIGHT,-2*bend-.87*lift-(.82 if airborne else 0.0)))
  bones.set_bone_pose_rotation(base+2,Quaternion(Vector3.RIGHT,bend+.47*lift))
  var arm=1.32 if infected else 0.0
  if base==8: arm+=sin(PI*reach)*1.36
  bones.set_bone_pose_rotation(base+3,Quaternion(Vector3.RIGHT,arm-wave*gait*.41))
  bones.set_bone_pose_rotation(base+4,Quaternion(Vector3.RIGHT,.21+.42*gait+.5*hurt))
