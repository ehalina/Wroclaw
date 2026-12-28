"""GUGiK NMT, 20 March 2025. All heights in the GLB are metres above the plaza datum."""
import hashlib
from pathlib import Path

import numpy as np
from pyproj import Transformer
import shapely as geo
from geometry import Mesh, polygons

DATUM = 120.74  # L1 ground median in front of the cathedral, PL-EVRF2007-NH
STEP = 4
FAR_STEP = 20
X0, Z0 = -520, -600
WEST, NORTH, EAST, SOUTH = -260, -380, 440, 220  # enclose the entire walk


def mosaic(folder):
    # The manifest is in row-major order, from the north-west corner of PL-2000:S6.
    grid = np.empty((3000, 4800), dtype='f4')
    lines = Path(__file__).with_name('nmt.sha256').read_text().splitlines()
    if len(lines) != 9:
        raise ValueError('Incomplete NMT register')
    for i, line in enumerate(lines):
        digest, name = line.split()
        path = folder / name
        with path.open('rb') as f:
            if hashlib.file_digest(f, 'sha256').hexdigest() != digest:
                raise ValueError(f'Unexpected edition of {name}')
        row, col = divmod(i, 3)
        with path.open('rb') as f:
            header = [float(f.readline().split()[1]) for _ in range(6)]
            if header != [1600, 1000, 6432000.25+800*col, 5665000.25-500*row, .5, -9999]:
                raise ValueError(f'Unexpected grid alignment in {name}')
            grid[row*1000:(row+1)*1000, col*1600:(col+1)*1600] = np.loadtxt(f, dtype='f4')
    # Same 13 x 13 m control as L1. ASC rows start at the north edge.
    plaza = np.median(grid[1432:1458, 2360:2386])
    if abs(plaza-DATUM) > .05:
        raise ValueError('NMT and L1 control disagree')
    print(f'NMT plaza {plaza:.2f} m, L1 {DATUM} m')
    return grid


def neighbours(h):
    return np.lib.stride_tricks.sliding_window_view(np.pad(h, 1, mode='edge'), (3, 3))


def dry_ground(h, river):
    # NMT contains the water *under* bridges. Extend the dry approach across
    # the last few metres at quays, where BDOT shorelines and the scan differ.
    h[river] = np.nan
    if not np.isfinite(h).any():
        raise ValueError('Missing dry land samples')
    while np.isnan(h).any():
        window = neighbours(h)
        count = np.isfinite(window).sum(axis=(2,3))
        fill = np.isnan(h) & (count > 0)
        h[fill] = np.nansum(window[fill], axis=(1,2)) / count[fill]
    # Reject isolated spikes, then soften steps over a walking stride.
    local = np.median(neighbours(h), axis=(2,3))
    h = np.clip(h, local-.35, local+.35)
    h = .6*h + .4*neighbours(h).mean(axis=(2,3))
    # Spread sharp drops at stairs and retaining walls over adjacent cells.
    # Leave ordinary street slopes intact.
    for _ in range(12):
        for rows in (h,h.T):
            delta = np.diff(rows,axis=0)
            correction = (delta - np.clip(delta, -1, 1)) * .5
            rows[:-1] += correction
            rows[1:] -= correction
    return h


def interpolate(h, x, z, step):
    # NE-SW diagonal, shared with the camera in www/terrain.js.
    gx = np.clip((x-X0)/step, 0, h.shape[1]-1)
    gz = np.clip((z-Z0)/step, 0, h.shape[0]-1)
    i = np.minimum(gx.astype(int), h.shape[1]-2)
    j = np.minimum(gz.astype(int), h.shape[0]-2)
    u,v = gx-i,gz-j
    a,b,c,d = h[j,i],h[j,i+1],h[j+1,i],h[j+1,i+1]
    return a + (b-a)*u + (c-a)*v + (a-b-c+d)*np.maximum(0,u+v-1)


