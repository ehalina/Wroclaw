"""Rebuild the offline map and GLB from the two fixed GUGiK releases."""
from pathlib import Path
import hashlib
import json
import math
import random
import re
import sqlite3
import struct
import sys
import zipfile

import shapely as geo
from shapely import affinity, box, Point, LineString, Polygon
from geometry import Mesh, export, polygons, rings, coords, rectangle, radial
from landmarks import cathedral, holy_cross, bridge, STONE, SLATE, ROOF

ROOT = Path(__file__).resolve().parents[2]
DATA = Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'artifacts/tumski-3d/4.2.4/raw'
OUTPUT = ROOT/'www'
E,N = 363200,362600
EXTENT = (-490,-560,640,490)
SCENE = box(*EXTENT)
# The Odra is the western and southern edge. Close the other sides just
# inside Bema, Sienkiewicza and Wyszyńskiego, excluding Most Pokoju.
DISTRICT = Polygon([(-307,-228),(-221,-282),(-185,-356),(-1,-361),
                    (133,-349),(304,-315),(430,-295),(409,-146),(361,-112),
                    (299,193),(285,211),(-180,93)])
TILE = '0264_M-33-35-c-a-3-2.gml'


def archive(file, checksum):
    path = DATA / file
    if hashlib.sha256(path.read_bytes()).hexdigest() != checksum:
        raise ValueError(f'Unexpected edition of {file}. Check the data register before importing.')
    return zipfile.ZipFile(path)


def features(source, layer):
    # Read a known GeoPackage in memory. Skip its header and envelope before WKB.
    name = f'PL.PZGiK.337.BDOT10k.0264__OT_{layer}.gpkg'
    db = sqlite3.connect(':memory:')
    db.deserialize(source.read(name))
    db.execute('PRAGMA trusted_schema = OFF')
    db.row_factory = sqlite3.Row
    table,column = db.execute('SELECT table_name,column_name FROM gpkg_geometry_columns').fetchone()
    for row in db.execute('SELECT * FROM "' + table.replace('"','""') + '"'):
        data = row[column]
        code = (data[3] >> 1) & 7
        offset = 8 + (0,32,48,48,64)[code]
        if code:
            x1,x2,y1,y2 = struct.unpack_from('<dddd',data,8)
            if x1>E+EXTENT[2] or x2<E+EXTENT[0] or y1>N-EXTENT[1] or y2<N-EXTENT[3]:
                continue
        p = affinity.affine_transform(geo.force_2d(geo.from_wkb(data[offset:])),[1,0,0,-1,-E,N])
        if not SCENE.intersects(p):
            continue
        yield p if p.is_valid else geo.make_valid(p), row
    db.close()


def heights(source):
    text = source.read(TILE).decode()
    pattern = r'<bldg:Building gml:id="ID-0264-([^"]+)">.*?<bldg:measuredHeight[^>]*>([\d.]+)<'
    return {key:float(h) for key,h in re.findall(pattern,text,re.S)}


def outlines(shape, tolerance):
    return [[coords(ring) for ring in rings(p)] for p in polygons(shape.simplify(tolerance))]


def volume(mesh, p, h, wall, roof, nearby):
    rect = p.minimum_rotated_rectangle.exterior.coords
    span = min(math.dist(rect[i],rect[i+1]) for i in (0,1))
    rise = min(5.5,span*.29,h*.31)
    if span < 3 or h < 4:
        mesh.prism(p,0,h,wall,roof)
    else:
        mesh.ridge(p,h-.4*rise,rise,wall,roof)
    if nearby:
        lip = p.buffer(.12,join_style='mitre',mitre_limit=1.6).simplify(.22)
        mesh.prism(lip,-.06,.53,0xC0AD99,0xE2D2BB)
        mesh.prism(lip,h-.4*rise-.32,h-.4*rise,0xF9EED6)
        if h >= 6:
            openings(mesh,p,h-.4*rise)


