"""Small static GLB writer. Ground coordinates are (east, south) in metres."""
import json
import math
import struct
import numpy as np
import shapely as geo
from shapely import Polygon
from accessibility import accessibility


def polygons(shape):
    if shape.is_empty:
        return
    if shape.geom_type == "Polygon":
        if shape.area > .001:
            yield geo.orient_polygons(shape)
    elif hasattr(shape, "geoms"):
        for part in shape.geoms:
            yield from polygons(part)


def rings(poly):
    return [poly.exterior, *poly.interiors]


def coords(path):
    return [[round(x, 2), round(z, 2)] for x, z, *_ in path.coords]


def rectangle(x, z, w, d, angle=0):
    c, s = math.cos(angle), math.sin(angle)
    return Polygon([(x + dx*c - dz*s, z + dx*s + dz*c)
                    for dx, dz in [(-w/2,-d/2), (w/2,-d/2), (w/2,d/2), (-w/2,d/2)]])


def radial(x, z, r, count=8, phase=0):
    return Polygon([(x + r*math.cos(phase + math.tau*i/count),
                     z + r*math.sin(phase + math.tau*i/count)) for i in range(count)])


def at(p, height):
    x, z = p[:2]
    return (x, height(x, z) if callable(height) else height, z)


class Mesh:
    def __init__(self):
        self.vertices = []
        self.colors = []

    def tri(self, a, b, c, color):
        self.vertices.extend([a, b, c])
        self.colors.extend([color] * 3)

    def quad(self, a, b, c, d, color):
        self.tri(a, b, c, color)
        self.tri(a, c, d, color)

    def surface(self, shape, y, color):
        for part in polygons(shape):
            for tri in geo.constrained_delaunay_triangles(part).geoms:
                a, b, c, _ = tri.exterior.coords
                if tri.exterior.is_ccw:
                    b, c = c, b
                self.tri(at(a, y), at(b, y), at(c, y), color)

    def sides(self, shape, low, high, color):
        for part in polygons(shape):
            for ring in rings(part):
                points = list(ring.coords)
                for a, b in zip(points, points[1:]):
                    self.quad(at(a, low), at(a, high), at(b, high), at(b, low), color)

    def prism(self, shape, low, high, color, roof=None):
        self.sides(shape, low, high, color)
        self.surface(shape, high, roof or color)

    def taper(self, x, z, low, high, r1, r2, color, count=8, phase=0):
        bottom = list(radial(x, z, r1, count, phase).exterior.coords)
        top = list(radial(x, z, r2, count, phase).exterior.coords)
        for i in range(count):
            self.quad(at(bottom[i], low), at(top[i], high), at(top[i+1], high),
                      at(bottom[i+1], low), color)

    def ridge(self, shape, eaves, rise, wall, roof, bottom=0):
        # Split the outline at the ridge so both roof slopes stay planar.
        a, b, c, _ = list(shape.minimum_rotated_rectangle.exterior.coords)[:4]
        if math.dist(a,b) > math.dist(b,c):
            a, b = b, c
        width = math.dist(a,b)
        if width < .5:
            self.prism(shape, bottom, eaves, wall, roof)
            return
        ux, uz = (b[0]-a[0])/width, (b[1]-a[1])/width
        x, z = (a[0]+b[0])/2, (a[1]+b[1])/2
        def height(px, pz):
            return eaves + rise * (1 - 2*abs((px-x)*ux + (pz-z)*uz)/width)
        for side in (-1, 1):
            half = Polygon([(x+ux*u-uz*v,z+uz*u+ux*v) for u, v in
                            [(0,-500),(500*side,-500),(500*side,500),(0,500)]])
            for part in polygons(shape.intersection(half)):
                # Omit the interior partition between slopes.
                for path in rings(part):
                    points = list(path.coords)
                    for p, q in zip(points, points[1:]):
                        if min(height(*p), height(*q)) < eaves + rise - .0001:
                            self.quad(at(p,bottom),at(p,height),at(q,height),at(q,bottom),wall)
                self.surface(part, height, roof)