class Terrain:
    def __init__(self, folder, origin, water, tumski, island):
        raw = mosaic(folder)
        transform = Transformer.from_crs(2180, 2177, always_xy=True)
        xs = np.arange(X0, 681, STEP)
        zs = np.arange(Z0, 521, STEP)
        x, z = np.meshgrid(xs, zs)
        e, n = transform.transform(origin[0]+x, origin[1]-z)
        # Sample a 3.5 m square around each grid node. Median filters small
        # street furniture and partially classified vegetation from the scan.
        col = ((e-6432000)*2).astype(int)
        row = ((5665500-n)*2).astype(int)
        samples = np.lib.stride_tricks.sliding_window_view(raw, (7,7))[row-3, col-3]
        h = np.median(samples, axis=(2,3))
        if not np.all((h > 100) & (h < 145)):
            raise ValueError('Invalid NMT coverage')
        self.water = Mesh()
        river, *ponds = sorted(polygons(water), key=lambda p:p.area, reverse=True)
        for p in (river, *ponds):
            inside = geo.contains_xy(p.buffer(-3), x, z)
            level = round(float(np.median(raw[row[inside], col[inside]])), 2)
            print('Water', round(p.area), 'm²', level, 'm')
            self.water.surface(p, level-DATUM, 0x72A9B5)
            # Retain low, sloping pond banks. Only the river has high quay walls.
            fringe = geo.contains_xy(p.buffer(6), x, z)
            h[fringe] = np.maximum(h[fringe], level+.12)
        h = dry_ground(h, geo.contains_xy(river.buffer(3), x, z))
        # Carry each approach up to the end of the Tumski deck. The last
        # samples in the scan already descend below the bridge.
        a,b = np.array([tumski.coords[0], tumski.coords[-1]])
        for end, other in [(a,b),(b,a)]:
            approach = end + (end-other)*8/tumski.length
            patch = np.hypot(x-approach[0],z-approach[1]) < 4
            distance = np.hypot(x-end[0],z-end[1])
            h = h + (np.median(h[patch])-h) * np.clip((12-distance)/6, 0, 1)
        self.h = np.round(h.astype(float)-DATUM, 2)
        self.edges = self.grid_edges(xs, zs, island)
        cm = np.rint(self.h*100).astype(int)
        near_x = (xs>=WEST) & (xs<=EAST)
        near_z = (zs>=NORTH) & (zs<=SOUTH)
        self.map = dict(datum=DATUM, x=WEST, z=NORTH, step=STEP,
                        cm=cm[np.ix_(near_z,near_x)].tolist())

    def grid_edges(self, xs, zs, island):
        # A distant square replaces 5 x 5 small ones. Also set the intervening
        # nodes on its edges to the coarse plane to keep both meshes watertight.
        x,z = np.meshgrid(xs,zs)
        stride = FAR_STEP//STEP
        coarse = self.h[::stride,::stride].copy()
        edges = []
        near = island.buffer(30)
        geo.prepare(near)
        for i,j in np.ndindex(coarse.shape[0]-1,coarse.shape[1]-1):
            left,top = xs[j*stride],zs[i*stride]
            right,bottom = left+FAR_STEP,top+FAR_STEP
            fine = geo.contains_xy(near,left+FAR_STEP/2,top+FAR_STEP/2)
            if not fine:
                tile = np.s_[i*stride:i*stride+stride+1,j*stride:j*stride+stride+1]
                self.h[tile] = interpolate(coarse,x[tile],z[tile],FAR_STEP)
            step = STEP if fine else FAR_STEP
            for offset in range(0,FAR_STEP,step):
                edges.append([(left+offset,top),(left+offset,bottom)])
                edges.append([(left,top+offset),(right,top+offset)])
                for dz in range(0,FAR_STEP,step):
                    edges.append([(left+offset+step,top+dz),(left+offset,top+dz+step)])
        return edges

    def height(self, x, z):
        return interpolate(self.h, x, z, STEP)

    def ground(self, land, layers):
        # Node all the colour boundaries and the terrain triangles together.
        # Each road, path and patch of grass then lies on the same surface.
        edges = list(geo.linestrings(self.edges))
        edges.extend(p.boundary for p,_ in layers)
        edges.append(land.boundary)
        lines = geo.union_all(edges, grid_size=.001)
        faces = geo.get_parts(geo.polygonize(geo.get_parts(lines)))
        points = geo.point_on_surface(faces)
        geo.prepare(land)
        dry = geo.contains(land, points)
        faces, points = faces[dry], points[dry]
        colors = np.full(len(faces), 0xDFD1BC)
        for p,color in reversed(layers):
            geo.prepare(p)
            colors[geo.contains(p,points)] = color

        tris, ids = geo.get_parts(geo.constrained_delaunay_triangles(faces), return_index=True)
        points = geo.get_coordinates(geo.orient_polygons(tris,exterior_cw=True)).reshape(-1,4,2)
        x,z = points[:,:3].reshape(-1,2).T
        m = Mesh()
        m.vertices = np.column_stack((x,self.height(x,z),z)).tolist()
        m.colors = colors[ids].repeat(3).tolist()
        # The union retains every grid crossing on the banks.
        m.sides(geo.coverage_union_all(faces), -7, self.height, 0xA38A77)
        return m
