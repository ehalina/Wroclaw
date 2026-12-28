"""CAA2. Local u follows the ridge east, v points to the south aisle."""
import math

import numpy as np

from shapely import Polygon
from geometry import Mesh, rectangle
from masonry import (Face, arch, block, finial, hoop, turned, WEST, EAST,
                     WALL, ASHLAR, PLINTH, REVEAL, DEEP, EDGE, ROOF, CAP, OAK, NEUTRAL)
from westwork import tower, porch, arcade
from chapels import chapels, drum, lantern

C, S = math.cos(.208), math.sin(.208)


def world(u, v):
    return 71.85+u*C+v*S, -28.25-u*S+v*C


def unwrap(vertices):
    """Orthonormal UV basis in metres per face, including each vault facet."""
    faces = np.asarray(vertices).reshape(-1,3,3)
    a,b,c = faces.transpose(1,0,2)
    normal = np.cross(b-a,c-a)
    normal /= np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-12)
    # Along the courses and up the slope. A flat cap uses local X instead.
    tangent = np.cross([0,1,0],normal)
    lengths = np.linalg.norm(tangent,axis=1)
    tangent[lengths<1e-7] = [1,0,0]
    tangent /= np.linalg.norm(tangent,axis=1,keepdims=True)
    basis = np.stack((tangent,np.cross(normal,tangent)),axis=2)
    return (faces @ basis).reshape(-1,2).astype('<f4')


def cathedral(model, bottom, ground):
    m = Mesh()
    def floor(u,v):
        return ground(*world(u,v))

    porch(m,bottom,floor)
    for side in (-1,1):
        tower(m,side,bottom)
        clerestory(m,side)
        aisle(m,side,bottom,floor)
    nave_roof(m)
    chapels(m,bottom)
    for u,y,v in m.vertices:
        x,z = world(u,v)
        model.vertices.append((x,y,z))
    model.uv = unwrap(m.vertices)
    model.masonry = np.asarray(m.colors,dtype='<f4')
    model.colors.extend(NEUTRAL[kind] for kind in m.colors)
    # Include the porch projections omitted in the cadastral footprint.
    return [rectangle(*world(u,v),w,d,-.208) for u,v,w,d in
            [(4,0,12.6,26),(29.7,-14.24,10.55,4.86),(31.3,13.3,4.55,2.95),
             (43.17,-16.4,2.5,2.1),(81,19,7.63,5.75)]]


def nave_roof(m):
    # Both gables and the two whole slopes, including the valleys hidden
    # between the bell towers. The narrower ridge at the east is separate.
    for side in (-1,1):
        a,b = (1.92,70.63) if side<0 else (70.63,1.92)
        m.quad((a,31.72,0),(b,31.72,0),(b,23.05,side*5.96),(a,23.05,side*5.96),ROOF)
        block(m,36.3,side*5.67,68.79,.58,22.69,23.09,ASHLAR)
        for u in (17.8,25.3,34.2,45.4,55.25,63.4):
            block(m,u,4.61*side,1.16,1.13,24.3,24.97,CAP)
            block(m,u,4.61*side,1.37,1.37,24.97,25.08,PLINTH)
            block(m,u,5.19*side,.81,.04,24.39,24.85,DEEP)
    block(m,36.28,0,68.85,.21,31.53,31.79,CAP)
    gable = Face(m,70.6,0,EAST)
    gable.wall(11.45,9.3,23.06,[(0,13.6,5.03,22.2,4)])
    gable.relief([(-5.96,23.04),(5.96,23.04),(0,31.77)],.04,.36,WALL)
    gable.fill(Polygon(arch(0,23.73,2.4,28.27)),.07,REVEAL)
    gable.bar(0,23.73,.11,3.54,.18,.16)


