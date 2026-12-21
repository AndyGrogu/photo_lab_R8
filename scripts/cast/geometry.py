"""MPFB surface data, shared joint indices and mesh operations for the portrait rig."""
import json
from pathlib import Path

import numpy as np
from scipy.sparse import csr_array, eye

DATA = Path(__file__).with_name("data")


def parse_obj(text):
    vertices, faces, groups = [], [], {}
    group = ""
    for line in text.splitlines():
        if line.startswith("v "):
            vertices.append([float(a) for a in line.split()[1:4]])
        elif line.startswith("g "):
            group = line[2:].strip()
        elif line.startswith("f "):
            ids = [int(item.split("/")[0]) - 1 for item in line.split()[1:]]
            groups.setdefault(group, set()).update(ids)
            if group == "body":
                faces.append(ids)
    return np.asarray(vertices), faces, groups


BASE, FACES, GROUPS = parse_obj((DATA / "base.obj").read_text(encoding="utf-8"))
RIG = json.loads((DATA / "rig.default.json").read_text(encoding="utf-8"))
RAW = json.loads((DATA / "weights.default.json").read_text(encoding="utf-8"))["weights"]


def body_reference():
    offsets = np.loadtxt(DATA / "asian-female-young.target.gz")
    xyz = BASE.copy()
    xyz[offsets[:, 0].astype(int)] += offsets[:, 1:4]
    return xyz


def locator(xyz, place):
    method = place["strategy"]
    if method == "CUBE":
        return xyz[list(GROUPS[place["cube_name"]])].mean(axis=0)
    if method == "MEAN":
        return xyz[place["vertex_indices"]].mean(axis=0)
    assert method == "VERTEX"
    return xyz[place["vertex_index"]]


# Simplify the export skeleton to the joints used by posing. Facial changes are
# independent expression shapes. Keep all 30 finger joints and forearm twist.
PARENTS = {
    "hips": None,
    "waist": "hips",
    "chest": "waist",
    "neck": "chest",
    "head": "neck",
}
SOURCE = dict(hips="spine05", waist="spine03", chest="spine01", neck="neck01", head="head")
REMAP = {
    "root": "hips",
    "spine05": "hips",
    "spine04": "waist",
    "spine03": "waist",
    "spine02": "chest",
    "spine01": "chest",
    "neck01": "neck",
    "neck02": "neck",
    "neck03": "head",
}
for side in ("L", "R"):

    def joint(name, parent, src, *other):
        key = name + side
        SOURCE[key] = src + "." + side
        PARENTS[key] = parent if parent in ("hips", "chest", "head") else parent + side
        for s in [src, *other]:
            REMAP[s + "." + side] = key

    joint("eye", "head", "eye")
    joint("thigh", "hips", "upperleg01", "upperleg02")
    joint("shin", "thigh", "lowerleg01", "lowerleg02")
    joint("foot", "shin", "foot")
    joint("collar", "chest", "clavicle", "shoulder01")
    joint("upper", "collar", "upperarm01", "upperarm02")
    joint("forearm", "upper", "lowerarm01")
    joint("twist", "forearm", "lowerarm02")
    joint("hand", "twist", "wrist", *[f"metacarpal{f}" for f in range(1, 5)])
    for finger in range(1, 6):
        for n in range(1, 4):
            joint(
                f"digit{finger}{n}",
                "hand" if n == 1 else f"digit{finger}{n-1}",
                f"finger{finger}-{n}",
            )
    for key in ("breast", "pelvis"):
        REMAP[key + "." + side] = "chest" if key == "breast" else "hips"
    for key in RAW:
        if key.startswith("toe") and key.endswith("." + side):
            REMAP[key] = "foot" + side

# Auxiliary rotations preserve the round caps of bent joints. They share
# pivots with the arm chain without changing wrist or fingertip positions.
for side in ("L", "R"):
    PARENTS["deltoid" + side] = "collar" + side
    PARENTS["elbow" + side] = "upper" + side