def openings(mesh,p,h):
    # Simple modelling marks for scale. No textures or site-specific facade details.
    floors = min(5,max(1,round(h/3.65)))
    step = h/floors
    for a,b in zip(p.exterior.coords,p.exterior.coords[1:]):
        length = math.dist(a,b)
        if length<5:
            continue
        x,z = (b[0]-a[0])/length,(b[1]-a[1])/length
        count = int(length/3.45)
        def corner(u,v,d):
            return (a[0]+x*u+z*d,v,a[1]+z*u-x*d)
        def panel(u,v,w,t,offset,color):
            mesh.quad(corner(u-w,v,offset),corner(u-w,v+t,offset),
                      corner(u+w,v+t,offset),corner(u+w,v,offset),color)
        for i in range(count):
            u = (i+.5)*length/count
            for floor in range(floors):
                door = floor==0 and count>=4 and i==count//2
                v = floor*step+(.0 if door else step*.3)
                w = 1.03 if door else .59
                t = step*(.79 if door else .47)
                panel(u,v,w,t,.16 if door else .046,0x786656 if door else 0xA69B90)
                panel(u,v-.12,w+.21,.13,.057,0xFAECDC)
                if door:
                    panel(u,t,1.35,.2,.17,0xFFF0D5)
                else:
                    panel(u,v,.035,t,.054,0xE2D4BB)


def houses(source, levels, island):
    district, distant, church = Mesh(), Mesh(), Mesh()
    blocks, fences, other = [],[],[]
    rng = random.Random(26)
    missing = 0
    for shape,row in features(source,'BUBD_A'):
        ident = row['LOKALNYID']
        h = levels.get(ident)
        if not h:
            missing += 1
            h = max(3, (row['LICZBAKONDYGNACJI'] or 2) * 3.4)
        near = island.intersects(shape)
        for p in polygons(shape.simplify(.18 if near else .8)):
            if p.area<5:
                continue
            if near:
                blocks.append([ident, h, [coords(ring) for ring in rings(p)]])
                fences.append(p)
            else:
                other.extend(outlines(p,1.3))
            key = ident[9:13] if ident.startswith('2881C5D6-') else None
            if key=='CAA2':
                cathedral(church,p)
                # The western portal projects beyond the surveyed base.
                fences.append(rectangle(75,-29.1,10.5,26,-.20))
            elif key=='C9F4':
                holy_cross(district,p)
                fences.extend([rectangle(-56,-127,58,14,.12),rectangle(-59,-127,14,36,.12)])
            else:
                wall = rng.choice([0xF1E6CF,0xECD8BE,0xEDDECE,0xDFD6C9,0xE8D5BD,0xF5E9D7])
                roof = rng.choice([0xC28C76,0xB98975,0xA88F81,0xC19980,0x928782])
                volume(district if near else distant,p,h,wall,roof,near)
                if key=='CB4F':
                    district.ridge(rectangle(132,-80.6,12.2,12,.068),10,6,STONE,ROOF)
                    district.taper(132,-80,15,20,1.05,.02,SLATE)
                if key=='D5E3':
                    distant.ridge(rectangle(-257,-96,63,20,.55),26,14,STONE,ROOF)
                    distant.prism(rectangle(-279,-114,10,10,.55),0,44,STONE,SLATE)
    print(len(blocks),'district buildings,',len(other),'background,',missing,'fallback heights')
    return dict(Cathedral=church,District=district,Beyond=distant),blocks,other,geo.union_all(fences)


def avenues(source):
    surfaces, walks, lines, lamps = [], [], [], []
    for layer in ['SKJZ_L','SKRP_L']:
        for line,row in features(source,layer):
            road = layer=='SKJZ_L'
            w = (row['SZEROKOSCNAWIERZCHNI'] if road else row['SZEROKOSC']) or 2
            route = line.simplify(.24)
            lines.append([round(w,1),coords(route)])
            (surfaces if road else walks).append(route.buffer(w/2,quad_segs=3))
            if row['ULICANAZWA1'] in ['Katedralna','Katedralny','Idziego','Kościelny']:
                for side in (-1,1):
                    edge = route.offset_curve(side*(w/2+.92))
                    for i in range(6 if side<0 else 13, int(edge.length)-2,18):
                        lamps.append(edge.interpolate(i))
    streets = geo.union_all(surfaces).simplify(.13)
    foot = geo.union_all(walks).simplify(.17)
    return streets, foot, lines, lamps


def ground(source, land, streets, foot):
    m = Mesh()
    green = [geo.union_all([p for p,d in features(source,name)]).intersection(land)
             for name in ['PTTR_A','PTLZ_A']]
    park = geo.union_all(green).simplify(.26)
    # Adjacent surfaces share a level. No z-fighting when viewed along a road.
    remaining = land
    for shape, color in [(streets,0xBEAEA1),(streets.buffer(.18,quad_segs=2),0xE8D9C1),
                         (foot,0xDBCCAF),(park,0xB9BF89)]:
        m.surface(remaining.intersection(shape),0,color)
        remaining = remaining.difference(shape)
    m.surface(remaining,0,0xDFD1BC)
    m.sides(land,-2.05,0,0xA38A77)
    return m,park,green[1]


