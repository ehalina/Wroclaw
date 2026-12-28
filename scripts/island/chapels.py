"""Roof groups and outer chapels of Wrocław Cathedral."""
from math import cos, sin, pi, tau

from geometry import radial, rectangle
from masonry import (Face, block, finial, hoop, turned, WEST, NORTH, SOUTH, EAST,
                     WALL, ASHLAR, PLINTH, EDGE, ROOF, CAP, PLASTER, TILE, RIB)


def drum(m, x, z, radius, bottom, top, count, windows, color):
    # Apothem at the window, circumradius at the pilasters.
    a = radius*cos(pi/count)
    w = 2*radius*sin(pi/count)
    for i in range(count):
        nx,nz = cos(i*tau/count),sin(i*tau/count)
        face = Face(m,x+a*nx,z+a*nz,(nx,nz))
        face.wall(w,bottom,top,windows if i%2==0 else (),color)
        face.bar(-w/2,bottom,.14,top-bottom,.096,.2,ASHLAR)
    m.surface(radial(x,z,radius,count,pi/count),top,color)


def lantern(m, x, z, y, r, h):
    hoop(m,x,z,y,r*1.12,h*.08,ASHLAR)
    drum(m,x,z,r,y+.08*h,y+.59*h,8,[(0,y+.15*h,r*.51,y+.52*h,0,.5,.13)],ASHLAR)
    hoop(m,x,z,y+.59*h,r*1.11,h*.05,EDGE)
    turned(m,x,z,[(y+h*t,r*s) for t,s in ((.64,1.21),(.68,.94),(.75,.72),(.81,.17))],CAP)
    finial(m,x,z,y+.8*h,.24*h,PLINTH)


def dome(m, x, z, r, spring, crown):
    # Radial ribs sit proud of a sixteen-sided bell. Leave the base of
    # the lantern inside the top ring so no sky is visible between them.
    profile = [(spring+(crown-spring)*t,r*s) for t,s in
               [(0,1.04),(.08,1),(.38,.93),(.68,.77),(.89,.5),(1,.21)]]
    turned(m,x,z,profile,CAP,16)
    for i in range(8):
        a = i*tau/8
        path = [[(x+(s+.047)*cos(a+j),y+.043,z+(s+.047)*sin(a+j))
                 for j in (-.013,.013)] for y,s in profile]
        for (p,q),(u,v) in zip(path,path[1:]):
            m.quad(p,u,v,q,RIB)
    lantern(m,x,z,crown-.07,r*.236,4.27)


def rotunda(m, x, z, r, bottom, eaves, crown):
    drum(m,x,z,r,bottom,eaves,12,[(0,1.96,1.72,6.97,1,.5)],PLASTER)
    m.prism(radial(x,z,r+.11,12,pi/12),bottom,1,PLINTH)
    for y in (1,7.44,eaves-.38):
        m.prism(radial(x,z,r+.27,12,pi/12),y,y+.23,EDGE)
    turned(m,x,z,[(eaves-.15,r+.36),(eaves+.25,r-.19),(eaves+1.6,r-.94)],CAP,16)
    drum(m,x,z,r-.95,eaves+1.45,crown-4.02,12,
         [(0,eaves+1.76,1.29,crown-4.35,1,.5,.25)],WALL)
    hoop(m,x,z,crown-4.13,r-.76,.24,EDGE,16)
    dome(m,x,z,r-.76,crown-3.89,crown)


def east_tower(m, x, z, bottom):
    for nx,nz in (NORTH,SOUTH,EAST,WEST):
        f = Face(m,x+nx*3.65,z+nz*3.65,(nx,nz))
        f.wall(7.3,bottom,25.17,[(0,16.3,1.55,21.9,1)] if nz*z>0 or nx<0 else [])
    for h in (13.58,22.64,24.99):
        block(m,x,z,7.66,7.66,h,h+.24,ASHLAR)
    turned(m,x,z,[(25.23,5.51),(26.53,4.19),(32.94,.97)],CAP,4,pi/4)
    m.surface(radial(x,z,.97,4,pi/4),32.94,CAP)