JOINTS = list(PARENTS)
WEIGHTS = np.zeros((len(BASE), len(JOINTS)))
for bone, pairs in RAW.items():
    a = np.array(pairs)
    if pairs:
        WEIGHTS[a[:, 0].astype(int), JOINTS.index(REMAP.get(bone, "head"))] += a[:, 1]


def bind_pose(xyz):
    return {key: locator(xyz, RIG[src]["head"]) for key, src in SOURCE.items()}


def subdivide(count, faces):
    """A single Catmull-Clark step with one stencil for positions, skin and expressions."""
    quads = np.asarray(faces)
    assert quads.shape[1] == 4
    flat = quads.reshape(-1)
    links = np.column_stack((flat, np.roll(quads, -1, axis=1).ravel()))
    unique, pair = np.unique(np.sort(links, axis=1), axis=0, return_inverse=True)
    pair = pair.ravel()
    f = np.arange(len(faces)).repeat(4)

    def table(row, col, n, m):
        return csr_array((np.ones(len(row)), (row, col)), shape=(n, m))

    fv = table(f, flat, len(faces), count)
    ev = table(np.arange(len(unique)).repeat(2), unique.ravel(), len(unique), count)
    ef = table(pair, f, len(unique), len(faces))
    edge_deg = ef.sum(axis=1)
    edge = (ev + ef @ (fv / 4)).multiply((1 / (2 + edge_deg))[:, None])
    border = edge_deg == 1
    edge = edge.multiply((~border)[:, None]) + ev.multiply(border[:, None] / 2)
    valence = np.maximum(ev.sum(axis=0), 1)
    vertex = (fv.T @ (fv / 4) + ev.T @ ev).multiply((1 / valence**2)[:, None])
    vertex += eye(count).multiply((1 - 3 / valence)[:, None])
    rim = ev[border]
    boundary = rim.sum(axis=0) > 0
    vertex = vertex.multiply((~boundary)[:, None]) + (
        (rim.T @ rim) / 8 + eye(count) * 0.5
    ).multiply(boundary[:, None])
    from scipy.sparse import vstack

    refined = vstack([vertex, edge, fv / 4], format="csr")
    outgoing = count + pair
    incoming = np.roll(outgoing.reshape(-1, 4), 1, axis=1).ravel()
    return refined, np.column_stack((flat, outgoing, count + len(unique) + f, incoming))


def triangles(polygons):
    return np.asarray([(p[0], p[i], p[i + 1]) for p in polygons for i in range(1, len(p) - 1)])


def fold_light(xyz, tri, normal):
    """Approximate local sky visibility across a sewn fold, in bind space.

    The positive slope of neighbouring facets is the covered fraction of
    the hemisphere. Split UVs later so the darkening stays continuous.
    """
    a, b = tri.ravel(), np.roll(tri, -1, axis=1).ravel()
    edges = csr_array((np.ones(len(a)), (a, b)), shape=(len(xyz), len(xyz)))
    edges = edges + edges.T
    edges = edges.multiply((1 / np.maximum(1, edges.sum(1)))[:, None])
    level = xyz
    shadow = np.zeros(len(xyz))
    for step in range(9):
        level = edges @ level
        if step in (1, 8):
            delta = level[b] - xyz[a]
            slope = np.sum(delta * normal[a], axis=1) / np.maximum(1e-7, np.linalg.norm(delta, axis=1))
            horizon = np.bincount(a, np.maximum(slope, 0), minlength=len(xyz))
            shadow += horizon / np.maximum(1, np.bincount(a, minlength=len(xyz)))
    return np.clip(1 - 0.48 * (edges @ shadow), 0.58, 1)


def normals(xyz, tri):
    a, b, c = xyz[tri].transpose(1, 0, 2)
    surface = np.cross(b - a, c - a)
    result = np.zeros_like(xyz)
    for face in tri.T:
        np.add.at(result, face, surface)
    return result / np.maximum(np.linalg.norm(result, axis=1, keepdims=True), 1e-12)
