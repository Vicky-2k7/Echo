extends RefCounted

# v0.15 Z-up triangles transformed at bake time. Nine bytes per vertex.
static func build(index):
 var raw=FileAccess.get_file_as_bytes("res://%d.bin"%index).decompress_dynamic(16000000,FileAccess.COMPRESSION_GZIP)
 var vertices=PackedVector3Array()
 var normals=PackedVector3Array()
 var colors=PackedColorArray()
 var count=int(raw.size()/9)
 vertices.resize(count)
 normals.resize(count)
 colors.resize(count)
 for i in count:
  var j=i*9
  vertices[i]=Vector3(raw.decode_s16(j),raw.decode_s16(j+2),raw.decode_s16(j+4))/256.0
  # Carve the repeated basalt spires above the playable clearance.
  # Evaluate displacement in world space so shared corners stay welded.
  if (index==4 or index==8) and vertices[i].y>1.6:
   var v=vertices[i]
   var a=smoothstep(1.6,3.6,v.y)
   var fold=sin(v.x*1.3+v.z*.75)+.55*cos(v.z*2.9-v.x)
   var grain=sin(v.y*3.3+v.z*6.4+v.x*4.9)
   vertices[i]+=Vector3(.34*fold+.14*grain,.42*fold+.19*grain,.18*grain-.1*fold)*a
  colors[i]=Color8(raw[j+6],raw[j+7],raw[j+8]).srgb_to_linear()
  if i%3==2:
   var n=(vertices[i]-vertices[i-2]).cross(vertices[i-1]-vertices[i-2]).normalized()
   normals[i]=n
   normals[i-1]=n
   normals[i-2]=n
 var arrays=[]
 arrays.resize(Mesh.ARRAY_MAX)
 arrays[Mesh.ARRAY_VERTEX]=vertices
 arrays[Mesh.ARRAY_COLOR]=colors
 arrays[Mesh.ARRAY_NORMAL]=normals
 var mesh=ArrayMesh.new()
 mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
 return mesh

static func grid(data):
 var nav=AStarGrid2D.new()
 nav.region=Rect2i(0,0,29,25)
 nav.diagonal_mode=AStarGrid2D.DIAGONAL_MODE_NEVER
 nav.update()
 for y in 25:
  for x in 29:
   nav.set_point_solid(Vector2i(x,y),data.maze[y][x]!=0)
 return nav

static func route(nav,from,to):
 var best=[]
 for d in [Vector2i.ZERO,Vector2i.UP,Vector2i.DOWN,Vector2i.LEFT,Vector2i.RIGHT]:
  var p=Vector2i(to)+d
  if nav.is_in_boundsv(p) and not nav.is_point_solid(p):
   var path=nav.get_id_path(Vector2i(from),p)
   if path.size() and (best.is_empty() or path.size()<best.size()): best=path
 return best
