"""West towers, entrance gallery and porch of CAA2."""
import math

from shapely import Polygon, box
from geometry import radial, rectangle
from masonry import (Face, arch, block, finial, hoop, turned, WEST, NORTH, SOUTH, EAST,
                     WALL, ASHLAR, PLINTH, REVEAL, DEEP, EDGE, CAP, OAK, BRASS, BLOCK, GOLD, RIB)


def spire(m, x, z, peak):
    # L1 resolves the taper, the open gallery, the ball and the cross bar.
    phase = math.pi/8
    turned(m,x,z,[(57,2.95),(58.4,2.67),(64,1.9),(64.15,2.01),(64.28,1.83)],CAP,8,phase)
    hoop(m,x,z,64.22,1.82,.095,REVEAL,8)
    hoop(m,x,z,64.16,.94,2.38,DEEP,8)
    for i in range(8):
        a = phase+i*math.pi/4
        hoop(m,x+1.79*math.cos(a),z+1.79*math.sin(a),64.22,.13,2.27,ASHLAR,5)
    hoop(m,x,z,66.38,1.84,.12,DEEP,8)
    turned(m,x,z,[(66.43,2.14),(66.68,1.85),(67.4,1.68),(90.16,.095)],CAP,8,phase)
    turned(m,x,z,[(90.1,.09),(90.45,.56),(91,.74),(91.48,.57),(91.8,.08)],CAP)
    block(m,x,z,.105,.105,91.74,peak,RIB)
    block(m,x,z,.12,1.83,peak-.99,peak-.86,RIB)


def arcade(face, span, low, count, d):
    step = span/count
    face.bar(0,low,span,.13,d+.06,.4)
    face.bar(0,low+1.03,span,.15,d+.06,.4,EDGE)
    for i in range(count):
        u = (i+.5)*step-span/2
        face.bar(u-step/2,low+.13,.105,.91,d,.19)
        a = arch(u,low+.68,step,low+1.06,.5,3)
        b = arch(u,low+.68,step-.12,low+.99,.5,3)
        face.fill(Polygon(a[2:]+b[2:][::-1]),d,EDGE)


def tower(m, side, bottom):
    x,z,peak = (5.24,-8.12,94.65) if side<0 else (5.04,8.43,94.81)
    width = 9.16
    levels = [(1.7,5.9,3.35),(7.7,12.75,3.2),(14.6,20.05,2.7),(21.64,27.23,2.6),
              (28.8,35.04,2.9),(38.13,43.9,2.65),(47.62,53.42,2.82)]
    for normal in (WEST,EAST,NORTH,SOUTH):
        nx,nz = normal
        f = Face(m,x+nx*width/2,z+nz*width/2,normal)
        start = 0 if nx<0 or nz==side else 4
        windows = []
        for i,(base,top,w) in enumerate(levels):
            if i>=start:
                lights = 3 if i==0 else 0 if i==1 else 1 if nx==1 or (i==6 and side>0) else 2
                windows.append((0,base,w if nx<0 else 2.3,top,lights))
        f.wall(width,bottom,56.9,windows)
        if nx<0:
            f.fill(Polygon(arch(0,8,1.12,12.21)), -.36,PLINTH)
            f.fill(Polygon(arch(0,8.1,.69,11.67)), -.29,DEEP)
            for s in (-1,1):
                f.bar(1.75*s,14.4,.18,4.4,.2,.3)
                f.bar(1.75*s,37.75,.18,5.1,.2,.3)
            for y in (18.7,42.7):
                f.relief([(-1.9,y),(0,y+2.55),(1.9,y),(1.56,y),(0,y+2.11),(-1.56,y)],.23,.27,EDGE)
        arcade(f,width,56.89,12,0)
    for i,y in enumerate((.76,6.65,13.97,21.1,28.16,37.1,46.24,56.45)):
        span = width+(.58 if i in (0,7) else .3)
        block(m,x,z,span,span,y,y+.21,ASHLAR)
    block(m,x,z,width+.72,width+.72,56.67,56.95,EDGE)
    # Pairs of stepped piers wrap each corner. The two opposing faces
    # towards the nave only become visible above the central gable.
    for normal in (WEST,EAST,(0,side),(0,-side)):
        nx,nz = normal
        for sign in (-1,1):
            f = Face(m,x+nx*width/2+sign*nz*3.48,z+nz*width/2-sign*nx*3.48,normal)
            low = bottom if nx==-1 or nz==side else 32
            if low<0:
                for i,(a,b) in enumerate(zip((bottom,6.75,14.1,21.26,28.25),(6.75,14.1,21.26,28.25,36))):
                    w,depth = 2.08-.11*i,2.54-.24*i
                    f.bar(0,a,w,b-a,depth,depth+.2,BLOCK if i==0 else WALL)
                    f.bar(0,b-.13,w+.22,.21,depth+.15,depth+.39,EDGE)
                    if i:
                        frame = arch(0,a+.14,w-.28,b-.35)
                        f.fill(Polygon(frame),depth+.018,PLINTH)
                        f.fill(Polygon(arch(0,a+.14,w-.5,b-.58)),depth+.043,WALL)
            f.bar(0,36 if low<0 else low,1.35,20.5 if low<0 else 24.5,.87,1.04)
            for y in (36.2,45.68):
                f.bar(0,y,1.48,.29,1,1.1,EDGE)
                f.relief([(-.72,y+.29),(.72,y+.29),(0,y+2.14)],1,.21,EDGE)
                f.bar(0,y+.34,.4,6.8,1.08,.32,ASHLAR)
                px,_,pz = f.pt(0,0,.91)
                finial(m,px,pz,y+7,2.5)
            if low<0:
                for s in (-1,1):
                    f.bar(.56*s,28.27,.14,4.6,1.76,.36)
                f.relief([(-.77,32.85),(.77,32.85),(0,34.65)],1.86,.52,EDGE)
    for dx in (-4.46,4.46):
        for dz in (-4.46,4.46):
            finial(m,x+dx,z+dz,56.9,3.9)
    spire(m,x,z,peak)


