"""Compile the Blender shelter LODs to local millimetres and indexed faces.
The runtime doesn't need a glTF parser, remote content, or storage permission.
"""
import json,struct
def bivouac(path):
    raw=path.read_bytes()
    assert raw[:4]==b'glTF'
    size=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+size])
    blob=memoryview(raw)[28+size:]
    def values(index):
        a=doc["accessors"][index];b=doc["bufferViews"][a["bufferView"]]
        fmt="<"+{"SCALAR":"","VEC3":"3"}[a["type"]]+{5121:"B",5123:"H",5125:"I",5126:"f"}[a["componentType"]]
        start=b.get("byteOffset",0)+a.get("byteOffset",0)
        stride=b.get("byteStride",struct.calcsize(fmt))
        return [struct.unpack_from(fmt,blob,start+i*stride) for i in range(a["count"])]
    lod=[]
    for node in sorted(doc["nodes"],key=lambda n:n["name"]):
        mesh=doc["meshes"][node["mesh"]];verts={};faces=[]
        for p in mesh["primitives"]:
            mat=doc["materials"][p["material"]]
            rgb=mat['pbrMetallicRoughness']['baseColorFactor'][:3]
            colour=sum(round(c**(1/2.2)*255)<<shift for c,shift in zip(rgb,[16,8,0]))
            coords=values(p["attributes"]["POSITION"])
            idx=[]
            for (i,) in values(p["indices"]):
                x,z,y=coords[i]
                coord=tuple(round(v*1000) for v in (x,-y,z))
                idx.append(verts.setdefault(coord,len(verts)))
            assert len(idx)%3==0
            faces.append([colour,2.3 if mat["name"]=="Flame" else 1,idx])
        lod.append([list(verts),faces])
    assert len(lod)==2
    return json.dumps(lod,separators=(',',':'))