def lady_chapel(m, bottom):
    block(m,77.92,0,14.7,10.48,bottom,9.78)
    m.ridge(rectangle(78.12,0,15.1,10.88),9.78,4.63,WALL,CAP,9.74)
    # The small transverse ridge over the wider western part.
    m.ridge(rectangle(80.25,0,6.33,10.9),11.27,5.86,WALL,CAP,9.76)
    for s in (-1,1):
        block(m,89,4.04*s,1.23,1.85,bottom,8.48)
        block(m,89,4.04*s,1.41,2.1,8.48,8.71,ASHLAR)
        f = Face(m,89.35,3.54*s,(0,s))
        f.wall(8.35,bottom,9.84,[(s*p,2.34,2.34,9.11,3) for p in (-2.06,2.06)])
        f.bar(0,1.84,8.55,.18,.17,.22)
        f.bar(0,9.62,8.52,.23,.22,.33)
        block(m,93.49,s*3.51,1.03,1.76,bottom,8.62)
        block(m,93.49,s*3.51,1.16,1.94,8.62,8.85,ASHLAR)
    east = Face(m,93.52,0,EAST)
    east.wall(7.08,bottom,9.84,[(s*1.59,2.34,2.19,9.11,3) for s in (-1,1)])
    east.bar(0,bottom,.97,8.48-bottom,1.32,1.5,WALL)
    east.bar(0,8.48,1.13,.21,1.43,1.55)
    east.bar(0,1.84,7.08,.18,.17,.22)
    east.bar(0,9.62,7.48,.23,.23,.34)
    for s in (-1,1):
        west,east = (85.17,9.84,3.76*s),(93.78,9.84,3.76*s)
        ridge_a,ridge_b = (85.17,14.36,0),(90.34,14.36,0)
        if s>0:
            m.quad(west,east,ridge_b,ridge_a,CAP)
        else:
            m.quad(east,west,ridge_a,ridge_b,CAP)
    m.tri((93.78,9.84,-3.76),(90.34,14.36,0),(93.78,9.84,3.76),CAP)


def sacristy(m, bottom):
    # South range with its own steep gable and stepped outer buttresses.
    m.ridge(rectangle(63.16,16.2,14.4,10.59),8.83,8.93,WALL,TILE,8.81)
    f = Face(m,63.16,21.32,SOUTH)
    f.wall(14.4,bottom,8.83,[(p,3.05,2.36,7.88,3) for p in (-4.15,.09,4.27)])
    f.bar(0,bottom,14.4,1.15-bottom,.14,.29,PLINTH)
    f.bar(0,2.67,14.4,.15,.15,.23)
    for x in (56.96,61.33,65.48,69.52):
        for i in range(3):
            block(m,x,21.66,1.54-i*.23,2.14-i*.4,bottom if not i else 2.62*i,2.62*(i+1))
            block(m,x,21.66,1.62-i*.23,2.28-i*.4,2.62*(i+1),2.62*(i+1)+.14,ASHLAR)
    Face(m,55.96,16.12,WEST).wall(10.4,bottom,8.83)
    Face(m,70.36,16.12,EAST).wall(10.4,bottom,8.83)
    Face(m,73.43,21.77,SOUTH).wall(6.17,bottom,7.96,[(0,1.64,2.53,6.97,4)])
    Face(m,76.515,16.59,EAST).wall(10.36,bottom,7.96)
    Face(m,70.345,16.59,WEST).wall(10.36,bottom,7.96)
    m.ridge(rectangle(73.43,16.6,6.25,10.64),7.92,4.18,WALL,TILE,7.85)
    Face(m,73.43,21.77,SOUTH).bar(0,1.44,6.35,.2,.17,.28)


def chapels(m, bottom):
    rotunda(m,17.42,-15.31,5.13,bottom,8.22,17.84)
    for s in (-1,1):
        east_tower(m,73.46,8.63*s,bottom)
    lady_chapel(m,bottom)
    sacristy(m,bottom)
    rotunda(m,81.97,-12.12,5.64,bottom,10.12,20.86)
    rotunda(m,81.15,11.36,5.54,bottom,10.42,20.19)
    for x,z,w,d,h in ((81.89,-19.52,8.16,6.42,8.03),(80.96,18.43,7.55,6.05,6.69),
                      (87.75,11.82,4.23,7.74,5.52)):
        for nx,nz in (NORTH,SOUTH,EAST,WEST):
            f = Face(m,x+nx*w/2,z+nz*d/2,(nx,nz))
            span = d if nx else w
            windows = [(i*span*.24,1.2,1.58,h-.6,1,.5) for i in (-1,1)] if nz*z>0 or nx>0 else []
            f.wall(span,bottom,h,windows,PLASTER)
            f.bar(0,h-.19,span+.27,.22,.17,.26,EDGE)
        m.ridge(rectangle(x,z,w+.32,d+.34),h,1.56,ASHLAR,CAP,h-.03)
    drum(m,73.41,-14.05,3.65,bottom,8.14,8,[(0,1.89,2.12,7.48,3)],WALL)
    hoop(m,73.41,-14.05,8.03,3.75,.28,ASHLAR,8)
    m.taper(73.41,-14.05,8.31,13.43,3.83,.07,CAP,8)
    hoop(m,68.62,-13.03,bottom,1.37,8.9-bottom,WALL)
    m.taper(68.62,-13.03,8.9,11.24,1.54,.02,ROOF,12)
