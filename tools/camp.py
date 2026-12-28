"""Rebuild the expedition bivouac library. blender -b -t 1 -P tools/camp.py"""
import bpy, bmesh, math
from mathutils import Vector
from pathlib import Path

assets=Path(__file__).resolve().parents[1]/'assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
for name,colour,rough,metal in [
 ("Storm fly","bd7835",.74,0), ("Seams","614134",.83,0), ("Pitch","201e23",.8,0),
 ("Hemp","cfaf7c",.87,0),("Reed","6c5134",.94,0), ("Waxed cotton","6f7558",.81,0),
 ("Brass","b58c46",.36,.8), ("Flame","ffce72",.23,.1)]:
    m=bpy.data.materials.new(name)
    m.diffuse_color=tuple((int(colour[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1.,)
    m.roughness=rough;m.metallic=metal
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if name=='Flame':
        bs.inputs['Emission Color'].default_value=m.diffuse_color
        bs.inputs['Emission Strength'].default_value=2.1
materials=list(bpy.data.materials)
palette=['Storm fly','Seams','Pitch','Hemp','Reed','Waxed cotton','Brass','Flame']

def build(high):
    verts=[];faces=[];mats=[]
    def face(c,*points):
        idx=len(verts)
        verts.extend(points);faces.append(tuple(range(idx,idx+len(points))))
        mats.append(c)
    def pole(a,b,r,c,R=None,N=5):
        A,B=Vector(a),Vector(b)
        D=(B-A).normalized()
        U=D.orthogonal().normalized()
        V=D.cross(U)
        R=R or r
        def p(i,o,r):
            return o+r*(math.cos(i*math.tau/N)*U+math.sin(i*math.tau/N)*V)
        for i in range(N):
            face(c,p(i,A,r),p(i+1,A,r),p(i+1,B,R),p(i,B,R))
        face(c,*(p(i,B,R) for i in range(N)))
    for side in (-1,1):
        def cloth(x,y):
            sag=math.sin(math.pi*x)*math.cos(y*math.pi/2)
            f=math.sin(x*6+y*13)*.018*(1-x*.3)
            return (side*(.54*x-.034*sag),y*(.52+.04*x),.055+.72*(1-x)-.067*sag+f)
        N,M=(6,10) if high else (2,2)
        for i in range(N):
            for j in range(M):
                x,y=i/N,2*j/M-1
                face(0,cloth(x,y),cloth(x+1/N,y),cloth(x+1/N,y+2/M),cloth(x,y+2/M))
        for y in [-1,1]:
            face(2,(0,y*.51,.77),(side*.535,y*.55,.038),(0,y*.55,.038))
            face(0,(0,y*.526,.774),(side*.54,y*.56,.044),(side*.295,y*.59,.06))
            pole(cloth(0,y),cloth(1,y),.012,1,N=3)
            if high:
                peg=(side*.72,y*.73,.046)
                pole(cloth(.87,y),peg,.004,3,N=3)
                pole((peg[0],peg[1],0),(side*.73,y*.74,.079),.014,6)
                pole((side*.293,y*.59,.062),(0,y*.53,.765),.009,3,N=3)
        pole((side*.54,-.56,.06),(side*.54,.56,.06),.012,1,N=4)
        pole((0,side*.58,.03),(0,side*.53,.82),.019,4,N=5)
    pole((0,-.57,.79),(0,.57,.79),.018,4)
    if high:
        # Folded sleeping roll with two worn straps and a ribbed hurricane lamp.
        pole((-.65,-.31,.113),(-.65,.26,.113),.109,5,N=12)
        for y in [-.22,.14]:
            pole((-.65,y,.113),(-.65,y+.048,.113),.114,1,N=12)
        prev=None
        for h,r,c in [(0,.062,6),(.024,.071,6),(.066,.057,6),(.078,.074,1),(.107,.068,7),(.2,.045,7),(.212,.073,6),(.239,.041,6),(.277,.026,1)]:
            if prev: pole((.35,.73,prev[0]),(.35,.73,h),prev[1],c,r,N=8)
            prev=h,r
        for x in [.28,.42]:pole((x,.73,.053),(x,.73,.238),.007,6,N=4)
    mesh=bpy.data.meshes.new('Bivouac')
    mesh.from_pydata(verts,[],faces)
    for m in palette:mesh.materials.append(bpy.data.materials[m])
    for f,c in zip(mesh.polygons,mats):f.material_index=c
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00001)
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bm.to_mesh(mesh);bm.free()
    for f in mesh.polygons:f.use_smooth=f.material_index==0
    obj=bpy.data.objects.new('Bivouac_LOD'+str(int(not high)),mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(island_margin=.015)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)
build(True);build(False)
bpy.ops.export_scene.gltf(filepath=str(assets/'Bivouac.glb'),export_format='GLB',export_yup=True,export_texcoords=True,export_normals=True)