def dial(f):
    y = 29.31
    f.fill(radial(0,y,1.53,32),.12,DEEP)
    f.rim(0,y,1.59,.115,.22,GOLD,count=32)
    f.rim(0,y,1.17,.04,.18,GOLD,count=32)
    for i in range(12):
        a = math.tau*i/12
        f.fill(rectangle(1.32*math.cos(a),y+1.32*math.sin(a),.25,.075,a),.17,BRASS)
    for length,a in ((.89,2.85),(1.28,1.28)):
        f.relief(list(rectangle(length*.44*math.cos(a),y+length*.44*math.sin(a),
                                length,.087,a).exterior.coords)[:-1],.25,.085,GOLD)
    f.fill(radial(0,y,.12),.27,GOLD)


def west_window(m):
    f = Face(m,1.7,0,WEST)
    f.wall(10,9.3,26.8,[(0,11.4,5.57,22.94,1,.72,.7)])
    f.rim(0,19.86,1.91,.145,-.31,count=32)
    f.rim(0,19.86,.34,.11,-.29)
    for i in range(8):
        a = i*math.pi/4
        petal = []
        for r in (.39,.316):
            petal.append([(math.cos(a)*(.99+.78*math.cos(t))-math.sin(a)*r*math.sin(t),
                           19.86+math.sin(a)*(.99+.78*math.cos(t))+math.cos(a)*r*math.sin(t))
                          for t in (math.tau*j/12 for j in range(12))])
        f.strip(petal[0],-.34,petal[1],-.34,EDGE)
    for i in (-2,-1,0,1,2):
        f.bar(.87*i,11.48,.124,6.58+abs(i)*.27,-.32,.38)
    for y in (23.3,26.38):
        arcade(f,8,y,10,.23)
    f.relief([(-4.83,26.79),(4.83,26.79),(0,33.05)],0,.59,WALL)
    f.relief([(-4.89,26.79),(0,33.14),(4.89,26.79),(4.51,26.79),(0,32.64),(-4.51,26.79)],.14,.18,EDGE)
    dial(f)
    finial(m,1.79,0,32.75,2)


def statue(m, x, z, y, height):
    """Small carved silhouettes, turned towards the axis of the porch."""
    sign = -1 if z>0 else 1

    def loft(sections, n, color, folds=False):
        previous = None
        for level,u,v,rx,rz in sections:
            ring = []
            for i in range(n):
                a = math.tau*i/n
                k = .74 if folds and i%2 else 1
                ring.append((x+height*(u+k*rx*math.cos(a)),y+level*height,
                             z+sign*height*(v+k*rz*math.sin(a))))
            if previous:
                for i in range(n):
                    j = i+sign
                    m.quad(previous[i],ring[i],ring[j%n],previous[j%n],color)
            previous = ring

    loft([(0,0,0,.112,.127),(.072,-.009,0,.13,.128),(.38,0,.012,.097,.12),
          (.58,0,-.013,.079,.095),(.74,0,0,.088,.135),(.82,0,0,.067,.111),
          (.856,0,0,.049,.043)],16,ASHLAR,True)
    loft([(.82,0,0,.045,.04),(.865,-.025,.01,.067,.056),(.921,-.022,.013,.081,.069),
          (.98,-.006,.008,.062,.054),(1,0,0,.005,.006)],8,EDGE)
    for side in (-1,1):
        loft([(.53,-.043,.12*side,.052,.044),(.62,-.063,.11*side,.06,.053),
              (.77,-.026,.108*side,.055,.047),(.82,0,.099*side,.039,.022)],7,ASHLAR)
        loft([(.56,-.075,.114*side,.046,.048),(.62,-.123,.067*side,.04,.05),
              (.675+side*.046,-.108,0,.03,.021)],7,EDGE)


