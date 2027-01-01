"""Summer planting plan for the 7.2 m carriageway from Nepomucen to the cathedral."""
import math


# Local X/Z from the two contiguous BDOT road segments.
AXIS = [(-102.64, -86.64), (-81.9, -76.7), (-58.02, -64.67),
        (-34.98, -55.62), (-10.92, -50.27), (61.19, -38.07)]


def direction(a, b):
    length = math.dist(a, b)
    return (b[0]-a[0])/length, (b[1]-a[1])/length


def sidewalk(side):
    # Intersect the two offset lines at each bend to keep the curb clearance.
    edges = [direction(a, b) for a, b in zip(AXIS, AXIS[1:])]
    for (x, z), a, b in zip(AXIS, [edges[0]]+edges, edges+[edges[-1]]):
        scale = side*5.03/(1+a[0]*b[0]+a[1]*b[1])
        yield x-scale*(a[1]+b[1]), z+scale*(a[0]+b[0])


def avenue():
    trees = []
    for side, distance in [(-1, 6.92), (1, 8.70)]:
        row = list(sidewalk(side))
        # Measure from the cathedral. Three intervals per gas lamp pair.
        for a, b in reversed(list(zip(row, row[1:]))):
            u, v = direction(a, b)
            length = math.dist(a, b)
            while distance < length:
                x, z = b[0]-distance*u, b[1]-distance*v
                distance += 6
                # Leave the north side streets open. The western lamps are
                # on separate road segments with a different starting phase.
                if side < 0 and (-85 < x < -79 or x < -96):
                    continue
                if side < 0:
                    shift = 1 if x < -85 else .4 if x < -76 else 0
                else:
                    shift = min(.85, max(0, (-x-75)*.055))
                # Give the diagonal walk into the square room at the last tub.
                inset = .42 if side > 0 and x > 50 else 0
                x, z = round(x+shift*u-inset*v, 2), round(z+shift*v+inset*u, 2)
                height = round(6.32+.31*math.sin(1.43*x+side), 2)
                # The fifth field is reserved for distant trees' ground height.
                trees.append([x, z, height, 1, None, side, round(math.atan2(v, u), 5)])
            distance -= length
    return trees
