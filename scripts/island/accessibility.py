"""Estimate how much sky reaches mouldings, jambs and roof valleys.

Project a fixed surface sample along a Fibonacci sphere. Compare each vertex
with the first visible surface in that direction, weighted by the cosine of
incidence. Only the exposed fraction is stored, independent of sun and colour.
"""
import numpy as np


def accessibility(vertices, indices, normals):
    triangles = vertices[indices.reshape(-1,3)]
    a,b,c = triangles.transpose(1,0,2)
    area = np.linalg.norm(np.cross(b-a,c-a),axis=1)*.5
    pitch = .17
    # Uniform samples per square metre and at least one per small face.
    count = np.ceil(area*2.7/pitch**2).astype(int)
    rng = np.random.default_rng(2881)
    weights = rng.random((count.sum(),2),dtype=np.float32)
    flip = weights.sum(axis=1)>1
    weights[flip] = 1-weights[flip]
    samples = np.repeat(a,count,axis=0)
    samples += np.repeat(b-a,count,axis=0)*weights[:,0:1]
    samples += np.repeat(c-a,count,axis=0)*weights[:,1:2]
    del weights
    centre = (vertices.max(axis=0)+vertices.min(axis=0))*.5
    samples = np.concatenate((samples,vertices))-centre
    # Bias above the face to avoid shadows from the face itself.
    probes = vertices-centre+normals*(pitch*.68)
    half = int(np.ceil(np.linalg.norm(samples,axis=1).max()/pitch))+3
    visible, total = np.zeros((2,len(vertices)))
    count = 40
    for i in range(count):
        y = 1-2*(i+.5)/count
        phi = i*np.pi*(3-np.sqrt(5))
        planar = np.sqrt(1-y*y)
        direction = np.array([planar*np.cos(phi),y,planar*np.sin(phi)])
        right = np.array([-np.sin(phi),0,np.cos(phi)])
        basis = np.stack((right,np.cross(direction,right),direction),axis=1).astype('f4')
        def project(points):
            x,z,d = (points @ basis).T
            cell = (x/pitch+half).astype('i4')+(z/pitch+half).astype('i4')*half*2
            return cell,d
        depth = np.full((2*half)**2,-np.inf,dtype='f4')
        cells,d = project(samples)
        np.maximum.at(depth,cells,d)
        cells,d = project(probes)
        weight = np.maximum(0,normals @ direction)
        total += weight
        visible += weight*np.clip(1-(depth[cells]-d)/pitch,0,1)
    return visible/np.maximum(total,1e-6)
