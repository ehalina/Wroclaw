"""Illustrative untextured rooflines. The survey footprint stays underneath."""
import math
from geometry import Mesh, rectangle, at

STONE = 0xECDDC9
TRIM = 0xFFF2DA
SHADE = 0x93786A
SLATE = 0x647677
ROOF = 0xAD7461


def spire(m, x, z, y, height, radius):
    m.taper(x,z,y,y+height*.09,radius*1.25,radius*.92,SLATE)
    m.taper(x,z,y+height*.09,y+height*.18,radius*.92,radius*.92,SLATE)
    m.taper(x,z,y+height*.18,y+height*.2,radius*1.03,radius*.88,SLATE)
    m.taper(x,z,y+height*.2,y+height*.95,radius*.88,.12,SLATE)
    top = y+height
    m.prism(rectangle(x,z,.22,.22),top-height*.055,top,0x966B3D)
    m.prism(rectangle(x,z,.24,1.34),top-1.13,top-.91,0x966B3D)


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
