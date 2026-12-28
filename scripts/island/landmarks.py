"""Illustrative untextured rooflines. The survey footprint stays underneath."""
import math
from shapely import Polygon
from geometry import Mesh, rectangle, radial, at

STONE = 0xECDDC9
TRIM = 0xFFF2DA
SHADE = 0x93786A
SLATE = 0x647677
ROOF = 0xAD7461
RECESS = 0x584B47


def lancet(mesh, plane, centre, base, width, height, color):
    # A pointed reveal on the west face of the untextured model.
    w = width/2
    spring = base + height - width*.75
    profile = [(-w,base), (-w,spring), (-.8*w,spring+.6*w), (0,base+height),
               (.8*w,spring+.6*w), (w,spring), (w,base)]
    for i in range(1,len(profile)-1):
        a,b,c = (profile[j] for j in (0,i,i+1))
        mesh.tri((plane,a[1],centre+a[0]),(plane,c[1],centre+c[0]),
                 (plane,b[1],centre+b[0]),color)


def spire(m, x, z, y, height, radius):
    m.taper(x,z,y,y+height*.09,radius*1.25,radius*.92,SLATE)
    m.taper(x,z,y+height*.09,y+height*.18,radius*.92,radius*.92,SLATE)
    m.taper(x,z,y+height*.18,y+height*.2,radius*1.03,radius*.88,SLATE)
    m.taper(x,z,y+height*.2,y+height*.95,radius*.88,.12,SLATE)
    top = y+height
    m.prism(rectangle(x,z,.22,.22),top-height*.055,top,0x966B3D)
    m.prism(rectangle(x,z,.24,1.34),top-1.13,top-.91,0x966B3D)


def cathedral(model, base, bottom):
    model.prism(base,bottom,12.5,STONE,ROOF)
    m = Mesh()
    # Local x points towards the choir. The origin is at the western entrance.
    m.ridge(rectangle(39,0,72,13),29,12,STONE,ROOF,bottom)
    for sign in (-1,1):
        z = sign*8.46
        x = 4.65
        m.prism(rectangle(x,z,9.3,8.35),bottom,56.5,0xE2CAB6)
        for level in (1,13,26,38,53,55.8):
            m.prism(rectangle(x,z,9.85,8.92),level,level+.52,TRIM)
        for dz in (-3.82,3.82):
            m.prism(rectangle(.02,z+dz,1.04,.8),bottom,54,STONE)
            for dx in (-4.2,4.2):
                m.prism(rectangle(x+dx,z+dz,1.18,1.18),55,60,TRIM)
                m.taper(x+dx,z+dz,60,66,1.12,.01,SLATE,4,math.pi/4)
        for low, h in ((4,7),(15,9),(28,8),(40,11)):
            for offset in (-1.35,1.35):
                lancet(m,-.06,z+offset,low,2.1,h,SHADE)
                lancet(m,-.11,z+offset,low+.4,1.56,h-1,RECESS)
        spire(m,x,z,56.48,39,4.55)
        # Repeated supports along the nave.
        for u in range(14,70,7):
            m.prism(rectangle(u,sign*6.65,1.05,1.1),11,29.3,TRIM)
            m.prism(rectangle(u,sign*10,1.2,2),11,16.5,STONE)
            m.quad((u,23,sign*6.5),(u,22,sign*6.5),(u,14,sign*10),(u,15,sign*10),STONE)
        m.ridge(rectangle(36,sign*9,55,7),12,4,STONE,ROOF,bottom)
        for u in (62,76):
            m.prism(radial(u,sign*11.3,4.2,12),11,17,STONE)
            m.taper(u,sign*11.3,17,21.5,4.5,1.2,SLATE,12)
            m.taper(u,sign*11.3,21.5,24,1.25,.04,SLATE)
    # The portal and gable have depth even in the blockout.
    m.prism(rectangle(1.7,0,3.45,8.8),bottom,32,STONE)
    for i in range(4):
        lancet(m,-.12-i*.05,0,14+i*.4,7-i*.72,15-i, [TRIM,SHADE,TRIM,RECESS][i])
    for offset in (-1.3,0,1.3):
        m.prism(rectangle(-.39,offset,.21,.23),15,25-abs(offset),TRIM)
    for i in range(5):
        edge = 3.93-i*.39
        depth = 1.65-i*.27
        for sign in (-1,1):
            m.prism(rectangle(-depth/2,sign*edge,depth,.46),bottom,6.1,TRIM)
        for sign in (-1,1):
            m.quad((-depth,6,sign*(edge-.23)),(-depth,11-i*.55,0),
                   (-depth,11.56-i*.55,0),(-depth,6,sign*(edge+.23)),TRIM)
    lancet(m,-.14,0,.03,7.86,11.5,SHADE)
    lancet(m,-.17,0,.03,4.27,8.2,RECESS)
    for side in (-1,1):
        m.prism(rectangle(-.53,side*4.12,1,1),bottom,12,STONE)
        m.taper(-.53,side*4.12,12,17,.91,.01,STONE,4,math.pi/4)
    for y in (12,30,32):
        m.prism(rectangle(0,0,1.15,9.2),y,y+.28,TRIM)
    c, s = math.cos(-.20), math.sin(-.20)
    model.vertices.extend((72+x*c-z*s,y,-28.5+x*s+z*c) for x,y,z in m.vertices)
    model.colors.extend(m.colors)


