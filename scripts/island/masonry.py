"""Oriented elevations for the cathedral. All dimensions in metres."""
import math

import shapely as geo
from shapely import Polygon, box
from geometry import polygons, radial, rectangle

# Material IDs are part of the GLB contract with www/cathedral.js.
# Keep K1's colours as the untextured fallback for every material.
WALL, ASHLAR, EDGE, PLINTH, REVEAL, DEEP, GLASS, ROOF, CAP = range(1,10)
OAK, BRASS, PLASTER, TILE, BLOCK, GOLD, RIB = range(10,17)
NEUTRAL = {
    WALL:0xD6C8B9, ASHLAR:0xE8DECE, EDGE:0xFCF4E4, PLINTH:0xAA9D91,
    REVEAL:0x867B75, DEEP:0x494345, GLASS:0x5D646D, ROOF:0x858991, CAP:0x707C80,
    OAK:0x867B75, BRASS:0xE8DECE, PLASTER:0xE8DECE, TILE:0x858991,
    BLOCK:0xE8DECE, GOLD:0xFCF4E4, RIB:0xAA9D91,
}
WEST, EAST, NORTH, SOUTH = (-1,0), (1,0), (0,-1), (0,1)


def block(m, x, z, width, length, low, high, color=WALL):
    m.prism(rectangle(x,z,width,length),low,high,color)


def hoop(m, x, z, y, radius, height, color, sides=12):
    m.prism(radial(x,z,radius,sides),y,y+height,color)


def turned(m, x, z, profile, color, sides=12, phase=0):
    for (a,r), (b,s) in zip(profile,profile[1:]):
        m.taper(x,z,a,b,r,s,color,sides,phase)


def finial(m, x, z, y, h, color=ASHLAR):
    r = h*.14
    turned(m,x,z,[(y,r),(y+h*.35,r),(y+h*.4,r*1.25),(y+h*.88,.035),
                  (y+h*.91,r*.43),(y+h,.01)],color,4,math.pi/4)


def arch(x, bottom, width, top, rise=.72, steps=4):
    """Two circular arcs, tangent to the jambs. rise=.5 is a semicircle."""
    half = width/2
    spring = top-width*rise
    radius = half*(.5+2*rise**2)
    angle = math.atan2(width*rise,radius-half)
    side = [(half-radius*(1-math.cos(angle*i/steps)),spring+radius*math.sin(angle*i/steps))
            for i in range(steps)]
    return [(x-half,bottom),(x+half,bottom),*((x+u,y) for u,y in side),
            (x,top),*((x-u,y) for u,y in reversed(side))]


class Face:
    """s runs to the viewer's right, d is positive towards the street."""
    def __init__(self, mesh, x, z, normal):
        self.m = mesh
        self.x, self.z = x,z
        self.nx, self.nz = normal

    def pt(self, s, y, d=0):
        return self.x+s*self.nz+d*self.nx, y, self.z-s*self.nx+d*self.nz

    def fill(self, shape, d, color):
        for part in polygons(shape):
            for tri in geo.constrained_delaunay_triangles(part).geoms:
                a,b,c,_ = tri.exterior.coords
                if not tri.exterior.is_ccw:
                    b,c = c,b
                self.m.tri(self.pt(*a,d),self.pt(*b,d),self.pt(*c,d),color)

    def strip(self, outside, d, inside, back, color):
        for i in range(len(outside)):
            self.m.quad(self.pt(*outside[i-1],d),self.pt(*outside[i],d),
                        self.pt(*inside[i],back),self.pt(*inside[i-1],back),color)

    def relief(self, profile, d, depth, color, closed=False):
        polygon = Polygon(profile)
        if not polygon.is_valid:
            raise ValueError(f'Invalid relief {profile}')
        if not polygon.exterior.is_ccw:
            profile = profile[::-1]
        self.fill(polygon,d,color)
        if closed:
            back = Face(self.m,self.x,self.z,(-self.nx,-self.nz))
            back.fill(Polygon([(-s,y) for s,y in profile]),depth-d,color)
        self.strip(profile,d-depth,profile,d,color)

    def bar(self, s, y, width, height, d, depth, color=ASHLAR):
        x,_,z = self.pt(s,y,d-depth/2)
        self.m.prism(rectangle(x,z,width,depth,math.atan2(-self.nx,self.nz)),y,y+height,color)

    def rim(self, s, y, r, thickness, d, color=EDGE, count=16):
        outer,inner = [list(radial(s,y,a,count).exterior.coords)[:-1] for a in (r,r-thickness)]
        self.strip(outer,d,inner,d,color)
        self.strip(inner,d,inner,d-thickness,REVEAL)

    def window(self, centre, base, width, top, lights=2, rise=.72, depth=.42):
        # The returned boundary is subtracted from the wall. The two profiles
        # and sill meet the glass behind the wall plane, also on oblique views.
        r = min(.16,width*.085)
        outer = arch(centre,base,width,top,rise)
        lip = arch(centre,base+r,width-2*r,top-r,rise)
        inner = arch(centre,base+1.6*r,width-3.2*r,top-1.6*r,rise)
        self.strip(outer,0,lip,.035,ASHLAR)
        self.strip(lip,.035,inner,-depth*.55,PLINTH)
        self.strip(inner,-depth*.55,inner,-depth,REVEAL)
        self.fill(Polygon(inner),-depth,GLASS if lights else DEEP)
        self.bar(centre,base-.12,width+.22,.15,.15,depth+.16)
        if lights:
            self.tracery(centre,base+1.6*r,width-3.2*r,top-1.6*r,lights,rise,depth)
        return Polygon(outer)

    def tracery(self, s, base, span, top, count, rise, depth):
        bar = min(span*.05,.09)
        spring = top-span*rise
        # Horizontal saddle bars lie just in front of the glazing.
        y = base+1.08
        while y<spring:
            # A thin, flush crosspiece needs only its outward face.
            self.m.quad(self.pt(s-span/2,y,.037-depth),self.pt(s+span/2,y,.037-depth),
                        self.pt(s+span/2,y+.043,.037-depth),self.pt(s-span/2,y+.043,.037-depth),DEEP)
            y += 1.08
        if count<2:
            return
        d = -depth*.61
        step = span/count
        for i in range(1,count):
            self.bar(s-span/2+i*step,base,bar,spring-base+.035,d,depth+d+.01)
        for i in range(count):
            mid = s+(i-(count-1)/2)*step
            outer = arch(mid,base,step,spring+step*.59,.59,3)
            inner = arch(mid,base,step-bar,spring+(step-bar)*.59,.59,3)
            self.relief(outer[2:]+inner[2:][::-1],d,.07,ASHLAR)
        if rise>.6:
            # Touch the lancets below and the two curved jambs above.
            radius = span*(.165 if count==2 else .216)
            y = spring+span*(.382 if count==2 else .392)
            self.rim(s,y,radius,bar*.84,d+.013,count=16)
            if count>=3:
                for i in range(4):
                    a = i*math.pi/2
                    self.rim(s+radius*.53*math.cos(a),y+radius*.53*math.sin(a),
                             radius*.438,bar*.51,d+.021,count=8)

    def wall(self, width, low, high, windows=(), color=WALL):
        cuts = [self.window(*args) for args in windows]
        self.fill(box(-width/2,low,width/2,high).difference(geo.union_all(cuts)),0,color)