def clerestory(m, side):
    # Five western bays, a single broad opening over the crossing and
    # narrower choir lights. Their spring lines clear the aisle roofs.
    ribs = [10.26,14.74,19.41,24.17,28.91,33.66,42.98,47.68,52.46,57.25,62.01,66.84]
    f = Face(m,36.3,side*5.54,(0,side))
    windows = []
    for i,(left,right) in enumerate(zip(ribs, ribs[1:]+[70.1])):
        x = side*((left+right)/2-36.3)
        if i==5:
            windows.append((x,12.75,6.12,21.64,1,.61))
            for j in range(-2,3):
                f.bar(x+j,12.85,.057,7.77-abs(j)*.67,-.29,.15,REVEAL)
        elif i<5:
            windows.append((x,16.35 if side<0 else 13.45,2.79,21.21,2,.63))
        else:
            windows.append((x,12.83,1.91,20.78,2))
    f.wall(68.62,5.8,22.84,windows)
    f.bar(0,22.39,68.6,.15,.23,.26,EDGE)
    for i,x in enumerate(ribs[1:]):
        if i<5 and side<0:
            continue
        long = i<5
        end = 13.48 if long else 11.83
        high = 19.63 if long else 16.65
        low = 12.02 if long else 10.02
        # The lower edges of the western flyers are arched in profile.
        section = Face(m,x-.44,0,WEST)
        profile = [(side*5.47,high),(side*end,low),(side*end,low-1.6),
                   (side*10.54,low-.78),(side*9.1,low+.4),(side*7.52,low+2.25),
                   (side*6.58,high-1.17),(side*5.47,high-1.17)]
        section.relief(profile,0,.88,WALL,closed=True)
        section.relief([(side*5.47,high-.04),(side*end,low-.04),
                        (side*end,low+.17),(side*5.47,high+.17)],.073,1.026,CAP,closed=True)
        if long:
            block(m,x,side*12.69,1.19,1.53,6.8,low,WALL)
            finial(m,x,side*12.65,low,1.6)


def lean(m, a, b, side, near, far, high, low):
    roof = rectangle((a+b)/2,side*(far+near)/2,b-a,far-near)
    def slope(x,z):
        return low+(high-low)*(far-abs(z))/(far-near)
    m.prism(roof,lambda x,z:slope(x,z)-.2,slope,CAP)
    for x,n in ((a,WEST),(b,EAST)):
        f = Face(m,x,0,n)
        f.fill(Polygon([(side*-n[0]*near,low),(side*-n[0]*far,low),
                        (side*-n[0]*near,high)]),-.07,WALL)


def side_door(f, s, floor, width, top, depth, blank=False):
    opening = arch(s,floor,width,top)
    inset = arch(s,floor,width-.37,top-.24)
    f.strip(opening,0,inset,-.08,ASHLAR)
    f.strip(inset,-.08,inset,-depth,PLINTH)
    if blank:
        f.fill(Polygon(inset),-depth,WALL)
    else:
        door = arch(s,floor+.09,width*.66,top-1.22)
        panel = arch(s,floor+.09,width*.49,top-1.51)
        f.fill(Polygon(inset).difference(Polygon(door)),-depth,WALL)
        f.strip(door,-depth,panel,-depth-.29,ASHLAR)
        f.fill(Polygon(panel),-depth-.29,DEEP)
        f.bar(s,floor+.09,.07,2.6,-depth-.23,.06,PLINTH)
        f.bar(s,floor+2.67,width*.48,.12,-depth-.22,.08,REVEAL)
        for i in (-1,1):
            f.bar(s+width*.117*i,floor+.28,width*.19,2.19,-depth-.26,.05,OAK)
        for i in (-1,0,1):
            f.rim(s+i*.45,floor+3.09,.24,.055,-depth-.23,REVEAL,10)
    f.bar(s,floor-.34,width+.24,.34,.39,depth+.53,PLINTH)
    f.bar(s,floor,width,.092,.19,depth+.33)
    return Polygon(opening)


