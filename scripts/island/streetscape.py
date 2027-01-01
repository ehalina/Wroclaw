"""Place the repeatable scenery on the same BDOT10k paths and NMT as the walk."""
import math
import random

import shapely as geo
from shapely import LineString, Point, box

from geometry import coords, polygons


def paths(shape, minimum):
    return [coords(line) for line in geo.get_parts(shape)
            if line.geom_type in ('LineString','LinearRing') and line.length >= minimum]


def scenery(data, island, houses, streets, foot, park, woods, water, bridges, lamps, terrain):
    # All export coordinates are local X/Z. Preserve unclipped street edges,
    # including arcs at junctions. Never cap a route at a bridge entrance.
    rng = random.Random(174)
    free = island.buffer(-.25).difference(houses.buffer(.28))
    curbs = paths(streets.buffer(.105, quad_segs=2).boundary.intersection(free), .45)
    river = max(polygons(water), key=lambda p:p.area)
    mouths = geo.union_all([g.buffer((r['SZEROKOSC'] or 3)*.5+1) for g,r in bridges])
    edge = river.buffer(.65,quad_segs=2).boundary.intersection(free.difference(mouths))
    railing = paths(edge.intersection(box(-197,-153,248,172)).simplify(.22), 3.5)
    # Low iron edging on stretches of lawn near the plaza and garden.
    # Leave breaks at paths, corners, and the entrance to the Papal Garden.
    garden = geo.union_all([box(69,-6,111,34),box(184,-69,270,-20),
                            box(-86,-54,-16,31),box(11,39,39,68)])
    lawn = park.buffer(-.42).boundary.intersection(garden.intersection(free))
    fence = paths(lawn.difference(geo.union_all([streets.buffer(.1),foot.buffer(.6)])).simplify(.25), 5)
    # Trimmed hedges follow the paths visible in the original garden views.
    # Keep viewing bays open at the three Storywalk garden stops.
    bays = geo.MultiPoint([(23,52),(13,61),(39,84)]).buffer(1.86)
    garden = box(2,40,41,83).intersection(park).difference(houses).difference(bays)
    hedges = paths(foot.buffer(.48,quad_segs=2).boundary.intersection(garden).simplify(.19), 3)
    fixtures = geo.union_all([LineString(line) for line in railing+fence+hedges])

    light, trees = [], []
    bend = Point(175,-15).buffer(1.6)  # turn onto the east bank path
    def lamp(p):
        if (free.contains(p) and not streets.contains(p) and not bend.contains(p)
                and fixtures.distance(p) > .32
                and all(math.hypot(p.x-x,p.y-z)>5.0 for x,z in light)):
            light.append([round(p.x,2),round(p.y,2)])

    for p in lamps:
        lamp(p)
    for line in railing:
        path = LineString(line)
        for t in range(7,int(path.length)-3,23):
            p = path.interpolate(t)
            q = geo.shortest_line(p,river)
            (x,z),(u,v) = q.coords
            lamp(Point(x+(x-u),z+(z-v)))
    for p in [(40,43),(10,46),(37,60),(21,73),(3,63),(68,30),(36,82)]:
        lamp(Point(p))

    # Coordinate readings give a site, not a measured tree height or species.
    # Keep vegetation off the walkways and away from doors and lanterns.
    # The walk across the botanical garden continues over unmarked grass.
    clearing = LineString([(110,-208),(190,-176),(275,-174),(320,-240),(395,-280)])
    tree_sites = (island.buffer(-1.3).difference(houses.buffer(1.7))
                  .difference(clearing.buffer(1.45))
                  .difference(streets.buffer(.45)).difference(foot.buffer(.35))
                  .difference(fixtures.buffer(.65)))
    geo.prepare(tree_sites)
    geo.prepare(park)
    geo.prepare(woods)

    def plant(p, h, street=False):
        x,z = p.x,p.y
        if not tree_sites.contains(p):
            return
        if any(math.hypot(x-a,z-b)<2.75 for a,b in light):
            return
        if any(math.hypot(x-a,z-b)<min(6,(h+k)*.28) for a,b,k,*_ in trees):
            return
        trees.append([round(x,2),round(z,2),round(h,2),int(street)])

    # Pollarded street trees in the spirit of tumski_05. The positions
    # alternate with lamps rather than obstructing the view of the towers.
    for x in [-47,-34,-22,-9,4,17,30,43]:
        z = -50.27+(x+10.92)*(.17 if x>=-11 else .26)
        for side in (-1,1):
            plant(Point(x,z+side*5.06),rng.uniform(5.6,7.1),True)
    for x,z in [(82,-.1),(95,-1),(119,-15),(138,-18),(197,-27),(211,-28)]:
        plant(Point(x,z),rng.uniform(6,8),True)
    for p,row in data('OIPR_P'):
        if row['RODZAJ']=='drzewo lub grupa drzew':
            plant(p,rng.uniform(7,11))
    for line,row in data('OIPR_L'):
        if row['RODZAJ']=='rząd drzew':
            for t in range(0,int(line.length),10):
                plant(line.interpolate(t),rng.uniform(8,11))
    for i in range(-233,425,10):
        for j in range(-355,183,10):
            p = Point(i+rng.uniform(-3,3),j+rng.uniform(-3,3))
            if not park.contains(p) or (not woods.contains(p) and rng.random()>.43):
                continue
            if 1<p.x<42 and 39<p.y<85:
                continue
            plant(p,rng.uniform(6,12))

    # Opposite bank is scenery only, outside the height grid used by the camera.
    far = []
    far_park = park.difference(island)
    for i in range(-440,445,12):
        x,z = i+2, i*.38+230
        strip = far_park.intersection(LineString([(x,z-90),(x,z+100)]))
        if strip.length>=6:
            p = strip.interpolate(.48, normalized=True)
            far.append([round(p.x,2),round(p.y,2),round(rng.uniform(8,14),2),
                        round(float(terrain.height(p.x,p.y)),2)])
    # Keep intermittent stands of reeds along the grassy parts of the ponds.
    ponds = water.difference(river)
    grassy = park.intersection(free).difference(geo.union_all([mouths,foot,streets]))
    reeds = paths(ponds.buffer(.34,quad_segs=2).boundary.intersection(grassy).simplify(.08), .7)
    print('street trees',sum(t[3] for t in trees),'all trees',len(trees),'distant',len(far),
          'lamps',len(light),'fences',len(fence),'river railings',len(railing))
    # Optional summer tubs between the permanent lindens and gas lamps.
    lindens = [[x,round(-50.27+(x+10.92)*.17+side*5.06,2),h,1]
               for x,h in [(8,6.1),(23,6.35),(34,6.24),(38.5,6.48)]
               for side in (-1,1)]
    return dict(lindens=lindens,curbs=curbs,railing=railing,fence=fence,hedges=hedges,lamps=light,
                trees=trees,far=far,reeds=reeds)