def accents(island, houses, streets, foot, park, woods, lamps):
    m = Mesh()
    free = island.buffer(-1).difference(houses.buffer(1))
    iron = 0x4D5451
    for p in lamps:
        if not free.contains(p):
            continue
        x,z = p.x,p.y
        m.prism(radial(x,z,.17,6),0,.41,iron)
        m.taper(x,z,.41,3.43,.094,.052,iron,6)
        m.taper(x,z,3.43,3.57,.08,.28,iron,4)
        m.taper(x,z,3.57,4.11,.22,.33,0xF9DF9F,4)
        m.taper(x,z,4.11,4.4,.4,.01,iron,4)
    # The planting is illustrative. Keep paths and the cathedral sightline open.
    sites = free.intersection(park).difference(streets.buffer(3)).difference(foot.buffer(1.7))
    sites = sites.difference(box(45,-77,195,17))
    rng = random.Random(77)
    geo.prepare(sites)
    geo.prepare(woods)
    for i in range(-210,430,10):
        for j in range(-350,186,10):
            x,z = i+rng.uniform(-3,3),j+rng.uniform(-3,3)
            if not geo.contains_xy(sites,x,z):
                continue
            if not geo.contains_xy(woods,x,z) and rng.random()>.35:
                continue
            h = rng.uniform(5.7,12)
            r = rng.uniform(1.45,3.8)
            tone = rng.choice([0x99A274,0xB9B480,0xA5AD79,0x859981,0xA0AA87])
            m.taper(x,z,0,h*.54,.17,.1,0x7F6B58,5)
            m.taper(x,z,h*.32,h*.57,.1,r,tone,6)
            m.taper(x,z,h*.57,h*.87,r,r*.75,tone,6)
            m.taper(x,z,h*.87,h,r*.75,.002,tone,6)
    far_park = park.difference(island)
    for i in range(-440,445,13):
        x,z = i+2, i*.38+230
        strip = far_park.intersection(LineString([(x,z-90),(x,z+100)]))
        if strip.length<6:
            continue
        tree = strip.interpolate(.48,normalized=True)
        h = rng.uniform(8,15)
        m.taper(tree.x,tree.y,0,h*.6,.24,.14,0x645344,5)
        m.taper(tree.x,tree.y,h*.26,h*.67,.22,4.2,0x85956F,6)
        m.taper(tree.x,tree.y,h*.67,h,4.2,.01,0x95A879,6)
    return m


def build(b1, b3):
    water = geo.union_all([p.intersection(SCENE) for p,d in features(b3,'PTWP_A')]).simplify(.28)
    land = SCENE.difference(water)
    island = max(polygons(DISTRICT.intersection(land)),key=lambda p:p.area)
    streets,foot,lines,lamps = avenues(b3)
    meshes, blocks, other, buildings = houses(b3,heights(b1),island)
    meshes['Ground'],park,woods = ground(b3,land,streets,foot)
    meshes['Gardens'] = accents(island,buildings,streets,foot,park,woods,lamps)
    meshes['Bridges'] = Mesh()
    for line,row in features(b3,'BUIN_L'):
        bridge(meshes['Bridges'],line,row['SZEROKOSC'] or 3,row['NAZWA']=='Most Tumski')
    # One straight vertical barrier per segment. Ignore small architectural recesses.
    limits = island.difference(buildings)
    connected = next(p for p in polygons(limits) if p.contains(Point(0,-48)))
    barriers = [coords(r) for r in rings(connected.simplify(.42))]
    print('play area',round(connected.area),'m²,',sum(len(r)-1 for r in barriers),'barriers')
    data = dict(origin=[E,N],boundary=outlines(island,.3)[0], barriers=barriers, buildings=blocks,
                background=other, water=outlines(water,.75), park=outlines(park,.95), streets=lines)
    export(OUTPUT/'island.glb',meshes)
    (OUTPUT/'island.json').write_text(json.dumps(data,separators=(',',':'))+'\n')


if __name__ == '__main__':
    with archive('B1.zip','bf10f465db73f91decff301b4dc882a53c36487f840705345773bcd093b5ee79') as b1, \
         archive('0264_GPKG.zip','1ac6e6987b939d384ddff0361eadb26217434dcf9b7de59fab3975297ad40360') as b3:
        build(b1,b3)