def porch(m, bottom, floor):
    # A deep archivolt, with an independent closure at the inner door.
    floor_y = floor(-2.16,0)+.12
    block(m,-.18,0,4.96,9.65,bottom,floor_y-.06,PLINTH)
    block(m,-.05,0,4.48,9.45,floor_y-.06,floor_y,ASHLAR)
    f = Face(m,-1.92,0,WEST)
    outer = arch(0,floor_y,5.74,7.63,.65,9)
    f.fill(box(-4.64,bottom,4.64,9.43).difference(Polygon(outer)),0,BLOCK)
    last,d = outer,0
    for w,h,back,color in [(5.43,7.42,.09,EDGE),(5.27,7.3,-.13,PLINTH),(5.1,7.2,-.12,EDGE),
                           (4.72,6.94,-.45,ASHLAR),(4.58,6.82,-.38,EDGE),(4.46,6.75,-.55,PLINTH),
                           (4.46,6.75,-2.62,ASHLAR),(4.18,6.56,-2.74,EDGE),(3.8,6.34,-3,PLINTH),
                           (3.63,6.2,-3.04,ASHLAR),(3.28,6,-3.42,REVEAL),(3.05,5.78,-3.44,ASHLAR),
                           (2.96,5.69,-3.64,REVEAL)]:
        inner = arch(0,floor_y,w,h,.65,9)
        f.strip(last,d,inner,back,color)
        last,d = inner,back
    f.fill(Polygon(last),d,DEEP)
    for side in (-1,1):
        f.bar(.72*side,floor_y,1.395,3.78,d+.08,.09,OAK)
        for i in range(3):
            f.bar(.72*side,floor_y+.19+1.17*i,1.09,1,d+.13,.06,DEEP)
            f.bar(.72*side,floor_y+.29+1.17*i,.88,.8,d+.16,.04,OAK)
        f.bar(.13*side,floor_y+1.2,.063,.41,d+.26,.12,BRASS)
        for off in (.46,2.46):
            for r,y,h in ((.19,floor_y,.35),(.122,floor_y+.35,3.38),(.21,floor_y+3.73,.27)):
                hoop(m,off-1.92,2.19*side,y,r,h,EDGE,8)
    f.bar(0,floor_y+3.79,2.97,.18,d+.18,.24,PLINTH)
    for i in range(-2,3):
        s = i*.51
        f.rim(s,4.45-abs(s)*.23,.274,.057,d+.13,RIB,12)
    f.rim(0,5,.32,.052,d+.11,RIB)
    block(m,-.06,0,3.72,9.38,9.39,9.6,EDGE)
    arcade(f,9.14,9.56,13,.03)
    for side in (-1,1):
        block(m,-.1,side*3.64,3.62,1.98,bottom,9.41,ASHLAR)
        for i in (2.88,4.51):
            s = side*i
            f.bar(s,bottom,.58,.7-bottom,.28,.53,PLINTH)
            f.bar(s,.7,.43,4.52,.23,.55)
            f.bar(s,5.2,.95,.32,.45,.75,EDGE)
            f.bar(s,5.52,.32,3.45,.27,.54,EDGE)
            finial(m,-2.03,s,8.96,3.02,EDGE)
        for low,w,high in ((.77,1.09,4.72),(5.55,1.24,8.41)):
            s = side*3.69
            f.fill(Polygon(arch(s,low,w,high)),.045,REVEAL)
            f.relief([(s-w*.64,high-.55),(s,high+.78),(s+w*.64,high-.55),
                      (s+w*.5,high-.55),(s,high+.38),(s-w*.5,high-.55)],.32,.34,EDGE)
            # Simplified plinths and draped figures under the canopies.
            f.bar(s,low-.18,.58,.21,.51,.57,PLINTH)
            hoop(m,-2.18,s,low,.36,.19,EDGE,8)
            statue(m,-2.18,s,low+.19,high-low-.62)
    # Follow the outer archivolt up to its apex, leaving the full opening.
    shoulders = [(s,y+.09) for s,y in outer if y>6.04]
    f.relief([*reversed(shoulders),(2.86,6.25),(0,12.15),(-2.86,6.25)],.042,.26,ASHLAR)
    statue(m,-2.14,0,7.99,2.77)
    f.bar(0,7.8,.61,.26,.56,.58,EDGE)
    f.relief([(-3,6.26),(0,12.42),(3,6.26),(2.67,6.26),(0,11.83),(-2.67,6.26)],.2,.27,EDGE)
    finial(m,-2,0,11.88,1.75)
    for i in range(1,7):
        for side in (-1,1):
            finial(m,-2,side*(3-i*.41),5.98+i*.84,.64,EDGE)
    for s,y in arch(0,floor_y,4.45,6.75,.65,14)[2:]:
        f.rim(s,y,.135,.07,-.424,count=8)
        f.rim(s*.949,y-.124,.088,.05,-.431,count=8)
    west_window(m)