def aisle(m, side, bottom, floor):
    # The north porch has two vaulted bays, the south one a single door.
    north = side<0
    start,edge = (24.4,35.) if north else (29.13,33.5)
    distance = 16.02 if north else 14.51
    mid = (start+edge)/2
    f = Face(m,mid,side*distance,(0,side))
    entries = (-2.47,2.47) if north else (0,)
    h = floor(mid,side*distance)
    holes = [side_door(f,s,floor(mid+side*s,side*distance)+.055,3.7 if north else 3.28,5.65,2.86,north and s<0)
             for s in entries]
    if north:
        for s in entries:
            holes.append(f.window(s,6.75,1.94,10.72,2))
            for sign in (-1,1):
                f.fill(Polygon(arch(s+sign*1.52,6.76,.86,10.69)),.023,ASHLAR)
        arcade(f,edge-start,11.31,18,.05)
        f.bar(0,h,.73,12.98-h,.54,.74,ASHLAR)
        f.bar(0,h+.5,.4,10.21-h,.72,.23,EDGE)
        lantern(m,mid,-16.43,12.11,.66,3.71)
    else:
        f.bar(-1.88,bottom,.46,7.5-bottom,.16,.54,ASHLAR)
        f.bar(1.88,bottom,.46,7.5-bottom,.16,.54,ASHLAR)
    top = 11.56 if north else 7.01
    shape = rectangle(0,(bottom+top)/2,edge-start,top-bottom)
    for cut in holes:
        shape = shape.difference(cut)
    f.fill(shape,0,WALL)
    for x,n in ((start,WEST),(edge,EAST)):
        Face(m,x,side*(distance+5.25)/2,n).wall(distance-5.25,bottom,top)
    lean(m,start,edge,side,5.33,distance+.07,17 if north else 12.68,top+.08)

    # Aisle roof and windows either side of the door.
    stop = 70.7 if north else 56.37
    for a,b,outer,centres,low,high in [
        (9.5,start,12.38,[12.19,17.1,21.86,26.61] if not north else [],8.01,16.94 if north else 12.7),
        (edge,stop,15.99,([36.95,41.02,45.14,49.19,53.42,57.52,61.78,65.83]
                          if north else [36.28,41.82,47.35,53.05]),6.54,12.65)]:
        centre = (a+b)/2
        face = Face(m,centre,side*outer,(0,side))
        windows = [(side*(x-centre),1.52,2.64 if north else 2.85,low-.48,
                    3 if x<45 else 2) for x in centres]
        face.wall(b-a,bottom,low,windows)
        face.bar(0,bottom,b-a,1.04-bottom,.096,.17,PLINTH)
        face.bar(0,1.03,b-a,.16,.16,.23)
        face.bar(0,low-.22,b-a,.22,.21,.31)
        lean(m,a,b,side,5.36,outer+.21,high,low+.12)
        for x,n in ((a,WEST),(b,EAST)):
            Face(m,x,side*(outer+5.22)/2,n).wall(outer-5.22,bottom,low)
    if not north:
        lean(m,55.98,70.3,side,5.37,12.15,12.65,8.78)
        block(m,62.98,8.62,14.22,6.53,bottom,8.83)
        for x in (14.74,19.41,24.17):
            block(m,x,13.08,1.49,2.24,bottom,7.03)
            block(m,x,13.08,1.64,2.45,6.96,7.15,ASHLAR)
        drum(m,26.3,13.1,2.76,bottom,7.38,8,[(0,2.21,1.38,5.36,1,.5)],ASHLAR)
        turned(m,26.3,13.1,[(7.35,2.91),(7.7,2.22),(8.64,1.4)],CAP)
        lantern(m,26.3,13.1,8.52,1.17,4.63)
    else:
        # Projecting stone canopy on the north walk.
        for x in (42.12,44.22):
            hoop(m,x,-17.2,bottom,.14,3.9-bottom,ASHLAR,8)
            hoop(m,x,-17.2,3.81,.24,.25,EDGE,8)
        block(m,43.17,-16.55,2.56,1.85,4,4.21,ASHLAR)
        m.taper(43.17,-16.52,4.21,5.51,1.73,.04,ROOF,4,math.pi/4)