def export(path, groups):
    binary = bytearray()
    doc = dict(asset=dict(version="2.0", generator="Tumski / massing",
                          copyright="GUGiK, Wrocław 0264, LoD1 2024 (CC BY 4.0), BDOT10k, NMT, 3D Mesh and LiDAR 2025-03-20 (DFT.7201.010.2025). Retrieved 2026-12-28. Adapted geometry."),
               scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], bufferViews=[], accessors=[])
    def attribute(array, kind):
        data = array.tobytes()
        target = 34963 if kind=='SCALAR' and array.dtype.kind=='u' else 34962
        doc['bufferViews'].append(dict(buffer=0, byteOffset=len(binary), byteLength=len(data), target=target))
        binary.extend(data)
        binary.extend(bytes(-len(data) % 4))
        acc = dict(bufferView=len(doc['bufferViews'])-1, type=kind, count=len(array),
                   componentType={'f':5126,'B':5121,'I':5125,'H':5123}[array.dtype.char])
        if kind=='VEC4' or (kind=='VEC2' and array.dtype.char=='H'):
            acc['normalized'] = True
        if kind=='VEC3':
            acc.update(min=array.min(axis=0).tolist(), max=array.max(axis=0).tolist())
        doc['accessors'].append(acc)
        return len(doc['accessors'])-1

    for name, mesh in groups.items():
        vertices = np.array(mesh.vertices, dtype='<f4').round(3)
        tris = vertices.reshape(-1, 3, 3)
        valid = np.linalg.norm(np.cross(tris[:,1]-tris[:,0], tris[:,2]-tris[:,0]), axis=1) > 1e-6
        if name == 'District':
            # Update cumulative building boundaries after degenerate faces drop.
            counts = np.cumsum(valid)
            mesh.ends = [int(counts[end-1]) for end in mesh.ends]
        vertices = tris[valid].reshape(-1,3)
        rgb = np.array(mesh.colors, dtype=np.uint32)[valid.repeat(3)]
        primitive = {}
        if name == 'Ground':
            # Share positions within one material, retaining hard edges along
            # curbs and quay walls. Three.js averages normals at shared vertices.
            _,first,indices = np.unique(np.column_stack((vertices,rgb)),axis=0,
                                        return_index=True,return_inverse=True)
            # Keep whole triangles in 48 m cells. Bounds include all three
            # vertices, including long diagonals crossing into adjacent cells.
            triangles = vertices.reshape(-1,3,3)
            cells = np.floor(triangles.mean(axis=1)[:,[0,2]] / 48).astype(int)
            _,ids,counts = np.unique(cells, axis=0, return_inverse=True, return_counts=True)
            order = np.argsort(ids.ravel(),kind='stable')
            offsets = np.cumsum(counts)-counts
            low = np.minimum.reduceat(triangles.min(axis=1)[order],offsets)
            high = np.maximum.reduceat(triangles.max(axis=1)[order],offsets)
            primitive['extras'] = dict(cells=[
                [int(n*3),*a.astype(float).round(3),*b.astype(float).round(3)]
                for n,a,b in zip(counts,low,high)])
            indices = indices.reshape(-1,3)[order].ravel()
            vertices,rgb = vertices[first],rgb[first]
            primitive['indices'] = attribute(indices.astype('<u2' if len(first)<65536 else '<u4'),'SCALAR')
        elif name == 'Cathedral':
            # Reuse vertices on each flat face. Retain the crease at a jamb
            # or roof ridge when the loader calculates the vertex normals.
            # Compare before millimetre rounding, which perturbs narrow mouldings.
            a,b,c = np.asarray(mesh.vertices).reshape(-1,3,3)[valid].transpose(1,0,2)
            normals = np.cross(b-a,c-a)
            normals /= np.maximum(np.linalg.norm(normals,axis=1)[:,None],1e-12)
            uv = mesh.uv[valid.repeat(3)]
            masonry = mesh.masonry[valid.repeat(3)]
            keys = np.column_stack((vertices,masonry,normals.round(3).repeat(3,axis=0),uv.round(4)))
            _,first,indices = np.unique(keys,axis=0,return_index=True,return_inverse=True)
            vertices,rgb = vertices[first],rgb[first]
            primitive['indices'] = attribute(indices.astype('<u2' if len(first)<65536 else '<u4'),'SCALAR')
        channels = ((rgb[:,None] >> [16,8,0]) & 255) / 255
        linear = np.where(channels < .04045, channels/12.92, ((channels+.055)/1.055)**2.4)
        colors = np.column_stack((linear, np.ones(len(linear))))
        primitive['attributes'] = dict(POSITION=attribute(vertices,'VEC3'),
                                       COLOR_0=attribute(np.rint(colors*255).astype('u1'),'VEC4'))
        if name == 'Cathedral':
            primitive['attributes']['TEXCOORD_0'] = attribute(uv[first],'VEC2')
            sky = accessibility(vertices,indices,normals[first//3])
            # Two normalised 16-bit channels, aligned to a four-byte stride.
            finish = np.column_stack((masonry[first]*257,np.rint(sky*65535)))
            primitive['attributes']['_MASONRY'] = attribute(finish.astype('<u2'),'VEC2')
        if hasattr(mesh, 'surface_ids'):
            tags = np.array([mesh.surface_ids.get(c,0) for c in rgb.tolist()], dtype='<f4')
            primitive['attributes']['_SURFACE'] = attribute(tags,'SCALAR')
        idx = len(doc['nodes'])
        doc['scenes'][0]['nodes'].append(idx)
        doc['nodes'].append(dict(name=name, mesh=idx))
        doc['meshes'].append(dict(name=name, primitives=[primitive]))
        print(name, valid.sum(), "triangles")
    doc['buffers'] = [dict(byteLength=len(binary))]
    header = json.dumps(doc, separators=(',',':')).encode()
    header += b' ' * (-len(header) % 4)
    path.write_bytes(struct.pack('<4sII', b'glTF', 2, 28+len(header)+len(binary)) +
                     struct.pack('<I4s', len(header), b'JSON') + header +
                     struct.pack('<I4s', len(binary), b'BIN\0') + binary)