def holy_cross(m, base, bottom):
    m.prism(base,bottom,22,STONE,ROOF)
    m.ridge(rectangle(-56,-127,58,14,.12),26,14,STONE,ROOF,bottom)
    m.ridge(rectangle(-59,-127,14,36,.12),26,14,STONE,ROOF,bottom)
    for x,z,h in [(-64,-115,40),(-62,-139,28)]:
        m.prism(rectangle(x,z,7,7,.12),bottom,h,STONE)
        m.prism(rectangle(x,z,7.5,7.5,.12),h-1,h,TRIM)
        if h == 40:
            spire(m,x,z,h,27,3.9)
        else:
            m.taper(x,z,h,h+6,5.25,.01,SLATE,4,.12+math.pi/4)


def bridge(group, line, width, tumski, terrain):
    mesh = Mesh()
    deck = line.buffer(width/2,cap_style='flat')
    paving = 0xCCB7A2
    group.surface_ids = {paving:1}
    mesh.prism(deck,-.22 if width<=2 else -.65,.03,0x786D69,paving)
    a, b = line.coords[0][:2],line.coords[-1][:2]
    length = math.dist(a,b)
    angle = math.atan2(b[1]-a[1],b[0]-a[0])
    c,s = math.cos(angle),math.sin(angle)
    color = 0x416965 if tumski else 0x8B8580
    for side in (-1,1):
        def pt(u):
            return a[0]+u*c-side*width*.46*s, a[1]+u*s+side*width*.46*c
        # Follow the zigzag footbridge in the garden as well as straight spans.
        rail = line.offset_curve(side*width*.46,join_style='mitre')
        mesh.prism(rail.buffer(.105,cap_style='flat',join_style='mitre'),.03,1.1,color)
        if not tumski:
            continue
        for span in (0,1):
            previous = None
            for i in range(11):
                u = length/2*(span+i/10)
                h = 2+3.1*math.sin(math.pi*i/10)
                p = pt(u)
                mesh.prism(rectangle(*p,.24,.31,angle),0,h,color)
                if previous:
                    last, y = previous
                    mesh.quad(at(last,y),at(p,h),at(p,h-.33),at(last,y-.33),color)
                previous = p,h
    # NMT measures the river here. Interpolate the deck between the two banks.
    start,end = terrain.height(*a),terrain.height(*b)
    def level(x,z):
        return start + (end-start)*((x-a[0])*c + (z-a[1])*s)/length
    group.vertices.extend((x,level(x,z)+y,z) for x,y,z in mesh.vertices)
    group.colors.extend(mesh.colors)
    pier = rectangle(*line.interpolate(.5, normalized=True).coords[0][:2],1.6,width,angle)
    group.prism(pier,-7,lambda x,z:level(x,z)-.1,SHADE)
